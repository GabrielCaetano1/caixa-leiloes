package br.com.rcleiloes.analise;

import br.com.rcleiloes.analise.Relatorio.Mercado;
import java.math.BigDecimal;
import java.math.RoundingMode;

/** Referência de mercado = avaliação Caixa (não é média OLX/FIPE). */
final class AnaliseMercado {

    private static final String INTERPRETACAO =
            "Percentual abaixo é desconto em relação à avaliação divulgada pela Caixa, "
                    + "não a uma média OLX ou FIPE imobiliária.";

    private AnaliseMercado() {}

    static Mercado analisar(ImovelParaAnalise imovel, BigDecimal descontoPct) {
        BigDecimal preco = imovel.preco();
        BigDecimal aval = imovel.avaliacao();
        BigDecimal fator = (aval.signum() > 0 && preco.signum() > 0)
                ? preco.divide(aval, 4, RoundingMode.HALF_UP) : null;
        return new Mercado(
                new Mercado.Referencia("avaliacao_caixa", aval, INTERPRETACAO, descontoPct), fator, preco);
    }
}
