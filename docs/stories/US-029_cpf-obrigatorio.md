# User Story: [US-029] CPF obrigatório no cadastro

**Epic:** EPIC-008 Segurança do cadastro
**GitHub Epic Issue:** -
**GitHub US Issue:** -
**Prioridade:** Alta
**Story Points:** 3
**Sprint:** Sprint 05 (replanejamento de 01/12)
**Assignee:** Lucas dos Santos Felipe
**Status:** Review
**Behavior Change Esperado:** YES

---

## Historia

**Como** cliente ou profissional do HelpMe
**Eu quero** que toda pessoa cadastrada tenha um CPF válido e único, guardado com segurança
**Para que** cada pessoa tenha uma conta só e quem contrata e quem entra na casa saibam que do outro lado há uma pessoa identificada

### Contexto Adicional

Reverte a parte de CPF da D6 (decisão D10, 2026-12-01). Hoje a mesma pessoa cria várias contas com e-mails diferentes, e a triagem só percebe duplicidade por telefone. O CPF é exigido pelo banco no próprio cadastro (trigger do Auth). As contas que já existem (todas de teste) não são obrigadas a informar o CPF (BR37, US-030).

- **Requisitos de origem:** FR40, FR44 (parte do CPF), FR48, BR34, BR35, NFR19, NFR24 (`docs/requirements/helpme-cadastro-seguro.md`)
- **Discovery:** `docs/discovery/helpme-cadastro-seguro.md`
- **Decisão:** D10 (`docs/DECISOES.md`)
- **Dependências:** nenhuma técnica.

### Pontos de Esclarecimento

- Nenhum ponto pendente.

---

## Criterios de Aceitacao

- [x] **Critério 1:** O cadastro tem o campo **CPF** obrigatório, com máscara `000.000.000-00` enquanto digita e o texto "Usado só para confirmar sua identidade. Não aparece para ninguém no app." (FR40).
- [x] **Critério 2:** CPF vazio: "Informe seu CPF."; com dígito verificador errado, todos iguais ou incompleto: "CPF inválido: confira os 11 números." Nos dois casos, nada é enviado (FR44).
- [x] **Critério 3:** Se o servidor recusar o CPF (inválido ou já cadastrado), o erro aparece no campo CPF: "Não foi possível criar a conta com este CPF. Confira os números; se você já tem conta, entre com ela ou recupere a senha." A mensagem não diz se o CPF existe (FR44).
- [x] **Critério 4:** "Meu perfil" (cliente) e "Completar perfil" (profissional) mostram o CPF **mascarado** (`***.456.789-**`), só leitura. Conta que já existe sem CPF vê o campo para informar **uma vez**; depois de salvo, vira só leitura (FR48).
- [x] **Critério 5:** No banco, com roteiro SQL em que todas as linhas dão "ok" (BR34, BR35, NFR19):
  - cadastro pelo app sem CPF, com CPF inválido ou com CPF repetido: recusado;
  - cadastro com CPF válido grava só os dígitos em `usuarios.cpf`;
  - o CPF **não fica** nos metadados do Auth (e, portanto, nem no token);
  - ninguém lê `usuarios.cpf` pela API, nem o dono; `meu_cpf_mascarado()` devolve só o miolo;
  - conta sem CPF informa uma vez; trocar depois é recusado;
  - conta criada pelo painel (sem `tipo_usuario`) continua sendo criada;
  - `handle_new_user` não é chamável pela API; `proteger_usuario` e `eh_papel_cliente_api` com `search_path` fixo.
