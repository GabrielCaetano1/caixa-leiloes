# 🏠 API de Imóveis — Caixa Econômica Federal

API RESTful construída com **FastAPI** para busca, análise e ranqueamento de imóveis disponíveis na Caixa Econômica Federal. Combina scraping dos dados brutos em tempo real com serviços de due diligence (análise financeira, jurídica, documental) e comparativos de mercado.

---

## 📋 Sumário

- [Visão Geral](#visão-geral)
- [Tecnologias](#tecnologias)
- [Instalação e Setup (com UV)](#instalação-e-setup-com-uv)
- [Como Executar](#como-executar)
- [Configuração (.env)](#configuração-env)
- [Padrão de API REST & Rotas](#padrão-de-api-rest--rotas)
  - [GET /](#get--healthcheck)
  - [GET /imoveis](#get-imoveis)
  - [GET /imoveis/comparativo-regional](#get-imoveiscomparativo-regional)
  - [GET /imoveis/oportunidades](#get-imoveisoportunidades)
- [Tipos e Validação (Pydantic Schemas)](#tipos-e-validação-pydantic-schemas)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Fluxo de Dados](#fluxo-de-dados)

---

## Visão Geral

A API funciona como uma camada de inteligência e automação sobre os dados da Caixa Econômica Federal. Para cada imóvel retornado pelo scraping, a API:

1. **Analisa e enriquece** as informações do anúncio (preço vs avaliação).
2. **Calcula custos estimados** (ITBI específico da cidade, emolumentos de cartório e possíveis débitos).
3. **Mapeia riscos jurídicos** preliminares (ocupação, ações judiciais, averbações).
4. **Calcula um Score Final** e sugere a decisão de investimento (`COMPRAR`, `ANALISAR` ou `EVITAR`).
5. **Classifica e ordena** as melhores oportunidades com base nos scores obtidos.

---

## Tecnologias

- **[FastAPI](https://fastapi.tiangolo.com/)** — Framework web de alta performance.
- **[Pydantic](https://docs.pydantic.dev/)** — Validação de dados, estruturação e documentação de tipos.
- **[UV](https://github.com/astral-sh/uv)** — Gerenciador de pacotes e ambientes Python ultrarrápido.
- **BeautifulSoup4** & **Requests** — Mecanismo de scraping.

---

## Instalação e Setup (com UV)

Este projeto utiliza o gerenciador de pacotes **UV**. Caso ainda não o tenha instalado, siga o [guia de instalação oficial do UV](https://github.com/astral-sh/uv).

```bash
# 1. Clone o repositório
git clone <url-do-repositorio>
cd <pasta-do-projeto>

# 2. Crie o ambiente virtual e instale todas as dependências automaticamente
uv sync
```

O comando `uv sync` gerará a pasta `.venv` local e sincronizará de forma otimizada todas as dependências listadas no `pyproject.toml` e `uv.lock`.

---

## Como Executar

Para iniciar o servidor FastAPI local em modo de desenvolvimento (hot-reload):

```bash
uv run uvicorn app.main:app --reload
```

* A API estará disponível em: `http://localhost:8000`
* A documentação interativa (Swagger UI) estará disponível em: `http://localhost:8000/docs`

---

## Configuração (.env)

Crie um arquivo `.env` na raiz do projeto contendo as suas configurações de ambiente. Use o arquivo `.env.example` as referência:

```bash
cp .env.example .env
```

Campos configuráveis:
- `CORS_ORIGINS`: Origens permitidas para requisições externas (CORS), separadas por vírgula.
- `OPENAI_API_KEY`: Chave de API da OpenAI (opcional) para gerar relatórios narrativos descritivos por inteligência artificial.
- `OPENAI_MODEL`: Modelo de IA utilizado (padrão: `gpt-4o-mini`).

---

## Padrão de API REST & Rotas

A API foi modelada seguindo as restrições da arquitetura **REST**:
* **Recursos bem definidos** no plural sob o namespace do recurso (`/imoveis`).
* **Validação rigorosa** de parâmetros e respostas usando schemas do Pydantic.
* **Documentação autodescritiva** integrada via OpenAPI.

---

### GET `/` (Healthcheck)

Verifica se a API está online e operando corretamente.

* **Tag:** `Status`
* **Resposta:**
```json
{
  "status": "online",
  "mensagem": "API de Imóveis rodando 🚀",
  "documentacao": "/docs"
}
```

---

### GET `/imoveis`

Lista os imóveis encontrados no scraping da Caixa para o estado/cidade informados, já enriquecidos com a análise completa de due diligence.

* **Caminho:** `/imoveis`
* **Parâmetros de Query:**
  * `estado` (string, opcional): UF com 2 letras (ex: `SP`, `CE`).
  * `cidade` (string, opcional): Nome da cidade (ex: `Campinas`) ou código numérico correspondente na Caixa.
  * `envelope` (bool, opcional, padrão `false`): Se `true`, retorna um envelope contendo a lista de imóveis sob a chave `imoveis` e os avisos do sistema da Caixa em `avisos_caixa`.
  * `modalidades` (string, opcional): Códigos das modalidades de venda separados por vírgula (ex: `14,34`).
  * `detalhes` (bool, opcional, padrão `false`): Se `true`, navega até a página de detalhes de cada imóvel (mais lento, porém extrai edital em PDF e ocupação precisa).

* **Respostas:**
  * `200 OK`: Retorna `List[ImovelEnriquecidoSchema]` (se `envelope=false`) ou `RespostaEnvelopeImoveis` (se `envelope=true`).

---

### GET `/imoveis/comparativo-regional`

Calcula estatísticas de mercado e comparativos de preços (mediana de preços, melhor oportunidade e médias regionais) com base na busca efetuada.

* **Caminho:** `/imoveis/comparativo-regional`
* **Parâmetros de Query:** mesmos parâmetros de busca do endpoint `/imoveis`.
* **Resposta:**
  * `200 OK`: Retorna `RespostaComparativoRegional`.

---

### GET `/imoveis/oportunidades`

Retorna uma lista ordenada com as melhores oportunidades filtradas. Esse endpoint descarta imóveis marcados com decisão `EVITAR` (baixo score/alto risco) e ordena o resultado final do maior para o menor `score_final`.

* **Caminho:** `/imoveis/oportunidades`
* **Parâmetros de Query:** mesmos parâmetros do `/imoveis`, adicionando:
  * `limite` (int, padrão `5`): Número máximo de oportunidades no ranking.
  * `max_itens` (int, padrão `150`): Limite de imóveis a analisar do scraper para controle de performance.
  * `incluir_evitar` (bool, padrão `false`): Se `true`, ignora o filtro e exibe imóveis de alto risco na ordenação (útil para depuração).

* **Resposta:**
  * `200 OK`: Retorna `List[ImovelEnriquecidoSchema]`.

---

## Tipos e Validação (Pydantic Schemas)

Toda a troca de dados é estruturada no arquivo [app/schemas.py](file:///C:/Projetos/CaixaLeil%C3%A3o/backend/app/schemas.py), garantindo validação em tempo de execução e gerando a documentação Swagger com os seguintes modelos principais:

* `ImovelBaseSchema`: Campos brutos coletados da Caixa (preço, avaliação, ocupação, link, etc.).
* `RelatorioDueDiligenceSchema`: Métricas geradas na avaliação do imóvel (desconto %, scores e análises de risco).
  * `CustoFinanceiroSchema`: Estimativa detalhada de custos de aquisição (ITBI, cartório, certidões).
  * `AnaliseJuridicaSchema`: Classificação de risco e penalidades acumuladas.
  * `DocumentacaoSchema`: Status da averbação física de benfeitorias e checklist cartorário.
  * `NarrativaSchema`: Síntese textual gerada deterministicamente ou por IA.
* `ImovelEnriquecidoSchema`: Combinação dos dados brutos com a Due Diligence.

---

## Estrutura do Projeto

Abaixo está a organização das pastas e arquivos do backend seguindo padrões de divisão de responsabilidades:

```
backend/
├── .env.example             # Template de configuração
├── pyproject.toml           # Dependências e metadados gerenciados pelo UV
├── uv.lock                  # Lockfile de dependências determinísticas
├── app/
│   ├── main.py              # Inicialização do FastAPI e middleware CORS
│   ├── config.py            # Gerenciamento de variáveis de ambiente e configurações
│   ├── schemas.py           # Modelos e validações Pydantic
│   ├── scraper.py           # Scraping e parser do site da Caixa
│   ├── routes/
│   │   └── imoveis.py       # Endpoints REST e controle de requisições (/imoveis)
│   └── services/
│       ├── due_diligence.py # Orquestração do relatório financeiro/jurídico
│       ├── analise_financeira.py
│       ├── analise_juridica.py
│       ├── documentacao.py
│       ├── mercado.py       # Lógica matemática de mediana e métricas de região
│       └── relatorio_narrativo.py # Template determinístico e chamada OpenAI
```

---

## Fluxo de Dados

O fluxo operacional de uma requisição de busca funciona conforme o diagrama abaixo:

```
   Cliente faz requisição HTTP (ex: GET /imoveis/oportunidades)
                         │
                         ▼
             app.routes.imoveis (Roteador)
                         │
                         ▼
             _buscar() -> app.scraper (Caixa)
                         │
           ┌─────────────┴─────────────┐
           ▼                           ▼
    Dados Brutos (Caixa)          Mensagens/Avisos
           │
           ▼
    due_diligence.py (Orquestrador de análises)
           │
           ├─► analise_financeira.py (Custo Total, ITBI)
           ├─► analise_juridica.py (Ocupação e Ações Judiciais)
           ├─► documentacao.py (Status de Averbação)
           └─► mercado.py (Medias regionais e comparações)
           │
           ▼
     gerar_narrativa() (Template local ou OpenAI GPT)
           │
           ▼
    Objeto de resposta validado pelo Pydantic Schema
           │
           ▼
   Retorno HTTP serializado em JSON com sucesso (200 OK)
```