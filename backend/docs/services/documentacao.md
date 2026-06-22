# Módulo: Documentação

**Localização:** [documentacao.py](file:///C:/Projetos/CaixaLeil%C3%A3o/backend/app/services/documentacao.py)

O módulo `documentacao` sintetiza a regularidade documental do imóvel a partir do que o anúncio no site da Caixa expõe no HTML.

---

## ⚙️ Principais Funções

### `analisar_documentacao(imovel: dict) -> dict`
Avalia as flags extraídas do scraper para definir o status da averbação e fornece recomendações e checagens documentais em formato checklist.

**Heurísticas de Averbação:**
1. **Não Averbado**: Se o anúncio explicitamente cita pendências de averbação, define status como `NAO_AVERBADO_MENCIONADO`.
2. **Indício Positivo**: Se detectado termo "averbado/averbação" no texto de forma isolada, sinaliza como `MENCAO_POSITIVA_NO_HTML`.
3. **Indeterminado**: Caso contrário, retorna `INDETERMINADO_PELO_SITE`.

**Retorno:**
Retorna um dicionário contendo:
* `status_averbacao`: Classificação de regularidade.
* `alerta_matricula`: Flag lógica indicando se há risco por matrícula não revisada.
* `resumo`: Mensagem orientadora.
* `checklist_cartorio`: Uma lista física de próximos passos práticos para o investidor realizar no cartório de registro de imóveis (e.g. ler edital em PDF, solicitar certidão de ônus e matrícula atualizada).
