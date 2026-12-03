# Banco de dados do HelpMe (Supabase)

| Arquivo | Para que serve |
|---|---|
| `migrations/001_schema.sql` | Cria tabelas, triggers, view, função de contato, políticas RLS, Realtime e as 6 categorias. **Apaga e recria** as tabelas do schema `public` (inclusive a antiga `pedidos`, se existir). |
| `migrations/002_privacidade_data_nascimento.sql` | Esconde `data_nascimento` da API (SELECT por coluna) e cria `minha_data_nascimento()`. **Só para bancos que rodaram o 001 antes dessa correção**; não apaga dados. O 001 atual já inclui isso. |
| `migrations/003_admin.sql` | Papel de administrador (US-014): tabela `administradores` (RLS ligado, sem políticas), função `eh_admin()` e `validar_profissional` aceitando mudança de status feita por admin. Incremental (D7): **não apaga dados**. |
| `migrations/004_fila_analise.sql` | Fila de análise (US-015): tabela `analises_profissional` (histórico; o app não lê nem escreve direto) e as funções `fila_analise()`, `detalhe_profissional_admin(id)` e `decidir_profissionais(ids, acao, motivo, exigir_verde)`. Admin não decide o próprio cadastro. Incremental: **não apaga dados**. |
| `testes/004_fila_analise.sql` | Roteiro da US-015 (F1 a F8). Desfaz tudo ao final. Precisa do `admin@helpme.test` cadastrado. |
| `migrations/005_triagem.sql` | Triagem automática (US-016): coluna `categorias.ativa`, `telefone_br(texto)`, `triar_profissional(id)` (interna) e `solicitar_analise()`, chamada pelo `completar-perfil.js` ao salvar. Grava `verde`/`pendencia` com as checagens da BR13 e faz a triagem inicial dos pendentes. Nunca muda o status. Incremental: **não apaga dados**. |
| `testes/005_triagem.sql` | Roteiro da US-016 (T1 a T9). Desfaz tudo ao final. |
| `migrations/006_painel.sql` | Indicadores do admin (US-017): `painel_admin()`, que devolve só totais (NFR09) — usuários por tipo, profissionais por status, fila e tempos, contratações 7/30 dias, taxa de aceite e categorias ativas sem aprovado. Depende da 005. Não altera dados. |
| `testes/006_painel.sql` | Roteiro da US-017 (P1 a P12). Desfaz tudo ao final. |
| `migrations/007_suspensao.sql` | Suspensão (US-019): status `suspenso`, ações `suspensao`/`reativacao` no histórico, `profissionais_admin(status, busca, limite, deslocamento)`, `alterar_suspensao(id, acao, motivo)`, `minha_ultima_decisao()` e `painel_admin()` contando suspensos. Depende da 006. Não apaga dados. |
| `testes/007_suspensao.sql` | Roteiro da US-019 (S1 a S12). Desfaz tudo ao final. |
| `migrations/008_contratacoes_admin.sql` | Consulta de contratações do admin (US-020): `contratacoes_admin(status, dias, busca, profissional_id, limite, deslocamento)`, somente leitura, só nomes, status e datas (sem endereço, descrição ou chat — BR21). Não altera dados. |
| `testes/008_contratacoes_admin.sql` | Roteiro da US-020 (C1 a C13). Desfaz tudo ao final. |
| `migrations/009_admin_nao_contrata.sql` | Admin não contrata (DEBT-009, BR10/BR11): trigger `contratacoes_impedir_admin` recusa contratação cujo cliente está em `administradores` (a conta admin é do tipo `cliente`, e a política de INSERT só olhava o tipo). Não mexe nas políticas, então a autoconferência da 008 continua valendo. Depende da 003. Não altera dados. |
| `testes/009_admin_nao_contrata.sql` | Roteiro do DEBT-009 (A1 a A4). Desfaz tudo ao final. Precisa do prof1 aprovado. |
| `migrations/010_reenvio.sql` | Motivo e reenvio (US-013, FR21/BR17): `minhas_pendencias()` (pendências obrigatórias da última triagem do próprio cadastro, sem sinais de suspeita) e `reenviar_para_analise()` (só recusado: volta a `pendente`, grava `reenvio` no histórico e roda a triagem). Depende da 005 e da 007. Não altera dados. |
| `testes/010_reenvio.sql` | Roteiro da US-013 (R1 a R16). Desfaz tudo ao final; força o status do prof3 dentro da transação. R14 espera a 011. |
| `migrations/011_leitura_analises.sql` | Leitura das decisões pela tabela (US-013, decisão do PO): política `analises_dono_le` (só as linhas do próprio cadastro, sem as de triagem) e privilégio **por coluna** (`id`, `profissional_id`, `acao`, `motivo`, `created_at`). `checagens`, `resultado` e `autor_id` continuam fechados; escrita só pelas funções. Se a 004 for rodada de novo, rode a 011 depois (a 004 faz `revoke all`). Depende da 010. Não altera dados. |
| `testes/011_leitura_analises.sql` | Roteiro da política (L1 a L13). Desfaz tudo ao final. |
| `migrations/012_suspeita.sql` | Sinais de suspeita e reanálise (US-021, BR14/BR18): `termos_bloqueados()` (lista A07, editável com `create or replace`), `sinais_descricao(texto)`, `checagens_suspeita(id)` (telefone repetido só no cadastro mais novo, link, e-mail, 8+ dígitos, termo, recusa não resolvida), `triar_profissional` com os sinais, `reavaliar_profissional(id)` (aprovado com problema novo volta a `pendente`, com `reenvio` do sistema no histórico), `solicitar_analise()` devolvendo `status` e trigger `profissionais_reavaliar_aprovado` (vale mesmo editando pela API). Retria os pendentes ao ser aplicada. Depende da 010. |
| `testes/012_suspeita.sql` | Roteiro da US-021 (U0 a U8c). Desfaz tudo ao final; força telefones, descrições e status de prof1, prof2 e prof3. |
| `migrations/013_categorias_admin.sql` | Gestão de categorias (US-018, FR22/BR20): regras de formato (slug, nome, sigla, cor `#RRGGBB`, descrição), políticas `categorias: admin cria` / `admin edita` com `eh_admin()`, privilégio só nas colunas editáveis e **nenhum DELETE** pelo app (o `cascade` levaria os vínculos). Depende da 003 e da 005. Não altera dados. |
| `testes/013_categorias_admin.sql` | Roteiro da US-018 (G1 a G18). Desfaz tudo ao final. |
| `migrations/014_privacidade_limites.sql` | DEBT-010 (banca de 2026-11-26): ninguém lê `usuarios.telefone` de outra pessoa (visitante só `id, nome`; logado `id, nome, tipo_usuario, created_at`); o diretório pega o telefone de contato por `telefone_publico()` e o dono lê o próprio por `meu_telefone()`. Limites de tamanho iguais aos das telas (nome 120, telefones 20, cidade/bairro 80, descrição do perfil 500, descrição da contratação 1000, endereço 200, comentário 500). Não altera dados. **Aplicar junto com o front da mesma branch.** |
| `testes/014_privacidade_limites.sql` | Roteiro do DEBT-010 (P1 a P20). Desfaz tudo ao final. |
| `migrations/015_orcamentos.sql` | Orçamento da contratação (US-022, FR27–FR30, BR24–BR26): tabela `orcamentos` (valor em centavos de R$ 1,00 a R$ 100.000,00, observação até 200, situação `aguardando`/`aprovado`/`recusado`), um aguardando e um aprovado por contratação (índice único), leitura só das partes, **nenhuma escrita direta pelo app**: `enviar_orcamento()` (profissional) e `responder_orcamento()` (cliente), `security definer`. Entra no Realtime. Não altera dados. |
| `testes/015_orcamentos.sql` | Roteiro da US-022 (O1 a O23). Desfaz tudo ao final; cria duas contratações cliente → prof1 e força o prof1 como aprovado. |
| `migrations/016_conclusao_com_orcamento.sql` | Concluir só com valor aprovado e cancelar antes de aprovar (US-023, BR23, FR31): troca o corpo do trigger `validar_contratacao` (001). `aceita → concluida` passa a exigir orçamento aprovado; **novo** `aceita → cancelada`, só o cliente e só sem orçamento aprovado. As transições antigas não mudam. A função continua **sem** `security definer` (de propósito: `eh_papel_cliente_api()` olha o `current_user`) e ganha `search_path` fixo. Precisa da 015. Não altera dados. |
| `testes/016_conclusao_com_orcamento.sql` | Roteiro da US-023 (C1 a C22). Desfaz tudo ao final; cria contratações cliente → prof1 em vários status e força o prof1 como aprovado. |
| `migrations/017_contratacao_campos_obrigatorios.sql` | Descrição e endereço obrigatórios no banco (DEBT-012, achado US7-09): constraints `contratacoes_descricao_preenchida` e `contratacoes_endereco_preenchido` (`~ '\S'`: vazio ou só espaços, tabs e quebras de linha é recusado, para todos). **Para antes** se já houver contratação em branco e lista os ids; não apaga nada sozinha. Precisa da 016. |
| `testes/017_contratacao_campos_obrigatorios.sql` | Roteiro do DEBT-012 (E1 a E8). Desfaz tudo ao final; força o prof1 como aprovado. |
| `migrations/018_avaliacoes.sql` | Só avalia quem teve serviço concluído (US-025, BR27 a BR29). **Apaga** as avaliações sem contratação `concluida` entre autor e profissional (BR29; no banco real, só a do seed). `autor cria`/`autor edita` passam a exigir contratação concluída; `autor apaga` sai (BR28). Permissões por coluna: o app grava `usuario_id`, `profissional_id`, `nota`, `comentario` e só edita `nota` e `comentario`; visitante sem escrita. Precisa da 015 (o seed usa `orcamentos`). |
| `testes/018_avaliacoes.sql` | Roteiro da US-025 (A1 a A16). Desfaz tudo ao final; força o prof1 como aprovado e cria contratações cliente → prof1. |
| `migrations/019_avaliacoes_publicas.sql` | Avaliações no perfil público (US-026, FR35, NFR15): `avaliacoes_do_profissional(p_profissional_id)`, `security definer` com `search_path` fixo, para visitante e logado. Devolve só `nota`, `comentario`, `autor` (**primeiro nome**; nome vazio vira "Cliente") e `criada_em`, das 20 mais recentes, e só de profissional aprovado. Não altera dados. |
| `testes/019_avaliacoes_publicas.sql` | Roteiro da US-026 (P1 a P10). Desfaz tudo ao final; troca nomes e grava avaliações do prof1 direto como postgres. |
| `migrations/020_cadastro_seguro.sql` | Cadastro seguro (SEC-001): `cpf_valido(text)`; `usuarios.cpf` (único, ninguém lê pela API; o dono vê `meu_cpf_mascarado()`) e `usuarios.foto_path`; cadastro pelo app **exige CPF válido e não repetido** e o CPF é apagado dos metadados do Auth (não vai no JWT); conta antiga informa o CPF uma vez e não troca mais; bucket `avatars` (público para leitura, 2 MB, webp/jpeg/png, cada um grava só em `<uid>/`); `foto_path` na view `profissionais_publicos`; correções do linter (`handle_new_user` fora da API, `search_path` fixo). **Publique o front junto**: o cadastro antigo não manda CPF. Não apaga dados. |
| `testes/020_cadastro_seguro.sql` | Roteiro da SEC-001 (P1 a P13). Desfaz tudo ao final; simula cadastros inserindo em `auth.users`. |
| `migrations/021_avaliacoes_so_logado.sql` | Comentário e autor das avaliações só para quem tem conta (DEBT-015, D11). Sai a leitura pública da tabela `avaliacoes` (o visitante lia `usuario_id` e descobria quem contratou quem): o visitante perde todo acesso à tabela e o logado lê por ela **só a própria** avaliação. `avaliacoes_do_profissional` continua pública, mas devolve `comentario` e `autor` **NULL sem sessão**. `media_notas`/`total_avaliacoes` da view `profissionais_publicos` vêm de `media_avaliacoes(id)`/`total_avaliacoes(id)` (`security definer`, públicas: a view é `security_invoker` e não enxerga mais a tabela). **Publique o front junto** (`profissional.html`, `perfil-profissional.js`). Não apaga dados. |
| `testes/021_avaliacoes_so_logado.sql` | Roteiro do DEBT-015 (A1 a A13). Desfaz tudo ao final; grava avaliações do prof1 direto como postgres. Substitui P1 e P5 do roteiro 019 (visitante lia autor e comentário), que passam a falhar por desenho. |
| `testes/debt015_telas.mjs` | Tela do perfil e da lista no Chrome/Edge sem janela, com Supabase simulado (sem rede, sem login): visitante vê notas sem comentário e autor, e o convite; logado vê tudo. `node supabase/testes/debt015_telas.mjs`. |
| `testes/sec001_regras.mjs` | Regras do front sem rede: CPF, senha forte e tipo real da foto (`node supabase/testes/sec001_regras.mjs`). |
| `testes/sec001_telas.mjs` | Telas de cadastro, redefinir senha, login e meu perfil no Chrome/Edge sem janela, com `signUp` falso (não cria conta); "Meu perfil" e "Completar perfil" com um cliente Supabase falso injetado antes dos scripts (US-029: CPF mascarado, recusas 23505/23514 e console sem CPF nem telefone). `node supabase/testes/sec001_telas.mjs`. |
| `testes/003_admin.sql` | Roteiro da US-014 (critérios 1, 4 e 5). Desfaz tudo ao final e mostra o relatório na mensagem de erro. |
| `seed.sql` | Dados de teste: 1 cliente, 3 profissionais (2 aprovados, 1 pendente), avaliações, 1 favorito, 1 contratação `solicitada` (cliente → prof1, daqui a 2 dias) e 2 mensagens. |

