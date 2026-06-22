import requests

lines = requests.get(
    "https://venda-imoveis.caixa.gov.br/sistema/busca-imovel.asp",
    timeout=30,
    headers={"User-Agent": "Mozilla/5.0"},
).text.splitlines()
for i, line in enumerate(lines):
    if "carregaPesquisaImoveis(hdn_cidade" in line:
        for j in range(max(0, i - 15), min(len(lines), i + 15)):
            print(f"{j+1}: {lines[j][:120]}")
