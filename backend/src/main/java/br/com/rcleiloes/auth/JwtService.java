package br.com.rcleiloes.auth;

import br.com.rcleiloes.config.AppProperties;
import br.com.rcleiloes.usuario.Usuario;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.Optional;
import javax.crypto.SecretKey;
import org.springframework.stereotype.Service;

/**
 * JWT HS256 com as mesmas claims do backend Django: sub = id do usuário, role = papel, exp.
 * Com o mesmo JWT_SECRET, tokens emitidos pelo Django continuam válidos.
 */
@Service
public class JwtService {

    static final int TAMANHO_MINIMO_SEGREDO = 32;

    private final SecretKey key;
    private final Duration validade;

    public JwtService(AppProperties props) {
        String secret = props.jwt().secret();
        if (secret == null || secret.getBytes(StandardCharsets.UTF_8).length < TAMANHO_MINIMO_SEGREDO) {
            throw new IllegalStateException(
                    "JWT_SECRET é obrigatório e precisa ter pelo menos " + TAMANHO_MINIMO_SEGREDO + " bytes.");
        }
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.validade = Duration.ofMinutes(props.jwt().expireMinutes());
    }

    public String criarToken(Usuario usuario) {
        return Jwts.builder()
                .subject(String.valueOf(usuario.getId()))
                .claim("role", usuario.getPapel().valor())
                .expiration(Date.from(Instant.now().plus(validade)))
                .signWith(key, Jwts.SIG.HS256)
                .compact();
    }

    /** Id do usuário se o token for válido e não expirado; vazio caso contrário. */
    public Optional<Long> validar(String token) {
        try {
            String sub = Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload().getSubject();
            return Optional.of(Long.parseLong(sub));
        } catch (JwtException | IllegalArgumentException e) {
            return Optional.empty();
        }
    }
}
