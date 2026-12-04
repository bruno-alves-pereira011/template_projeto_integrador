# Design: reformulação visual do HelpMe (Sálvia & Terracota)

**Data:** 2026-12-03
**Pedido de:** Lucas dos Santos Felipe
**Aceite necessário:** Bruno Alves (PO). A paleta nova substitui a da US-035, aprovada por ele em 03/12 (vira a decisão D13).
**Protótipo aprovado no brainstorming:** `.superpowers/brainstorm/1607-1796344327/content/home-completa.html` (local, não versionado). As capturas entram no PR da primeira história.

---

## 1. Intenção e motivo

Hoje, quem digita o endereço do HelpMe cai direto na tela de login, porque o `index.html` *é* o login. A home pública (`home-cliente.html`) existe, mas ninguém chega nela primeiro. Um cliente novo não entende o que é o HelpMe nem tem motivo para criar conta.

O pedido é transformar o HelpMe numa plataforma de contratação **moderna, minimalista, elegante e profissional**, com cara de marketplace comercial real e de trabalho feito por um designer sênior, **sem "cara de IA"**:

- uma **home de apresentação** que prenda a atenção e leve à busca de um profissional;
- **todas as telas** no mesmo padrão visual (home, login, cadastros, busca, categorias, perfis, solicitações, chat, orçamentos, avaliações e painel administrativo);
- **modo claro e escuro**, com botão para trocar;
- **paleta nova sem neon** e **logo novo**;
- uma reformulação completa, não só troca de cores: responsividade, contraste, alinhamento e funcionamento revisados em todas as páginas.

## 2. Objetivos, não objetivos e antiobjetivos

**Objetivos**
- Quem chega pelo endereço principal vê a apresentação e consegue buscar um profissional em um clique.
- As 20 telas seguem um único sistema visual (tokens, componentes, tipografia), nos dois temas.
- Desktop, notebook, tablet e celular sem sobreposição e sem rolagem horizontal (360px).
- Contraste AA (texto 4,5:1; componentes e foco 3:1) nos dois temas.

**Não objetivos**
- Nenhuma regra de negócio, tabela, migration ou política de acesso muda. A reformulação é de apresentação.
- Nenhum framework, build ou biblioteca nova. Continua HTML, CSS e JS puro (stack fixa do `PRODUCT.md`).

**Antiobjetivos** (é falha mesmo que "funcione")
- Inventar dado: números de uso, depoimentos, selos ou "disponível agora" que o banco não confirma.
- Visual genérico de template: degradê roxo, vidro decorativo, ícones 3D, emojis como ícone, cards todos iguais com sombra dura.
- Neon. O limão `#BAFC00` sai.
- Perder acessibilidade: alvo de toque menor que 44px, estado só pela cor, foco invisível, animação sem `prefers-reduced-motion`.
- Quebrar links antigos: e-mail de confirmação, `?voltar=` e `?senha=redefinida`.

## 3. Restrições

- **Stack:** HTML, CSS e JS clássicos em `helpme-app/`, sem build. Fontes pelo Google Fonts, o mesmo mecanismo de hoje.
- **Segurança e dados:** texto do banco sempre por `textContent`. Nada de `service_role` no front. Toda regra continua no banco.
- **Processo:** ScrumAIDev. Épico novo com histórias, cada uma com branch, PR e Behavior change. Code review por quem não escreveu. O PO aceita a D13.
- **Testes existentes** (`sec001_*`, `debt015_telas`, `contratacao_telas`) usam ids e textos das telas. A reformulação mantém os **ids**. Quando um texto mudar, o teste muda junto, no mesmo PR.
- **Supabase Auth:** a lista de endereços de retorno permitidos (Authentication → URL Configuration) precisa incluir `entrar.html`. Passo manual do PO.

## 4. Abordagens consideradas

### 4.1 Onde a home nova mora (escolhida: A)
- **A) Home no `index.html` e login em `entrar.html` (escolhida).** O endereço principal mostra a apresentação. O custo é atualizar os links e o `sessao.js` (`PAGINA_LOGIN`) e mudar o `emailRedirectTo`. Para nada quebrar, o `index.html` repassa ao `entrar.html` quem chega com `?confirmado=`, `?senha=` ou `?voltar=` (links de e-mails já enviados e favoritos antigos).
- **B) Login continua no `index.html` e a Vercel reescreve a raiz para a home nova.** Mexe em menos arquivos, mas o "index" não é a página inicial, e abrindo o projeto localmente a pessoa cai no login de novo. Descartada.

