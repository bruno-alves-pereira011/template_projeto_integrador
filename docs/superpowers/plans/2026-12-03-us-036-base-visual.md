# US-036 — Base visual (EPIC-009) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trocar a base visual do HelpMe para a paleta Sálvia & Terracota nos dois temas: fontes novas, logo "helpme.", botão de tema com preferência salva e barra de topo no lugar da barra lateral nas páginas de diretório. Depois disso, as 20 telas já aparecem na identidade nova.

**Architecture:**
- O `global.css` continua sendo a fonte única de tokens. Os **nomes atuais das variáveis são mantidos**, e só os valores mudam: assim todo o CSS existente repinta sem reescrever regras. Entram tokens novos para superfície, apoio (terracota) e sombras, e um bloco `:root[data-tema="escuro"]`.
- Um `js/servicos/tema.js` síncrono no `<head>` aplica o tema antes da pintura e liga os botões `[data-tema-botao]`.
- A barra de topo reaproveita os ganchos do `navegacao.js` (`[data-menu-papel]`, `[data-menu-conta]`, `.menu-item`, `#btn-sair`), dos quais os testes já dependem.

**Tech Stack:**
- HTML, CSS e JS clássicos (sem build);
- Google Fonts (Bricolage Grotesque e Figtree);
- testes em Node 22: `node:test` não é usado, os scripts seguem o padrão `check()` de `supabase/testes/*.mjs`;
- Chrome/Edge sem janela via CDP para os testes de tela.

**Spec:** `docs/superpowers/specs/2026-12-03-redesign-salvia-design.md` (seções 5.1 a 5.5, 5.7, 5.8 e a linha US-036 da seção 6).

## Global Constraints

- Sem framework, build ou biblioteca nova. Fontes só pelo `<link>` do Google Fonts no `<head>`.
- Texto do banco sempre por `textContent`. `innerHTML` só com marcação fixa do próprio arquivo.
- Contraste: texto ≥ 4,5:1; componentes, bordas de campo e foco ≥ 3:1, **nos dois temas**.
- Alvos de toque ≥ 44×44px. Nenhuma rolagem horizontal em 360px. Foco sempre visível.
- Toda animação e transição desligada com `prefers-reduced-motion: reduce`.
- Estado nunca só pela cor. Card que não é link não reage ao hover.
- Ids das telas não mudam. Classes `menu-item`, `menu-sair`, `ativo` e os atributos `data-menu-papel`, `data-menu-conta`, `data-sair-para` e `data-voltar-historico` continuam com o mesmo papel.
- Chave do `localStorage`: `helpme-tema`. Valores: `'claro'` ou `'escuro'`. Atributo: `<html data-tema="claro|escuro">`.
- Paleta (claro / escuro):
  - verde: `#2f6b4f` / `#8cc5a5`;
  - verde escuro: `#24543e` / `#a9d4bb`;
  - verde claro: `#e6ede7` / `#23312a`;
  - texto sobre verde: `#ffffff` / `#13221a`;
  - terracota: `#b4532a` / `#e0946f`;
  - terracota claro: `#f6e4da` / `#3a2a22`;
  - texto sobre terracota claro: `#5c2510` / `#f2c4ac`;
  - fundo: `#f6f3ec` / `#171815`;
  - superfície: `#fffdf8` / `#1f201c`;
  - superfície 2: `#efeae0` / `#262722`;
  - tinta: `#22211e` / `#ece8de`;
  - grafite: `#5f5b52` / `#b3ad9f`;
  - borda decorativa: `#e4dfd3` / `#34352f`;
  - borda de componente: `#c9c2b2` / `#4a4b43` (borda de **campo** precisa ≥ 3:1: usar `#8f887a` / `#77786d` se a de componente não passar);
  - estrela: `#a3501a` / `#e6a86a`.
- Fontes: títulos `'Bricolage Grotesque'` (600, 700, 800); texto `'Figtree'` (400, 500, 600, 700). URL única:
  `https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Figtree:wght@400;500;600;700&display=swap`
