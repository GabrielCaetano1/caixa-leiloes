"""
Narrativa para decisão: template determinístico + texto opcional via OpenAI.
Defina OPENAI_API_KEY no ambiente para ativar IA (modelo configurável OPENAI_MODEL, default gpt-4o-mini).
"""

import json
import os
import urllib.error
import urllib.request


def _relatorio_template(imovel, relatorio):
    fin = relatorio.get("financeiro") or {}
    jur = relatorio.get("juridico") or {}
    doc = relatorio.get("documentacao") or {}
    mkt = relatorio.get("mercado") or {}

    linhas = [
        f"Decisão sugerida (heurística): {relatorio.get('decisao')}.",
        f"Score final: {relatorio.get('score_final')} (financeiro {relatorio.get('score_financeiro')}, "
        f"penalidades jurídicas {jur.get('penalidade_juridica', 0)}).",
        f"Desconto em relação à avaliação Caixa: {relatorio.get('desconto')}%.",
        f"Ocupação: {jur.get('ocupacao')} — risco jurídico {jur.get('risco_juridico')}.",
        f"Custo total estimado (comprador): R$ {fin.get('custo_total', 0):,.2f} "
        f"(ITBI estimado R$ {fin.get('itbi', 0):,.2f}, alíquota estimada {fin.get('aliquota_itbi_estimada', 0)}).",
        f"Averbação (inferência site): {doc.get('status_averbacao')}. {doc.get('resumo', '')}",
    ]

    if jur.get("riscos"):
        linhas.append("Alertas: " + "; ".join(jur["riscos"]))

    return "\n".join(linhas)


def narrativa_openai(imovel, relatorio):
    key = os.getenv("OPENAI_API_KEY")
    if not key:
        return None

    model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
    resumo = {
        "imovel": {
            "titulo": imovel.get("titulo"),
            "cidade": imovel.get("cidade"),
            "estado": imovel.get("estado"),
            "modalidade": imovel.get("modalidade"),
            "preco": imovel.get("preco"),
            "avaliacao": imovel.get("avaliacao"),
            "link": imovel.get("link"),
            "edital": imovel.get("edital"),
        },
        "analise": relatorio,
    }

    prompt = (
        "Você é assistente para comprador de imóveis de leilão/venda direta da Caixa no Brasil. "
        "Com base no JSON, produza um relatório em português: (1) resumo executivo, "
        "(2) riscos jurídicos e ocupação, (3) custos e ITBI estimados, (4) documentação/averbação, "
        "(5) próximos passos práticos. "
        "Deixe claro que não é assessoria jurídica. Máximo 12 frases curtas.\n\n"
        + json.dumps(resumo, ensure_ascii=False)
    )

    body = json.dumps(
        {
            "model": model,
            "messages": [
                {"role": "system", "content": "Respostas objetivas, em português do Brasil."},
                {"role": "user", "content": prompt},
            ],
            "temperature": 0.35,
        },
        ensure_ascii=False,
    ).encode("utf-8")

    req = urllib.request.Request(
        "https://api.openai.com/v1/chat/completions",
        data=body,
        headers={
            "Authorization": f"Bearer {key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            data = json.loads(resp.read().decode())
        texto = data["choices"][0]["message"]["content"].strip()
        return {"texto": texto, "modelo": model, "fonte": "openai"}
    except (urllib.error.HTTPError, urllib.error.URLError, KeyError, json.JSONDecodeError) as exc:
        return {
            "texto": None,
            "fonte": "openai_erro",
            "erro": str(exc),
        }


def gerar_narrativa(imovel, relatorio):
    ia = narrativa_openai(imovel, relatorio)
    if ia and ia.get("texto"):
        return ia

    return {
        "texto": _relatorio_template(imovel, relatorio),
        "fonte": "template",
        "modelo": None,
    }
