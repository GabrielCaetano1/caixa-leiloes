def _desconto_percentual(imovel):
    if imovel.get("desconto") is not None:
        return float(imovel["desconto"])
    avaliacao = imovel.get("avaliacao") or 0
    preco = imovel.get("preco") or 0
    if avaliacao <= 0:
        return 0.0
    return round(((avaliacao - preco) / avaliacao) * 100, 2)


def ocupacao_para_analise(imovel):
    """
    Prioriza o que o scraper já extraiu (lista + página de detalhe).
    Só infere pelo título/desconto se ainda for desconhecido.
    """
    for chave in ("ocupacao_detalhe", "ocupacao"):
        v = imovel.get(chave)
        if v and v != "DESCONHECIDO":
            return v
    return inferir_ocupacao(imovel)


def inferir_ocupacao(imovel):
    texto = (imovel.get("titulo") or "").lower()

    if "desocupado" in texto:
        return "DESOCUPADO"

    if "ocupado" in texto:
        return "OCUPADO"

    if "sem visitação" in texto:
        return "PROVAVELMENTE_OCUPADO"

    if _desconto_percentual(imovel) > 50:
        return "PROVAVELMENTE_OCUPADO"

    return "DESCONHECIDO"


def analisar_risco_juridico(imovel):
    riscos = []
    penalidade = 0

    # 🔎 Ocupação (dados do site primeiro; heurística só se faltar)
    ocupacao = ocupacao_para_analise(imovel)

    if ocupacao == "OCUPADO":
        riscos.append("Imóvel ocupado: possível ação de despejo ou acordo.")
        penalidade -= 40

    elif ocupacao == "PROVAVELMENTE_OCUPADO":
        riscos.append("Alta chance de estar ocupado.")
        penalidade -= 25

    elif ocupacao == "DESCONHECIDO":
        riscos.append("Situação de ocupação não informada.")
        penalidade -= 10

    # 💸 Débitos
    if imovel.get("possui_condominio"):
        riscos.append("Possível débito de condomínio.")
        penalidade -= 15

    if imovel.get("iptu_pendente"):
        riscos.append("Possível débito de IPTU.")
        penalidade -= 10

    # 📄 Documentação
    if imovel.get("sem_matricula_atualizada", True):
        riscos.append("Matrícula não verificada.")
        penalidade -= 10

    if imovel.get("acao_judicial"):
        riscos.append("Possível ação judicial ou ônus.")
        penalidade -= 40

    if imovel.get("nao_averbado"):
        riscos.append("Imóvel pode não estar averbado corretamente.")
        penalidade -= 20

    # ⚖️ Classificação final
    if penalidade <= -60:
        nivel = "ALTO"
    elif penalidade <= -30:
        nivel = "MÉDIO"
    else:
        nivel = "BAIXO"

    return {
        "ocupacao": ocupacao,
        "risco_juridico": nivel,
        "penalidade_juridica": penalidade,
        "riscos": riscos
    }