- [x] **Critério 6:** **Implantação coordenada (NFR24):** a migration e o front novo são publicados juntos; o PR diz isso no topo.
- [ ] **Critério 7:** Os testes existentes continuam passando sem mudar o seed: `contratacao_api.mjs`, `contratacao_telas.mjs` e os roteiros 003 a 019 (NFR23).
- [x] **Critério 8:** **Mobile (NFR04)** e **Acessibilidade (NFR05):** campo com `<label>`, dica e erro ligados por `aria-describedby`, teclado numérico no celular (`inputmode="numeric"`).
- [x] **Critério 9:** **Segurança (NFR01):** o CPF nunca aparece no console nem em mensagem de erro; nenhuma `service_role` no front.

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 1
- **Justificativa do nivel:** regra observável com fronteira no banco, conferida por roteiro SQL, como as US-018 e US-027; sem API própria nem runner de contrato.
- **US exige Spec governada?** Não
- **Justificativa da Spec:** regras em `docs/requirements/helpme-cadastro-seguro.md` (BR34, BR35) e versionadas em SQL.
- **Spec prevista:** N/A
- **US exige Contract governado?** Não
- **Justificativa do Contract:** o boundary é o Supabase (Auth + PostgREST) protegido por trigger, privilégio de coluna e RLS, documentado em `supabase/`.
- **Contract previsto:** N/A
- **Padrao de erro aplicavel:** N/A
- **BDD previsto:** N/A (roteiro SQL + testes de tela)
- **Gates opcionais aplicaveis:** N/A; roteiro SQL em `supabase/testes/` (NFR19)
- **Touch List preliminar:** supabase/migrations/020_cadastro_seguro.sql (já na `main` e aplicada em 01/12), supabase/testes/020_cadastro_seguro.sql, supabase/README.md, helpme-app/js/servicos/cpf.js (novo), helpme-app/cadastro.html, helpme-app/js/telas/auth.js, helpme-app/meu-perfil.html, helpme-app/js/telas/meu-perfil.js, helpme-app/completar-perfil.html, helpme-app/js/telas/completar-perfil.js, supabase/testes/sec001_regras.mjs, supabase/testes/sec001_telas.mjs
- **Task Issues previstas:** N/A

---

## Mockups/Wireframes

Padrão visual atual (`auth.css`): campo CPF logo depois do e-mail; no perfil, o CPF mascarado no mesmo estilo do e-mail só leitura.

---

## Notas Tecnicas

### Arquitetura

