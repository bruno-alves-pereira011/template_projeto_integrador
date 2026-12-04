---
name: HelpMe
description: Diretório de profissionais de serviços residenciais verificados, com contato direto e o serviço registrado como uma ordem de serviço. Sálvia & Terracota, com tema claro e escuro.
colors:
  salvia: "#2f6b4f"
  salvia-escuro: "#24543e"
  salvia-claro: "#e6ede7"
  salvia-borda: "#b9cfc0"
  sobre-salvia: "#ffffff"
  terracota: "#b0502a"
  terracota-claro: "#f6e4da"
  sobre-terracota-claro: "#5c2510"
  papel-creme: "#f6f3ec"
  superficie: "#fffdf8"
  superficie-2: "#efeae0"
  tinta: "#22211e"
  grafite: "#5f5b52"
  placeholder: "#6c675d"
  contorno-campo: "#8f887a"
  risco: "#e4dfd3"
  estrela: "#a3501a"
  whatsapp: "#1b6e3f"
  perigo: "#b3402a"
  alerta-fundo: "#fbefdf"
  alerta-texto: "#6b3a12"
  erro-fundo: "#fbeae6"
  erro-texto: "#8e2a20"
  ok-fundo: "#e3efe6"
  ok-texto: "#1f5e3a"
  info-fundo: "#e4eaf1"
  info-texto: "#26466e"
  neutro-fundo: "#ece8df"
  neutro-texto: "#48443c"
  escuro-salvia: "#8cc5a5"
  escuro-salvia-escuro: "#a9d4bb"
  escuro-salvia-claro: "#23312a"
  escuro-sobre-salvia: "#13221a"
  escuro-terracota: "#e0946f"
  escuro-terracota-claro: "#3a2a22"
  escuro-fundo: "#171815"
  escuro-superficie: "#1f201c"
  escuro-superficie-2: "#262722"
  escuro-tinta: "#ece8de"
  escuro-grafite: "#b3ad9f"
  escuro-contorno-campo: "#77786d"
  escuro-risco: "#34352f"
  escuro-estrela: "#e6a86a"
typography:
  display:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 1.2rem + 2vw, 2.5rem)"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 1.2rem + 1.4vw, 2.1rem)"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "1.05rem"
    fontWeight: 700
    lineHeight: 1.25
  body:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "0.9rem"
    fontWeight: 600
    lineHeight: 1.4
  marca:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.035em"
rounded:
  sm: "10px"
  card: "16px"
  destaque: "24px"
  pill: "999px"
spacing:
  xs: "0.5rem"
  sm: "0.75rem"
  md: "1rem"
  lg: "1.25rem"
  xl: "1.5rem"
components:
  button-primary:
    backgroundColor: "{colors.salvia}"
    textColor: "{colors.sobre-salvia}"
    rounded: "{rounded.sm}"
    padding: "0.75rem 1.25rem"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.salvia-escuro}"
    textColor: "{colors.sobre-salvia}"
  button-outline:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.salvia-escuro}"
    rounded: "{rounded.sm}"
    padding: "0.75rem 1.25rem"
    height: "44px"
  button-theme:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.pill}"
    height: "44px"
    width: "44px"
  button-contact:
    rounded: "{rounded.sm}"
    padding: "0.8rem 1.25rem"
    height: "56px"
  input:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.sm}"
    padding: "0.75rem 0.9rem"
  card:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.card}"
    padding: "1.1rem"
  chip:
    backgroundColor: "{colors.salvia-claro}"
    textColor: "{colors.salvia-escuro}"
    rounded: "{rounded.pill}"
    padding: "0.3rem 0.7rem 0.3rem 0.3rem"
  top-bar:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.tinta}"
    height: "68px"
---

# Design System: HelpMe

## Overview

**Creative North Star: "O Talão de Serviço"**

