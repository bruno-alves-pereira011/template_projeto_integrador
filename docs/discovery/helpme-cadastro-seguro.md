# Discovery — Cadastro seguro: CPF, foto de perfil e senha forte

**Status:** PROBLEM_READY
**Classificacao de Processo:** HEAVY PROCESS (aprovada pelo PO em 2026-12-01): segurança, dado pessoal sensível (CPF, LGPD) e mudança de fronteira no banco (coluna, trigger, bucket e permissões).
**Origem:** híbrido (pedido do PO em 2026-12-01 + código e banco atuais + parecer de revisão da mesma data)
**Iniciativa:** nova; ainda sem épico no backlog. IDs provisórios de requisito seguem a numeração de `docs/requirements/helpme-favoritos.md` (último FR39, BR33, NFR18, A16).

## Intent
Aumentar a confiança e a segurança do cadastro: saber com mais certeza **quem é** cada pessoa (CPF), deixar profissional e cliente **se reconhecerem** (foto) e dificultar a **invasão de contas** (senha forte).

## Problem
- **Senha fraca é aceita.** O front exige só 6 caracteres e o servidor aceita qualquer senha: em 2026-12-01 uma conta de sondagem foi criada pela API com `abcdefgh` (Supabase Auth sem política de senha). Uma conta de profissional invadida expõe contratações, chat e o contato de clientes.
- **Não há identificador único de pessoa.** A mesma pessoa cria várias contas com e-mails diferentes, por exemplo para voltar depois de ser recusada ou suspensa. Hoje a triagem detecta duplicidade só por telefone/WhatsApp repetido (assumption da D6), que é fácil de trocar.
- **Não há foto.** O cliente escolhe o profissional, e o profissional recebe o cliente em casa, só pelo nome e pela descrição.

## Users / Stakeholders relevantes
- **Cliente:** passa a informar mais dados no cadastro. Ganha confiança ao ver a foto do profissional.
- **Profissional:** é o mais afetado. O perfil público ganha foto e o cadastro ganha CPF. É também quem mais perde se a conta for invadida.
- **Administrador:** a triagem (US-016/US-021) pode ganhar o sinal "CPF repetido". Talvez precise ver a foto na análise, para moderar.
- **Titular dos dados (LGPD):** toda pessoa que informa CPF. Tem direito a saber a finalidade e a pedir exclusão.
- **PO / equipe:** aplica as migrations no SQL Editor e configura o Supabase Auth no painel. Os agentes não fazem essas duas coisas.
- **Avaliadores da disciplina:** a D6 registrou "não coletar CPF (LGPD)"; mudar isso precisa de justificativa registrada.

## Current Situation
- **Cadastro** (`cadastro.html` + `auth.js`): nome, e-mail, senha com mínimo de 6, telefone opcional e tipo. O trigger `handle_new_user` cria a linha em `usuarios` a partir dos metadados do `signUp`.
- **Supabase Auth** (lido em 2026-12-01): `mailer_autoconfirm = true`, ou seja, **sem confirmação de e-mail**; a assumption da D6 ("a confirmação será ligada") não vale hoje. Sem política de senha no servidor.
- **Redefinir senha** (US-011, em Review): também com mínimo de 6.
- **Banco:** `usuarios(id, nome, tipo_usuario, telefone, created_at)`. O telefone pessoal está fechado para outros usuários desde a 014. Não há bucket de Storage.
- **Decisão D6 (2026-10-16):** "Não se coleta CPF nem documento (LGPD)". No discovery do Marco 2, CPF, foto de documento e selfie ficaram em OUT, e um bucket privado de documentos ficou em LATER.
- **Linter de segurança do Supabase (2026-12-01):**
  - `handle_new_user` pode ser chamada pela API.
  - Três funções estão sem `search_path` fixo.
  - A proteção contra senha vazada está desligada.
  - As tabelas-fantasma `usuario` e `solicitacao` estão sem RLS. Isso é fora deste escopo e vai para um item próprio.
- **Protótipo já escrito** na branch `feat/SEC-001-cadastro-seguro`, sem commit. Foi feito **antes** deste Discovery, e por isso as decisões dele não estão aprovadas:
  - migration `020_cadastro_seguro.sql`, não aplicada;
  - `cpf.js`, `senha.js` e `foto-perfil.js`;
  - telas de cadastro, meu perfil e redefinir senha;
  - testes: 39 de regras e 22 de tela, todos passando.

  Ele serve de **spike**: depois da story aprovada, é ajustado ao escopo decidido aqui.

