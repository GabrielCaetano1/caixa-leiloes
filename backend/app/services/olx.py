"""
OLX não oferece API pública estável para comparação automática em massa.
Aqui: URL de pesquisa sugerida + campos opcionais que você preenche após pesquisa manual.

Opcional no dict do imóvel:
  - preco_referencia_mercado_olx: float (média ou anúncio comparável que você anotou)
  - url_comparacao_olx: str (link da busca ou do anúncio de referência)
"""

from urllib.parse import quote_plus


def _slug_estado_para_subdominio(estado):
    if not estado:
        return "br"
    e = estado.strip().upper()
    mapa = {
        "AC": "ac",
        "AL": "al",
        "AP": "ap",
        "AM": "am",
        "BA": "ba",
        "CE": "ce",
        "DF": "df",
        "ES": "es",
        "GO": "go",
        "MA": "ma",
        "MT": "mt",
        "MS": "ms",
        "MG": "mg",
        "PA": "pa",
        "PB": "pb",
        "PR": "pr",
        "PE": "pe",
        "PI": "pi",
        "RJ": "rj",
        "RN": "rn",
        "RS": "rs",
        "RO": "ro",
        "RR": "rr",
        "SC": "sc",
        "SP": "sp",
        "SE": "se",
        "TO": "to",
    }
    return mapa.get(e, "br")


def montar_url_busca_olx(imovel):
    """
    Abre uma busca genérica de venda no estado; refine cidade/filtros no site.
    """
    estado = imovel.get("estado") or ""
    cidade = imovel.get("cidade") or ""
    sub = _slug_estado_para_subdominio(estado)
    q = quote_plus(f"{cidade} imóvel".strip())
    if sub == "br":
        return f"https://www.olx.com.br/imoveis/venda?q={q}"
    return f"https://{sub}.olx.com.br/imoveis/venda?q={q}"


def comparar_preco_com_referencia_olx(imovel, desconto_vs_avaliacao_caixa):
    preco = float(imovel.get("preco") or 0)
    ref = imovel.get("preco_referencia_mercado_olx")

    if ref is None or ref <= 0 or preco <= 0:
        return {
            "disponivel": False,
            "mensagem": (
                "Informe preco_referencia_mercado_olx no imóvel após pesquisar no OLX "
                "(ou use o endpoint que aceita query param referencia_mercado)."
            ),
            "url_busca_sugerida": montar_url_busca_olx(imovel),
        }

    ref = float(ref)
    # Positivo = leilão mais barato que sua referência de mercado
    pct_vs_olx = round((ref - preco) / ref * 100, 2) if ref else 0.0

    return {
        "disponivel": True,
        "preco_caixa": preco,
        "preco_referencia_mercado": ref,
        "desconto_percentual_vs_referencia_olx": pct_vs_olx,
        "desconto_percentual_vs_avaliacao_caixa": desconto_vs_avaliacao_caixa,
        "url_busca_sugerida": imovel.get("url_comparacao_olx") or montar_url_busca_olx(imovel),
    }