- **Componentes afetados:** ver Touch List.
- **APIs necessarias:** Supabase Auth (`signUp` com `options.data.cpf`) e RPC `meu_cpf_mascarado()`.
- **Database changes:** já aplicadas pela `020_cadastro_seguro.sql` (PR #97, aplicada pelo PO em 01/12); falta só rodar o roteiro. Conteúdo:
  - `cpf_valido(text)`;
  - `usuarios.cpf` com check e índice único parcial;
  - `revoke select (cpf)`;
  - `handle_new_user`: exige CPF quando o cadastro vem do app, grava os dígitos e apaga `cpf` dos metadados;
  - `proteger_usuario`: impede trocar o CPF depois de salvo;
  - `meu_cpf_mascarado()`;
  - `revoke execute` de `handle_new_user` para `anon` e `authenticated`;
  - `search_path` fixo;
  - autoconferência no final.
- **Referencias do modelo de dados:** `001_schema.sql` (`usuarios`, `handle_new_user`), `014_privacidade_limites.sql` (padrão de privilégio de coluna e `meu_telefone()`)
- **Erros observaveis esperados:** "Database error saving new user" do Auth → mensagem do Critério 3; `23505`/`23514`/`22023` ao informar o CPF no perfil → mensagem no campo.

### Dependencias

- [ ] PO aplica a migration no SQL Editor e publica o front no mesmo momento (NFR24).
- [x] Número da migration: `020_cadastro_seguro.sql`, já aplicada (US-027 vira `022`; a `021` ficou com o DEBT-015).
- [x] PO roda `supabase/testes/020_cadastro_seguro.sql` no SQL Editor (todas as linhas "ok", 01/12).

### Consideracoes de Performance

- `meu_cpf_mascarado()` só é chamada nas telas de perfil.

---

## Plano de Testes

### Testes Unitarios

- [ ] `node supabase/testes/sec001_regras.mjs`: CPF C01 a C11 (válidos, dígito errado, repetidos, curto/longo, máscara).

### Testes de Integracao

- [ ] Roteiro SQL da migration (desfaz tudo ao final), cobrindo o Critério 5.
- [ ] `node supabase/testes/sec001_telas.mjs`: máscara, CPF vazio e inválido bloqueados, CPF enviado só com dígitos, recusa do servidor mostrada no campo.
- [ ] Regressão: `contratacao_api.mjs` e `contratacao_telas.mjs` (com `HELPME_SENHA`).

### Testes de Contract

- [ ] N/A

### Testes Manuais

- [ ] Cadastro real com um CPF válido de teste → em "Meu perfil", CPF mascarado.
- [ ] Segundo cadastro com o mesmo CPF → recusado no campo.
- [ ] No SQL Editor: `raw_user_meta_data` da conta nova sem `cpf`.

### BDD / Cenarios de Comportamento

- [ ] N/A

---

## Tasks (Breakdown)

- [ ] **[TASK-001]** Migration do CPF e roteiro SQL
  - GitHub Task Issue: N/A
  - Estimativa: -
  - Assignee: -
- [ ] **[TASK-002]** Campo CPF no cadastro (`cpf.js`, máscara, validação, mensagens)
  - GitHub Task Issue: N/A
  - Estimativa: -
  - Assignee: -
- [ ] **[TASK-003]** CPF mascarado e informado uma vez em "Meu perfil" e "Completar perfil"
  - GitHub Task Issue: N/A
  - Estimativa: -
  - Assignee: -
- [ ] **[TASK-004]** PO aplica a migration e publica o front juntos; roda o roteiro SQL
  - GitHub Task Issue: N/A
  - Estimativa: -
  - Assignee: PO

---

## IA Insights

### Sugestoes de Implementacao

O protótipo (`feat/SEC-001-cadastro-seguro`) já tem `cpf.js`, o campo no cadastro, o CPF no "Meu perfil" e a parte de CPF da `020_cadastro_seguro.sql` e do roteiro `supabase/testes/020_cadastro_seguro.sql` (P1 a P10, P13). **Atualização 01/12:** esse protótipo foi mesclado na `main` (PR #97) e a `020` aplicada; a migration não será mais separada. Falta conferir o código da `main` contra os critérios, rodar o roteiro e levar o CPF mascarado para o "Completar perfil" do profissional.

### Riscos Identificados

- **Enumeração de CPF:** risco aceito; a mensagem genérica do Auth não separa "inválido" de "repetido".
- **Cadastro pela API sem `tipo_usuario`** escapa do CPF e vira cliente sem CPF; a US-030 leva essa conta à tela "Complete seu cadastro".
- Ver `docs/discovery/helpme-cadastro-seguro.md` (Risks).

### Alternativas Consideradas

- Checar CPF por uma função pública antes do cadastro: descartado (seria um oráculo para descobrir quais CPFs têm conta).
- CPF só do profissional: descartado pelo PO (Q2 do Discovery).

---

## Notas e Comentarios

- 2026-12-01: story gerada no Modo Backlog a partir de `docs/requirements/helpme-cadastro-seguro.md` (REQUIREMENTS_READY), aprovada pelo PO.
- 2026-12-01: `/feature-development` — banco e cadastro já na `main` (PR #97, `020` aplicada). Feito aqui: CPF em "Completar perfil" (critério 4), componente `cpf-perfil.js` e logs sem CPF/telefone (critério 9: o `details` do PostgREST vazava a linha), testes T31–T38 com banco falso. Regras 39/39, tela 38/38, leitura do banco real ok. **Falta:** roteiro `020_cadastro_seguro.sql` no SQL Editor (critério 5, PO), regressão com `HELPME_SENHA` (critério 7) e revisão por quem não escreveu.
- 2026-12-01: PO rodou `supabase/testes/020_cadastro_seguro.sql` no SQL Editor: P1 a P13 todos "ok" (relatado pelo PO). **Falta:** regressão com `HELPME_SENHA` (critério 7) e revisão por quem não escreveu.

---

## Definition of Done Checklist

- [ ] Código implementado conforme os critérios de aceitação
- [ ] Roteiro SQL com todas as linhas "ok" no banco real
- [ ] Testes de regras, de tela e de regressão passando
- [ ] Code review por quem não escreveu o código
- [ ] Critérios comuns de mobile e acessibilidade verificados
- [ ] Documentação atualizada (`supabase/README.md`)
- [ ] `Behavior change` documentado no PR
- [ ] Aprovação do Product Owner