### 4.2 Como aplicar a reformulação (escolhida: base + telas por grupo)
- **Base primeiro, telas em grupos (escolhida).** Uma história cria os tokens (cores, tipografia, espaçamento, sombras), o tema escuro, a barra de topo e os componentes. As seguintes reformulam as telas por grupo. Cada PR é revisável e o app nunca fica "meio velho, meio novo" por muito tempo, porque a base já repinta tudo pelas variáveis.
- **Reescrever todo o CSS de uma vez.** Um PR enorme, impossível de revisar e com muitos conflitos com o trabalho em paralelo. Descartada.
- **Só trocar as variáveis de cor.** Rápido, mas não é a reformulação pedida ("não apenas trocar cores"). Descartada.

### 4.3 Lado direito do hero (escolhido: A, com a C mais abaixo)
Foram mostradas três opções: (A) cards de profissionais reais, (B) mosaico de categorias e (C) ordem de serviço de exemplo. O Lucas escolheu **A e C**. A A fica no hero, a C vira a seção "Como funciona" e a B virou a faixa de categorias logo abaixo do hero.

## 5. Decisões de design (aprovadas no brainstorming)

### 5.1 Paleta: Sálvia & Terracota (D13, substitui a US-035)

Os nomes de variável são indicativos. O papel de cada cor é o que importa.

| Papel | Claro | Escuro |
|---|---|---|
| Verde (ação principal, palavras de destaque, links) | `#2f6b4f` (texto branco 6,3:1) | `#8cc5a5` (texto `#13221a`) |
| Verde escuro (hover, texto verde sobre claro) | `#24543e` | `#a9d4bb` |
| Verde claro (chips, selos, fundo de passo) | `#e6ede7` | `#23312a` |
| Terracota (rótulos de seção, ponto do logo, apoio) | `#b4532a` | `#e0946f` |
| Terracota claro (bloco de orçamento, fundos de apoio) | `#f6e4da` | `#3a2a22` |
| Fundo da página | `#f6f3ec` (papel creme) | `#171815` |
| Superfície (cards, barra, campos) | `#fffdf8` | `#1f201c` |
| Superfície 2 (hover neutro) | `#efeae0` | `#262722` |
| Tinta (texto e títulos) | `#22211e` | `#ece8de` |
| Grafite (texto secundário) | `#5f5b52` | `#b3ad9f` |
| Borda decorativa / borda de componente | `#e4dfd3` / `#c9c2b2` | `#34352f` / `#4a4b43` |
| Estrela | `#a3501a` | `#e6a86a` |

- Estados (alerta, erro, ok, info, neutro) e WhatsApp seguem o padrão de hoje: fundo claro + texto escuro ≥ 4,5:1. Cada um ganha uma versão escura.
- As **cores das categorias vêm do banco**. A regra `pintarSigla()` (DEBT-016) continua valendo nos dois temas.
- Todos os pares texto/fundo usados são conferidos nos dois temas antes do merge da base. Um script de contraste roda os tokens e faz parte dos testes.

### 5.2 Tipografia
- **Títulos:** Bricolage Grotesque (600 a 800), com letras um pouco apertadas (−0,025em).
- **Texto, rótulos e botões:** Figtree (400 a 700).
- Escala fluida com `clamp()`. O título do hero vai de ~2,3rem a 4rem.
- Substitui a "One Family Rule" do `DESIGN.md` atual.

### 5.3 Logo: "helpme."
- **Marca:** a palavra `helpme` em minúsculas, Bricolage 800, cor Tinta, seguida de um **ponto terracota**.
- **Ícone** (favicon, ícone de app, avatar padrão): o "h" com o ponto, sobre um quadrado verde de cantos arredondados.
- O ícone é desenhado como **caminho SVG**, não como texto, porque favicon não carrega fonte da web. Arquivos em `helpme-app/assets/img/`: `logo.svg`, `icone.svg` e um PNG 180×180 para o ícone de atalho no celular.
- O `logo.jpg` atual é substituído.

