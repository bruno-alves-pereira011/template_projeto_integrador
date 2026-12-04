# Task Breakdown: [DEBT-015] Avaliações: visitante vê só as notas; comentário e autor só para quem tem conta

**Data:** 2026-12-03
**Participantes:** Lucas dos Santos Felipe (pedido e implementação); Bruno Alves (PO: aceite da D11, aplicar a 021)
**Estimativa total:** 1 ponto (~2 h)
**Nivel ScrumAIDev:** 1
**Spec governada:** N/A
**Contract governado:** N/A
**Padrao de erro:** N/A (nenhuma mensagem de erro nova; o visitante vê um convite, não um erro)
**BDD associado:** N/A (roteiro SQL `supabase/testes/021_avaliacoes_so_logado.sql` + teste de tela com banco simulado)
**Behavior change:** YES (API: o visitante perde a tabela `avaliacoes` e recebe a lista sem comentário e sem autor; tela: convite para entrar)
**GitHub Epic Issue:** - (dívida técnica, sem Epic)
**GitHub Parent US Issue:** [#109](https://github.com/bruno-alves-pereira011/template_projeto_integrador/issues/109) (tasks #110 a #113)
**Pull Request:** [#106](https://github.com/bruno-alves-pereira011/template_projeto_integrador/pull/106) (branch `fix/DEBT-015-avaliacoes-so-logado`), mesclado na `main` em 2026-12-03
**GitHub Sprint Container:** Milestone [Sprint: 05](https://github.com/bruno-alves-pereira011/template_projeto_integrador/milestone/1)

---

## Pre-Flight de Governanca

- **Origem:** revisão geral do projeto em 2026-12-03. Pela API real, como visitante, `GET /rest/v1/avaliacoes?select=usuario_id,profissional_id` devolvia o id de quem avaliou: qualquer pessoa descobria quais profissionais cada cliente contratou. A 019 escondia o nome, mas a tabela continuava aberta pela política `avaliacoes: leitura publica` da 001. O breakdown da US-026 já tinha registrado a observação, aguardando o PO.
- **Decisão (D11):** pedido do Lucas em 03/12, ajustado no mesmo dia. **Fica público:** nota média, total e a nota (estrelas) e data de cada avaliação. **Só para quem tem conta:** o comentário e o primeiro nome de quem avaliou. Falta o aceite do PO.
- **US exige Spec/Contract governado?** Não. Regra de privacidade no banco (RLS, privilégios e função), sem API própria; o boundary é o Supabase, documentado em `supabase/`.
- **Requisitos afetados:** FR35 e NFR15 (US-026), FR51 (US-031).
- **Touch List:** `supabase/migrations/021_avaliacoes_so_logado.sql` (novo), `supabase/testes/021_avaliacoes_so_logado.sql` (novo), `supabase/testes/019_avaliacoes_publicas.sql` (aviso no topo), `supabase/README.md`, `helpme-app/profissional.html`, `helpme-app/js/telas/perfil-profissional.js`, docs (D11, backlog, manifest, sprint 05, US-026, US-027, US-029, US-031, requisitos).
- **Fora da Touch List, de propósito:** `profissionais.js` (os cards continuam com a nota) e as telas do cliente (já leem só a própria avaliação).

## Checagem de Principios

- **É a abordagem mais simples?** Sim. A tabela fecha para o visitante, e as telas públicas leem tudo por funções `security definer` que já existiam (lista, da 019) ou são mínimas (média e total). Alternativa rejeitada: manter a tabela pública e só tirar a coluna `usuario_id` do `anon`. Ela é mais frágil: o `comentario` também ficaria legível pela tabela, e um logado continuaria lendo `usuario_id` de todo mundo.
- **Dependência externa nova?** Não.
- **Escopo respeita a Touch List?** Sim.

### Decisões de implementação

| Ponto | Decisão |
|---|---|
| Tabela `avaliacoes` | Sai `avaliacoes: leitura publica`; o `anon` perde todo privilégio; o logado lê **só a própria** (`avaliacoes: autor le a propria`). Ninguém lê `usuario_id` alheio, nem logado. |
| Média e total | Vêm de `media_avaliacoes(id)` e `total_avaliacoes(id)` (`security definer`), públicas. Sem isso a view `profissionais_publicos` (`security_invoker`) calcularia a média só com a avaliação do próprio usuário. Colunas da view iguais às da 020. |
| Lista do perfil | `avaliacoes_do_profissional` continua pública e devolve as mesmas colunas, mas `comentario` e `autor` vêm **NULL sem sessão**. Logado recebe tudo, como antes. |
| Como a tela sabe que é visitante | Pelo dado: com sessão, o `autor` nunca é NULL (nome vazio vira "Cliente"). Se a lista vier com `autor` NULL, a tela esconde autor e comentário e mostra "Entre para ver os comentários e quem avaliou", com volta ao perfil depois do login. |
| Front antes da migration | Continua funcionando: o banco ainda manda autor e comentário, e a tela mostra como hoje. |
| Front antigo depois da migration | Mostraria "Cliente" no lugar do nome. Não é vazamento, mas a 021 e o front devem subir juntos. |

---

## Tasks Tecnicas

#### [TASK-001] Migration `021_avaliacoes_so_logado.sql`
- **Estimativa:** 1 h
- **Critério de conclusão:** autoconferência da migration sem erro; roteiro A1–A13 com todas as linhas "ok" no banco real (PO).

#### [TASK-002] Perfil público: lista sem comentário e autor para o visitante
- **Estimativa:** 0,5 h
- **Critério de conclusão:** visitante vê estrelas e data de cada avaliação, média e total no topo, e o convite com link `index.html?voltar=profissional.html?...`; logado vê como antes; sem erro de JS.

#### [TASK-003] Testes
- **Estimativa:** 0,25 h
- **Critério de conclusão:** roteiro SQL A1–A13 escrito; teste de tela com banco simulado passando; `sec001_telas.mjs` sem regressão. `contratacao_telas.mjs` com `HELPME_SENHA` fica com o PO.

#### [TASK-004] Documentação
- **Estimativa:** 0,25 h
- **Critério de conclusão:** D11, backlog (DEBT-015), manifest, Sprint 05, US-026 (critério 4a), US-031, FR35, FR51 e `supabase/README.md` coerentes com a regra final.

---

## Roteiro de Testes

| ID | Cenário | Esperado | Gate |
|---|---|---|---|
| A1 | Visitante lê a tabela `avaliacoes` | Recusado (`insufficient_privilege`) | PO |
| A2 | Visitante chama `avaliacoes_do_profissional` | Notas e datas; `comentario` e `autor` NULL | PO |
| A3–A4 | Visitante na view `profissionais_publicos` | Média 4,0 e total 2; diretório continua público | PO |
| A5 | Visitante grava avaliação | Recusado | PO |
| A6–A7 | Cliente logado pela tabela | Só a própria avaliação | PO |
| A8–A9 | Cliente logado: função e view | Primeiro nome e comentário; média e total | PO |
| A10–A11 | Profissional logado | Não lê pela tabela quem o avaliou; vê pela função | PO |
| A12 | Sem avaliações | Média NULL, total 0 | PO |
| A13 | Profissional pendente, funções chamadas direto pela API | Média NULL, total 0, lista vazia | PO |
| T (`debt015_telas.mjs`) | Perfil: visitante (estrelas e data sem autor/comentário, média no topo, convite com volta), logado (autor e comentário como texto; nome vazio vira "Cliente"), sem avaliações, erro da função; cards da lista com nota | 12/12 | Done |
| Regressão | `sec001_telas.mjs` | 30/30 (38/38 depois do merge com a `main`, que trouxe os testes da US-029) | Done |
| Regressão | `contratacao_telas.mjs` (com `HELPME_SENHA`, banco real) | - | PO |

---

## Ordem de Execucao Sugerida

1. TASK-001 → TASK-002 → TASK-003 → TASK-004.
2. Code review por quem não escreveu.
3. PO aplica a `021` e publica o front no mesmo momento; roda o roteiro A1–A13.

---

## Notas

- 2026-12-03: primeira versão escondia também média, total e estrelas do visitante. Ajustada no mesmo dia a pedido do Lucas: só comentário e autor ficam para quem tem conta.
- 2026-12-03: **revisão de segurança (skill `security-expert`).** Pensando como atacante:
  - Tabela `avaliacoes`: o visitante não tem privilégio nenhum. O logado só enxerga a própria pela RLS, então ninguém lista `usuario_id` alheio. Fora do Realtime (a publicação só tem `contratacoes` e `mensagens`).
  - `avaliacoes_do_profissional` para o visitante: só nota e data. Não devolve id de avaliação nem de cliente. A decisão de esconder vem de `auth.uid()`, que sai do JWT assinado; sem o segredo do projeto, ninguém forja um `sub`.
  - **Achado corrigido:** `media_avaliacoes()`/`total_avaliacoes()` aceitavam qualquer id e revelariam pela API a nota de profissional pendente, recusado ou suspenso (a view nunca mostrou). Agora exigem `aprovado`, como a 019. Coberto pelo A13.
  - Funções `security definer` com `search_path` vazio e nomes com schema; a autoconferência da migration confere isso.
  - Front: só `textContent` e atributos; o `?voltar=` passa por `voltarSeguro()` (sem open redirect) e vai com `encodeURIComponent`.
  - **Risco aceito (registrar com o PO):** qualquer pessoa pode criar uma conta e então ver comentário e primeiro nome. A D11 protege contra raspagem anônima e contra a ligação cliente → profissional pelo `usuario_id`, não contra quem se cadastra. Isso continua coerente com a NFR15: só o primeiro nome, sem id.
- 2026-12-03: **Definition of Done.** Feito: critérios implementados, roteiro escrito, testes de tela e regressão sem login, documentação (`supabase/README.md`, D11, backlog, US-026, US-031, requisitos), dispensa de Spec, Contract e BDD registrada. Pendente: code review por outra pessoa, PO aplicar a 021 com o front e rodar o roteiro A1–A13, `contratacao_telas.mjs` com `HELPME_SENHA`, aceite da D11.
- 2026-12-03: **PR [#106](https://github.com/bruno-alves-pereira011/template_projeto_integrador/pull/106) aberto** (Behavior change YES). Antes, a branch recebeu a `main` (US-029 #105, US-032, US-033, DEBT-014): conflitos só em documentos (backlog, Sprint 05, US-029), resolvidos mantendo os dois lados. Depois do merge: `debt015_telas.mjs` 12/12 e `sec001_telas.mjs` 38/38.
- 2026-12-03: **Issues e merge.** Issue pai [#109](https://github.com/bruno-alves-pereira011/template_projeto_integrador/issues/109) e tasks #110 a #113 no milestone Sprint: 05. O PR #106 foi mesclado na `main` e a `021` já está no banco real: pela API, sem login, `GET /rest/v1/avaliacoes` responde `42501 permission denied` e `rpc/media_avaliacoes` responde. Depois entrou o #107 (US-034, perfil em layout bento); na `main` resultante, `debt015_telas.mjs` 12/12 e `sec001_telas.mjs` 38/38. Continua com o PO: roteiro A1–A13, `contratacao_telas.mjs` com `HELPME_SENHA` e aceite da D11.
