package br.com.rcleiloes.auth;

import br.com.rcleiloes.config.AppProperties;
import br.com.rcleiloes.usuario.UsuarioRepository;
import java.nio.charset.StandardCharsets;
import java.util.List;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class SecurityConfig {

    static final String SEM_CREDENCIAIS = "As credenciais de autenticação não foram fornecidas.";
    static final String SEM_PERMISSAO = "Você não tem permissão para executar essa ação.";

    @Bean
    PasswordEncoder passwordEncoder(AppProperties props) {
        return new BCryptPasswordEncoder(props.security().bcryptStrength());
    }

    /** Evita o usuário/senha gerado automaticamente pelo Spring Boot: a autenticação é só por JWT em cookie. */
    @Bean
    InMemoryUserDetailsManager userDetailsService() {
        return new InMemoryUserDetailsManager();
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource(AppProperties props) {
        var cfg = new CorsConfiguration();
        cfg.setAllowedOrigins(props.cors().allowedOrigins());
        cfg.setAllowedMethods(List.of("GET", "POST", "PATCH", "DELETE", "OPTIONS"));
        cfg.setAllowedHeaders(List.of("Content-Type", "Accept"));
        cfg.setAllowCredentials(true);
        cfg.setMaxAge(3600L);
        var source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", cfg);
        return source;
    }

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http, JwtService jwt, CookieService cookies,
            UsuarioRepository usuarios, AppProperties props) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable) // stateless; o CORS recusa requisições de outras origens (allowlist)
                .cors(Customizer.withDefaults())
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(a -> a
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/", "/actuator/health", "/actuator/health/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/auth/register", "/auth/login", "/auth/logout").permitAll()
                        .requestMatchers("/auth/users", "/auth/users/**", "/admin/**").hasRole("ADMIN")
                        .anyRequest().authenticated())
                .exceptionHandling(e -> e
                        .authenticationEntryPoint((req, res, ex) -> escreverErro(res, SEM_CREDENCIAIS))
                        .accessDeniedHandler((req, res, ex) -> escreverErro(res, SEM_PERMISSAO)))
                .addFilterBefore(new JwtCookieAuthFilter(jwt, cookies, usuarios),
                        UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    // Paridade com o DRF: sem credenciais e sem permissão respondem 403 com {"detail": ...}.
    private static void escreverErro(jakarta.servlet.http.HttpServletResponse res, String detail)
            throws java.io.IOException {
        res.setStatus(403);
        res.setContentType("application/json;charset=UTF-8");
        res.getOutputStream().write(("{\"detail\":\"" + detail + "\"}").getBytes(StandardCharsets.UTF_8));
    }
}