### 5.4 Tema claro e escuro
- Tokens em `:root` (claro) e em `[data-tema="escuro"]`.
- **Na primeira visita**, o tema segue o sistema (`prefers-color-scheme`). Depois que a pessoa usa o **botão ☾/☀ na barra de topo**, a escolha fica salva no `localStorage` e vale em todas as telas.
- Um script pequeno no `<head>` aplica o tema **antes da pintura**, para não piscar em branco. É o único script no `<head>`.
- O botão tem `aria-label` que diz para qual tema vai ("Mudar para o tema escuro") e 44×44px.

### 5.5 Navegação
- **Barra de topo** (todas as telas, menos o painel admin): fundo Superfície, sombra discreta e fixa no topo ao rolar.
  - À esquerda, o logo, que leva ao `index.html`.
  - No centro, para visitantes: **Início · Serviços · Sobre nós**.
  - À direita: o botão de tema e **Entrar** / **Cadastrar-se**.
- **Logado:** "Entrar" e "Cadastrar-se" dão lugar ao menu da conta (avatar com Minhas contratações, Meu perfil, Meu painel e Sair), montado pelo `navegacao.js` a partir da mesma `ITENS_MENU`.
- **Celular:**
  - os links viram um menu ☰ (painel que desce, com foco preso e fechando com Esc);
  - cliente e profissional logados mantêm a **barra de abas fixa embaixo** (US-032), que funciona bem no polegar.
- **Painel administrativo:** mantém a **barra lateral** (é uma ferramenta de trabalho no computador), redesenhada com os tokens novos, o logo e o botão de tema.
- **Links "Serviços" e "Sobre nós":**
  - "Serviços" leva a `home-cliente.html`, que vira a página **Serviços**: catálogo de categorias e busca. O nome do arquivo e as 38 referências a ele não mudam.
  - "Sobre nós" leva a `index.html#sobre`.

### 5.6 Home (`index.html`), na ordem do protótipo
1. **Hero:**
   - À esquerda: rótulo "Serviços para a sua casa"; título "Encontre o profissional **certo** para **você**." com as duas palavras em verde e um sublinhado suave; texto de apoio; busca com o botão verde "Encontrar"; e as garantias "Perfis verificados · Sem taxa · Tudo registrado".
   - À direita: **até 3 cards de profissionais reais**, os mais bem avaliados da view `profissionais_publicos` (desempate: mais avaliações, depois mais recentes). Ficam levemente girados e se endireitam ao passar o mouse, e cada card leva ao perfil. O avatar usa a foto do perfil (`foto_path` da view, por `urlDaFoto()`) e, sem foto, as iniciais na cor da categoria principal.
   - Sem profissional com avaliação, mostra os aprovados mais recentes. Sem nenhum profissional, a coluna mostra a ordem de serviço de exemplo.
   - **Busca (decisão de quem escreveu o design, sem regra nova no banco):** a lista de profissionais só funciona por categoria, e a única busca por texto de hoje filtra categorias (`cliente.js`, por nome e descrição, sem acento). Por isso a busca do hero procura entre as categorias ativas. Se o termo bate com **uma** categoria, vai direto para `profissionais.html?categoria=<slug>`. Se bate com várias ou nenhuma, vai para a página Serviços (`home-cliente.html?busca=<termo>`) já filtrada, que passa a ler esse parâmetro. Busca por nome de profissional ou por problema ("vazamento") fica fora deste épico. O texto de exemplo do campo usa só o que funciona: "Ex.: encanador, eletricista".
2. **"Do que você precisa hoje?":** categorias ativas do banco (sigla na cor da categoria). Cada uma leva a `profissionais.html?categoria=...`. Termina com o link "Ver todos os serviços".
3. **"Como funciona":** três passos (Encontre e fale direto · Combine pelo app · Conclua e avalie) ao lado de uma **ordem de serviço de exemplo** (etapas, valor aprovado e mensagem), sempre com a etiqueta **"Exemplo de serviço"**.
4. **"Por que o HelpMe":** Verificado de verdade · Sem intermediário · Tudo registrado.
5. **"Você é profissional?":** chamada para `cadastro.html` (tipo profissional).
6. **Sobre nós** (`#sobre`) e **rodapé**.

