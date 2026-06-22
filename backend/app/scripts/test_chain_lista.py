import re

import requests
from bs4 import BeautifulSoup

REF = "https://venda-imoveis.caixa.gov.br/sistema/busca-imovel.asp"
URL1 = "https://venda-imoveis.caixa.gov.br/sistema/carregaPesquisaImoveis.asp"
URL2 = "https://venda-imoveis.caixa.gov.br/sistema/carregaListaImoveis.asp"

s = requests.Session()
s.headers.update({"User-Agent": "Mozilla/5.0", "Referer": REF})
s.get(REF, timeout=30)

p = {
    "hdn_estado": "CE",
    "hdn_cidade": "",
    "hdn_bairro": "",
    "hdn_tp_venda": "34",
    "hdn_tp_imovel": "4",
    "hdn_area_util": "0",
    "hdn_faixa_vlr": "0",
    "hdn_quartos": "0",
    "hdn_vg_garagem": "0",
    "strValorSimulador": "",
    "strAceitaFGTS": "",
    "strAceitaFinanciamento": "",
}
r1 = s.post(URL1, data=p, timeout=90, headers={"X-Requested-With": "XMLHttpRequest"})
m = re.search(r"id='hdnImov1'\s+value='([^']+)'", r1.text)
val = m.group(1) if m else ""
print("hdnImov1 len", len(val))

r2 = s.post(URL2, data={"hdnImov": val}, timeout=90, headers={"X-Requested-With": "XMLHttpRequest", "Referer": REF})
print("lista status", r2.status_code, "len", len(r2.text))
soup = BeautifulSoup(r2.text, "html.parser")
trs = [t for t in soup.select("tr") if "R$" in t.get_text()]
print("tr with R$", len(trs))
print("R$ count", r2.text.count("R$"))
idx = r2.text.find("R$")
print("first R$ context", r2.text[idx : idx + 120] if idx >= 0 else "none")
with open("_lista_caixa.html", "w", encoding="utf-8", errors="replace") as f:
    f.write(r2.text)
