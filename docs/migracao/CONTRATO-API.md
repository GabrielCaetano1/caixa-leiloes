# Contrato da API atual (Django) — base para paridade no Spring Boot

Fonte: `backend/usuarios/{views,serializers,auth_helpers,authentication,permissions}.py`, `backend/imoveis/views.py`, `backend/app/services/due_diligence.py`.
Este documento descreve o comportamento **atual**. Itens marcados **[BUG]** são defeitos que o Java deve corrigir de propósito (mudança deliberada, registrar no teste de contrato).

## Autenticação

- JWT HS256, claims `sub` (id do usuário, string), `role` (`user`|`admin`), `exp` (padrão 10080 min = 7 dias; `ACCESS_TOKEN_EXPIRE_MINUTES`).
- Segredo: `JWT_SECRET` (o Java deve usar o mesmo para manter sessões válidas).
- Transporte: cookie `access_token`, `HttpOnly`, `Path=/`, `Max-Age = minutos*60`, `Secure` conforme `COOKIE_SECURE`, `SameSite=None` se Secure, senão `Lax`.
- Autenticação lê o cookie, decodifica e carrega o usuário com `ativo=True`; qualquer falha → não autenticado. **Medido nas fixtures: o DRF responde 403 (não 401)** com `{"detail":"As credenciais de autenticação não foram fornecidas."}`, e 403 também para usuário comum em rota admin. Manter 403 na paridade; 401 seria mudança deliberada (o frontend dispara `auth:unauthorized` em 401, ver `frontend/src/lib/api.ts:31`).
- Senha: bcrypt (`$2b$`), compatível com `BCryptPasswordEncoder`.
- Padrão do DRF: `IsAuthenticated` em tudo, salvo onde indicado.

## Objeto Usuário (`UserSerializer`)

`{ "id": int, "nome": str, "email": str, "role": "user"|"admin", "ativo": bool, "criado_em": ISO-8601 }`

## Rotas de usuário

| Método | Path | Auth | Corpo | Resposta / erros |
|---|---|---|---|---|
| POST | `/auth/register` | pública | `{nome(≤100), email(≤255, válido), senha(≤255)}` | 200 Usuário + cookie. 400 erros de campo DRF (`{campo:[msgs]}`) ou `{"detail":"Email já cadastrado"}` |
| POST | `/auth/login` | pública | `{email, senha}` | 200 Usuário + cookie. 401 `{"detail":"Email ou senha inválidos"}`; 403 `{"detail":"Usuário desativado"}` (senha verificada **antes** de `ativo`: isso está certo, só revela o status da conta a quem sabe a senha; mantido no Java. Eu havia classificado isso como bug por engano.) |
| POST | `/auth/logout` | pública | — | 200 `{"mensagem":"Deslogado com sucesso"}`, apaga o cookie |
| GET | `/auth/me` | auth | — | 200 Usuário |
| PATCH | `/auth/me` | auth | `{nome?, email?, senha?}` | 200 Usuário; 400 `{"detail":"Email já cadastrado"}` |
| GET | `/auth/users` | admin | — | 200 `[Usuário]` ordenado por `criado_em` desc |
| PATCH | `/auth/users/{id}` | admin | `{nome?, email?, senha?, role?, ativo?}` | 200 Usuário; 404 `{"detail":"Usuário não encontrado"}`; 400 e-mail duplicado |
| DELETE | `/auth/users/{id}` | admin | — | **[BUG]** responde 400 mesmo após apagar; 400 (não 404) se inexistente. Java: 204 / 404; impedir admin de apagar ou rebaixar a si mesmo |

Erros usam `{"detail": "..."}`; erros de validação de campo usam o formato do DRF (`{"campo": ["msg"]}`). O frontend lê `body.detail`.

## Rotas de imóveis (todas exigem login)

Parâmetros comuns: `estado` (UF, obrigatório), `cidade`, `modalidades` (CSV de códigos Caixa: 14,30,21,33,34), `detalhes` (`true|false`).
Erros: sem `estado` → 400 `{"detail":"Estado (UF) é obrigatório."}`; parâmetro inválido do scraper → 400; falha da Caixa → 502; inesperado → 500.

