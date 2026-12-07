package br.com.rcleiloes.usuario;

import br.com.rcleiloes.auth.CookieService;
import br.com.rcleiloes.auth.JwtService;
import br.com.rcleiloes.auth.UsuarioAutenticado;
import br.com.rcleiloes.usuario.UsuarioDtos.AtualizarPerfilRequest;
import br.com.rcleiloes.usuario.UsuarioDtos.LoginRequest;
import br.com.rcleiloes.usuario.UsuarioDtos.RegistroRequest;
import br.com.rcleiloes.usuario.UsuarioDtos.UsuarioResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final UsuarioService service;
    private final JwtService jwt;
    private final CookieService cookies;

    public AuthController(UsuarioService service, JwtService jwt, CookieService cookies) {
        this.service = service;
        this.jwt = jwt;
        this.cookies = cookies;
    }

    @PostMapping("/register")
    ResponseEntity<UsuarioResponse> registrar(@Valid @RequestBody RegistroRequest req) {
        return comSessao(service.registrar(req));
    }

    @PostMapping("/login")
    ResponseEntity<UsuarioResponse> login(@Valid @RequestBody LoginRequest req, HttpServletRequest http) {
        return comSessao(service.login(req.email(), req.senha(), http.getRemoteAddr()));
    }

    @PostMapping("/logout")
    ResponseEntity<Map<String, String>> logout() {
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookies.apagar().toString())
                .body(Map.of("mensagem", "Deslogado com sucesso"));
    }

    @GetMapping("/me")
    UsuarioResponse me(@AuthenticationPrincipal UsuarioAutenticado atual) {
        return UsuarioResponse.de(service.buscar(atual.id()));
    }

    @PatchMapping("/me")
    UsuarioResponse atualizarMe(@AuthenticationPrincipal UsuarioAutenticado atual,
            @Valid @RequestBody AtualizarPerfilRequest req) {
        return UsuarioResponse.de(service.atualizarPerfil(atual.id(), req));
    }

    private ResponseEntity<UsuarioResponse> comSessao(Usuario usuario) {
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookies.criar(jwt.criarToken(usuario)).toString())
                .body(UsuarioResponse.de(usuario));
    }
}
