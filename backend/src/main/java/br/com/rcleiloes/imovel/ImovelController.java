package br.com.rcleiloes.imovel;

import br.com.rcleiloes.analise.Relatorio.Decisao;
import br.com.rcleiloes.imovel.ImovelDtos.ImovelEnriquecido;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Arrays;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/imoveis")
public class ImovelController {

    private static final DateTimeFormatter FORMATO = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")
            .withZone(ZoneId.of("America/Sao_Paulo"));

    private final ImovelService service;

    public ImovelController(ImovelService service) {
        this.service = service;
    }

    @GetMapping({"", "/"})
    Object listar(@RequestParam(required = false) String estado, @RequestParam(required = false) String cidade,
            @RequestParam(required = false) String modalidades,
            @RequestParam(required = false, defaultValue = "false") String envelope,
            @RequestParam(required = false) String detalhes) { // "detalhes" era do scraper; aceito e ignorado
        var lista = service.buscar(ImovelService.validarUf(estado), cidade, codigos(modalidades));
        if (!"true".equalsIgnoreCase(envelope)) return lista;
        Map<String, Object> corpo = new LinkedHashMap<>();
        corpo.put("imoveis", lista);
        corpo.put("avisos_caixa", service.ultimaAtualizacao()
                .map(t -> List.of("Resultados do banco local (atualizados em " + FORMATO.format(t) + ")."))
                .orElse(List.of()));
        return corpo;
    }

    @GetMapping("/comparativo-regional")
    Map<String, Object> comparativo(@RequestParam(required = false) String estado,
            @RequestParam(required = false) String cidade, @RequestParam(required = false) String modalidades) {
        var lista = service.buscar(ImovelService.validarUf(estado), cidade, codigos(modalidades));
        Map<String, Object> corpo = new LinkedHashMap<>();
        corpo.put("comparativo", service.comparar(lista));
        corpo.put("imoveis", lista);
        return corpo;
    }

    @GetMapping("/oportunidades")
    List<ImovelEnriquecido> oportunidades(@RequestParam(required = false) String estado,
            @RequestParam(required = false) String cidade, @RequestParam(required = false) String modalidades,
            @RequestParam(required = false) String limite, @RequestParam(name = "max_itens", required = false) String maxItens,
            @RequestParam(name = "incluir_evitar", required = false, defaultValue = "false") String incluirEvitar) {
        int lim = Math.clamp(inteiro(limite, 5), 1, 100);
        int max = Math.clamp(inteiro(maxItens, 150), 1, 2000);
        boolean comEvitar = "true".equalsIgnoreCase(incluirEvitar);

        return service.buscar(ImovelService.validarUf(estado), cidade, codigos(modalidades)).stream()
                .limit(max)
                .filter(e -> comEvitar || e.relatorio().decisao() != Decisao.EVITAR)
                .sorted(Comparator.comparingInt((ImovelEnriquecido e) -> e.relatorio().scoreFinal()).reversed())
                .limit(lim)
                .toList();
    }

    private static List<String> codigos(String csv) {
        if (csv == null || csv.isBlank()) return null;
        return Arrays.stream(csv.split(",")).map(String::strip).filter(s -> !s.isEmpty()).toList();
    }

    /** Valor inválido cai no padrão, como no Django. */
    private static int inteiro(String valor, int padrao) {
        try {
            return valor == null ? padrao : Integer.parseInt(valor.strip());
        } catch (NumberFormatException e) {
            return padrao;
        }
    }
}
