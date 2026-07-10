import re
import unicodedata
import requests
from bs4 import BeautifulSoup

URL_BASE = "https://venda-imoveis.caixa.gov.br/sistema/busca-imovel.asp"
URL_PESQUISA = "https://venda-imoveis.caixa.gov.br/sistema/carregaPesquisaImoveis.asp"
URL_CIDADES = "https://venda-imoveis.caixa.gov.br/sistema/carregaListaCidades.asp"
URL_LISTA_IMOVEIS = "https://venda-imoveis.caixa.gov.br/sistema/carregaListaImoveis.asp"
URL_DETALHE_IMOVEL = "https://venda-imoveis.caixa.gov.br/sistema/detalhe-imovel.asp"

# Códigos do select "Modalidade de venda" em busca-imovel.asp
MODALIDADES_CAIXA = {
    "14": "Leilão SFI - Edital Único",
    "30": "Exercício de Direito de Preferência",
    "21": "Licitação Aberta",
    "33": "Venda Online",
    "34": "Venda Direta Online",
}

# Tipo de imóvel: 4 = Indiferente (o "0" quebrava a listagem na Caixa)
TP_IMOVEL_INDIFERENTE = "4"

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    ),
    "Referer": URL_BASE,
}


def _norm_txt(s):
    if not s:
        return ""
    n = unicodedata.normalize("NFKD", str(s))
    return "".join(c for c in n if not unicodedata.combining(c)).lower().strip()


def _criar_sessao_caixa():
    import os
    s = requests.Session()
    
    # Configura proxy para contornar bloqueio de IP de nuvem (Render)
    proxy_url = os.getenv("SCRAPER_PROXY")
    if proxy_url:
        s.proxies = {
            "http": proxy_url,
            "https": proxy_url
        }
        
    from requests.adapters import HTTPAdapter
    adapter = HTTPAdapter(pool_connections=20, pool_maxsize=20)
    s.mount("http://", adapter)
    s.mount("https://", adapter)
    s.headers.update(HEADERS)
    s.get(URL_BASE, timeout=30)
    return s



def _resolver_hdncidade(session, estado, cidade):
    """
    A Caixa espera hdn_cidade como código (value do <select>), não o nome.
    Envio do nome (ex.: Fortaleza) gera erro 500 no carregaPesquisaImoveis.asp.
    """
    if not cidade:
        return ""

    cid = str(cidade).strip()
    if cid.isdigit():
        return cid

    if not estado:
        raise ValueError(
            "Para buscar por nome da cidade, informe também o estado (UF), ex.: estado=CE&cidade=Fortaleza"
        )

    payload = {
        "cmb_estado": estado.strip().upper(),
        "cmb_cidade": "",
        "cmb_tp_venda": "",
        "cmb_tp_imovel": TP_IMOVEL_INDIFERENTE,
        "cmb_area_util": "0",
        "cmb_faixa_vlr": "0",
        "cmb_quartos": "0",
        "cmb_vg_garagem": "0",
        "strValorSimulador": "",
        "strAceitaFGTS": "",
        "strAceitaFinanciamento": "",
    }
    r = session.post(URL_CIDADES, data=payload, timeout=30)
    r.raise_for_status()
    if "Ocorreu" in r.text or "Nenhum" in r.text[:120]:
        raise ValueError(f"Não foi possível carregar cidades para o estado {estado}.")

    # A Caixa devolve HTML quebrado (<br> no lugar de </option>); BeautifulSoup
    # acaba fundindo nomes. Usar regex no texto bruto.
    alvo = _norm_txt(cid)
    for val, nome in re.findall(
        r"<option\s+value=['\"](\d+)['\"]>([^<]+)<br", r.text, flags=re.IGNORECASE
    ):
        nome_n = _norm_txt(nome)
        if nome_n == alvo or alvo in nome_n or nome_n in alvo:
            return str(val).strip()

    raise ValueError(
        f"Cidade não encontrada na lista da Caixa para {estado}: {cidade!r}. "
        "Tente o código numérico (value do select no site) ou outro nome."
    )


