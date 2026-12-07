# Script Utilitário: Test Chain Lista

**Localização:** [test_chain_lista.py](file:///C:/Projetos/CaixaLeil%C3%A3o/backend/app/scripts/test_chain_lista.py)

O script `test_chain_lista.py` simula toda a cadeia de duas requisições consecutivas POST exigida pela Caixa para listagem final de imóveis com precificação.

---

## ⚙️ Funcionamento
1. Inicializa a sessão HTTP coletando os cookies originais da Caixa.
2. Faz o primeiro POST para `carregaPesquisaImoveis.asp` informando a UF de teste.
3. Lê a resposta HTML da Caixa e extrai o token/chunk de IDs gerados (armazenado no elemento oculto `hdnImov1`).
4. Utiliza esse token extraído e submete a segunda requisição POST consecutiva para `carregaListaImoveis.asp` contendo a chave `hdnImov`.
5. Valida se a listagem final retornou a marcação de moeda "R$" indicando a presença de imóveis válidos.
6. Grava o HTML final em um arquivo temporário local de testes chamado `_lista_caixa.html` para análise manual de elementos de layout pelo desenvolvedor.