- Logo: palavra `helpme` em minúsculas, Bricolage 800, cor tinta, seguida de `.` terracota. Ícone: "h" + ponto terracota sobre quadrado verde de raio 13 (viewBox 48), **em caminho SVG**, sem `<text>`.
- Mensagens e comentários em português do Brasil.

## Review Focus

1. **Tema salvo inválido ou `localStorage` bloqueado** (modo privado, valor `"azul"`): a página abre no tema do sistema, sem erro de JS. Teste T07 na Task 3.
2. **Troca de tema com a página já carregada:** os componentes pintados por JS (sigla de categoria via `pintarSigla()`, estrelas, selos) continuam legíveis no escuro. Teste T12 na Task 4, rodando nas páginas de diretório no escuro.
3. **Visitante no celular abre o ☰ e navega por teclado:** Esc fecha, o foco volta para o botão e o Tab não sai do painel aberto. Teste T10 na Task 4.
4. **Cliente logado no celular:** a barra de abas embaixo continua (US-032) e não cobre o conteúdo nem o rodapé. Teste T11 na Task 4.
5. **Página aberta sem JS ou com o Supabase fora do ar:** a barra de topo mostra o fallback do HTML (logo, Início e Entrar) e não quebra o layout. Teste T09 na Task 4 (`supabaseClient` ausente).

---

## Estrutura de arquivos

| Arquivo | Responsabilidade | Ação |
|---|---|---|
| `helpme-app/assets/css/global.css` | Tokens claro e escuro, fontes, base de botões, campos e foco, `.marca`, `.botao-tema` | Modificar |
| `helpme-app/assets/css/topo.css` | Barra de topo, menu ☰ do celular e barra de abas do logado na barra de topo | Criar |
| `helpme-app/assets/css/dashboard.css`, `auth.css`, `contratacao.css`, `admin.css` | Trocar os hex e `rgba` soltos por tokens; remover as regras da barra lateral que deixam de ser usadas nas 4 páginas de diretório (a lateral continua no admin) | Modificar |
| `helpme-app/js/servicos/tema.js` | `HelpMeTema` e aplicação antes da pintura | Criar |
| `helpme-app/js/telas/navegacao.js` | Links e conta na barra de topo; Entrar + Cadastrar-se para o visitante; menu ☰; classe `com-abas` | Modificar |
| `helpme-app/assets/img/icone.svg`, `logo.svg`, `icone-180.png` | Ícone (favicon/app) e marca para uso externo | Criar (o `logo.jpg` sai) |
| As 20 páginas `helpme-app/*.html` | Fontes, `tema.js` no `<head>`, favicon e marca nova; barra de topo nas 4 de diretório; botão de tema nas outras | Modificar |
| `supabase/testes/epic009_tokens.mjs` | Contraste dos pares de tokens nos dois temas; nenhum hex fora do `global.css` | Criar |
| `supabase/testes/epic009_telas.mjs` | Tema, marca, barra de topo, menu ☰, 360px nos dois temas | Criar |
| `supabase/testes/gerar_icone_png.mjs` | Gera o `icone-180.png` a partir do `icone.svg` (Chrome sem janela) | Criar |
| `docs/…` | EPIC-009, D13, US-036, breakdown, `DESIGN.md` | Criar/Modificar |

---

### Task 0: Rastreio no ScrumAIDev

**Files:**
- Modify: `docs/product_backlog.md` (EPIC-009 na lista de épicos; US-036 a US-041 no backlog; rastreabilidade)
- Modify: `docs/DECISOES.md` (linha D13: paleta Sálvia & Terracota, fontes, logo e tema; substitui a paleta da US-035; **falta o aceite do PO**)
- Create: `docs/stories/US-036_base-visual.md` (template das stories existentes, por exemplo `US-035_paleta-azul-limao.md`; critérios = as Tasks 1 a 4 deste plano; Behavior change YES)
- Create: `docs/tasks/breakdown_US-036.md` (padrão de `breakdown_DEBT-017.md`; tasks = Tasks 1 a 4)
- Modify: `docs/sprints/sprint_planning_05.md` (anotação: US-036 entra se o PO antecipar; as demais na Sprint 06)

