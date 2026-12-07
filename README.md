# RC Leilões — Due Diligence de Imóveis da Caixa

Plataforma que analisa imóveis de leilão e venda direta da Caixa: calcula custos estimados (ITBI, cartório, débitos),
risco jurídico, score e uma decisão sugerida (**COMPRAR / ANALISAR / EVITAR**), com favoritos e comparativo por região.

> **Estado: em migração.** O backend foi reescrito de Python (Django) para Java (Spring Boot) e o frontend saiu do
> Next.js para React + Vite. A coleta agora é por **importação do CSV oficial da Caixa** (veja "Importar imóveis
> reais"); sem importar, o perfil `dev` gera imóveis **fictícios**. Veja "Pendências" no final.

## Stack

| Camada | Tecnologia |
|---|---|
| Backend | Java 21, Spring Boot 4, Spring Security (JWT em cookie httpOnly), Spring Data JPA |
| Banco | PostgreSQL 17, migrations com Flyway |
| Frontend | React 19, TypeScript, Vite, React Router, Tailwind v4, shadcn/ui (Radix), Motion |
| Testes | JUnit 5 + Testcontainers (backend), Vitest + Testing Library (frontend) |

## Estrutura

```
backend/           API Spring Boot (pacotes: analise, auth, usuario, imovel, web, dev)
frontend/          SPA React + Vite (src/pages, src/components, src/lib)
contract-tests/    Respostas capturadas do backend Django, usadas como referência de paridade
docs/migracao/     Contrato da API e decisões da migração
docs/legado-python/ Documentação do backend antigo
docker-compose.yml Postgres para desenvolvimento
```

## Como rodar (desenvolvimento)

Pré-requisitos: JDK 21+, Node 22+ com pnpm, Docker ou Podman.

```bash
# 1. Banco (Postgres na porta 5433)
cp .env.example .env            # defina POSTGRES_PASSWORD
docker compose up -d postgres

# 2. Backend (perfil dev: cria usuários e imóveis FICTÍCIOS na primeira execução)
cd backend
DATABASE_URL=jdbc:postgresql://localhost:5433/rcleiloes \
DATABASE_PASSWORD=<mesma senha do POSTGRES_PASSWORD> \
SPRING_PROFILES_ACTIVE=dev \
./mvnw spring-boot:run          # http://localhost:8080

# 3. Frontend
cd frontend
pnpm install
pnpm dev                        # http://localhost:3000
```

Usuários do perfil `dev`: `admin@dev.local` e `user@dev.local`, senha `dev12345`.
**O perfil `dev` nunca deve ser usado em produção** (segredo JWT de exemplo e dados fictícios).

### Variáveis de ambiente

Veja `.env.example` (raiz) e `frontend/.env.example`. Em produção o backend **não sobe** sem `JWT_SECRET`
(mínimo 32 bytes). Usando o mesmo valor do Django, as sessões existentes continuam válidas.

## Importar imóveis reais (CSV oficial)

O site da Caixa usa proteção anti-bot (Radware) e **recusa clientes automatizados** (curl, scrapers HTTP), até o
download do CSV. Por isso a importação é feita com o arquivo baixado **por você, no navegador**:

1. Abra a página de busca de imóveis da Caixa e baixe a lista da UF desejada
   (`Lista_imoveis_SP.csv`, por exemplo). Não renomeie as colunas.
2. Entre como admin e envie o arquivo (uma UF por vez):

```bash
# login (guarda o cookie) e upload
curl -c cj.txt -H 'Content-Type: application/json' -d '{"email":"admin@dev.local","senha":"dev12345"}' http://localhost:8080/auth/login
curl -b cj.txt -F arquivo=@Lista_imoveis_SP.csv http://localhost:8080/admin/coleta/csv
# → {"uf":"SP","lidos":1234,"novos":1200,"atualizados":34,"retirados":5,"descartados":0,"modalidadeDesconhecida":0}
```

Reimportar é seguro: atualiza preço/avaliação, **não apaga** ocupação nem sinais já conhecidos e marca como
`RETIRADO` o que saiu da lista. Cada execução fica em `coleta_execucao`. O CSV não traz ocupação, edital nem
sinais jurídicos; esses ficam como "desconhecido" até o enriquecimento (pendência abaixo). Na importação da UF, os
imóveis fictícios do `dev` dessa UF são retirados.

## Testes

```bash
# Backend (precisa de Docker/Podman para o Testcontainers)
cd backend && ./mvnw test
#   Com Podman rootless:
#   systemctl --user start podman.socket
#   export DOCKER_HOST=unix:///run/user/$(id -u)/podman/podman.sock TESTCONTAINERS_RYUK_DISABLED=true

# Frontend
cd frontend && pnpm typecheck && pnpm test && pnpm build
```

Os testes do backend comparam as respostas com as do Django (`contract-tests/django/`): regras de due diligence
(192 casos), rotas de imóveis e favoritos, e formato dos usuários. Há testes de compatibilidade de token JWT e hash
bcrypt gerados pelo Python.

## API

Contrato completo em [`docs/migracao/CONTRATO-API.md`](docs/migracao/CONTRATO-API.md). Resumo:

| Rota | Acesso |
|---|---|
| `POST /auth/register`, `/auth/login`, `/auth/logout` | pública |
| `GET`/`PATCH /auth/me` | autenticada |
| `GET /auth/users`, `PATCH`/`DELETE /auth/users/{id}` | admin |
| `GET /imoveis/`, `/imoveis/oportunidades`, `/imoveis/comparativo-regional` | autenticada |
| `GET`/`POST`/`DELETE /imoveis/favoritos` | autenticada |
| `GET /actuator/health` | pública |

## Pendências da migração

- **Enriquecimento dos detalhes** (ocupação, edital, sinais jurídicos): a página de detalhe também fica atrás do
  anti-bot. Não há solução automática planejada; hoje os sinais podem ser ajustados manualmente.
- **Importação agendada/pela interface**: hoje é só o endpoint de admin; falta uma tela no frontend.
- Script de migração dos usuários e favoritos do banco antigo.
- Narrativa com IA (OpenAI) sob demanda, fora do caminho da listagem.
- Frontend: as telas atuais foram redesenhadas (tema editorial claro/escuro, animações com Motion, acessibilidade e
  mobile). Faltam telas novas (oportunidades, comparativo, detalhe por rota, admin), TanStack Query e filtros na URL.
- Fotos dos imóveis: o navegador as baixa direto do site da Caixa (antes o servidor do Next as proxiava);
  se isso falhar, o componente mostra um placeholder.