## Desired Outcome
- Nenhuma conta nova é criada com senha fraca, nem pelo app nem chamando a API direto.
- **Toda** pessoa (cliente e profissional) tem CPF válido, no máximo uma conta por CPF, e o CPF nunca fica legível para outra pessoa.
- **Toda** pessoa tem foto de perfil real, sem os metadados da câmera (como a localização GPS) e sem permitir arquivo que não seja imagem.

## Success Criteria
- Tentar cadastrar com `abcdefgh` falha **no front e no servidor** (Supabase Auth configurado pelo PO).
- A redefinição de senha usa a mesma regra do cadastro.
- CPF inválido ou já usado em outra conta é recusado **pelo banco**. Nenhum usuário lê o CPF de outro pela API, e o CPF não fica nos metadados do Auth nem no token (JWT). Roteiro SQL confere.
- O cadastro não termina sem foto. A foto enviada tem no máximo 2 MB, é JPG, PNG ou WEBP e é salva sem os metadados da câmera. Cada pessoa só grava na própria pasta do bucket. Teste de tela confere.
- Uma conta **nova** sem foto (envio interrompido) não consegue usar o app até enviar a foto. As **contas que já existem** só recebem um aviso para completar o cadastro e continuam usando o app normalmente (Q4).
- A foto de perfil de cliente e de profissional é pública e aparece onde a pessoa aparece no app (Q5).
- Critérios comuns do projeto: 360px, toque de 44px, erro junto ao campo, `textContent` para dado do banco e acessibilidade (a lista de regras de senha é anunciada e o estado não aparece só por cor).

## Scope

### IN (proposto)
- **Senha forte** no cadastro e na redefinição de senha:
  - pelo menos 8 caracteres, com maiúscula, minúscula, número e símbolo;
  - campo de confirmação de senha;
  - lista de regras atualizada enquanto a pessoa digita;
  - mesma regra configurada no Supabase Auth (passo do PO no painel).
- **[DECIDIDO Q1/Q2] CPF obrigatório para todos** (cliente e profissional), validado no front e no banco:
  - único;
  - fechado para leitura pela API;
  - mostrado ao dono só mascarado;
  - não pode ser trocado pelo app depois de salvo;
  - a tela de cadastro diz para que o CPF serve (finalidade, LGPD).
- **[DECIDIDO Q3] Foto de perfil obrigatória para todos**:
  - bucket próprio;
  - conferência do tipo real do arquivo;
  - redução para 512×512, o que remove os metadados;
  - cada pessoa grava só na própria pasta;
  - troca da foto pelo perfil (cliente em "Meu perfil"; profissional em "Completar perfil").
- **[DECIDIDO Q4] Contas que já existem** (todas de teste): recebem um **aviso** para completar CPF e foto, mas **continuam usando o app normalmente**. Nenhuma conta é apagada.
- **[DECIDIDO Q4] Contas novas** (criadas a partir da entrada desta mudança): CPF e foto obrigatórios. Se a foto não chegou (envio interrompido), a conta é levada a uma tela para enviá-la antes de usar o app.
- **[DECIDIDO Q5] Foto de perfil pública** para cliente e profissional. Proposta de onde aparece nesta iniciativa (ajustável):
  - perfil público do profissional e cards da lista de profissionais;
  - telas da contratação e chat: foto da outra parte (cliente vê o profissional e vice-versa);
  - lista pública de avaliações (US-026): foto do autor ao lado do primeiro nome (pedido do PO no G0);
  - "Meu perfil" e "Completar perfil" (a própria foto, com troca).
- Correções do linter que tocam o cadastro: `handle_new_user` fora da API e `search_path` fixo em `proteger_usuario` e `eh_papel_cliente_api`.
- **Nova decisão D10** em `docs/DECISOES.md`, substituindo a parte de CPF da D6: coleta de CPF de todos, com finalidade (uma conta por pessoa e mais confiança entre cliente e profissional), minimização (só mascarado na tela, ninguém lê pela API) e exclusão junto com a conta. Documento, selfie e verificação externa continuam fora.

### OUT (proposto)
- Documento com foto, selfie e verificação de identidade por API externa (Serpro, idwall etc.): continuam fora, como na D6.
- Consulta do CPF na Receita Federal: o app confere só o formato e os dígitos verificadores.
- Login por CPF: o login continua por e-mail.
- Tabelas-fantasma sem RLS (`usuario`, `solicitacao`, `avaliacao`, `categoria`, `favorita`): vão para um DEBT próprio, por envolver exclusão de tabelas.

