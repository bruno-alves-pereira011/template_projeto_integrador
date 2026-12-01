# User Story: [US-024] Situação do orçamento em Minhas contratações

**Epic:** EPIC-005 Pós-contratação e engajamento
**GitHub Epic Issue:** #43 (EPIC-005)
**GitHub US Issue:** #74
**Prioridade:** Média
**Story Points:** 2
**Sprint:** Sprint 05
**Status:** Review
**Behavior Change Esperado:** YES

---

## Historia

**Como** cliente ou profissional
**Eu quero** ver na lista de contratações se a contratação aceita está aguardando valor, aguardando resposta ou com valor aprovado
**Para que** saber o que preciso fazer sem abrir cada contratação

### Contexto Adicional

Só front, sobre a tabela da US-022 (leitura permitida às partes).

- **Requisitos de origem:** FR32 (`docs/requirements/helpme-marco3-orcamento-avaliacao.md`)
- **Discovery:** `docs/discovery/helpme-marco3-orcamento-avaliacao.md`
- **Dependências:** US-022

### Pontos de Esclarecimento

- Nenhum ponto pendente.

---

## Criterios de Aceitacao

- [x] **Critério 1:** Para o **cliente**, cada contratação `aceita` mostra "Aguardando valor do profissional", "Valor para aprovar: R$ X" ou "Valor aprovado: R$ X".
- [x] **Critério 2:** Para o **profissional**, mostra "Enviar orçamento", "Aguardando o cliente (R$ X)", "Valor recusado — envie outro" ou "Valor aprovado: R$ X".
- [x] **Critério 3:** A lista faz no máximo uma consulta extra para todos os orçamentos (não uma por cartão).
- [x] **Critério 4:** **Mobile (NFR04):** a tela funciona sem rolagem horizontal em 360px de largura e os botões têm área de toque de pelo menos 44px.
- [x] **Critério 5:** **Acessibilidade (NFR05):** campos têm `<label>`, foco visível em todos os elementos interativos, mensagens com `role="alert"`/`status` e texto com contraste adequado.
- [x] **Critério 6:** **Segurança (NFR01):** nenhum dado fixo/demo e nenhuma `service_role` no front; texto vindo do banco sempre por `textContent`; toda regra vale no banco (RLS, trigger ou função), não só na tela.

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 1
- **Justificativa do nivel:** comportamento observável com regra no banco; sem API própria nem runner de contrato.
- **US exige Spec governada?** Não
- **Justificativa da Spec:** regras em `docs/requirements/helpme-marco3-orcamento-avaliacao.md`, versionadas em SQL.
- **Spec prevista:** N/A
- **US exige Contract governado?** Não
- **Justificativa do Contract:** o boundary é o Supabase (PostgREST/RPC) protegido por RLS, documentado em `supabase/`.
- **Contract previsto:** N/A
- **Padrao de erro aplicavel:** N/A
- **BDD previsto:** N/A (roteiro SQL + testes de tela)
- **Gates opcionais aplicaveis:** N/A; roteiro SQL em `supabase/testes/` (NFR13)
- **Touch List preliminar:** helpme-app/contratacoes.html, helpme-app/js/telas/contratacoes.js, helpme-app/assets/css/contratacao.css
- **Task Issues previstas:** N/A

---

## Mockups/Wireframes

Seguir o padrão visual atual (`global.css`, `auth.css`, `contratacao.css`).

---

## Notas Tecnicas

### Arquitetura

- **Componentes afetados:** ver Touch List.
- **APIs necessarias:** Supabase JS v2 via CDN (PostgREST/RPC).
- **Database changes:** Nenhuma (lê a tabela da US-022).
- **Referencias do modelo de dados:** `supabase/migrations/001_schema.sql`, `014_privacidade_limites.sql`
- **Erros observaveis esperados:** mensagens amigáveis na tela para regra recusada pelo banco, falha de rede e sessão expirada; detalhes só no console.

### Dependencias

- [x] US-022

### Consideracoes de Performance

- Consultas filtradas no banco; listas pequenas no MVP.

---

## Plano de Testes

### Testes Unitarios

- [ ] N/A (sem runner no projeto)

### Testes de Integracao

- [x] N/A: sem mudança no banco (só lê a tabela da US-022, já coberta pelo roteiro `015_orcamentos.sql`).

### Testes de Contract

- [ ] N/A

### Testes Manuais

- [x] Lista com contratações em cada situação, como cliente e como profissional (simulado, 19/19; logado no banco real pendente).
- [x] Critérios comuns de mobile e acessibilidade verificados (360px, toques, contraste; nenhum elemento focável novo).

### BDD / Cenarios de Comportamento

- [ ] N/A

---

## Tasks (Breakdown)

- [x] **[TASK-001]** Ler os orçamentos das contratações aceitas numa consulta só
  - GitHub Task Issue: N/A
  - Estimativa: -
  - Assignee: -
- [x] **[TASK-002]** Selo de situação nos cartões
  - GitHub Task Issue: N/A
  - Estimativa: -
  - Assignee: -

---

## IA Insights

### Sugestoes de Implementacao

Regras no banco primeiro (migration + roteiro SQL), depois a tela; mesmo padrão das migrations 003 a 014.

### Riscos Identificados

Ver `docs/discovery/helpme-marco3-orcamento-avaliacao.md` (seção Risks).

### Alternativas Consideradas

Ver Key Decisions em `docs/requirements/helpme-marco3-orcamento-avaliacao.md`.

---

## Notas e Comentarios

- 2026-12-01: entrou na Sprint 05 (+2 pts) depois da US-022 em Review; implementada em `feat/US-024-situacao-orcamento-lista`, testes de tela 19/19 com banco simulado. Breakdown: `docs/tasks/breakdown_US-024.md`.
- 2026-11-27: story gerada no Modo Backlog a partir de `docs/requirements/helpme-marco3-orcamento-avaliacao.md` (REQUIREMENTS_READY), aprovada pelo PO.

---

## Definition of Done Checklist

- [x] Código implementado conforme os critérios de aceitação
- [x] Roteiro SQL: N/A (sem mudança no banco)
- [ ] Code review por quem não escreveu o código
- [x] Critérios comuns de mobile e acessibilidade verificados
- [x] Documentação atualizada (banco não mudou; breakdown, backlog e sprint atualizados)
- [x] `Behavior change` documentado no PR
- [ ] Aprovação do Product Owner