## Como aplicar (ordem)

1. **SQL Editor → cole `migrations/001_schema.sql` → Run.**
2. **Authentication → Users → Add user → Create new user**, marcando **Auto Confirm User**, para cada e-mail:
   `cliente@helpme.test`, `prof1@helpme.test`, `prof2@helpme.test`, `prof3@helpme.test`. Use uma senha forte (12+ caracteres) e guarde fora do repositório: o projeto real é acessível pela internet e o repositório pode ficar público.
3. **SQL Editor → cole `seed.sql` → Run.** A última consulta mostra os 4 usuários com tipo e status.

Por que essa ordem: a linha em `usuarios` é criada por um trigger no momento em que o login é criado no Auth. Se o
schema for rodado **depois** dos usuários, a tabela `usuarios` é recriada vazia. Para evitar esse problema, o final do
`001_schema.sql` recria (backfill) os perfis de todos os logins já existentes, e o `seed.sql` faz *upsert* — mas a
ordem recomendada continua sendo **schema → criar usuários → seed**.

Os dois scripts podem ser rodados de novo sem duplicar dados. Rodar o schema de novo apaga tudo do `public`
(inclusive contratações, mensagens e avaliações reais) — depois rode o seed outra vez.

## Cadastrar um administrador (US-014 — A09)

