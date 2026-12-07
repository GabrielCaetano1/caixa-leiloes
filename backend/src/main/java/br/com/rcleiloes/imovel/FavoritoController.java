package br.com.rcleiloes.imovel;

import br.com.rcleiloes.auth.UsuarioAutenticado;
import br.com.rcleiloes.imovel.ImovelDtos.FavoritoRequest;
import br.com.rcleiloes.imovel.ImovelDtos.ImovelEnriquecido;
import br.com.rcleiloes.web.ApiException;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/imoveis/favoritos")
public class FavoritoController {

    private static final String NUMERO_OBRIGATORIO = "numero_imovel_caixa é obrigatório";

    private final FavoritoService service;

    public FavoritoController(FavoritoService service) {
        this.service = service;
    }

    @GetMapping
    List<ImovelEnriquecido> listar(@AuthenticationPrincipal UsuarioAutenticado atual) {
        return service.listar(atual.id());
    }

    @PostMapping
    ResponseEntity<Map<String, String>> adicionar(@AuthenticationPrincipal UsuarioAutenticado atual,
            @RequestBody FavoritoRequest req) {
        service.adicionar(atual.id(), exigir(req.numeroImovelCaixa()));
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("detail", "Favoritado com sucesso"));
    }

    /** O número pode vir na query ou no corpo JSON (o frontend atual usa o corpo). */
    @DeleteMapping
    Map<String, String> remover(@AuthenticationPrincipal UsuarioAutenticado atual,
            @RequestParam(name = "numero_imovel_caixa", required = false) String numeroQuery,
            @RequestBody(required = false) FavoritoRequest req) {
        String numero = numeroQuery != null ? numeroQuery : req == null ? null : req.numeroImovelCaixa();
        service.remover(atual.id(), exigir(numero));
        return Map.of("detail", "Removido dos favoritos com sucesso");
    }

    private static String exigir(String numero) {
        if (numero == null || numero.isBlank()) throw new ApiException(HttpStatus.BAD_REQUEST, NUMERO_OBRIGATORIO);
        return numero.strip();
    }
}
