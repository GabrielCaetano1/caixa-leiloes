package br.com.rcleiloes.usuario;

import br.com.rcleiloes.auth.UsuarioAutenticado;
import br.com.rcleiloes.usuario.UsuarioDtos.AdminAtualizarRequest;
import br.com.rcleiloes.usuario.UsuarioDtos.UsuarioResponse;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Rotas restritas a administradores (ver SecurityConfig: /auth/users/** exige ROLE_ADMIN). */
@RestController
@RequestMapping("/auth/users")
public class AdminUsuarioController {

    private final UsuarioService service;

    public AdminUsuarioController(UsuarioService service) {
        this.service = service;
    }

    @GetMapping
    List<UsuarioResponse> listar() {
        return service.listar().stream().map(UsuarioResponse::de).toList();
    }

    @PatchMapping("/{id}")
    UsuarioResponse atualizar(@PathVariable Long id, @Valid @RequestBody AdminAtualizarRequest req,
            @AuthenticationPrincipal UsuarioAutenticado admin) {
        return UsuarioResponse.de(service.atualizarComoAdmin(id, req, admin.id()));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void apagar(@PathVariable Long id, @AuthenticationPrincipal UsuarioAutenticado admin) {
        service.apagar(id, admin.id());
    }
}
