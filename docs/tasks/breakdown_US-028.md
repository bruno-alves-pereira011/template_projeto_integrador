# Task Breakdown: [US-028] Senha forte no cadastro e na redefinição de senha

**Data:** 2026-12-01
**Participantes:** Lucas dos Santos Felipe (responsável); Bruno Alves (PO, passo do Supabase Auth)
**Estimativa total:** 2 pontos (~3 h, a maior parte já feita pelo protótipo do PR #97)
**Nivel ScrumAIDev:** 1
**Spec governada:** N/A
**Contract governado:** N/A
**Padrao de erro:** N/A (erros na tela junto ao campo; `weak_password` do Supabase Auth traduzido em `auth.js`)
**BDD associado:** N/A (testes de regras + testes de tela no navegador)
**Behavior change:** YES (senha mínima passa de 6 para 8, com tipos de caractere; confirmação de senha no cadastro)
**GitHub Epic Issue:** - (EPIC-008 ainda não publicado no GitHub)
**GitHub Parent US Issue:** -
**GitHub Sprint Container:** - (Sprint 05)

---

## Pre-Flight de Governanca

- **US exige Spec/Contract governado?** Não. Regra em `docs/requirements/helpme-cadastro-seguro.md` (BR40, FR42–FR44, NFR20, NFR22); sem boundary novo (Supabase Auth já usado).
- **Touch List aplicada:** `helpme-app/js/servicos/senha.js`, `helpme-app/cadastro.html`, `helpme-app/js/telas/auth.js`, `helpme-app/redefinir-senha.html`, `helpme-app/js/telas/redefinir-senha.js`, `helpme-app/assets/css/auth.css`, `supabase/testes/sec001_regras.mjs`, `supabase/testes/sec001_telas.mjs`.
- **Base de código:** o protótipo do EPIC-008 já está na `main` (PR #97, mesclado em 01/12), antes desta story existir. Esta story **confere** o que está lá contra os critérios, completa o que falta e registra a validação. A `main` também recebeu o DEBT-007 (`method="post"` nos formulários de senha e supabase-js 2.120.0 com SRI), compatível com esta story.
- **Supabase Auth (lido em 01/12):** sem política de senha; uma conta de sondagem foi criada pela API com `abcdefgh`.

## Checagem de Principios

- **É a abordagem mais simples?** Sim: uma função pura (`avaliarSenha`) e uma função de pintura da lista (`pintarRegrasSenha`), usadas pelas duas telas. Sem medidor por pontuação (exigiria dependência nova).
- **Dependência externa nova?** Não.
- **Escopo respeita a Touch List?** Sim.

### Conferência do código da `main` contra os critérios (01/12)

| Critério | Situação na `main` | Ação |
|---|---|---|
| 1 — BR40 com erro junto ao campo | Atende (`senha.js` + `auth.js`; testes S01–S17, T07, T10) | — |
| 2 — Lista ao vivo, anunciada, com símbolos | Atende (`aria-live`, ○ ✓ ✕ em `auth.css`; T04–T06) | — |
| 3 — Confirmação no cadastro | Atende (T09) | — |
| 4 — Mesma regra na redefinição | Código atende; **teste cobre só o carregamento** (T20) | TASK-002 |
| 5 — Mensagem de `weak_password` do servidor | Código atende; **sem teste** | TASK-002 |
| 6 — Supabase Auth exige 8 + tipos | Feito pelo PO em 01/12 e conferido pela API | TASK-003 |
| 7 — 360px e "Mostrar" com 44px | CSS atende; **sem teste** | TASK-002 |
| 8 — `<label>`, `aria-describedby`, foco | Atende | — |
| 9 — Senha sem `trim` e fora do console | Atende (conferido por busca no código) | — |
| Detalhe | Confirmação da redefinição sem `maxlength="72"` (a do cadastro tem) | TASK-001 |

---

## Tasks Tecnicas

#### [TASK-001] Ajuste de consistência na redefinição
- **Estimativa:** 0,1 h
- **Critério de conclusão:** `#confirmar-senha` de `redefinir-senha.html` com `maxlength="72"`, igual ao cadastro.

#### [TASK-002] Testes dos critérios 4, 5 e 7
- **Estimativa:** 1,5 h
- **Critério de conclusão:** novos casos em `supabase/testes/sec001_telas.mjs`, sem criar conta (Auth falso na página):
  - redefinição: senha fraca bloqueada com a lista marcando, confirmação diferente bloqueada, senha forte chama `updateUser` com a senha sem alteração;
  - `weak_password` do servidor aparece no campo de senha do cadastro e da redefinição com o texto do critério 5;
  - em 360px de largura, cadastro e redefinição sem rolagem horizontal e botões "Mostrar" com pelo menos 44×44 px.

#### [TASK-003] Política de senha no Supabase Auth (PO)
- **Estimativa:** 0,2 h
- **Assignee:** Bruno Alves (PO)
- **Critério de conclusão:** Authentication → Sign In / Providers → Email: mínimo **8**; "Lowercase, uppercase letters, digits and symbols". Conferência: uma chamada de cadastro pela API com `abcdefgh` é recusada (`weak_password`). A conta de sondagem `sec001-sonda@helpme.test`, criada antes, pode ser apagada pelo PO.

#### [TASK-004] Registro e PR
- **Estimativa:** 0,5 h
- **Critério de conclusão:** resultados dos testes neste breakdown; story em Review; PR aberto pelo responsável, com "Behavior change: YES" e o passo do PO no topo.

---

## Roteiro de Testes

| ID | Cenário | Esperado | Gate |
|---|---|---|---|
| S01–S17 | Regras puras da senha (`sec001_regras.mjs`) | Todos passam | Passou |
| T04–T07, T09, T10 | Cadastro: lista ao vivo, nome na senha, vazio, confirmação diferente, senha fraca | Erro no campo; nada enviado | Passou |
| T20, T22 | Redefinir senha e login carregam sem erro de JS | Sem exceção | Passou |
| T23–T30 | Novos (TASK-002): redefinição, `weak_password`, 360px e 44px | Todos passam | Passou |
| API | Depois da TASK-003: cadastro com `abcdefgh` | `weak_password` | Passou |

**Resultados (2026-12-01, `feat/US-028-senha-forte`):** regras **39/39** (`node supabase/testes/sec001_regras.mjs`); tela **30/30** (`node supabase/testes/sec001_telas.mjs`, Chrome sem janela, Auth falso: nenhuma conta criada), incluindo T23–T30 novos. TASK-001 e TASK-002 feitas. **TASK-003 (01/12):** PO configurou o Supabase Auth. Conferência pela API, com cadastro sem CPF para não criar conta: `abcdefgh` → 422 `weak_password` (tipos); `Abc12!` → 422 (mínimo 8); `Abcdefg1` → 422 (símbolo); `Casa#Verde42` → passa da política e é recusada pelo trigger da `020` por falta de CPF. Leitura no banco: 0 contas criadas. **Pendente:** revisão por quem não escreveu o código.