- [ ] **Step 1:** criar a branch `feat/US-036-base-visual` a partir da `origin/main` atualizada e trazer o commit do design (`git cherry-pick` do commit `docs(EPIC-009): design…` da branch `docs/EPIC-009-reformulacao-visual`).
- [ ] **Step 2:** escrever os documentos acima. As stories US-037 a US-041 entram só como linhas do backlog, com uma frase cada, tirada da seção 6 do spec.
- [ ] **Step 3: Commit** — `docs(US-036): EPIC-009, D13, story e breakdown da base visual [US-036]`

### Task 1: Tokens Sálvia nos dois temas e contraste

**Files:**
- Create: `supabase/testes/epic009_tokens.mjs`
- Modify: `helpme-app/assets/css/global.css` (bloco `:root` e novo `:root[data-tema="escuro"]`)

**Interfaces:**
- Produces:
  - **variáveis que já existem**, com valores novos: `--cor-primaria` (verde), `--cor-primaria-escura`, `--cor-primaria-clara`, `--cor-primaria-borda`, `--cor-destaque` (passa a ser o verde, sem limão), `--cor-destaque-hover`, `--cor-destaque-texto`, `--cor-destaque-borda`, `--cor-fundo` (fundo creme), `--cor-branco` (superfície), `--cor-borda`, `--cor-borda-campo`, `--cor-texto`, `--cor-texto-suave`, `--cor-placeholder`, `--cor-via-amarela` (terracota claro), `--cor-via-amarela-borda`, estados `--cor-*-fundo`/`--cor-*-texto`, `--cor-estrela`, `--cor-whatsapp`, `--fonte-titulo`, `--fonte-texto`, `--sombra-card`, `--sombra-botao`, `--sombra-botao-apertado`, `--anel-foco-campo`;
  - **variáveis novas:** `--cor-superficie`, `--cor-superficie-2`, `--cor-sobre-primaria` (texto sobre verde), `--cor-apoio` (terracota), `--cor-apoio-clara`, `--cor-apoio-texto`, `--sombra-flutuante` (`0 18px 36px -22px …`), `--raio` = 10px, `--raio-card` = 16px, `--raio-destaque` = 24px.
  - `--cor-branco` continua existindo como **superfície**, porque o CSS atual a usa como fundo de card. No escuro ela vale `#1f201c`. Comentário no token explica.

- [ ] **Step 1: Write the failing test** `supabase/testes/epic009_tokens.mjs`:
  - lê o `global.css`, extrai as variáveis de `:root` e de `:root[data-tema="escuro"]` (regex simples sobre `--nome: #hex;`);
  - calcula o contraste WCAG (luminância relativa).

  Checks:

  ```js
  // pares [texto, fundo, mínimo] conferidos nos DOIS temas
  const PARES = [
    ['--cor-texto', '--cor-fundo', 4.5], ['--cor-texto', '--cor-superficie', 4.5],
    ['--cor-texto-suave', '--cor-fundo', 4.5], ['--cor-texto-suave', '--cor-superficie', 4.5],
    ['--cor-placeholder', '--cor-superficie', 4.5],
    ['--cor-sobre-primaria', '--cor-primaria', 4.5], ['--cor-sobre-primaria', '--cor-primaria-escura', 4.5],
    ['--cor-primaria', '--cor-fundo', 4.5], ['--cor-primaria', '--cor-superficie', 4.5],
    ['--cor-primaria-escura', '--cor-primaria-clara', 4.5],
    ['--cor-apoio', '--cor-fundo', 4.5], ['--cor-apoio-texto', '--cor-apoio-clara', 4.5],
    ['--cor-estrela', '--cor-superficie', 4.5],
    ['--cor-borda-campo', '--cor-superficie', 3], ['--cor-primaria', '--cor-superficie', 3],
    ['--cor-alerta-texto', '--cor-alerta-fundo', 4.5], ['--cor-erro-texto', '--cor-erro-fundo', 4.5],
    ['--cor-ok-texto', '--cor-ok-fundo', 4.5], ['--cor-info-texto', '--cor-info-fundo', 4.5],
    ['--cor-neutro-texto', '--cor-neutro-fundo', 4.5], ['--cor-branco', '--cor-whatsapp', 4.5]
  ];
  // K01..K21 (claro) e E01..E21 (escuro): cada par >= mínimo
  // K22: todo token de cor do :root existe também no bloco escuro (mesmo conjunto de nomes)
  // K23: nenhum '#bafc00' / '#d0ff4d' (limão) no global.css
  // K24: nenhum hex nem rgba( fora de comentário em dashboard.css, auth.css, contratacao.css, admin.css, topo.css
  ```

  No escuro, `--cor-branco` vale a superfície escura e o WhatsApp precisa de texto claro. Use `--cor-sobre-whatsapp` se o par K21 não fechar, e adicione esse token.
