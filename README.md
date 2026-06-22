# 🏠 Caixa Leilões — Due Diligence de Imóveis

Plataforma full-stack para busca, análise e ranqueamento de imóveis de leilão da Caixa Econômica Federal. Combina scraping dos dados brutos em tempo real com serviços de due diligence (análise financeira, jurídica, documental) e uma interface moderna para visualização dos resultados.

---

## 📋 Sumário

- [Visão Geral](#visão-geral)
- [Tecnologias](#tecnologias)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Como Executar](#como-executar)
  - [Backend](#backend)
  - [Frontend](#frontend)
- [Configuração (.env)](#configuração-env)
- [API REST & Rotas](#api-rest--rotas)
  - [GET /](#get--healthcheck)
  - [GET /imoveis](#get-imoveis)
  - [GET /imoveis/comparativo-regional](#get-imoveiscomparativo-regional)
  - [GET /imoveis/oportunidades](#get-imoveisoportunidades)
- [Frontend](#frontend)
  - [Homepage](#homepage)
  - [Componentes](#componentes)
- [Fluxo de Dados](#fluxo-de-dados)

---

## Visão Geral

A aplicação funciona em duas camadas:

**Backend** — API RESTful em FastAPI que faz scraping do site da Caixa e enriquece cada imóvel com:
1. Análise financeira (ITBI específico da cidade, emolumentos, débitos)
2. Mapeamento de riscos jurídicos (ocupação, ações judiciais, averbações)
3. Score Final e decisão (`COMPRAR`, `ANALISAR` ou `EVITAR`)
4. Comparativo regional e ranking de oportunidades

**Frontend** — Interface Next.js que consome a API e exibe os resultados em cards com filtros, indicadores visuais e imagens dos imóveis.

---

## Tecnologias

### Backend
- **[FastAPI](https://fastapi.tiangolo.com/)** — Framework web de alta performance
- **[Pydantic](https://docs.pydantic.dev/)** — Validação de dados e schemas
- **[UV](https://github.com/astral-sh/uv)** — Gerenciador de pacotes Python
- **BeautifulSoup4** & **Requests** — Mecanismo de scraping

### Frontend
- **[Next.js 16](https://nextjs.org/)** — Framework React com App Router
- **[React 19](https://react.dev/)** — Biblioteca de interface
- **[TypeScript](https://www.typescriptlang.org/)** — Tipagem estática
- **[Tailwind CSS v4](https://tailwindcss.com/)** — Estilização utilitária
- **[shadcn/ui](https://ui.shadcn.com/)** — Componentes de interface (radix-vega)
- **[Biome](https://biomejs.dev/)** — Linter e formatador

---

## Estrutura do Projeto

```
caixa-leilao/
├── backend/
│   ├── .env.example             # Template de configuração
│   ├── pyproject.toml           # Dependências e metadados (UV)
│   ├── requirements.txt         # Dependências alternativas
│   ├── app/
│   │   ├── main.py              # Inicialização do FastAPI e CORS
│   │   ├── config.py            # Variáveis de ambiente
│   │   ├── schemas.py           # Modelos Pydantic
│   │   ├── scraper.py           # Scraping do site da Caixa
│   │   ├── routes/
│   │   │   └── imoveis.py       # Endpoints REST
│   │   └── services/
│   │       ├── due_diligence.py # Orquestração do relatório
│   │       ├── analise_financeira.py
│   │       ├── analise_juridica.py
│   │       ├── documentacao.py
│   │       ├── mercado.py
│   │       └── relatorio_narrativo.py
│   └── docs/                    # Documentação técnica
│
├── frontend/
│   ├── package.json             # Dependências (Yarn)
│   ├── next.config.ts           # Configuração Next.js
│   ├── tsconfig.json            # Configuração TypeScript
│   ├── biome.json               # Configuração Biome
│   ├── components.json          # Configuração shadcn/ui
│   └── src/
│       ├── app/
│       │   ├── globals.css      # Estilos globais e tema
│       │   ├── layout.tsx       # Layout raiz
│       │   └── page.tsx         # Homepage
│       ├── components/
│       │   └── ui/              # Componentes shadcn/ui
│       │       ├── badge.tsx
│       │       ├── button.tsx
│       │       ├── card.tsx
│       │       ├── input.tsx
│       │       ├── select.tsx
│       │       └── skeleton.tsx
│       └── lib/
│           ├── api.ts           # Camada de integração com a API
│           ├── types.ts         # Interfaces TypeScript
│           └── utils.ts         # Utilitários (cn)
│
└── .gitignore
```

---

## Como Executar

### Backend

```bash
# Entre na pasta do backend
cd backend

# Crie o ambiente virtual e instale as dependências
uv sync

# Ative o ambiente (se necessário)
source .venv/bin/activate  # Linux/macOS
.venv\Scripts\activate     # Windows

# Configure o .env
cp .env.example .env

# Inicie o servidor
uv run uvicorn app.main:app --reload
```

A API estará disponível em `http://localhost:8000` e a documentação Swagger em `http://localhost:8000/docs`.

### Frontend

```bash
# Entre na pasta do frontend
cd frontend

# Instale as dependências
yarn install

# Configure a URL da API (opcional — padrão: http://localhost:8000)
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local

# Inicie o servidor de desenvolvimento
yarn dev
```

O frontend estará disponível em `http://localhost:3000`.

---

## Configuração (.env)

### Backend (`backend/.env`)

```
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
OPENAI_API_KEY=                # Opcional — para relatórios narrativos por IA
OPENAI_MODEL=gpt-4o-mini
```

### Frontend (`frontend/.env.local`)

```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## API REST & Rotas

A API segue o padrão REST sob o namespace `/imoveis`.

### GET `/` (Healthcheck)

```json
{
  "status": "online",
  "mensagem": "API de Imóveis rodando 🚀",
  "documentacao": "/docs"
}
```

### GET `/imoveis`

Lista imóveis enriquecidos com due diligence.

**Parâmetros:**
- `estado` (string, opcional): UF com 2 letras (ex: `SP`, `CE`)
- `cidade` (string, opcional): Nome ou código Caixa
- `envelope` (bool, padrão `false`): Retorna com `avisos_caixa`
- `modalidades` (string, opcional): Códigos separados por vírgula (`14,21,30,33,34`)
- `detalhes` (bool, padrão `false`): Inclui página de detalhes (mais lento)

### GET `/imoveis/comparativo-regional`

Estatísticas comparativas entre os imóveis da busca.

### GET `/imoveis/oportunidades`

Ranking das melhores oportunidades (descartando `EVITAR`).

**Parâmetros adicionais:**
- `limite` (int, padrão `5`): Máximo de oportunidades
- `max_itens` (int, padrão `150`): Limite de imóveis para performance
- `incluir_evitar` (bool, padrão `false`): Inclui itens de alto risco

---

## Frontend

### Homepage

A página principal oferece:

- **Filtros de busca:** Estado (select com 27 UFs), Cidade (texto), Modalidade (5 opções da Caixa)
- **Cards de resultado:** Cada card exibe imagem, localização, preço, avaliação, desconto, badge de decisão (`COMPRAR`/`ANALISAR`/`EVITAR`), score, ocupação e indicadores de risco
- **Estados visuais:** Loading com skeletons, empty state, mensagem de erro e tela inicial
- **Responsivo:** Grid adaptável (1 a 4 colunas conforme viewport)

### Componentes

Todos os componentes de interface são do [shadcn/ui](https://ui.shadcn.com/) (estilo radix-vega):
`Card`, `Badge`, `Button`, `Input`, `Select`, `Skeleton`

---

## Fluxo de Dados

```
                    Cliente (Frontend Next.js)
                             │
                        GET /imoveis/?estado=CE&...
                             │
                             ▼
              app.routes.imoveis (Roteador FastAPI)
                             │
                             ▼
                  app.scraper → Caixa website
                             │
               ┌─────────────┴─────────────┐
               ▼                           ▼
        Dados Brutos (Caixa)          Avisos/Erros
               │
               ▼
        due_diligence.py (Orquestrador)
               │
               ├─► analise_financeira.py
               ├─► analise_juridica.py
               ├─► documentacao.py
               └─► mercado.py
               │
               ▼
         Narrativa (template/OpenAI)
               │
               ▼
        JSON → Frontend → Cards UI
```