| Método | Path | Parâmetros extras | Resposta |
|---|---|---|---|
| GET | `/imoveis/` | `envelope` (`true`→objeto) | `[ImovelEnriquecido]` ou `{"imoveis":[…], "avisos_caixa":[str]}` |
| GET | `/imoveis/comparativo-regional` | — | `{"comparativo": <mercado.comparativo_regiao>, "imoveis":[ImovelEnriquecido]}` |
| GET | `/imoveis/oportunidades` | `limite` (1–100, def. 5), `max_itens` (1–2000, def. 150), `incluir_evitar` | `[ImovelEnriquecido]` ordenado por `score_final` desc, sem `EVITAR` salvo `incluir_evitar=true` |
| GET | `/imoveis/favoritos` | — | `[ImovelEnriquecido]` dos favoritos do usuário (omite imóveis ausentes da tabela) |
| POST | `/imoveis/favoritos` | corpo `{numero_imovel_caixa, imovel?}` | 201 `{"detail":"Favoritado com sucesso"}`; 400 se sem número. **[BUG de segurança]** `imovel` do cliente faz upsert na tabela compartilhada. Java: aceitar só o id |
| DELETE | `/imoveis/favoritos` | `numero_imovel_caixa` (query ou corpo) | 200 `{"detail":"Removido dos favoritos com sucesso"}`; 400 se sem número |

### `Imovel` (base)

`numero_imovel_caixa, titulo, imagem_url|null, estado, cidade, cidade_codigo_caixa|null, modalidade, codigo_modalidade_caixa, preco (float), avaliacao (float), ocupacao, link, possui_condominio, iptu_pendente, sem_matricula_atualizada, acao_judicial, nao_averbado, edital|null, indicio_averbacao_positiva, ocupacao_detalhe|null, nao_averbado_detalhe`

### `ImovelEnriquecido` = Imovel + relatório (`gerar_relatorio`)

`desconto, score_financeiro, score_final, decisao ("COMPRAR"|"ANALISAR"|"EVITAR"), financeiro{}, juridico{ penalidade_juridica, nivel_risco… }, documentacao{}, mercado{}, narrativa`

Regra de decisão: `score_final = score_financeiro + juridico.penalidade_juridica`; `>=60` COMPRAR, `>=30` ANALISAR, senão EVITAR.
Os formatos internos de `financeiro/juridico/documentacao/mercado/narrativa` devem ser capturados como fixtures (próximo passo) a partir de `backend/app/services/*`.

## Comportamento de cache (a ser substituído por job)

`_buscar`: cache por (UF, cidade) de 6 h em `consultas_cache`; se expirado, faz scraping síncrono, apaga os imóveis da UF/cidade e recria. Resposta com cache ativo inclui aviso `"Resultados obtidos do cache local (atualizado em dd/mm/aaaa HH:MM)."`.

## Fixtures capturadas (Fase 0)

- `contract-tests/django/rotas.json`: 32 respostas (status, corpo, atributos do cookie) de todas as rotas, geradas com o Django sobre SQLite semeado (cache fresco, sem acessar a Caixa). Campos voláteis: `criado_em`, e o aviso de cache (`Resultados obtidos do cache local (atualizado em …)`), cuja hora saiu em UTC, não em America/Sao_Paulo.
- `contract-tests/django/regras_gerar_relatorio.json`: 192 pares entrada/saída de `gerar_relatorio` (6 cidades × valores × ocupações × flags). Usado por `ParidadeRegrasTest` no backend Java.
- O backend Python foi removido de `backend/`; cópia em `~/Documentos/Projetos/caixa_leiloes_backup_python_20261206.tar.gz` e docs antigas em `docs/legado-python/`.

## Pendências para fechar a Fase 0

- [x] Fixtures JSON de cada rota.
- [ ] Fixtures de HTML da Caixa (cidades, pesquisa, lista, detalhe) — exige acesso à rede; fazer com cuidado (poucas requisições, sem dados pessoais).
- [x] Fixtures de entrada/saída das regras para teste de paridade em Java.
- Observação: a coleta (scraper) será tratada depois; o site da Caixa usa Radware Bot Manager e bloqueia requisições repetidas.
