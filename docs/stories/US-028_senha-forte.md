# User Story: [US-028] Senha forte no cadastro e na redefinição de senha

**Epic:** EPIC-008 Segurança do cadastro
**GitHub Epic Issue:** -
**GitHub US Issue:** -
**Prioridade:** Alta
**Story Points:** 2
**Sprint:** Sprint 05 (replanejamento de 01/12)
**Assignee:** Lucas dos Santos Felipe
**Status:** Review
**Behavior Change Esperado:** YES

---

## Historia

**Como** pessoa que cria uma conta ou troca a senha
**Eu quero** ser orientada a criar uma senha forte, vendo o que falta enquanto digito
**Para que** minha conta (contratações, chat e contatos) não seja invadida com facilidade

### Contexto Adicional

Hoje o front exige só 6 caracteres e o servidor aceita qualquer senha: em 2026-12-01 uma conta de sondagem foi criada pela API com `abcdefgh`. A regra nova vale para senhas novas (cadastro e redefinição); contas existentes não precisam trocar a senha.

- **Requisitos de origem:** FR42, FR43, FR44 (parte da senha), BR40, NFR20, NFR22 (`docs/requirements/helpme-cadastro-seguro.md`)
- **Discovery:** `docs/discovery/helpme-cadastro-seguro.md`
- **Decisão:** D10 (`docs/DECISOES.md`)
- **Dependências:** nenhuma técnica. Toca `redefinir-senha.html` da US-011 (em Review).

### Pontos de Esclarecimento

- Nenhum ponto pendente.

---

## Criterios de Aceitacao

- [x] **Critério 1:** No cadastro, a senha só é aceita se cumprir a BR40 (**alterada em 03/12 pela D12 / DEBT-017:** 8 a 16 caracteres, sem espaço, só letras sem acento, números e `! @ # $ % & * _ - + = ? .`):
  - 8 a 72 caracteres;
  - pelo menos uma maiúscula, uma minúscula, um número e um símbolo;
  - sem espaço no começo ou no fim;
  - não ser uma senha comum (ex.: `Senha@123`);
  - não conter o nome nem o e-mail (pedaços de 4 letras ou mais);
  - não ter o mesmo caractere 4 vezes seguidas.

  O erro aparece junto ao campo e diz o que falta (FR42, FR44).
- [x] **Critério 2:** Uma lista com as 5 regras básicas fica abaixo do campo e marca cada uma enquanto a pessoa digita. As regras extras (senha comum, nome na senha, repetição, tamanho máximo) aparecem só quando falham. O estado é anunciado ao leitor de tela (`aria-live`) e aparece também por símbolo (○ ✓ ✕), não só por cor (FR42, NFR22).
- [x] **Critério 3:** O cadastro tem o campo "Confirme a senha". Senhas diferentes: "As senhas não conferem. Digite a mesma senha nos dois campos." e nada é enviado (FR42).
- [x] **Critério 4:** A redefinição de senha (`redefinir-senha.html`) usa a mesma regra e a mesma lista, comparando com o e-mail da conta em recuperação (FR43).
- [x] **Critério 5:** Senha recusada pelo servidor (`weak_password`) mostra: "Senha fraca: use pelo menos 8 caracteres, com letra maiúscula, minúscula, número e símbolo." (FR44).
- [x] **Critério 6 (passo do PO):** No painel do Supabase (Authentication → Sign In / Providers → Email), mínimo **8** e exigência de **minúsculas, maiúsculas, números e símbolos**. Depois disso, cadastro pela API com `abcdefgh` é recusado (NFR20).
- [x] **Critério 7:** **Mobile (NFR04):** a lista de regras cabe em 360px sem rolagem horizontal; botões "Mostrar" com 44px.
- [x] **Critério 8:** **Acessibilidade (NFR05):** campos com `<label>`, erros ligados por `aria-describedby`, foco visível.
- [x] **Critério 9:** **Segurança (NFR01):** a senha não leva `trim` antes de ser enviada e nunca aparece no console.

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 1
- **Justificativa do nivel:** comportamento observável na tela; a regra do servidor é configuração do Supabase Auth, sem API própria.
- **US exige Spec governada?** Não
- **Justificativa da Spec:** regra em `docs/requirements/helpme-cadastro-seguro.md` (BR40) e em `js/servicos/senha.js`.
- **Spec prevista:** N/A
- **US exige Contract governado?** Não
- **Justificativa do Contract:** sem boundary novo; o Supabase Auth já existe.
- **Contract previsto:** N/A
- **Padrao de erro aplicavel:** N/A
- **BDD previsto:** N/A (testes de regras e de tela)
- **Gates opcionais aplicaveis:** N/A
- **Touch List preliminar:** helpme-app/js/servicos/senha.js (novo), helpme-app/cadastro.html, helpme-app/js/telas/auth.js, helpme-app/redefinir-senha.html, helpme-app/js/telas/redefinir-senha.js, helpme-app/assets/css/auth.css, supabase/testes/sec001_regras.mjs, supabase/testes/sec001_telas.mjs
- **Task Issues previstas:** N/A