def _payload_pesquisa(estado, hdn_cidade, codigo_modalidade):
    return {
        "hdn_estado": (estado or "").strip().upper(),
        "hdn_cidade": hdn_cidade,
        "hdn_bairro": "",
        "hdn_tp_venda": codigo_modalidade,
        "hdn_tp_imovel": TP_IMOVEL_INDIFERENTE,
        "hdn_area_util": "0",
        "hdn_faixa_vlr": "0",
        "hdn_quartos": "0",
        "hdn_vg_garagem": "0",
        "strValorSimulador": "",
        "strAceitaFGTS": "",
        "strAceitaFinanciamento": "",
    }


def _validar_resposta_caixa(texto):
    if "OLE DB Provider" in texto or "error '80040" in texto:
        raise RuntimeError(
            "Resposta inválida do site da Caixa (erro interno). "
            "Confira UF, cidade e tente novamente."
        )


def limpar_valor(valor):
    if not valor:
        return 0.0

    valor = valor.replace("R$", "")
    valor = valor.replace(".", "")
    valor = valor.replace(",", ".")
    valor = re.sub(r"[^0-9.]", "", valor)

    try:
        return float(valor)
    except ValueError:
        return 0.0


def extrair_valores(texto):
    valores = re.findall(r"R\$\s?[\d\.\,]+", texto)

    preco = 0.0
    avaliacao = 0.0

    if len(valores) >= 1:
        avaliacao = limpar_valor(valores[0])

    if len(valores) >= 2:
        preco = limpar_valor(valores[1])

    return preco, avaliacao


def identificar_ocupacao(texto):
    texto_lower = texto.lower()

    if "desocupado" in texto_lower:
        return "DESOCUPADO"

    if "ocupado" in texto_lower:
        return "OCUPADO"

    if "sem visitação" in texto_lower or "sem visitacao" in texto_lower:
        return "PROVAVELMENTE_OCUPADO"

    return "DESCONHECIDO"


def montar_link(href):
    if not href:
        return URL_BASE

    if href.startswith("http"):
        return href

    if href.startswith("/"):
        return f"https://venda-imoveis.caixa.gov.br{href}"

    return f"https://venda-imoveis.caixa.gov.br/sistema/{href}"


def buscar_detalhes_imovel(url, session=None):
    try:
        client = session if session is not None else requests
        response = client.get(url, timeout=30, headers=HEADERS)
        response.raise_for_status()

        soup = BeautifulSoup(response.text, "html.parser")
        texto = soup.get_text(" ", strip=True).lower()

        edital = None

        for a in soup.find_all("a"):
            href = a.get("href", "")

            if ".pdf" in href.lower():
                edital = montar_link(href)
                break

        nao_averbado = "não averbado" in texto or "nao averbado" in texto
        indicio_averbacao = (
            ("averbado" in texto or "averbada" in texto or "averbação" in texto)
            and not nao_averbado
        )

        return {
            "ocupacao_detalhe": identificar_ocupacao(texto),
            "edital": edital,
            "nao_averbado_detalhe": nao_averbado,
            "indicio_averbacao_positiva": indicio_averbacao,
        }

    except Exception:
        return {}


def _chunks_hdn_imov(html):
    return re.findall(r"id='hdnImov\d+'\s+value='([^']+)'", html, flags=re.IGNORECASE)


def _montar_link_detalhe(num_imovel):
    return f"{URL_DETALHE_IMOVEL}?hdnimovel={num_imovel}"


