package br.com.rcleiloes.analise;

import br.com.rcleiloes.analise.Relatorio.Documentacao;
import java.util.List;

/** Síntese do que o anúncio expõe sobre averbação/matrícula, mais checklist fixo de cartório. */
final class AnaliseDocumentacao {

    private static final List<String> CHECKLIST = List.of(
            "Ler PDF do edital (link em imovel.edital, se existir).",
            "Pedir certidão de matrícula atualizada e ônus ao cartório.",
            "Verificar averbação de benfeitorias e regularidade fiscal (IPTU/condomínio).");

    private AnaliseDocumentacao() {}

    static Documentacao analisar(ImovelParaAnalise imovel) {
        String status;
        String nota;
        if (imovel.naoAverbado()) {
            status = "NAO_AVERBADO_MENCIONADO";
            nota = "Texto do anúncio menciona não averbação ou pendência de averbação.";
        } else if (imovel.indicioAverbacaoPositiva()) {
            status = "MENCAO_POSITIVA_NO_HTML";
            nota = "Há menção a averbação no texto analisado; confira matrícula e PDF do edital.";
        } else {
            status = "INDETERMINADO_PELO_SITE";
            nota = "Averbação não inferida automaticamente. Somente edital + matrícula confirmam situação real.";
        }
        return new Documentacao(status, imovel.semMatriculaAtualizada(), nota, CHECKLIST);
    }
}
