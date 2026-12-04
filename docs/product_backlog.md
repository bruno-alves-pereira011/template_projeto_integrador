# Product Backlog

**Produto:** HelpMe — Hub de Contatos de Emergencia para Servicos Residenciais
**Product Owner:** Equipe do Projeto Integrador (IFES Campus Serra)
**Ultima atualizacao:** 2026-10-16 (revisao geral do projeto para o Fluxo 3)

---

## Visao do Produto

> O HelpMe permite que qualquer morador encontre rapidamente um profissional de servicos residenciais (encanador, eletricista, chaveiro, pedreiro, pintor, gesseiro), veja seu perfil, fale com ele por telefone/WhatsApp e o contrate diretamente pelo app, com chat e acompanhamento do servico.

Origem: `docs/discovery/helpme-mvp-marco2.md` (PROBLEM_READY) → `docs/requirements/helpme-mvp-marco2.md` (REQUIREMENTS_READY). Codigo em `template_projeto_integrador/`.

Use `Spec`, `Contract` e `BDD` para rastrear os artefatos tecnicos quando a User Story exigir governanca adicional. Quando nao se aplicar, use `-`.

---

## Backlog Items

### Alta Prioridade — Marco 2

#### [EPIC-001] Base funcional

**Objetivo:** App rodando contra o Supabase real, sem modo demo, com configuracao e categorias em fonte unica.
**Valor de negocio:** Alto
**Estimativa:** 5 pontos (+ DEBT-003)
**GitHub Epic Issue:** #65

##### User Stories

| ID | Issue | Titulo | Story Points | Status | Sprint | Spec | Contract | BDD |
|----|-------|--------|--------------|--------|--------|------|----------|-----|
| US-001 | #14 | Ver categorias reais na home publica | 5 | Done | Sprint 01 | - | - | - |

#### [EPIC-002] Diretorio e contato (HU01–HU03)

**Objetivo:** Visitante encontra profissional aprovado por categoria e o contata por telefone/WhatsApp, sem login.
**Valor de negocio:** Alto
**Estimativa:** 10 pontos
**GitHub Epic Issue:** #66

##### User Stories

| ID | Issue | Titulo | Story Points | Status | Sprint | Spec | Contract | BDD |
|----|-------|--------|--------------|--------|--------|------|----------|-----|
| US-002 | #15 | Listar profissionais aprovados por categoria | 5 | Done | Sprint 01 | - | - | - |
| US-003 | #16 | Ver perfil e contatar profissional | 5 | Done | Sprint 01 | - | - | - |

#### [EPIC-003] Conta e acesso

**Objetivo:** Cadastro, login com roteamento por tipo/status, perfil do profissional (18+, N categorias) e tela de analise.
**Valor de negocio:** Alto
**Estimativa:** 12 pontos
**GitHub Epic Issue:** #67

##### User Stories

| ID | Issue | Titulo | Story Points | Status | Sprint | Spec | Contract | BDD |
|----|-------|--------|--------------|--------|--------|------|----------|-----|
| US-004 | #17 | Cadastro e login com roteamento por tipo | 5 | Done | Sprint 01 | - | - | - |
| US-005 | #18 | Completar e editar perfil do profissional | 5 | Done | Sprint 01 | - | - | - |
| US-006 | #19 | Tela de cadastro em analise | 2 | Done | Sprint 01 | - | - | - |

#### [EPIC-004] Contratacao no app

**Objetivo:** Cliente contrata profissional pelo perfil (com data/horario), profissional aceita/recusa, ambos acompanham, conversam por chat e concluem.
**Valor de negocio:** Alto
**Estimativa:** 20 pontos
**GitHub Epic Issue:** #68

##### User Stories

| ID | Issue | Titulo | Story Points | Status | Sprint | Spec | Contract | BDD |
|----|-------|--------|--------------|--------|--------|------|----------|-----|
| US-007 | #20 | Contratar profissional pelo perfil | 5 | Done | Sprint 02 | - | - | docs/bdd/contratacao.feature |
| US-008 | #21 | Aceitar ou recusar solicitacao recebida | 5 | Done | Sprint 02 | - | - | docs/bdd/contratacao.feature |
| US-009 | #22 | Acompanhar, cancelar e concluir contratacao | 5 | Done | Sprint 02 | - | - | docs/bdd/contratacao.feature |
| US-010 | #23 | Chat em tempo real na contratacao | 5 | Done | Sprint 03 (carry-over) | - | - | docs/bdd/contratacao.feature |

**Notas do Fluxo 3 (2026-10-16):** antes de US-007, fazer DEBT-004 (`main` estavel), DEBT-005 (decidir `refactor/ui-polish`) e DEBT-006 (remover legado de pedidos). US-008 troca `DESTINO_PROFISSIONAL_APROVADO` em `helpme-app/js/sessao.js` por `contratacoes.html`; US-009 inclui o item "Minhas contratacoes" no menu do cliente.

