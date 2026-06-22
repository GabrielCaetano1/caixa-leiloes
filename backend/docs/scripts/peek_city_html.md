# Script Utilitário: Peek City HTML

**Localização:** [peek_city_html.py](file:///C:/Projetos/CaixaLeil%C3%A3o/backend/app/scripts/peek_city_html.py)

O script `peek_city_html.py` simula as requisições de formulário para verificar o retorno da lista de cidades.

---

## ⚙️ Funcionamento
1. Abre uma sessão persistente com `requests.Session()` definindo um cabeçalho padrão de User-Agent e Referer.
2. Efetua a requisição GET inicial no portal para salvar os cookies de sessão da Caixa.
3. Faz um envio POST contendo as chaves de formulário necessárias para filtrar cidades do estado do Ceará (`cmb_estado = CE`).
4. Procura pelo identificador numérico da cidade de Fortaleza no HTML de resposta e imprime os caracteres de contexto adjacentes, validando a estrutura de tags `<option>` retornada pelo ASP da Caixa.
