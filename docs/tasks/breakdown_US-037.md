# Task Breakdown: [US-037] Home de apresentação no `index.html` e login em `entrar.html`

**Data:** 2026-12-03
**Participantes:** Lucas dos Santos Felipe (pedido e implementação); Bruno Alves (PO: aceite do EPIC-009, informado pelo Lucas, e passo no Supabase Auth)
**Estimativa total:** 5 pontos
**Nivel ScrumAIDev:** 1
**Spec governada:** N/A (design em `docs/superpowers/specs/2026-12-03-redesign-salvia-design.md`, seções 5.5 a 5.7)
**Contract governado:** N/A (só lê `profissionais_publicos` e `categorias`, que já existem e não mudam)
**Padrao de erro:** N/A
**BDD associado:** N/A (`supabase/testes/us037_home.mjs`)
**Behavior change:** YES (o site abre na home; o login muda para `entrar.html`)
**GitHub Epic Issue:** - (pendente: `gh` não instalado neste PC; publicar com `/publish-github-planning`)
**GitHub Parent US Issue:** - (pendente, idem)
**GitHub Sprint Container:** Milestone Sprint: 06 (a criar no planejamento da Sprint 06)

---

## Pre-Flight de Governanca

- **Origem:** story `docs/stories/US-037_home-apresentacao.md`, aprovada pelo Lucas no Review & Adjust em 03/12.
- **Decisão:** D13. O Lucas informou em 03/12 que o EPIC-009 foi alinhado e aprovado com o PO.
- **Figma:** não há `examples/figma/`. Paridade `estrutural` com o protótipo descrito no design.
- **Fora desta história, de propósito:**
  - redesenho do formulário de login, do cadastro e das outras telas de entrada (US-038). O `entrar.html` leva o login de hoje como está;
  - busca por nome de profissional ou por problema (fora do EPIC-009, conforme o design 5.6);
  - migration (nenhuma).

## Checagem de Principios (condicional)

Aplicável porque o behavior change é YES.

- [x] **Abordagem mais simples:** o login de hoje é movido inteiro para `entrar.html`, e o `index.html` ganha uma home nova. O repasse dos links antigos é um script curto no `<head>` do `index.html`, sem regra de servidor (o app é estático). Os dados vêm da view pública que já existe, pelo mesmo cliente Supabase das outras telas.
- [x] **Alinhada à DoD e ao `AGENTS.md`:** branch `feat/US-037-home-apresentacao`, sem migration e com testes de tela no padrão do projeto.
- [x] **Nenhuma dependência externa nova:** só a supabase-js e as fontes que já estão no app.
- [x] **Touch List:** a da story (não há Spec governada).

**Complexidade Aceita:** nenhum desvio.

---

## Tasks Tecnicas

| Task | O que | Critério de conclusão | Estimativa | Depende de | Status |
|---|---|---|---|---|---|
| TASK-001 | Login em `entrar.html` e repasse dos links antigos | `entrar.html` com o login de hoje; `PAGINA_LOGIN`, `emailRedirectTo`, fim da redefinição e todos os links "Entrar"/"Sair" apontando para ele; `index.html` repassando `?confirmado`, `?senha`, `?voltar` e `#access_token`/`#error` (Critérios 1 e 2); testes de tela que abrem o login ajustados e passando | 1 pt | - | Done |
| TASK-002 | Estrutura e visual da home | `index.html` com a barra de topo e as seções da 5.6 (hero, categorias, Como funciona, Por que, profissional, Sobre nós, rodapé) em `home.css`, só com tokens do `global.css`; ordem de serviço de exemplo etiquetada; usável sem JS (Critérios 5 a 7, parte estática) | 1,5 pt | TASK-001 | Done |
| TASK-003 | Dados reais e busca | `home.js`: até 3 profissionais (ordem nota → total → recente, com foto ou iniciais, sem contato) e os casos sem avaliação, sem profissional e com o Supabase fora do ar; categorias ativas com erro e "Tentar de novo"; busca por categoria; `home-cliente.html?busca=` e `cadastro.html?tipo=profissional` (Critérios 3 a 5) | 1,5 pt | TASK-002 | Done |
| TASK-004 | Movimento, acessibilidade, testes e PR | Hover e fade com `IntersectionObserver`, desligados com `prefers-reduced-motion`; `us037_home.mjs` completo; regressões passando (Critério 8); capturas em `docs/tasks/capturas_US-037/`; PR com o passo do PO no topo (Critério 9) | 1 pt | TASK-003 | Review |

Os testes de cada task entram junto com ela, em `supabase/testes/us037_home.mjs` (escrever o teste, ver falhar, implementar).

## Riscos

