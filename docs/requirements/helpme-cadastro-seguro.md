# Requirements — Cadastro seguro: CPF, foto de perfil e senha forte

**Status:** REQUIREMENTS_READY
**Discovery de origem:** `docs/discovery/helpme-cadastro-seguro.md` (PROBLEM_READY em 2026-12-01)
**Classificacao de Processo:** HEAVY PROCESS
**Numeração:** continua a de `docs/requirements/helpme-favoritos.md` (último FR39, BR33, NFR18, A16), para as stories citarem IDs únicos no projeto.

## Intent Summary
Toda conta nova tem CPF válido e único, foto de perfil e senha forte. O CPF fica fechado para todos; a foto é pública e aparece onde a pessoa aparece no app. As contas de teste que já existem continuam funcionando e só recebem um aviso para completar o cadastro.

## Functional Requirements

### Cadastro e senha
- **FR40** — O cadastro (`cadastro.html`) pede **CPF**, com máscara enquanto digita e um texto curto dizendo para que ele serve e que não aparece para ninguém.
- **FR41** — O cadastro pede **foto de perfil** (escolher arquivo ou tirar com a câmera do celular), mostra a prévia e avisa que a foto de perfil é **pública**. Sem foto, o formulário não é enviado.
- **FR42** — O cadastro pede **senha** e **confirmação de senha**, e mostra a lista de regras da BR40 sendo cumprida enquanto a pessoa digita.
- **FR43** — A redefinição de senha (`redefinir-senha.html`, US-011) usa a mesma regra e a mesma lista da FR42.
- **FR44** — Cada recusa aparece junto ao campo, em texto claro: CPF inválido, CPF não aceito pelo servidor (inválido ou já cadastrado, sem dizer qual), senha fraca (dizendo o que falta), senhas diferentes, foto em formato não aceito ou grande demais.

### Completar e manter o cadastro
- **FR45** — **Conta nova** sem foto (envio interrompido) ou sem CPF (criada pelo painel ou pela API) é levada à tela **"Complete seu cadastro"** ao entrar e em qualquer página protegida. A tela pede só o que falta; depois de completar, a pessoa segue para o destino normal do login.
- **FR46** — **Conta que já existe** sem CPF ou sem foto vê um **aviso** "Complete seu cadastro" (no menu e no topo do próprio perfil), com link para completar, **sem** ser bloqueada em nenhuma tela.
- **FR47** — O cliente troca a foto em "Meu perfil"; o profissional, em "Completar perfil". A foto nova substitui a anterior, e a anterior é apagada do armazenamento.
- **FR48** — "Meu perfil" e "Completar perfil" mostram o CPF do dono **mascarado** (`***.456.789-**`). Conta que já existe e ainda não tem CPF pode informá-lo ali, uma única vez.

### Onde a foto aparece
- **FR49** — Perfil público do profissional (`profissional.html`) e cards da lista de profissionais (`profissionais.html`).
- **FR50** — Telas da contratação: na lista "Minhas contratações", no detalhe (`espera-cliente.html`, `servico-andamento.html`) e no chat (`contratacao.html`), a foto **da outra parte** (o cliente vê a do profissional e o profissional vê a do cliente).
- **FR51** — Lista de avaliações do perfil (US-026): a foto do autor ao lado do primeiro nome. Desde a D11 (2026-12-03) o autor só aparece para quem está logado, então o visitante não vê a foto de quem avaliou.
- **FR52** — Quem não tem foto (só contas que já existem) aparece com um avatar padrão com a inicial do nome, no mesmo tamanho, para a tela não "pular".

## Business / Domain Rules
- **BR34** — Toda **conta nova** de cliente ou profissional tem **CPF válido** (11 dígitos, dígitos verificadores corretos, não todos iguais) e **único** no app. O banco recusa o cadastro pelo app sem CPF, com CPF inválido ou repetido.
- **BR35** — O CPF é **fechado**:
  - ninguém lê o CPF pela API, nem o próprio dono (ele vê só a versão mascarada);
  - o CPF não fica nos metadados do Auth nem no token (JWT);
  - depois de salvo, o app não troca o CPF (só o suporte, pelo SQL Editor);
  - é apagado junto com a conta.