### LATER
- Sinal "CPF repetido" na triagem automática (US-016/US-021).
- Moderação de foto pelo admin (ver a foto na fila de análise e recusar por ela).
- Apagar ou exigir CPF e foto das contas de teste antigas (decisão do PO: não agora).
- Proteção contra senha vazada (HaveIBeenPwned), que depende do plano do Supabase.
- Ligar a confirmação de e-mail no Supabase. Hoje está desligada; vale um item próprio, porque afeta a US-011 e a triagem.

## Constraints / Feasibility
- **LGPD:** CPF é dado pessoal (não é "sensível" no sentido do art. 5º, II, mas é identificador forte). Coletá-lo exige:
  - **finalidade** declarada na tela;
  - **minimização**: coletar só de quem precisa, e mostrar só mascarado;
  - **segurança**: nenhuma leitura pela API e fora do token;
  - forma de **exclusão**: já existe pelo `on delete cascade` da conta.
- **Stack fixa:** HTML/CSS/JS sem build e Supabase com RLS. Nenhuma dependência nova. O protótipo cumpre isso.
- **DDL e escrita no banco são do PO** (manifest; D6 "Agentes não acessam o painel"). A política de senha do Auth também só pode ser configurada pelo PO no painel; o conector do agente não alcança essa configuração.
- **Migrations só incrementais (D7).** A próxima livre é a `020`, mas **a US-027 (favoritos, To Do) já planejou a `020_favoritos.sql`**. O número é decidido no planejamento da sprint.
- **O Supabase Auth troca a mensagem do trigger por um texto genérico** ("Database error saving new user"): a tela não distingue "CPF inválido" de "CPF já cadastrado".
- **Contas criadas pelo painel** (Authentication → Add user, usadas pelo `seed.sql` e pelo admin) não passam metadados: o trigger não pode exigir CPF delas sem quebrar esse fluxo.
- Há 16 contas em `usuarios` sem CPF e sem foto.
- **O banco não consegue exigir a foto no momento do cadastro.** A foto só pode ser enviada depois que a conta existe (o bucket só aceita quem está logado). Para a foto ser de fato obrigatória nas contas novas, quem ficar sem ela é barrado depois, no app (`sessao.js`, o mesmo lugar que já manda o profissional sem categoria para "Completar perfil"). O CPF, ao contrário, o banco exige no próprio cadastro.
- **Testes existentes usam contas do seed** (`contratacao_api.mjs`, `contratacao_telas.mjs` e roteiros SQL). Como as contas existentes não são barradas (Q4), esses testes continuam valendo sem mexer no seed.
- **Foto pública de cliente muda uma regra de privacidade.** Hoje o visitante não lê nada de cliente em `usuarios` (014, NFR15: na lista de avaliações só sai o primeiro nome). A foto do cliente pública é exceção deliberada do PO e entra na D10. Só a foto: CPF, telefone e sobrenome continuam fechados.

## Assumptions
- [ASSUMPTION] A política de senha vale para senhas **novas** (cadastro e redefinição). Contas existentes não são obrigadas a trocar a senha.
- [ASSUMPTION] **"Conta que já existe" = criada antes da data em que a migration desta mudança for aplicada** (corte por `created_at`). Toda conta criada depois é "nova", inclusive se criada pelo painel do Supabase ou pela API sem `tipo_usuario`: sem CPF ou sem foto, cai na tela de completar.
- [ASSUMPTION] O aviso para as contas existentes aparece no app (por exemplo, uma faixa em "Meu perfil"/"Completar perfil" e no menu), sem bloquear nenhuma tela.
- [ASSUMPTION] O **administrador** não precisa de CPF nem foto: ele não contrata nem aparece para ninguém (BR10/BR11), e a conta dele é criada pelo painel.
- [ASSUMPTION] A foto é **pública para leitura** (quem tem o endereço consegue ver) e o caminho do arquivo tem um nome aleatório, que não dá para adivinhar.
- [ASSUMPTION] Nenhum dado é apagado: CPF e foto são colunas novas e opcionais para quem já existe.

