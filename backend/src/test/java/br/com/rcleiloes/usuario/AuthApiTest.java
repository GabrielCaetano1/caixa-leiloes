package br.com.rcleiloes.usuario;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import br.com.rcleiloes.TestcontainersConfiguration;
import jakarta.servlet.http.Cookie;
import java.io.File;
import java.util.HashSet;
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
import org.springframework.test.web.servlet.ResultActions;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@SpringBootTest(properties = {
        "app.jwt.secret=segredo-de-teste-com-mais-de-32-bytes!!",
        "app.security.bcrypt-strength=4"})
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class AuthApiTest {

    // Gerados com PyJWT/bcrypt (backend Django) para o mesmo segredo: prova de compatibilidade real.
    static final String TOKEN_PYJWT_ADMIN_ID1 = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwicm9sZSI6ImFkbWluIiwiZXhwIjo0MTAyNDQ0ODAwfQ.6KiUbmHRtw8dpSDqkhJaT1kTGncLcZMWoXxkmLF-ynU";
    static final String TOKEN_PYJWT_EXPIRADO = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwicm9sZSI6ImFkbWluIiwiZXhwIjoxNTc3ODM2ODAwfQ.b_sYhM8YcIHjhUgOJdy9CXn1GY8XsMomQf2Ceh7pMQ8";
    static final String HASH_BCRYPT_PYTHON = "$2b$12$MpFk3uvmoPxwltWDh4P7MOTb6GpTfHKwS7W3qSHRmGXuskd06nxkq"; // "Senha123!"
    static final String SENHA = "Senha123!";

    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;
    @Autowired PasswordEncoder encoder;

    @BeforeEach
    void semearBanco() {
        jdbc.execute("TRUNCATE usuario RESTART IDENTITY CASCADE");
        inserir("Admin Teste", "admin@teste.com", "admin", true);   // id 1
        inserir("Usuario Teste", "user@teste.com", "user", true);   // id 2
        inserir("Inativo", "inativo@teste.com", "user", false);     // id 3
    }

    private void inserir(String nome, String email, String papel, boolean ativo) {
        jdbc.update("INSERT INTO usuario (nome, email, senha_hash, papel, ativo) VALUES (?,?,?,?,?)",
                nome, email, encoder.encode(SENHA), papel, ativo);
    }

    private ResultActions postJson(String url, String json) throws Exception {
        return mvc.perform(post(url).contentType(MediaType.APPLICATION_JSON).content(json));
    }

    private Cookie login(String email) throws Exception {
        var r = postJson("/auth/login", "{\"email\":\"" + email + "\",\"senha\":\"" + SENHA + "\"}")
                .andExpect(status().isOk()).andReturn();
        return r.getResponse().getCookie("access_token");
    }

    // ---------- cadastro ----------

    @Test
    void registrarCriaUsuarioEDefineCookieSeguro() throws Exception {
        postJson("/auth/register", "{\"nome\":\" Novo \",\"email\":\"Novo@Teste.com\",\"senha\":\"abc12345\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("novo@teste.com"))
                .andExpect(jsonPath("$.nome").value("Novo"))
                .andExpect(jsonPath("$.role").value("user"))
                .andExpect(jsonPath("$.ativo").value(true))
                .andExpect(jsonPath("$.senha").doesNotExist())
                .andExpect(jsonPath("$.senha_hash").doesNotExist())
                .andExpect(header().string("Set-Cookie", containsString("access_token=")))
                .andExpect(header().string("Set-Cookie", containsString("HttpOnly")))
                .andExpect(header().string("Set-Cookie", containsString("SameSite=Lax")))
                .andExpect(header().string("Set-Cookie", containsString("Max-Age=604800")))
                .andExpect(header().string("Set-Cookie", containsString("Path=/")));
        assertThat(jdbc.queryForObject("select count(*) from usuario where email = 'novo@teste.com'", Integer.class))
                .isEqualTo(1);
    }

    @Test
    void registrarEmailDuplicadoIgnoraMaiusculas() throws Exception {
        postJson("/auth/register", "{\"nome\":\"X\",\"email\":\"ADMIN@teste.com\",\"senha\":\"abc12345\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("Email já cadastrado"));
    }

    @Test
    void registrarCamposInvalidosUsaFormatoDeErrosDoDrf() throws Exception {
        postJson("/auth/register", "{\"nome\":\"\",\"email\":\"x\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.nome[0]").value("Este campo pode não estar em branco."))
                .andExpect(jsonPath("$.email[0]").value("Insira um endereço de email válido."))
                .andExpect(jsonPath("$.senha[0]").value("Este campo é obrigatório."));
    }

    @Test
    void registrarSenhaMaiorQueOLimiteDoBcryptEhRecusadaSemErro500() throws Exception {
        postJson("/auth/register", "{\"nome\":\"X\",\"email\":\"longa@teste.com\",\"senha\":\"" + "a".repeat(73) + "\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("A senha pode ter no máximo 72 bytes."));
    }

    // ---------- login ----------

    @Test
    void loginOkRetornaUsuarioECookie() throws Exception {
        postJson("/auth/login", "{\"email\":\"USER@teste.com\",\"senha\":\"" + SENHA + "\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(2))
                .andExpect(jsonPath("$.role").value("user"))
                .andExpect(header().string("Set-Cookie", containsString("HttpOnly")));
        assertThat(jdbc.queryForObject("select ultimo_login_em is not null from usuario where id = 2", Boolean.class))
                .isTrue();
    }

    @Test
    void loginComSenhaErradaOuEmailInexistenteDa401ComAMesmaMensagem() throws Exception {
        postJson("/auth/login", "{\"email\":\"user@teste.com\",\"senha\":\"errada\"}")
                .andExpect(status().isUnauthorized()).andExpect(jsonPath("$.detail").value("Email ou senha inválidos"));
        postJson("/auth/login", "{\"email\":\"nao-existe@teste.com\",\"senha\":\"x\"}")
                .andExpect(status().isUnauthorized()).andExpect(jsonPath("$.detail").value("Email ou senha inválidos"));
    }

    @Test
    void usuarioInativoSoEhRevelEladoComSenhaCorreta() throws Exception {
        postJson("/auth/login", "{\"email\":\"inativo@teste.com\",\"senha\":\"" + SENHA + "\"}")
                .andExpect(status().isForbidden()).andExpect(jsonPath("$.detail").value("Usuário desativado"));
        postJson("/auth/login", "{\"email\":\"inativo@teste.com\",\"senha\":\"errada\"}")
                .andExpect(status().isUnauthorized());
    }

    @Test
    void loginBloqueiaAposCincoFalhasMesmoComSenhaCorreta() throws Exception {
        String email = "limite@teste.com";
        for (int i = 0; i < 5; i++) {
            postJson("/auth/login", "{\"email\":\"" + email + "\",\"senha\":\"errada\"}").andExpect(status().isUnauthorized());
        }
        postJson("/auth/login", "{\"email\":\"" + email + "\",\"senha\":\"" + SENHA + "\"}")
                .andExpect(status().isTooManyRequests());
    }

    @Test
    void senhaMuitoLongaNoLoginEhTratadaComoCredencialInvalida() throws Exception {
        postJson("/auth/login", "{\"email\":\"user@teste.com\",\"senha\":\"" + "a".repeat(200) + "\"}")
                .andExpect(status().isUnauthorized());
    }

    // ---------- sessão / compatibilidade com o Django ----------

    @Test
    void semCookieRetorna403ComMensagemDoDrf() throws Exception {
        mvc.perform(get("/auth/me")).andExpect(status().isForbidden())
                .andExpect(jsonPath("$.detail").value("As credenciais de autenticação não foram fornecidas."));
    }

    @Test
    void tokenEmitidoPeloPyJwtDoDjangoEhAceito() throws Exception {
        mvc.perform(get("/auth/me").cookie(new Cookie("access_token", TOKEN_PYJWT_ADMIN_ID1)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.email").value("admin@teste.com"))
                .andExpect(jsonPath("$.role").value("admin"));
    }

    @Test
    void tokenExpiradoOuAdulteradoEhRecusado() throws Exception {
        mvc.perform(get("/auth/me").cookie(new Cookie("access_token", TOKEN_PYJWT_EXPIRADO)))
                .andExpect(status().isForbidden());
        String adulterado = TOKEN_PYJWT_ADMIN_ID1.substring(0, TOKEN_PYJWT_ADMIN_ID1.length() - 3) + "abc";
        mvc.perform(get("/auth/me").cookie(new Cookie("access_token", adulterado))).andExpect(status().isForbidden());
        mvc.perform(get("/auth/me").cookie(new Cookie("access_token", "lixo"))).andExpect(status().isForbidden());
    }

    @Test
    void hashBcryptGeradoPeloPythonContinuaValendoNoLogin() throws Exception {
        jdbc.update("UPDATE usuario SET senha_hash = ? WHERE id = 2", HASH_BCRYPT_PYTHON);
        postJson("/auth/login", "{\"email\":\"user@teste.com\",\"senha\":\"" + SENHA + "\"}").andExpect(status().isOk());
    }

    @Test
    void usuarioDesativadoDepoisDeLogarPerdeAcessoNaProximaRequisicao() throws Exception {
        Cookie c = login("user@teste.com");
        mvc.perform(get("/auth/me").cookie(c)).andExpect(status().isOk());
        jdbc.update("UPDATE usuario SET ativo = false WHERE id = 2");
        mvc.perform(get("/auth/me").cookie(c)).andExpect(status().isForbidden());
    }

    @Test
    void logoutApagaOCookie() throws Exception {
        mvc.perform(post("/auth/logout")).andExpect(status().isOk())
                .andExpect(jsonPath("$.mensagem").value("Deslogado com sucesso"))
                .andExpect(header().string("Set-Cookie", containsString("Max-Age=0")));
    }

    @Test
    void formatoDoUsuarioTemOsMesmosCamposDoContratoDjango() throws Exception {
        JsonNode fixture = new JsonMapper().readTree(new File("../contract-tests/django/rotas.json"));
        var esperado = new HashSet<String>();
        fixture.get("login_ok").get("body").propertyNames().forEach(esperado::add);

        String corpo = postJson("/auth/login", "{\"email\":\"user@teste.com\",\"senha\":\"" + SENHA + "\"}")
                .andReturn().getResponse().getContentAsString();
        var atual = new HashSet<String>();
        new JsonMapper().readTree(corpo).propertyNames().forEach(atual::add);
        assertThat(atual).isEqualTo(esperado);
    }

    // ---------- perfil ----------

    @Test
    void atualizarPerfil() throws Exception {
        Cookie c = login("user@teste.com");
        mvc.perform(patch("/auth/me").cookie(c).contentType(MediaType.APPLICATION_JSON).content("{\"nome\":\"Renomeado\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.nome").value("Renomeado"));
        mvc.perform(patch("/auth/me").cookie(c).contentType(MediaType.APPLICATION_JSON).content("{\"email\":\"admin@teste.com\"}"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.detail").value("Email já cadastrado"));
        mvc.perform(patch("/auth/me").cookie(c).contentType(MediaType.APPLICATION_JSON).content("{\"senha\":\"novaSenha1\"}"))
                .andExpect(status().isOk());
        postJson("/auth/login", "{\"email\":\"user@teste.com\",\"senha\":\"novaSenha1\"}").andExpect(status().isOk());
    }

    // ---------- administração ----------

    @Test
    void usuarioComumNaoAcessaRotasDeAdmin() throws Exception {
        mvc.perform(get("/auth/users").cookie(login("user@teste.com"))).andExpect(status().isForbidden())
                .andExpect(jsonPath("$.detail").value("Você não tem permissão para executar essa ação."));
    }

    @Test
    void adminListaEAtualizaUsuarios() throws Exception {
        Cookie admin = login("admin@teste.com");
        mvc.perform(get("/auth/users").cookie(admin)).andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(3)));
        mvc.perform(patch("/auth/users/3").cookie(admin).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"ativo\":true,\"role\":\"admin\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.ativo").value(true)).andExpect(jsonPath("$.role").value("admin"));
        mvc.perform(patch("/auth/users/999").cookie(admin).contentType(MediaType.APPLICATION_JSON).content("{\"ativo\":true}"))
                .andExpect(status().isNotFound()).andExpect(jsonPath("$.detail").value("Usuário não encontrado"));
        mvc.perform(patch("/auth/users/2").cookie(admin).contentType(MediaType.APPLICATION_JSON).content("{\"role\":\"superuser\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void adminApagaUsuarioCom204E404NaSegundaVez() throws Exception {
        Cookie admin = login("admin@teste.com");
        mvc.perform(delete("/auth/users/3").cookie(admin)).andExpect(status().isNoContent());
        mvc.perform(delete("/auth/users/3").cookie(admin)).andExpect(status().isNotFound());
    }

    @Test
    void adminNaoPodeApagarRebaixarNemDesativarASiMesmo() throws Exception {
        Cookie admin = login("admin@teste.com");
        mvc.perform(delete("/auth/users/1").cookie(admin)).andExpect(status().isBadRequest());
        mvc.perform(patch("/auth/users/1").cookie(admin).contentType(MediaType.APPLICATION_JSON).content("{\"role\":\"user\"}"))
                .andExpect(status().isBadRequest());
        mvc.perform(patch("/auth/users/1").cookie(admin).contentType(MediaType.APPLICATION_JSON).content("{\"ativo\":false}"))
                .andExpect(status().isBadRequest());
    }

    // ---------- CSRF / CORS ----------

    @Test
    void origemNaoPermitidaEmRequisicaoQueAlteraEstadoEhBloqueada() throws Exception {
        mvc.perform(post("/auth/login").header("Origin", "http://evil.example")
                        .contentType(MediaType.APPLICATION_JSON).content("{\"email\":\"user@teste.com\",\"senha\":\"" + SENHA + "\"}"))
                .andExpect(status().isForbidden()); // recusada pelo CORS (allowlist de origens)
        mvc.perform(post("/auth/login").header("Origin", "http://localhost:3000")
                        .contentType(MediaType.APPLICATION_JSON).content("{\"email\":\"user@teste.com\",\"senha\":\"" + SENHA + "\"}"))
                .andExpect(status().isOk());
    }

    @Test
    void healthEhPublico() throws Exception {
        mvc.perform(get("/actuator/health")).andExpect(status().isOk());
        mvc.perform(get("/")).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("online"));
    }
}