Admin **não** é um `tipo_usuario`: é quem tem linha em `administradores` (BR11). O app não cria, lê nem remove admins; só o SQL Editor.

1. Aplique `migrations/003_admin.sql` (uma vez) e rode `testes/003_admin.sql`: todas as linhas do relatório devem dizer `ok`.
2. **Authentication → Users → Add user → Create new user**, com **Auto Confirm User**: `admin@helpme.test`, com uma senha forte e exclusiva, guardada fora do repositório (nunca a mesma das contas de teste). O trigger cria a linha em `usuarios` como cliente.
3. No SQL Editor:

```sql
update public.usuarios set nome = 'Equipe HelpMe'
where id = (select id from auth.users where email = 'admin@helpme.test');

insert into public.administradores (usuario_id)
select id from auth.users where email = 'admin@helpme.test'
on conflict (usuario_id) do nothing;
```

4. Entre no app com essa conta: o login leva para `admin.html`.

Para remover: `delete from public.administradores where usuario_id = (select id from auth.users where email = '...');`

## Aprovar um profissional

**Pelo app (D6, US-015):** entre como admin → **Fila de análise** → **Ver detalhes e decidir** → Aprovar, ou Recusar com motivo. Cadastros com triagem verde podem ser aprovados em lote na própria fila. Toda decisão fica em `analises_profissional`.

