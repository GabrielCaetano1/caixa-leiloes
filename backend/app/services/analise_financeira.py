def calcular_desconto(preco, avaliacao):
    if avaliacao == 0:
        return 0
    return round(((avaliacao - preco) / avaliacao) * 100, 2)


# Alíquota aproximada só para orçamento; o valor oficial é da prefeitura (base de cálculo pode mudar).
ALIQUOTA_ITBI_PADRAO = 0.03


def aliquota_itbi_estimada(imovel):
    cidade = (imovel.get("cidade") or "").strip().lower()
    # Exemplos — amplie conforme cidades que você buscar de verdade
    por_cidade = {
        "fortaleza": 0.04,
        "são paulo": 0.02,
        "sao paulo": 0.02,
        "rio de janeiro": 0.02,
        "belo horizonte": 0.02,
    }
    return por_cidade.get(cidade, ALIQUOTA_ITBI_PADRAO)


def calcular_itbi(valor_base, imovel=None, aliquota=None):
    if aliquota is None:
        aliquota = aliquota_itbi_estimada(imovel or {})
    return round(valor_base * aliquota, 2)


def calcular_custos_cartorio(valor_imovel):
    """
    Estimativa média (pode variar por estado)
    """
    if valor_imovel <= 100000:
        return 2500
    elif valor_imovel <= 300000:
        return 3500
    elif valor_imovel <= 600000:
        return 5000
    else:
        return 7000


def estimar_debitos(imovel):
    """
    Estimativa conservadora de dívidas
    """
    debitos = 0
    observacoes = []

    if imovel.get("possui_condominio"):
        debitos += 5000
        observacoes.append("Possível débito de condomínio")

    if imovel.get("iptu_pendente"):
        debitos += 3000
        observacoes.append("Possível débito de IPTU")

    return debitos, observacoes


def calcular_custo_total(imovel):
    preco = imovel.get("preco", 0)
    avaliacao = imovel.get("avaliacao", 0)

    valor_base = max(preco, avaliacao)

    itbi = calcular_itbi(valor_base, imovel=imovel)
    cartorio = calcular_custos_cartorio(valor_base)
    certidoes = 500

    debitos, obs_debitos = estimar_debitos(imovel)

    custo_total = preco + itbi + cartorio + certidoes + debitos

    return {
        "preco": preco,
        "avaliacao": avaliacao,
        "valor_base": valor_base,
        "aliquota_itbi_estimada": aliquota_itbi_estimada(imovel),
        "itbi": itbi,
        "cartorio": cartorio,
        "certidoes": certidoes,
        "debitos_estimados": debitos,
        "custo_total": custo_total,
        "observacoes_financeiras": obs_debitos
    }


def calcular_score_financeiro(imovel):
    desconto = calcular_desconto(
        imovel.get("preco", 0),
        imovel.get("avaliacao", 0)
    )

    score = 0

    if desconto > 50:
        score += 40
    elif desconto > 35:
        score += 30
    elif desconto > 20:
        score += 15

    if imovel.get("preco", 0) < 250000:
        score += 20

    cidade = imovel.get("cidade")
    if cidade and str(cidade).upper() != "DESCONHECIDO":
        score += 5

    return score, desconto