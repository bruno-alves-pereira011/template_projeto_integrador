# User Story: [US-031] Foto de perfil nas telas do app

**Epic:** EPIC-008 Segurança do cadastro
**GitHub Epic Issue:** -
**GitHub US Issue:** -
**Prioridade:** Média
**Story Points:** 5
**Sprint:** -
**Status:** To Do
**Behavior Change Esperado:** YES

---

## Historia

**Como** cliente, profissional ou visitante
**Eu quero** ver a foto de perfil das pessoas onde elas aparecem no app
**Para que** eu reconheça com quem estou falando, quem vou contratar e quem escreveu cada avaliação

### Contexto Adicional

Decisão do PO (Q5 do Discovery e G0): a foto de perfil é **pública**, de cliente e de profissional, e aparece também nas avaliações. É uma exceção deliberada à 014, que fechava os dados de cliente ao visitante. **Só a foto** abre: CPF, telefone e sobrenome continuam fechados. A foto do cliente chega às telas por função/view, sem abrir a tabela `usuarios`.

- **Requisitos de origem:** FR49, FR50, FR51, FR52, BR38, NFR15 (atualizado) (`docs/requirements/helpme-cadastro-seguro.md`)
- **Discovery:** `docs/discovery/helpme-cadastro-seguro.md`
- **Decisão:** D10 (`docs/DECISOES.md`)
- **Dependências:** **US-030** (coluna `foto_path`, bucket e `urlDaFoto`).

### Pontos de Esclarecimento

- Nenhum ponto pendente.

---

## Criterios de Aceitacao

- [ ] **Critério 1:** O perfil público do profissional (`profissional.html`) e cada card da lista de profissionais (`profissionais.html`) mostram a foto (FR49).
- [ ] **Critério 2:** "Minhas contratações" (cards), o detalhe (`espera-cliente.html`, `servico-andamento.html`) e o chat (`contratacao.html`) mostram a foto **da outra parte**, em qualquer status, para cliente e profissional (FR50).
- [ ] **Critério 3:** A lista de avaliações mostra a foto do autor ao lado do primeiro nome (FR51, NFR15). Desde a D11 (DEBT-015, migration 021) o autor (e, portanto, a foto dele) é **só para quem tem conta**: vem pela `avaliacoes_do_profissional`, que devolve autor NULL ao visitante.
- [ ] **Critério 4:** Quem não tem foto (só contas existentes) aparece com um avatar com a inicial do nome, no mesmo tamanho; foto que não carrega (arquivo apagado, rede) também cai no avatar (FR52).
- [ ] **Critério 5:** A foto tem `alt` com o nome mostrado ao lado; nenhum dado além do que já aparece hoje passa a ser exibido (BR38, NFR22).
- [ ] **Critério 6:** No banco, com roteiro SQL em que todas as linhas dão "ok" (BR38, NFR15, NFR19):
  - `profissionais_publicos` devolve `foto_path` (só profissional aprovado, como hoje);
  - `contato_contraparte` devolve a foto da outra parte só para quem é parte da contratação;
  - `avaliacoes_do_profissional` devolve primeiro nome + foto do autor e mais nada;
  - o visitante continua sem ler qualquer outra coluna de cliente;
  - os grants das funções recriadas continuam os mesmos.
- [ ] **Critério 7:** Os testes existentes continuam passando: `contratacao_api.mjs`, `contratacao_telas.mjs` e os roteiros 014, 019 e da US-012 (NFR23).
- [ ] **Critério 8:** **Mobile (NFR04):** fotos não quebram o layout em 360px (cards e cabeçalho do chat).
- [ ] **Critério 9:** **Segurança (NFR01):** a URL da foto é montada só a partir de caminho no formato esperado; dado do banco sempre por `textContent`/atributo, nunca `innerHTML`.

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 1
- **Justificativa do nivel:** comportamento observável; mudança em view e funções do banco conferida por roteiro SQL.
- **US exige Spec governada?** Não
- **Justificativa da Spec:** regras em `docs/requirements/helpme-cadastro-seguro.md` (BR38, NFR15).
- **Spec prevista:** N/A
- **US exige Contract governado?** Não
- **Justificativa do Contract:** a view e as funções já existem; ganham uma coluna, documentada em `supabase/`.
- **Contract previsto:** N/A
- **Padrao de erro aplicavel:** N/A
- **BDD previsto:** N/A (roteiro SQL + testes de tela)
- **Gates opcionais aplicaveis:** N/A; roteiro SQL em `supabase/testes/` (NFR19)
- **Touch List preliminar:** supabase/migrations/0NN_foto_nas_telas.sql (novo, só as duas funções; `foto_path` na view já está na `020`), supabase/testes/0NN_foto_nas_telas.sql (novo), supabase/README.md, helpme-app/js/servicos/foto-perfil.js (avatar com inicial), helpme-app/js/servicos/contratacao-comum.js, helpme-app/js/telas/profissionais.js, helpme-app/js/telas/perfil-profissional.js, helpme-app/js/telas/contratacoes.js, helpme-app/js/telas/espera-cliente.js, helpme-app/js/telas/servico-andamento.js, helpme-app/js/telas/chat.js, HTML e CSS dessas telas
- **Task Issues previstas:** N/A