**Pelo painel (antigo, D2):** continua funcionando, mas **não grava histórico**. Use só em emergência.

Pelo **Table Editor → `profissionais`**: altere `status_aprovacao` para `aprovado` (ou `recusado`). Ou no SQL Editor:

```sql
update public.profissionais
set status_aprovacao = 'aprovado'
where id = (select id from auth.users where email = 'prof3@helpme.test');
```

O próprio profissional **não** consegue fazer isso pelo app: o trigger `validar_profissional` força `'pendente'` no
cadastro e recusa qualquer mudança de status vinda dos papéis `anon`/`authenticated`. O painel roda como `postgres`,
que é liberado. Depois do `003`, o trigger também aceita a mudança quando `eh_admin()` é verdadeiro (a tela de
aprovação do admin chega na US-015).

## O que o front precisa saber

**Cadastro**

```js
await supabaseClient.auth.signUp({
  email, password,
  options: { data: { nome, tipo_usuario: 'cliente' /* ou 'profissional' */, telefone } }
});
```

- O trigger `on_auth_user_created` cria a linha em `usuarios` com `nome` e `tipo_usuario` (inválido/ausente → `'cliente'`).
- Profissional, **já logado**, insere o próprio perfil em `profissionais` (`id = auth.uid()`, `data_nascimento`
  obrigatória, 18+) e as linhas em `profissional_categoria`.

