# Módulo: Due Diligence

**Localização:** [due_diligence.py](file:///C:/Projetos/CaixaLeil%C3%A3o/backend/app/services/due_diligence.py)

O módulo `due_diligence` é o orquestrador principal de análises do projeto. Ele consome dados extraídos de um imóvel individual do scraper e consolida relatórios contendo análises financeiras, jurídicas, documentais e de mercado.

---

## ⚙️ Principais Funções

### `gerar_relatorio(imovel: dict) -> dict`
Orquestra as diversas verticais de análise de um imóvel específico e define uma classificação de score e tomada de decisão.

**Parâmetros:**
* `imovel`: Dicionário contendo os dados brutos estruturados coletados do scraper da Caixa.

**Fluxo de Execução:**
1. **Análise Financeira**: Chama `calcular_custo_total(imovel)` e `calcular_score_financeiro(imovel)`.
2. **Análise Jurídica**: Executa `analisar_risco_juridico(imovel)`.
3. **Análise Documental**: Executa `analisar_documentacao(imovel)`.
4. **Análise de Mercado**: Executa `analise_mercado(imovel, desconto)`.
5. **Cálculo de Score Final**: 
   $$\text{Score Final} = \text{Score Financeiro} + \text{Penalidade Jurídica}$$
6. **Classificação de Decisão**:
   * **COMPRAR**: $\text{Score Final} \geq 60$
   * **ANALISAR**: $30 \leq \text{Score Final} < 60$
   * **EVITAR**: $\text{Score Final} < 30$
7. **Narrativa**: Gera o sumário textual descritivo.

**Retorno:**
Retorna um dicionário consolidado contendo todas as seções calculadas de due diligence.