Para o usuário logado, a home aparece igual, só com o menu da conta no lugar de "Entrar" e "Cadastrar-se".

### 5.7 Interação e movimento
- Hover que dá retorno sem pular: cards clicáveis sobem 4 a 6px e ganham borda verde; botões escurecem e afundam 1px ao pressionar.
- Busca com anel de foco verde. Rolagem suave até as âncoras.
- Entrada das seções da home com um *fade* curto ao aparecer na tela (`IntersectionObserver`), uma vez só.
- **Tudo desliga com `prefers-reduced-motion`.** Card que não é link não reage ao hover (regra mantida).

### 5.8 Linguagem visual dos componentes
- **Cantos:** 10px em botões e campos, 14 a 18px em cards e 24px em blocos de destaque.
- **Sombras:** sempre com desfoque, longas e suaves (`0 18px 36px -22px`). Nada de sombra dura.
- **Padrões de hoje mantidos e redesenhados:** a linha de etapas do serviço, o bloco de orçamento (agora em Terracota claro, no lugar da "via amarela") e o carimbo "Concluído".
- Esqueletos de carregamento com o formato do conteúdo, nos dois temas.

## 6. Histórias (EPIC-009: Reformulação visual)

Cada uma é uma branch, um PR e um conjunto de capturas antes/depois (1280px e 360px, claro e escuro).

| # | História | Conteúdo |
|---|---|---|
| US-036 | Base visual | Tokens Sálvia (claro e escuro), fontes, logo e ícones, botão de tema com preferência salva, barra de topo nova e menu ☰, componentes (botões, campos, cards, chips, selos, estados, esqueletos). Todas as telas já trocam de cor pela base. Script de contraste. `DESIGN.md` reescrito. |
| US-037 | Home nova e endereço do login | `index.html` = home (seção 5.6) e `entrar.html` = login, com repasse dos parâmetros antigos. Atualizar `PAGINA_LOGIN`, `emailRedirectTo`, links e testes. Passo do PO no Supabase Auth. |
| US-038 | Telas de entrada | Entrar, cadastro, redefinir senha, completar perfil e bloqueio. |
| US-039 | Busca e perfis | Serviços (`home-cliente`), lista de profissionais, perfil público (bento da US-034 redesenhado) e meu perfil. |
| US-040 | Serviço | Solicitar pedido, espera, contratações, ordem de serviço, chat, orçamento e avaliações. |
| US-041 | Painel administrativo | As 6 telas de admin, com barra lateral, tabelas e indicadores. |

Cada PR termina com a mesma conferência: sem rolagem horizontal em 360px; alvos de 44px; foco visível; contraste nos dois temas; sem erro de JS; testes de tela passando.

## 7. O que fica para quem constrói

- Nomes finais das variáveis CSS e organização dos arquivos (manter `global.css` como fonte única de tokens).
- Desenho exato do "h" do ícone em caminho SVG, desde que siga a Bricolage 800 e o ponto terracota.
- Versões escuras exatas das cores de estado, desde que passem no script de contraste.
- Microtextos novos (rótulos, vazios), na voz do `PRODUCT.md`: direto, acolhedor, tratando por "você".
- Ícones de interface: traço simples, como os do `navegacao.js` hoje. Sem emoji como ícone.

## 8. Riscos

- **Paleta sem aceite do PO:** se o Bruno não aceitar a D13, as histórias seguem com a mesma estrutura e só os tokens mudam (US-036). Por isso a paleta fica toda em variáveis desde o primeiro PR.
- **Trabalho visual em paralelo:** o Bruno abriu várias histórias de UI em 03/12 (US-032 a US-035). Combinar com ele antes de começar, para não haver duas reformulações ao mesmo tempo.
- **Endereço do login:** sem o passo do PO no Supabase Auth, o e-mail de confirmação não volta para `entrar.html`. O repasse no `index.html` cobre isso até o passo ser feito.
- **Tamanho:** são 6 histórias, mais do que cabe no fim da Sprint 05 (vai até 08/12). As histórias entram no planejamento da Sprint 06, menos a US-036 se o PO quiser antecipar.
