package br.com.rcleiloes.analise;

import br.com.rcleiloes.analise.Relatorio.Narrativa;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/** Narrativa determinística (sem IA). A versão com OpenAI é um módulo separado, sob demanda. */
final class NarrativaTemplate {

    private NarrativaTemplate() {}

    static Narrativa gerar(Relatorio r, ImovelParaAnalise imovel) {
        var fin = r.financeiro();
        var jur = r.juridico();
        var doc = r.documentacao();

        // Python imprime o desconto como int 0 quando a avaliação é zero e como float nos demais casos.
        String desconto = imovel.avaliacao().signum() == 0 ? "0" : Double.toString(r.desconto().doubleValue());

        List<String> linhas = new ArrayList<>();
        linhas.add("Decisão sugerida (heurística): " + r.decisao() + ".");
        linhas.add("Score final: " + r.scoreFinal() + " (financeiro " + r.scoreFinanceiro()
                + ", penalidades jurídicas " + jur.penalidadeJuridica() + ").");
        linhas.add("Desconto em relação à avaliação Caixa: " + desconto + "%.");
        linhas.add("Ocupação: " + jur.ocupacao() + " — risco jurídico " + jur.riscoJuridico() + ".");
        linhas.add("Custo total estimado (comprador): R$ " + moeda(fin.custoTotal().doubleValue())
                + " (ITBI estimado R$ " + moeda(fin.itbi().doubleValue())
                + ", alíquota estimada " + Double.toString(fin.aliquotaItbiEstimada().doubleValue()) + ").");
        linhas.add("Averbação (inferência site): " + doc.statusAverbacao() + ". " + doc.resumo());
        if (!jur.riscos().isEmpty()) {
            linhas.add("Alertas: " + String.join("; ", jur.riscos()));
        }
        return new Narrativa(String.join("\n", linhas), "template", null);
    }

    private static String moeda(double v) {
        return String.format(Locale.US, "%,.2f", v);
    }
}
