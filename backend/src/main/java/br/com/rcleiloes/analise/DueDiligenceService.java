package br.com.rcleiloes.analise;

import br.com.rcleiloes.analise.Relatorio.Decisao;
import java.math.BigDecimal;
import org.springframework.stereotype.Service;

/** Orquestra as análises e calcula score e decisão. Sem I/O: pode ser chamado por qualquer camada. */
@Service
public class DueDiligenceService {

    static final int LIMITE_COMPRAR = 60;
    static final int LIMITE_ANALISAR = 30;

    public Relatorio gerar(ImovelParaAnalise imovel) {
        BigDecimal desconto = AnaliseFinanceira.calcularDesconto(imovel.preco(), imovel.avaliacao());
        int scoreFinanceiro = AnaliseFinanceira.scoreFinanceiro(imovel, desconto);
        var financeiro = AnaliseFinanceira.custoTotal(imovel);
        var juridico = AnaliseJuridica.analisar(imovel, desconto);
        var documentacao = AnaliseDocumentacao.analisar(imovel);
        var mercado = AnaliseMercado.analisar(imovel, desconto);

        int scoreFinal = scoreFinanceiro + juridico.penalidadeJuridica();
        Decisao decisao = scoreFinal >= LIMITE_COMPRAR ? Decisao.COMPRAR
                : scoreFinal >= LIMITE_ANALISAR ? Decisao.ANALISAR : Decisao.EVITAR;

        var semNarrativa = new Relatorio(desconto, scoreFinanceiro, scoreFinal, decisao, financeiro, juridico,
                documentacao, mercado, null);
        return new Relatorio(desconto, scoreFinanceiro, scoreFinal, decisao, financeiro, juridico, documentacao,
                mercado, NarrativaTemplate.gerar(semNarrativa, imovel));
    }
}