---

## Mockups/Wireframes

Padrão visual atual (`auth.css`): lista de regras em duas colunas a partir de 420px, uma coluna no celular, logo abaixo do campo de senha.

---

## Notas Tecnicas

### Arquitetura

- **Componentes afetados:** ver Touch List.
- **APIs necessarias:** Supabase Auth (`signUp`, `updateUser`), já usado.
- **Database changes:** nenhuma.
- **Referencias do modelo de dados:** N/A
- **Erros observaveis esperados:** `weak_password` do Supabase Auth traduzido (Critério 5).

### Dependencias

- [ ] Configuração do Supabase Auth pelo PO (Critério 6).

### Consideracoes de Performance

- A avaliação da senha é local e roda a cada tecla, sem rede.

---

## Plano de Testes

### Testes Unitarios

- [ ] `node supabase/testes/sec001_regras.mjs`: regras S01 a S17 (tamanho, cada tipo de caractere, senha comum, nome e e-mail, acentos, 72 bytes, espaços, repetição).

### Testes de Integracao

- [ ] `node supabase/testes/sec001_telas.mjs` (Chrome/Edge sem janela, `signUp` falso, não cria conta): lista de regras, senha fraca bloqueada, confirmação diferente bloqueada, redefinir senha e login carregando sem erro.
- [ ] Depois do Critério 6: cadastro pela API com `abcdefgh` recusado (uma chamada; anotar a conta de teste criada antes da configuração, se houver).

### Testes de Contract

- [ ] N/A

### Testes Manuais

- [ ] Cadastro com senha fraca, depois forte, vendo a lista mudar; com leitor de tela, ouvir o anúncio.
- [ ] Redefinir senha com link real (junto com o teste pendente da US-011).
- [ ] 360px e navegação por Tab.

### BDD / Cenarios de Comportamento

- [ ] N/A

---

## Tasks (Breakdown)

- [ ] **[TASK-001]** Regra de senha (`senha.js`) e lista de regras no cadastro, com confirmação
  - GitHub Task Issue: N/A
  - Estimativa: -
  - Assignee: -
- [ ] **[TASK-002]** Mesma regra na redefinição de senha
  - GitHub Task Issue: N/A
  - Estimativa: -
  - Assignee: -
- [ ] **[TASK-003]** Configurar a política de senha no Supabase Auth (PO) e conferir pela API
  - GitHub Task Issue: N/A
  - Estimativa: -
  - Assignee: PO

---

## IA Insights

### Sugestoes de Implementacao

O protótipo da branch `feat/SEC-001-cadastro-seguro` já tem `senha.js`, a lista nas duas telas e os testes. Falta só revisar contra estes critérios e o passo do PO.

### Riscos Identificados

- Símbolos fora do teclado padrão (ex.: `€`) passam na tela, mas podem ser recusados pelo Supabase Auth: a mensagem do Critério 5 cobre.
- Sem o Critério 6, a regra vale só na tela (quem chama a API direto escapa).

### Alternativas Consideradas

Medidor de força por pontuação (estilo zxcvbn): descartado, porque exigiria dependência nova (NFR03) e é menos claro do que uma lista de regras.

---

## Notas e Comentarios

- 2026-12-01: story gerada no Modo Backlog a partir de `docs/requirements/helpme-cadastro-seguro.md` (REQUIREMENTS_READY), aprovada pelo PO.
- 2026-12-01: `/feature-development` — o código já estava na `main` (PR #97); conferido contra os critérios (`docs/tasks/breakdown_US-028.md`), testes T23–T30 adicionados e `maxlength` na confirmação da redefinição. Regras 39/39 e tela 30/30. **Falta:** critério 6 (PO configura o Supabase Auth) e revisão por quem não escreveu.
- 2026-12-03: **DEBT-017 / D12** muda a BR40 para senhas novas: 8 a 16 caracteres, sem espaço e lista fechada de caracteres. A mensagem do critério 5 passa a "Senha fraca: use de 8 a 16 caracteres, com letra maiúscula, minúscula, número e símbolo." O login não muda.
- 2026-12-01: PO configurou o Supabase Auth (mínimo 8; minúsculas, maiúsculas, números e símbolos). Conferido pela API sem criar conta (cadastro sem CPF): `abcdefgh`, `Abc12!` e `Abcdefg1` → 422 `weak_password`; `Casa#Verde42` passa da senha e para no trigger da 020 (sem CPF). 0 contas criadas. **Falta só:** revisão por quem não escreveu.

---

## Definition of Done Checklist

- [ ] Código implementado conforme os critérios de aceitação
- [ ] Testes de regras e de tela passando
- [ ] Supabase Auth configurado pelo PO e conferido pela API
- [ ] Code review por quem não escreveu o código
- [ ] Critérios comuns de mobile e acessibilidade verificados
- [ ] `Behavior change` documentado no PR
- [ ] Aprovação do Product Owner