- [ ] **Step 2: Run** `node supabase/testes/epic009_tokens.mjs`. Expected: FALHOU em vários (bloco escuro inexistente, K24 com hex soltos).
- [ ] **Step 3:** reescrever o `:root` com os valores do Global Constraints, criar o `:root[data-tema="escuro"]` e adicionar `color-scheme: light` / `color-scheme: dark` para os controles nativos. Trocar os hex e `rgba` soltos dos outros 4 CSS por tokens (sombras viram `--sombra-*`; a sombra do escuro usa `rgba(0,0,0,…)` mais forte). `body` usa `background: var(--cor-fundo)`.
- [ ] **Step 4: Run** `node supabase/testes/epic009_tokens.mjs`. Expected: todos PASSOU.
- [ ] **Step 5: Run** a regressão `node supabase/testes/sec001_telas.mjs` e `node supabase/testes/debt015_telas.mjs`. Expected: 45/45 e 12/12.
- [ ] **Step 6: Commit** — `feat(ui): tokens Sálvia & Terracota claro e escuro, sem cor solta fora do global.css [US-036]`

### Task 2: Fontes e marca "helpme." em todas as páginas

**Files:**
- Create: `helpme-app/assets/img/icone.svg`, `helpme-app/assets/img/logo.svg`, `supabase/testes/gerar_icone_png.mjs`, `helpme-app/assets/img/icone-180.png`
- Delete: `helpme-app/assets/img/logo.jpg` (antes, `grep` para confirmar que nada o usa)
- Modify: as 20 páginas (`<link>` de fontes, favicon, marca no lugar de `.logo-icone` + "HelpMe"); `global.css` (`--fonte-titulo`, `--fonte-texto`, `.marca`)
- Test: `supabase/testes/epic009_telas.mjs` (criado aqui, com o servidor e o CDP copiados de `debt015_telas.mjs`)

**Interfaces:**
- Produces:
  - marcação da marca:

    ```html
    <a class="marca" href="home-cliente.html" aria-label="HelpMe, página inicial">
        <span class="marca-nome">helpme</span><span class="marca-ponto" aria-hidden="true">.</span>
    </a>
    ```

    No admin, o `href` é `admin.html`. Nas telas de cartão, a marca fica onde hoje está o `.logo`;
  - no `<head>` de toda página: `<link rel="icon" href="assets/img/icone.svg" type="image/svg+xml">` e `<link rel="apple-touch-icon" href="assets/img/icone-180.png">`;
  - `.marca` em `global.css`: Bricolage 800, `--cor-texto`, ponto em `--cor-apoio`, altura de alvo ≥ 44px.

- [ ] **Step 1: Write the failing test** em `epic009_telas.mjs`. Para cada uma das 20 páginas, abrir e conferir:
  - T01: há `link[rel=icon][href$="icone.svg"]`;
  - T02: há `.marca` com `textContent.trim() === 'helpme.'` e `aria-label`;
  - T03: `getComputedStyle(document.body).fontFamily` começa com `Figtree` e o de `h1`, se houver, com `"Bricolage Grotesque"`;
  - T04: nenhuma referência a `Plus Jakarta` no HTML;
  - T05: `assets/img/icone.svg` não contém `<text`.