- **BR36** — Toda **conta nova** tem **foto de perfil**. Sem foto, não usa o app além da tela "Complete seu cadastro" (FR45).
- **BR37** — **Conta que já existe** é a criada **antes** da aplicação da migration desta mudança. Ela não é bloqueada por falta de CPF ou foto, só avisada (FR46). **Nenhuma conta é apagada** por esta mudança.
- **BR38** — A **foto de perfil é pública**, de cliente e de profissional: aparece para qualquer pessoa que veja aquela pessoa no app (FR49 a FR51), inclusive visitante. **Só a foto:** sobrenome, CPF e telefone continuam com as regras atuais (014, BR07, NFR15). Exceção deliberada à regra "visitante não lê dado de cliente" da 014.
- **BR39** — Foto aceita:
  - formato real JPG, PNG ou WEBP, conferido pelo conteúdo do arquivo e não pelo nome;
  - arquivo escolhido de até 5 MB;
  - salva quadrada, com no máximo 512×512 px e 2 MB, **sem os metadados da câmera** (como a localização GPS);
  - cada pessoa grava, troca e apaga só arquivos da **própria pasta**, e o perfil só aponta para a própria pasta.
- **BR40** — Senha (cadastro e redefinição):
  - de **8** a **16** caracteres (D12, DEBT-017; era até 72);
  - pelo menos uma **maiúscula**, uma **minúscula**, um **número** e um **símbolo**;
  - só **letras sem acento**, **números** e os símbolos `! @ # $ % & * _ - + = ? .` (D12): sem espaço em lugar nenhum, sem acento, emoji, invisíveis nem caracteres de código;
  - não pode ser uma **senha comum** (lista curta, como `Senha@123`);
  - não pode **conter o nome ou o e-mail** da pessoa (pedaços de 4 letras ou mais);
  - não pode ter o mesmo caractere **4 vezes seguidas**.

  O servidor (Supabase Auth) exige o tamanho mínimo e os quatro tipos de caractere; as demais regras (incluindo o máximo de 16 e a lista fechada) são só da tela. O login não aplica a regra. Senhas de contas que já existem não precisam ser trocadas.
- **BR41** — O **administrador** não precisa de CPF nem de foto: não é bloqueado nem avisado (BR10/BR11: ele não contrata nem aparece para ninguém).

## Non-Functional Requirements
- **NFR19** — BR34, BR35, BR37 (corte) e BR39 (pasta do dono, limites do armazenamento) valem **no banco**: trigger do cadastro, regra de formato, índice único, privilégio de coluna e RLS do Storage. Roteiro em `supabase/testes/` que se desfaz sozinho, como os da 003 à 019.
- **NFR20** — O PO configura o Supabase Auth no painel (Authentication → Sign In / Providers → Email → Password requirements: mínimo 8; letras minúsculas e maiúsculas, números e símbolos). Passo manual documentado na story, como a TASK-004 da US-011.
- **NFR21** — A foto é conferida e reduzida **no navegador**, sem dependência nova (assinatura do arquivo + redesenho em canvas). A prévia aparece sem travar a tela.
- **NFR22** — Acessibilidade:
  - a lista de regras da senha é anunciada ao leitor de tela e mostra o estado também por símbolo (✓ ✕), não só por cor;
  - o campo de foto tem rótulo;
  - a foto exibida tem texto alternativo com o nome da pessoa;
  - toque de 44px, 360px.
- **NFR23** — Os testes existentes continuam passando sem mudar o seed: `contratacao_api.mjs`, `contratacao_telas.mjs` e os roteiros 003 a 019, que usam contas que já existem (BR37). Testes novos de regras e de tela no navegador, **sem criar contas reais**.
- **NFR24** — **Implantação coordenada:** a migration e o front novo são publicados juntos. O cadastro antigo (sem CPF) para de funcionar depois da migration, e o front novo sem a migration não consegue enviar a foto.
- **NFR15 (atualizado)** — A lista pública de avaliações entrega o **primeiro nome e a foto** do autor; nenhum outro dado do cliente fica legível ao visitante.
- Valem para todas as telas: **NFR01** (RLS e anon key), **NFR03** (stack sem build), **NFR04** (360px), **NFR05** (acessibilidade) e texto do banco sempre por `textContent`.

## User Scenarios

