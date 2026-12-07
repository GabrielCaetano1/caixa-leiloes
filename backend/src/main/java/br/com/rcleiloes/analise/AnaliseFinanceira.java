package br.com.rcleiloes.analise;

import br.com.rcleiloes.analise.Relatorio.Financeiro;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/** Custos estimados e score financeiro. Valores de ITBI/cartório são estimativas, não oficiais. */
final class AnaliseFinanceira {

    static final BigDecimal ALIQUOTA_ITBI_PADRAO = new BigDecimal("0.03");
    private static final Map<String, BigDecimal> ALIQUOTA_POR_CIDADE = Map.of(
            "fortaleza", new BigDecimal("0.04"),
            "são paulo", new BigDecimal("0.02"),
            "sao paulo", new BigDecimal("0.02"),
            "rio de janeiro", new BigDecimal("0.02"),
            "belo horizonte", new BigDecimal("0.02"));
    private static final int CERTIDOES = 500;
    private static final int DEBITO_CONDOMINIO = 5000;
    private static final int DEBITO_IPTU = 3000;

    private AnaliseFinanceira() {}

    /** Desconto percentual sobre a avaliação, com 2 casas; 0 se a avaliação for zero. */
    static BigDecimal calcularDesconto(BigDecimal preco, BigDecimal avaliacao) {
        if (avaliacao.signum() == 0) {
            return BigDecimal.ZERO;
        }
        return avaliacao.subtract(preco).multiply(BigDecimal.valueOf(100))
                .divide(avaliacao, 2, RoundingMode.HALF_UP);
    }

    static BigDecimal aliquotaItbi(ImovelParaAnalise imovel) {
        String cidade = imovel.cidade() == null ? "" : imovel.cidade().strip().toLowerCase(Locale.ROOT);
        return ALIQUOTA_POR_CIDADE.getOrDefault(cidade, ALIQUOTA_ITBI_PADRAO);
    }

    static int custosCartorio(BigDecimal valor) {
        if (valor.compareTo(BigDecimal.valueOf(100_000)) <= 0) return 2500;
        if (valor.compareTo(BigDecimal.valueOf(300_000)) <= 0) return 3500;
        if (valor.compareTo(BigDecimal.valueOf(600_000)) <= 0) return 5000;
        return 7000;
    }

    static Financeiro custoTotal(ImovelParaAnalise imovel) {
        BigDecimal preco = imovel.preco();
        BigDecimal avaliacao = imovel.avaliacao();
        BigDecimal valorBase = preco.max(avaliacao);
        BigDecimal aliquota = aliquotaItbi(imovel);
        BigDecimal itbi = valorBase.multiply(aliquota).setScale(2, RoundingMode.HALF_UP);
        int cartorio = custosCartorio(valorBase);

        int debitos = 0;
        List<String> observacoes = new ArrayList<>();
        if (imovel.possuiCondominio()) {
            debitos += DEBITO_CONDOMINIO;
            observacoes.add("Possível débito de condomínio");
        }
        if (imovel.iptuPendente()) {
            debitos += DEBITO_IPTU;
            observacoes.add("Possível débito de IPTU");
        }

        BigDecimal total = preco.add(itbi).add(BigDecimal.valueOf(cartorio))
                .add(BigDecimal.valueOf(CERTIDOES)).add(BigDecimal.valueOf(debitos));
        return new Financeiro(preco, avaliacao, valorBase, aliquota, itbi, cartorio, CERTIDOES, debitos, total,
                observacoes);
    }

    static int scoreFinanceiro(ImovelParaAnalise imovel, BigDecimal desconto) {
        int score = 0;
        if (desconto.compareTo(BigDecimal.valueOf(50)) > 0) score += 40;
        else if (desconto.compareTo(BigDecimal.valueOf(35)) > 0) score += 30;
        else if (desconto.compareTo(BigDecimal.valueOf(20)) > 0) score += 15;

        if (imovel.preco().compareTo(BigDecimal.valueOf(250_000)) < 0) score += 20;

        String cidade = imovel.cidade();
        if (cidade != null && !cidade.isEmpty() && !"DESCONHECIDO".equalsIgnoreCase(cidade)) score += 5;
        return score;
    }
}