**Diretório** — view `profissionais_publicos` (só aprovados, leitura sem login). Colunas: `id`, `nome`, `whatsapp`,
`telefone`, `cidade`, `bairro`, `descricao`, `created_at`, `categorias` (array de slugs), `media_notas`,
`total_avaliacoes`, `foto_path`. Filtro por categoria: `.contains('categorias', ['encanador'])`.
Desde a 021 (D11), a tabela `avaliacoes` não é lida pelo visitante; `media_notas` e `total_avaliacoes` continuam públicos
(por funções). A lista do perfil, `rpc('avaliacoes_do_profissional')`, devolve `comentario` e `autor` NULL sem sessão.


**Contratação (decisão D5)** — tabela `contratacoes`:

| Ação | Quem | Como |
|---|---|---|
| Contratar | cliente logado, para profissional aprovado | `insert({ cliente_id: uid, profissional_id, descricao, endereco, data_desejada })` — status nasce `solicitada`; data no passado é recusada |
| Aceitar / recusar | o profissional contratado | `update({ status: 'aceita' })` / `'recusada'` com `.eq('id', id).eq('status', 'solicitada')` |
| Cancelar | o cliente | `update({ status: 'cancelada' })` com `.eq('status', 'solicitada')` |
| Concluir | qualquer das partes | `update({ status: 'concluida' })` com `.eq('status', 'aceita')` |

- Use o filtro `.eq('status', ...)` + `.select()`: se outra pessoa mudou o status antes, o update volta **0 linhas**
  (sem erro) e a tela deve avisar e recarregar. Sem o filtro, o banco devolve erro "Transição de status inválida".
- Só o `status` pode mudar; `updated_at` é preenchido pelo banco.
- **Contato da outra parte:** `supabaseClient.rpc('contato_contraparte', { p_contratacao_id: id })` → no máximo 1 linha
  `{ nome, telefone, whatsapp, contato_liberado }`. Para o cliente, sempre vem o contato do profissional. Para o
  profissional, antes do aceite vem só o primeiro nome do cliente (`telefone` nulo, `contato_liberado = false`); com
  status `aceita` ou `concluida` vem nome completo e telefone. Quem não é parte recebe lista vazia.
  O profissional **não** consegue ler a linha do cliente em `usuarios` diretamente.

**Chat** — tabela `mensagens` (`contratacao_id`, `autor_id`, `conteudo`, `created_at`):

- Ler: `.from('mensagens').select('*').eq('contratacao_id', id).order('created_at')`.
- Enviar: `insert({ contratacao_id, autor_id: uid, conteudo })` — 1 a 1000 caracteres (sem contar espaços nas pontas),
  só enquanto a contratação está `solicitada` ou `aceita`. Depois disso o histórico continua legível, mas não aceita
  mensagens novas. Mensagem não é editada nem apagada.
- Exibir sempre com `textContent` (NFR07).

**Realtime** — `contratacoes` e `mensagens` estão na publicação `supabase_realtime`. Cada usuário só recebe eventos
das linhas que o RLS deixa ele ler. Exemplo de chat:

```js
supabaseClient.channel('chat-' + id)
  .on('postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'mensagens', filter: `contratacao_id=eq.${id}` },
      (payload) => adicionarMensagem(payload.new))
  .subscribe();
```

