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
- **[SQLAlchemy 2.0](https://www.sqlalchemy.org/)** — ORM assíncrono
- **[Alembic](https://alembic.sqlalchemy.org/)** — Migrations de banco de dados
- **[PyJWT](https://github.com/jpadilla/pyjwt)** — Autenticação via tokens JWT
- **[bcrypt](https://bcrypt.sourceforge.net/)** — Hash de senhas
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
│   ├── alembic/                 # Migrations (Alembic)
│   ├── alembic.ini              # Configuração do Alembic
│   ├── .env.example             # Template de configuração
│   ├── pyproject.toml           # Dependências e metadados (UV)
│   ├── requirements.txt         # Dependências alternativas
│   ├── app/
│   │   ├── main.py              # Inicialização do FastAPI e CORS
│   │   ├── config.py            # Variáveis de ambiente
│   │   ├── database.py          # Engine assíncrono e sessão
│   │   ├── scraper.py           # Scraping do site da Caixa
│   │   ├── models/
│   │   │   └── usuario.py       # Modelo User (SQLAlchemy)
│   │   ├── schemas/
│   │   │   ├── auth.py          # Schemas de autenticação
│   │   │   └── imoveis.py       # Schemas dos imóveis
│   │   ├── routes/
│   │   │   ├── auth.py          # POST /auth/register, /auth/login, /auth/logout, GET /auth/me
│   │   │   └── imoveis.py       # Endpoints REST (protegidos)
│   │   └── services/
│   │       ├── auth.py          # Hash, JWT, get_current_user
│   │       ├── due_diligence.py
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
│       │   ├── layout.tsx       # Layout raiz com AuthProvider
│       │   ├── login/
│       │   │   └── page.tsx     # Página de login/cadastro
│       │   └── page.tsx         # Homepage (protegida)
│       ├── components/
│       │   └── ui/              # Componentes shadcn/ui
│       │       ├── badge.tsx
│       │       ├── button.tsx
│       │       ├── card.tsx
│       │       ├── input.tsx
│       │       ├── select.tsx
│       │       ├── skeleton.tsx
│       │       └── tabs.tsx
│       └── lib/
│           ├── api.ts           # Camada de integração com a API
│           ├── auth-context.tsx  # Contexto de autenticação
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

```ini
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
DATABASE_URL=sqlite+aiosqlite:///./caixa.db
# Para PostgreSQL:
# DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/caixa_leilao
JWT_SECRET=troque-esta-chave-em-producao
ACCESS_TOKEN_EXPIRE_MINUTES=10080
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
```

### Frontend (`frontend/.env.local`)

```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## API REST & Rotas

Todas as rotas de imóveis exigem autenticação via cookie httpOnly.

### Autenticação

#### POST `/auth/register`

Cria um novo usuário e retorna cookie de sessão.

```json
// Request
{ "nome": "João", "email": "joao@email.com", "senha": "123456" }
// Response
{ "id": 1, "nome": "João", "email": "joao@email.com", "ativo": true, "criado_em": "..." }
```

#### POST `/auth/login`

Autentica o usuário e retorna cookie de sessão.

```json
// Request
{ "email": "joao@email.com", "senha": "123456" }
// Response
{ "id": 1, "nome": "João", "email": "joao@email.com", "ativo": true, "criado_em": "..." }
```

#### POST `/auth/logout`

Remove o cookie de sessão.

#### GET `/auth/me`

Retorna dados do usuário autenticado (requer cookie).

### Imóveis (requerem autenticação)

#### GET `/` (Healthcheck)

```json
{
  "status": "online",
  "mensagem": "API de Imóveis rodando 🚀",
  "documentacao": "/docs"
}
```

#### GET `/imoveis`

Lista imóveis enriquecidos com due diligence.

**Parâmetros:**
- `estado` (string, opcional): UF com 2 letras (ex: `SP`, `CE`)
- `cidade` (string, opcional): Nome ou código Caixa
- `envelope` (bool, padrão `false`): Retorna com `avisos_caixa`
- `modalidades` (string, opcional): Códigos separados por vírgula (`14,21,30,33,34`)
- `detalhes` (bool, padrão `false`): Inclui página de detalhes (mais lento)

#### GET `/imoveis/comparativo-regional`

Estatísticas comparativas entre os imóveis da busca.

#### GET `/imoveis/oportunidades`

Ranking das melhores oportunidades (descartando `EVITAR`).

**Parâmetros adicionais:**
- `limite` (int, padrão `5`): Máximo de oportunidades
- `max_itens` (int, padrão `150`): Limite de imóveis para performance
- `incluir_evitar` (bool, padrão `false`): Inclui itens de alto risco

---

## Frontend

### Autenticação

- Página de login em `/login` com abas alternáveis entre **Entrar** e **Cadastrar**
- Token JWT armazenado em **cookie httpOnly** (seguro contra XSS)
- Sessão de 7 dias com renovação automática
- Homepage protege rota — redireciona para `/login` se não autenticado
- Botão "Sair" no header com nome do usuário logado

### Homepage

A página principal oferece:

- **Filtros de busca:** Estado (select com 27 UFs), Cidade (texto), Modalidade (5 opções da Caixa)
- **Cards de resultado:** Cada card exibe imagem, localização, preço, avaliação, desconto, badge de decisão (`COMPRAR`/`ANALISAR`/`EVITAR`), score, ocupação e indicadores de risco
- **Estados visuais:** Loading com skeletons, empty state, mensagem de erro e tela inicial
- **Responsivo:** Grid adaptável (1 a 4 colunas conforme viewport)

### Componentes

Todos os componentes de interface são do [shadcn/ui](https://ui.shadcn.com/) (estilo radix-vega):
`Card`, `Badge`, `Button`, `Input`, `Select`, `Skeleton`, `Tabs`

---

## Fluxo de Dados

```
                    Cliente (Frontend Next.js)
                         │
                    ┌────▼────┐
                    │ /login  │ ← POST /auth/login → Cookie httpOnly
                    └────┬────┘
                         │ (autenticado)
                    ┌────▼────┐
                    │  /      │ ← GET /auth/me → valida cookie
                    └────┬────┘
                         │
                    GET /imoveis/?estado=CE&...
                  (cookie enviado automaticamente)
                         │
                         ▼
              app.routes.imoveis (FastAPI)
                         │
                    ┌────▼────┐
                    │ get_    │ ← lê e valida JWT do cookie
                    │ current_│
                    │ user()  │
                    └────┬────┘
                         │
                         ▼
                  app.scraper → Caixa website
                         │
               ┌─────────┴──────────┐
               ▼                    ▼
        Dados Brutos           Avisos/Erros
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
