from .analise_financeira import (calcular_custo_total,calcular_score_financeiro)
from .analise_juridica import analisar_risco_juridico
from .documentacao import analisar_documentacao
from .mercado import analise_mercado
from .relatorio_narrativo import gerar_narrativa


def gerar_relatorio(imovel):
    # 📊 Financeiro
    financeiro = calcular_custo_total(imovel)
    score_financeiro, desconto = calcular_score_financeiro(imovel)

    # ⚖️ Jurídico
    juridico = analisar_risco_juridico(imovel)

    # 📄 Documentação / averbação (sinais do site + checklist)
    documentacao = analisar_documentacao(imovel)

    # 📈 Mercado (referência principal = avaliação Caixa)
    mercado = analise_mercado(imovel, desconto)

    # 🧠 Score final
    score_final = score_financeiro + juridico["penalidade_juridica"]

    # 🎯 Decisão
    if score_final >= 60:
        decisao = "COMPRAR"
    elif score_final >= 30:
        decisao = "ANALISAR"
    else:
        decisao = "EVITAR"

    relatorio = {
        "desconto": desconto,
        "score_financeiro": score_financeiro,
        "score_final": score_final,
        "decisao": decisao,
        "financeiro": financeiro,
        "juridico": juridico,
        "documentacao": documentacao,
        "mercado": mercado,
    }

    relatorio["narrativa"] = gerar_narrativa(imovel, relatorio)
    return relatorio