- [ ] **Step 2: Run** `node supabase/testes/epic009_telas.mjs`. Expected: T01 a T05 FALHOU.
- [ ] **Step 3:** desenhar `icone.svg` (viewBox 0 0 48 48: `rect` rx 13 em `#2f6b4f`; "h" em caminho `#fffdf8` com a haste e o ombro da Bricolage 800; círculo r≈4 em `#e0946f` à direita, na linha de base). `logo.svg` = palavra em caminho + ponto. Trocar a marca e as fontes nas 20 páginas. `gerar_icone_png.mjs` abre o SVG em 180×180 no Chrome sem janela e salva o PNG com `Page.captureScreenshot`.
- [ ] **Step 4: Run** `node supabase/testes/gerar_icone_png.mjs` (Expected: `icone-180.png` com 180×180) e depois `node supabase/testes/epic009_telas.mjs` (Expected: T01 a T05 PASSOU).
- [ ] **Step 5: Run** a regressão (`sec001_telas`, `debt015_telas`). Expected: sem falha.
- [ ] **Step 6: Commit** — `feat(ui): marca helpme., ícone e fontes Bricolage + Figtree em todas as telas [US-036]`

### Task 3: Tema claro/escuro com botão e preferência salva

**Files:**
- Create: `helpme-app/js/servicos/tema.js`
- Modify: as 20 páginas (`<script src="js/servicos/tema.js"></script>` como **primeiro** elemento depois do `<meta charset>` e do viewport; botão de tema conforme a Task 4 ou a regra abaixo)
- Modify: `global.css` (`.botao-tema`)
- Test: `supabase/testes/epic009_telas.mjs`

**Interfaces:**
- Produces: global `HelpMeTema = { atual(): 'claro'|'escuro', definir(tema: 'claro'|'escuro'): void, alternar(): 'claro'|'escuro' }`.
  - **Ao carregar** (síncrono, no `<head>`): lê `localStorage['helpme-tema']`. Se for `'claro'` ou `'escuro'`, usa esse valor; se não, usa `matchMedia('(prefers-color-scheme: dark)')`. Grava em `document.documentElement.dataset.tema`. Ler ou gravar o `localStorage` fica em `try/catch` (modo privado).
  - **Sem escolha salva**, ouve a mudança do sistema e acompanha.
  - **No `DOMContentLoaded`**, todo `[data-tema-botao]` recebe:
    - o ícone (lua no claro, sol no escuro, SVG fixo do arquivo);
    - o `aria-label` "Mudar para o tema escuro" ou "Mudar para o tema claro";
    - `aria-pressed` igual a `'true'` no escuro;
    - o clique, que chama `alternar()`, salva e atualiza todos os botões.
- Botão nas páginas **sem** barra de topo (telas de cartão e admin): `<button type="button" class="botao-tema" data-tema-botao></button>`.
  - Telas de cartão: dentro do cabeçalho do cartão, ao lado da marca.
  - Admin: no rodapé da barra lateral, acima do "Sair".

- [ ] **Step 1: Write the failing tests** em `epic009_telas.mjs`, abrindo `home-cliente.html` e `index.html`:
  - T06: com `Emulation.setEmulatedMedia` `prefers-color-scheme: dark` e `localStorage` vazio → `dataset.tema === 'escuro'` já no primeiro `Runtime.evaluate` depois de `Page.navigate` com `document.readyState !== 'complete'` (ou seja, aplicado no `<head>`);
  - T07: `localStorage['helpme-tema'] = 'azul'` → segue o sistema e não há exceção;
  - T08: o clique em `[data-tema-botao]` muda `dataset.tema`, o `aria-label` e grava `helpme-tema`. Ao navegar para outra página, o tema se mantém;
  - T08b: o fundo do `body` no escuro é `rgb(23, 24, 21)` (`#171815`).
