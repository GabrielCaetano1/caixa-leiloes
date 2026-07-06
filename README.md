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
  - [Autenticação](#autenticação)
  - [Usuários (Admin)](#usuários-admin)
  - [Imóveis](#imóveis)
- [Frontend](#frontend)
  - [Autenticação](#autenticação-1)
  - [Homepage](#homepage)
  - [Perfil](#perfil)
  - [Modal de Detalhes](#modal-de-detalhes)
  - [Favoritos](#favoritos)
  - [Componentes](#componentes)
- [Fluxo de Dados](#fluxo-de-dados)

---

## Visão Geral

A aplicação funciona em duas camadas:

**Backend** — API RESTful em Django (Django REST Framework) com autenticação JWT via cookies httpOnly, sistema de roles (usuário/admin), e scraping do site da Caixa enriquecendo cada imóvel com:
1. Análise financeira (ITBI específico da cidade, emolumentos, débitos)
2. Mapeamento de riscos jurídicos (ocupação, ações judiciais, averbações)
3. Score Final e decisão (`COMPRAR`, `ANALISAR` ou `EVITAR`)
4. Comparativo regional e ranking de oportunidades

**Frontend** — Interface Next.js responsiva com cards de imóveis, filtros com múltiplas modalidades, paginação (12 itens/página), modal de detalhes completo, favoritos via localStorage, e autenticação com suporte a roles.

---

## Tecnologias

### Backend
- **[Django 6](https://www.djangoproject.com/)** e **[Django REST Framework](https://www.django-rest-framework.org/)** — API REST
- **[PyJWT](https://github.com/jpadilla/pyjwt)** — Autenticação via tokens JWT em cookies httpOnly
- **[bcrypt](https://bcrypt.sourceforge.net/)** — Hash de senhas
- **[UV](https://github.com/astral-sh/uv)** — Gerenciador de pacotes Python
- **BeautifulSoup4** & **Requests** — Mecanismo de scraping

### Frontend
- **[Next.js 16](https://nextjs.org/)** — Framework React com App Router
- **[React 19](https://react.dev/)** — Biblioteca de interface
- **[TypeScript](https://www.typescriptlang.org/)** — Tipagem estática
- **[Tailwind CSS v4](https://tailwindcss.com/)** — Estilização utilitária
- **[shadcn/ui](https://ui.shadcn.com/)** — Componentes de interface (Radix UI)
- **[Lucide React](https://lucide.dev/)** — Ícones
- **[Biome](https://biomejs.dev/)** — Linter e formatador

---

## Estrutura do Projeto

```
caixa-leilao/
├── backend/
│   ├── config/
│   │   ├── settings.py          # Django settings (DB, CORS, JWT, REST)
│   │   └── urls.py              # Roteamento global
│   ├── usuarios/
│   │   ├── models.py            # User model (nome, email, senha_hash, role, ativo)
│   │   ├── serializers.py       # User, AdminUpdate, UserUpdate, Login serializers
│   │   ├── views.py             # Register, Login, Logout, Me, AdminUpdate, ListUsers
│   │   ├── authentication.py    # JWTAuthentication (cookie-based)
│   │   ├── auth_helpers.py      # bcrypt helpers + JWT criação
│   │   ├── permissions.py       # IsAdmin permission class
│   │   ├── urls.py              # Rotas /auth/*
│   │   └── management/commands/
│   │       └── tornar_admin.py  # CLI para promover usuário a admin
│   ├── imoveis/
│   │   ├── views.py             # ListarImoveis, ComparativoRegional, Oportunidades
│   │   └── urls.py              # Rotas /imoveis/*
│   ├── app/
│   │   ├── scraper.py           # Scraper Caixa Econômica Federal
│   │   └── services/            # due_diligence, analise_financeira, etc.
│   ├── docs/                    # Documentação técnica dos serviços
│   ├── .env.example
│   ├── pyproject.toml
│   └── Procfile
│
├── frontend/
│   ├── package.json
│   ├── next.config.ts
│   └── src/
│       ├── app/
│       │   ├── globals.css      # Tema e estilos globais
│       │   ├── layout.tsx       # Layout raiz com AuthProvider
│       │   ├── page.tsx         # Homepage (busca + grid + paginação)
│       │   ├── login/
│       │   │   └── page.tsx     # Login/cadastro
│       │   └── perfil/
│       │       └── page.tsx     # Perfil + favoritos
│       ├── components/
│       │   ├── ui/              # Button, Card, Dialog, Input, Badge, etc.
│       │   ├── property-card.tsx        # Card + grid + modal integrado
│       │   ├── property-modal.tsx       # Modal de detalhes completo
│       │   ├── filter-sidebar.tsx       # Filtros (estado, cidade, modalidades)
│       │   ├── user-avatar.tsx          # Avatar com iniciais
│       │   ├── editar-perfil-modal.tsx  # Modal de edição de perfil
│       │   └── footer.tsx
│       └── lib/
│           ├── api.ts           # Camada de API (apiFetch + endpoints)
│           ├── auth-context.tsx # Contexto de autenticação
│           ├── types.ts         # Interfaces TypeScript
│           ├── utils.ts         # cn() + extrairEndereco()
│           └── use-favorites.ts # Hook de favoritos (localStorage)
│
└── .gitignore
```

---

## Como Executar

### Backend

```bash
cd backend
uv sync
cp .env.example .env
uv run python manage.py migrate
uv run python manage.py runserver 8000
```

A API estará disponível em `http://localhost:8000`.

### Promover um usuário a admin

```bash
uv run python manage.py tornar_admin email@usuario.com
```

### Frontend

```bash
cd frontend
yarn install
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local
yarn dev
```

O frontend estará disponível em `http://localhost:3000`.

---

## Configuração (.env)

### Backend (`backend/.env`)

```ini
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
DATABASE_URL=sqlite:///./caixa.db
JWT_SECRET=troque-esta-chave-em-producao
ACCESS_TOKEN_EXPIRE_MINUTES=10080
COOKIE_SECURE=false
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
```

### Frontend (`frontend/.env.local`)

```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## API REST & Rotas

Todas as rotas exigem autenticação via cookie httpOnly, exceto `/auth/register`, `/auth/login` e `/auth/logout`.

### Autenticação

#### POST `/auth/register`
Cria um novo usuário e retorna cookie de sessão.

```json
// Request
{ "nome": "João", "email": "joao@email.com", "senha": "123456" }
// Response
{ "id": 1, "nome": "João", "email": "joao@email.com", "role": "user", "ativo": true, "criado_em": "..." }
```

#### POST `/auth/login`
Autentica o usuário e retorna cookie de sessão.

```json
// Request
{ "email": "joao@email.com", "senha": "123456" }
// Response
{ "id": 1, "nome": "João", "email": "joao@email.com", "role": "user", "ativo": true, "criado_em": "..." }
```

#### POST `/auth/logout`
Remove o cookie de sessão.

#### GET `/auth/me`
Retorna dados do usuário autenticado (requer cookie).

### Imóveis

O backend utiliza uma **camada de persistência local (Banco de Dados cache)** para otimizar o tempo de resposta e poupar requisições excessivas à Caixa.
- As buscas são salvas por estado/cidade no banco de dados e expiram em **6 horas** (`CACHE_DURATION_HOURS = 6`).
- Se o cache estiver ativo, a resposta é imediata (milissegundos) e o envelope traz o aviso `Resultados obtidos do cache local (atualizado em dd/mm/aaaa HH:MM)`.
- Se expirar, o scraper concorrente é ativado em segundo plano (usando `ThreadPoolExecutor`), atualizando os registros no banco.

#### GET `/imoveis`
Lista imóveis enriquecidos com due diligence (do cache ou live scraper).

**Parâmetros:**
- `estado` (string): UF com 2 letras (ex: `SP`)
- `cidade` (string): Nome da cidade
- `envelope` (bool, padrão `false`): Retorna com `avisos_caixa`
- `modalidades` (string): Códigos separados por vírgula (`14,21,30,33,34`)
- `detalhes` (bool, padrão `false`): Inclui página de detalhes em paralelo (mais lento)

#### GET `/imoveis/comparativo-regional`
Estatísticas comparativas entre os imóveis da busca.

#### GET `/imoveis/oportunidades`
Ranking das melhores oportunidades.

**Parâmetros adicionais:**
- `limite` (int, padrão `5`): Máximo de oportunidades
- `max_itens` (int, padrão `150`): Limite de imóveis para performance
- `incluir_evitar` (bool, padrão `false`): Inclui itens de alto risco

#### Endpoints `/imoveis/favoritos` (Requer Autenticação)
- **GET `/imoveis/favoritos`**: Retorna a lista de imóveis favoritados pelo usuário logado, enriquecida com os dados de due diligence.
- **POST `/imoveis/favoritos`**: Salva um imóvel como favorito vinculando-o ao perfil do usuário no banco. Envia o `numero_imovel_caixa` e dados opcionais do imóvel para backup no BD.
- **DELETE `/imoveis/favoritos`**: Remove a associação de favorito.

### Usuários (Admin)

Endpoints restritos a usuários com `role: "admin"`. Retornam `403 Forbidden` para usuários comuns.

#### GET `/auth/users`
Lista todos os usuários.

#### PATCH `/auth/users/<id>`
Atualiza qualquer campo de qualquer usuário (nome, email, senha, role, ativo).

#### DELETE `/auth/users/<id>`
Exclui permanentemente um usuário.

---

## Frontend

### Autenticação & Tema

- Página de login em `/login` com abas **Entrar** e **Cadastrar**
- JWT armazenado em cookie httpOnly (seguro contra XSS)
- Avatar com iniciais no header, clicável para ir ao perfil
- **Tema Escuro Integrado:** Botão de troca de tema no header (ThemeToggle). Inclui suporte a script anti-flash no head do layout raiz para evitar tela branca.
- **Paleta de Cores Customizada:** Tema escuro premium em tons de chocolate, café e creme quente, abandonando o escala de cinza comum.

### Homepage

- **Filtros:** Estado (select), Cidade (texto) e Modalidades. Os campos de Estado e Cidade possuem bordas completas, arredondadas (`rounded-lg`), fundo correspondente e foco estilizado.
- **Dashboard Comparativo:** Acima da lista de imóveis, um painel consolidado exibe o total de analisados, desconto médio da região, preço mediano e score médio.
  - **Top 5 Descontos:** Um gráfico de barras horizontais nativo (HTML/SVG) destaca as 5 melhores oportunidades de desconto. Este painel é **colapsável** através de um botão com chevron.
- **Paginação:** 12 resultados por página com botões de navegação.
- **Cards:** Imagem, badges de decisão, preço, avaliação, score, risco e desconto.
- **Favoritos:** Ícone de coração no canto superior direito de cada card. Quando favoritado, fica **preenchido em vermelho vivo** e aumenta sutilmente de escala.

### Perfil

- **Avatar** com iniciais do usuário
- **Informações da Conta:** Email, função, membro desde, status
- **Meus Favoritos:** Grid de imóveis favoritados sincronizados em tempo real com a API do Django no backend (mantém fallback local no `localStorage`).

### Modal de Detalhes

Acessado clicando no card ou no botão "Detalhes", exibe:
- Análise Financeira (ITBI, cartório, certidões, débitos, custo total)
- Análise Jurídica (risco, penalidade, riscos identificados)
- Documentação e Parecer Técnico
- **Transição Suave:** Abertura e fechamento configurados em **fade-in e fade-out puro** para maior fluidez e minimalismo na UI.

### Componentes
- **Custom:** `UserAvatar`, `FilterSidebar`, `PropertyCard`, `PropertyGrid`, `PropertyModal`, `EditarPerfilModal`, `DashboardComparativo`, `ThemeToggle`

---

## Fluxo de Dados

```
                    Cliente (Frontend Next.js)
                          │
                     POST /auth/login → Cookie httpOnly
                     GET  /auth/me → valida cookie
                          │
                     GET /imoveis/?estado=SP&...
                          │
                          ▼
                Django REST Framework
                     (JWTAuthentication)
                          │
                          ▼
                Existe Cache Recente?
                 (ConsultaCache < 6h)
                 /                  \
             [Sim]                  [Não]
             /                          \
            ▼                            ▼
     Retorna do BD               app.scraper (Paralelo)
     (Imovel.objects)           (Caixa website scraping)
            │                            │
            │                            ▼
            │                     Salva no BD Cache
            │                    (Imovel & ConsultaCache)
            │                            │
            ▼                            ▼
         ┌──────────────────────────────────┐
         ▼                                  ▼
   Dados Brutos                        Avisos/Erros
         │
         ▼
   due_diligence.py
         │
         ├─► analise_financeira.py
         ├─► analise_juridica.py
         ├─► documentacao.py
         └─► mercado.py
         │
         ▼
   JSON → Frontend → Cards UI → Dashboard & Modal
```