#### [EPIC-006] Administracao e aprovacao de profissionais

**Objetivo:** Area administrativa centralizada no app e triagem automatica dos profissionais em analise, substituindo a aprovacao manual pelo Table Editor (D2 → D6 proposta).
**Valor de negocio:** Alto
**Estimativa:** 29 pontos (+ 6 pontos Could)
**GitHub Epic Issue:** #42
**Origem:** `docs/discovery/helpme-mvp-marco2.md` (revisao 3). Discovery e Requirements rev. 3 aprovados (G0 e G1 em 2026-10-16). Stories aprovadas no Modo Backlog em 2026-10-16 (US-016 dividida em US-016 + US-021). Primeiro vertical slice: US-014 + US-015 + US-013.

##### User Stories

| ID | Issue | Titulo | Story Points | Status | Sprint | Spec | Contract | BDD |
|----|-------|--------|--------------|--------|--------|------|----------|-----|
| US-014 | #27 | Papel de administrador e area admin | 5 | Done | Sprint 03 | - | - | docs/bdd/aprovacao_profissionais.feature |
| US-015 | #28 | Fila de analise e aprovacao (individual e em lote) | 5 | Done | Sprint 03 | - | - | docs/bdd/aprovacao_profissionais.feature |
| US-013 | #26 | Motivo da pendencia/recusa e reenvio para analise | 3 | Done | Sprint 04 | - | - | docs/bdd/aprovacao_profissionais.feature |
| US-016 | #29 | Triagem automatica: checagens obrigatorias | 5 | Done | Sprint 04 | - | - | docs/bdd/aprovacao_profissionais.feature |
| US-021 | #30 | Triagem automatica: sinais de suspeita e reanalise de aprovados | 3 | Done | Sprint 04 | - | - | docs/bdd/aprovacao_profissionais.feature |
| US-017 | #31 | Painel de indicadores do administrador | 5 | Done | Sprint 04 | - | - | - |
| US-018 | #32 | Gestao de categorias (criar, editar, desativar) | 3 | Done | Sprint 04 | - | - | - |
| US-019 | #70 | Suspender/reativar profissional aprovado (Could) | 5 | Done | Sprint 04 | - | - | docs/bdd/aprovacao_profissionais.feature |
| US-020 | #71 | Consulta somente-leitura de contratacoes, sem chat (Could) | 3 | Done | Sprint 04 | - | - | - |

#### [EPIC-007] Conta do cliente

**Objetivo:** Fechar lacunas de conta encontradas na revisao de 2026-10-16.
**Valor de negocio:** Medio
**Estimativa:** 5 pontos
**GitHub Epic Issue:** #69

##### User Stories

| ID | Issue | Titulo | Story Points | Status | Sprint | Spec | Contract | BDD |
|----|-------|--------|--------------|--------|--------|------|----------|-----|
| US-011 | #24 | Esqueci minha senha | 3 | Review | Sprint 03 | - | - | - |
| US-012 | #25 | Meu perfil do cliente (nome e telefone) | 2 | Done | Sprint 03 | - | - | - |

---

### Media Prioridade — Marco 3 (LATER)

#### [EPIC-005] Pos-contratacao e engajamento

**Objetivo:** Orcamento, pagamento simulado, avaliacoes e favoritos.
**Valor de negocio:** Medio
**Estimativa:** 19 pts refinados (US-022 a US-026: orcamento + avaliacao; US-027: favoritos); pagamento simulado a refinar
**Origem:** `docs/discovery/helpme-marco3-orcamento-avaliacao.md` e `docs/requirements/helpme-marco3-orcamento-avaliacao.md` (G0 e G1 aprovados em 2026-11-27). Primeiro vertical slice: US-022 + US-023 (orcamento de ponta a ponta). Favoritos: `docs/discovery/helpme-favoritos.md` e `docs/requirements/helpme-favoritos.md` (G0 e G1 aprovados em 2026-11-27), US-027.
**GitHub Epic Issue:** #43

##### User Stories

| ID | Issue | Titulo | Story Points | Status | Sprint | Spec | Contract | BDD |
|----|-------|--------|--------------|--------|--------|------|----------|-----|
| US-022 | #72 | Enviar e responder orcamento da contratacao | 5 | Review | Sprint 05 | - | - | - |
| US-023 | #73 | Concluir so com valor aprovado e cancelar antes de aprovar | 3 | Review | Sprint 05 | - | - | - |
| US-024 | #74 | Situacao do orcamento em Minhas contratacoes | 2 | Review | Sprint 05 | - | - | - |
| US-025 | #75 | Avaliar o profissional depois do servico (HU04) | 3 | Review | Sprint 05 | - | - | - |
| US-026 | #76 | Avaliacoes no perfil publico do profissional | 3 | Review | Sprint 05 | - | - | - |
| (a refinar) | - | Pagamento simulado (forma + status pago, sem gateway) | - | Ideia | - | - | - | - |
| US-027 | #77 | Favoritar profissional e ver "Meus favoritos" (HU05) | 3 | To Do | - | - | - | - |