## Roteiro de verificação

### 1. Estrutura (SQL Editor)

```sql
-- 8 tabelas com RLS ligado (rowsecurity = true em todas)
select tablename, rowsecurity from pg_tables where schemaname = 'public' order by 1;

-- Políticas criadas
select tablename, policyname, cmd, roles from pg_policies where schemaname = 'public' order by 1, 2;

-- Triggers
select event_object_schema, event_object_table, trigger_name
from information_schema.triggers
where trigger_name in ('on_auth_user_created', 'usuarios_proteger', 'profissionais_validar',
                       'contratacoes_validar', 'mensagens_validar');

-- Realtime: devem aparecer contratacoes e mensagens (e NÃO pedidos)
select tablename from pg_publication_tables where pubname = 'supabase_realtime';

-- Categorias, diretório e dados do seed
select slug, sigla, cor from public.categorias order by id;
-- media_notas e total_avaliacoes vêm de funções desde a 021 (D11); continuam públicos.
select nome, categorias, media_notas, total_avaliacoes from public.profissionais_publicos;
select id, status, data_desejada from public.contratacoes;
select contratacao_id, conteudo from public.mensagens order by created_at;
```

### 2. Testes manuais de RLS (SQL Editor)

Cada bloco simula um usuário: `set_config` coloca o "token" e `set local role` troca o papel. Rode cada bloco
**inteiro** (selecione tudo e Run). O `rollback` no fim desfaz qualquer alteração, então pode repetir à vontade.

```sql
-- 2.1 Visitante (anon): vê os 2 profissionais aprovados e NENHUMA contratação/mensagem
begin;
set local role anon;
select count(*) from public.profissionais;   -- esperado: 2
select count(*) from public.contratacoes;    -- esperado: 0
select count(*) from public.mensagens;       -- esperado: 0
rollback;
```

```sql
-- 2.1b Data de nascimento é privada: ERRO "permission denied for table profissionais"
-- (troque anon por authenticated e o resultado é o mesmo)
begin;
set local role anon;
select data_nascimento from public.profissionais;
rollback;
```

```sql
-- 2.2 prof1 ANTES de aceitar: vê a contratação, mas só o primeiro nome do cliente
begin;
select set_config('request.jwt.claims',
  json_build_object('sub', (select id from auth.users where email = 'prof1@helpme.test'), 'role', 'authenticated')::text, true);
set local role authenticated;
select id, status from public.contratacoes;                            -- 1 linha, 'solicitada'
select * from public.contato_contraparte((select max(id) from public.contratacoes));
                                                                       -- nome = 'Ana', telefone = null, contato_liberado = false
select count(*) from public.usuarios where tipo_usuario = 'cliente';  -- esperado: 0
rollback;
```

```sql
-- 2.3 prof1 aceita: depois disso vê nome completo e telefone do cliente
begin;
select set_config('request.jwt.claims',
  json_build_object('sub', (select id from auth.users where email = 'prof1@helpme.test'), 'role', 'authenticated')::text, true);
set local role authenticated;
update public.contratacoes set status = 'aceita'
where status = 'solicitada' returning id, status, updated_at;         -- 1 linha
select * from public.contato_contraparte((select max(id) from public.contratacoes));
                                                                       -- 'Ana Paula Rocha', telefone preenchido, true
update public.contratacoes set descricao = 'outra';                   -- ERRO: só o status pode mudar
rollback;
```

```sql
-- 2.4 Cliente: não pode aceitar; pode cancelar; não contrata pendente nem com data no passado
begin;
select set_config('request.jwt.claims',
  json_build_object('sub', (select id from auth.users where email = 'cliente@helpme.test'), 'role', 'authenticated')::text, true);
set local role authenticated;
update public.contratacoes set status = 'cancelada' where status = 'solicitada' returning status;  -- 'cancelada'
insert into public.mensagens (contratacao_id, autor_id, conteudo)
values ((select max(id) from public.contratacoes), auth.uid(), 'oi');  -- ERRO: contratação cancelada (BR08)
rollback;

begin;
select set_config('request.jwt.claims',
  json_build_object('sub', (select id from auth.users where email = 'cliente@helpme.test'), 'role', 'authenticated')::text, true);
set local role authenticated;
insert into public.contratacoes (cliente_id, profissional_id, descricao, endereco, data_desejada)
values (auth.uid(), (select id from auth.users where email = 'prof3@helpme.test'),
        'x', 'y', now() + interval '1 day');                          -- ERRO: prof3 está pendente (BR10)
rollback;

begin;
select set_config('request.jwt.claims',
  json_build_object('sub', (select id from auth.users where email = 'cliente@helpme.test'), 'role', 'authenticated')::text, true);
set local role authenticated;
insert into public.contratacoes (cliente_id, profissional_id, descricao, endereco, data_desejada)
values (auth.uid(), (select id from auth.users where email = 'prof2@helpme.test'),
        'x', 'y', now() - interval '1 hour');                         -- ERRO: data no passado (BR09)
rollback;
```

