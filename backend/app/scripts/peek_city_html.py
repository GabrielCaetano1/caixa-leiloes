import requests

URL_CIDADES = "https://venda-imoveis.caixa.gov.br/sistema/carregaListaCidades.asp"
URL_BASE = "https://venda-imoveis.caixa.gov.br/sistema/busca-imovel.asp"
s = requests.Session()
s.headers.update({"User-Agent": "Mozilla/5.0", "Referer": URL_BASE})
s.get(URL_BASE, timeout=30)
payload = {
    "cmb_estado": "CE",
    "cmb_cidade": "",
    "cmb_tp_venda": "",
    "cmb_tp_imovel": "0",
    "cmb_area_util": "0",
    "cmb_faixa_vlr": "0",
    "cmb_quartos": "0",
    "cmb_vg_garagem": "0",
    "strValorSimulador": "",
    "strAceitaFGTS": "",
    "strAceitaFinanciamento": "",
}
r = s.post(URL_CIDADES, data=payload, timeout=30)
i = r.text.find("1377")
print(r.text[i - 30 : i + 80])