## Risks
- **Contradiz uma decisão registrada (D6)** que já foi apresentada como cuidado com a LGPD. Mitigação: nova decisão D10 com finalidade, minimização e proteção, aprovada pela equipe; ou manter a D6 e entregar só senha e foto (Q1).
- **Vazamento de CPF.** Seria o pior dano possível desta iniciativa. Mitigação:
  - privilégio de coluna, de modo que ninguém lê o CPF pela API;
  - CPF apagado dos metadados do Auth;
  - só a versão mascarada aparece na tela;
  - roteiro SQL que confere tudo isso.
- **Enumeração de CPF.** A mensagem de "CPF já cadastrado" revela que aquele CPF tem conta. Mitigação: o texto genérico do Auth não separa "inválido" de "repetido"; continua sendo um risco aceito.
- **Foto imprópria no perfil público**, enquanto não há moderação. Mitigação: moderação em LATER; o admin já pode suspender o profissional (US-019).
- **Colisão da migration 020 com a US-027.** Mitigação: decidir a ordem no `/sprint-planning` e renumerar a que entrar depois.
- **Mudança coordenada.** Se a migration entrar sem o front novo, o cadastro antigo, que não manda CPF, para de funcionar. Mitigação: o PO aplica a migration e publica o front no mesmo momento, como foi feito na 014.
- **Mais atrito no cadastro** (CPF, confirmação, foto obrigatória) pode reduzir os cadastros. Aceito pelo PO (Q2/Q3: obrigatórios para todos). Mitigação: tela clara sobre para que servem, e foto aceitando direto a câmera do celular.
- **Contas antigas sem CPF nem foto convivem com a regra nova** (Q4). São só de teste; quando o app tiver usuários reais, decidir se elas são apagadas ou obrigadas (LATER).
- **Foto de cliente pública** (Q5): o rosto do cliente fica visível para qualquer pessoa que veja onde ele aparece. Mitigação: a tela de cadastro avisa que a foto de perfil é pública; só a foto é aberta (CPF, telefone e sobrenome continuam fechados).

## Open Questions
- [RESOLVIDA 2026-12-01] Q1 — Reverter a D6: **sim**, coletar CPF, com a decisão D10.
- [RESOLVIDA 2026-12-01] Q2 — CPF de quem: **de todos** (cliente e profissional).
- [RESOLVIDA 2026-12-01] Q3 — Foto: **obrigatória para todos**.
- [RESOLVIDA 2026-12-01] Q4 — Contas que já existem (de teste): só **aviso** para completar, continuam usando normalmente, nenhuma é apagada. Contas novas: CPF e foto obrigatórios.
- [RESOLVIDA 2026-12-01] Q5 — Foto de perfil **pública** para cliente e profissional.
- [BLOCKING: não] Corte entre "conta existente" e "conta nova" pela data de aplicação da migration (ver Assumptions).
- [BLOCKING: não] Telas onde a foto aparece nesta iniciativa (proposta em IN); o detalhe fica para os Requirements.
- [BLOCKING: não] Regras exatas da senha: mínimo de 8, maiúscula, minúscula, número e símbolo; recusar senhas comuns, nome ou e-mail dentro da senha e o mesmo caractere 4 vezes seguidas. Proposta: manter como no protótipo.
- [BLOCKING: não] Nome do item no backlog: épico novo ("Segurança do cadastro") ou dentro de um épico existente. Fica para o Modo Backlog do `/create-user-story`.

## Review & Adjust

- [x] Usuario revisou a proposta completa
- [x] Alteracoes solicitadas foram incorporadas
- [x] Decisoes relevantes foram confirmadas
- [x] Nao existem perguntas bloqueantes abertas

### User adjustments
- 2026-12-01 (C0): HEAVY PROCESS aprovado.
- 2026-12-01 (D1, rodada 1): PO respondeu Q1 = coletar CPF (reverte a D6, nova D10), Q2 = CPF de todos, Q3 = foto obrigatória para todos. Abertas Q4 (contas sem CPF/foto) e Q5 (onde a foto aparece), consequências diretas da Q3.
- 2026-12-01 (D1, rodada 2): PO respondeu Q4 = contas existentes (de teste) só recebem aviso e continuam usando normalmente, nenhuma é apagada; contas novas exigem CPF e foto. Q5 = foto de perfil pública para cliente e profissional. Agente registrou o corte por data da migration e as telas propostas como suposições, para confirmação no G0.
- 2026-12-01 (G0): PO aprovou o Discovery com as suposições como estão e moveu "foto do autor na lista pública de avaliações" de LATER para IN.

## Gate G0 — PROBLEM READY

**Status:** APPROVED (2026-12-01)

**Aprovado pelo usuario:** sim