---

## Mockups/Wireframes

Foto redonda: cerca de 48px nos cards, 96px no perfil público, 40px no cabeçalho do chat e nas contratações, 32px nas avaliações. Seguir `global.css` e `dashboard.css`.

---

## Notas Tecnicas

### Arquitetura

- **Componentes afetados:** ver Touch List.
- **APIs necessarias:** view `profissionais_publicos`, RPCs `contato_contraparte` e `avaliacoes_do_profissional`, Storage `getPublicUrl`.
- **Database changes:** Migration nova:
  - `profissionais_publicos` com `foto_path` no fim: **já feito pela `020`** (aplicada em 01/12);
  - `contato_contraparte` e `avaliacoes_do_profissional` com a coluna de foto. A mudança de tipo de retorno exige `drop` + `create`, com os grants refeitos;
  - autoconferência.
- **Referencias do modelo de dados:** `014_privacidade_limites.sql` (view e `telefone_publico`), `019_avaliacoes_publicas.sql` (função de avaliações), função `contato_contraparte` (US-009)
- **Erros observaveis esperados:** foto que não carrega → avatar com inicial (sem mensagem de erro).

### Dependencias

- [ ] US-030 concluída (coluna, bucket e `urlDaFoto`).
- [ ] PO aplica a migration e publica o front juntos (NFR24): o front antigo continua funcionando com a view nova (coluna a mais), mas o front novo precisa das funções novas.

### Consideracoes de Performance

- Imagens com `loading="lazy"`, `width`/`height` fixos (sem "pular" a tela) e arquivo já reduzido (512 px) pela US-030.

---

## Plano de Testes

### Testes Unitarios

- [ ] N/A (sem runner no projeto); montagem do avatar com inicial coberta no teste de tela.

### Testes de Integracao

- [ ] Roteiro SQL da migration (desfaz tudo ao final), cobrindo o Critério 6.
- [ ] Teste de tela: foto nos cards, no perfil, nas avaliações, nas contratações e no chat; avatar com inicial para quem não tem foto e para imagem que falha.
- [ ] Regressão: `contratacao_api.mjs`, `contratacao_telas.mjs`, roteiros 014, 019 e US-012.

### Testes de Contract

- [ ] N/A

### Testes Manuais

- [ ] Visitante vê fotos na lista e no perfil; a foto de quem avaliou, só o usuário logado (D11).
- [ ] Cliente e profissional veem a foto um do outro numa contratação e no chat.
- [ ] 360px e leitor de tela (o `alt` lê o nome).

### BDD / Cenarios de Comportamento

- [ ] N/A

---

## Tasks (Breakdown)

- [ ] **[TASK-001]** Migration (view + duas funções) e roteiro SQL
  - GitHub Task Issue: N/A
  - Estimativa: -
  - Assignee: -
- [ ] **[TASK-002]** Avatar reutilizável (foto ou inicial) em `foto-perfil.js` + CSS
  - GitHub Task Issue: N/A
  - Estimativa: -
  - Assignee: -
- [ ] **[TASK-003]** Foto na lista e no perfil público, com as avaliações
  - GitHub Task Issue: N/A
  - Estimativa: -
  - Assignee: -
- [ ] **[TASK-004]** Foto da outra parte nas contratações e no chat
  - GitHub Task Issue: N/A
  - Estimativa: -
  - Assignee: -

---

## IA Insights

### Sugestoes de Implementacao

O protótipo já adiciona `foto_path` à `profissionais_publicos`. O resto é novo:
- funções com foto;
- avatar reutilizável;
- exibição nas 7 telas.

### Riscos Identificados

- **Recriar `contato_contraparte`** (usada em 3 telas da contratação) pode quebrar a contratação se o grant não voltar igual: o roteiro SQL e os testes de regressão conferem.
- **Foto de cliente pública:** decisão do PO registrada na D10.

### Alternativas Consideradas

Abrir `select (foto_path)` de `usuarios` para todas as linhas: descartado, porque exigiria afrouxar o RLS de `usuarios` para clientes (014). As funções entregam só a foto de quem a tela precisa.

---

## Notas e Comentarios

- 2026-12-01: story gerada no Modo Backlog a partir de `docs/requirements/helpme-cadastro-seguro.md` (REQUIREMENTS_READY), aprovada pelo PO.

---

## Definition of Done Checklist

- [ ] Código implementado conforme os critérios de aceitação
- [ ] Roteiro SQL com todas as linhas "ok" no banco real
- [ ] Testes de tela e de regressão passando
- [ ] Code review por quem não escreveu o código
- [ ] Critérios comuns de mobile e acessibilidade verificados
- [ ] Documentação atualizada (`supabase/README.md`)
- [ ] `Behavior change` documentado no PR
- [ ] Aprovação do Product Owner
