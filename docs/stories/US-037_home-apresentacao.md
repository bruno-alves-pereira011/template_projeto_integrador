# User Story: [US-037] Home de apresentação no `index.html` e login em `entrar.html`

**Epic:** EPIC-009 Reformulação visual
**GitHub Epic Issue:** -
**GitHub US Issue:** -
**Prioridade:** Alta
**Story Points:** 5
**Sprint:** Sprint 06
**Assignee:** Lucas dos Santos Felipe
**Status:** Review
**Behavior Change Esperado:** YES (o endereço do site passa a abrir a home de apresentação; o login muda para `entrar.html`; quem está logado e abre `index.html` vê a home em vez de ir direto para o painel)

---

## Historia

**Como** visitante que chega ao HelpMe pela primeira vez
**Eu quero** uma página inicial que mostre o que o HelpMe faz, profissionais reais bem avaliados, as categorias e como contratar
**Para que** eu entenda o serviço e confie nele antes de criar conta, e encontre um profissional em poucos cliques

### Contexto Adicional

Segunda história do EPIC-009 (decisão D13). Hoje o `index.html` é a tela de login, e quem chega pelo endereço do site cai direto num formulário. A home de apresentação passa a ocupar o `index.html`, e o login vai para `entrar.html`.

A US-036 (PR #123) já entregou a base: tokens Sálvia & Terracota, tema claro e escuro, marca "helpme.", barra de topo e menu ☰. Esta história usa essa base e não cria tokens novos.

Conteúdo e ordem da home: seção 5.6 do design (`docs/superpowers/specs/2026-12-03-redesign-salvia-design.md`). Movimento: seção 5.7. Navegação: seção 5.5.

- **Decisão:** D13 (`docs/DECISOES.md`). Aceite do PO combinado com o Lucas em 03/12 (registrar na D13).
- **Dependências:** US-036 (feita). Para a nota e o total no card, a view `profissionais_publicos` já tem `media_notas`, `total_avaliacoes` e `foto_path` (020/021). Não há migration nesta história.
- **Figma:** não existe `examples/figma/`. A referência visual é o protótipo do brainstorming, descrito no design. Paridade: `estrutural`.

### Pontos de Esclarecimento

Resolvidos com o Lucas em 03/12:

1. **Sprint:** a US-037 é contada na Sprint 06. A Sprint 05 não ganha mais pontos.
2. **"Sobre nós":** só o propósito do HelpMe, num parágrafo curto na voz do `PRODUCT.md` (direto, acolhedor, tratando por "você"). Sem nomes da equipe nem da instituição.
3. **Entrada do site:** quem abre o site cai sempre na tela inicial (home), não no login nem no cadastro. Quem está logado também vê a home, com o menu da conta; o painel fica a um clique.

---

## Criterios de Aceitacao

- [x] **Critério 1 — Login em `entrar.html`:** o formulário de login, com o mesmo comportamento de hoje (mensagens, `?voltar=`, `?confirmado=1`, `?senha=redefinida`, mostrar senha e encaminhamento por papel), funciona em `entrar.html`. `PAGINA_LOGIN` passa a ser `entrar.html`. O `emailRedirectTo` do cadastro aponta para `entrar.html?confirmado=1` e o fim da redefinição de senha vai para `entrar.html?senha=redefinida`. Todos os links "Entrar" e "Sair" do app apontam para `entrar.html`.
- [x] **Critério 2 — Repasse dos endereços antigos:** um link antigo para `index.html` com `?confirmado=`, `?senha=`, `?voltar=` ou com retorno do Supabase Auth no `#` (`access_token`, `error`) é levado para `entrar.html` com a mesma query e o mesmo `#`, antes de mostrar a home e sem entrada a mais no histórico. Retorno de confirmação (`type=signup`) sem `?confirmado=1` ganha o parâmetro; retorno de recuperação de senha (`type=recovery`) vai para `redefinir-senha.html`. Sem esses parâmetros, `index.html` mostra a home. *(Ajustado no code review de 04/12.)*
- [x] **Critério 3 — Hero:** rótulo, título "Encontre o profissional **certo** para **você**.", texto de apoio, busca com o botão "Encontrar" e as garantias, como na seção 5.6. À direita, até 3 cards de profissionais reais da `profissionais_publicos`: os de maior nota (desempate: mais avaliações, depois mais recentes), com foto (`urlDaFoto()`) ou iniciais na cor da categoria, nota e total quando houver avaliação, e link para o perfil. Sem avaliações, mostra os aprovados mais recentes. Sem nenhum profissional, ou com o Supabase fora do ar, mostra a ordem de serviço de exemplo com a etiqueta "Exemplo de serviço". Nenhum dado de contato (telefone, WhatsApp) aparece no card.
- [x] **Critério 4 — Busca do hero:** a busca procura entre as categorias ativas, por nome e descrição e sem diferenciar acento ou maiúscula. Se bater com uma só, vai para `profissionais.html?categoria=<slug>`. Se bater com várias ou nenhuma, vai para `home-cliente.html?busca=<termo>`, que abre já filtrada. Busca vazia vai para `home-cliente.html`. O texto de exemplo do campo é "Ex.: encanador, eletricista".
- [x] **Critério 5 — Demais seções:** "Do que você precisa hoje?" com as categorias ativas do banco (sigla na cor da categoria, link para `profissionais.html?categoria=...` e "Ver todos os serviços" no fim); "Como funciona" com os 3 passos e a ordem de serviço de exemplo etiquetada; "Por que o HelpMe"; "Você é profissional?" levando a `cadastro.html?tipo=profissional`, que abre com "prestar serviços" já marcado; "Sobre nós" em `#sobre`, com um parágrafo sobre o propósito do HelpMe (sem nomes da equipe nem da instituição); e o rodapé. Se as categorias não carregarem, a seção mostra a mensagem de erro com "Tentar de novo", e o resto da página continua funcionando.
- [x] **Critério 6 — Barra de topo:** logo, Início · Serviços · Sobre nós, botão de tema e Entrar (`entrar.html`) + Cadastrar-se para o visitante; menu da conta para quem está logado (sem redirecionar). "Sobre nós" rola suavemente até `#sobre`. Sem JS, a home mostra o texto, as seções estáticas, a marca e o link Entrar.
- [x] **Critério 7 — Movimento e acessibilidade (NFR04/NFR05):** cards clicáveis sobem e ganham borda verde no hover; seções entram com um fade curto uma vez só (`IntersectionObserver`); tudo desligado com `prefers-reduced-motion`. Um só `h1`, títulos em ordem, foco visível, alvos de 44px, sem rolagem horizontal em 360px e contraste aprovado nos dois temas.
- [ ] **Critério 8 — Regressão:** `epic009_telas`, `epic009_tokens`, `sec001_regras`, `sec001_telas` e `debt015_telas` passando com o login em `entrar.html`; `contratacao_telas` com `HELPME_SENHA` (PO).
- [ ] **Critério 9 — Passo do PO no Supabase Auth:** `entrar.html` incluído nos endereços de retorno permitidos (Authentication → URL Configuration), conferido criando uma conta de teste e abrindo o link de confirmação. Até lá, o repasse do Critério 2 cobre o link antigo.

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 1
- **Justificativa do nivel:** página nova e mudança de endereço do login (comportamento observável de UI e navegação). Só lê a view pública que já existe, sem fronteira nova de API e sem migration. Conferida por testes de tela e capturas.
- **US exige Spec governada?** Não. O design está em `docs/superpowers/specs/2026-12-03-redesign-salvia-design.md` (5.5 a 5.7).
- **US exige Contract governado?** Não. Lê `profissionais_publicos` e `categorias`, que já existem e não mudam.
- **Padrao de erro aplicavel:** N/A (erros de carregamento mostrados na tela, como nas outras páginas)
- **BDD previsto:** N/A (teste `us037_home.mjs`)
- **Touch List:** `helpme-app/index.html` (home nova), `helpme-app/entrar.html` (novo, login de hoje), `helpme-app/js/telas/home.js` (novo), `helpme-app/assets/css/home.css` (novo), `helpme-app/js/servicos/sessao.js` (`PAGINA_LOGIN`), `helpme-app/js/telas/auth.js` (`emailRedirectTo` e `?tipo=`), `helpme-app/js/telas/redefinir-senha.js`, `helpme-app/js/telas/cliente.js` (`?busca=`), `helpme-app/js/telas/navegacao.js` (link Sobre nós), links `index.html` → `entrar.html` nas páginas, `supabase/testes/us037_home.mjs` (novo) e ajustes nos testes que abrem o login. Também entrou (registrado no code review de 04/12): a marca e o "Início" sem JS de 15 telas (todas menos o admin) passam a levar ao `index.html` (spec 5.5), com "Voltar para o início" em `entrar.html` e `cadastro.html`; e os mocks de `epic009_telas`/`debt015_telas` e o K24 do `epic009_tokens` (com o `home.css`).

---

## Plano de Testes

- `node supabase/testes/us037_home.mjs`, com o Supabase simulado como nos outros testes de tela:
  - repasse de `index.html?confirmado=1`, `?senha=redefinida`, `?voltar=...` e `#access_token=...` para `entrar.html`, mantendo query e `#`;
  - hero com 3, 1 e 0 profissionais, com e sem avaliação, com e sem foto, e com o Supabase fora do ar;
  - ordem dos cards (nota, depois total, depois data);
  - busca com uma, várias e nenhuma categoria, com acento e em branco;
  - `home-cliente.html?busca=` abre filtrada; `cadastro.html?tipo=profissional` abre com o tipo marcado;
  - visitante e logado na barra de topo; JS desligado;
  - 360px e 1280px nos dois temas; `prefers-reduced-motion`.
- Regressão: `epic009_telas.mjs`, `epic009_tokens.mjs`, `sec001_regras.mjs`, `sec001_telas.mjs` e `debt015_telas.mjs`; `contratacao_telas.mjs` com `HELPME_SENHA` (PO).
- Manual: capturas da home e do `entrar.html` (claro/escuro, 360/1280px) em `docs/tasks/capturas_US-037/`; criar uma conta de teste e abrir o link de confirmação depois do passo do PO.

---

## Tasks (Breakdown)

Ver `docs/tasks/breakdown_US-037.md`.

---

## Notas e Comentarios

- 2026-12-03: rascunho criado pelo `/create-user-story` a partir do design aprovado no brainstorming (seções 5.5 a 5.7) e da linha da US-037 no backlog. Lucas informou que o EPIC-009 foi alinhado com o PO (Bruno).
- 2026-12-03: pontos de esclarecimento resolvidos com o Lucas: Sprint 06; "Sobre nós" só com o propósito; o site sempre abre na home, inclusive para quem está logado.
- 2026-12-03: story aprovada pelo Lucas no Review & Adjust. Breakdown em `docs/tasks/breakdown_US-037.md`.
- 2026-12-04: `/code-review` (ScrumAIDev) da branch: aprovado com ressalvas; achados aplicados (repasse de `type=signup` e `type=recovery`, `aria-live` retirado da vitrine, Touch List e assumptions). Relatório em `docs/tasks/breakdown_US-037.md`.
- 2026-12-03: TASK-001 a 004 feitas na branch `feat/US-037-home-apresentacao` (sobre a `feat/US-036-barra-topo`). Critérios 1 a 7 atendidos; o 8 depende do `contratacao_telas` com `HELPME_SENHA` e o 9 é o passo do PO no Supabase Auth.

---

## Definition of Done Checklist

- [ ] Critérios de aceitação atendidos
- [ ] Testes novos e de regressão passando
- [ ] Capturas antes/depois no PR
- [ ] Code review por quem não escreveu o código
- [ ] `Behavior change` documentado no PR (endereço do login mudou)
- [ ] Passo do PO no Supabase Auth feito
- [ ] Aprovação do Product Owner
