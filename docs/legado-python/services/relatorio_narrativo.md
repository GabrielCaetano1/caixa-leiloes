# Módulo: Relatório Narrativo

**Localização:** [relatorio_narrativo.py](file:///C:/Projetos/CaixaLeil%C3%A3o/backend/app/services/relatorio_narrativo.py)

O módulo `relatorio_narrativo` é responsável por formatar uma síntese escrita e descritiva dos dados do imóvel e das pontuações resultantes da due diligence. Ele opera em dois modos:
1. **Modo Determinístico (Local)**: Baseado em um template de interpolação em Python.
2. **Modo Inteligente (IA)**: Utilizando a API oficial de chat da OpenAI para formatar um resumo fluido.

---

## ⚙️ Principais Funções

### `_relatorio_template(imovel: dict, relatorio: dict) -> str`
Gera uma narrativa padrão e objetiva em texto contendo as principais informações de score, custos totais calculados, impostos estimados de ITBI e alertas de riscos jurídicos pendentes de forma determinística.

### `narrativa_openai(imovel: dict, relatorio: dict) -> Optional[dict]`
Tenta realizar uma requisição POST direta (via pacote padrão `urllib` para evitar dependências extras) à API da OpenAI (`https://api.openai.com/v1/chat/completions`) se a chave de ambiente `OPENAI_API_KEY` estiver configurada.
* **Modelo**: Usa `gpt-4o-mini` por padrão ou modelo customizado em `OPENAI_MODEL`.
* **Prompt**: Solicita a elaboração de um sumário executivo em português com até 12 frases curtas cobrindo riscos jurídicos, custos de ITBI, averbação e próximos passos recomendados ao investidor.

### `gerar_narrativa(imovel: dict, relatorio: dict) -> dict`
Orquestra o processo de geração textual. Tenta primeiro a geração via OpenAI. Em caso de falha de conexão, erro de cota ou ausência de chave de API cadastrada, ele faz o fallback para o modo determinístico local via `_relatorio_template`.
