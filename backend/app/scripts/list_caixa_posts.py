import re
import requests

t = requests.get(
    "https://venda-imoveis.caixa.gov.br/sistema/busca-imovel.asp",
    timeout=30,
    headers={"User-Agent": "Mozilla/5.0"},
).text
for m in re.findall(r'\.post\(\s*"([^"]+\.asp)"', t):
    print(m)