### Main flow — Cadastro novo
1. A pessoa abre "Criar conta" e preenche nome, e-mail e CPF (a máscara aparece enquanto digita).
2. Cria a senha; a lista marca cada regra cumprida. Confirma a senha.
3. Escolhe a foto (ou tira com a câmera) e vê a prévia. Escolhe "contratar" ou "prestar serviços".
4. Envia. A conta é criada com o CPF; a foto é reduzida e enviada.
5. Cliente vai para a home; profissional vai para "Completar perfil", como hoje.

### Main flow — Conta de teste que já existe
1. Entra normalmente e usa o app como antes.
2. Vê "Complete seu cadastro" no menu e no perfil. Se quiser, informa o CPF (uma vez) e envia a foto.

### Main flow — Foto nas telas
1. O visitante abre a lista de profissionais e vê a foto em cada card; no perfil, vê a foto do profissional e as fotos dos autores das avaliações.
2. O profissional recebe uma contratação e vê a foto do cliente na lista, no detalhe e no chat.

### Alternative / Error / Edge cases
- **Envio da foto falha depois de a conta ser criada** (rede caiu, aba fechada): a conta existe sem foto; no próximo acesso, a pessoa cai em "Complete seu cadastro" (FR45).
- **CPF já cadastrado ou inválido** que passou da tela: o servidor recusa e a mensagem não diz qual dos dois foi (FR44).
- **Conta antiga tenta informar um CPF que já é de outra conta:** recusado, com mensagem para falar com o suporte.
- **Conta antiga tenta trocar o CPF depois de salvo:** recusado (BR35).
- **Arquivo que não é imagem com nome `.jpg`**, SVG, GIF, PDF: recusado pela assinatura (BR39).
- **Foto do iPhone (HEIC):** o navegador do iPhone normalmente converte para JPEG ao escolher; se chegar HEIC, a tela recusa e pede outra foto.
- **Foto muito grande (> 5 MB):** recusada antes do envio.
- **Troca de foto falha:** a foto anterior continua.
- **Duas abas trocando a foto:** fica a última; o arquivo da outra não fica apontado pelo perfil.
- **Conta criada pelo painel do Supabase depois da mudança** (teste, admin): admin não é afetado (BR41); qualquer outra cai em "Complete seu cadastro" pedindo CPF e foto.
- **Cadastro chamando a API direto, sem CPF:** o banco recusa (BR34). Sem `tipo_usuario`, vira cliente sem CPF e cai em "Complete seu cadastro".
- **Profissional suspenso:** some da lista e o perfil não abre, como hoje; a foto continua salva.
- **Pela API:** ler o CPF de alguém, gravar na pasta de outra pessoa ou apontar o perfil para a foto de outra pessoa: tudo recusado.

## Business / Domain Context
- Reverte a parte de CPF da decisão **D6** (16/10/2026, "não se coleta CPF nem documento — LGPD"). Nova decisão **D10** em `docs/DECISOES.md`, depois do G1, com finalidade (uma conta por pessoa; confiança entre quem contrata e quem entra na casa), minimização (só mascarado na tela, ninguém lê pela API, fora do token) e exclusão junto com a conta. Documento, selfie e verificação externa continuam fora.
- A foto pública do cliente também entra na D10 (exceção à 014).

## Technical Context & Constraints
- **Banco (aplicado pelo PO no SQL Editor; DDL nunca pelo agente):**
  - `usuarios` ganha `cpf` e `foto_path`;
  - o trigger `handle_new_user` exige o CPF e apaga a cópia dos metadados;
  - `proteger_usuario` impede trocar o CPF;
  - bucket `avatars` com RLS por pasta;
  - `foto_path` na view `profissionais_publicos`;
  - foto da outra parte em `contato_contraparte`. Muda o tipo de retorno, então é preciso `drop` + `create`, mantendo os grants;
  - foto do autor em `avaliacoes_do_profissional`;
  - correções do linter (`handle_new_user` fora da API, `search_path` fixo).
- **Corte BR37:** a data de aplicação fica gravada pela migration no próprio banco, e não no front, para o corte não depender do relógio do navegador.
- **Numeração:** a próxima migration livre é a `020`, mas a **US-027 já planejou a `020_favoritos.sql`**. A ordem é decidida no `/sprint-planning`; a que entrar depois é renumerada.
- **Protótipo:** a branch `feat/SEC-001-cadastro-seguro` já tem:
  - `cpf.js`, `senha.js`, `foto-perfil.js` e uma migration rascunho;
  - mudanças nas telas de cadastro, meu perfil e redefinir senha;
  - 61 testes passando.

  Faltam a tela "Complete seu cadastro", o bloqueio de conta nova sem foto, a foto obrigatória no cadastro, o aviso das contas existentes, a troca de foto do profissional e a exibição da foto nas telas.