O HelpMe trata cada contratação como o talão de ordem de serviço que encanadores, eletricistas e chaveiros usam no balcão e na obra: um número, etapas que avançam, linhas de formulário, a via de cópia que fica com o cliente e o carimbo de "Concluído". Esse objeto organiza a interface.

A identidade é **Sálvia & Terracota** (D13, EPIC-009): um verde-sálvia calmo para agir e um terracota quente como apoio, sobre papel creme. É uma plataforma de contratação moderna, minimalista e elegante, sem "cara de IA": nada neon, nada de degradê roxo, nada de vidro decorativo. O clima é **confiável, direto e acolhedor**. Confiável porque o que a tela afirma vem do banco (o selo "Verificado" existe porque todo perfil público foi aprovado). Direto porque o caminho até falar com um profissional é curto, mesmo no celular. Acolhedor porque o papel é quente, os cantos são suaves e o texto trata a pessoa por "você".

O app tem **tema claro e escuro**. O escuro é grafite quente (nunca preto puro), com o verde e o terracota clareados para manter o contraste.

**Key Characteristics:**
- Fundo papel creme (`#f6f3ec`), superfícies quase brancas (`#fffdf8`) e texto em tinta quente (`#22211e`).
- Verde-sálvia (`#2f6b4f`) na ação principal, nos links, no foco e nas palavras de destaque; terracota só como apoio (o ponto da marca, o bloco de orçamento).
- Títulos em Bricolage Grotesque e texto em Figtree.
- Componentes táteis: botões com 44px ou mais que afundam ao pressionar; sombras longas e suaves.
- O talão (etapas, ficha com linhas, via de cópia, carimbo) é a assinatura das telas de serviço.
- Estado nunca só pela cor: o texto sempre diz o estado.

## Colors

Todas as cores moram em `helpme-app/assets/css/global.css`, no `:root` (claro) e em `:root[data-tema="escuro"]`. Nenhuma cor solta fora dele (conferido por `supabase/testes/epic009_tokens.mjs`, que também mede o contraste dos pares nos dois temas).

