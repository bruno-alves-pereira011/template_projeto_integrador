# Project Manifest

**Framework:** ScrumAIDev
**Status do projeto:** ACTIVE_SPRINT
**Projeto atual:** HelpMe — diretório de prestadores de serviço (Projeto Integrador, Marcos 2 e 3)
**Origem do contexto:** híbrido (código existente em `helpme-app/` + insumos em `arquivos/` + usuário)
**Confiança do contexto:** alta
**Contexto processado:** sim
**Estado operacional:** Sprint 05 ativa (01/12 a 08/12/2026). Muitas entregas em Review esperando revisão cruzada (regra da sprint: nada de story nova depois de 04/12). EPIC-009 (reformulação visual): US-036 na `main` (PR #123 e #124) e US-037 pronta na branch `feat/US-037-home-apresentacao`, adiantada da Sprint 06.
**Última atualização:** 2026-12-04 (EPIC-009: US-036 mesclada e US-037 em Review; retomada em outro PC)

## GitHub Planning Defaults

- `default_team`: `project_team`
- `assignee_strategy`: `artifact_owner_then_github_actor_then_none`
- `team_metadata_strategy`: `project_field_then_label_then_none`
- `type_label_strategy`: `type:epic`, `type:user-story`, `type:task`
- `milestone_auto_management`: `opt_in_prefix`
- `auto_managed_milestone_prefix`: `Sprint:`
- `milestone_reopen_policy`: `auto_managed_only`

## Framework Maturity Defaults

- `agileaidev_level`: `1`
- `spec_bdd_governance`: `available`
- `contract_first`: `docs_only`
- `contract_validation`: `not_configured`
- `contract_test_runner`: `not_configured`
- `bdd_runner`: `manual_review`
- `mock_strategy`: `not_configured`
- `type_generation`: `not_configured`
- `ci_contract_gates`: `optional_noop`
- `frontend_stack`: `html-css-js-vanilla` (sem build, em `helpme-app/`)
- `backend_stack`: `none` (sem servidor próprio; regras no banco via RLS e triggers)
- `database_stack`: `supabase-postgres` (em `supabase/`)

## Agent Delegation Defaults

- `delegation_mode`: `principal_agent_with_sidecars`
- `explorer_policy`: `read_only_parallel_allowed`
- `worker_policy`: `exclusive_write_scope_only`
- `canonical_artifacts_policy`: `single_writer`
- `delegation_rollout_stage`: `pilot`
- `handoff_artifact`: `templates/context_summary.md`

## Leitura Inicial do Agente

| Arquivo | Ler quando |
|---|---|
| Este arquivo | Primeira leitura da sessão ou quando o contexto for incerto |
| `AGENTS.md` | Antes de qualquer ação |
| `docs/maturity_model.md` | Ao decidir quanto de Spec, Contract, BDD, mocks e CI ativar |
| `docs/sprints/sprint_planning_NN.md` | Quando existir sprint ativa |
| `docs/product_backlog.md` | Ao planejar, priorizar ou continuar desenvolvimento |

**Não leia `README.md` para operar.** Ele é voltado a humanos e onboarding.

## Estrutura Operacional

```text
.agents/rules/       → padrões de código (leia ao gerar código)
.agents/skills/      → personas (use quando o workflow pedir)
.agents/workflows/   → processos (ativados por /slash-command)
templates/           → referência para criação de artefatos
docs/                → artefatos gerados (consulte, não reescreva sem necessidade)
docs/maturity_model.md → niveis 0-4 de adocao progressiva
examples/figma/      → insumos de análise (priorizar no /sprint-planning)
```


## Regras de Interpretação
Este repositório é a base do **framework ScrumAIDev**, mas este manifesto descreve o estado do **projeto derivado** que será iniciado a partir do framework.
Se Status do projeto = **UNDEFINED**, o projeto derivado ainda não foi formalmente consolidado; isso é esperado enquanto o framework está sendo refinado ou antes do primeiro `/init-project` de um produto real.
Se "Contexto processado" = sim:
- NÃO reanalizar automaticamente os insumos em examples/figma/
- Utilizar o backlog como fonte principal
Se "Contexto processado" = não:
- Permitir análise dos insumos para geração inicial do backlog
- Nesse caso, o próximo passo recomendado é /sprint-planning.
Se "Contexto processado" = parcial:
- Permitir reanálise controlada para refinamento
O nome do projeto derivado pode ser inferido provisoriamente a partir dos insumos encontrados e consolidado depois.
Após o primeiro /sprint-planning de um projeto derivado, atualizar este manifesto com nome, origem, confiança e novo estado.

## Estado Atual do Projeto

- **Sprint ativa:** Sprint 05 (`docs/sprints/sprint_planning_05.md`), de 01/12 a 08/12/2026. A seção "Notas e Decisões" registra cada item que entrou depois do planejamento.
- **Sprints anteriores:** Sprints 01 a 04, todas com retrospectiva (`docs/retrospectives/sprint_01_retro.md` a `sprint_04_retro.md`).
- **Backlog** (`docs/product_backlog.md`, conferido em 04/12):
  - Done: US-001 a US-010 e US-012 a US-021.
  - Review: US-011, US-022 a US-026, US-028, US-029, US-032 a US-037, DEBT-012 a DEBT-017.
  - To Do: US-027, US-030 e US-031. Backlog: US-038 a US-041 (EPIC-009, Sprint 06).
  - Dívidas abertas: DEBT-001 e DEBT-002 (DoD do Marco 2) e os itens 5 a 19 da banca do DEBT-010.
- **EPIC-009 — Reformulação visual (D13, Sálvia & Terracota):**
  - US-036 (base visual) está na `main` desde 03/12 (PR #123 com as TASK-001 a 003 e PR #124 com a barra de topo e o `DESIGN.md`). Status Review: os dois merges foram feitos pelo Lucas, então o DoD ainda pede revisão de outra pessoa, o `contratacao_telas.mjs` com `HELPME_SENHA` e o aceite do PO registrado no PR.
  - US-037 (home de apresentação no `index.html` e **login em `entrar.html`**) está pronta em `feat/US-037-home-apresentacao` (5 commits sobre a `main`). Contada na Sprint 06. PR aberto. Supabase Auth configurado pelo Lucas em 04/12 (Site URL e Redirect URLs com o endereço do Live Preview; confirmação de e-mail ligada, A06); falta testar o link de confirmação do cadastro e a revisão humana do PR.
  - Próximas: US-038 a US-041 (Sprint 06).
- **Banco (Supabase `btjjbtjxcbvswgezpwgc`):** migrations 001 a 021 aplicadas pelo PO (a `021_avaliacoes_so_logado` é do DEBT-015, conforme o backlog). DDL e escrita no banco são sempre do PO. Próxima migration: `022_favoritos.sql` (US-027). O EPIC-009 não tem migration.
- **Testes:** scripts Node em `supabase/testes/*.mjs` (lista e comandos em `docs/context.md`, seção 2.3) e roteiros SQL em `supabase/testes/*.sql`. Os que entram no banco real pedem a senha em `HELPME_SENHA`.
- **Repositório:** além da `main`, ficam no GitHub branches com trabalho ainda não mesclado: `feat/US-037-home-apresentacao`, `fix/DEBT-015-avaliacoes-so-logado` (1 commit só de documentação) e `refactor/DEBT-017-escala-tipografica` (Bruno).
- **Publicação no GitHub:** US-036 e US-037 ainda sem issue (o `gh` não estava instalado no PC de casa). Rodar `/publish-github-planning` quando possível.
- **Discovery e requisitos:** `docs/discovery/` e `docs/requirements/`. Design do EPIC-009 em `docs/superpowers/specs/2026-12-03-redesign-salvia-design.md`. Decisões em `docs/DECISOES.md` (D1 a D13).

### Retomada (trabalho em mais de um PC)

Ao continuar em outro computador: `git fetch --all --prune`, conferir `git status` e seguir pela lista abaixo. O que está só na máquina local (capturas temporárias, textos de PR) não vale como registro: o que importa fica neste manifesto, nas stories e nos breakdowns.

- **Próximo passo sugerido:**
  1. US-037: testar o cadastro com a confirmação ligada (o link do e-mail deve abrir `entrar.html?confirmado=1`) e conseguir a revisão humana do PR. US-011: só falta o aceite do PO (URL de retorno e teste com e-mail real feitos em 04/12).
  2. Revisão cruzada das entregas em Review da Sprint 05 (inclusive US-036) antes de 07/12.
  3. `/sprint-retrospective` da Sprint 05 (fim em 08/12).
  4. `/sprint-planning` da Sprint 06: US-037 (já pronta), US-038 a US-041, US-027, US-030 e US-031.
  5. DEBT-001 e DEBT-002, que fecham o DoD do Marco 2.

> Atualize apenas ao final de cada sprint ou mudança relevante. Evite atualizações desnecessárias.