| Risco | Impacto | Mitigação |
|---|---|---|
| Link de confirmação de e-mail já enviado aponta para `index.html?confirmado=1` | Médio | O repasse do Critério 2 leva para `entrar.html` mantendo query e `#` |
| Supabase Auth recusa `entrar.html` como endereço de retorno até o passo do PO | Médio | O Supabase cai na Site URL, e o repasse cobre. O passo fica no topo do PR |
| Testes antigos abrem `index.html` esperando o formulário de login | Baixo | Ajustados na TASK-001, antes de mexer na home |
| A 021 ainda não aplicada mudaria a média na view | Baixo | A home só lê `media_notas` e `total_avaliacoes`, que existem na 020 e na 021 com o mesmo nome |

## Notas

- 2026-12-03: breakdown criado depois da aprovação da story. Os resultados entram aqui ao fim de cada task.
- 2026-12-03: a branch foi rebaseada sobre `feat/US-036-barra-topo` (PR aberto), porque a home usa a barra de topo da US-036. Depois do merge da US-036, rebasear sobre a `main`.
- 2026-12-03, TASK-001: `git mv index.html entrar.html`; `PAGINA_LOGIN`, `emailRedirectTo`, fim da redefinição e todos os links Entrar apontam para `entrar.html`. O `index.html` novo tem o repasse no `<head>` (`?confirmado`, `?senha`, `?voltar`, `?code` e `#access_token`/`#error`, com `location.replace`). Testes antigos ajustados (`epic009_telas`: 21 páginas; `sec001_telas` T22 e T-voltar; `debt015_telas` V4; `contratacao_telas`). Resultados: `us037_home` 6/6 (L1 a L6), `epic009_tokens` 47/47, `epic009_telas` 15/15, `sec001_regras` 47/47, `sec001_telas` 45/45, `debt015_telas` 12/12.
- 2026-12-03, TASK-002: `index.html` com hero (busca GET para `home-cliente.html?busca=` sem JS e ordem de serviço de exemplo), categorias, Como funciona, Por que o HelpMe, chamada para profissionais, Sobre nós (`#sobre`) e rodapé; `home.css` só com tokens (incluído no K24 do `epic009_tokens`). Menu: Início → `index.html`, Serviços → `home-cliente.html` (todos) e Sobre nós → `index.html#sobre` (só visitante); link com `#` nunca é a página atual. Marca e "Início" sem JS de todas as telas (menos o admin) levam ao `index.html`. `epic009_telas` T09 volta a esperar Início · Serviços · Sobre nós. Resultados: `us037_home` 10/10 (L1 a L6, H1 a H4); regressão sem falha.
- 2026-12-03, TASK-003: `home.js` com até 3 profissionais (consulta só com id, nome, local, categorias, nota, total, foto e data: sem contato; ordem nota → total → recente no banco e de novo no front), "Novo no HelpMe" sem avaliação, exemplo mantido sem profissional ou com erro; categorias ativas com carregando, erro e "Tentar de novo"; busca por categoria (uma → lista, várias/nenhuma/sem lista → `home-cliente.html?busca=`). `cliente.js` lê `?busca=` (até 100 caracteres) e `auth.js` marca `?tipo=profissional|cliente` no cadastro. Mock do `epic009_telas` e do `debt015_telas` devolve `[]` quando o cenário não define a view (a home agora consulta). Resultados: `us037_home` 20/20 (L1 a L6, H1 a H4, D1 a D8); `epic009_telas` 15/15; `debt015_telas` 12/12; `epic009_tokens` 47/47; `sec001_regras` 47/47; `sec001_telas` 45/45.
- 2026-12-03, TASK-004: fade das seções por `IntersectionObserver`, uma vez só; a classe `com-revelar` entra no `<head>` (para não piscar), com rede de segurança de 3 s se o `home.js` não carregar; transição só na entrada; tudo desligado com `prefers-reduced-motion` (cards retos, sem rolagem suave). Achados dos testes e corrigidos: o giro dos cards usava `:nth-child` e pegava o exemplo escondido (agora `:nth-of-type`); no celular o selo "Verificado" espremia o card (some abaixo de 480px). Capturas (página inteira, 1280 e 360px, claro e escuro) em `docs/tasks/capturas_US-037/`; o "antes" do `index.html` (login antigo) está em `docs/tasks/capturas_US-036/depois_index_*.png`.

## Resultados dos testes (2026-12-03)

| Teste | Resultado |
|---|---|
| `us037_home.mjs` (L1 a L6, H1 a H4, D1 a D8, M1 a M4) | 25/25, estável em duas rodadas |
| `epic009_tokens.mjs` (com o `home.css` no K24) | 47/47 |
| `epic009_telas.mjs` | 15/15 |
| `sec001_regras.mjs` | 47/47 |
| `sec001_telas.mjs` | 45/45 |
| `debt015_telas.mjs` | 12/12 |
| `contratacao_telas.mjs` | Fica com o PO (`HELPME_SENHA`); ajustado para `entrar.html` e com a sintaxe conferida |
