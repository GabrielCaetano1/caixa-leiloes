package br.com.rcleiloes.analise;

import br.com.rcleiloes.analise.Relatorio.Juridico;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/** Penalidades jurídicas a partir de sinais do anúncio (heurísticos, não substituem matrícula/edital). */
final class AnaliseJuridica {

    private AnaliseJuridica() {}

    static String ocupacaoParaAnalise(ImovelParaAnalise imovel, BigDecimal desconto) {
        for (String v : new String[] {imovel.ocupacaoDetalhe(), imovel.ocupacao()}) {
            if (v != null && !v.isEmpty() && !"DESCONHECIDO".equals(v)) return v;
        }
        return inferirOcupacao(imovel, desconto);
    }

    static String inferirOcupacao(ImovelParaAnalise imovel, BigDecimal desconto) {
        String texto = imovel.titulo() == null ? "" : imovel.titulo().toLowerCase(Locale.ROOT);
        if (texto.contains("desocupado")) return "DESOCUPADO";
        if (texto.contains("ocupado")) return "OCUPADO";
        if (texto.contains("sem visitação")) return "PROVAVELMENTE_OCUPADO";
        if (desconto.compareTo(BigDecimal.valueOf(50)) > 0) return "PROVAVELMENTE_OCUPADO";
        return "DESCONHECIDO";
    }

    static Juridico analisar(ImovelParaAnalise imovel, BigDecimal desconto) {
        List<String> riscos = new ArrayList<>();
        int penalidade = 0;

        String ocupacao = ocupacaoParaAnalise(imovel, desconto);
        switch (ocupacao) {
            case "OCUPADO" -> {
                riscos.add("Imóvel ocupado: possível ação de despejo ou acordo.");
                penalidade -= 40;
            }
            case "PROVAVELMENTE_OCUPADO" -> {
                riscos.add("Alta chance de estar ocupado.");
                penalidade -= 25;
            }
            case "DESCONHECIDO" -> {
                riscos.add("Situação de ocupação não informada.");
                penalidade -= 10;
            }
            default -> { }
        }
        if (imovel.possuiCondominio()) {
            riscos.add("Possível débito de condomínio.");
            penalidade -= 15;
        }
        if (imovel.iptuPendente()) {
            riscos.add("Possível débito de IPTU.");
            penalidade -= 10;
        }
        if (imovel.semMatriculaAtualizada()) {
            riscos.add("Matrícula não verificada.");
            penalidade -= 10;
        }
        if (imovel.acaoJudicial()) {
            riscos.add("Possível ação judicial ou ônus.");
            penalidade -= 40;
        }
        if (imovel.naoAverbado()) {
            riscos.add("Imóvel pode não estar averbado corretamente.");
            penalidade -= 20;
        }

        String nivel = penalidade <= -60 ? "ALTO" : penalidade <= -30 ? "MÉDIO" : "BAIXO";
        return new Juridico(ocupacao, nivel, penalidade, riscos);
    }
}
