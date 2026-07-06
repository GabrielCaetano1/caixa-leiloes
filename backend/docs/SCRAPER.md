# 🕷️ SCRAPER.md — Documentação do scraper.py

Documentação técnica completa do módulo `scraper.py`, responsável por toda a comunicação com o site da Caixa Econômica Federal para coleta de dados de imóveis.

---

## 📋 Sumário

- [Visão Geral](#visão-geral)
- [URLs Utilizadas](#urls-utilizadas)
- [Modalidades da Caixa](#modalidades-da-caixa)
- [Funções Utilitárias](#funções-utilitárias)
- [Funções de Sessão e Resolução](#funções-de-sessão-e-resolução)
- [Parsing dos Resultados](#parsing-dos-resultados)
- [Funções Principais de Busca](#funções-principais-de-busca)
- [Fluxo Completo do Scraping](#fluxo-completo-do-scraping)
- [Estrutura do Imóvel](#estrutura-do-imóvel)
- [Tratamento de Erros](#tratamento-de-erros)
- [Observações Técnicas](#observações-técnicas)

---

## Visão Geral

O `scraper.py` é o coração da aplicação. É ele que faz toda a comunicação com o site da Caixa Econômica Federal, simulando o comportamento de um navegador para coletar os dados de imóveis disponíveis para venda.

O processo acontece em duas etapas obrigatórias impostas pelo site da Caixa:

1. **Pesquisa** — envia os filtros e recebe os IDs dos imóveis
2. **Listagem** — envia os IDs e recebe os cards com preço e detalhes

---

## URLs Utilizadas

O scraper interage com 5 endpoints do site da Caixa:

| Constante | URL | Finalidade |
|---|---|---|
| `URL_BASE` | `.../busca-imovel.asp` | Página inicial — usada para iniciar a sessão e obter cookies |
| `URL_PESQUISA` | `.../carregaPesquisaImoveis.asp` | Recebe os filtros e devolve os IDs dos imóveis (`hdnImov`) |
| `URL_CIDADES` | `.../carregaListaCidades.asp` | Retorna a lista de cidades disponíveis por estado |
| `URL_LISTA_IMOVEIS` | `.../carregaListaImoveis.asp` | Devolve os cards com preço a partir dos IDs |
| `URL_DETALHE_IMOVEL` | `.../detalhe-imovel.asp` | Página individual de cada imóvel (edital, ocupação etc.) |

---

## Modalidades da Caixa

Mapeamento dos códigos numéricos do `<select>` do site para nomes legíveis:

| Código | Modalidade |
|---|---|
| `14` | Leilão SFI - Edital Único |
| `21` | Licitação Aberta |
| `30` | Exercício de Direito de Preferência |
| `33` | Venda Online |
| `34` | Venda Direta Online |

> **Nota:** o parâmetro `hdn_tp_imovel` deve sempre ser `"4"` (Indiferente). O valor `"0"` quebrava a listagem no site da Caixa.

---

## Funções Utilitárias

### `_norm_txt(s)`

Normaliza texto para comparações sem sensibilidade a acentos ou maiúsculas.

- Remove acentos via `unicodedata.normalize("NFKD")`
- Converte para minúsculas
- Remove espaços extras

**Uso:** comparar nomes de cidades como `"São Paulo"` e `"sao paulo"` como equivalentes.

---

### `limpar_valor(valor)`

Converte strings de preço no formato brasileiro para `float`.

```
"R$ 1.250.000,00"  →  1250000.0
```

Passos:
1. Remove `R$`
2. Remove pontos de milhar
3. Troca vírgula decimal por ponto
4. Remove qualquer caractere não numérico restante
5. Converte para `float` (retorna `0.0` em caso de falha)

---

### `extrair_valores(texto)`

Usa regex para encontrar todos os padrões `R$ ...` no texto de um card e retorna dois valores:

| Posição | Campo |
|---|---|
| Primeiro `R$` encontrado | `avaliacao` — valor de avaliação do imóvel |
| Segundo `R$` encontrado | `preco` — preço de venda |

---

### `identificar_ocupacao(texto)`

Classifica a situação de ocupação do imóvel com base em palavras-chave no texto:

| Palavra-chave encontrada | Retorno |
|---|---|
| `"desocupado"` | `DESOCUPADO` |
| `"ocupado"` | `OCUPADO` |
| `"sem visitação"` / `"sem visitacao"` | `PROVAVELMENTE_OCUPADO` |
| Nenhuma | `DESCONHECIDO` |

---

### `montar_link(href)`

Garante que qualquer `href` extraído do HTML seja uma URL absoluta válida:

- Se já começa com `http` → retorna como está
- Se começa com `/` → prepend do domínio da Caixa
- Caso contrário → prepend do diretório `/sistema/`
- Se `href` vazio → retorna `URL_BASE`

---

### `_validar_resposta_caixa(texto)`

Detecta respostas de erro interno do servidor da Caixa (erro OLE DB — código `80040...`) e lança `RuntimeError`, que o FastAPI converte em HTTP 502.

---

## Funções de Sessão e Resolução

### `_criar_sessao_caixa()`

Cria uma `requests.Session` configurada com os headers que simulam um navegador Chrome e realiza um `GET` inicial na `URL_BASE`.

> **Por que o GET inicial é necessário?** O site da Caixa exige cookies de sessão válidos antes de aceitar qualquer POST. Sem esse passo, as requisições seguintes falham.

---

### `_resolver_hdncidade(session, estado, cidade)`

Um dos pontos mais críticos do scraper. A Caixa **não aceita o nome da cidade** nos POSTs — exige o **código numérico interno** (o `value` do `<select>`).

**Fluxo de resolução:**

```
cidade informada
      │
      ├── já é numérico? ──── SIM ──► devolve direto
      │
      └── NÃO ──► POST em URL_CIDADES para obter o select HTML
                        │
                        └── regex no HTML bruto para extrair (value, nome)
                                  │
                                  └── compara com _norm_txt() → retorna código
```

> **Por que regex e não BeautifulSoup?** A Caixa retorna HTML malformado com `<br>` no lugar de `</option>`, o que faz o BeautifulSoup fundir os nomes das cidades. O regex no texto bruto é mais confiável neste caso.

Se a cidade não for encontrada, lança `ValueError` sugerindo usar o código numérico diretamente.

---

### `_payload_pesquisa(estado, hdn_cidade, codigo_modalidade)`

Monta o dicionário de parâmetros exigido pela Caixa no POST de busca. Os campos não utilizados são enviados com valores padrão (`"0"` ou `""`), pois a Caixa rejeita payloads incompletos.

---

## Parsing dos Resultados

A Caixa pode retornar dois formatos de HTML distintos. O scraper detecta automaticamente qual usar:

---

### `_parse_listagem_cards(...)` — Formato moderno

Parseia `<li class="group-block-item">` — o layout atual do site da Caixa.

Para cada card extrai:

| Campo | Fonte |
|---|---|
| `numero_imovel_caixa` | Regex em `detalhe_imovel(NNN)` |
| `preco` / `avaliacao` | `extrair_valores()` |
| `ocupacao` | `identificar_ocupacao()` |
| `link` | `_montar_link_detalhe()` com o número do imóvel |
| `possui_condominio` | Palavra-chave no texto |
| `iptu_pendente` | Palavra-chave `"iptu"` ou `"tributos"` |
| `acao_judicial` | Palavra-chave no texto |
| `nao_averbado` | Palavra-chave no texto |

---

### `_parse_tabela_tr_legacy(...)` — Formato legado

Percorre `<tr>` de tabelas HTML — layout antigo que a Caixa ainda usa em alguns casos. Extrai os mesmos campos que o parser moderno, adaptado para a estrutura de tabela.

---

### `buscar_detalhes_imovel(url, session)`

Acessado apenas quando `incluir_detalhes=True`. Faz um GET na página individual do imóvel e extrai informações mais confiáveis e completas:

| Campo retornado | Descrição |
|---|---|
| `ocupacao_detalhe` | Situação de ocupação (mais precisa que o card) |
| `edital` | URL do PDF do edital (se disponível) |
| `nao_averbado_detalhe` | `True` se encontrar "não averbado" na página |
| `indicio_averbacao_positiva` | `True` se houver menção positiva à averbação |

> **Aviso de performance:** este método faz uma requisição HTTP por imóvel. Em listas grandes, isso torna a busca consideravelmente mais lenta.

---

### `_chunks_hdn_imov(html)`

Extrai os valores dos campos `hdnImov1`, `hdnImov2`... do HTML da pesquisa via regex. Esses chunks são os pacotes de IDs que a Caixa usa para quebrar a listagem em lotes.

---

## Funções Principais de Busca

### `buscar_imoveis_com_meta(estado, cidade, codigos_modalidade, incluir_detalhes)`

Função principal do módulo. Executa o fluxo completo de scraping e retorna:

```json
{
  "imoveis": [ ... ],
  "avisos_caixa": [ "mensagem de aviso ...", ... ]
}
```

Os **avisos** são gerados quando:
- A Caixa responde com "nenhum imóvel encontrado"
- A resposta é recebida mas nenhum imóvel é parseado (resposta inesperada)

A **deduplicação** é feita com um `set vistos` usando `(numero_imovel, codigo_modalidade)` como chave, evitando que o mesmo imóvel apareça duas vezes quando retornado em múltiplos chunks.

---

### `buscar_imoveis(estado, cidade, codigos_modalidade, incluir_detalhes)`

Wrapper simplificado sobre `buscar_imoveis_com_meta`. Descarta os avisos e retorna apenas a lista de imóveis. Usado pelo FastAPI quando o parâmetro `envelope=false`.

---

### `_normalizar_codigos_modalidade(codigos_modalidade)`

Valida e normaliza a lista de códigos de modalidade recebida:
- Se `None` ou vazia → retorna todas as modalidades disponíveis
- Filtra apenas códigos presentes em `MODALIDADES_CAIXA`
- Remove duplicatas mantendo a ordem

---

## Fluxo Completo do Scraping

```
_criar_sessao_caixa()
        │  GET URL_BASE → obtém cookies de sessão
        │
_resolver_hdncidade()
        │  POST URL_CIDADES → nome da cidade → código numérico
        │
Para cada modalidade em codigos_modalidade:
        │
        ├── POST carregaPesquisaImoveis (com filtros)
        │         │
        │         ├── _validar_resposta_caixa()
        │         │
        │         ├── "nenhum encontrado"? → adiciona aviso, próxima modalidade
        │         │
        │         ├── encontrou hdnImov? ── SIM ──► para cada chunk:
        │         │                                    POST carregaListaImoveis
        │         │                                    _parse_listagem_cards()
        │         │
        │         └── NÃO ──────────────────────────► _parse_tabela_tr_legacy()
        │
        │    [se incluir_detalhes=True]
        │         └── buscar_detalhes_imovel() por imóvel
        │
        └── deduplicar com set vistos → adicionar à lista final
                │
        {"imoveis": [...], "avisos_caixa": [...]}
```

---

## Estrutura do Imóvel

Cada dicionário de imóvel retornado contém:

| Campo | Tipo | Descrição |
|---|---|---|
| `titulo` | string | Texto completo do card do imóvel |
| `numero_imovel_caixa` | string | ID único do imóvel no sistema da Caixa |
| `estado` | string | UF do imóvel |
| `cidade` | string | Nome da cidade |
| `cidade_codigo_caixa` | string | Código numérico interno da cidade |
| `modalidade` | string | Nome da modalidade de venda |
| `codigo_modalidade_caixa` | string | Código numérico da modalidade |
| `preco` | float | Preço de venda (R$) |
| `avaliacao` | float | Valor de avaliação (R$) |
| `ocupacao` | string | `DESOCUPADO`, `OCUPADO`, `PROVAVELMENTE_OCUPADO` ou `DESCONHECIDO` |
| `link` | string | URL da página de detalhe do imóvel |
| `possui_condominio` | bool | Imóvel em condomínio |
| `iptu_pendente` | bool | Menção a IPTU ou tributos no texto |
| `sem_matricula_atualizada` | bool | Sempre `True` (flag padrão do parser) |
| `acao_judicial` | bool | Menção a ação judicial no texto |
| `nao_averbado` | bool | Menção a "não averbado" no texto |

**Campos adicionais com `incluir_detalhes=True`:**

| Campo | Tipo | Descrição |
|---|---|---|
| `ocupacao_detalhe` | string | Ocupação verificada na página individual |
| `edital` | string \| null | URL do PDF do edital |
| `nao_averbado_detalhe` | bool | Confirmação de "não averbado" na página |
| `indicio_averbacao_positiva` | bool | Indício positivo de averbação regular |

---

## Tratamento de Erros

| Exceção | Causa | Convertida em |
|---|---|---|
| `ValueError` | Cidade não encontrada, estado ausente, parâmetros inválidos | HTTP 400 pelo FastAPI |
| `RuntimeError` | Erro interno da Caixa (OLE DB), resposta inválida | HTTP 502 pelo FastAPI |
| `requests.HTTPError` | Falha na requisição HTTP | Propagada como exceção |
| `Exception` (genérica) | Falha ao buscar detalhes de um imóvel | Retorna `{}` silenciosamente |

---

## Observações Técnicas

- O scraper **não persiste dados** — cada chamada consulta a Caixa em tempo real.
- O header `X-Requested-With: XMLHttpRequest` é necessário nos POSTs de pesquisa e listagem, pois a Caixa verifica se a requisição simula uma chamada AJAX.
- A sessão compartilhada entre todas as requisições de uma busca garante que os cookies sejam mantidos, evitando rejeições por sessão expirada.
- O campo `sem_matricula_atualizada` é sempre `True` porque o scraper não consegue confirmar o contrário apenas pelo card — informação que exigiria análise do edital.
- A ordem dos imóveis na lista final depende da ordem de resposta da Caixa e da sequência de modalidades processadas.