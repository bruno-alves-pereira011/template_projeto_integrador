# Task Breakdown: [US-036] Base visual Sálvia & Terracota, tema claro/escuro e barra de topo

**Data:** 2026-12-03
**Participantes:** Lucas dos Santos Felipe (pedido e implementação); Bruno Alves (PO: aceite da D13)
**Estimativa total:** 5 pontos
**Nivel ScrumAIDev:** 1
**Spec governada:** N/A (design em `docs/superpowers/specs/2026-12-03-redesign-salvia-design.md`)
**Contract governado:** N/A
**Padrao de erro:** N/A
**BDD associado:** N/A (`supabase/testes/epic009_tokens.mjs` e `epic009_telas.mjs`)
**Behavior change:** YES (identidade visual nova, modo escuro e barra de topo)
**GitHub Epic Issue:** - (pendente)
**GitHub Parent US Issue:** - (pendente)
**GitHub Sprint Container:** Milestone Sprint: 05, se o PO antecipar

---

## Pre-Flight de Governanca

- **Origem:** pedido do Lucas em 03/12 e brainstorming com o protótipo aprovado.
- **Decisão:** D13 (falta o aceite do PO), que substitui a paleta da US-035.
- **Plano detalhado:** `docs/superpowers/plans/2026-12-03-us-036-base-visual.md` (tasks, interfaces e testes).
- **Fora desta história, de propósito:**
  - home nova e `entrar.html` (US-037);
  - redesenho tela a tela (US-038 a US-041);
  - "Sobre nós" na barra (nasce com a home).

## Tasks Tecnicas

| Task | O que | Estimativa | Status |
|---|---|---|---|
| TASK-001 | Tokens Sálvia nos dois temas e script de contraste | 1 pt | Done (PR #123) |
| TASK-002 | Fontes, marca "helpme." e ícone nas 20 telas | 1 pt | Done (PR #123) |
| TASK-003 | Tema claro/escuro com botão e preferência salva | 1 pt | Done (PR #123) |
| TASK-004 | Barra de topo nas páginas de diretório, menu ☰ e abas do logado | 1,5 pt | Review (`feat/US-036-barra-topo`) |
| TASK-005 | `DESIGN.md`, capturas e PR | 0,5 pt | Review (`feat/US-036-barra-topo`) |

## Notas

- 2026-12-03: breakdown criado junto com o plano. Os resultados entram aqui ao fim de cada task.
- 2026-12-03: o PR #123 entrou na `main` só com as TASK-001 a 003. A TASK-004 e a TASK-005 foram feitas depois, na branch `feat/US-036-barra-topo` (segundo PR da US-036).
- 2026-12-03, TASK-004: `topo.css` novo; as 4 páginas de diretório trocam a `<aside class="sidebar">` pela `<header class="topo">`; `navegacao.js` monta Entrar + Cadastrar-se (visitante), põe `body.com-abas` (cliente e profissional) e liga o menu ☰ (Esc, foco preso, clique fora). As regras da barra de abas saíram do `dashboard.css` para o `topo.css`; a `.sidebar` continua no `dashboard.css` para o admin.
- **Desvio do plano (TASK-004):** "Serviços" não entrou no `ITENS_MENU`. Hoje "Início" já leva a `home-cliente.html`, e os dois links iriam para a mesma página. "Serviços" entra na US-037, quando "Início" passa a ser a home nova (`index.html`), junto com "Sobre nós".
- 2026-12-03, TASK-005: `docs/DESIGN.md` e `.impeccable/design.json` reescritos (Sálvia & Terracota, dois temas, Bricolage + Figtree, barra de topo). Capturas antes/depois (1280 e 360px, claro e escuro; menu ☰ aberto e abas do cliente) em `docs/tasks/capturas_US-036/`, geradas por `CAPTURAS=1 node supabase/testes/epic009_telas.mjs` (as "antes" rodando o mesmo teste sobre a `main`).

## Resultados dos testes (2026-12-03)

| Teste | Resultado |
|---|---|
| `epic009_tokens.mjs` | 47/47 |
| `epic009_telas.mjs` (T01 a T12) | 15/15 (na `main`, os novos T09 a T11 falham, como esperado) |
| `sec001_regras.mjs` | 47/47 |
| `sec001_telas.mjs` | 45/45 |
| `debt015_telas.mjs` | 12/12 |
| `contratacao_telas.mjs` | Fica com o PO (precisa de `HELPME_SENHA`). Os seletores `[data-menu-papel] .menu-item` e `#btn-sair` continuam válidos. |
