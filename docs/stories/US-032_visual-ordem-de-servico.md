# User Story: [US-032] Visual "ordem de serviço"

**Epic:** - (polimento visual; o DEBT-005 previa que ele voltasse "como story própria, com teste visual")
**GitHub Epic Issue:** -
**GitHub US Issue:** -
**Prioridade:** Média
**Story Points:** 5
**Sprint:** Sprint 05 (entrada em 02/12, decisão do Lucas; avisar o PO)
**Assignee:** Lucas dos Santos Felipe
**Status:** Review
**Behavior Change Esperado:** NO (só aparência e layout; nenhuma regra, consulta, RLS ou texto de erro muda)

---

## Historia

**Como** cliente ou profissional do HelpMe
**Eu quero** ver de relance em que etapa está cada serviço e achar o serviço que preciso numa lista fácil de ler, também no celular
**Para que** eu saiba o que falta fazer sem ler a tela inteira

### Contexto Adicional

Direção visual "ordem de serviço": o objeto característico do mundo de encanadores, eletricistas e chaveiros é o talão de ordem de serviço (etapas, via amarela, carimbo "Concluído"). A marca verde/laranja continua.

- **Classificação:** LIGHT PROCESS (`/scope-idea`, C0 aprovado pelo Lucas em 2026-12-02: só aparência, sem regra, banco ou contrato).
- **Review & Adjust:** proposta (paleta, tipografia, wireframes) mostrada e aprovada em 2026-12-02, incluindo a troca da fonte dos títulos (regra 6 do AGENTS.md: Bricolage Grotesque no Google Fonts, que já é usado).
- **Dependências:** DEBT-014 (variáveis únicas no `global.css`).

### Pontos de Esclarecimento

- Nenhum ponto pendente.

---

## Criterios de Aceitacao

- [x] **Critério 1 — Linha do serviço:** em `servico-andamento.html`, uma faixa com as etapas **Solicitada → Aceita → Valor aprovado → Concluída** mostra as feitas, a atual (`aria-current="step"`) e as que faltam; o estado vai no texto para leitor de tela, não só na cor. Contratação concluída sem valor aprovado (dados antigos) mostra "Valor aprovado" como pulada.
- [x] **Critério 2 — Carimbo:** contratação concluída mostra o carimbo "Concluído" com a data. Ele só anima quando a tela vê a mudança de `aceita` para `concluida` (clique ou Realtime); é decorativo (`aria-hidden`), o status continua no texto.
- [x] **Critério 3 — Via amarela:** o bloco de orçamento tem fundo amarelo-claro de via de talão; o de avaliação não.
- [x] **Critério 4 — Quadro de serviços:** na home, as categorias viram uma lista de linhas (sigla grande na cor da categoria, nome, descrição, seta), sem o card "subir" no hover.
- [x] **Critério 5 — Celular:** até 760px, nas telas com menu lateral de cliente/profissional, o menu vira uma barra de abas fixa embaixo com rótulos curtos (o rótulo completo continua para leitor de tela); "Entrar"/"Sair" fica no topo. Visitante (só "Início") não vê a barra. Admin não muda.
- [x] **Critério 6 — Carregamento:** home, profissionais, contratações e serviço em andamento mostram blocos cinza no formato do conteúdo em vez de "Carregando..."; o texto continua para leitor de tela (`role="status"`).
- [x] **Critério 7 — Fonte e fundo:** títulos em Bricolage Grotesque, texto em Source Sans 3, fundo `#f2f4f0`.
- [ ] **Critério 8:** os testes existentes continuam passando: `sec001_telas.mjs` e `contratacao_telas.mjs` (com `HELPME_SENHA`).
- [x] **Critério 9 — Mobile (NFR04) e Acessibilidade (NFR05):** sem rolagem horizontal em 360px, alvos de 44px, foco visível, `prefers-reduced-motion` desliga carimbo e brilho dos blocos de carregamento.

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 0
- **Justificativa do nivel:** mudança só visual, sem fronteira nova; conferida por testes de tela existentes e capturas em 360 e 1280px.

---

## Verificacao (2026-12-02)

| O que | Resultado |
|---|---|
| `node supabase/testes/sec001_telas.mjs` | 30/30 |
| 360px (CDP, sem rolagem horizontal) | servico-andamento (aprovado/concluída), home (visitante, cliente, profissional), profissionais, login: `scrollWidth` = 360 |
| Alvos < 44px | só o logo "HelpMe" das telas em cartão (34px), igual antes desta story |
| Capturas 1280px | servico-andamento sem valor, concluída e concluindo com a tela aberta (carimbo anima); home |
| Pendente | `contratacao_telas.mjs` com `HELPME_SENHA` (critério 8) e conferir logado de verdade (as capturas usaram dados falsos na página) |