- [ ] **Step 2: Run.** Expected: T06 a T08b FALHOU.
- [ ] **Step 3:** implementar `tema.js` (IIFE; aplica na hora e liga os botões no `DOMContentLoaded`). `.botao-tema` com 44×44, borda `--cor-borda` e foco visível. Pôr o botão nas telas de cartão e no admin.
- [ ] **Step 4: Run.** Expected: T06 a T08b PASSOU; regressão sem falha.
- [ ] **Step 5: Commit** — `feat(ui): tema claro e escuro com botão e preferência salva [US-036]`

### Task 4: Barra de topo nas páginas de diretório

**Files:**
- Create: `helpme-app/assets/css/topo.css`
- Modify: `home-cliente.html`, `profissionais.html`, `profissional.html`, `contratacoes.html` (a `<aside class="sidebar">` vira a barra de topo; essas 4 páginas passam a carregar `topo.css`)
- Modify: `helpme-app/js/telas/navegacao.js`
- Modify: `dashboard.css` (o layout `body.painel` dessas páginas deixa de reservar 240px à esquerda; as regras de `.sidebar` ficam só para o admin, que carrega `admin.css`; mover para lá o que só o admin usa)
- Test: `supabase/testes/epic009_telas.mjs`

**Interfaces:**
- Consumes: `.marca` (Task 2), `[data-tema-botao]` (Task 3), `ITENS_MENU`, `PAGINA_LOGIN` e `montarNavegacao` (existentes).
- Produces: marcação da barra (igual nas 4 páginas; o que está dentro do `<nav>` é o fallback sem JS):

  ```html
  <header class="topo">
    <div class="topo-conteudo">
      <a class="marca" href="home-cliente.html" aria-label="HelpMe, página inicial">…</a>
      <nav class="topo-links" id="menu-principal" data-menu-papel aria-label="Principal">
        <a href="home-cliente.html" class="menu-item">Início</a>
      </nav>
      <div class="topo-acoes">
        <button type="button" class="botao-tema" data-tema-botao></button>
        <a href="index.html" class="menu-item menu-sair" data-menu-conta>Entrar</a>
        <button type="button" class="botao-menu" data-menu-abrir aria-controls="menu-principal" aria-expanded="false" aria-label="Abrir menu"></button>
      </div>
    </div>
  </header>
  ```

  - `navegacao.js`, `ITENS_MENU`: o item "Início" ganha o irmão `{ texto: 'Serviços', curto: 'Serviços', icone: 'servicos', papeis: ['todos'], href: () => 'home-cliente.html' }`. "Sobre nós" **não** entra nesta história, porque a âncora `#sobre` só existe a partir da US-037. Ícone `servicos`: traço simples de grade 2×2 ou maleta, fixo no arquivo.
  - `criarConta(info)` para o **visitante** devolve `<div class="topo-conta" data-menu-conta>` com:
    - `<a class="menu-item menu-sair" href=PAGINA_LOGIN>Entrar</a>`;
    - `<a class="btn btn-escuro" href="cadastro.html">Cadastrar-se</a>`.

    Para quem está logado, continua o `#btn-sair`. Os demais itens do papel já vêm do `ITENS_MENU`.
  - `aplicar(info)` põe `document.body.classList.toggle('com-abas', info.papel === 'cliente' || info.papel === 'profissional')`.
  - Novo `ligarMenuCelular()`, chamado uma vez:
    - o `[data-menu-abrir]` alterna `aria-expanded` e a classe `topo--aberto` no `.topo`;
    - Esc fecha e devolve o foco ao botão;
    - com o menu aberto, Tab e Shift+Tab ficam presos nos links do painel, na conta e no botão;
    - clique fora fecha.
  - **CSS (`topo.css`):**
    - barra com `position: sticky; top: 0`, altura 68px, fundo `--cor-superficie` e sombra discreta;
    - abaixo de 860px, `.topo-links` e `.topo-conta` viram o painel que desce;
    - em `body.com-abas`, abaixo de 760px, `.topo-links` vira a barra de abas fixa embaixo (regras da US-032 vindas do `dashboard.css`, com o `data-curto`), e o `[data-menu-abrir]` some.

