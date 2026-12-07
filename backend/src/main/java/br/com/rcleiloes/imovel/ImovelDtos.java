package br.com.rcleiloes.imovel;

import br.com.rcleiloes.analise.ImovelParaAnalise;
import br.com.rcleiloes.analise.Relatorio;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonUnwrapped;
import java.math.BigDecimal;

/** Formas JSON da API de imóveis (contrato: mesmos nomes e estrutura plana do backend Django). */
public final class ImovelDtos {
    private ImovelDtos() {}

    public record ImovelBase(
            @JsonProperty("numero_imovel_caixa") String numeroImovelCaixa,
            @JsonProperty("titulo") String titulo,
            @JsonProperty("imagem_url") String imagemUrl,
            @JsonProperty("estado") String estado,
            @JsonProperty("cidade") String cidade,
            @JsonProperty("cidade_codigo_caixa") String cidadeCodigoCaixa,
            @JsonProperty("modalidade") String modalidade,
            @JsonProperty("codigo_modalidade_caixa") String codigoModalidadeCaixa,
            @JsonProperty("preco") BigDecimal preco,
            @JsonProperty("avaliacao") BigDecimal avaliacao,
            @JsonProperty("ocupacao") String ocupacao,
            @JsonProperty("link") String link,
            @JsonProperty("possui_condominio") boolean possuiCondominio,
            @JsonProperty("iptu_pendente") boolean iptuPendente,
            @JsonProperty("sem_matricula_atualizada") boolean semMatriculaAtualizada,
            @JsonProperty("acao_judicial") boolean acaoJudicial,
            @JsonProperty("nao_averbado") boolean naoAverbado,
            @JsonProperty("edital") String edital,
            @JsonProperty("indicio_averbacao_positiva") boolean indicioAverbacaoPositiva,
            @JsonProperty("ocupacao_detalhe") String ocupacaoDetalhe,
            @JsonProperty("nao_averbado_detalhe") boolean naoAverbadoDetalhe) {

        public static ImovelBase de(Imovel i) {
            boolean naoAverbado = i.temSinal(Enums.TipoSinal.NAO_AVERBADO);
            return new ImovelBase(
                    i.getNumeroCaixa(), i.getTituloOriginal(), i.getImagemUrl(),
                    i.getCidade().getUfSigla(), i.getCidade().getNome(), i.getCidade().getCodigoCaixa(),
                    i.getModalidade().getNome(), i.getModalidade().getCodigoCaixa(),
                    i.getPreco(), i.getAvaliacao(), i.getOcupacao().name(), i.getLink(),
                    i.temSinal(Enums.TipoSinal.CONDOMINIO), i.temSinal(Enums.TipoSinal.IPTU),
                    !i.matriculaAtualizadaConfirmada(), i.temSinal(Enums.TipoSinal.ACAO_JUDICIAL), naoAverbado,
                    i.getEditalUrl(), i.temSinal(Enums.TipoSinal.AVERBACAO_POSITIVA), i.getOcupacaoDetalhe(),
                    naoAverbado);
        }

        public ImovelParaAnalise paraAnalise() {
            return new ImovelParaAnalise(numeroImovelCaixa, titulo, estado, cidade, preco, avaliacao, ocupacao,
                    ocupacaoDetalhe, link, possuiCondominio, iptuPendente, semMatriculaAtualizada, acaoJudicial,
                    naoAverbado, indicioAverbacaoPositiva);
        }
    }

    /** Imóvel + relatório de due diligence no mesmo nível (estrutura plana, como no Django). */
    public record ImovelEnriquecido(
            @JsonUnwrapped ImovelBase imovel,
            @JsonUnwrapped Relatorio relatorio) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record FavoritoRequest(@JsonProperty("numero_imovel_caixa") String numeroImovelCaixa) {}
}
