# Documentação de Serviços e Utilitários

Esta pasta centraliza os manuais e descritivos técnicos de todos os serviços de análise e scripts utilitários do backend da API Caixa Leilões.

---

## 👤 Gestão de Usuários

O sistema conta com autenticação JWT via cookies httpOnly e dois níveis de acesso:

| Role | Acesso |
|---|---|
| `user` | Padrão. Pode ver imóveis, favoritar, editar próprio perfil. |
| `admin` | Acesso total. Pode listar, editar e excluir qualquer usuário. |

**Gerenciamento via CLI:**
```bash
python manage.py tornar_admin <email>
```

**Endpoints REST:**
- `PATCH /auth/me` — Autoatualização de perfil
- `GET /auth/users` — Listar todos (admin)
- `PATCH /auth/users/<id>` — Editar qualquer usuário (admin)
- `DELETE /auth/users/<id>` — Excluir usuário (admin)

---

## 🛠️ Serviços (`services`)

Os serviços são responsáveis pela orquestração, regras de negócio, score financeiro, análise de riscos jurídicos, regularidade de averbação e relatórios.

* **[due_diligence.md](services/due_diligence.md)**: Orquestrador principal das análises.
* **[analise_financeira.md](services/analise_financeira.md)**: Cálculo de ITBI, cartórios, débitos estimados e score de preço.
* **[analise_juridica.md](services/analise_juridica.md)**: Análise de ocupação, ônus, ações judiciais e riscos gerais.
* **[documentacao.md](services/documentacao.md)**: Checklists cartorários e regularidade de averbações físicas.
* **[mercado.md](services/mercado.md)**: Cálculos medianos locais de preço e avaliação.
* **[relatorio_narrativo.md](services/relatorio_narrativo.md)**: Geração de narrativas determinísticas ou inteligentes via OpenAI GPT.
* **[olx.md](services/olx.md)**: *[Inativo]* Módulo original de comparação com o portal OLX.

---

## 💻 Scripts (`scripts`)

Os scripts utilitários realizam diagnósticos rápidos e simulações manuais de requests junto aos servidores da Caixa Econômica Federal.

* **[grep_busca_snippet.md](scripts/grep_busca_snippet.md)**: Busca por chamadas javascript no HTML da Caixa.
* **[list_caixa_posts.md](scripts/list_caixa_posts.md)**: Mapeamento de formulários e destinos de POST.
* **[peek_city_html.md](scripts/peek_city_html.md)**: Validação do formato de carregamento de cidades no ASP.
* **[probe_caixa_form.md](scripts/probe_caixa_form.md)**: Extração de campos hidden e envio simulado de busca.
* **[test_chain_lista.md](scripts/test_chain_lista.md)**: Simulação consecutiva do fluxo de duas etapas de requisição da Caixa.
