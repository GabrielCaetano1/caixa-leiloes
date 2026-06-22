# Script Utilitário: Probe Caixa Form

**Localização:** [probe_caixa_form.py](file:///C:/Projetos/CaixaLeil%C3%A3o/backend/app/scripts/probe_caixa_form.py)

O script `probe_caixa_form.py` é uma sonda de teste para mapeamento completo de inputs e submissão simulada no sistema da Caixa.

---

## ⚙️ Funcionamento
1. Faz requisição GET no portal de busca de imóveis da Caixa.
2. Varre os campos select do formulário e imprime as opções padrão de amostra de estados e cidades.
3. Extrai dinamicamente todos os elementos `<input>` ocultos (hidden) e mapeia os seus respectivos valores para montar o payload completo e idêntico ao exigido pelo formulário.
4. Identifica o código numérico correspondente à cidade de Fortaleza no Ceará.
5. Injeta os filtros de teste no payload do formulário simulado.
6. Submete a requisição POST simulada ao endpoint de pesquisa (`carregaPesquisaImoveis.asp`) e imprime os primeiros 500 caracteres da resposta para certificar-se de que a Caixa aceitou os dados enviados sem retornar erro interno de servidor.