def _parse_listagem_cards(
    html,
    estado,
    cidade_exibicao,
    hdn_cidade,
    nome_modalidade,
    codigo_modalidade,
    incluir_detalhes,
    session,
):
    saida = []
    soup = BeautifulSoup(html, "html.parser")

    for li in soup.select("li.group-block-item"):
        m = re.search(r"detalhe_imovel\((\d+)\)", str(li))
        if not m:
            continue

        nid = m.group(1)
        texto = li.get_text(" ", strip=True)
        if "R$" not in texto:
            continue

        preco, avaliacao = extrair_valores(texto)
        if preco <= 0:
            continue

        link = _montar_link_detalhe(nid)

        img_tag = li.find("img")
        imagem_url = montar_link(img_tag["src"]) if img_tag and img_tag.get("src") else None

        imovel = {
            "titulo": texto,
            "numero_imovel_caixa": nid,
            "imagem_url": imagem_url,
            "estado": estado or "DESCONHECIDO",
            "cidade": cidade_exibicao,
            "cidade_codigo_caixa": hdn_cidade or None,
            "modalidade": nome_modalidade,
            "codigo_modalidade_caixa": codigo_modalidade,
            "preco": preco,
            "avaliacao": avaliacao,
            "ocupacao": identificar_ocupacao(texto),
            "link": link,
            "possui_condominio": "condomínio" in texto.lower() or "condominio" in texto.lower(),
            "iptu_pendente": "iptu" in texto.lower() or "tributos" in texto.lower(),
            "sem_matricula_atualizada": True,
            "acao_judicial": "ação judicial" in texto.lower() or "acao judicial" in texto.lower(),
            "nao_averbado": "não averbado" in texto.lower() or "nao averbado" in texto.lower(),
        }

        if incluir_detalhes:
            detalhes = buscar_detalhes_imovel(link, session=session)
            imovel.update(detalhes)
            if detalhes.get("nao_averbado_detalhe"):
                imovel["nao_averbado"] = True
            if detalhes.get("indicio_averbacao_positiva"):
                imovel["indicio_averbacao_positiva"] = True

        saida.append(imovel)

    return saida


def _parse_tabela_tr_legacy(
    html,
    estado,
    cidade_exibicao,
    hdn_cidade,
    nome_modalidade,
    codigo_modalidade,
    incluir_detalhes,
    session,
):
    saida = []
    soup = BeautifulSoup(html, "html.parser")

    for linha in soup.select("tr"):
        texto = linha.get_text(" ", strip=True)
        if "R$" not in texto:
            continue

        preco, avaliacao = extrair_valores(texto)
        if preco <= 0:
            continue

        link_tag = linha.find("a")
        link = URL_BASE
        if link_tag and link_tag.get("href"):
            link = montar_link(link_tag.get("href"))

        img_tag = linha.find("img")
        imagem_url = montar_link(img_tag["src"]) if img_tag and img_tag.get("src") else None

        imovel = {
            "titulo": texto,
            "imagem_url": imagem_url,
            "estado": estado or "DESCONHECIDO",
            "cidade": cidade_exibicao,
            "cidade_codigo_caixa": hdn_cidade or None,
            "modalidade": nome_modalidade,
            "codigo_modalidade_caixa": codigo_modalidade,
            "preco": preco,
            "avaliacao": avaliacao,
            "ocupacao": identificar_ocupacao(texto),
            "link": link,
            "possui_condominio": "condomínio" in texto.lower() or "condominio" in texto.lower(),
            "iptu_pendente": "iptu" in texto.lower(),
            "sem_matricula_atualizada": True,
            "acao_judicial": "ação judicial" in texto.lower() or "acao judicial" in texto.lower(),
            "nao_averbado": "não averbado" in texto.lower() or "nao averbado" in texto.lower(),
        }

        if incluir_detalhes:
            detalhes = buscar_detalhes_imovel(link, session=session)
            imovel.update(detalhes)
            if detalhes.get("nao_averbado_detalhe"):
                imovel["nao_averbado"] = True
            if detalhes.get("indicio_averbacao_positiva"):
                imovel["indicio_averbacao_positiva"] = True

        saida.append(imovel)

    return saida


def _normalizar_codigos_modalidade(codigos_modalidade):
    if not codigos_modalidade:
        return list(MODALIDADES_CAIXA.keys())
    out = []
    for c in codigos_modalidade:
        c = str(c).strip()
        if c in MODALIDADES_CAIXA and c not in out:
            out.append(c)
    return out or list(MODALIDADES_CAIXA.keys())