- [ ] **Step 1: Write the failing tests** em `epic009_telas.mjs`:
  - T09: `home-cliente.html` com o Supabase simulado como visitante (sem sessão) → os links do `[data-menu-papel]` são `['Início','Serviços']`, a `[data-menu-conta]` tem "Entrar" (`href` = `index.html`) e "Cadastrar-se" (`href` = `cadastro.html`), não há `.sidebar` na página e não há exceção. Repetir com `supabaseClient` indefinido (Supabase fora do ar) → fica o fallback do HTML (Início e Entrar) e não há exceção;
  - T10: em 360px → `.topo-links` não aparece, o clique em `[data-menu-abrir]` abre (`aria-expanded="true"` e os links aparecem), Tab 10 vezes mantém o `document.activeElement` dentro do `.topo` e Esc fecha com o foco de volta no botão;
  - T11: sessão de cliente simulada (como em `contratacao_telas.mjs`) em 360px → `body.com-abas`, a barra de abas está fixa embaixo com ≥ 44px de altura, e o último elemento do `main` não fica coberto (`main` com `padding-bottom` ≥ altura da barra);
  - T12: para as 4 páginas de diretório e para `index.html`, `cadastro.html`, `servico-andamento.html` e `admin.html`, nos **dois temas**, em 360px e 1280px → `scrollWidth <= innerWidth` e nenhum `button, a.btn, a.menu-item, .botao-tema` visível com menos de 44px de altura.
- [ ] **Step 2: Run.** Expected: T09 a T12 FALHOU.
- [ ] **Step 3:** implementar a marcação nas 4 páginas, o `topo.css`, as mudanças do `navegacao.js` e a limpeza do `dashboard.css`.
- [ ] **Step 4: Run** `epic009_telas.mjs`. Expected: T01 a T12 PASSOU.
- [ ] **Step 5: Run** a regressão: `sec001_regras`, `sec001_telas`, `debt015_telas` e, se houver `HELPME_SENHA`, `contratacao_telas` (os seletores `[data-menu-papel] .menu-item` e `#btn-sair` continuam válidos). Expected: sem falha. Sem `HELPME_SENHA`, registrar no breakdown que fica com o PO.
- [ ] **Step 6: Commit** — `feat(ui): barra de topo nas páginas de diretório, com menu do celular e abas do logado [US-036]`

### Task 5: DESIGN.md, capturas e PR

**Files:**
- Modify: `docs/DESIGN.md` (reescrito a partir das seções 5.1 a 5.8 do spec; mantém o formato com frontmatter de tokens do `/impeccable`); `.impeccable/design.json` (tokens novos)
- Modify: `docs/tasks/breakdown_US-036.md` (resultados), `docs/stories/US-036_base-visual.md` (Status: Review), `docs/product_backlog.md`
- Create: capturas antes e depois (1280px e 360px, claro e escuro) de `home-cliente`, `profissional`, `index`, `servico-andamento` e `admin`, geradas pelo próprio `epic009_telas.mjs` com `CAPTURAS=1` em `docs/tasks/capturas_US-036/`

- [ ] **Step 1:** reescrever o `DESIGN.md` e o `design.json`.
- [ ] **Step 2: Run** todos os testes:
  - `node supabase/testes/epic009_tokens.mjs`;
  - `node supabase/testes/epic009_telas.mjs`;
  - `node supabase/testes/sec001_regras.mjs`;
  - `node supabase/testes/sec001_telas.mjs`;
  - `node supabase/testes/debt015_telas.mjs`.

  Expected: todos passando; anotar os números no breakdown.
- [ ] **Step 3:** gerar as capturas (`CAPTURAS=1 node supabase/testes/epic009_telas.mjs`) e conferir a olho: nada sobreposto e as siglas de categoria legíveis no escuro.
- [ ] **Step 4: Commit** — `docs(US-036): DESIGN.md Sálvia & Terracota, capturas e resultados [US-036]`
- [ ] **Step 5:** push e script de PR/issue para o Lucas rodar, no mesmo formato do `publicar_DEBT-017.ps1` (UTF-8 com BOM): issue `[US-036]` com o rótulo `user-story` e PR com Behavior change YES, as capturas e o pedido de aceite da D13.
