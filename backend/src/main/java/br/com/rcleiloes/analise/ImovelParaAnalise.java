package br.com.rcleiloes.analise;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.math.BigDecimal;

/**
 * Entrada das regras de due diligence. Os nomes JSON seguem o contrato atual (snake_case).
 * Valores ausentes assumem os mesmos padrões do backend Python (ex.: matrícula não verificada = true).
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record ImovelParaAnalise(
        @JsonProperty("numero_imovel_caixa") String numeroImovelCaixa,
        @JsonProperty("titulo") String titulo,
        @JsonProperty("estado") String estado,
        @JsonProperty("cidade") String cidade,
        @JsonProperty("preco") BigDecimal preco,
        @JsonProperty("avaliacao") BigDecimal avaliacao,
        @JsonProperty("ocupacao") String ocupacao,
        @JsonProperty("ocupacao_detalhe") String ocupacaoDetalhe,
        @JsonProperty("link") String link,
        @JsonProperty("possui_condominio") boolean possuiCondominio,
        @JsonProperty("iptu_pendente") boolean iptuPendente,
        @JsonProperty("sem_matricula_atualizada") Boolean semMatriculaAtualizada,
        @JsonProperty("acao_judicial") boolean acaoJudicial,
        @JsonProperty("nao_averbado") boolean naoAverbado,
        @JsonProperty("indicio_averbacao_positiva") boolean indicioAverbacaoPositiva) {

    public ImovelParaAnalise {
        preco = preco == null ? BigDecimal.ZERO : preco;
        avaliacao = avaliacao == null ? BigDecimal.ZERO : avaliacao;
        semMatriculaAtualizada = semMatriculaAtualizada == null ? Boolean.TRUE : semMatriculaAtualizada;
    }
}
