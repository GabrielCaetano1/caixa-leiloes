# Frontend (React + Vite)

SPA em React 19 + TypeScript, build com Vite, rotas com React Router (`src/app.tsx`), estilos com Tailwind v4 e componentes shadcn/ui (Radix).

- Comandos: `pnpm dev` (porta 3000), `pnpm build`, `pnpm typecheck`, `pnpm lint`, `pnpm test`.
- A URL da API vem de `VITE_API_URL` (ver `src/lib/config.ts`); a API é o backend Spring Boot em `../backend`.
- A autenticação é por cookie httpOnly; toda requisição usa `credentials: "include"` (`src/lib/api.ts`).
- Páginas ficam em `src/pages`, componentes em `src/components`, utilitários e contexto em `src/lib`.
