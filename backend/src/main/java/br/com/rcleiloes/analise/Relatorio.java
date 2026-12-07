package br.com.rcleiloes.analise;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.math.BigDecimal;
import java.util.List;

/** Resultado da due diligence; a forma JSON é o contrato consumido pelo frontend. */
public record Relatorio(
        @JsonProperty("desconto") BigDecimal desconto,
        @JsonProperty("score_financeiro") int scoreFinanceiro,
        @JsonProperty("score_final") int scoreFinal,
        @JsonProperty("decisao") Decisao decisao,
        @JsonProperty("financeiro") Financeiro financeiro,
        @JsonProperty("juridico") Juridico juridico,
        @JsonProperty("documentacao") Documentacao documentacao,
        @JsonProperty("mercado") Mercado mercado,
        @JsonProperty("narrativa") Narrativa narrativa) {

    public enum Decisao { COMPRAR, ANALISAR, EVITAR }

    public record Financeiro(
            @JsonProperty("preco") BigDecimal preco,
            @JsonProperty("avaliacao") BigDecimal avaliacao,
            @JsonProperty("valor_base") BigDecimal valorBase,
            @JsonProperty("aliquota_itbi_estimada") BigDecimal aliquotaItbiEstimada,
            @JsonProperty("itbi") BigDecimal itbi,
            @JsonProperty("cartorio") int cartorio,
            @JsonProperty("certidoes") int certidoes,
            @JsonProperty("debitos_estimados") int debitosEstimados,
            @JsonProperty("custo_total") BigDecimal custoTotal,
            @JsonProperty("observacoes_financeiras") List<String> observacoesFinanceiras) {}

    public record Juridico(
            @JsonProperty("ocupacao") String ocupacao,
            @JsonProperty("risco_juridico") String riscoJuridico,
            @JsonProperty("penalidade_juridica") int penalidadeJuridica,
            @JsonProperty("riscos") List<String> riscos) {}

    public record Documentacao(
            @JsonProperty("status_averbacao") String statusAverbacao,
            @JsonProperty("alerta_matricula") boolean alertaMatricula,
            @JsonProperty("resumo") String resumo,
            @JsonProperty("checklist_cartorio") List<String> checklistCartorio) {}

    public record Mercado(
            @JsonProperty("referencia_institucional") Referencia referenciaInstitucional,
            @JsonProperty("preco_sobre_avaliacao") BigDecimal precoSobreAvaliacao,
            @JsonProperty("preco") BigDecimal preco) {

        public record Referencia(
                @JsonProperty("tipo") String tipo,
                @JsonProperty("valor") BigDecimal valor,
                @JsonProperty("interpretacao") String interpretacao,
                @JsonProperty("desconto_vs_avaliacao_caixa_pct") BigDecimal descontoVsAvaliacaoCaixaPct) {}
    }

    @JsonInclude(JsonInclude.Include.ALWAYS)
    public record Narrativa(
            @JsonProperty("texto") String texto,
            @JsonProperty("fonte") String fonte,
            @JsonProperty("modelo") String modelo) {}
}
