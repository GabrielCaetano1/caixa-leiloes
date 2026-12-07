package br.com.rcleiloes.usuario;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.OffsetDateTime;
import java.time.ZoneId;

/** DTOs da API de usuários. As mensagens de validação seguem as do DRF para manter o frontend funcionando. */
public final class UsuarioDtos {

    static final String OBRIGATORIO = "Este campo é obrigatório.";
    static final String EM_BRANCO = "Este campo pode não estar em branco.";
    static final String EMAIL_INVALIDO = "Insira um endereço de email válido.";
    static final String NAO_EM_BRANCO = ".*\\S.*";
    private static final ZoneId FUSO = ZoneId.of("America/Sao_Paulo");

    private UsuarioDtos() {}

    public record RegistroRequest(
            @JsonProperty("nome") @NotNull(message = OBRIGATORIO) @Pattern(regexp = NAO_EM_BRANCO, message = EM_BRANCO)
            @Size(max = 100, message = "Certifique-se de que este campo não tenha mais de 100 caracteres.") String nome,
            @JsonProperty("email") @NotNull(message = OBRIGATORIO) @Pattern(regexp = NAO_EM_BRANCO, message = EM_BRANCO)
            @Email(message = EMAIL_INVALIDO) @Size(max = 255, message = "Certifique-se de que este campo não tenha mais de 255 caracteres.") String email,
            @JsonProperty("senha") @NotNull(message = OBRIGATORIO) @Pattern(regexp = NAO_EM_BRANCO, message = EM_BRANCO)
            @Size(min = 6, max = 255, message = "A senha deve ter entre 6 e 255 caracteres.") String senha) {}

    public record LoginRequest(
            @JsonProperty("email") @NotNull(message = OBRIGATORIO) @Pattern(regexp = NAO_EM_BRANCO, message = EM_BRANCO)
            @Email(message = EMAIL_INVALIDO) String email,
            @JsonProperty("senha") @NotNull(message = OBRIGATORIO) @Pattern(regexp = NAO_EM_BRANCO, message = EM_BRANCO) String senha) {}

    public record AtualizarPerfilRequest(
            @JsonProperty("nome") @Pattern(regexp = NAO_EM_BRANCO, message = EM_BRANCO) @Size(max = 100) String nome,
            @JsonProperty("email") @Pattern(regexp = NAO_EM_BRANCO, message = EM_BRANCO) @Email(message = EMAIL_INVALIDO) @Size(max = 255) String email,
            @JsonProperty("senha") @Pattern(regexp = NAO_EM_BRANCO, message = EM_BRANCO)
            @Size(min = 6, max = 255, message = "A senha deve ter entre 6 e 255 caracteres.") String senha) {}

    public record AdminAtualizarRequest(
            @JsonProperty("nome") @Pattern(regexp = NAO_EM_BRANCO, message = EM_BRANCO) @Size(max = 100) String nome,
            @JsonProperty("email") @Pattern(regexp = NAO_EM_BRANCO, message = EM_BRANCO) @Email(message = EMAIL_INVALIDO) @Size(max = 255) String email,
            @JsonProperty("senha") @Pattern(regexp = NAO_EM_BRANCO, message = EM_BRANCO)
            @Size(min = 6, max = 255, message = "A senha deve ter entre 6 e 255 caracteres.") String senha,
            @JsonProperty("role") Papel role,
            @JsonProperty("ativo") Boolean ativo) {}

    public record UsuarioResponse(
            @JsonProperty("id") Long id,
            @JsonProperty("nome") String nome,
            @JsonProperty("email") String email,
            @JsonProperty("role") Papel role,
            @JsonProperty("ativo") boolean ativo,
            @JsonProperty("criado_em") OffsetDateTime criadoEm) {

        public static UsuarioResponse de(Usuario u) {
            return new UsuarioResponse(u.getId(), u.getNome(), u.getEmail(), u.getPapel(), u.isAtivo(),
                    u.getCriadoEm().atZone(FUSO).toOffsetDateTime());
        }
    }
}
