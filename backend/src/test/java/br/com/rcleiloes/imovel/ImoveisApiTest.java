package br.com.rcleiloes.imovel;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import br.com.rcleiloes.TestcontainersConfiguration;
import br.com.rcleiloes.testutil.JsonParity;
import jakarta.servlet.http.Cookie;
import java.io.File;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * Semeia os mesmos 3 imóveis usados para capturar contract-tests/django/rotas.json e exige que as respostas
 * do Java sejam equivalentes às do Django (rota por rota).
 */
@SpringBootTest(properties = {
        "app.jwt.secret=segredo-de-teste-com-mais-de-32-bytes!!",
        "app.security.bcrypt-strength=4"})
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class ImoveisApiTest {

    static final String SENHA = "Senha123!";
    static final JsonMapper MAPPER = new JsonMapper();
    static JsonNode fixtures;

    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;
    @Autowired PasswordEncoder encoder;

    @BeforeAll
    static void carregarFixtures() {
        fixtures = MAPPER.readTree(new File("../contract-tests/django/rotas.json"));
    }

    @BeforeEach
    void semear() {
        jdbc.execute("TRUNCATE usuario, imovel, cidade RESTART IDENTITY CASCADE");
        for (String email : new String[] {"u1@teste.com", "u2@teste.com"}) {
            jdbc.update("INSERT INTO usuario (nome, email, senha_hash) VALUES (?,?,?)", email, email, encoder.encode(SENHA));
        }
        jdbc.update("INSERT INTO cidade (uf_sigla, nome, nome_normalizado, codigo_caixa) VALUES ('CE','Fortaleza','fortaleza','1234')");
        jdbc.update("INSERT INTO cidade (uf_sigla, nome, nome_normalizado, codigo_caixa) VALUES ('SP','São Paulo','sao paulo','5678')");
        // mesmos dados da captura do Django (cidade Fortaleza/CE)
        imovel("80000", 1, "33", 90000, 250000, "DESOCUPADO");
        imovel("80001", 1, "14", 200000, 300000, "DESOCUPADO");
        imovel("80002", 1, "21", 450000, 500000, "OCUPADO");
        sinal(2, "CONDOMINIO");
        sinal(3, "ACAO_JUDICIAL");
    }

    private void imovel(String numero, int cidadeId, String modalidade, double preco, double aval, String ocupacao) {
        jdbc.update("""
                INSERT INTO imovel (numero_caixa, cidade_id, modalidade_codigo, titulo_original, link, preco, avaliacao, ocupacao)
                VALUES (?,?,?,?,?,?,?,?)""", numero, cidadeId, modalidade, "CASA - RUA A, 10", "http://x/1", preco, aval, ocupacao);
    }

    private void sinal(long imovelId, String tipo) {
        jdbc.update("INSERT INTO imovel_sinal (imovel_id, tipo, valor, fonte) VALUES (?,?,'CONFIRMADO','LISTA')", imovelId, tipo);
    }

    private Cookie login(String email) throws Exception {
        return mvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"senha\":\"" + SENHA + "\"}"))
                .andExpect(status().isOk()).andReturn().getResponse().getCookie("access_token");
    }

    private JsonNode corpo(String url, Cookie c) throws Exception {
        var r = mvc.perform(get(url).cookie(c)).andExpect(status().isOk()).andReturn();
        return MAPPER.readTree(r.getResponse().getContentAsString());
    }

    private void igualAoDjango(String fixture, String url) throws Exception {
        JsonParity.assertIgual(fixtures.get(fixture).get("body"), corpo(url, login("u1@teste.com")), fixture);
    }

    // ---------- acesso e validação ----------

    @Test
    void exigeLogin() throws Exception {
        mvc.perform(get("/imoveis/?estado=CE")).andExpect(status().isForbidden());
        mvc.perform(get("/imoveis/favoritos")).andExpect(status().isForbidden());
    }

    @Test
    void estadoEhObrigatorio() throws Exception {
        Cookie c = login("u1@teste.com");
        mvc.perform(get("/imoveis/").cookie(c)).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("Estado (UF) é obrigatório."));
        mvc.perform(get("/imoveis/").param("estado", "  ").cookie(c)).andExpect(status().isBadRequest());
    }

    // ---------- paridade com o Django ----------

    @Test
    void listaIgualAoDjango() throws Exception {
        igualAoDjango("imoveis_lista", "/imoveis/?estado=CE&cidade=Fortaleza");
    }

    @Test
    void filtroPorModalidadeIgualAoDjango() throws Exception {
        igualAoDjango("imoveis_filtro_modalidade", "/imoveis/?estado=CE&cidade=Fortaleza&modalidades=14,21");
    }

    @Test
    void oportunidadesIgualAoDjango() throws Exception {
        igualAoDjango("oportunidades_default", "/imoveis/oportunidades?estado=CE&cidade=Fortaleza");
        igualAoDjango("oportunidades_incluir_evitar",
                "/imoveis/oportunidades?estado=CE&cidade=Fortaleza&incluir_evitar=true&limite=500");
    }

    @Test
    void comparativoRegionalIgualAoDjango() throws Exception {
        igualAoDjango("comparativo_regional", "/imoveis/comparativo-regional?estado=CE&cidade=Fortaleza");
    }

    @Test
    void envelopeTrazImoveisEAvisos() throws Exception {
        JsonNode r = corpo("/imoveis/?estado=CE&cidade=Fortaleza&envelope=true", login("u1@teste.com"));
        JsonParity.assertIgual(fixtures.get("imoveis_envelope").get("body").get("imoveis"), r.get("imoveis"), "envelope.imoveis");
        assertThat(r.get("avisos_caixa").isArray()).isTrue();
    }

    // ---------- filtros ----------

    @Test
    void cidadeIgnoraAcentoECaixaEUfIgnoraCaixa() throws Exception {
        imovel("90000", 2, "33", 300000, 400000, "DESOCUPADO");
        Cookie c = login("u1@teste.com");
        assertThat(corpo("/imoveis/?estado=sp&cidade=SAO PAULO", c)).hasSize(1);
        assertThat(corpo("/imoveis/?estado=SP&cidade=são paulo", c)).hasSize(1);
        assertThat(corpo("/imoveis/?estado=SP", c)).hasSize(1);
        assertThat(corpo("/imoveis/?estado=CE&cidade=sao paulo", c)).isEmpty();
        assertThat(corpo("/imoveis/?estado=ZZ", c)).isEmpty();
    }

    @Test
    void imovelRetiradoNaoApareceNasListagens() throws Exception {
        jdbc.update("UPDATE imovel SET situacao = 'RETIRADO' WHERE numero_caixa = '80000'");
        assertThat(corpo("/imoveis/?estado=CE", login("u1@teste.com"))).hasSize(2);
    }

    @Test
    void parametrosNumericosInvalidosCaemNoPadrao() throws Exception {
        assertThat(corpo("/imoveis/oportunidades?estado=CE&limite=abc&max_itens=xx", login("u1@teste.com")).size())
                .isLessThanOrEqualTo(5);
    }

    // ---------- favoritos ----------

    @Test
    void favoritosFluxoCompletoIgualAoDjango() throws Exception {
        Cookie c = login("u1@teste.com");
        mvc.perform(get("/imoveis/favoritos").cookie(c)).andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(0)));
        mvc.perform(post("/imoveis/favoritos").cookie(c).contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("numero_imovel_caixa é obrigatório"));
        mvc.perform(post("/imoveis/favoritos").cookie(c).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"numero_imovel_caixa\":\"80000\",\"imovel\":{\"preco\":1}}"))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.detail").value("Favoritado com sucesso"));

        JsonParity.assertIgual(fixtures.get("favoritos_lista").get("body"), corpo("/imoveis/favoritos", c), "favoritos_lista");
        // o preço enviado pelo cliente não altera o imóvel compartilhado
        assertThat(jdbc.queryForObject("select preco from imovel where numero_caixa = '80000'", Double.class)).isEqualTo(90000.0);

        mvc.perform(delete("/imoveis/favoritos").cookie(c).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"numero_imovel_caixa\":\"80000\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.detail").value("Removido dos favoritos com sucesso"));
        assertThat(corpo("/imoveis/favoritos", c)).isEmpty();
    }

    @Test
    void favoritarEhIdempotenteERemoverPelaQueryFunciona() throws Exception {
        Cookie c = login("u1@teste.com");
        for (int i = 0; i < 2; i++) {
            mvc.perform(post("/imoveis/favoritos").cookie(c).contentType(MediaType.APPLICATION_JSON)
                    .content("{\"numero_imovel_caixa\":\"80001\"}")).andExpect(status().isCreated());
        }
        assertThat(corpo("/imoveis/favoritos", c)).hasSize(1);
        mvc.perform(delete("/imoveis/favoritos?numero_imovel_caixa=80001").cookie(c)).andExpect(status().isOk());
        assertThat(corpo("/imoveis/favoritos", c)).isEmpty();
        mvc.perform(delete("/imoveis/favoritos").cookie(c)).andExpect(status().isBadRequest());
    }

    @Test
    void favoritarImovelInexistenteDa404() throws Exception {
        mvc.perform(post("/imoveis/favoritos").cookie(login("u1@teste.com")).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"numero_imovel_caixa\":\"nao-existe\"}"))
                .andExpect(status().isNotFound()).andExpect(jsonPath("$.detail").value("Imóvel não encontrado"));
    }

    @Test
    void favoritosSaoPorUsuarioEOrdenadosDoMaisRecente() throws Exception {
        Cookie u1 = login("u1@teste.com");
        for (String n : new String[] {"80000", "80002", "80001"}) {
            mvc.perform(post("/imoveis/favoritos").cookie(u1).contentType(MediaType.APPLICATION_JSON)
                    .content("{\"numero_imovel_caixa\":\"" + n + "\"}")).andExpect(status().isCreated());
            Thread.sleep(5);
        }
        JsonNode lista = corpo("/imoveis/favoritos", u1);
        assertThat(lista.get(0).get("numero_imovel_caixa").asString()).isEqualTo("80001");
        assertThat(lista.get(2).get("numero_imovel_caixa").asString()).isEqualTo("80000");
        assertThat(corpo("/imoveis/favoritos", login("u2@teste.com"))).isEmpty();
    }

    @Test
    void apagarUsuarioRemoveSeusFavoritos() throws Exception {
        Cookie c = login("u2@teste.com");
        mvc.perform(post("/imoveis/favoritos").cookie(c).contentType(MediaType.APPLICATION_JSON)
                .content("{\"numero_imovel_caixa\":\"80000\"}")).andExpect(status().isCreated());
        jdbc.update("DELETE FROM usuario WHERE email = 'u2@teste.com'");
        assertThat(jdbc.queryForObject("select count(*) from favorito", Integer.class)).isZero();
    }
}
