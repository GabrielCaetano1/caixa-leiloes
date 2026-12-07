# Módulo: Análise Financeira

**Localização:** [analise_financeira.py](file:///C:/Projetos/CaixaLeil%C3%A3o/backend/app/services/analise_financeira.py)

O módulo `analise_financeira` calcula custos associados à transação de compra de imóveis em leilão/venda direta e pontua a atratividade do preço.

---

## ⚙️ Principais Funções

### `calcular_desconto(preco: float, avaliacao: float) -> float`
Calcula o percentual de desconto do preço de venda ofertado em relação ao preço de avaliação institucional da Caixa.

### `aliquota_itbi_estimada(imovel: dict) -> float`
Retorna a alíquota de ITBI (Imposto de Transmissão de Bens Imóveis) baseada na cidade do imóvel. Possui valores fixos para capitais (e.g. Fortaleza 4%, São Paulo 2%) e usa alíquota padrão de 3% para demais cidades.

### `calcular_itbi(valor_base: float, imovel: dict = None, aliquota: float = None) -> float`
Calcula o valor nominal do ITBI aplicando a alíquota sobre o maior valor entre o preço de venda e a avaliação da Caixa.

### `calcular_custos_cartorio(valor_imovel: float) -> float`
Estima taxas de escritura e registro de imóveis em faixas progressivas aproximadas:
* Até R$ 100k: R$ 2.500
* Até R$ 300k: R$ 3.500
* Até R$ 600k: R$ 5.000
* Acima de R$ 600k: R$ 7.000

### `estimar_debitos(imovel: dict) -> tuple[float, list[str]]`
Realiza estimativas conservadoras de passivos acumulados:
* Se for mencionado condomínio no anúncio: adiciona R$ 5.000 de estimativa de débitos.
* Se for mencionada pendência de IPTU/tributos: adiciona R$ 3.000 de estimativa de débitos.

### `calcular_custo_total(imovel: dict) -> dict`
Soma todos os custos envolvidos (preço do imóvel + ITBI + cartório + certidões estimadas em R$ 500 + débitos eventuais) retornando o orçamento completo do investimento.

### `calcular_score_financeiro(imovel: dict) -> tuple[float, float]`
Avalia a pontuação financeira baseada no desconto:
* Desconto > 50%: +40 pontos
* Desconto > 35%: +30 pontos
* Desconto > 20%: +15 pontos
* Preço abaixo de R$ 250.000 (maior liquidez): +20 pontos
* Cidade identificada: +5 pontos
