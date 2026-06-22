# Módulo: Análise Jurídica

**Localização:** [analise_juridica.py](file:///C:/Projetos/CaixaLeil%C3%A3o/backend/app/services/analise_juridica.py)

O módulo `analise_juridica` avalia pendências jurídicas e a situação de ocupação do imóvel com base nos textos extraídos da Caixa, aplicando penalidades no score.

---

## ⚙️ Principais Funções

### `ocupacao_para_analise(imovel: dict) -> str`
Identifica o status de ocupação oficial retornada pelo scraper e, se for desconhecido, aciona o método de inferência heurística.

### `inferir_ocupacao(imovel: dict) -> str`
Aplica heurísticas com base no título e desconto:
* Contém palavras como "desocupado": retorna `DESOCUPADO`.
* Contém palavras como "ocupado": retorna `OCUPADO`.
* Contém expressões como "sem visitação": retorna `PROVAVELMENTE_OCUPADO`.
* Desconto percentual maior que 50%: infere-se `PROVAVELMENTE_OCUPADO`.

### `analisar_risco_juridico(imovel: dict) -> dict`
Avalia as pendências, reduzindo pontos no score do imóvel e gerando alertas:
* **Imóvel Ocupado**: penalidade de -40 pontos.
* **Provavelmente Ocupado**: penalidade de -25 pontos.
* **Situação Desconhecida**: penalidade de -10 pontos.
* **Débito de Condomínio**: penalidade de -15 pontos.
* **Débito de IPTU**: penalidade de -10 pontos.
* **Falta de matrícula atualizada**: penalidade de -10 pontos.
* **Ação Judicial**: penalidade de -40 pontos.
* **Imóvel não averbado**: penalidade de -20 pontos.

Classifica o nível final de risco em **BAIXO** (penalidade $> -30$), **MÉDIO** (penalidade entre $-30$ e $-60$) ou **ALTO** (penalidade $\leq -60$).
