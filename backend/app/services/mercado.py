"""
Mercado: usa principalmente avaliação Caixa como referência institucional.
Comparativo regional entre imóveis já retornados pelo scraper (mesma busca).
"""

from statistics import median


def analise_mercado(imovel, desconto_vs_avaliacao_caixa):
    """
    desconto_vs_avaliacao_caixa: % (avaliação - preço) / avaliação da Caixa.
    """
    preco = float(imovel.get("preco") or 0)
    aval = float(imovel.get("avaliacao") or 0)

    referencia = {
        "tipo": "avaliacao_caixa",
        "valor": aval,
        "interpretacao": (
            "Percentual abaixo é desconto em relação à avaliação divulgada pela Caixa, "
            "não a uma média OLX ou FIPE imobiliária."
        ),
        "desconto_vs_avaliacao_caixa_pct": desconto_vs_avaliacao_caixa,
    }

    if aval > 0 and preco > 0:
        fator = round(preco / aval, 4)
    else:
        fator = None

    return {
        "referencia_institucional": referencia,
        "preco_sobre_avaliacao": fator,
        "preco": preco,
    }


def _chave_regiao(item):
    est = (item.get("estado") or "—").strip().upper()
    cid = (item.get("cidade") or "—").strip().upper()
    return f"{est}|{cid}"


def comparativo_regiao(itens_enriquecidos):
    """
    itens_enriquecidos: lista de dicts (imovel + campos do relatório).
    """
    from collections import defaultdict

    grupos = defaultdict(list)
    for it in itens_enriquecidos:
        grupos[_chave_regiao(it)].append(it)

    saida = {}
    for regiao, lista in grupos.items():
        precos = [float(x.get("preco") or 0) for x in lista if float(x.get("preco") or 0) > 0]
        avals = [float(x.get("avaliacao") or 0) for x in lista if float(x.get("avaliacao") or 0) > 0]
        descontos = [float(x.get("desconto") or 0) for x in lista]
        scores = [float(x.get("score_final") or 0) for x in lista]

        if not precos:
            continue

        melhor = max(lista, key=lambda x: float(x.get("score_final") or 0))

        saida[regiao] = {
            "quantidade": len(lista),
            "preco_mediano": round(median(precos), 2),
            "avaliacao_mediana": round(median(avals), 2) if avals else None,
            "desconto_mediano_pct": round(median(descontos), 2) if descontos else None,
            "score_final_mediano": round(median(scores), 2) if scores else None,
            "melhor_oportunidade_link": melhor.get("link"),
            "melhor_oportunidade_score": melhor.get("score_final"),
        }

    return {"por_regiao": saida, "total_analisados": len(itens_enriquecidos)}
