# Script Utilitário: List Caixa Posts

**Localização:** [list_caixa_posts.py](file:///C:/Projetos/CaixaLeil%C3%A3o/backend/app/scripts/list_caixa_posts.py)

O script `list_caixa_posts.py` é uma ferramenta rápida de auditoria de conexões de formulário da Caixa.

---

## ⚙️ Funcionamento
1. Faz uma requisição GET HTTP ao portal oficial de busca da Caixa.
2. Utiliza expressões regulares para mapear chamadas AJAX do jQuery baseadas em requisições `.post()`.
3. Imprime todos os caminhos dos arquivos `.asp` (e.g. `carregaPesquisaImoveis.asp`, `carregaListaCidades.asp`, etc.) que recebem dados no portal, auxiliando na verificação de endpoints mapeados no scraper.
