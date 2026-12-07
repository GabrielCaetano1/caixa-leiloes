package br.com.rcleiloes.config;

import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app")
public record AppProperties(Jwt jwt, Cors cors, Security security) {

    public record Jwt(String secret, int expireMinutes, String cookieName, boolean cookieSecure) {}

    public record Cors(List<String> allowedOrigins) {}

    public record Security(int bcryptStrength) {}
}
