# HelpMe — Material de estudo e apresentação do sistema

> Documento de estudo: explica **o que o sistema faz, como foi construído, onde cada coisa mora e por quê**.
> Serve para estudar antes da apresentação e como roteiro para responder perguntas da banca.
> Situação descrita: repositório em 04/12/2026 (Sprint 05, branch `feat/US-037-home-apresentacao`).

---

## Sumário

1. [O sistema em uma página](#1-o-sistema-em-uma-página)
2. [Problema, usuários e proposta de valor](#2-problema-usuários-e-proposta-de-valor)
3. [Tecnologias usadas (e as que não foram usadas)](#3-tecnologias-usadas-e-as-que-não-foram-usadas)
4. [Arquitetura e infraestrutura](#4-arquitetura-e-infraestrutura)
5. [Conexões: como o navegador conversa com o Supabase](#5-conexões-como-o-navegador-conversa-com-o-supabase)
6. [Estrutura de pastas do repositório](#6-estrutura-de-pastas-do-repositório)
7. [Frontend: páginas, scripts e organização do código](#7-frontend-páginas-scripts-e-organização-do-código)
8. [Banco de dados: modelo, tabelas e relacionamentos](#8-banco-de-dados-modelo-tabelas-e-relacionamentos)
9. [Regras de negócio no banco: triggers, funções e máquinas de estado](#9-regras-de-negócio-no-banco-triggers-funções-e-máquinas-de-estado)
10. [Segurança e privacidade (camada por camada)](#10-segurança-e-privacidade-camada-por-camada)
11. [Fluxos principais, passo a passo](#11-fluxos-principais-passo-a-passo)
12. [Migrations: a história do banco](#12-migrations-a-história-do-banco)
13. [Identidade visual e acessibilidade](#13-identidade-visual-e-acessibilidade)
14. [Testes e qualidade](#14-testes-e-qualidade)
15. [Processo de desenvolvimento (ScrumAIDev, sprints, Git)](#15-processo-de-desenvolvimento-scrumaidev-sprints-git)
16. [Decisões de projeto (D1 a D13)](#16-decisões-de-projeto-d1-a-d13)
17. [Como rodar o projeto](#17-como-rodar-o-projeto)
18. [Limitações conhecidas e próximos passos](#18-limitações-conhecidas-e-próximos-passos)
19. [Roteiro de apresentação](#19-roteiro-de-apresentação)
20. [Perguntas prováveis da banca (com respostas)](#20-perguntas-prováveis-da-banca-com-respostas)
21. [Glossário](#21-glossário)
22. [Mapa de onde está cada coisa](#22-mapa-de-onde-está-cada-coisa)

---

## 1. O sistema em uma página

**HelpMe** é um aplicativo web que conecta **moradores** a **profissionais de serviço residencial verificados**
(encanador, eletricista, chaveiro, pedreiro, pintor, gesseiro). É o Projeto Integrador do IFES Campus Serra,
entregue em Marcos (Marco 2: MVP; Marco 3: orçamento, avaliação e engajamento).

| Pergunta | Resposta curta |
|---|---|
| O que faz? | Diretório público de profissionais aprovados + contratação registrada no app (pedido, aceite, chat, orçamento, conclusão, avaliação) + área administrativa para aprovar profissionais. |
| Frontend | HTML, CSS e JavaScript **puro** (sem framework, sem build), pasta `helpme-app/`. 21 páginas. |
| Backend | **Não há servidor próprio.** O backend é o **Supabase**: Postgres + Auth + Realtime + Storage. |
| Onde ficam as regras? | **No banco**: Row Level Security (RLS), triggers e funções SQL. A tela só ajuda o usuário; quem decide é o banco. |
| Banco | Supabase Postgres, projeto `btjjbtjxcbvswgezpwgc`, evoluído por **21 migrations** em `supabase/migrations/`. |
| Tempo real | Supabase Realtime (WebSocket) em `contratacoes`, `mensagens` e `orcamentos`. |
| Testes | Scripts Node 22+ em `supabase/testes/*.mjs` (navegador headless, banco simulado ou real) e roteiros SQL em `supabase/testes/*.sql`. |
| Processo | Scrum com o framework **ScrumAIDev**: sprints semanais, backlog, stories, decisões e retrospectivas em `docs/`. |

**Frase para abrir a apresentação:** "O HelpMe é um diretório de profissionais verificados em que o combinado fica
registrado como uma ordem de serviço, e toda regra de segurança vive no banco de dados, não na tela."

---

## 2. Problema, usuários e proposta de valor

### 2.1 O problema

Na emergência (cano estourado, porta trancada, falta de luz) o morador precisa achar **alguém de confiança** e
**falar com ele em segundos**, quase sempre pelo celular. Depois, precisa de um registro do que foi combinado (valor,
etapas, conversa).

### 2.2 Os quatro tipos de usuário

| Papel | O que faz | Precisa de login? |
|---|---|---|
| **Visitante** | Vê categorias, lista de profissionais, perfil público, liga ou chama no WhatsApp. | Não |
| **Cliente (morador)** | Contrata pelo perfil, conversa no chat, aprova orçamento, conclui, avalia. | Sim |
| **Profissional** | Cria o perfil, passa pela triagem e aprovação, aceita/recusa contratações, envia orçamento, conversa. | Sim |
| **Administrador** | Aprova/recusa/suspende profissionais, gerencia categorias, vê indicadores e consulta contratações. **Não contrata e não lê o chat.** | Sim (conta especial) |

> Detalhe importante: **admin não é um tipo de usuário**. É quem tem uma linha na tabela `administradores`, criada só
> pelo SQL Editor. Isso evita que alguém "vire admin" pelo app (decisão D6, regra BR11).

### 2.3 Posicionamento (os diferenciais)

1. **Profissional verificado** — ninguém aparece no diretório sem triagem automática + aprovação de um administrador.
2. **Contato direto, sem taxa** — `tel:` e WhatsApp direto; o app não cobra nada.
3. **Tudo registrado, como uma ordem de serviço** — etapas *Solicitada → Aceita → Valor aprovado → Concluída*.
4. **Só avalia quem teve serviço concluído** — avaliação não pode ser forjada.

### 2.4 Princípios do produto (de `docs/PRODUCT.md`)

1. Urgência primeiro: login **nunca** bloqueia buscar e contatar.
2. Confiança verificável: "aprovado" e "avaliado" vêm do banco, não de selo decorativo.
3. O combinado fica registrado: as duas partes veem a mesma coisa.
4. Sem intermediário cobrando.
5. Funciona para todos: celular simples, conexão ruim e leitor de tela.

---

## 3. Tecnologias usadas (e as que não foram usadas)

### 3.1 O que foi usado

| Camada | Tecnologia | Para quê | Onde |
|---|---|---|---|
| Estrutura | **HTML5** semântico | 21 páginas, uma por tela | `helpme-app/*.html` |
| Estilo | **CSS3** puro com variáveis (custom properties) | Tema claro/escuro, design system | `helpme-app/assets/css/` |
| Comportamento | **JavaScript** (ES2017+, scripts clássicos, `async/await`) | Telas e camada de dados | `helpme-app/js/` |
| Cliente do banco | **supabase-js 2.120.0** via CDN jsDelivr, com **SRI** (hash sha384) | Falar com Auth, banco, Realtime e Storage | `<script>` no topo de cada página |
| Autenticação | **Supabase Auth** (e-mail + senha, confirmação de e-mail, recuperação de senha) | Contas e sessões (JWT) | painel do Supabase |
| Banco | **PostgreSQL** (gerenciado pelo Supabase) | Dados + regras (RLS, triggers, funções PL/pgSQL) | `supabase/migrations/` |
| API | **PostgREST** (gerado automaticamente pelo Supabase) | Cada tabela/view vira endpoint REST; cada função vira `rpc()` | automático |
| Tempo real | **Supabase Realtime** (WebSocket sobre a publicação `supabase_realtime`) | Chat, lista de contratações e orçamento atualizam sozinhos | `001` e `015` |
| Arquivos | **Supabase Storage**, bucket `avatars` | Foto de perfil | migration `020` |
| Fontes | **Google Fonts**: Bricolage Grotesque (títulos) e Figtree (texto) | Identidade visual D13 | `<link>` nas páginas |
| Testes | **Node.js 22+** puro + Chrome/Edge headless (protocolo DevTools) | Testes de tela e de API | `supabase/testes/*.mjs` |
| Execução local | **VS Code Live Preview** (ou Live Server) | Servir `helpme-app/` em `http://` | `.vscode/settings.json` |
| Versionamento | **Git + GitHub** (branches curtas, PRs, issues) | Código e planejamento | repositório |
| Processo | **ScrumAIDev** | Workflows de sprint, stories, review | `.agents/`, `docs/` |

### 3.2 O que **não** foi usado — e por quê (pergunta comum da banca)

| Não usado | Motivo |
|---|---|
| React/Vue/Angular, Vite, npm | Stack fixa da disciplina e da equipe: **HTML/CSS/JS puro, sem build**. Menos ferramentas para aprender e manter; qualquer membro abre o arquivo e entende. `PRODUCT.md`: "nenhuma dependência nova sem aprovação". |
| Servidor próprio (Node/Express, Python/FastAPI) | O Supabase já entrega API, autenticação e tempo real. As regras foram colocadas **no banco** (RLS, triggers, funções), o que protege mesmo quem chamar a API direto. |
| `service_role` key no front | Ela ignora o RLS e daria acesso total. O front só usa a chave **anon** (pública por desenho). |
| Gateway de pagamento real | Fora do escopo (D5). Orçamento é só valor aprovado, sem cobrança. |
| CI (GitHub Actions), lint, build | Não configurados (Nível 1 do ScrumAIDev). Testes rodam manualmente com `node`. |
| Hospedagem publicada | Não há deploy documentado; o app roda localmente com Live Preview. |

---

## 4. Arquitetura e infraestrutura

### 4.1 Visão geral

```mermaid
flowchart LR
    subgraph Navegador["Navegador do usuário (celular ou PC)"]
        HTML["21 páginas HTML<br/>helpme-app/"]
        JS["JS puro<br/>servicos/ + telas/"]
        SDK["supabase-js 2.120.0<br/>(CDN jsDelivr + SRI)"]
        LS["localStorage<br/>sessão (JWT) e tema"]
        HTML --> JS --> SDK
        SDK <--> LS
    end

    subgraph Supabase["Supabase (projeto btjjbtjxcbvswgezpwgc)"]
        AUTH["Auth<br/>(GoTrue: cadastro, login,<br/>e-mail, JWT)"]
        REST["PostgREST<br/>(API REST e RPC)"]
        RT["Realtime<br/>(WebSocket)"]
        ST["Storage<br/>bucket avatars"]
        PG[("PostgreSQL<br/>tabelas + RLS +<br/>triggers + funções")]
        AUTH --> PG
        REST --> PG
        RT --> PG
        ST --> PG
    end

    SDK -- "HTTPS: /auth/v1" --> AUTH
    SDK -- "HTTPS: /rest/v1" --> REST
    SDK -- "WSS: /realtime/v1" --> RT
    SDK -- "HTTPS: /storage/v1" --> ST
    HTML -. "fontes" .-> GF["Google Fonts"]
    AUTH -. "e-mail de confirmação<br/>e de nova senha" .-> MAIL["Caixa de e-mail<br/>do usuário"]
```

**Leitura do diagrama:**

- O navegador baixa arquivos estáticos (HTML, CSS, JS). Não existe servidor de aplicação no meio.
- Toda chamada de dados sai do `supabase-js` direto para o Supabase, por HTTPS (ou WSS no tempo real).
- O Supabase identifica **quem** está chamando pelo **JWT** da sessão e o Postgres aplica as regras (RLS, triggers).
- O banco é a **única** barreira de segurança que importa. Esconder um botão na tela é só conveniência.

### 4.2 Arquitetura em camadas (dentro do repositório)

```mermaid
flowchart TB
    T["Telas (js/telas/*.js)<br/>mexem no DOM, um script por página"]
    S["Serviços (js/servicos/*.js)<br/>regras e acesso a dados, SEM DOM"]
    C["supabase-config.js<br/>cria o supabaseClient (único)"]
    B[("Banco Supabase<br/>RLS + triggers + funções")]
    T --> S --> C --> B
```

Critério de separação (de `docs/context.md`): **se mexe no DOM, fica em `telas/`**; o resto fica em `servicos/`.

### 4.3 Infraestrutura (o que existe de "servidor")

| Componente | Quem administra | Observações |
|---|---|---|
| Projeto Supabase `btjjbtjxcbvswgezpwgc` | PO (dono do projeto) | URL `https://btjjbtjxcbvswgezpwgc.supabase.co`. DDL e escrita no banco real são **sempre do PO** (SQL Editor). |
| Auth — configuração | PO, no painel | Confirmação de e-mail **ligada** (A06); Site URL e Redirect URLs apontando para o endereço do Live Preview (inclui `entrar.html`); requisitos de senha (mínimo 8, quatro tipos de caractere). |
| Storage — bucket `avatars` | migration `020` | Público para leitura, limite 2 MB, só `image/webp`, `image/jpeg`, `image/png`; cada usuário grava só em `<uid>/`. |
| Realtime | migrations `001` e `015` | Publicação `supabase_realtime` com `contratacoes`, `mensagens` e `orcamentos`. |
| CDN jsDelivr | terceiros | Serve o `supabase.js` fixado na versão 2.120.0 com `integrity` (SRI). |
| Google Fonts | terceiros | Única coisa sem SRI (CSS dinâmico não aceita hash). |
| Front | estático | Não há hospedagem documentada; roda com Live Preview (`http://`). |

---

## 5. Conexões: como o navegador conversa com o Supabase

### 5.1 O cliente único

`helpme-app/js/servicos/supabase-config.js` é a **única** fonte de configuração:

```js
const SUPABASE_URL = 'https://btjjbtjxcbvswgezpwgc.supabase.co';
const SUPABASE_ANON_KEY = '...';  // chave pública (anon)
const supabaseClient = window.supabase
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;  // sem internet/CDN: null, e a tela mostra erro amigável
```

- A chave **anon** pode ficar no front: ela só dá o papel `anon` no banco, e o RLS decide o que esse papel vê.
- Depois do login, o `supabase-js` manda o **JWT** do usuário em toda chamada; o banco passa a ver o papel
  `authenticated` e `auth.uid()` = id do usuário.
- Todos os outros scripts usam a variável global `supabaseClient`. Ninguém pode redeclará-la (scripts clássicos
  compartilham o escopo global: redeclarar um `const` quebra a página).

### 5.2 Ordem de carga dos scripts em cada página

```
tema.js                  (primeiro, no <head>, sem defer: evita "piscar" no tema errado)
CDN supabase-js 2.120.0  (com integrity sha384 e crossorigin="anonymous")
servicos/supabase-config.js
servicos/... (categorias, sessao, telefone, cpf, senha, foto-perfil, contratacao-comum, admin-comum)
telas/navegacao.js       (se a página tem o menu de topo)
telas/<script da tela>.js
```

### 5.3 As cinco formas de falar com o banco

| Forma | Exemplo no código | Quando é usada |
|---|---|---|
| **Tabela/view (REST)** | `supabaseClient.from('profissionais_publicos').select(...).contains('categorias', ['encanador'])` | Ler o diretório, ler/gravar contratações, mensagens, categorias, perfil |
| **Função (RPC)** | `supabaseClient.rpc('contato_contraparte', { p_contratacao_id: id })` | Tudo que precisa decidir **coluna a coluna** ou executar regra complexa (admin, orçamento, triagem) |
| **Auth** | `auth.signUp`, `auth.signInWithPassword`, `auth.resetPasswordForEmail`, `auth.updateUser`, `auth.signOut` | Conta e sessão |
| **Realtime** | `supabaseClient.channel('chat-'+id).on('postgres_changes', {...}).subscribe()` | Chat, lista de contratações, tela do serviço, orçamento |
| **Storage** | upload no bucket `avatars`, caminho `<uid>/<uuid>.<ext>` | Foto de perfil |

### 5.4 Exemplo real: contratar e acompanhar

```mermaid
sequenceDiagram
    participant C as Cliente (navegador)
    participant DB as Supabase (Postgres)
    participant P as Profissional (navegador)
    C->>DB: insert em contratacoes (descricao, endereco, data_desejada)
    Note over DB: RLS: só cliente, em nome próprio,<br/>para profissional aprovado<br/>Trigger: data não pode ser passada,<br/>status nasce 'solicitada'
    DB-->>P: Realtime: nova contratação aparece
    P->>DB: update status='aceita' WHERE status='solicitada'
    Note over DB: Trigger validar_contratacao:<br/>só o profissional dela, e aprovado
    DB-->>C: Realtime: status muda para 'aceita'
    P->>DB: rpc enviar_orcamento(id, centavos)
    DB-->>C: Realtime: valor para aprovar
    C->>DB: rpc responder_orcamento(orcamento, true)
    C->>DB: update status='concluida' WHERE status='aceita'
    Note over DB: Trigger: só conclui com orçamento aprovado
    C->>DB: insert em avaliacoes (nota, comentario)
    Note over DB: RLS: só com contratação concluída
```

### 5.5 Por que o `update` usa `.eq('status', ...)`

Se o cliente cancela e o profissional aceita **ao mesmo tempo**, o update condicionado volta **0 linhas** para quem
chegou depois (sem erro). A tela percebe, avisa ("o cliente cancelou antes") e recarrega. É um controle de
concorrência otimista simples. O Postgres enfileira as duas transações; a segunda já enxerga o status novo.

### 5.6 Conexão do Realtime e celular

No `chat.js`, o Realtime é assinado **antes** de ler o histórico; ao conectar, o histórico é relido e mensagens
repetidas são descartadas pelo `id`. Assim nenhuma mensagem cai "no intervalo". Ao voltar para a aba, a tela relê
tudo, porque no celular o WebSocket cai quando o app vai para segundo plano.

---

## 6. Estrutura de pastas do repositório

```text
template_projeto_integrador/
├── helpme-app/                 ← FRONTEND (o app)
│   ├── *.html                  21 páginas
│   ├── assets/css/             global.css (tokens), topo.css, home.css, auth.css,
│   │                           dashboard.css, contratacao.css, admin.css
│   ├── assets/img/             logo.svg, icone.svg, icone-180.png
│   └── js/
│       ├── servicos/           camada de dados e regras (sem DOM)
│       └── telas/              um script por tela + navegacao.js
├── supabase/                   ← BANCO
│   ├── migrations/             001 a 021 (aplicadas em ordem no SQL Editor)
│   ├── seed.sql                dados de teste
│   ├── testes/                 roteiros .sql e testes .mjs
│   └── README.md               guia do banco (como aplicar, como testar RLS)
├── docs/                       ← DOCUMENTAÇÃO E PROCESSO
│   ├── PRODUCT.md, DESIGN.md, DECISOES.md, context.md, project_manifest.md
│   ├── product_backlog.md      épicos, stories, dívidas técnicas
│   ├── discovery/, requirements/  descoberta e requisitos (FR, BR, NFR)
│   ├── stories/                US-001 a US-037
│   ├── tasks/                  breakdowns técnicos + capturas de tela
│   ├── sprints/, retrospectives/  sprints 01 a 05
│   └── bdd/                    contratacao.feature, aprovacao_profissionais.feature
├── arquivos/                   insumos da disciplina (personas, requisitos, Balsamiq, PMC)
├── .agents/, .scrumaidev/      framework ScrumAIDev (workflows, skills, regras)
└── AGENTS.md                   contrato de operação dos agentes de IA
```

> O projeto nasceu antes do ScrumAIDev, por isso usa `helpme-app/` e `supabase/` em vez de `frontend/` e `database/`.

---

## 7. Frontend: páginas, scripts e organização do código

### 7.1 As 21 páginas

| Página | Para quem | O que faz | Story |
|---|---|---|---|
| `index.html` | todos | **Home de apresentação**: hero com até 3 profissionais reais, busca, categorias, "Como funciona", "Por que", seção para profissional, "Sobre nós". Também repassa links antigos do login para `entrar.html`. | US-037 |
| `entrar.html` | visitante | Login (com `?voltar=`, `?confirmado=1`, `?senha=redefinida`) | US-004, US-037 |
| `cadastro.html` | visitante | Criar conta (cliente ou profissional) com CPF, senha forte e foto | US-004, US-028, US-029 |
| `redefinir-senha.html` | visitante | Pedir link e gravar senha nova | US-011 |
| `home-cliente.html` | todos | "Serviços": grade de categorias com busca | US-001 |
| `profissionais.html` | todos | Profissionais aprovados de uma categoria, filtro cidade/bairro | US-002 |
| `profissional.html` | todos | Perfil público, Ligar/WhatsApp, avaliações, botão Contratar | US-003, US-026 |
| `solicitar-pedido.html` | cliente | Formulário de contratação | US-007 |
| `espera-cliente.html` | cliente | Contratação `solicitada` aguardando aceite (com cancelar) | US-009 |
| `servico-andamento.html` | as partes | Contratação `aceita`/`concluida`: contato, orçamento, concluir, avaliar | US-009, US-022, US-023, US-025 |
| `contratacao.html` | as partes | **Chat** da contratação | US-010 |
| `contratacoes.html` | cliente e profissional | Lista de contratações agrupada; profissional aceita/recusa aqui | US-008, US-009, US-024 |
| `meu-perfil.html` | cliente | Nome, telefone, foto, CPF mascarado | US-012 |
| `completar-perfil.html` | profissional | Cria/edita o perfil profissional e categorias; dispara a triagem | US-005 |
| `bloqueio.html` | profissional | Situação do cadastro: em análise, recusado (motivo + reenvio) ou suspenso | US-006, US-013, US-019 |
| `admin.html` | admin | Painel de indicadores | US-014, US-017 |
| `admin-analise.html` | admin | Fila de análise, aprovação em lote | US-015 |
| `admin-profissional.html` | admin | Detalhe, aprovar/recusar, suspender/reativar | US-015, US-019 |
| `admin-profissionais.html` | admin | Lista de profissionais com filtro | US-019 |
| `admin-categorias.html` | admin | Criar, editar, desativar categorias | US-018 |
| `admin-contratacoes.html` | admin | Consulta somente leitura das contratações (sem chat) | US-020 |

### 7.2 Mapa de navegação

```mermaid
flowchart LR
    I["index.html<br/>home"] --> S["home-cliente.html<br/>Serviços"]
    I --> E["entrar.html"]
    I --> CAD["cadastro.html"]
    S --> L["profissionais.html<br/>?categoria="]
    L --> PF["profissional.html<br/>?id="]
    PF -- "Contratar" --> SP["solicitar-pedido.html"]
    SP --> ESP["espera-cliente.html<br/>(solicitada)"]
    ESP -- "aceita" --> SA["servico-andamento.html<br/>(aceita/concluída)"]
    ESP --> CH["contratacao.html<br/>chat"]
    SA --> CH
    E -- "cliente" --> S
    E -- "profissional aprovado" --> CT["contratacoes.html"]
    E -- "profissional sem perfil" --> CP["completar-perfil.html"]
    E -- "pendente/recusado/suspenso" --> BL["bloqueio.html"]
    E -- "admin" --> AD["admin.html"]
    AD --> AA["admin-analise.html"] --> AP["admin-profissional.html"]
    AD --> APS["admin-profissionais.html"]
    AD --> AC["admin-categorias.html"]
    AD --> ACT["admin-contratacoes.html"]
```

### 7.3 Camada de serviços (`js/servicos/`) — sem DOM

| Arquivo | Responsabilidade |
|---|---|
| `supabase-config.js` | URL, chave anon, `MODO_DEMONSTRACAO = false`, cria o `supabaseClient`. |
| `sessao.js` | **Única regra de "quem é quem"**: `lerPapel()`, `exigirSessao(papel)`, `calcularDestino()` (para onde o login leva), `voltarSeguro()` (anti open redirect), `sair()`. |
| `tema.js` | Tema claro/escuro: segue o sistema na 1ª visita; o botão ☾/☀ salva em `localStorage['helpme-tema']`. |
| `categorias.js` | Lê categorias do banco (fonte única); `pintarSigla()` escolhe tinta branca ou escura pelo contraste WCAG. |
| `telefone.js` | Normaliza telefone (10/11 dígitos com DDD) e monta links `tel:` e `wa.me`. |
| `cpf.js` | Valida CPF com a **mesma** regra do banco (`cpf_valido`), formata. |
| `cpf-perfil.js` | Bloco de CPF mascarado em Meu perfil / Completar perfil; `resumoDoErro()` para não vazar CPF no console. |
| `senha.js` | Política de senha (8–16, lista fechada de caracteres, não conter nome/e-mail, não ser comum). |
| `foto-perfil.js` | Confere o tipo real da imagem pelos bytes, redimensiona para ≤ 512×512 em canvas (remove EXIF/GPS), envia ao bucket. |
| `contratacao-comum.js` | Ler contratação, contato da contraparte, mudar status, Realtime, orçamento (centavos), avaliação, tradução de erros. |
| `admin-comum.js` | Rótulos e utilitários das telas admin (`window.HelpMeAdmin`). |

### 7.4 Camada de telas (`js/telas/`)

Um script por página (`auth.js`, `home.js`, `cliente.js`, `profissionais.js`, `perfil-profissional.js`,
`solicitar-pedido.js`, `espera-cliente.js`, `servico-andamento.js`, `chat.js`, `contratacoes.js`, `meu-perfil.js`,
`completar-perfil.js`, `bloqueio.js`, `redefinir-senha.js`, `admin*.js`) mais o compartilhado **`navegacao.js`**:
menu por papel na barra de topo (lista única `ITENS_MENU`), menu ☰ do celular (Esc fecha, foco preso no menu aberto)
e "Voltar" pelo histórico sem criar vaivém.

### 7.5 Padrões de código que valem para todas as telas

- **IIFE** (`(function(){ ... })()`) para não criar variáveis globais.
- **Texto do banco sempre por `textContent`**, nunca `innerHTML` → evita XSS (NFR07).
- **Estados explícitos**: carregando, erro com "Tentar novamente", vazio, não encontrado.
- **Validação redundante**: a tela valida para responder rápido; o banco valida de novo para valer de verdade.
- **Mensagens com `role="alert"`/`role="status"`**, `<label>` em todo campo, `aria-invalid` + `aria-describedby` nos erros.
- **Erros técnicos só no console**; o usuário lê o que aconteceu e o que fazer, em português, sem jargão.

### 7.6 Roteamento por papel (`calcularDestino` em `sessao.js`)

```mermaid
flowchart TD
    A[Login ok] --> B{É admin?<br/>rpc eh_admin}
    B -- sim --> AD["admin.html<br/>(ou ?voltar= se for página admin)"]
    B -- não --> C{tipo_usuario}
    C -- cliente --> HC["?voltar= seguro<br/>ou home-cliente.html"]
    C -- profissional --> D{Tem perfil e<br/>≥1 categoria?}
    D -- não --> CP[completar-perfil.html]
    D -- sim --> E{status = aprovado?}
    E -- sim --> CT["?voltar= ou contratacoes.html"]
    E -- "pendente / recusado / suspenso" --> BL[bloqueio.html]
```

---

## 8. Banco de dados: modelo, tabelas e relacionamentos

### 8.1 Diagrama entidade-relacionamento

```mermaid
erDiagram
    AUTH_USERS ||--|| USUARIOS : "trigger cria"
    USUARIOS ||--o| PROFISSIONAIS : "1:1 (mesmo id)"
    USUARIOS ||--o| ADMINISTRADORES : "é admin"
    PROFISSIONAIS ||--o{ PROFISSIONAL_CATEGORIA : atua
    CATEGORIAS ||--o{ PROFISSIONAL_CATEGORIA : agrupa
    USUARIOS ||--o{ CONTRATACOES : "contrata (cliente)"
    PROFISSIONAIS ||--o{ CONTRATACOES : "é contratado"
    CONTRATACOES ||--o{ MENSAGENS : "chat"
    CONTRATACOES ||--o{ ORCAMENTOS : "valores"
    USUARIOS ||--o{ AVALIACOES : escreve
    PROFISSIONAIS ||--o{ AVALIACOES : recebe
    USUARIOS ||--o{ FAVORITOS : guarda
    PROFISSIONAIS ||--o{ FAVORITOS : "é favoritado"
    PROFISSIONAIS ||--o{ ANALISES_PROFISSIONAL : "histórico"

    USUARIOS {
        uuid id PK
        text nome
        text tipo_usuario "cliente | profissional"
        text telefone
        text cpf "único, ninguém lê pela API"
        text foto_path
    }
    PROFISSIONAIS {
        uuid id PK
        text whatsapp
        text telefone
        text cidade
        text bairro
        text descricao
        date data_nascimento "privada"
        text status_aprovacao "pendente|aprovado|recusado|suspenso"
    }
    CATEGORIAS {
        bigint id PK
        text slug UK
        text nome
        text sigla
        text cor
        bool ativa
    }
    CONTRATACOES {
        bigint id PK
        uuid cliente_id FK
        uuid profissional_id FK
        text descricao
        text endereco
        timestamptz data_desejada
        text status
    }
    ORCAMENTOS {
        bigint id PK
        bigint contratacao_id FK
        int valor_centavos
        text observacao
        text situacao "aguardando|aprovado|recusado"
    }
    MENSAGENS {
        bigint id PK
        bigint contratacao_id FK
        uuid autor_id FK
        text conteudo "1 a 1000"
    }
    AVALIACOES {
        bigint id PK
        uuid usuario_id FK
        uuid profissional_id FK
        smallint nota "1 a 5"
        text comentario
    }
```

### 8.2 As 11 tabelas

| Tabela | Criada em | Conteúdo | Pontos-chave |
|---|---|---|---|
| `usuarios` | 001 | Perfil de quem tem login (id = id do Auth) | Criada por **trigger** no cadastro. `tipo_usuario` não muda depois. `cpf` e `foto_path` desde a 020. Telefone de outra pessoa não é legível (014). |
| `profissionais` | 001 | Especialização 1:1 de `usuarios` | `status_aprovacao` só muda por admin. `data_nascimento` (18+) é **privada** (grant por coluna). |
| `categorias` | 001 | Tipos de serviço (slug, nome, sigla, cor, descrição, `ativa`) | Admin cria/edita (013); **ninguém apaga** pelo app (desativa). |
| `profissional_categoria` | 001 | N:N profissional × categoria | Dono adiciona/remove as próprias. |
| `contratacoes` | 001 | Pedido do cliente a um profissional específico | Máquina de estados no trigger. Sem DELETE. |
| `mensagens` | 001 | Chat por contratação | Só as partes; só envia em `solicitada`/`aceita`; sem editar/apagar. |
| `avaliacoes` | 001 | Nota 1–5 + comentário | Uma por cliente×profissional; só com contratação concluída (018); sem leitura pública (021). |
| `favoritos` | 001 | Lista pessoal | Tabela pronta; a tela é a US-027 (ainda To Do). |
| `administradores` | 003 | Quem é admin | RLS ligado **sem nenhuma política**: o app não lê nem escreve. Só SQL Editor. |
| `analises_profissional` | 004 | Histórico de triagem e decisões (aprovação, recusa, reenvio, suspensão, reativação) | Escrita só por funções. O profissional lê só as próprias decisões, só algumas colunas (011). |
| `orcamentos` | 015 | Valores enviados e resposta do cliente | Centavos (R$ 1,00 a R$ 100.000,00); no máximo 1 aguardando e 1 aprovado por contratação (índices únicos parciais). Escrita só por funções. |

Além disso: **view `profissionais_publicos`** (só aprovados; junta nome, contato público, cidade, categorias, média,
total de avaliações e foto) e o **bucket `avatars`** no Storage.

### 8.3 Por que uma view para o diretório

A view `profissionais_publicos` é `security_invoker = true`, ou seja, respeita o RLS de quem consulta. Ela entrega numa
consulta só o que o diretório precisa e **não expõe** `data_nascimento`. O front **nunca** lê a tabela `profissionais`
direto para o diretório. Filtro por categoria: `.contains('categorias', ['encanador'])`.

---

## 9. Regras de negócio no banco: triggers, funções e máquinas de estado

### 9.1 Ideia central

> **O RLS diz QUEM pode tentar. O trigger diz QUAL mudança é permitida. A função `security definer` entrega só as
> colunas certas quando o RLS (que libera linhas inteiras) não é suficiente.**

### 9.2 Triggers

| Trigger | Tabela | O que garante |
|---|---|---|
| `on_auth_user_created` → `handle_new_user()` | `auth.users` | Cria a linha em `usuarios` com nome e tipo (inválido vira `cliente`). Desde a 020: exige **CPF válido e não repetido** e apaga o CPF dos metadados do Auth (não vai no JWT). |
| `usuarios_proteger` → `proteger_usuario()` | `usuarios` | `tipo_usuario`, `id` e `created_at` não mudam pelo app; CPF é informado uma vez e não troca. |
| `profissionais_validar` → `validar_profissional()` | `profissionais` | 18+; insert força `pendente`; só usuário do tipo profissional cria perfil; só admin muda status (e não o próprio). |
| `contratacoes_validar` → `validar_contratacao()` | `contratacoes` | Data não pode ser passada; só o `status` muda; transições válidas (abaixo). |
| `contratacoes_impedir_admin` | `contratacoes` | Admin não contrata (009). |
| `mensagens_validar` | `mensagens` | `created_at` sempre do servidor (ninguém fura a ordem do chat). |
| `profissionais_reavaliar_aprovado` | `profissionais` | Aprovado que edita o perfil e ganha problema novo volta a `pendente` (012, BR18). |

**Truque importante — `eh_papel_cliente_api()`:** devolve `current_user in ('anon','authenticated')`. Os triggers só
aplicam as travas quando o comando vem **do app**; pelo painel (papel `postgres`) a equipe consegue corrigir dados e
rodar o seed. Por isso essa função **não pode** ser `security definer` (senão `current_user` seria sempre o dono).

### 9.3 Máquina de estados da contratação (001 + 016)

```mermaid
stateDiagram-v2
    [*] --> solicitada: cliente contrata<br/>(profissional aprovado, data futura)
    solicitada --> aceita: profissional (aprovado)
    solicitada --> recusada: profissional
    solicitada --> cancelada: cliente
    aceita --> cancelada: cliente, só SEM orçamento aprovado
    aceita --> concluida: qualquer parte, só COM orçamento aprovado
    recusada --> [*]
    cancelada --> [*]
    concluida --> [*]
```

Qualquer outra transição → erro "Transição de status inválida". "Valor aprovado" não é um status novo: é a
contratação `aceita` com um orçamento `aprovado`.

### 9.4 Ciclo de vida do profissional

```mermaid
stateDiagram-v2
    [*] --> pendente: cadastro (forçado pelo trigger)
    pendente --> aprovado: admin aprova<br/>(individual ou em lote se triagem verde)
    pendente --> recusado: admin recusa com motivo (10 a 500)
    recusado --> pendente: profissional corrige e reenvia
    aprovado --> suspenso: admin suspende com motivo
    suspenso --> aprovado: admin reativa
    aprovado --> pendente: edição gera problema novo (reanálise BR18)
```

Só `aprovado` aparece no diretório, pode ser contratado, aceitar e ser avaliado. Como todas as regras testam
`status_aprovacao = 'aprovado'`, o `suspenso` sai de tudo sem mexer nelas.

### 9.5 Triagem automática (005 + 012)

Ao salvar o perfil, `completar-perfil.js` chama `rpc('solicitar_analise')`, que roda `triar_profissional(id)` e grava
o resultado em `analises_profissional`. **A triagem só classifica; nunca aprova.**

| Tipo | Checagens |
|---|---|
| **Obrigatórias** (o próprio profissional corrige) | `email_confirmado`, `maior_18`, `cidade_bairro`, `descricao_min`, `categoria_ativa`, `contato_valido` (telefone BR com DDD válido) |
| **Sinais de suspeita** (vão para um humano; o profissional não vê) | `telefone_repetido` (igual ao de um profissional cadastrado antes), descrição com link, e-mail, 8+ dígitos ou termo bloqueado (`termos_bloqueados()`), `ja_recusado` sem aprovação depois |

Resultado: **verde** (pode ser aprovado em lote), **pendência** ou **suspeito**.

### 9.6 Funções principais (RPC)

| Função | Quem chama | Para quê |
|---|---|---|
| `contato_contraparte(id)` | partes | Cliente vê contato do profissional; profissional vê só o **primeiro nome** do cliente até aceitar, depois nome completo e telefone (BR07). |
| `minha_data_nascimento()`, `meu_telefone()`, `meu_cpf_mascarado()` | dono | Lê dado próprio que a API não expõe por coluna. |
| `telefone_publico(id)` | view | Telefone de contato só de aprovado. |
| `eh_admin()` | todos | "Quem chama é admin?" sem ler a tabela. |
| `fila_analise()`, `detalhe_profissional_admin(id)` | admin | Fila e detalhe com triagem e histórico. |
| `decidir_profissionais(ids, acao, motivo, exigir_verde)` | admin | Aprova/recusa (lote), confere tudo **na hora** e devolve feitos e ignorados. |
| `alterar_suspensao(id, acao, motivo)` | admin | Suspender/reativar com histórico. |
| `profissionais_admin(...)`, `contratacoes_admin(...)` | admin | Listas paginadas; contratações **sem** endereço, descrição ou chat (BR21). |
| `painel_admin()` | admin | **Só totais** (NFR09): usuários, status, fila, tempos, contratações 7/30 dias, taxa de aceite. |
| `solicitar_analise()`, `minhas_pendencias()`, `reenviar_para_analise()`, `minha_ultima_decisao()` | profissional | Triagem do próprio perfil, pendências, reenvio, motivo. |
| `enviar_orcamento(id, centavos, obs)` / `responder_orcamento(id, aprovar)` | profissional / cliente | Únicas portas de escrita em `orcamentos`; travam a contratação. |
| `avaliacoes_do_profissional(id)` | todos | 20 mais recentes; **sem sessão, comentário e autor vêm NULL** (021). |
| `media_avaliacoes(id)`, `total_avaliacoes(id)` | view | Média e total continuam públicos. |
| `cpf_valido(texto)` | trigger | 11 dígitos, não repetidos, dígitos verificadores. |

Todas as `security definer` têm **`search_path` fixo** (vazio ou `public`) para ninguém "sequestrar" nomes de tabela.

---

## 10. Segurança e privacidade (camada por camada)

### 10.1 Defesa em profundidade

```mermaid
flowchart TB
    U["Usuário / atacante chamando a API direto"] --> L1
    L1["1. Tela: valida e esconde botões<br/>(só conveniência)"] --> L2
    L2["2. Auth: JWT identifica quem chama<br/>(anon x authenticated, auth.uid())"] --> L3
    L3["3. Privilégios por coluna (GRANT)<br/>ex.: data_nascimento, cpf, telefone"] --> L4
    L4["4. RLS: quais LINHAS cada um lê/escreve"] --> L5
    L5["5. Triggers e CHECKs: quais MUDANÇAS valem"] --> L6
    L6["6. Funções security definer:<br/>única porta para dados sensíveis"]
```

### 10.2 Lista de controles (bom para slide)

| Risco | Controle | Onde |
|---|---|---|
| Acesso a dados de outros | **RLS ligado em todas as tabelas**; toda tabela nova liga RLS no mesmo script (D7) | migrations |
| Chave poderosa no front | Só a **anon** no front; `service_role` nunca | `supabase-config.js` |
| Profissional se autoaprovar | Trigger força `pendente` e recusa mudança de status vinda do app | 001, 003, 004 |
| Cliente virar profissional | `tipo_usuario` imutável pelo app | `proteger_usuario` |
| Ver telefone do cliente antes do aceite | `contato_contraparte` decide coluna a coluna | 001 |
| Vazar data de nascimento, CPF, telefone | Privilégio **por coluna** + funções "meu_*" | 001, 014, 020 |
| Descobrir quem contratou quem | Tabela `avaliacoes` sem leitura pública | 021 (D11) |
| Admin bisbilhotar | Admin **não lê o chat** nem endereço/descrição; painel só com totais | 006, 008 |
| Avaliação falsa | Só com contratação concluída; uma por par; sem apagar; edição só de nota e comentário | 018 |
| XSS | Texto do banco **sempre** com `textContent` | todas as telas |
| Open redirect (`?voltar=https://mal.com`) | `voltarSeguro()` aceita só `arquivo.html?query` do próprio app | `sessao.js` |
| CDN adulterada | **SRI** (`integrity` sha384) na supabase-js fixada | 21 páginas |
| Foto maliciosa / GPS na foto | Tipo pelos bytes; redesenho em canvas ≤ 512px (apaga EXIF); nome aleatório; bucket com 2 MB e tipos fixos; cada um grava só na própria pasta | `foto-perfil.js`, 020 |
| Senha fraca | 8–16, lista fechada de caracteres, não conter nome/e-mail, não ser comum (tela) + mínimo 8 e 4 tipos (Supabase Auth) | `senha.js`, painel |
| Enumeração de contas | "Esqueci a senha" responde igual exista ou não a conta (BR22) | `redefinir-senha.js` |
| Contas duplicadas | CPF obrigatório, válido e **único** | 020 |
| Texto gigante pela API | Limites de tamanho no banco iguais aos das telas | 014 |
| Hora forjada | `created_at`/`updated_at` sempre do servidor | triggers |
| `search_path` hijack | `set search_path` em toda função `security definer` | 016, 019, 020 |
| CPF no console/log | `resumoDoErro()` nunca registra o `details` do PostgREST | `cpf-perfil.js` |
| Senhas no repositório | Removidas (DEBT-010); testes pedem `HELPME_SENHA` no ambiente | `_supabase.mjs` |

### 10.3 LGPD em uma frase

O CPF tem finalidade declarada (uma conta por pessoa, mais confiança), **ninguém lê pela API** (nem o dono, que vê
mascarado), não fica no token e é apagado junto com a conta (D10).

---

## 11. Fluxos principais, passo a passo

### 11.1 Visitante encontra e chama um profissional (o caminho da urgência)

1. `index.html` → busca ("vazamento") ou categoria → `profissionais.html?categoria=encanador`.
2. A lista vem da view `profissionais_publicos` (só aprovados), com filtro por cidade e bairro.
3. `profissional.html?id=...` → **Ligar** (`tel:`) ou **WhatsApp** (`wa.me`). Sem login.

### 11.2 Cadastro e login

1. `cadastro.html`: nome, e-mail, telefone, **CPF**, senha forte, tipo (cliente/profissional) e foto.
2. `auth.signUp({ email, password, options: { data: { nome, tipo_usuario, telefone, cpf }, emailRedirectTo: 'entrar.html?confirmado=1' } })`.
3. No banco, o trigger cria `usuarios` (exigindo CPF válido e único) e apaga o CPF dos metadados.
4. Confirmação de e-mail ligada: o Supabase manda o link; ao clicar, volta para `entrar.html?confirmado=1`.
5. Login (`signInWithPassword`) → `destinoDoUsuario()` → página certa pelo papel (7.6).

### 11.3 Profissional entra no diretório

1. `completar-perfil.html`: WhatsApp, cidade, bairro, descrição, data de nascimento, categorias.
2. Insert/update em `profissionais` (status forçado `pendente`) e sincroniza categorias (insere novas antes de apagar
   desmarcadas, para nunca ficar com zero).
3. `rpc('solicitar_analise')` → triagem → verde / pendência / suspeito.
4. Enquanto não aprovado: `bloqueio.html` mostra situação, pendências e motivo; recusado pode reenviar.
5. Admin aprova em `admin-analise.html` (lote, só verdes) ou `admin-profissional.html` (individual).
6. Aprovado → aparece na view → está no diretório.

### 11.4 Contratação completa (ordem de serviço)

1. Cliente clica **Contratar** no perfil (visitante vai ao login e **volta** ao perfil por `?voltar=`).
2. `solicitar-pedido.html`: descrição, endereço, data desejada → insert em `contratacoes` (`solicitada`).
3. `espera-cliente.html`: aguardando; pode cancelar. Profissional recebe em tempo real em `contratacoes.html`.
4. Profissional aceita → os dois vão para `servico-andamento.html`; o contato completo do cliente é liberado.
5. Chat em `contratacao.html` (aberto em `solicitada` e `aceita`; depois só leitura).
6. Profissional **envia orçamento**; cliente **aprova ou recusa** (pode haver vários envios; histórico fica).
7. Com valor aprovado, qualquer parte **conclui**. Sem valor aprovado, o cliente pode **cancelar**.
8. Cliente **avalia** (nota + comentário). A média aparece no perfil público.

### 11.5 Recuperação de senha

`resetPasswordForEmail(email, { redirectTo })` → e-mail → link volta com `#access_token...&type=recovery` → o
supabase-js abre sessão de recuperação → `updateUser({ password })` → `entrar.html?senha=redefinida`. Link expirado
volta com `#error_code=otp_expired` e a tela explica.

---

## 12. Migrations: a história do banco

Aplicadas **em ordem**, manualmente, no **SQL Editor** do Supabase, pelo PO. Regra D7: depois que o banco ganhou
dados, só migrations **incrementais**; a 001 nunca é editada nem reaplicada (ela apaga e recria tudo). Cada migration
termina com uma **autoconferência** que dá ERRO se algo ficou errado, e tem um roteiro de teste em `supabase/testes/`.

| # | Nome | O que trouxe | Story |
|---|---|---|---|
| 001 | `schema` | 8 tabelas, triggers, view, `contato_contraparte`, RLS, Realtime, 6 categorias | base, D5 |
| 002 | `privacidade_data_nascimento` | `data_nascimento` fora da API | US-005 |
| 003 | `admin` | `administradores`, `eh_admin()` | US-014 |
| 004 | `fila_analise` | `analises_profissional`, fila, detalhe, decisão | US-015 |
| 005 | `triagem` | checagens obrigatórias, `categorias.ativa` | US-016 |
| 006 | `painel` | `painel_admin()` só com totais | US-017 |
| 007 | `suspensao` | status `suspenso`, suspender/reativar | US-019 |
| 008 | `contratacoes_admin` | consulta somente leitura | US-020 |
| 009 | `admin_nao_contrata` | trigger que barra admin | DEBT-009 |
| 010 | `reenvio` | pendências e reenvio | US-013 |
| 011 | `leitura_analises` | profissional lê as próprias decisões (por coluna) | US-013 |
| 012 | `suspeita` | sinais de suspeita e reanálise de aprovados | US-021 |
| 013 | `categorias_admin` | admin cria/edita categorias, formatos | US-018 |
| 014 | `privacidade_limites` | telefone fechado, limites de tamanho | DEBT-010 |
| 015 | `orcamentos` | tabela e funções de orçamento, Realtime | US-022 |
| 016 | `conclusao_com_orcamento` | concluir só com valor aprovado; cancelar aceita | US-023 |
| 017 | `contratacao_campos_obrigatorios` | descrição/endereço não podem ser só espaços | DEBT-012 |
| 018 | `avaliacoes` | só avalia quem concluiu; sem apagar | US-025 |
| 019 | `avaliacoes_publicas` | avaliações no perfil (primeiro nome) | US-026 |
| 020 | `cadastro_seguro` | CPF, foto, bucket `avatars`, correções do linter | US-028/029, SEC-001 |
| 021 | `avaliacoes_so_logado` | comentário e autor só para quem tem conta | DEBT-015, D11 |
| 022 | `favoritos` *(próxima)* | tela de favoritos | US-027 |

**Ordem de instalação do zero:** `001` → criar usuários de teste no painel (Auto Confirm) → `seed.sql` → `002` a `021`
em ordem → cadastrar o admin (ver `supabase/README.md`).

---

## 13. Identidade visual e acessibilidade

### 13.1 Identidade "Sálvia & Terracota" (D13, EPIC-009)

- **Cores** (todas como variáveis em `assets/css/global.css`, com versão clara e escura):
  sálvia `#2f6b4f` (ação principal), papel creme `#f6f3ec` (fundo), superfície `#fffdf8`, tinta `#22211e` (texto),
  terracota `#b0502a` (apoio, ponto da marca "helpme.").
- **Fontes:** Bricolage Grotesque (títulos) + Figtree (texto).
- **Tema claro e escuro:** segue o sistema na primeira visita; o botão ☾/☀ salva a escolha.
- **Barra de topo** (Início · Serviços · Sobre nós · Entrar · Cadastrar-se) em todas as telas menos o admin (barra lateral).
- **Componentes de assinatura:** "linha do serviço" (etapas), "via de cópia" do orçamento (como um talão), cabeçalho do perfil com selo "Verificado".
- Regras com nome no `DESIGN.md`: *Sage-Acts* (uma ação principal verde por bloco), *Text-Tells-State* (estado sempre escrito, não só pela cor), *Category Ink* (sigla com a tinta de maior contraste), *Two-Themes* (toda cor nova nos dois temas e testada).

Histórico: o visual passou pelas US-032 a US-035 (paletas anteriores) até a D13 substituir a paleta azul/limão.
As telas restantes serão redesenhadas nas US-038 a US-041 (Sprint 06).

### 13.2 Acessibilidade (critérios comuns de toda story)

- Sem rolagem horizontal em **360 px**; alvos de toque ≥ **44 px** (NFR04).
- `<label>` em todo campo, foco visível, mensagens com `role="alert"`/`role="status"`.
- Contraste **WCAG AA** conferido por teste automático (`epic009_tokens.mjs`) nos dois temas.
- Estado nunca só pela cor; animações respeitam `prefers-reduced-motion`.
- Menu ☰: Esc fecha, foco preso enquanto aberto.

---

## 14. Testes e qualidade

### 14.1 Tipos de teste

| Tipo | Como roda | Exemplos |
|---|---|---|
| **Roteiros SQL** | PO cola no SQL Editor; simulam usuários com `set_config('request.jwt.claims', ...)` + `set local role`; tudo dentro de transação desfeita no fim | `supabase/testes/003_admin.sql` a `021_avaliacoes_so_logado.sql` |
| **Autoconferência das migrations** | Ao aplicar, a própria migration verifica e dá ERRO se algo estiver errado | todas a partir da 003 |
| **Testes de regra (Node, sem rede)** | `node supabase/testes/sec001_regras.mjs` | CPF, senha, tipo real da foto |
| **Testes de tela (Chrome/Edge headless, Supabase simulado)** | `node supabase/testes/<nome>.mjs` | `epic009_telas`, `us037_home`, `sec001_telas`, `debt015_telas` |
| **Testes de contraste/tokens** | `node supabase/testes/epic009_tokens.mjs` | contraste dos pares, nenhuma cor fora do `global.css` |
| **Testes contra o banco real** | precisam da senha em `HELPME_SENHA` | `contratacao_api.mjs`, `contratacao_telas.mjs` |
| **BDD (revisão manual)** | cenários Gherkin | `docs/bdd/contratacao.feature`, `aprovacao_profissionais.feature` |
| **Code review cruzado** | outra pessoa revisa o PR (Definition of Done) | PRs no GitHub |

### 14.2 Como um teste de RLS funciona (exemplo para explicar)

```sql
begin;
select set_config('request.jwt.claims',
  json_build_object('sub', (select id from auth.users where email = 'prof2@helpme.test'),
                    'role', 'authenticated')::text, true);
set local role authenticated;
select count(*) from public.contratacoes;  -- esperado: 0 (prof2 não é parte)
rollback;
```

Simula o prof2 logado e confere que ele não enxerga contratações dos outros. O `rollback` desfaz tudo.

### 14.3 Definition of Done (resumo)

Critérios de aceite atendidos, testes da story passando, revisão por outra pessoa, migration aplicada e roteiro ok,
documentação (story, breakdown, backlog) atualizada, aceite do PO.

---

## 15. Processo de desenvolvimento (ScrumAIDev, sprints, Git)

### 15.1 Scrum com ScrumAIDev

O ScrumAIDev é um framework de processo com **workflows** (`/scope-idea`, `/discover`, `/requirements`,
`/sprint-planning`, `/create-user-story`, `/feature-development`, `/code-review`, `/sprint-retrospective`...) e
**skills** (arquiteto, QA, segurança, etc.) para agentes de IA trabalharem junto com a equipe, sempre com **gates de
aprovação humana**. Os artefatos ficam em `docs/`:

```mermaid
flowchart LR
    D["Discovery<br/>docs/discovery/"] --> R["Requisitos<br/>FR, BR, NFR<br/>docs/requirements/"]
    R --> B["Backlog<br/>épicos e stories"]
    B --> SP["Sprint planning<br/>docs/sprints/"]
    SP --> US["User Story<br/>docs/stories/"]
    US --> T["Breakdown técnico<br/>docs/tasks/"]
    T --> C["Código + migration<br/>+ testes"]
    C --> PR["PR + code review"]
    PR --> RET["Retrospectiva<br/>docs/retrospectives/"]
    RET --> SP
```

Rastreabilidade: requisito (FR/BR/NFR) → story (US-XXX) → tela e tabela → migration → teste.

### 15.2 Épicos

| Épico | Tema | Stories |
|---|---|---|
| EPIC-001 | Base funcional | US-001 |
| EPIC-002 | Diretório e contato (HU01–HU03) | US-002, US-003 |
| EPIC-003 | Conta e acesso | US-004 a US-006 |
| EPIC-004 | Contratação no app | US-007 a US-010 |
| EPIC-005 | Pós-contratação e engajamento (Marco 3) | US-022 a US-027 |
| EPIC-006 | Administração e aprovação | US-013 a US-021 |
| EPIC-007 | Conta do cliente | US-011, US-012 |
| EPIC-008 | Segurança do cadastro | US-028 a US-031 |
| EPIC-009 | Reformulação visual | US-036 a US-041 |

### 15.3 Sprints

| Sprint | Objetivo |
|---|---|
| 01 | Visitante encontra um profissional aprovado por categoria e chama no WhatsApp, com o Supabase real. |
| 02 | Cliente contrata, profissional aceita/recusa, os dois acompanham até concluir. |
| 03 | Admin aprova/recusa dentro do app; cliente recupera senha e mantém o perfil. |
| 04 | Triagem automática, motivo e reenvio, categorias e indicadores do admin. |
| 05 (01/12–08/12) | Cliente aprova o preço antes de concluir; só quem concluiu avalia. |
| 06 (planejada) | Redesign das telas (US-038 a US-041), favoritos, foto obrigatória. |

### 15.4 Git

- Nunca commit direto na `main`; branches curtas `feat/<id>-<slug>`, `fix/...`, `refactor/...`, `docs/...`.
- PR com revisão de outra pessoa; issues no GitHub ligadas às stories.
- Commits citam a story (`[US-037]`). Assistência de IA registrada com `Assisted-by:` (nunca `Co-authored-by` para IA).
- Repositório: 245 commits na branch atual.

---

## 16. Decisões de projeto (D1 a D13)

| # | Decisão | Em uma linha |
|---|---|---|
| D1 | Escopo do MVP | Diretório + contato é o fluxo principal. |
| D2 | Aprovação manual pelo painel | *Substituída pela D6.* |
| D3 | Projeto Supabase | URL correta `.supabase.co`; no início o banco podia ser recriado. |
| D4 | Arquivos da disciplina | Não apagar `arquivos/`. |
| D5 | Contratação direta | Contratação pelo perfil substitui o "pedido aberto estilo Uber"; chat no Marco 2; orçamento no Marco 3; sem gateway. Diretório público. |
| D6 | Área admin e triagem | Aprovação no app; triagem automática no banco; admin em tabela própria; admin não lê chat. |
| D7 | Evolução do banco | Só migrations incrementais; toda tabela nova com RLS no mesmo script. |
| D8 | Nomes das telas | `solicitar-pedido`, `espera-cliente`, `servico-andamento` reaproveitados para a contratação. |
| D9 | Tela do chat | Chat em `contratacao.html?id=`, para as duas partes, em todos os status. |
| D10 | CPF e foto | CPF obrigatório, válido e único; foto pública; minimização de dados (LGPD). |
| D11 | Avaliações | Nota pública; comentário e autor só para quem tem conta. |
| D12 | Senha | 8–16 caracteres de uma lista fechada (só para senhas novas). |
| D13 | Identidade visual | Sálvia & Terracota, modo escuro, home de apresentação, login em `entrar.html`. |

---

## 17. Como rodar o projeto

### 17.1 Rodar o app

1. Abrir a pasta do repositório no VS Code.
2. Instalar a extensão **Live Preview** (ou Live Server).
3. Abrir `helpme-app/index.html` com o Live Preview (já configurado em `.vscode/settings.json`).
   Precisa ser `http://` (não `file://`) para o link de confirmação de e-mail e a sessão funcionarem.
4. O app conecta direto no Supabase real (`MODO_DEMONSTRACAO = false`). Precisa de internet.

### 17.2 Contas de teste (seed)

`cliente@helpme.test`, `prof1@helpme.test`, `prof2@helpme.test` (aprovados), `prof3@helpme.test` (pendente) e
`admin@helpme.test`. As **senhas não ficam no repositório**: pedir ao PO.

### 17.3 Rodar os testes

```bash
node supabase/testes/epic009_tokens.mjs       # contraste e tokens
node supabase/testes/epic009_telas.mjs        # telas do redesign (Chrome/Edge)
node supabase/testes/us037_home.mjs           # home e login
node supabase/testes/sec001_regras.mjs        # CPF, senha, foto
node supabase/testes/sec001_telas.mjs         # cadastro, redefinir senha, perfil
node supabase/testes/debt015_telas.mjs        # avaliações visitante x logado
HELPME_SENHA=... node supabase/testes/contratacao_api.mjs   # banco real
```

Navegador diferente: `NAVEGADOR=<caminho do executável>`. Capturas de tela: `CAPTURAS=1`.

---

## 18. Limitações conhecidas e próximos passos

**Limitações (seja honesto na banca — isso conta pontos):**

- Sem hospedagem publicada documentada; sem CI, lint ou build.
- Migrations aplicadas à mão no SQL Editor (não há Supabase CLI no fluxo).
- Teto e lista fechada da senha valem só na tela (o Supabase Auth não permite exigir).
- `favoritos` existe no banco, mas sem tela (US-027).
- Foto de perfil ainda não é obrigatória nem aparece em todas as telas (US-030, US-031).
- Exclusão de conta só pelo painel; admin só é criado por SQL.
- Cliente não tem WhatsApp próprio no modelo (usa o telefone).
- Pagamento só simulado (orçamento aprovado, sem cobrança).
- Muitas entregas em *Review* aguardando revisão cruzada e aceite do PO.

**Próximos passos (manifesto):**

1. US-037: testar o link de confirmação do cadastro e obter a revisão do PR.
2. Revisão cruzada das entregas da Sprint 05.
3. Retrospectiva da Sprint 05 e planejamento da Sprint 06 (US-038 a US-041, US-027, US-030, US-031).
4. DEBT-001 (README com rastreabilidade HU × tela × tabela) e DEBT-002 (revisão final independente), que fecham o DoD do Marco 2.

### 18.1 Melhorias futuras (fora do escopo atual)

Itens que os documentos de discovery e de requisitos deixaram como "depois" ou "fora do escopo". Nenhum está
priorizado ainda.

| Área | Melhoria | De onde vem |
|---|---|---|
| Confiança | Sinais pós-aprovação: muitas recusas ou cancelamentos, nota baixa e denúncias levam o profissional de volta à revisão | Discovery Marco 2 (Nível C) |
| Confiança | Verificação de identidade com documento e selfie em bucket privado | Discovery Marco 2 (Nível B) |
| Confiança | Moderação e denúncia de avaliações; o profissional responder a uma avaliação | Requisitos Marco 3 |
| Contratação | Pagamento simulado; contraproposta do cliente; o profissional avaliar o cliente | Requisitos Marco 2 e 3 |
| Contratação | Valor dos orçamentos no painel e nos indicadores do admin | Requisitos Marco 3 |
| Segurança | Proteção contra senha vazada; moderação de foto pelo admin; "CPF repetido" como sinal da triagem | Requisitos cadastro seguro |
| Favoritos | Notificações, listas com nome, coração nos cards e filtros | Requisitos favoritos |
| Operação | Aprovação automática total dos cadastros verdes (hoje um humano aprova em lote) | Discovery Marco 2 |
| Produto | Definir a região de lançamento e entrar com usuários reais | `PRODUCT.md` |
| Engenharia | Deploy de teste publicado, CI rodando os testes em cada PR e aplicação das migrations por ferramenta | Requisitos Marco 2 e `context.md` |

### 18.2 Versionamento

**Como é hoje:**

| O quê | Como é versionado |
|---|---|
| Código e documentação | Git + GitHub. Branches curtas (`feat/`, `fix/`, `refactor/`, `docs/`), nunca commit direto na `main`, PR com revisão de outra pessoa, commits citando a story (`[US-037]`). |
| Banco de dados | Migrations numeradas e incrementais (`001` a `021`; a próxima é a `022_favoritos.sql`). Cada uma se confere ao ser aplicada e tem roteiro de teste. A `001` nunca é reaplicada (D7). |
| Biblioteca externa | supabase-js fixada na versão `2.120.0` com hash SRI, igual nas 21 páginas (DEBT-007). Para trocar: baixar, gerar o hash e trocar em todas as páginas de uma vez. |
| Decisões e regras | Decisões numeradas (D1 a D13), requisitos com revisão (rev. 2, rev. 3) e registro de mudanças de governança. |
| Planejamento | Sprints numeradas, stories `US-XXX`, dívidas `DEBT-XXX` e issues do GitHub. |

**Ainda não existe:** tags, releases nem changelog do produto.

**Proposta (a decidir com a equipe):**

- Versão semântica com tag no Git em cada entrega: `v1.0.0` no fechamento do Marco 2 e `v2.0.0` no Marco 3; `MINOR` para funcionalidade nova e `PATCH` para correção.
- Um `CHANGELOG.md` com o que entrou em cada versão, ligado às stories e às migrations.
- Cada versão registra a última migration aplicada (ex.: "v2.0.0 exige o banco até a 022").
- CI no GitHub rodando os testes `.mjs` em cada PR.

---

## 19. Roteiro de apresentação

Sugestão para **15 a 20 minutos**. Cada bloco aponta a seção deste documento para estudar.

| Tempo | Bloco | O que mostrar | Estudar |
|---|---|---|---|
| 1 min | Abertura | Problema da urgência + frase de posicionamento | §1, §2 |
| 2 min | Usuários e diferenciais | 4 papéis; verificado, sem taxa, registrado | §2 |
| 3 min | **Demo 1 — visitante** | Home → busca → lista → perfil → WhatsApp, **sem login** | §11.1 |
| 4 min | **Demo 2 — contratação** | Duas abas (cliente e prof): contratar → aceitar em tempo real → chat → orçamento → concluir → avaliar | §11.4 |
| 2 min | **Demo 3 — admin** | Fila com triagem verde → aprovar em lote → painel de indicadores | §9.5, §11.3 |
| 3 min | Arquitetura | Diagrama 4.1: sem backend próprio, regras no banco | §4, §5 |
| 2 min | Segurança | Tabela 10.2 (escolha 5 itens: RLS, contato após aceite, CPF, admin sem chat, SRI) | §10 |
| 1 min | Processo | Sprints, stories, decisões, testes | §14, §15 |
| 1 min | Limitações e próximos passos | §18 | §18 |

**Dicas para a demo:**

- Deixe duas janelas abertas (uma anônima) com cliente e profissional já logados.
- Tenha um profissional aprovado com avaliações para o perfil não aparecer vazio.
- Se a internet cair, o app mostra mensagem de erro amigável (o `supabaseClient` fica `null`): explique isso em vez de travar.
- Mostre um trecho de SQL (o trigger `validar_contratacao` ou a função `contato_contraparte`) — prova que a regra está no banco.

---

## 20. Perguntas prováveis da banca (com respostas)

**1. Por que não tem backend?**
O Supabase já fornece API REST, autenticação, tempo real e storage. Colocamos as regras no próprio Postgres (RLS,
triggers, funções), então elas valem mesmo para quem chama a API sem passar pelas telas. Um backend próprio seria
mais código para manter e mais um lugar para errar.

**2. A chave do Supabase está no código. Isso não é inseguro?**
É a chave **anon**, pública por desenho: ela só dá o papel `anon`, e o RLS decide o que esse papel vê. A chave
perigosa é a `service_role`, que ignora o RLS e nunca vai para o front.

**3. O que é RLS?**
Row Level Security: políticas no Postgres que filtram quais **linhas** cada usuário pode ler ou alterar, com base em
`auth.uid()`. Ex.: "contratacoes: leitura pelas partes" → só cliente e profissional daquela contratação a veem.

**4. Se o RLS filtra linhas, como vocês escondem uma coluna (ex.: data de nascimento)?**
Com **privilégio por coluna** (`grant select (colunas...)`) e com funções `security definer` que devolvem só o
necessário (`minha_data_nascimento()`, `meu_cpf_mascarado()`, `contato_contraparte()`).

**5. Como o profissional não se aprova sozinho?**
O trigger `validar_profissional` força `pendente` no cadastro e recusa mudança de status vinda do app. Só um admin
muda, e só pela função `decidir_profissionais`, que grava histórico.

**6. Como garantem que só quem contratou avalia?**
Política de insert em `avaliacoes` exige contratação `concluida` entre o autor e o profissional (018). Uma avaliação
por par (unique), sem apagar.

**7. E se o cliente cancelar e o profissional aceitar ao mesmo tempo?**
O update é condicionado ao status (`.eq('status','solicitada')`). O Postgres serializa; o segundo update volta 0
linhas e a tela avisa e recarrega.

**8. Como funciona o tempo real?**
As tabelas estão na publicação `supabase_realtime`. O navegador abre um WebSocket e assina mudanças; o Realtime
respeita o RLS, então cada um só recebe eventos das linhas que pode ler.

**9. Por que guardar valor em centavos?**
Inteiro não tem erro de arredondamento de ponto flutuante. R$ 150,00 = `15000`.

**10. E a LGPD com o CPF?**
Finalidade declarada (uma conta por pessoa e confiança); ninguém lê pela API, nem o dono (vê mascarado); não vai
no token; não muda; some com a conta (D10).

**11. Como evitam XSS?**
Todo texto que vem do banco é inserido com `textContent`, nunca `innerHTML`. Mensagens do chat, nomes, descrições.

**12. Como testaram?**
Roteiros SQL que simulam cada papel dentro de transação desfeita; autoconferência nas migrations; testes de tela com
navegador headless e Supabase simulado; testes contra o banco real; cenários BDD; revisão cruzada nos PRs.

**13. Por que HTML/CSS/JS puro?**
Restrição de stack da equipe/disciplina, zero build, fácil de abrir e entender. Organizamos com separação
`servicos/` (dados, sem DOM) × `telas/` (DOM), IIFE e um único módulo de sessão.

**14. O admin consegue ler as conversas?**
Não. Não há política de admin em `mensagens` nem em `contratacoes`; a consulta do admin é uma função que devolve só
nomes, status e datas (BR21). A autoconferência da 008 recusa qualquer política de contratação que cite `eh_admin`.

**15. Como a triagem decide?**
Checagens obrigatórias (18+, e-mail confirmado, cidade/bairro, descrição mínima, categoria ativa, contato válido) e
sinais de suspeita (telefone repetido, link/e-mail/números na descrição, termo bloqueado, recusa anterior). Resultado
verde, pendência ou suspeito. **Ela nunca aprova** — só um humano aprova.

**16. O que acontece se o profissional aprovado mudar o perfil para algo suspeito?**
O trigger `profissionais_reavaliar_aprovado` roda a triagem; se aparecer problema novo, ele volta para `pendente` e
sai do diretório até nova aprovação (BR18).

**17. Como protegem contra links maliciosos no login (`?voltar=`)?**
`voltarSeguro()` aceita só um nome de arquivo `.html` do próprio app com query; recusa `http:`, `//`, `..`, `\`,
`javascript:`.

**18. E se a CDN da supabase-js for comprometida?**
A versão é fixada (2.120.0) e o `<script>` tem `integrity` sha384: se o arquivo mudar, o navegador não executa.

---

## 21. Glossário

| Termo | Significado |
|---|---|
| **Supabase** | Plataforma "backend como serviço" sobre Postgres: Auth, API, Realtime, Storage. |
| **PostgREST** | Gera API REST a partir das tabelas/views/funções do Postgres. |
| **RLS** | Row Level Security: políticas por linha no Postgres. |
| **Política (policy)** | Regra de RLS para SELECT/INSERT/UPDATE/DELETE, com `using` (quais linhas) e `with check` (o que pode gravar). |
| **Trigger** | Função que o banco executa automaticamente antes/depois de um insert/update. |
| **`security definer`** | Função que roda com permissão do dono (não de quem chama). Usada para entregar só o necessário. |
| **`security_invoker`** | View que respeita o RLS de quem consulta. |
| **`search_path`** | Ordem de schemas onde o Postgres procura nomes; fixar evita sequestro de nomes. |
| **JWT** | Token assinado da sessão; diz ao banco quem é o usuário. |
| **anon / authenticated** | Papéis do Postgres para visitante e usuário logado. |
| **RPC** | Chamada de função do banco pela API (`supabaseClient.rpc(...)`). |
| **Realtime** | Eventos de mudança do banco via WebSocket. |
| **SRI** | Subresource Integrity: hash que o navegador confere antes de executar um script externo. |
| **Migration** | Script SQL numerado que evolui o banco de forma rastreável. |
| **Seed** | Dados de teste. |
| **IIFE** | Função que executa na hora, para não poluir o escopo global. |
| **XSS** | Injeção de script na página; evitada com `textContent`. |
| **Open redirect** | Link do próprio site que redireciona para site malicioso; evitado com `voltarSeguro()`. |
| **FR / BR / NFR** | Requisito funcional / regra de negócio / requisito não funcional. |
| **US / DEBT / EPIC** | User Story / dívida técnica / épico. |
| **PO** | Product Owner. |
| **DoD** | Definition of Done. |
| **BDD** | Behavior-Driven Development; cenários Dado/Quando/Então. |
| **WCAG AA** | Nível de acessibilidade de contraste e uso. |

---

## 22. Mapa de onde está cada coisa

| Quero entender... | Abra |
|---|---|
| Visão do produto | `docs/PRODUCT.md` |
| Decisões | `docs/DECISOES.md` |
| Estado atual do projeto | `docs/project_manifest.md` |
| Backlog completo | `docs/product_backlog.md` |
| Requisitos (FR/BR/NFR) | `docs/requirements/` |
| Uma funcionalidade específica | `docs/stories/US-XXX_*.md` + `docs/tasks/breakdown_US-XXX.md` |
| Design system | `docs/DESIGN.md` + `helpme-app/assets/css/global.css` |
| Guia do banco e testes de RLS | `supabase/README.md` |
| Esquema base | `supabase/migrations/001_schema.sql` |
| Quem pode ver o quê | políticas nas migrations 001, 011, 013, 015, 018, 020, 021 |
| Login e papéis | `helpme-app/js/servicos/sessao.js` |
| Conexão com o Supabase | `helpme-app/js/servicos/supabase-config.js` |
| Contratação, orçamento, avaliação (front) | `helpme-app/js/servicos/contratacao-comum.js`, `js/telas/servico-andamento.js` |
| Chat | `helpme-app/js/telas/chat.js` |
| Área admin | `helpme-app/js/telas/admin*.js` + migrations 003 a 013 |
| Cenários de comportamento | `docs/bdd/*.feature` |
| Sprints e retrospectivas | `docs/sprints/`, `docs/retrospectives/` |
