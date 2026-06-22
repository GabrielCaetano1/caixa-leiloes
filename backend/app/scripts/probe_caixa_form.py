"""One-off probe for Caixa form fields (run manually)."""
import requests
from bs4 import BeautifulSoup

URL_BASE = "https://venda-imoveis.caixa.gov.br/sistema/busca-imovel.asp"
URL_PESQUISA = "https://venda-imoveis.caixa.gov.br/sistema/carregaPesquisaImoveis.asp"

r = requests.get(
    URL_BASE,
    timeout=30,
    headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0"},
)
print("GET", r.status_code)
soup = BeautifulSoup(r.text, "html.parser")

for sel in soup.find_all("select"):
    name = sel.get("name", "")
    if "cidade" in name.lower() or "estado" in name.lower():
        opts = sel.find_all("option")[:8]
        print("SELECT", name, "sample options:", [(o.get("value"), (o.string or "")[:40]) for o in opts])

# Mimic all hidden inputs from form + our filters
form = {}
for inp in soup.find_all("input"):
    n = inp.get("name")
    if not n:
        continue
    form[n] = inp.get("value") or ""

# Try numeric city code if page exposes CE + Fortaleza
ce_fort = None
for sel in soup.find_all("select"):
    if sel.get("name", "").lower() == "cmb_cidade":
        for o in sel.find_all("option"):
            if "fortaleza" in (o.string or "").lower():
                ce_fort = o.get("value")
                print("Found Fortaleza value:", ce_fort)
        break

form["hdn_estado"] = "CE"
form["hdn_cidade"] = ce_fort or "Fortaleza"
form["hdn_tp_venda"] = "34"
form["hdnPagNum"] = "1"

s = requests.Session()
s.headers.update({"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0"})
s.get(URL_BASE, timeout=30)
resp = s.post(
    URL_PESQUISA,
    data=form,
    timeout=30,
    headers={"Referer": URL_BASE, "X-Requested-With": "XMLHttpRequest"},
)
print("POST full form", resp.status_code, resp.text[:500])