#### [EPIC-008] Seguranca do cadastro

**Objetivo:** Toda conta nova com senha forte, CPF valido e unico (fechado para todos) e foto de perfil publica, que aparece onde a pessoa aparece no app.
**Valor de negocio:** Alto
**Estimativa:** 15 pts (US-028 a US-031)
**Origem:** `docs/discovery/helpme-cadastro-seguro.md` e `docs/requirements/helpme-cadastro-seguro.md` (HEAVY PROCESS; G0 e G1 aprovados em 2026-12-01). Decisao D10 (substitui a parte de CPF da D6). Primeiro vertical slice: US-028 + US-029 (senha forte e CPF). Prototipo mesclado na `main` pelo PR #97 e migration `020_cadastro_seguro.sql` aplicada pelo PO em 2026-12-01 (cobre o banco da US-029 e parte da US-030/US-031); as stories conferem e completam esse codigo. Favoritos (US-027) passa para a `022` (a `021` foi a do DEBT-015).
**GitHub Epic Issue:** -

##### User Stories

| ID | Issue | Titulo | Story Points | Status | Sprint | Spec | Contract | BDD |
|----|-------|--------|--------------|--------|--------|------|----------|-----|
| US-028 | - | Senha forte no cadastro e na redefinicao de senha | 2 | Review | Sprint 05 | - | - | - |
| US-029 | - | CPF obrigatorio no cadastro | 3 | Review | Sprint 05 | - | - | - |
| US-030 | - | Foto de perfil obrigatoria e tela "Complete seu cadastro" (depende da US-029) | 5 | To Do | - | - | - | - |
| US-031 | - | Foto de perfil nas telas do app (depende da US-030) | 5 | To Do | - | - | - | - |

#### EPIC-009 — Reformulação visual (Sálvia & Terracota)

**Origem:** pedido do Lucas em 2026-12-03 (plataforma moderna, minimalista e elegante, sem "cara de IA", com home de apresentação e modo escuro). Brainstorming com protótipo aprovado; design em `docs/superpowers/specs/2026-12-03-redesign-salvia-design.md`. Decisão **D13** (aceite do PO informado pelo Lucas em 03/12): substitui a paleta da US-035.

