# User Story: [US-036] Base visual Sálvia & Terracota, tema claro/escuro e barra de topo

**Epic:** EPIC-009 Reformulação visual
**GitHub Epic Issue:** -
**GitHub US Issue:** -
**Prioridade:** Alta
**Story Points:** 5
**Sprint:** Sprint 05 se o PO antecipar; senão Sprint 06
**Assignee:** Lucas dos Santos Felipe
**Status:** Review
**Behavior Change Esperado:** YES (paleta, fontes e logo novos em todas as telas; modo escuro; barra de topo no lugar da lateral nas páginas de diretório)

---

## Historia

**Como** visitante, cliente, profissional ou administrador do HelpMe
**Eu quero** um app com visual profissional e coerente, que eu possa usar no tema claro ou escuro
**Para que** o HelpMe passe confiança desde a primeira tela e seja confortável de usar em qualquer luz

### Contexto Adicional

Pedido do Lucas em 03/12: transformar o HelpMe numa plataforma de contratação moderna, minimalista e elegante, sem "cara de IA", com home de apresentação e modo escuro. A paleta, as fontes, o logo e a home foram escolhidos no brainstorming de 03/12. Design completo em `docs/superpowers/specs/2026-12-03-redesign-salvia-design.md` e plano em `docs/superpowers/plans/2026-12-03-us-036-base-visual.md`.

Esta é a primeira história do EPIC-009. Ela troca a **base**: depois dela, todas as telas já aparecem na identidade nova. O redesenho de cada grupo de telas vem nas US-037 a US-041.

- **Decisão:** D13 (`docs/DECISOES.md`). Substitui a paleta da US-035. **Falta o aceite do PO.**
- **Dependências:** nenhuma técnica. Toca as mesmas telas das US-032 a US-035.

### Pontos de Esclarecimento

- Aceite da D13 pelo PO (paleta, fontes, logo e tema).

---

## Criterios de Aceitacao

- [x] **Critério 1 — Paleta nos dois temas:** `global.css` com a paleta Sálvia & Terracota no `:root` (claro) e em `:root[data-tema="escuro"]`. Nenhuma cor solta fora do `global.css`. O limão sai.
- [x] **Critério 2 — Contraste (NFR05):** texto ≥ 4,5:1 e componentes, bordas de campo e foco ≥ 3:1, conferidos por script nos dois temas.
- [x] **Critério 3 — Fontes e marca:** títulos em Bricolage Grotesque e texto em Figtree; marca "helpme." (ponto terracota) e ícone novo (favicon e atalho no celular) nas 20 telas.
- [x] **Critério 4 — Tema:** na primeira visita segue o do sistema; o botão ☾/☀ troca e a escolha vale em todas as telas, inclusive depois de fechar o navegador. Aplica antes da pintura (sem piscar). Valor salvo inválido ou `localStorage` bloqueado não quebra a página.
- [x] **Critério 5 — Barra de topo:** nas páginas de diretório (Serviços, lista de profissionais, perfil público e Minhas contratações), barra de topo com a marca, Início, botão de tema e Entrar + Cadastrar-se (visitante) ou o menu do papel + Sair (logado). Sem JS, fica a marca, Início e Entrar. ("Serviços" entra na US-037: ver o breakdown.)
- [x] **Critério 6 — Celular:** no visitante, os links vão para o menu ☰ (Esc fecha e devolve o foco; o Tab fica preso no menu aberto). Cliente e profissional logados mantêm a barra de abas embaixo, sem cobrir o conteúdo.
- [x] **Critério 7 — Mobile e acessibilidade (NFR04/NFR05):** sem rolagem horizontal em 360px nos dois temas; alvos ≥ 44px; foco visível; `prefers-reduced-motion` respeitado.
- [ ] **Critério 8 — Regressão:** `sec001_regras`, `sec001_telas` e `debt015_telas` passando; `contratacao_telas` com `HELPME_SENHA` (PO).
- [x] **Critério 9:** `docs/DESIGN.md` e `.impeccable/design.json` reescritos com a identidade nova.

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 1
- **Justificativa do nivel:** mudança visual ampla e de comportamento de navegação (barra de topo e menu), sem fronteira nova; conferida por testes de tela, script de contraste e capturas.
- **US exige Spec governada?** Não. Design em `docs/superpowers/specs/2026-12-03-redesign-salvia-design.md`.
- **US exige Contract governado?** Não
- **Padrao de erro aplicavel:** N/A
- **BDD previsto:** N/A (testes `epic009_tokens.mjs` e `epic009_telas.mjs`)
- **Touch List:** `helpme-app/assets/css/*.css` (+ `topo.css` novo), `helpme-app/js/servicos/tema.js` (novo), `helpme-app/js/telas/navegacao.js`, `helpme-app/assets/img/` (marca e ícone), as 20 páginas `helpme-app/*.html`, `supabase/testes/epic009_*.mjs` (novos), `docs/DESIGN.md`, `.impeccable/design.json`.

---

## Plano de Testes

- `node supabase/testes/epic009_tokens.mjs`: contraste dos pares nos dois temas e nenhuma cor solta fora do `global.css`.
- `node supabase/testes/epic009_telas.mjs`: marca e fontes nas 20 telas, tema (sistema, botão, preferência, valor inválido), barra de topo (visitante, Supabase fora do ar), menu ☰ por teclado, abas do cliente, 360px e 1280px nos dois temas.
- Regressão: `sec001_regras.mjs`, `sec001_telas.mjs`, `debt015_telas.mjs`; `contratacao_telas.mjs` com `HELPME_SENHA` (PO).
- Manual: capturas antes e depois (claro/escuro, 360/1280px) em `docs/tasks/capturas_US-036/`.

---

## Tasks (Breakdown)

Ver `docs/tasks/breakdown_US-036.md`.

---

## Notas e Comentarios

- 2026-12-03: story criada a partir do brainstorming aprovado pelo Lucas (paleta B Sálvia & Terracota, fontes Bricolage + Figtree, logo "helpme.", home com cards de profissionais e "Como funciona"). Execução direta, com TDD, seguindo o plano.
- 2026-12-03: PR #123 mergeado com as TASK-001 a 003. TASK-004 (barra de topo) e TASK-005 (`DESIGN.md` e capturas) feitas na branch `feat/US-036-barra-topo`; detalhes e testes no breakdown.
- 2026-12-03: PR #124 (TASK-004 e 005) mesclado na `main` pelo Lucas às 23:35. Para o DoD faltam: revisão por quem não escreveu o código, `contratacao_telas.mjs` com `HELPME_SENHA` (PO) e o aceite do PO registrado no PR.

---

## Definition of Done Checklist

- [ ] Critérios de aceitação atendidos
- [ ] Testes novos e de regressão passando
- [ ] Capturas antes/depois no PR
- [ ] Code review por quem não escreveu o código
- [ ] `Behavior change` documentado no PR
- [ ] Aceite da D13 e aprovação do Product Owner
