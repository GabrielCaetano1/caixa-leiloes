package br.com.rcleiloes.auth;

import br.com.rcleiloes.usuario.UsuarioRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

/** Lê o JWT do cookie httpOnly e carrega o usuário ativo; qualquer falha deixa a requisição anônima. */
public class JwtCookieAuthFilter extends OncePerRequestFilter {

    private final JwtService jwt;
    private final CookieService cookies;
    private final UsuarioRepository usuarios;

    public JwtCookieAuthFilter(JwtService jwt, CookieService cookies, UsuarioRepository usuarios) {
        this.jwt = jwt;
        this.cookies = cookies;
        this.usuarios = usuarios;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String token = extrairToken(request);
        if (token != null) {
            jwt.validar(token)
                    .flatMap(usuarios::findByIdAndAtivoTrue)
                    .ifPresent(u -> {
                        var principal = new UsuarioAutenticado(u.getId(), u.getPapel());
                        var auth = new UsernamePasswordAuthenticationToken(principal, null,
                                List.of(new SimpleGrantedAuthority("ROLE_" + u.getPapel().name())));
                        SecurityContextHolder.getContext().setAuthentication(auth);
                    });
        }
        chain.doFilter(request, response);
    }

    private String extrairToken(HttpServletRequest request) {
        if (request.getCookies() == null) return null;
        for (Cookie c : request.getCookies()) {
            if (cookies.nome().equals(c.getName()) && !c.getValue().isEmpty()) return c.getValue();
        }
        return null;
    }
}