def buscar_imoveis_com_meta(
    estado=None,
    cidade=None,
    codigos_modalidade=None,
    incluir_detalhes=False,
):
    """
    Retorna imóveis e avisos textuais devolvidos pela Caixa.

    A Caixa responde a busca em duas etapas: carregaPesquisaImoveis.asp (ids em
    hdnImov1...) e carregaListaImoveis.asp (cards com preço). Também exige
    hdn_tp_imovel=4 (Indiferente), não 0.
    """
    imoveis = []
    avisos = []
    vistos = set()

    session = _criar_sessao_caixa()
    hdn_cidade = _resolver_hdncidade(session, estado, cidade)
    cidade_exibicao = (cidade or "").strip() or "DESCONHECIDO"

    codigos = _normalizar_codigos_modalidade(codigos_modalidade)

    for codigo_modalidade in codigos:
        nome_modalidade = MODALIDADES_CAIXA[codigo_modalidade]
        payload = _payload_pesquisa(estado, hdn_cidade, codigo_modalidade)

        response = session.post(
            URL_PESQUISA,
            data=payload,
            timeout=60,
            headers={**HEADERS, "X-Requested-With": "XMLHttpRequest"},
        )

        response.raise_for_status()
        texto_rsp = response.text
        _validar_resposta_caixa(texto_rsp)

        tl = texto_rsp.lower()
        if "nenhum" in tl and "encontrado" in tl:
            avisos.append(
                f"Caixa ({nome_modalidade}): nenhum imóvel para o filtro atual "
                f"(estado={estado!r}, cidade_codigo={hdn_cidade!r})."
            )
            continue

        chunks = _chunks_hdn_imov(texto_rsp)
        linhas_com_preco = 0

        if chunks:
            for chunk in chunks:
                rlista = session.post(
                    URL_LISTA_IMOVEIS,
                    data={"hdnImov": chunk},
                    timeout=90,
                    headers={**HEADERS, "X-Requested-With": "XMLHttpRequest"},
                )
                rlista.raise_for_status()
                _validar_resposta_caixa(rlista.text)
                blocos = _parse_listagem_cards(
                    rlista.text,
                    estado,
                    cidade_exibicao,
                    hdn_cidade,
                    nome_modalidade,
                    codigo_modalidade,
                    False,
                    session,
                )
                for im in blocos:
                    nid = im.get("numero_imovel_caixa")
                    chave = (nid, codigo_modalidade) if nid else im.get("link")
                    if chave in vistos:
                        continue
                    vistos.add(chave)
                    imoveis.append(im)
                    linhas_com_preco += 1
        else:
            legado = _parse_tabela_tr_legacy(
                texto_rsp,
                estado,
                cidade_exibicao,
                hdn_cidade,
                nome_modalidade,
                codigo_modalidade,
                False,
                session,
            )
            for im in legado:
                nid = im.get("numero_imovel_caixa")
                chave = (nid, codigo_modalidade) if nid else im.get("link")
                if chave in vistos:
                    continue
                vistos.add(chave)
                imoveis.append(im)
                linhas_com_preco += 1

        if linhas_com_preco == 0 and "nenhum" not in texto_rsp.lower():
            trecho = " ".join(texto_rsp.split())[:160]
            avisos.append(
                f"Caixa ({nome_modalidade}): resposta sem imóveis parseados. "
                f"Início: {trecho!r}"
            )

    if incluir_detalhes and imoveis:
        from concurrent.futures import ThreadPoolExecutor

        def _enriquecer(imovel):
            link = imovel.get("link")
            if link and link != URL_BASE:
                detalhes = buscar_detalhes_imovel(link, session=session)
                imovel.update(detalhes)
                if detalhes.get("nao_averbado_detalhe"):
                    imovel["nao_averbado"] = True
                if detalhes.get("indicio_averbacao_positiva"):
                    imovel["indicio_averbacao_positiva"] = True

        max_workers = min(20, len(imoveis))
        with ThreadPoolExecutor(max_workers=max_workers) as executor:
            list(executor.map(_enriquecer, imoveis))

    return {"imoveis": imoveis, "avisos_caixa": avisos}


def buscar_imoveis(estado=None, cidade=None, codigos_modalidade=None, incluir_detalhes=False):
    return buscar_imoveis_com_meta(
        estado,
        cidade,
        codigos_modalidade=codigos_modalidade,
        incluir_detalhes=incluir_detalhes,
    )["imoveis"]