| ID | Issue | Titulo | Story Points | Status | Sprint | Spec | Contract | BDD |
|----|-------|--------|--------------|--------|--------|------|----------|-----|
| US-036 | - | Base visual: paleta Sálvia & Terracota (claro e escuro), Bricolage + Figtree, logo "helpme.", botão de tema e barra de topo nas páginas de diretório (`docs/stories/US-036_base-visual.md`; na `main` pelos PR #123 e #124) | 5 | Review | Sprint 05 (se o PO antecipar) / 06 | - | - | - |
| US-037 | - | Home de apresentação no `index.html` (hero com profissionais reais, categorias, "Como funciona", "Por que", profissional, sobre nós) e login em `entrar.html`, com repasse dos links antigos (`docs/stories/US-037_home-apresentacao.md`) | 5 | Review | Sprint 06 | - | - | - |
| US-038 | - | Telas de entrada redesenhadas: entrar, cadastro, redefinir senha, completar perfil e bloqueio | 3 | Backlog | Sprint 06 | - | - | - |
| US-039 | - | Busca e perfis redesenhados: Serviços, lista de profissionais, perfil público e meu perfil | 5 | Backlog | Sprint 06 | - | - | - |
| US-040 | - | Telas do serviço redesenhadas: solicitar, espera, contratações, ordem de serviço, chat, orçamento e avaliações | 5 | Backlog | Sprint 06 | - | - | - |
| US-041 | - | Painel administrativo redesenhado (6 telas, barra lateral, tabelas e indicadores) | 3 | Backlog | Sprint 06 | - | - | - |

#### Polimento visual (sem epic)

**Origem:** retomada do DEBT-005 ("o polimento visual pode voltar como story própria, com teste visual"). `/scope-idea` LIGHT PROCESS em 2026-12-02 (C0 e Review & Adjust aprovados pelo Lucas); depende do DEBT-014.

| ID | Issue | Titulo | Story Points | Status | Sprint | Spec | Contract | BDD |
|----|-------|--------|--------------|--------|--------|------|----------|-----|
| US-032 | - | Visual "ordem de serviço": linha do serviço, quadro de serviços, abas no celular e carregamento em blocos (`docs/stories/US-032_visual-ordem-de-servico.md`) | 5 | Review | Sprint 05 | - | - | - |
| US-035 | - | Paleta azul `#0231CC` e limão `#BAFC00` (urgência com texto azul), branco no fundo (`docs/stories/US-035_paleta-azul-limao.md`) | 3 | Review | Sprint 05 | - | - | - |
| US-034 | - | Perfil do profissional em layout bento: cabeçalho com selo "Verificado", contato fixo e barra de contato no celular; Plus Jakarta Sans no app (`docs/stories/US-034_perfil-profissional-bento.md`) | 5 | Review | Sprint 05 | - | - | - |
| US-033 | - | Paleta nova (fundo branco, texto `#09090B`, botões verde `#047857` e laranja `#EA580C`) e componentes robustos e táteis (`docs/stories/US-033_paleta-nova-componentes-robustos.md`) | 5 | Review | Sprint 05 | - | - | - |

---

## Technical Debt & Bugs

| ID | Descricao | Prioridade | Estimativa | Impacto |
|----|-----------|------------|------------|---------|
| DEBT-003 | **Done (Sprint 01): implementado em a701e35 e aplicado no Supabase real.** Revisar `supabase/migrations/001_schema.sql` antes de aplicar: `pedidos` → `contratacoes` (`profissional_id` obrigatorio, `data_desejada`, status `solicitada/aceita/recusada/cancelada/concluida`, trigger de transicao BR06, BR09, BR10), nova tabela `mensagens` (RLS so das partes, BR08, limite 1000 chars, Realtime), contato da outra parte so apos aceite (BR07), seed e `supabase/README.md`; registrar D5 em `docs/DECISOES.md`. Aplicar no Supabase real. | Alta (bloqueia US-001) | 3 | Sem isso nenhuma story roda contra o banco real |
| DEBT-004 | **Done: PR `fix/sprint01-fechamento` mesclado.** Abrir e mesclar o PR `fix/sprint01-fechamento` → `main`. A `main` esta quebrada: `completar-perfil.js` chama `minha_data_nascimento()`, que so existe na branch (leva `e2be2b8`, `6bb2aa5`, `f603172` e a mudanca de caminhos dos docs) | **Critica (bloqueia tudo)** | 1 | `completar-perfil.html` falha em `main` |
| DEBT-005 | **Done (descartado; branch apagada em 2026-11-27).** Decidir e mesclar (ou descartar) `origin/refactor/ui-polish` (reescreve `dashboard.css`, ~1.400 linhas) antes de criar telas novas. **Decidido em 2026-11-13 (PO): descartado por agora**; as telas admin seguem o CSS atual e o polimento visual pode voltar como story própria, com teste visual | Alta (antes de US-007) | 1 | Conflito em todas as telas do Fluxo 3 e do admin |
| DEBT-006 | **Done (Sprint 02).** Remover o legado de pedidos (D5): `feed-profissional.html`, `js/profissional.js` (le `pedidos`, que nao existe, e nao usa `exigirSessao`), `solicitar-pedido.html`, `espera-cliente.html`, `servico-andamento.html` (so comentarios) | Alta (Sprint 02) | 1 | Codigo morto quebrado e contrario a FR09 |
| DEBT-007 | **Done (PR #98 mesclado na `main` em 2026-12-01).** As 20 páginas carregam `@supabase/supabase-js@2.120.0/dist/umd/supabase.js` com `integrity` sha384 e `crossorigin="anonymous"` (achado `security/sri` da auditoria squirrelscan). Junto: `method="post"` nos 3 formulários de senha (`security/password-form-get`). Testes de tela 7/7 (inclui hash adulterado bloqueado) e reauditoria sem esses dois avisos. Fica sem SRI só o CSS do Google Fonts (dinâmico, não aceita hash). Era: fixar versao exata da CDN `@supabase/supabase-js@2` em todos os HTML | Baixa | 1 | App pode quebrar sozinho com versao nova |
| DEBT-008 | Banco real ja tem dados: daqui em diante so migrations incrementais (`003_*`, `004_*`); nao editar nem reaplicar o `001` (reaplicar apaga dados e desfaz o `002`). Toda tabela nova com RLS no mesmo script (o `001` da `grant ... on all tables to authenticated`) | Alta (regra de trabalho) | 0 | Perda de dados / tabela exposta |
| DEBT-009 | **Done (mesclado na `main`).** Navegacao em vaivem no perfil do profissional: todas as saidas de `profissional.html`, `profissionais.html` e `home-cliente.html` levavam a home do cliente, e o profissional que abria o proprio perfil publico ficava preso entre as duas telas; o "Voltar" era link comum e o voltar do navegador reabria a tela anterior. Correcao: `js/telas/navegacao.js` (menu montado de uma lista unica, tambem em `contratacoes.html`; "Meu painel" pela mesma regra do login; "Voltar" pelo historico so quando a entrada anterior da aba e o destino, com trava contra clique multiplo; recarrega se a sessao mudar em outra aba ou no bfcache), `lerPapel()` em `js/servicos/sessao.js` como regra unica de papel, "Sair" que funciona sem rede, aviso de perfil proprio e "Voltar para o meu painel". Banca de revisao (2026-11-24) reprovou a 1a versao; os 16 itens foram corrigidos. Decisao do PO: **admin nao contrata** (sem "Contratar", telas de cliente mandam ao painel e migration 009 barra no banco — 009 aplicada (conferido no banco real em 2026-11-27)). Junto: `helpme-app/js/` separado em `servicos/` (sem DOM) e `telas/`. Testes de tela real (Playwright/Edge): 42/42 + 66/66 + 31/31 + fumaca 8/8 nas 18 paginas | Alta | 2 | Profissional sem caminho de volta ao painel; historico do navegador em loop |
| DEBT-010 | **Itens 1 a 4 Done (mesclados na `main`); itens 5 a 19 em aberto.** Achados da banca de revisão de 2026-11-26 sobre as stories em Review (veredito: reprovado). Corrigidos nesta branch: (1) senha das contas de teste e do admin removida de `supabase/README.md` e `seed.sql` — **o PO precisa trocar as senhas no Supabase real**, porque a antiga continua no histórico do git; (2) migration **014**: ninguém lê `usuarios.telefone` de outra pessoa (antes o visitante lia pela API o telefone do cadastro de todo aprovado), o diretório usa `telefone_publico()` e o dono `meu_telefone()`; (4) limites de tamanho no banco iguais aos das telas. Também: "Done 01" na coluna Sprint da US-003. Testes de tela 16/16 (meu_telefone simulado). **014 aplicada pelo PO (2026-11-26):** roteiro **20/20**; ponta a ponta real só de leitura 10/11 (a falha foi do critério do teste: um aprovado não tem telefone algum, só WhatsApp, e a view devolve o mesmo valor da fórmula antiga para os 4 aprovados). US-002, 003, 007 e 012 liberadas para Done. **Senhas trocadas pelo PO (2026-11-26):** a senha antiga é recusada nas 5 contas e as sessões anteriores foram encerradas; US-014 liberada para Done. Itens 1 a 4 da banca concluídos. Ficam para depois (itens 5–19 da banca): avaliar sem ter contratado, testes versionados no repositório, `reenvio` com dois sentidos, efeito colateral de `solicitar_analise()`, tradutor de erro copiado em 8 arquivos, funções grandes, vínculo com categoria desativada pela API, menu admin copiado, migrations reeditadas, `minha_ultima_decisao()` sem uso, cálculo de tempo na fila duplicado, limite do nome 120 × 100, `cliente.js` fora do padrão IIFE, senha mínima de 6 e comentário desatualizado na 001 | Média (itens 5–19 em aberto) | 2 | Telefone pessoal exposto; senha de admin pública; texto sem limite pela API |
| DEBT-011 | **Done (mesclado na `main` em 2026-11-27).** A branch `docs/sprint-03-planning` nunca foi mesclada e guardava arquivos que não existiam na `main`. Recuperados: `docs/sprints/sprint_planning_03.md` e `sprint_planning_04.md`, `docs/retrospectives/sprint_02_retro.md`, `docs/tasks/testes_contratacao.md` e os testes `supabase/testes/_supabase.mjs`, `contratacao_api.mjs`, `contratacao_telas.mjs` e `us010_chat_rls.sql`; US-010 em Done (decisão do PO de 2026-11-09). Os testes `.mjs` foram ajustados aos caminhos do DEBT-009 (`js/servicos/`, `js/telas/`) e exigem a senha em `HELPME_SENHA` (sem senha padrão, DEBT-010). O conteúdo dos planejamentos é o de 09/11, sem atualização | Média | 1 | Planejamento das Sprints 03/04 e testes da contratação fora da `main` |
| DEBT-012 | **Sprint 05 (Review).** Roteiro E1–E8 ok e API 67/67 no banco real (2026-11-27). Migration `017_contratacao_campos_obrigatorios.sql` (breakdown em `docs/tasks/breakdown_DEBT-012.md`). Banco aceita `descricao` e `endereco` vazios ou só com espaços em `contratacoes` (achado US7-09 dos testes de 2026-11-09; só o formulário barra). Era o DEBT-009 da Sprint 03, nunca feito; o número 009 foi reaproveitado para outra dívida em 24/11 (retrospectiva da Sprint 03). Correção: migration nova com `check (char_length(btrim(descricao)) > 0)` e `check (char_length(btrim(endereco)) > 0)` (a 014 já limita o máximo), validada antes contra os dados reais; `node supabase/testes/contratacao_api.mjs` US7-09 passa | Média | 1 | Contratação sem descrição ou endereço criada pela API |
| DEBT-013 | **Em Review (branch `fix/DEBT-013-sair-no-topo`).** Pedido do PO (2026-11-27): o "Sair" no canto de cima das telas do cliente era clicado por engano, por hábito de "voltar". Em `meu-perfil`, `espera-cliente`, `servico-andamento`, `contratacao` (conversa) e `solicitar-pedido`, o topo agora tem "Voltar para o início": o cliente vai à home e o profissional ao painel (mesma regra do login, `destinoDoPapel`). "Sair" fica no rodapé de Meu perfil e no menu da home e de Minhas contratações; `bloqueio` e `completar-perfil` (profissional) mantêm o "Sair". Testes sem login (360 e 1280px): 58/58. Falta conferir logado | Média | 1 | Cliente sai da conta sem querer |
| DEBT-014 | **Em Review (branch `refactor/DEBT-014-tokens-css`).** Limpeza do CSS antes do redesign visual (2026-12-02). `global.css` vira a fonte única de variáveis (marca + estados alerta/erro/ok/info/neutro, estrela, WhatsApp); `--painel-*` do `dashboard.css` trocado por `--cor-*` em `dashboard.css` e `admin.css`; cores hexadecimais soltas em `admin.css`, `auth.css`, `contratacao.css` e `dashboard.css` trocadas por variáveis (os tons quase iguais de cada estado foram unificados no mais escuro, AA); removidos ~390 linhas mortas do `dashboard.css` (`.home-header`, `.service-search`, `.category-card`, sem uso em nenhum HTML/JS, com paleta azul e fonte não carregada), `.logo-icone` e `[hidden]` duplicados e o `@import` das fontes (já carregadas pelo `<link>` nas 20 páginas); `.card-pedido` deixa de "subir" no hover (não é link); `prefers-reduced-motion` passa a valer para todas as telas (regra única no `global.css`). Testes: `sec001_telas.mjs` 30/30; capturas antes/depois de login, cadastro, home e profissionais em 1280px iguais (só 1px de diferença da animação de entrada). Falta: `contratacao_telas.mjs` com `HELPME_SENHA` e conferir logado as telas de admin e contratações | Média (antes do redesign) | 1 | Duas fontes de cor para a mesma marca; CSS morto confunde manutenção |
| DEBT-015 | **Em Review (mesclado na `main` pelo PR #106 e `021` aplicada no banco real, 2026-12-03; issue #109; breakdown em `docs/tasks/breakdown_DEBT-015.md`).** Achado da revisão geral de 03/12, confirmado pela API real: a tabela `avaliacoes` tinha leitura pública desde a 001 (`using (true)` + `grant select` ao `anon`), então qualquer visitante lia `usuario_id` e `profissional_id` e descobria quais profissionais cada cliente contratou; a função da 019 escondia o nome, mas a tabela continuava aberta. Pedido do Lucas (D11, falta o aceite do PO): **nota média, total e estrelas continuam públicos; comentário e quem avaliou só para quem tem conta**. Migration `021_avaliacoes_so_logado.sql`: visitante sem acesso à tabela; logado lê pela tabela só a própria; `avaliacoes_do_profissional` devolve comentário e autor NULL sem sessão; média e total da view por funções `security definer`. Front: no perfil, o visitante vê só estrelas e data de cada avaliação e o convite "Entre para ver os comentários". Testes: `debt015_telas.mjs` 12/12 (banco simulado); `sec001_telas.mjs` 30/30. **Falta:** PO rodar `supabase/testes/021_avaliacoes_so_logado.sql` (A1–A13), `contratacao_telas.mjs` com `HELPME_SENHA` e code review | Alta (antes da US-031) | 1 | Privacidade: visitante descobria quem contratou quem |
| DEBT-016 | **Em Review (branch `fix/DEBT-016-contraste-categorias`, 2026-12-03).** Achado P1 da auditoria do Impeccable (`.impeccable/audit/2026-12-03T23-48-22Z__helpme-app.md`): a sigla das categorias era sempre branca sobre a cor que o admin escolhe (US-018), e o Eletricista (`#d0901f`) dava 2,7:1. Correção sem migration: `tintaSobre()` e `pintarSigla()` em `js/servicos/categorias.js` escolhem branco ou `#09090b` (o de maior contraste, fórmula WCAG) para cada cor; home, perfil e lista do admin usam a variável `--cor-categoria-tinta`. Eletricista vai a 7,29:1 e qualquer cor nova do admin já nasce legível. Testes: regra pura com as 6 cores + cor clara + inválida; detector do Impeccable sem contraste baixo na home e no perfil; `sec001_telas` 38/38; `debt015_telas` 12/12 | Alta (WCAG AA) | 1 | Sigla ilegível para quem tem baixa visão |
| DEBT-017 | **Em Review (branch `fix/DEBT-017-senha-caracteres`, 2026-12-03; breakdown em `docs/tasks/breakdown_DEBT-017.md`).** Pedido do Lucas (D12, falta o aceite do PO): senha nova de **8 a 16** caracteres, **sem espaço**, sem emoji e só com **letras sem acento, números e os símbolos** `! @ # $ % & * _ - + = ? .` (lista fechada, para nenhum caractere de código entrar pela senha). Altera a BR40 da US-028. Só front (`senha.js`, `cadastro.html`, `redefinir-senha.html`, mensagem do `weak_password` em `auth.js`); o login não muda (senhas antigas continuam entrando). Testes: `sec001_regras.mjs` 47/47 (S12–S25 novos ou reescritos), `sec001_telas.mjs` 45/45 (T39–T45 novos). **Falta:** code review e aceite do PO | Alta | 1 | Senha com emoji, espaço ou caractere de código passava na tela |
| DEBT-018 | **Done (mesclado na `main` pelo PR #127, 2026-12-04; o ajuste do comentário do CPF e o registro do Nível 0 vão no PR da branch `docs/DEBT-018-done`).** Nível ScrumAIDev 0, Behavior change NO (só comentários; sem Spec, Contract ou BDD). Pedido do Lucas: comentários do `helpme-app/` (JS, CSS e HTML) mais curtos e em tom de conversa, sem perder o porquê das regras de negócio, segurança e privacidade, nem os códigos US/BR/D. Saem cabeçalhos com lista de globais e de ids, histórico ("antes era assim"), passo a passo do que o código já mostra e comentários que ainda citavam a paleta antiga (limão/azul). Migrations SQL ficam como estão (registro do que foi aplicado). Só comentários: conferido por script que o código sem comentários é idêntico ao da `main` (60 arquivos) e pelos testes `sec001_regras`, `epic009_tokens`, `debt015_telas`, `epic009_telas`, `us037_home` e `sec001_telas` (191 verificações, 0 falhas). | Baixa | 1 | Código mais fácil de ler e de apresentar; nenhum comportamento muda |
| DEBT-001 | **Aberto.** README do projeto: rastreabilidade HU × tela × tabela (secao 9), contratacao no minimundo/HUs, secao "Como rodar o projeto" | Alta (DoD do Marco 2) | 2 | Avaliacao da disciplina cobra rastreabilidade |
| DEBT-002 | **Aberto.** Revisao final por agente que nao escreveu o codigo: fluxos com usuarios do seed, tentativa de burlar RLS, checklist de acessibilidade/mobile | Alta (DoD do Marco 2) | 2 | Garante seguranca e qualidade antes da entrega |

---

## Spikes & Research

| ID | Topico | Objetivo | Time-box | Status |
|----|--------|----------|----------|--------|
| - | - | - | - | - |

---

## Roadmap Overview

### Marco 2 (atual)

- [x] DEBT-003 + EPIC-001 + EPIC-002 — primeiro vertical slice (visitante → categoria → perfil → WhatsApp)
- [x] EPIC-003 — conta e acesso
- [x] EPIC-004 — contratacao no app + chat (Fluxo 3)
- [x] EPIC-006 — administracao e aprovacao (US-013 a US-021)
- [ ] EPIC-007 — conta do cliente: US-012 Done; US-011 em Review (Redirect URL e teste com e-mail real)
- [ ] DEBT-001 e DEBT-002

### Ordem de execucao recomendada (revisao de 2026-10-16, aprovada pelo PO)

1. **Fechamento da Sprint 01:** DEBT-004 → testes manuais US-001 a US-006 no Supabase real (recriar `prof1@helpme.test`) → `/sprint-retrospective` → DEBT-005.
2. **Sprint 02 — nucleo do Fluxo 3:** DEBT-006, US-007, US-008, US-009 (~16 pts). Em paralelo, sem tocar no front: Discovery/Requirements rev. 3 do EPIC-006.
3. **Sprint 03:** US-010 (chat), US-014, US-015, US-013 — substitui o Table Editor.
4. **Sprint 04:** US-016 + US-021 (triagem automatica), US-017, US-018, US-011, US-012, DEBT-001, DEBT-002 — fecha o Marco 2. **Executado (2026-11-27):** US-013, US-016, US-017, US-018, US-019, US-020 e US-021 em Done; US-011 e US-012 foram feitas na Sprint 03; DEBT-001 e DEBT-002 ainda abertos.
5. **Marco 3:** EPIC-005 e sinais pos-aprovacao (Nivel C). US-019 e US-020 foram adiantadas para a Sprint 04.

### Marco 3

- [ ] EPIC-005 — orcamento, pagamento simulado, avaliacoes, favoritos, testes e deploy de teste
- [ ] EPIC-008 — seguranca do cadastro: senha forte, CPF e foto de perfil (US-028 a US-031)
- [ ] EPIC-009 — reformulacao visual Salvia & Terracota, modo escuro e home de apresentacao (US-036 a US-041)

---

## Rastreabilidade Requisitos → Stories

| Requisito | Story |
|-----------|-------|
| FR01 | US-001 |
| FR02 | US-002 |
| FR03, FR04 | US-003 |
| FR05, FR07, FR09 | US-004 |
| FR06 | US-005 |
| FR08 | US-006 |
| FR10 | US-007 |
| FR11, FR13 | US-009 |
| FR12 | US-008 |
| FR14 | US-010 |
| BR01, BR02 | US-005 (+ DEBT-003 no banco) |
| BR03 | US-002, US-006 |
| BR04 | US-003 |
| BR05 | US-004 |
| BR06 | US-008, US-009 (+ DEBT-003) |
| BR07 | US-009 (+ DEBT-003) |
| BR08 | US-010 (+ DEBT-003) |
| BR09, BR10 | US-007 (+ DEBT-003) |
| NFR01, NFR03, NFR06 | US-001 (e criterio comum de todas) |
| NFR02 | US-002, US-003 |
| NFR04, NFR05 | criterio comum de todas as stories de tela |
| NFR07 | US-010 |
| FR15, BR11, NFR08 | US-014 |
| FR17, FR18, FR19, BR15, BR16, BR19, NFR10 | US-015 |
| FR21, BR17 | US-013 |
| FR20, BR12, BR13 | US-016 |
| BR14, BR18 | US-021 |
| FR16, NFR09 | US-017 |
| FR22, BR20 | US-018 |
| FR23, BR22 | US-011 |
| FR24 | US-012 |
| FR25, FR26, BR21 | US-019, US-020 (Could) |
| NFR11 | US-014, US-015, US-016 (criterio comum) |
| FR27, FR28, FR29, FR30, BR24, BR25, BR26, NFR12, NFR13 | US-022 |
| BR23 (altera BR06), FR31, NFR14 | US-023 |
| FR32 | US-024 |
| FR33, FR34, BR27, BR28, BR29 | US-025 |
| FR35, NFR15, A11 | US-026 (comentário e autor só para quem tem conta pela D11 / DEBT-015) |
| FR36, FR37, FR38, FR39, BR30, BR31, BR32, BR33, NFR16, NFR17, NFR18 | US-027 |
| FR42, FR43, FR44 (senha), BR40, NFR20, NFR22 | US-028 (BR40 alterada pela D12: DEBT-017) |
| FR40, FR44 (CPF), FR48, BR34, BR35, NFR19, NFR24 | US-029 |
| FR41, FR45, FR46, FR47, BR36, BR37, BR39, BR41, NFR21, A17, A18, A19 | US-030 |
| FR49, FR50, FR51, FR52, BR38, NFR15 (atualizado) | US-031 |
| NFR23 | US-028 a US-031 (criterio comum) |

---

## IA Insights

### Priorizacao Sugerida

Comecar por DEBT-003 → US-001 → US-002 → US-003: entrega a jornada principal de ponta a ponta sem depender do fluxo de autenticacao (profissionais aprovados vem do seed). Em seguida EPIC-003 (destrava a contratacao) e por ultimo EPIC-004.

### Riscos Identificados

- Schema ainda nao aplicado no Supabase real (DEBT-003 mitiga).
- Escopo do Marco 2 cresceu para 47 pontos de stories + 7 de debitos; data de entrega ainda nao informada.
- Realtime + RLS em `contratacoes` e `mensagens` precisa ser validado no ambiente real.

### Oportunidades

- Contratacao concluida e o gancho natural para HU04 (avaliar so quem contratou) no Marco 3.

---

## Backlog Refinement Notes

**Ultima sessao:** 2026-10-09

### Decisoes

- Diretorio publico; login so para contratar (Discovery rev. 1).
- Contratacao direta pelo perfil substitui o pedido aberto para a categoria; Marco 2 inclui data/horario e chat; orcamento e pagamento simulado no Marco 3; gateway real fora (rev. 2).
- `home-cliente.html` publica com link "Entrar"; `index.html` continua sendo o login.
- 2026-12-01: EPIC-008 (seguranca do cadastro) aprovado pelo PO em HEAVY PROCESS: CPF e foto obrigatorios para contas novas, foto de perfil publica (inclusive nas avaliacoes), contas de teste existentes so com aviso. Decisao D10.

### Items Refinados

- US-001 a US-010 — ver `docs/stories/`.
- US-028 a US-031 (EPIC-008) — ver `docs/stories/`, geradas no Modo Backlog em 2026-12-01.

### Proximas sessoes

- **Data:** a definir
- **Foco:** `/sprint-planning` do primeiro vertical slice; refinar EPIC-005 antes do Marco 3.

---

## Glossario e Definicoes

| Termo | Definicao |
|-------|-----------|
| Contratacao | Solicitacao de servico feita por um cliente a um profissional especifico, com ciclo `solicitada → aceita/recusada/cancelada → concluida`. |
| Profissional aprovado | Profissional com `status_aprovacao = 'aprovado'`, definido manualmente pela equipe no painel do Supabase. |
| Visitante | Pessoa sem login; pode navegar no diretorio e ver perfis. |
