# Sprint Planning - Sprint 05

**Data:** 2026-11-27
**Participantes:** Bruno Alves (PO), Lucas dos Santos Felipe, Davi Souza, Luiz Felipe Moro, Welcson, Gabriel (a confirmar)
**Sprint Duration:** 1 semana (2026-12-01 a 2026-12-08) — Marco 3
**Sprint Goal:** O cliente aprova o preço do serviço dentro do app antes de concluir, e só quem teve o serviço concluído avalia o profissional.
**GitHub Project:** -
**GitHub Sprint Iteration:** -
**GitHub Sprint Milestone:** Milestone [Sprint: 05](https://github.com/bruno-alves-pereira011/template_projeto_integrador/milestone/1)

**Status do planejamento:** APROVADO pelo PO em 2026-11-27 (escopo e datas). **Pendente:** nomear as duplas 1 (orçamento) e 2 (avaliação) antes de 01/12.
**Replanejamento:** 2026-12-01, aprovado pelo PO: entram US-028 e US-029 (EPIC-008, 5 pts). Ver a seção "Replanejamento de 01/12".

---

## Sprint Capacity

- **Velocity anterior:** Sprint 04 — 27 pts implementados (16 planejados), em Done só depois da banca de 26/11. Sprint 03 — 15 implementados, 0 em Done dentro da sprint (`docs/retrospectives/sprint_03_retro.md`).
- **Capacidade estimada:** 16 pontos (mesma das Sprints 02 a 04). Meta da retrospectiva da Sprint 03: **≥ 70% dos pontos em Done até o último dia**.
- **Pontos planejados:** 15 (US-022 5 + US-023 3 + US-025 3 + US-026 3 + DEBT-012 1); 17 com a US-024 (+2), que entrou em 01/12
- **Dias úteis disponíveis:** 6 (01, 02, 03, 04, 07 e 08/12)
- **Impedimentos conhecidos:** DDL e escrita no banco só pelo PO (SQL Editor); senha das contas de teste fora do repositório (testes logados dependem dela).

---

## Sprint Goal

> O cliente aprova o preço do serviço dentro do app antes de concluir, e só quem teve o serviço concluído avalia o profissional.

---

## Antes da sprint (até 30/11, não contam pontos)

| Item | Responsável | Prazo |
|------|-------------|-------|
| Fechar a Sprint 04: DEBT-001 (README) e DEBT-002 (revisão final), US-011 (Redirect URL + teste com e-mail real) | Luiz (DEBT-001), Lucas (DEBT-002), Bruno (US-011) | 30/11 |
| Retrospectiva da Sprint 04 | Bruno Alves (PO) | 30/11 |
| Mesclar na `main` a retrospectiva da Sprint 03, o DEBT-013 e este planejamento (action item: documento de sprint na `main` em até 1 dia útil) | Bruno Alves (PO) | 30/11 |

---

## User Stories Selecionadas

Ordem: US-022 → US-023 (cadeia do orçamento, 8 pts) e, em paralelo, US-025 → US-026 (avaliação, 6 pts). DEBT-012 entra junto com a US-023 (as duas mexem nas regras da contratação).

### [US-022] Enviar e responder orçamento da contratação

- **Prioridade:** Alta
- **GitHub Epic Issue:** #43 (EPIC-005)
- **GitHub US Issue:** #72
- **Story Points:** 5
- **Assignee:** A DEFINIR (dupla 1)
- **Nivel ScrumAIDev:** 1
- **Exige Spec governada?** Não · **Exige Contract governado?** Não
- **BDD:** N/A (roteiro SQL + testes de tela)
- **Behavior change esperado:** YES
- **Dependência:** nenhuma
- **Critérios de Aceitação:** ver `docs/stories/US-022_enviar-e-responder-orcamento.md`. Resumo:
  - [ ] Profissional envia valor (R$ 1,00 a R$ 100.000,00, centavos inteiros) e observação na contratação `aceita`
  - [ ] Cliente aprova ou recusa uma vez só; depois da recusa, o profissional envia outro
  - [ ] Histórico visível às duas partes; um aguardando e um aprovado no máximo (BR24)
  - [ ] Migration `015` com RLS e roteiro SQL; critérios comuns (360px, 44px, acessibilidade, NFR01)

### [US-023] Concluir só com valor aprovado e cancelar antes de aprovar

- **Prioridade:** Alta
- **GitHub Epic Issue:** #43 (EPIC-005)
- **GitHub US Issue:** #73
- **Story Points:** 3
- **Assignee:** A DEFINIR (dupla 1)
- **Nivel ScrumAIDev:** 1
- **Exige Spec governada?** Não · **Exige Contract governado?** Não
- **BDD:** N/A
- **Behavior change esperado:** YES
- **Dependência:** US-022
- **Critérios de Aceitação:** ver `docs/stories/US-023_concluir-com-valor-aprovado-e-cancelar.md`. Resumo:
  - [ ] `aceita → concluida` só com orçamento aprovado (banco e tela)
  - [ ] Cliente cancela a `aceita` enquanto não aprovou o valor; profissional não cancela
  - [ ] Testes `.mjs` da contratação atualizados e passando (NFR14)

### [US-024] Situação do orçamento em Minhas contratações (entrou em 01/12)

- **Prioridade:** Média
- **GitHub Epic Issue:** #43 (EPIC-005)
- **GitHub US Issue:** #74
- **Story Points:** 2
- **Assignee:** A DEFINIR (dupla 1)
- **Nivel ScrumAIDev:** 1
- **Exige Spec governada?** Não · **Exige Contract governado?** Não
- **BDD:** N/A (testes de tela)
- **Behavior change esperado:** YES
- **Dependência:** US-022
- **Critérios de Aceitação:** ver `docs/stories/US-024_situacao-do-orcamento-na-lista.md`. Resumo:
  - [ ] Cada contratação `aceita` mostra a situação do orçamento para o cliente e para o profissional
  - [ ] Uma consulta só para os orçamentos de todas as aceitas
  - [ ] Critérios comuns (360px, 44px, acessibilidade, NFR01)

### [US-025] Avaliar o profissional depois do serviço

- **Prioridade:** Alta
- **GitHub Epic Issue:** #43 (EPIC-005)
- **GitHub US Issue:** #75
- **Story Points:** 3
- **Assignee:** A DEFINIR (dupla 2)
- **Nivel ScrumAIDev:** 1
- **Exige Spec governada?** Não · **Exige Contract governado?** Não
- **BDD:** N/A
- **Behavior change esperado:** YES
- **Dependência:** nenhuma
- **Critérios de Aceitação:** ver `docs/stories/US-025_avaliar-profissional.md`. Resumo:
  - [ ] Cliente com contratação `concluida` avalia (1–5 + comentário) e edita; não apaga
  - [ ] Banco recusa avaliação sem contratação concluída (fecha o item 5 da banca)
  - [ ] Avaliação do seed sem contratação apagada na migration

### [US-026] Avaliações no perfil público do profissional

- **Prioridade:** Média
- **GitHub Epic Issue:** #43 (EPIC-005)
- **GitHub US Issue:** #76
- **Story Points:** 3
- **Assignee:** A DEFINIR (dupla 2)
- **Nivel ScrumAIDev:** 1
- **Exige Spec governada?** Não · **Exige Contract governado?** Não
- **BDD:** N/A
- **Behavior change esperado:** YES
- **Dependência:** faz sentido depois da US-025
- **Critérios de Aceitação:** ver `docs/stories/US-026_avaliacoes-no-perfil-publico.md`. Resumo:
  - [ ] `profissional.html` lista até 20 avaliações com nota, comentário, primeiro nome e data
  - [ ] Primeiro nome por função `security definer`; nenhum outro dado do cliente exposto (NFR15)

### [DEBT-012] Banco recusa descrição e endereço vazios na contratação

- **GitHub Issue:** #78

- **Story Points:** 1
- **Assignee:** A DEFINIR (dupla 1, junto da US-023)
- **Critério:** `check (char_length(btrim(...)) > 0)` em `contratacoes.descricao` e `endereco`, validado contra os dados reais antes; `contratacao_api.mjs` US7-09 passa.

---

## Replanejamento de 01/12 (EPIC-008 — Segurança do cadastro)

**Motivo:** as entregas originais da sprint (US-022, US-023, US-025, US-026, DEBT-012) já estão em Review desde 27/11. A retrospectiva da Sprint 04 (rascunho) propôs replanejar a sprint em 01/12. O PO escolheu incluir o primeiro vertical slice do EPIC-008, decidido no `/scope-idea` de 01/12 (HEAVY PROCESS; G0 e G1 aprovados; decisão D10).

**Sprint Goal (complemento):** toda conta nova do HelpMe nasce com senha forte e CPF válido, único e protegido.

**Prioridade dentro da sprint:**
1. Revisão cruzada das entregas em Review (US-022, US-023, US-025, US-026, DEBT-012) por quem não escreveu. Sem pontos novos.
2. US-028 e US-029.
3. Pendências da Sprint 04 (DEBT-001, DEBT-002, US-011).

**Pontos:** 15 (originais, em Review) + 5 (novos) = 20 planejados. A capacidade é 16, mas os 15 originais já foram implementados e só falta revisar.

### [US-028] Senha forte no cadastro e na redefinição de senha

- **Prioridade:** Alta
- **GitHub Epic Issue:** - (EPIC-008)
- **GitHub US Issue:** -
- **Story Points:** 2
- **Assignee:** Lucas dos Santos Felipe
- **Nivel ScrumAIDev:** 1
- **Exige Spec governada?** Não · **Exige Contract governado?** Não
- **BDD:** N/A (testes de regras e de tela)
- **Behavior change esperado:** YES
- **Dependência:** nenhuma técnica; **passo do PO:** configurar a política de senha no Supabase Auth (Critério 6)
- **Critérios de Aceitação:** ver `docs/stories/US-028_senha-forte.md`. Resumo:
  - [ ] Senha de 8 a 72 caracteres, com maiúscula, minúscula, número e símbolo; recusa senha comum, nome ou e-mail dentro da senha e o mesmo caractere 4 vezes seguidas (BR40)
  - [ ] Lista de regras ao vivo e campo de confirmação no cadastro; mesma regra na redefinição
  - [ ] Supabase Auth recusa `abcdefgh` pela API depois da configuração do PO

### [US-029] CPF obrigatório no cadastro

- **Prioridade:** Alta
- **GitHub Epic Issue:** - (EPIC-008)
- **GitHub US Issue:** -
- **Story Points:** 3
- **Assignee:** Lucas dos Santos Felipe
- **Nivel ScrumAIDev:** 1
- **Exige Spec governada?** Não · **Exige Contract governado?** Não
- **BDD:** N/A (roteiro SQL + testes de tela)
- **Behavior change esperado:** YES
- **Dependência:** nenhuma técnica; **PO aplica a migration e publica o front no mesmo momento** (NFR24)
- **Critérios de Aceitação:** ver `docs/stories/US-029_cpf-obrigatorio.md`. Resumo:
  - [ ] CPF obrigatório no cadastro, validado na tela e no banco; CPF repetido é recusado
  - [ ] Ninguém lê o CPF pela API; ele não fica nos metadados do Auth nem no token; o dono vê só mascarado
  - [ ] Conta antiga informa o CPF uma vez; depois não troca
  - [ ] Testes existentes passam sem mudar o seed (NFR23)

**Migration (atualizado em 01/12, depois do replanejamento):** o protótipo foi mesclado na `main` pelo PR #97 e o PO aplicou a **`020_cadastro_seguro.sql`** no banco real em 01/12 (conferido por leitura). Ela já contém tudo de banco da US-029 (CPF, trigger do cadastro, privilégio de coluna, `meu_cpf_mascarado()`, correções do linter) e parte da US-030 e da US-031 (bucket `avatars`, `usuarios.foto_path`, `foto_path` na view). A divisão em três migrations foi abandonada. Falta rodar o roteiro `supabase/testes/020_cadastro_seguro.sql` no SQL Editor (PO). A US-027 passa para **`021_favoritos.sql`** (em 03/12 renumerada para **`022_favoritos.sql`**: a `021` ficou com o DEBT-015); US-030 e US-031 terão migrations novas só com o que faltar.

**Base de código:** branch `feat/SEC-001-cadastro-seguro`, cujo protótipo já cobre boa parte das duas stories (61 testes passando). O PR é aberto pelo responsável e revisado por outra pessoa antes de Done (action items da Sprint 03 e da Sprint 04).

---

## Fora desta sprint

| Item | Pts | Destino sugerido |
|------|-----|------------------|
| Pagamento simulado e favoritos (EPIC-005) | - | Refinar antes da Sprint 06 |
| Itens 6 a 19 da banca (DEBT-010) e DEBT-007 | - | Sprint 06 ou dívida técnica dedicada |
| US-030 — Foto de perfil obrigatória e "Complete seu cadastro" (EPIC-008) | 5 | Sprint 06 (depende da US-029) |
| US-031 — Foto de perfil nas telas (EPIC-008) | 5 | Sprint 06 ou 07 (depende da US-030) |
| US-027 — Favoritos | 3 | Sprint 06 (migration renumerada para `022_favoritos.sql`: a `020` foi a do cadastro seguro e a `021` a do DEBT-015) |
| US-037 — Home de apresentação e login em `entrar.html` (EPIC-009) | 5 | Sprint 06: já implementada e em Review (adiantada em 03/12, não conta pontos aqui) |
| US-038 a US-041 — Redesenho das telas (EPIC-009) | 16 | Sprint 06 |

---

## Rastreabilidade da Sprint

- **Backlog fonte:** `docs/product_backlog.md`
- **Discovery / Requirements:** `docs/discovery/helpme-marco3-orcamento-avaliacao.md`, `docs/requirements/helpme-marco3-orcamento-avaliacao.md` (G0 e G1 em 2026-11-27); replanejamento: `docs/discovery/helpme-cadastro-seguro.md`, `docs/requirements/helpme-cadastro-seguro.md` (G0 e G1 em 2026-12-01)
- **TODO técnico:** N/A
- **Specs / Contracts:** nenhum
- **BDD a criar/atualizar:** N/A (roteiros SQL)
- **Gates opcionais da sprint:** N/A; testes `supabase/testes/*.sql` e `*.mjs` (Node, senha em `HELPME_SENHA`)
- **Task Issues a criar/atualizar:** `docs/tasks/breakdown_US-022.md`, `breakdown_US-023.md`, `breakdown_US-025.md`, `breakdown_US-026.md` (via `/feature-development`)
- **Migrations novas:** a partir da `015`; número final na ordem de aplicação no Supabase real (regra da Sprint 03)

## Definition of Done

- [ ] Critérios de aceitação atendidos e roteiro SQL com todas as linhas "ok" no banco real
- [ ] **Revisão independente no penúltimo dia útil (07/12)** — banca ou code review cruzado (action item da retrospectiva da Sprint 03)
- [ ] **PR aberto por quem foi nomeado para a story** (action item da retrospectiva da Sprint 03)
- [ ] Nível ScrumAIDev, Spec e Contract registrados na story
- [ ] Testes unitários — **dispensado** (sem runner); substituído por roteiro SQL e testes de tela
- [ ] Critérios comuns de mobile (360px) e acessibilidade verificados
- [ ] `supabase/README.md` atualizado quando o banco mudar
- [ ] Validação do Product Owner até 08/12

---

## Riscos e Dependências

| Risco/Dependência | Impacto | Mitigação |
|-------------------|---------|-----------|
| US-023 muda as regras de status da contratação e pode quebrar telas e testes da Sprint 02 | Alto | Rodar `contratacao_api.mjs` e `contratacao_telas.mjs` depois da migration (NFR14) |
| Quarta sprint seguida sem Done dentro da sprint | Alto | Revisão marcada para 07/12; nada de story nova depois de 04/12 |
| Cadeia US-022 → US-023 (8 pts) | Médio | US-022 no primeiro dia; dupla 2 segue a avaliação em paralelo |
| Trabalho concentrado em uma pessoa (Sprints 02 a 04: 1 autor de commits) | Alto | Cada dupla abre o PR da própria story; ninguém com mais da metade dos pontos |
| 1 contratação `aceita` sem orçamento no banco real | Baixo | Avisar as partes ou enviar o valor antes da migration da US-023 |
| Migrations aplicadas só pelo PO | Médio | Rodar cada migration no mesmo dia do PR |
| Replanejamento sobe a sprint para 20 pts (capacidade 16) | Médio | Os 15 originais só precisam de revisão; a revisão cruzada vem antes da US-028 e da US-029; nada de story nova depois de 04/12 |
| US-029 muda o trigger do cadastro: o cadastro antigo (sem CPF) para de funcionar | Alto | PO aplica a migration e publica o front no mesmo momento (NFR24); o PR avisa isso no topo |
| Política de senha do Supabase Auth só pelo painel (PO) | Médio | Passo listado no Critério 6 da US-028; conferido pela API antes do Done |
| Colisão de número de migration com a US-027 | Resolvido | A `020_cadastro_seguro` foi aplicada primeiro e a `021` ficou com o DEBT-015; US-027 vira `022_favoritos` |
| Protótipo do EPIC-008 mesclado na `main` antes das stories (PR #97) e `020` aplicada | Médio | US-028 e US-029 conferem o código da `main` contra os critérios e corrigem o que faltar; roteiro SQL da `020` rodado pelo PO antes do Done da US-029 |

---

## Notas e Decisões

- **2026-11-27:** rascunho gerado a partir do `/scope-idea` (NORMAL PROCESS) do orçamento e da avaliação: C0, G0 e G1 aprovados pelo PO; stories US-022 a US-026 aprovadas no Modo Backlog.
- **Primeiro vertical slice:** US-022 + US-023 (orçamento de ponta a ponta).
- **2026-12-01 — publicação no GitHub (Nível 1):** o PO revogou a dispensa de 2026-11-06 e publicou o planejamento: Epics #42, #43, #65–#69; US #14–#32 (existentes, títulos alinhados ao local) e #70–#77; DEBT-012 #78; tasks #79–#95 como sub-issues; sprint no Milestone `Sprint: 05`. Labels do repositório (`epic`, `user-story`, `divida-tecnica`, `task`). Os arquivos locais continuam a fonte primária; as issues são espelho. M3-01 a M3-04 (#44–#47) ficam como histórico, citados nas US novas.
- **2026-12-01 — US-024 entra na sprint (+2 pts):** a condição do planejamento ("entra se sobrar capacidade depois da US-022") foi atendida com a US-022 em Review. Só front, sem migration; breakdown em `docs/tasks/breakdown_US-024.md`.
- **2026-11-27 — aprovação:** PO aprovou datas (01/12 a 08/12) e escopo (15 pts) no Review & Adjust. Responsáveis das duplas ainda a definir.
- **2026-12-03 — US-035 entra na sprint (+3 pts), decisão do PO:** cores do site azul `#0231CC`, branco e verde-limão `#BAFC00` no lugar da paleta verde/laranja da US-033; azul como marca, limão nas ações de urgência com texto azul. `/scope-idea` LIGHT PROCESS (C0 e Review & Adjust aprovados pelo PO); só CSS e DESIGN.md; branch `feat/US-035-paleta-azul-limao`.
- **2026-12-03 — DEBT-016 entra na sprint (+1 pt), decisão do PO:** contraste das siglas de categoria (achado P1 do `/impeccable audit`). `/scope-idea` LIGHT PROCESS (C0 aprovado pelo PO); tinta automática no front, sem migration; branch `fix/DEBT-016-contraste-categorias`.
- **2026-12-03 — US-034 entra na sprint (+5 pts), decisão do PO:** perfil do profissional em layout bento (briefing do PO no `/impeccable`), com as cores da US-033, selo "Verificado" no lugar de disponibilidade (dado que não existe) e Plus Jakarta Sans no app inteiro. `/scope-idea` LIGHT PROCESS (C0 e Review & Adjust aprovados pelo PO). Só aparência, sem migration nem JS; branch `feat/US-034-perfil-bento`.
- **2026-12-04 — Supabase Auth (Lucas):** na conferência da US-037, a Site URL estava no padrão `http://localhost:3000` (nenhum link de e-mail abria uma tela do app, o que também travava a US-011) e as Redirect URLs estavam vazias; o Lucas está ajustando para o endereço do Live Preview (`http://127.0.0.1:3000/helpme-app/...`). A confirmação de e-mail estava desligada e foi **ligada** (premissa A06 dos requisitos do Marco 2). Efeitos e o risco do limite de e-mails em `docs/assumptions.md`. Falta o aceite do PO.
- **2026-12-04 — EPIC-009 continua (Lucas, em casa):** a US-036 estava só com as TASK-001 a 003 na `main` (PR #123); a TASK-004 (barra de topo nas páginas de diretório, menu ☰ e abas do logado) e a TASK-005 (`DESIGN.md`, `design.json` e capturas) entraram pelo PR #124, mesclado em 03/12. Os dois merges foram feitos pelo próprio Lucas: a US-036 segue em Review até a revisão de outra pessoa e o aceite do PO no PR. O Lucas informou que a D13 foi alinhada e aprovada com o PO.
- **2026-12-04 — US-037 adiantada da Sprint 06 (não conta pontos nesta sprint):** story aprovada no Review & Adjust (Sprint 06; "Sobre nós" só com o propósito; o site sempre abre na home). Implementada na branch `feat/US-037-home-apresentacao`, em Review. Muda o endereço do login para `entrar.html`: o PO inclui o endereço nas Redirect URLs do Supabase Auth.
- **2026-12-03 — EPIC-009 aberto, pedido do Lucas; falta o aceite do PO (D13):** reformulação visual Sálvia & Terracota, modo escuro e home de apresentação, em 6 histórias (US-036 a US-041). A US-036 (base, 5 pts) começa agora na branch `feat/US-036-base-visual` e entra nesta sprint se o PO antecipar; as demais vão para a Sprint 06.
- **2026-12-03 — DEBT-017 entra na sprint (+1 pt), pedido do Lucas; falta o aceite do PO:** senha nova de 8 a 16 caracteres, sem espaço, sem emoji e só com letras sem acento, números e os símbolos `! @ # $ % & * _ - + = ? .` (D12, altera a BR40 da US-028). Só front, sem migration; branch `fix/DEBT-017-senha-caracteres` (breakdown `docs/tasks/breakdown_DEBT-017.md`).
- **2026-12-03 — DEBT-015 entra na sprint (+1 pt), pedido do Lucas; falta o aceite do PO:** a revisão geral achou a tabela `avaliacoes` com leitura pública (o visitante lia `usuario_id` pela API). Decisão D11: nota média, total e estrelas continuam públicos; comentário e quem avaliou só para quem tem conta. Migration `021_avaliacoes_so_logado.sql` + front do perfil, na branch `fix/DEBT-015-avaliacoes-so-logado` (breakdown `docs/tasks/breakdown_DEBT-015.md`). O PO aplica a 021 e publica o front no mesmo momento.
- **2026-12-03 — US-033 entra na sprint (+5 pts), decisão do PO:** paleta nova e componentes robustos e táteis, definidos no `/impeccable init` (`docs/PRODUCT.md`). `/scope-idea` LIGHT PROCESS (C0 e Review & Adjust aprovados pelo PO). Só aparência, sem migration; branch `feat/US-033-paleta-robusta`. Depois do merge, `/impeccable document` gera o `docs/DESIGN.md`.
- **2026-12-02 — US-032 e DEBT-014 entram na sprint (+6 pts), decisão do Lucas; falta o aceite do PO:** limpeza do CSS (DEBT-014, 1 pt) e visual "ordem de serviço" (US-032, 5 pts, LIGHT PROCESS). Só aparência, sem migration. A sprint passa de 20 para 26 pts contra capacidade de 16: se o PO não aceitar, as duas voltam para a Sprint 06 sem perda (estão em branches próprias, `refactor/DEBT-014-tokens-css` e `feat/US-032-visual-ordem-servico`).
- **2026-12-01 — replanejamento:** PO escolheu incluir o primeiro vertical slice do EPIC-008 (US-028 + US-029, 5 pts) nesta sprint, em vez de abrir a Sprint 06, e as atribuiu a Lucas dos Santos Felipe. Origem: `/scope-idea` HEAVY PROCESS de 01/12 (`docs/discovery/helpme-cadastro-seguro.md`, `docs/requirements/helpme-cadastro-seguro.md`, D10).

---

## Assistência IA Utilizada

- [x] Refinamento de user stories (Modo Backlog a partir do Requirements)
- [x] Estimativa de complexidade
- [x] Identificação de riscos técnicos
- [ ] Sugestões de arquitetura
- [ ] Definição de Spec e Contract
- [x] Outros: capacidade e action items da retrospectiva da Sprint 03 aplicados à DoD
