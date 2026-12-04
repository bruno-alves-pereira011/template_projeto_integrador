---
name: HelpMe
description: Diretório de profissionais de serviços residenciais verificados, com contato direto e o serviço registrado como uma ordem de serviço. Azul, branco e limão.
colors:
  azul-helpme: "#0231cc"
  azul-helpme-escuro: "#01259e"
  azul-helpme-claro: "#eef2ff"
  azul-helpme-borda: "#c7d4ff"
  limao-urgencia: "#bafc00"
  limao-urgencia-hover: "#d0ff4d"
  limao-borda: "#5f8300"
  tinta: "#09090b"
  grafite: "#52525b"
  placeholder: "#71717a"
  contorno-campo: "#8e8e96"
  risco: "#d4d4d8"
  papel: "#ffffff"
  via-amarela: "#fff4c7"
  via-amarela-borda: "#e8d78f"
  estrela: "#a3501a"
  whatsapp: "#1b6e3f"
  alerta-fundo: "#fdf3e9"
  alerta-texto: "#6b3a12"
  erro-fundo: "#fdecea"
  erro-texto: "#8e2a20"
  ok-fundo: "#e1f3e8"
  ok-texto: "#1f6b3d"
  info-fundo: "#e2ebf7"
  info-texto: "#24497a"
  neutro-fundo: "#eceeed"
  neutro-texto: "#3f4947"
typography:
  display:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 1.2rem + 2vw, 2.5rem)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 1.2rem + 1.4vw, 2.125rem)"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  destaque:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 700
    lineHeight: 1.1
  titulo-cartao:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
  titulo-bloco:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.25
  title:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.25
  body:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.4
  meta:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.4
  micro:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "0.8rem"
    fontWeight: 700
    lineHeight: 1.3
rounded:
  sm: "8px"
  md: "12px"
  card: "14px"
  card-perfil: "16px"
  pill: "999px"
spacing:
  xs: "0.5rem"
  sm: "0.75rem"
  md: "1rem"
  lg: "1.25rem"
  xl: "1.5rem"
components:
  button-primary:
    backgroundColor: "{colors.azul-helpme}"
    textColor: "{colors.papel}"
    rounded: "{rounded.sm}"
    padding: "0.75rem 1.25rem"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.azul-helpme-escuro}"
    textColor: "{colors.papel}"
  button-urgent:
    backgroundColor: "{colors.limao-urgencia}"
    textColor: "{colors.azul-helpme}"
    rounded: "{rounded.sm}"
    padding: "0.75rem 1.25rem"
    height: "44px"
  button-urgent-hover:
    backgroundColor: "{colors.limao-urgencia-hover}"
    textColor: "{colors.azul-helpme}"
  button-outline:
    backgroundColor: "{colors.papel}"
    textColor: "{colors.azul-helpme-escuro}"
    rounded: "{rounded.sm}"
    padding: "0.75rem 1.25rem"
    height: "44px"
  button-contact:
    rounded: "{rounded.md}"
    padding: "0.8rem 1.25rem"
    height: "56px"
  input:
    backgroundColor: "{colors.papel}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.sm}"
    padding: "0.75rem 0.9rem"
  card:
    backgroundColor: "{colors.papel}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.card}"
    padding: "1.1rem"
  chip:
    backgroundColor: "{colors.azul-helpme-claro}"
    textColor: "{colors.azul-helpme-escuro}"
    rounded: "{rounded.pill}"
    padding: "0.3rem 0.7rem 0.3rem 0.3rem"
---

# Design System: HelpMe

## Overview

**Creative North Star: "O Talão de Serviço"**

O HelpMe trata cada contratação como o talão de ordem de serviço que encanadores, eletricistas e chaveiros usam no balcão e na obra: um número, etapas que avançam, linhas de formulário, a via amarela que fica com o cliente e o carimbo de "Concluído". Esse objeto organiza a interface. O azul da marca assina o papel, e o verde-limão aparece só onde há urgência: ligar ou pedir o serviço.

O clima é **confiável, direto e prático**. Confiável porque o que a tela afirma vem do banco (o selo "Verificado" só existe porque todo perfil público foi aprovado). Direto porque o caminho até falar com um profissional é curto, mesmo no celular e sob pressão. Prático porque os componentes são firmes e legíveis, com cara de ferramenta, e não de vitrine. O fundo é branco, o texto é quase preto e a profundidade vem de bordas visíveis e sombras curtas com desfoque, nunca de sombras duras ou de vidro decorativo.