```sql
-- 2.5 prof2 (terceiro): não vê a contratação nem o chat, e não consegue escrever nele
begin;
select set_config('request.jwt.claims',
  json_build_object('sub', (select id from auth.users where email = 'prof2@helpme.test'), 'role', 'authenticated')::text, true);
set local role authenticated;
select count(*) from public.contratacoes;                              -- esperado: 0
select count(*) from public.mensagens;                                 -- esperado: 0
select * from public.contato_contraparte((select max(id) from public.contratacoes));  -- 0 linhas
insert into public.mensagens (contratacao_id, autor_id, conteudo)
values ((select max(id) from public.contratacoes), auth.uid(), 'intruso');  -- ERRO (RLS)
rollback;
```

> Observação: dentro dos blocos, `(select max(id) from public.contratacoes)` também passa pelo RLS. No bloco 2.5
> ele retorna nulo (prof2 não vê nada), e o insert falha do mesmo jeito.

### 3. Outros casos que devem falhar (adapte os blocos acima)

| Ação | Resultado esperado |
|---|---|
| Profissional tenta contratar | violação de RLS (só cliente contrata) |
| Cliente insere contratação já `aceita` ou em nome de outro cliente | violação de RLS |
| Profissional cancela; cliente aceita/recusa | erro do trigger |
| `solicitada → concluida`, `aceita → cancelada`, reabrir `concluida`/`recusada` | erro "Transição de status inválida" |
| Profissional com status `recusado` tenta aceitar | erro "Somente profissional aprovado..." |
| Mensagem só com espaços ou com 1001+ caracteres | erro de CHECK |
| Enviar mensagem em nome da outra parte | violação de RLS |
| `update`/`delete` em `mensagens`; `delete` em `contratacoes` | 0 linhas afetadas (não há política) |
| Cliente muda o próprio `tipo_usuario` | erro do trigger |
| Profissional com menos de 18 anos | erro "18 anos ou mais" |

### 4. Pelo app

1. Abrir o perfil do prof1 sem login → "Contratar" leva ao login e volta ao perfil.
2. Logar como `cliente@helpme.test` e contratar o prof2 (data futura).
3. Em outra aba anônima, logar como `prof2@helpme.test`: a solicitação aparece sozinha (Realtime); aceitar.
4. A aba do cliente muda o status sozinha; o chat funciona nas duas abas; o contato completo do cliente aparece para o prof2.
5. Concluir → o chat fica somente leitura.
6. `prof3@helpme.test` deve cair em `bloqueio.html`.

## Limitações conhecidas

- `data_nascimento` dos profissionais aprovados é legível por quem consultar a tabela `profissionais` diretamente
  (RLS filtra linhas, não colunas). O front deve usar a view `profissionais_publicos`, que não expõe essa coluna.
- O cliente não tem WhatsApp próprio no modelo: `contato_contraparte` devolve `whatsapp = null` para o cliente; o
  front pode usar o `telefone` para os dois botões.
- A lista de contratações do profissional não traz o nome do cliente (ele não lê `usuarios` do cliente); para mostrar
  o primeiro nome na lista, chame `contato_contraparte` por contratação.
- A regra "data não pode estar no passado" vale para **qualquer** insert, inclusive pelo painel.
- Se a confirmação de e-mail estiver ligada no projeto, o `signUp` não devolve sessão e o insert em `profissionais`
  logo após o cadastro falha; o profissional precisa completar o perfil depois do primeiro login.
- Exclusão de conta pelo app não está prevista (só pelo painel).
