package br.com.rcleiloes.coleta;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import br.com.rcleiloes.TestcontainersConfiguration;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties = {
        "app.jwt.secret=segredo-de-teste-com-mais-de-32-bytes!!",
        "app.security.bcrypt-strength=4"})
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class ColetaApiTest {

    static final String SENHA = "Senha123!";

    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;
    @Autowired PasswordEncoder encoder;

    @BeforeEach
    void semear() {
        jdbc.execute("TRUNCATE usuario, imovel, cidade, coleta_execucao RESTART IDENTITY CASCADE");
        jdbc.update("INSERT INTO usuario (nome, email, senha_hash, papel) VALUES ('A','admin@t.com',?,'admin')", encoder.encode(SENHA));
        jdbc.update("INSERT INTO usuario (nome, email, senha_hash) VALUES ('U','user@t.com',?)", encoder.encode(SENHA));
    }

    private Cookie login(String email) throws Exception {
        return mvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"senha\":\"" + SENHA + "\"}"))
                .andExpect(status().isOk()).andReturn().getResponse().getCookie("access_token");
    }

    private org.springframework.test.web.servlet.request.MockMultipartHttpServletRequestBuilder envio(byte[] bytes) {
        return multipart("/admin/coleta/csv").file(new MockMultipartFile("arquivo", "Lista_imoveis_SP.csv", "text/csv", bytes));
    }

    @Test
    void usuarioComumNaoImporta() throws Exception {
        mvc.perform(envio(CaixaCsvParserTest.iso()).cookie(login("user@t.com"))).andExpect(status().isForbidden());
        mvc.perform(envio(CaixaCsvParserTest.iso())).andExpect(status().isForbidden());
    }

    @Test
    void importaDepoisReimportaSemDuplicarERetiraOQueSumiu() throws Exception {
        Cookie admin = login("admin@t.com");
        mvc.perform(envio(CaixaCsvParserTest.iso()).cookie(admin)).andExpect(status().isOk())
                .andExpect(jsonPath("$.uf").value("SP")).andExpect(jsonPath("$.novos").value(2))
                .andExpect(jsonPath("$.descartados").value(1));
        assertThat(jdbc.queryForObject("SELECT count(*) FROM imovel", Integer.class)).isEqualTo(2);
        assertThat(jdbc.queryForObject("SELECT area_m2 FROM imovel WHERE numero_caixa='8800001'", java.math.BigDecimal.class))
                .isEqualByComparingTo("55.50");
        assertThat(jdbc.queryForObject("SELECT modalidade_codigo FROM imovel WHERE numero_caixa='8800002'", String.class)).isEqualTo("14");

        // operador já tinha confirmado a ocupação; reimportar não pode apagar isso
        jdbc.update("UPDATE imovel SET ocupacao='DESOCUPADO' WHERE numero_caixa='8800001'");

        // segundo arquivo: o 8800002 sumiu e o preço do 8800001 mudou
        String novo = CaixaCsvParserTest.CSV
                .replace("150.000,00;300.000,00", "140.000,00;300.000,00")
                .lines().filter(l -> !l.startsWith("8800002")).reduce("", (a, b) -> a + b + "\n");
        mvc.perform(envio(novo.getBytes(java.nio.charset.StandardCharsets.ISO_8859_1)).cookie(admin)).andExpect(status().isOk())
                .andExpect(jsonPath("$.novos").value(0)).andExpect(jsonPath("$.atualizados").value(1))
                .andExpect(jsonPath("$.retirados").value(1));
        assertThat(jdbc.queryForObject("SELECT count(*) FROM imovel", Integer.class)).isEqualTo(2);
        assertThat(jdbc.queryForObject("SELECT preco FROM imovel WHERE numero_caixa='8800001'", java.math.BigDecimal.class))
                .isEqualByComparingTo("140000.00");
        assertThat(jdbc.queryForObject("SELECT ocupacao FROM imovel WHERE numero_caixa='8800001'", String.class)).isEqualTo("DESOCUPADO");
        assertThat(jdbc.queryForObject("SELECT situacao FROM imovel WHERE numero_caixa='8800002'", String.class)).isEqualTo("RETIRADO");
        assertThat(jdbc.queryForObject("SELECT count(*) FROM coleta_execucao WHERE status IN ('OK','PARCIAL')", Integer.class)).isEqualTo(2);
    }

    @Test
    void arquivoInvalidoVira400() throws Exception {
        mvc.perform(envio("qualquer coisa".getBytes()).cookie(login("admin@t.com"))).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").exists());
    }
}
