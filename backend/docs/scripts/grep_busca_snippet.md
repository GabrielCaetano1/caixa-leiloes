# Script Utilitário: Grep Busca Snippet

**Localização:** [grep_busca_snippet.py](file:///C:/Projetos/CaixaLeil%C3%A3o/backend/app/scripts/grep_busca_snippet.py)

O script `grep_busca_snippet.py` é uma ferramenta de diagnóstico manual que ajuda a monitorar mudanças no código-fonte javascript do portal de imóveis da Caixa Econômica Federal.

---

## ⚙️ Funcionamento
1. Faz uma requisição GET HTTP à página inicial do portal de imóveis da Caixa (`busca-imovel.asp`).
2. Divide a resposta HTML em linhas.
3. Procura por linhas contendo a chamada da função javascript `carregaPesquisaImoveis(hdn_cidade`.
4. Imprime no terminal a linha encontrada com um contexto de 15 linhas anteriores e 15 linhas posteriores para inspecionar parâmetros dinâmicos ou tokens necessários no envio da pesquisa.