- **O Supabase Auth devolve texto genérico** quando o trigger recusa o cadastro: a tela não distingue CPF inválido de repetido (por isso a FR44).
- **Confirmação de e-mail desligada hoje:** o cadastro já volta com sessão e a foto sobe na hora. Se for ligada no futuro, a foto vai pela FR45 depois do primeiro login.

## Quality Attributes
- **Segurança e privacidade:** CPF fechado no banco, fora do token e mascarado na tela; foto sem metadados da câmera; pasta do dono garantida pelo Storage.
- **Testabilidade:** roteiro SQL da migration; testes de regras (Node) e de tela no navegador com o cadastro simulado.
- **Compatibilidade:** contas e testes existentes continuam funcionando (BR37, NFR23).
- **Usabilidade:** erros junto ao campo e lista de regras da senha ao vivo, para a exigência maior não virar tentativa e erro.

## Assumptions
- **A17** — O corte entre "conta que já existe" e "conta nova" é a data em que o PO aplicar a migration (BR37).
- **A18** — Não há "remover foto", só trocar: para conta nova a foto é obrigatória.
- **A19** — A foto fica num bucket público (quem tem o endereço vê), com nome de arquivo aleatório.
- **A20** — A confirmação de e-mail continua desligada nesta mudança.
- **A21** — Sem moderação de foto nesta mudança: foto imprópria de profissional se resolve com a suspensão (US-019); moderação fica em LATER.

## Out of Scope
- Documento com foto, selfie, verificação externa de identidade, consulta do CPF na Receita, login por CPF.
- Moderação de foto pelo admin; sinal "CPF repetido" na triagem; proteção contra senha vazada; ligar a confirmação de e-mail.
- Apagar ou obrigar as contas de teste antigas.
- Tabelas-fantasma sem RLS (DEBT próprio).

## Open Questions
- Nenhuma bloqueante.

## Key Decisions Proposed
- **Tela nova `completar-cadastro.html`** para a FR45, separada de "Completar perfil" (que é só do profissional e pede cidade, categorias etc.). O roteamento fica em `sessao.js`, que já é o lugar único de "quem pode ver esta página" (DEBT-009).
- **CPF exigido pelo trigger do Auth; foto exigida pelo app** (o banco não consegue exigir a foto na criação da conta). O cadastro só é enviado com foto escolhida, e a FR45 cobre o envio interrompido.
- **Foto de cliente exposta por funções** (`contato_contraparte`, `avaliacoes_do_profissional`), e não abrindo a tabela `usuarios` de clientes ao visitante: a 014 continua valendo para todas as outras colunas.
- **Proposta de quebra em stories** (decidida no `/create-user-story`):
  1. Senha forte no cadastro e na redefinição, mais a configuração do Auth (FR42, FR43, BR40, NFR20).
  2. CPF no cadastro e no banco, mais o CPF mascarado e informado uma vez (FR40, FR44, FR48, BR34, BR35).
  3. Foto obrigatória: envio, "Complete seu cadastro", aviso das contas existentes e troca (FR41, FR45 a FR47, BR36, BR37, BR39, BR41).
  4. Foto nas telas: perfil, cards, contratação, chat e avaliações (FR49 a FR52, BR38, NFR15).
- **D10 escrita depois do G1**, antes da primeira story ir para desenvolvimento.

## Review & Adjust

O usuario pode **aprovar, editar, adicionar, remover ou reclassificar** qualquer requisito/regra antes do gate.

- [x] Proposta completa apresentada ao usuario
- [x] Ajustes solicitados incorporados
- [x] IDs estabilizados depois da revisao
- [x] Nenhuma pergunta bloqueante aberta

### User adjustments
- 2026-12-01 (R1): PO aprovou os requisitos sem mudanças (FR40 a FR52, BR34 a BR41, NFR19 a NFR24, NFR15 atualizado, A17 a A21 e as decisões propostas).

## Gate G1 — REQUIREMENTS READY

**Status:** APPROVED (2026-12-01)

**Aprovado pelo usuario:** sim
