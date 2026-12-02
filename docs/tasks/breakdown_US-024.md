# Task Breakdown: [US-024] Situação do orçamento em Minhas contratações

**Data:** 2026-12-01
**Participantes:** Bruno Alves (PO); dupla 1 da Sprint 05 a definir
**Estimativa total:** 2 pontos (~3 h)
**Nivel ScrumAIDev:** 1
**Spec governada:** N/A
**Contract governado:** N/A
**Padrao de erro:** N/A (só leitura; falha na consulta dos orçamentos não derruba a lista, detalhe no console)
**BDD associado:** N/A (testes de tela com sessão e banco simulados)
**Behavior change:** YES
**GitHub Epic Issue:** #43 (EPIC-005)
**GitHub Parent US Issue:** #74
**GitHub Sprint Container:** Milestone [Sprint: 05](https://github.com/bruno-alves-pereira011/template_projeto_integrador/milestone/1)

---

## Pre-Flight de Governanca

- **US exige Spec governada?** Não. Regra em `docs/requirements/helpme-marco3-orcamento-avaliacao.md` (FR32).
- **US exige Contract governado?** Não. Só lê a tabela `orcamentos` da US-022, protegida por RLS (só as partes leem).
- **Justificativa do Nivel ScrumAIDev:** comportamento observável só de tela, sem mudança no banco nem API própria.
- **Touch List aplicada:** `helpme-app/contratacoes.html`, `helpme-app/js/telas/contratacoes.js`, `helpme-app/assets/css/contratacao.css`.
- **Base da branch:** `main` (US-022, US-023, US-025 e US-026 mescladas).
- **Banco:** nenhuma migration. Usa a `015_orcamentos.sql` já aplicada no banco real.
- **Entrada na sprint:** a Sprint 05 deixou a US-024 para "Sprint 06 ou entra se sobrar capacidade depois da US-022"; com a US-022 em Review, ela entra na Sprint 05 (+2 pts, 17 no total).

## Checagem de Principios

- **É a abordagem mais simples?** Sim. Uma consulta `in('contratacao_id', ids)` traz os orçamentos de todas as contratações aceitas; uma função pura decide o texto do selo. Uma view ou coluna nova no banco não acrescentaria nada.
- **Dependência externa nova?** Não.
- **Escopo respeita a Touch List?** Sim.

### Decisões de implementação

| Ponto | Decisão |
|---|---|
| Consulta (critério 3) | Uma só, depois da lista, e só se houver contratação `aceita`: `orcamentos.select(...).in('contratacao_id', idsAceitas)`. Sem aceita, nenhuma consulta. |
| Situação | Tem `aprovado` → "Valor aprovado: R$ X". Senão tem `aguardando` → cliente "Valor para aprovar: R$ X" / profissional "Aguardando o cliente (R$ X)". Senão o último foi `recusado` → cliente "Aguardando valor do profissional" / profissional "Valor recusado — envie outro". Sem orçamento → cliente "Aguardando valor do profissional" / profissional "Enviar orçamento". |
| Visual | Linha `.card-orcamento` no card, só nas aceitas. Três tons (contraste AA, mesmas cores dos selos de status): laranja quando a ação é de quem está vendo, azul quando espera a outra parte, verde quando aprovado. |
| Falha | Erro na consulta dos orçamentos (rede, 015 ausente): a lista aparece sem o selo e o erro vai para o console. |
| Tempo real | A tela também assina `orcamentos` (o RLS só entrega eventos das partes) e recarrega com o mesmo atraso de 300 ms. |
| Segurança | Texto montado com `textContent`; valor formatado por `formatarReais()` de `contratacao-comum.js`. Nenhuma regra nova: quem lê o quê continua no RLS da 015. |

---

## Tasks Tecnicas

#### [TASK-001] Ler os orçamentos das contratações aceitas numa consulta só
- **GitHub Task Issue:** #86
- **Estimativa:** 1 h
- **Critério de conclusão:** critério 3; falha não impede a lista; Realtime de `orcamentos`.

#### [TASK-002] Selo de situação nos cartões
- **GitHub Task Issue:** #87
- **Estimativa:** 1,5 h
- **Dependências:** TASK-001
- **Critério de conclusão:** critérios 1, 2, 4, 5 e 6.

#### [TASK-003] Testes e documentação
- **GitHub Task Issue:** #88
- **Estimativa:** 0,5 h
- **Critério de conclusão:** testes de tela passando; story, backlog e sprint atualizados.

---

## Roteiro de Testes

| ID | Cenário | Esperado | Gate |
|---|---|---|---|
| S1–S4 | Função pura, visão do cliente: sem orçamento, aguardando, recusado, aprovado (com recusado antes) | Textos do critério 1 | Done |
| S5–S8 | Função pura, visão do profissional: os mesmos quatro casos | Textos do critério 2 | Done |
| L1–L3, L6 | Tela com sessão e banco simulados, como cliente e como profissional: selo e cor em cada aceita, nenhum em solicitada/concluída | Critérios 1 e 2 | Done |
| L4, L7 | Consultas registradas pelo cliente simulado | Uma só a `orcamentos` (`in` com as aceitas); nenhuma sem aceita (critério 3) | Done |
| L5 | Canal do Realtime | Assina `contratacoes` e `orcamentos` | Done |
| L8 | Consulta dos orçamentos falha | Lista aparece sem o selo, sem tela de erro | Done |
| L9–L11 | 360px, toques, contraste dos selos, erros de JS | Sem rolagem horizontal, ≥ 44px, contraste ≥ 4,5, nenhum erro | Done |

**Resultados (2026-12-01):** **19/19** com sessão e banco simulados no Chrome headless (o CDN do Supabase é trocado por um cliente falso que registra as consultas; nada gravado). Sem migration: o banco real não muda. **Pendente:** conferência logada no banco real (depende da senha de teste) e `contratacao_telas.mjs` para regressão da lista.
