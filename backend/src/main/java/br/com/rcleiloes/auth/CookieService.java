package br.com.rcleiloes.auth;

import br.com.rcleiloes.config.AppProperties;
import java.time.Duration;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

@Component
public class CookieService {

    private final AppProperties.Jwt jwt;

    public CookieService(AppProperties props) {
        this.jwt = props.jwt();
    }

    public String nome() {
        return jwt.cookieName();
    }

    public ResponseCookie criar(String token) {
        return base(token).maxAge(Duration.ofMinutes(jwt.expireMinutes())).build();
    }

    public ResponseCookie apagar() {
        return base("").maxAge(Duration.ZERO).build();
    }

    private ResponseCookie.ResponseCookieBuilder base(String valor) {
        return ResponseCookie.from(jwt.cookieName(), valor)
                .httpOnly(true)
                .secure(jwt.cookieSecure())
                .sameSite(jwt.cookieSecure() ? "None" : "Lax")
                .path("/");
    }
}
