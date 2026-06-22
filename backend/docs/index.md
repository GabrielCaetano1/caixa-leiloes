# Documentação de Serviços e Utilitários

Esta pasta centraliza os manuais e descritivos técnicos de todos os serviços de análise e scripts utilitários do backend da API Caixa Leilões.

---

## 🛠️ Serviços (`services`)
Os serviços são responsáveis pela orquestração, regras de negócio, score financeiro, análise de riscos jurídicos, regularidade de averbação e relatórios.

* **[due_diligence.md](file:///C:/Projetos/CaixaLeil%C3%A3o/backend/docs/services/due_diligence.md)**: Orquestrador principal das análises.
* **[analise_financeira.md](file:///C:/Projetos/CaixaLeil%C3%A3o/backend/docs/services/analise_financeira.md)**: Cálculo de ITBI, cartórios, débitos estimados e score de preço.
* **[analise_juridica.md](file:///C:/Projetos/CaixaLeil%C3%A3o/backend/docs/services/analise_juridica.md)**: Análise de ocupação, ônus, ações judiciais e riscos gerais.
* **[documentacao.md](file:///C:/Projetos/CaixaLeil%C3%A3o/backend/docs/services/documentacao.md)**: Checklists cartorários e regularidade de averbações físicas.
* **[mercado.md](file:///C:/Projetos/CaixaLeil%C3%A3o/backend/docs/services/mercado.md)**: Cálculos medianos locais de preço e avaliação.
* **[relatorio_narrativo.md](file:///C:/Projetos/CaixaLeil%C3%A3o/backend/docs/services/relatorio_narrativo.md)**: Geração de narrativas determinísticas ou inteligentes via OpenAI GPT.
* **[olx.md](file:///C:/Projetos/CaixaLeil%C3%A3o/backend/docs/services/olx.md)**: *[Inativo]* Módulo original de comparação com o portal OLX.

---

## 💻 Scripts (`scripts`)
Os scripts utilitários realizam diagnósticos rápidos e simulações manuais de requests junto aos servidores da Caixa Econômica Federal.

* **[grep_busca_snippet.md](file:///C:/Projetos/CaixaLeil%C3%A3o/backend/docs/scripts/grep_busca_snippet.md)**: Busca por chamadas javascript no HTML da Caixa.
* **[list_caixa_posts.md](file:///C:/Projetos/CaixaLeil%C3%A3o/backend/docs/scripts/list_caixa_posts.md)**: Mapeamento de formulários e destinos de POST.
* **[peek_city_html.md](file:///C:/Projetos/CaixaLeil%C3%A3o/backend/docs/scripts/peek_city_html.md)**: Validação do formato de carregamento de cidades no ASP.
* **[probe_caixa_form.md](file:///C:/Projetos/CaixaLeil%C3%A3o/backend/docs/scripts/probe_caixa_form.md)**: Extração de campos hidden e envio simulado de busca.
* **[test_chain_lista.md](file:///C:/Projetos/CaixaLeil%C3%A3o/backend/docs/scripts/test_chain_lista.md)**: Simulação consecutiva do fluxo de duas etapas de requisição da Caixa.