### Primary
- **Sálvia** (`--cor-primaria`, #2f6b4f / escuro #8cc5a5): botão principal, links, foco, etapas feitas, item ativo do menu e palavras de destaque dos títulos. Texto branco sobre ele: 6,3:1.
- **Sálvia Escuro** (`--cor-primaria-escura`, #24543e / escuro #a9d4bb): hover do botão principal e texto verde sobre fundos claros (chips, selo "Verificado", item ativo).
- **Sálvia Claro** (`--cor-primaria-clara`, #e6ede7 / escuro #23312a) e **Borda Sálvia** (#b9cfc0 / escuro #3d5a4a): fundo e contorno de chips, selos e item ativo; também a seleção de texto.

### Secondary
- **Terracota** (`--cor-apoio`, #b0502a / escuro #e0946f): o ponto da marca "helpme." e detalhes de apoio. O spec pedia #b4532a, que dá 4,497:1 no creme; um tom abaixo fecha AA.
- **Terracota Claro** (`--cor-apoio-clara`, #f6e4da / escuro #3a2a22) com texto **#5c2510** / escuro #f2c4ac: o bloco de orçamento (a "via de cópia" do talão), no lugar da antiga via amarela.

### Tertiary
- **Estrela** (#a3501a / escuro #e6a86a): estrelas de avaliação.
- **WhatsApp** (#1b6e3f / escuro #7fcf9f): verde-escuro do botão do WhatsApp (6,9:1 com texto branco), em vez do #25D366 da marca deles.

### Neutral
- **Tinta** (`--cor-texto`, #22211e / escuro #ece8de): texto, títulos e nomes.
- **Grafite** (`--cor-texto-suave`, #5f5b52 / escuro #b3ad9f): texto secundário, legendas e datas.
- **Placeholder** (#6c675d / escuro #9c9689): texto de exemplo dos campos.
- **Contorno de Campo** (`--cor-borda-campo`, #8f887a / escuro #77786d): borda de campos e de botões de contorno (≥ 3:1, WCAG 1.4.11).
- **Risco** (`--cor-borda`, #e4dfd3 / escuro #34352f): contorno de cards, divisórias e linhas da ficha (decorativo).
- **Papel Creme** (`--cor-fundo`, #f6f3ec / escuro #171815), **Superfície** (`--cor-superficie`, #fffdf8 / escuro #1f201c) e **Superfície 2** (#efeae0 / escuro #262722): fundo da página, de cards, campos e barras, e de hovers neutros.
- **Estados** (fundo claro + texto escuro no claro; o inverso no escuro): alerta #fbefdf/#6b3a12 (a vez é de quem está vendo), erro #fbeae6/#8e2a20, ok #e3efe6/#1f5e3a, info #e4eaf1/#26466e, neutro #ece8df/#48443c.

### Named Rules
**The Sage-Acts Rule.** O verde-sálvia é a cor de agir: uma ação principal por bloco. O terracota nunca é botão principal.

**The Text-Tells-State Rule.** Selos, etapas e carimbos têm o estado escrito; a cor só reforça.

**The Category Ink Rule.** A cor de cada categoria vem do banco e o admin escolhe qualquer uma; a sigla sobre ela nunca tem cor fixa. `pintarSigla()` (`js/servicos/categorias.js`) escolhe branco ou Tinta, o que der mais contraste (DEBT-016), também no tema escuro.

**The Two-Themes Rule.** Toda cor nova entra nos dois blocos do `global.css` e passa no `epic009_tokens.mjs` antes do merge.

## Typography

**Display Font:** Bricolage Grotesque (600, 700, 800), com system-ui
**Body Font:** Figtree (400, 500, 600, 700), com system-ui

**Character:** títulos com personalidade (a Bricolage tem traço levemente condensado e apertado) sobre um texto corrido limpo e muito legível. As duas vêm de um único `<link>` do Google Fonts no `<head>` de cada página.

### Hierarchy
- **Display** (Bricolage 800, clamp(1.75rem, 1.2rem + 2vw, 2.5rem), 1.1, -0,03em): título da página ("Encontre um profissional", "Minhas contratações") e o título do hero da home.
- **Headline** (Bricolage 700, clamp(1.5rem, 1.2rem + 1.4vw, 2.1rem), 1.15): nome do profissional no cabeçalho do perfil e título da ficha do serviço.
- **Title** (Bricolage 700, 1.05rem, 1.25): títulos de seção e de card ("Serviços", "Orçamento", "Avaliações").
- **Body** (Figtree 400, 1rem, 1.5): texto corrido, descrições e comentários.
- **Label** (Figtree 600, 0.9rem): rótulos de campo; selos e chips usam 0.75rem a 0.92rem em 700.

### Named Rules
**The Two Voices Rule.** Bricolage só em títulos e na marca; todo o resto em Figtree. Ênfase vem do peso e do tamanho, nunca de uma terceira família nem de texto em degradê.

## Layout

As páginas de diretório (Serviços, lista de profissionais, perfil público e Minhas contratações) têm a **barra de topo** (`topo.css`) e uma coluna de conteúdo com margem fluida (`clamp(1rem, 5vw, 5.5rem)`). O painel administrativo mantém a **barra lateral** de 240px: é uma ferramenta de trabalho no computador. Telas de autenticação e de serviço usam um cartão central (até 720px na ficha do serviço). Listas de cards usam grade `repeat(auto-fill, minmax(300px, 1fr))`; Serviços usa um quadro de linhas de até 880px.

O perfil do profissional é uma grade bento: cabeçalho em largura total e, a partir de 1100px, duas colunas (conteúdo + contato de 340px que acompanha a rolagem).

**Pontos de quebra:**
- **< 860px:** os links da barra de topo vão para o menu ☰ (painel que desce, Esc fecha, foco preso).
- **< 760px:** cliente e profissional logados trocam o ☰ pela barra de abas fixa embaixo (US-032), com o "Sair" no topo, longe do polegar. No perfil, "Ligar" e "WhatsApp" viram uma barra fixa logo acima das abas.

Ritmo em rem (0.5, 0.75, 1, 1.25, 1.5); mais espaço acima de um título do que abaixo. Nenhuma tela rola na horizontal em 360px, e todo alvo de toque tem 44px ou mais (conferido por `epic009_telas.mjs`, T12).

## Elevation & Depth

Profundidade por sombras **longas e suaves**, sempre com desfoque (`0 18px 36px -22px`), e bordas discretas. No escuro, as sombras usam preto mais forte, porque o fundo já é escuro. Nada flutua sem ser clicável.

### Shadow Vocabulary
- **Card** (`--sombra-card`: `0 1px 2px rgba(34,33,30,.05), 0 10px 28px -18px rgba(34,33,30,.22)`): cards, quadro de serviços, cabeçalho do perfil.
- **Suave** (`--sombra-suave`: `0 1px 2px rgba(34,33,30,.05)`): a barra de topo.
- **Flutuante** (`--sombra-flutuante`: `0 18px 36px -22px rgba(34,33,30,.35)`): o painel do menu ☰ e blocos em destaque.
- **Botão** (`--sombra-botao`) e **Botão pressionado** (`--sombra-botao-apertado`): repouso e `:active`, junto com `translateY(1px)`.
- **Barra de baixo** (`--sombra-barra-baixo`: `0 -6px 18px -10px`): barra de abas e barra de contato do celular.

### Named Rules
**The No-Hard-Shadow Rule.** Toda sombra tem desfoque. Sombra dura (`4px 4px 0`) não pertence ao HelpMe.

**The Press Rule.** Um botão afunda 1px e perde sombra ao ser pressionado; cards clicáveis sobem 2px e ganham a sombra Elevada no hover (só com mouse). O redesenho das telas (US-037 a US-041) leva isso a 4 a 6px com borda verde, como no design.

## Shapes

Cantos suaves: **10px** em botões e campos (`--raio`), **14 a 18px** em cards (`--raio-card`, 16px), **24px** em blocos de destaque (`--raio-destaque`). Selos, chips, o botão de tema, o ☰ e os links da barra de topo são pílulas (999px). Avatares e marcas das etapas são círculos; as siglas do quadro de serviços são quadrados arredondados. O carimbo "Concluído" tem borda dupla e fica inclinado (-8°), como tinta no papel.

## Components

### Marca e ícone
- **Marca:** a palavra `helpme` em minúsculas (Bricolage 800, Tinta) seguida de um ponto Terracota. Sempre com `aria-label="HelpMe, página inicial"` e 44px de altura de toque.
- **Ícone** (`assets/img/icone.svg` e `icone-180.png`): "h" + ponto terracota sobre quadrado sálvia de raio 13 (viewBox 48), desenhado em caminho SVG, sem `<text>`.

### Buttons
- **Shape:** cantos de 10px; altura mínima de 44px; Figtree 700.
- **Primary:** fundo Sálvia, texto branco (no escuro, texto #13221a sobre o sálvia claro).
- **Outline:** fundo Superfície, contorno Contorno de Campo, texto Sálvia Escuro.
- **Tema (☾/☀):** círculo de 44px com borda Risco; `aria-label` diz para qual tema vai e `aria-pressed` diz se o escuro está ligado.
- **Hover / Focus / Active:** o primário escurece; o contorno ganha borda verde; foco sempre com contorno Sálvia de 3px e afastado 2px; pressionado desce 1px e a sombra encolhe; desabilitado fica com 60% de opacidade e sem sombra.

### Chips
- **Style:** fundo Sálvia Claro, contorno Borda Sálvia, texto Sálvia Escuro, sigla redonda na cor da categoria (do banco, com a tinta de `pintarSigla()`) e, no perfil, um visto verde no fim.
- **State:** informativos, sem estado de seleção.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** Superfície.
- **Shadow Strategy:** sombra Card.
- **Border:** 1px Risco.
- **Internal Padding:** 1.1rem a 1.4rem.

### Inputs / Fields
- **Style:** fundo Superfície, contorno Contorno de Campo, cantos de 10px, `0.75rem 0.9rem`.
- **Focus:** contorno Sálvia com anel `0 0 0 3px` sálvia translúcido (`--anel-foco-campo`).
- **Error / Disabled:** borda e mensagem em vermelho de erro logo abaixo, ligadas por `aria-describedby`.

### Navigation
- **Barra de topo** (páginas de diretório, `topo.css` + `navegacao.js`): 68px, fundo Superfície, sombra Suave, fixa no topo ao rolar. Marca à esquerda; links do papel (pílulas, ativo em Sálvia Claro); à direita, "Entrar" + "Cadastrar-se" (visitante) ou "Sair", e o botão de tema. Sem JS, mostra a marca, Início e Entrar.
- **Celular:** abaixo de 860px, botão ☰ de 44px que abre um painel descendo da barra (Esc fecha e devolve o foco; Tab fica preso no menu aberto; clique fora fecha). Abaixo de 760px, cliente e profissional logados têm a barra de abas fixa embaixo com rótulos curtos (o rótulo completo continua para o leitor de tela).
- **Admin:** barra lateral de 240px com a marca, os itens do painel, o botão de tema e "Sair".

### Linha do Serviço (Signature Component)
As etapas Solicitada → Aceita → Valor aprovado → Concluída: círculos numerados de 28px ligados por um trilho de 3px; a feita fica sálvia com visto, a atual tem anel sálvia-claro e `aria-current="step"`, a pulada leva um traço e o nome riscado.

### Via de Cópia e Carimbo (Signature Components)
O bloco de orçamento usa o Terracota Claro com borda superior tracejada, como a cópia do talão. O carimbo "Concluído" (borda dupla, maiúsculas, -8°) só anima quando a tela vê a conclusão acontecer, e é decorativo (`aria-hidden`).

### Cabeçalho do Perfil (Signature Component)
Faixa em degradê de sálvia, avatar (foto ou iniciais na cor da categoria principal) sobreposto com borda Superfície, selo "Verificado", nome em Headline, local e nota com estrela.

## Do's and Don'ts

### Do:
- **Do** usar o Sálvia (#2f6b4f) com texto branco na ação principal de cada tela.
- **Do** declarar toda cor nova nos dois temas, como variável do `global.css`, e rodar o `epic009_tokens.mjs`.
- **Do** escrever o estado em todo selo, etapa e carimbo; a cor só reforça.
- **Do** manter todo alvo de toque com 44px ou mais e nenhuma rolagem horizontal em 360px, nos dois temas.
- **Do** desligar toda animação e transição com `prefers-reduced-motion: reduce`.
- **Do** usar os blocos de carregamento (`.esqueleto-bloco`) no formato do conteúdo, com "Carregando..." para o leitor de tela.

### Don't:
- **Don't** usar cor neon, degradê roxo/azul ou vidro decorativo (`backdrop-filter` como enfeite).
- **Don't** usar o Terracota como botão principal nem como texto pequeno sobre o creme fora do tom do token.
- **Don't** usar preto puro (#000) no tema escuro: o fundo é grafite quente (#171815).
- **Don't** fixar a cor do texto de uma sigla de categoria: use `pintarSigla()`.
- **Don't** usar sombra dura sem desfoque.
- **Don't** usar o Terracota Claro fora do bloco de orçamento e de avisos de apoio.
- **Don't** criar uma terceira família de fonte.
- **Don't** mostrar selo ou dado que o banco não confirma (por exemplo, "disponível agora").
- **Don't** fazer card que não é link reagir ao hover.
