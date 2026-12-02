# Task Breakdown: [US-029] CPF obrigatório no cadastro

**Data:** 2026-12-01
**Participantes:** Lucas dos Santos Felipe (responsável); Bruno Alves (PO: roteiro SQL e testes de regressão com `HELPME_SENHA`)
**Estimativa total:** 3 pontos (~4 h; banco e cadastro já vieram do protótipo do PR #97)
**Nivel ScrumAIDev:** 1
**Spec governada:** N/A
**Contract governado:** N/A
**Padrao de erro:** N/A (erros no campo CPF; "Database error saving new user" do Auth traduzido em `auth.js`; 23505/23514/22023 do banco traduzidos em `cpf-perfil.js`)
**BDD associado:** N/A (roteiro SQL `supabase/testes/020_cadastro_seguro.sql` + testes de tela)
**Behavior change:** YES (CPF obrigatório no cadastro; CPF mascarado nos perfis)
**GitHub Epic Issue:** - (EPIC-008 ainda não publicado no GitHub)
**GitHub Parent US Issue:** -
**GitHub Sprint Container:** - (Sprint 05)

---

## Pre-Flight de Governanca

- **US exige Spec/Contract governado?** Não. Regras em `docs/requirements/helpme-cadastro-seguro.md` (BR34, BR35, FR40, FR44, FR48, NFR19, NFR24); boundary é o Supabase (Auth + PostgREST) com trigger, privilégio de coluna e RLS.
- **Touch List aplicada:** `helpme-app/js/servicos/cpf-perfil.js` (novo), `helpme-app/js/telas/meu-perfil.js`, `helpme-app/meu-perfil.html`, `helpme-app/js/telas/completar-perfil.js`, `helpme-app/completar-perfil.html`, `supabase/testes/sec001_telas.mjs`, `supabase/README.md`. Já na `main` pelo PR #97: `cpf.js`, campo CPF em `cadastro.html`/`auth.js`, `020_cadastro_seguro.sql` e o roteiro SQL.
- **Banco real:** a `020_cadastro_seguro` foi aplicada pelo PO em 01/12 (lista de migrations do Supabase). A divisão em três migrations planejada no Modo Backlog foi abandonada.

## Checagem de Principios

- **É a abordagem mais simples?** Sim. Um componente (`montarCpfDoPerfil`) usado pelas duas telas de perfil, em vez de duas cópias da mesma lógica. No profissional, o CPF vai numa atualização separada de `usuarios`, **antes** do perfil, para uma recusa não deixar o perfil salvo pela metade.
- **Dependência externa nova?** Não.
- **Escopo respeita a Touch List?** Sim.

### Conferência do código da `main` contra os critérios (01/12)

| Critério | Situação na `main` | Ação |
|---|---|---|
| 1 — Campo CPF com máscara e texto de finalidade | Atende (`cadastro.html`, `auth.js`; T03) | — |
| 2 — Vazio / inválido bloqueados na tela | Atende (T07, T08; C01–C11) | — |
| 3 — Recusa do servidor no campo, sem dizer o motivo | Atende (T11, T12) | — |
| 4 — CPF mascarado / informar uma vez | "Meu perfil" atende; **"Completar perfil" do profissional não tinha** | TASK-001 |
| 5 — Regras no banco | Migration aplicada; roteiro rodado pelo PO em 01/12 (P1–P13 "ok") | TASK-004 |
| 6 — Implantação coordenada | A `020` e o front entraram juntos na `main` (PR #97) | Registrar no PR |
| 7 — Regressão sem mudar o seed | **Não rodado** (precisa de `HELPME_SENHA`) | PO |
| 8 — Acessibilidade e mobile | Atende (`<label>`, `aria-describedby`, `inputmode="numeric"`) | — |
| 9 — CPF fora do console | **Falha:** "Meu perfil" registrava o erro do banco inteiro; o `details` do PostgREST traz a linha recusada (`Key (cpf)=(...)`, `Failing row contains (..., telefone, cpf)`) | TASK-002 |

---

## Tasks Tecnicas

#### [TASK-001] CPF em "Completar perfil" (profissional)
- **Estimativa:** 1,5 h
- **Status:** Done
- **Critério de conclusão:** mascarado e só leitura para quem tem CPF; campo para informar uma vez para conta antiga; CPF gravado em `usuarios` antes do perfil; recusa do banco no campo e nada mais gravado (critério 4).

#### [TASK-002] Componente compartilhado e logs sem dados pessoais
- **Estimativa:** 1 h
- **Status:** Done
- **Critério de conclusão:** `js/servicos/cpf-perfil.js` com `montarCpfDoPerfil()` e `resumoDoErro()` (só `code`, `message`, `status`). "Meu perfil" e "Completar perfil" usam o componente, e todos os `console.error` de erro do banco nas duas telas passam por `resumoDoErro()` (critério 9).

#### [TASK-003] Testes de tela com banco falso
- **Estimativa:** 1,5 h
- **Status:** Done
- **Critério de conclusão:** T31–T38 em `sec001_telas.mjs`. Um cliente Supabase falso é injetado antes dos scripts (`Page.addScriptToEvaluateOnNewDocument`). Cobrem: campo × mascarado, CPF inválido, CPF gravado e mascarado, 23505 e 23514 com `details` reais, ordem CPF → perfil, e console sem CPF nem telefone. **Prova do T34:** com o `meu-perfil.js` da `main`, o T34 falha (o console recebe o CPF); com o novo, passa.

#### [TASK-004] Banco real: leitura e roteiro
- **Estimativa:** 0,5 h
- **Status:** Done (leitura pelo agente; roteiro pelo PO em 01/12, P1–P13 "ok")
- **Critério de conclusão:** leitura sem escrita (feita) e `supabase/testes/020_cadastro_seguro.sql` com todas as linhas "ok" no SQL Editor (PO).

#### [TASK-005] Regressão (PO ou quem tiver `HELPME_SENHA`)
- **Estimativa:** 0,5 h
- **Status:** **Pendente**
- **Critério de conclusão:** `contratacao_api.mjs` e `contratacao_telas.mjs` passando no banco real, resultado no PR (action item da Sprint 04).

---

## Roteiro de Testes

| ID | Cenário | Esperado | Gate |
|---|---|---|---|
| C01–C11 | CPF puro (`sec001_regras.mjs`) | Todos passam | Passou |
| T03, T07, T08, T11, T12 | Cadastro: máscara, vazio, inválido, envio só com dígitos, recusa do servidor no campo | Confere | Passou |
| T31–T35 | "Meu perfil" com banco falso | Confere | Passou |
| T36–T38 | "Completar perfil" com banco falso | Confere | Passou |
| Leitura | Banco real, sem escrita | Ver abaixo | Passou |
| P1–P13 | `020_cadastro_seguro.sql` no SQL Editor | Todas "ok" | Passou (PO, 01/12) |
| Regressão | `contratacao_api.mjs`, `contratacao_telas.mjs` | Passam | **Pendente** |

**Resultados (2026-12-01, `feat/US-029-cpf-obrigatorio`):**
- Regras **39/39**; tela **38/38** (Chrome sem janela; Auth e banco falsos, **nenhuma conta criada**).
- **Leitura no banco real (só `select`):**
  - `cpf` não é legível por `anon` nem por `authenticated`;
  - `handle_new_user` não é chamável por `anon` nem por `authenticated`;
  - `meu_cpf_mascarado` só por `authenticated`;
  - `search_path = ''` nas 5 funções do cadastro;
  - `cpf_valido` certo para os 3 casos de teste;
  - índice `usuarios_cpf_unico` existe;
  - **0** contas com CPF nos metadados do Auth;
  - 0 de 22 contas com CPF (todas anteriores à `020`).
- **Linter de segurança do Supabase:**
  - `handle_new_user` saiu da lista de "chamável pela API";
  - "search_path mutável" caiu de 4 para 2 funções (`validar_profissional` e `validar_mensagem`, fora deste escopo).
