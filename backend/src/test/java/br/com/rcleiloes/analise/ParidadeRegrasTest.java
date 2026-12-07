package br.com.rcleiloes.analise;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.File;
import java.util.ArrayList;
import java.util.List;
import br.com.rcleiloes.testutil.JsonParity;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * Compara a saída do Java com a do backend Django para os mesmos imóveis.
 * Fixtures: contract-tests/django/regras_gerar_relatorio.json (geradas com o Python antes da remoção).
 */
class ParidadeRegrasTest {

    private static final JsonMapper MAPPER = JsonMapper.builder().build();
    private final DueDiligenceService service = new DueDiligenceService();

    @Test
    void relatorioIgualAoDjangoParaTodosOsCasos() {
        JsonNode casos = MAPPER.readTree(new File("../contract-tests/django/regras_gerar_relatorio.json"));
        assertThat(casos.size()).isGreaterThan(100);

        List<String> divergencias = new ArrayList<>();
        for (JsonNode caso : casos) {
            ImovelParaAnalise entrada = MAPPER.treeToValue(caso.get("entrada"), ImovelParaAnalise.class);
            JsonNode atual = MAPPER.valueToTree(service.gerar(entrada));
            JsonParity.comparar(caso.get("saida"), atual, entrada.numeroImovelCaixa(), divergencias);
        }
        assertThat(divergencias).as("divergências Java x Django").isEmpty();
    }
}