As cores da marca são do PO (US-035): azul `#0231CC`, branco e verde-limão `#BAFC00`. O azul é profundo o bastante para texto branco (9,08:1) e para ser texto sobre o branco; o limão é quase fluorescente e só funciona como fundo, com texto azul por cima. Os neutros seguem a escala zinc do Tailwind CSS v3.

**Key Characteristics:**
- Fundo branco, texto e títulos em tinta quase preta (`#09090b`).
- Azul `#0231CC` nas ações principais e nos links; limão só nas ações de urgência ("Ligar", "Contratar"), com texto azul.
- Componentes robustos e táteis: botões com 44px ou mais que afundam ao pressionar.
- O talão (etapas, ficha com linhas, via amarela, carimbo) é a assinatura das telas de serviço.
- Estado nunca só pela cor: o texto sempre diz o estado.

## Colors

Azul e limão sobre papel branco e tinta quase preta, com cinzas neutros (zinc) para tudo o que é estrutura. O verde fica só para "sucesso".

### Primary
- **Azul HelpMe** (#0231cc): botão principal, links, logo, foco, etapas feitas da linha do serviço e faixa do perfil. Texto branco sobre ele tem 9,08:1.
- **Azul HelpMe Escuro** (#01259e): hover do botão principal e texto azul sobre fundos claros (etapa atual, valor do orçamento, selo "Verificado").
- **Azul Claro** (#eef2ff) e **Borda Azul** (#c7d4ff): fundo e contorno de chips, selos e item ativo do menu; também a cor da seleção de texto.

### Secondary
- **Limão Urgência** (#bafc00): só nas ações de urgência ("Ligar" no perfil e no serviço, "Contratar" e "Enviar solicitação"). Sempre com texto Azul HelpMe (7,35:1) e contorno Oliva. Como texto, ícone ou borda sobre o branco fica em 1,23:1: proibido.
- **Limão Urgência Hover** (#d0ff4d): o limão clareia no hover, e o texto azul sobe para 7,8:1.
- **Oliva** (#5f8300): contorno do botão limão (4,44:1 no branco), para o formato aparecer.

### Tertiary
- **Via Amarela** (#fff4c7, borda #e8d78f): fundo do bloco de orçamento, como a via de cópia do talão. Não aparece em outro lugar.
- **Estrela** (#a3501a): estrelas de avaliação (5,6:1 no branco).
- **WhatsApp** (#1b6e3f): verde-escuro do botão do WhatsApp (6,9:1 com texto branco), em vez do #25D366 da marca deles.

### Neutral
- **Tinta** (#09090b): texto, títulos e nomes.
- **Grafite** (#52525b): texto secundário, legendas, datas (7,7:1 no branco).
- **Placeholder** (#71717a): texto de exemplo dos campos (4,8:1).
- **Contorno de Campo** (#8e8e96): borda de campos e de botões de contorno (3,25:1, WCAG 1.4.11).
- **Risco** (#d4d4d8): contorno de cards, divisórias e linhas da ficha (decorativo).
- **Papel** (#ffffff): fundo das páginas, dos cards e dos campos.
- **Estados** (fundo claro + texto escuro, todos ≥ 5,6:1): alerta #fdf3e9/#6b3a12 (a vez é de quem está vendo), erro #fdecea/#8e2a20, ok #e1f3e8/#1f6b3d, info #e2ebf7/#24497a, neutro #eceeed/#3f4947.

### Named Rules
**The Urgency Rule.** O limão é reservado para as ações que resolvem a emergência: "Ligar", "Contratar" e "Enviar solicitação". Se ele aparece em mais de uma ação por bloco, deixa de dizer "aqui".

**The Blue-on-Lime Rule.** Texto sobre o limão é sempre Azul HelpMe, e o botão limão tem contorno Oliva. O limão nunca é texto, ícone, borda nem anel de foco sobre o branco.

**The Text-Tells-State Rule.** Selos, etapas e carimbos têm o estado escrito; a cor só reforça.

**The Category Ink Rule.** A cor de cada categoria vem do banco e o admin escolhe qualquer uma; a sigla sobre ela nunca tem cor fixa. `pintarSigla()` (`js/servicos/categorias.js`) escolhe branco ou Tinta, o que der mais contraste (DEBT-016).

## Typography

**Display Font:** Plus Jakarta Sans (com system-ui)
**Body Font:** Plus Jakarta Sans (com system-ui)

**Character:** uma única família geométrica e amigável; a hierarquia vem do peso (400 a 800) e do tamanho, com títulos apertados (-0,02em) e texto corrido aberto (1,5 de entrelinha).

### Hierarchy
Toda `font-size` do app usa uma variável de papel do `global.css` (DEBT-017); nunca um valor solto.

- **Display** (`--fs-display`, 700, clamp(1.75rem, 1.2rem + 2vw, 2.5rem), 1.1): título da página no topo do conteúdo ("Encontre um profissional", "Minhas contratações").
- **Headline** (`--fs-headline`, 800, clamp(1.5rem, 1.2rem + 1.4vw, 2.125rem), 1.15): nome do profissional no perfil e título da ficha do serviço.
- **Destaque** (`--fs-destaque`, 700, 2rem): número grande dos indicadores e iniciais do avatar do perfil.
- **Título de cartão** (`--fs-titulo-cartao`, 700, 1.5rem): título das telas em cartão (login, cadastro) e valores de KPI.
- **Título de bloco** (`--fs-titulo-bloco`, 700, 1.25rem): títulos de bloco, logo e carimbo.
- **Title** (`--fs-titulo-card`, 700, 1.125rem, 1.25): título de card e de seção, nomes de categoria e de profissional.
- **Body** (`--fs-corpo`, 400, 1rem, 1.5): texto corrido e descrições; até 65ch por linha.
- **Label** (`--fs-apoio`, 600, 0.9375rem): rótulos de campo, itens de menu, chips, subtítulos.
- **Meta** (`--fs-meta`, 400–600, 0.875rem): metadados, dicas de campo, tabelas, legendas.
- **Micro** (`--fs-micro`, 700, 0.8rem): selos de estado, hora, rótulos das abas, siglas.

Títulos usam `text-wrap: balance` e o corpo `text-wrap: pretty`. Pesos carregados: 400, 600, 700 e 800.

### Named Rules
**The One Family Rule.** Uma só fonte no app inteiro. Ênfase vem do peso e do tamanho, nunca de outra família nem de texto em degradê.

**The Role Scale Rule.** Um tamanho novo só entra se um papel novo existir; senão use a variável do papel mais próximo.

## Layout

Telas logadas têm barra lateral de 240px e conteúdo com margem fluida (`clamp(1rem, 5vw, 5.5rem)`). Telas de autenticação e de serviço usam um cartão central (até 720px na ficha do serviço). Listas de cards usam grade `repeat(auto-fill, minmax(300px, 1fr))`; a home usa um quadro de linhas de até 880px, não uma grade.

O perfil do profissional é uma grade bento: cabeçalho em largura total e, a partir de 1100px, duas colunas (conteúdo + contato de 340px que acompanha a rolagem). Abaixo de 760px, a barra lateral vira barra no topo, o menu de cliente e profissional vira barra de abas fixa embaixo, e no perfil "Ligar" e "WhatsApp" viram uma barra fixa logo acima das abas.

Ritmo em rem (0.5, 0.75, 1, 1.25, 1.5); mais espaço acima de um título do que abaixo. Nenhuma tela rola na horizontal em 360px, e todo alvo de toque tem 44px ou mais.

## Elevation & Depth

Profundidade por camadas curtas: bordas visíveis no fundo branco e sombras com deslocamento e desfoque suave. Botões têm uma sombra própria que encolhe quando são pressionados; cards têm uma sombra ambiente bem leve. Nada flutua sem ser clicável.

### Shadow Vocabulary
- **Card** (`box-shadow: 0 1px 2px rgba(9, 9, 11, 0.06), 0 4px 14px rgba(9, 9, 11, 0.07)`): cards, quadro de serviços, cabeçalho do perfil.
- **Botão** (`box-shadow: 0 1px 1px rgba(9, 9, 11, 0.16), 0 2px 6px rgba(9, 9, 11, 0.14)`): todos os botões em repouso.
- **Botão pressionado** (`box-shadow: 0 1px 1px rgba(9, 9, 11, 0.18)`): no `:active`, junto com `translateY(1px)`.
- **Contato colorido** (`0 8px 18px -8px`): "Ligar" com sombra oliva e "WhatsApp" com sombra verde, no perfil.

### Named Rules
**The No-Hard-Shadow Rule.** Toda sombra tem desfoque. Sombra dura (`4px 4px 0`) não pertence ao HelpMe.

**The Press Rule.** Um botão afunda 1px e perde sombra ao ser pressionado; só os botões de contato do perfil também sobem 2px no hover (com mouse).

## Shapes

Cantos suavemente arredondados: 8px em botões e campos, 12px em itens internos (avaliações, caixas de estado, botões de contato), 14px em cards e 16px nos cards do perfil. Selos, chips e o "Voltar" do perfil são pílulas (999px). Avatares e marcas das etapas são círculos; as siglas do quadro de serviços são quadrados de 12px. O carimbo "Concluído" tem borda dupla e fica inclinado (-8°), como tinta no papel.

## Components

### Buttons
- **Shape:** cantos de 8px; altura mínima de 44px; peso 700.
- **Primary:** fundo Azul HelpMe, texto branco, `0.75rem 1.25rem`.
- **Urgent:** fundo Limão Urgência, texto Azul HelpMe, contorno Oliva; só nas ações de urgência.
- **Outline:** fundo branco, contorno #8e8e96, texto Azul HelpMe Escuro.
- **Hover / Focus / Active:** primário escurece, urgente clareia, contorno ganha borda azul; foco sempre em azul; foco com contorno visível; pressionado desce 1px e a sombra encolhe; desabilitado fica com 60% de opacidade e sem sombra.

### Chips
- **Style:** fundo Azul Claro, contorno #c7d4ff, texto Azul HelpMe Escuro, sigla redonda na cor da categoria (vinda do banco, com a tinta escolhida por `pintarSigla()`) e, no perfil, um visto verde no fim.
- **State:** são informativos, sem estado de seleção.

### Cards / Containers
- **Corner Style:** 14px (16px no perfil).
- **Background:** Papel.
- **Shadow Strategy:** sombra Card (ver Elevation & Depth).
- **Border:** 1px Risco (#d4d4d8).
- **Internal Padding:** 1.1rem a 1.4rem.

### Inputs / Fields
- **Style:** fundo branco, contorno #8e8e96, cantos de 8px, `0.75rem 0.9rem`.
- **Focus:** contorno Azul HelpMe com anel `0 0 0 3px rgba(2, 49, 204, 0.28)`.
- **Error / Disabled:** borda e mensagem em vermelho de erro logo abaixo, ligadas por `aria-describedby`.

### Navigation
- **Computador:** barra lateral branca de 240px; itens com ícone, texto 0.95rem 600 em Grafite; ativo com fundo Azul Claro e texto azul.
- **Celular:** barra no topo (no perfil, com desfoque) e, para cliente e profissional logados, barra de abas fixa embaixo com rótulos curtos (o rótulo completo continua para o leitor de tela). O desfoque fica num pseudo-elemento: `backdrop-filter` na própria barra prenderia a barra de abas no topo.

### Linha do Serviço (Signature Component)
As etapas Solicitada → Aceita → Valor aprovado → Concluída: círculos numerados de 28px ligados por um trilho de 3px; a feita fica azul com visto, a atual tem anel azul-claro e `aria-current="step"`, a pulada leva um traço e o nome riscado.

### Via Amarela e Carimbo (Signature Components)
O bloco de orçamento usa a Via Amarela com borda superior tracejada, como a cópia do talão. O carimbo "Concluído" (borda dupla, texto em maiúsculas, -8°, `mix-blend-mode: multiply`) só anima quando a tela vê a conclusão acontecer, e é decorativo (`aria-hidden`).

### Cabeçalho do Perfil (Signature Component)
Faixa em degradê Azul HelpMe Escuro → Azul HelpMe, avatar das iniciais (cor da categoria principal) sobreposto com borda branca de 5px, selo "Verificado", nome em Headline, local e nota com estrela.

## Do's and Don'ts

### Do:
- **Do** usar Azul HelpMe (#0231cc) com texto branco na ação principal de cada tela.
- **Do** reservar o Limão Urgência (#bafc00), com texto Azul HelpMe e contorno Oliva, para "Ligar", "Contratar" e "Enviar solicitação".
- **Do** escrever o estado em todo selo, etapa e carimbo; a cor só reforça.
- **Do** manter todo alvo de toque com 44px ou mais e nenhuma rolagem horizontal em 360px.
- **Do** derivar tons novos do azul e do limão por luminosidade (mantendo o matiz) e os neutros da escala zinc do Tailwind v3, sempre como variável, nunca como hex solto.
- **Do** usar os blocos de carregamento (`.esqueleto-bloco`) no formato do conteúdo, com o texto "Carregando..." para o leitor de tela.

### Don't:
- **Don't** usar o limão como texto, ícone, borda ou foco sobre o branco (1,23:1).
- **Don't** pôr texto branco sobre o limão.
- **Don't** fixar a cor do texto de uma sigla de categoria: use `pintarSigla()`.
- **Don't** usar sombra dura sem desfoque nem `backdrop-filter` como enfeite.
- **Don't** usar a Via Amarela fora do bloco de orçamento.
- **Don't** criar uma segunda família de fonte.
- **Don't** mostrar selo ou dado que o banco não confirma (por exemplo, "disponível agora").
- **Don't** fazer card que não é link reagir ao hover.
