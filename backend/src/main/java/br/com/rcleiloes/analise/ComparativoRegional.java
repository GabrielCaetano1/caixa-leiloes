package br.com.rcleiloes.analise;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/** Estatísticas por região (UF|CIDADE) sobre imóveis já analisados. */
public final class ComparativoRegional {
    private ComparativoRegional() {}

    public record Item(String estado, String cidade, BigDecimal preco, BigDecimal avaliacao, BigDecimal desconto,
            int scoreFinal, String link) {}

    public record Regiao(
            @JsonProperty("quantidade") int quantidade,
            @JsonProperty("preco_mediano") BigDecimal precoMediano,
            @JsonProperty("avaliacao_mediana") BigDecimal avaliacaoMediana,
            @JsonProperty("desconto_mediano_pct") BigDecimal descontoMedianoPct,
            @JsonProperty("score_final_mediano") BigDecimal scoreFinalMediano,
            @JsonProperty("melhor_oportunidade_link") String melhorOportunidadeLink,
            @JsonProperty("melhor_oportunidade_score") int melhorOportunidadeScore) {}

    public record Resultado(
            @JsonProperty("por_regiao") Map<String, Regiao> porRegiao,
            @JsonProperty("total_analisados") int totalAnalisados) {}

    public static Resultado calcular(List<Item> itens) {
        Map<String, List<Item>> grupos = new LinkedHashMap<>();
        for (Item it : itens) grupos.computeIfAbsent(chave(it), k -> new ArrayList<>()).add(it);

        Map<String, Regiao> saida = new LinkedHashMap<>();
        grupos.forEach((regiao, lista) -> {
            List<BigDecimal> precos = lista.stream().map(Item::preco).filter(p -> p.signum() > 0).toList();
            if (precos.isEmpty()) return;
            List<BigDecimal> avals = lista.stream().map(Item::avaliacao).filter(a -> a.signum() > 0).toList();
            Item melhor = lista.stream().max(Comparator.comparingInt(Item::scoreFinal)).orElseThrow();
            saida.put(regiao, new Regiao(
                    lista.size(),
                    mediana(precos),
                    avals.isEmpty() ? null : mediana(avals),
                    mediana(lista.stream().map(Item::desconto).toList()),
                    mediana(lista.stream().map(i -> BigDecimal.valueOf(i.scoreFinal())).toList()),
                    melhor.link(),
                    melhor.scoreFinal()));
        });
        return new Resultado(saida, itens.size());
    }

    private static String chave(Item it) {
        return valor(it.estado()) + "|" + valor(it.cidade());
    }

    private static String valor(String s) {
        return (s == null || s.isBlank() ? "—" : s.strip()).toUpperCase(Locale.ROOT);
    }

    static BigDecimal mediana(Collection<BigDecimal> valores) {
        List<BigDecimal> v = valores.stream().sorted().toList();
        int n = v.size();
        BigDecimal m = n % 2 == 1 ? v.get(n / 2)
                : v.get(n / 2 - 1).add(v.get(n / 2)).divide(BigDecimal.valueOf(2));
        return m.setScale(2, RoundingMode.HALF_UP);
    }
}
