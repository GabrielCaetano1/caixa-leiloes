# Módulo: Mercado

**Localização:** [mercado.py](file:///C:/Projetos/CaixaLeil%C3%A3o/backend/app/services/mercado.py)

O módulo `mercado` calcula métricas comparativas locais entre os imóveis retornados do scraper de uma mesma busca, analisando a mediana de preços de venda e de avaliação por região (Estado/Cidade).

---

## ⚙️ Principais Funções

### `analise_mercado(imovel: dict, desconto_vs_avaliacao_caixa: float) -> dict`
Avalia a atratividade do preço do imóvel em relação ao preço de avaliação institucional oficial cadastrado pela Caixa.

**Retorno:**
Retorna dados de referência institucional e o fator `preco_sobre_avaliacao`.

---

### `comparativo_regiao(itens_enriquecidos: list) -> dict`
Calcula dados estatísticos consolidados agrupando a lista de imóveis buscada por região.

**Métricas calculadas por região:**
* Quantidade total de imóveis localizados na busca.
* Preço mediano de venda.
* Mediana de avaliação da Caixa.
* Percentual de desconto mediano local.
* Score final mediano local.
* Link de acesso direto e score do imóvel eleito como a melhor oportunidade regional (maior `score_final` da lista).
