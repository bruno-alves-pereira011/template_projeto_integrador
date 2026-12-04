# User Story: [US-035] Paleta azul e limão

**Epic:** - (polimento visual, continuação das US-033 e US-034)
**GitHub Epic Issue:** -
**GitHub US Issue:** -
**Prioridade:** Média
**Story Points:** 3
**Sprint:** Sprint 05 (entrada em 03/12, decisão do PO)
**Assignee:** A DEFINIR
**Status:** Review
**Behavior Change Esperado:** NO (só aparência; nenhuma regra, consulta, RLS ou texto muda)

---

## Historia

**Como** cliente, profissional ou administrador do HelpMe
**Eu quero** ver as cores da marca do HelpMe no app
**Para que** o app tenha a identidade definida pela equipe, sem perder a leitura

### Contexto Adicional

O PO definiu em 03/12, no `/impeccable`, as cores do site: azul `#0231CC`, branco `#FFFFFF` e verde-limão `#BAFC00`. Elas substituem a paleta verde e laranja da US-033. O "Talão de Serviço" (etapas, ficha, via amarela, carimbo), a fonte e o layout ficam.

- **Classificação:** LIGHT PROCESS (`/scope-idea`, C0 aprovado pelo PO em 2026-12-03).
- **Dependências:** US-033, US-034 e DEBT-016.

### Decisões do PO (03/12)

| Ponto | Decisão |
|---|---|
| Azul `#0231CC` | Marca principal: botão principal (texto branco, 9,08:1), links, foco, logo, etapas feitas, faixa do perfil, item ativo. O verde fica só como "sucesso" nos selos de estado |
| Limão `#BAFC00` | Urgência, no lugar do laranja: "Ligar", "Contratar" e "Enviar solicitação", sempre com **texto azul** (7,35:1). Nunca como texto, ícone ou borda sobre o branco (1,23:1) |
| Branco `#FFFFFF` | Fundo das páginas e dos cards (como na US-033) |

### Pontos de Esclarecimento

- Nenhum ponto pendente.

---

## Criterios de Aceitacao

- [x] **Critério 1 — Paleta:** `global.css` com azul `#0231CC` (e tons derivados) como marca e limão `#BAFC00` como urgência; nenhuma cor solta fora das variáveis.
- [x] **Critério 2 — Urgência:** "Ligar", "Contratar" e "Enviar solicitação" em limão com texto azul e borda oliva `#5f8300` (o formato do botão aparece no branco).
- [x] **Critério 3 — Foco:** nenhum indicador de foco em limão; foco em azul em todas as telas.
- [x] **Critério 4 — Talão e estados:** etapas, ficha, via amarela, carimbo e selos de estado legíveis; o carimbo e o selo "concluído" continuam verdes (sucesso).
- [x] **Critério 5 — Contraste (NFR05):** todo texto ≥ 4,5:1 e componentes ≥ 3:1, conferido nas cores novas.
- [x] **Critério 6 — Mobile (NFR04):** sem rolagem horizontal em 360px; alvos de 44px.
- [x] **Critério 7:** `sec001_telas.mjs` e `debt015_telas.mjs` continuam passando.
- [x] **Critério 8:** `docs/DESIGN.md` e `.impeccable/design.json` atualizados com a paleta nova.

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 0
- **Justificativa do nivel:** mudança só visual, sem fronteira nova; conferida por testes de tela, contraste calculado e capturas.
- **US exige Spec governada?** Não · **US exige Contract governado?** Não
- **Touch List aplicada:** `helpme-app/assets/css/global.css`, `dashboard.css`, `contratacao.css` (comentário); `docs/DESIGN.md`; `.impeccable/design.json`.

---

## Review & Adjust (proposta visual)

Capturas em 360 e 1280px: home, perfil (real e cliente logado), login, serviço aceito e concluído (os dois últimos e o cliente logado com dados simulados, nada gravado). Aprovada pelo PO em 03/12 sem ajustes.

| Token | Valor | Uso | Contraste |
|---|---|---|---|
| `--cor-primaria` | `#0231cc` | botão principal, links, logo, foco, etapas, faixa do perfil | branco 9,08:1 |
| `--cor-primaria-escura` | `#01259e` | hover; texto azul em fundo claro | branco 11,9:1 |
| `--cor-primaria-clara` / `-borda` | `#eef2ff` / `#c7d4ff` | selos, chips, item ativo, seleção | azul-escuro 10,7:1 |
| `--cor-destaque` | `#bafc00` | Ligar, Contratar, Enviar solicitação | texto azul 7,35:1 |
| `--cor-destaque-hover` | `#d0ff4d` | hover do limão | texto azul 7,8:1 |
| `--cor-destaque-borda` | `#5f8300` | contorno do botão limão | 4,44:1 no branco |

O foco (antes laranja) passou para azul: em limão ficaria invisível (1,23:1). Verde continua só como "sucesso" (carimbo, selo Concluída) e no WhatsApp.

## Verificacao (2026-12-03)

| O que | Resultado |
|---|---|
| `sec001_telas.mjs` / `debt015_telas.mjs` | 38/38 / 12/12 |
| 360px | as 7 capturas sem rolagem horizontal |
| Detector do Impeccable (login, home, perfil) | sem contraste baixo; só o "card dentro de card" do perfil, que já existia |
| Pendente | conferir logado de verdade e `contratacao_telas.mjs` com `HELPME_SENHA` |

---

## Definition of Done Checklist

- [ ] Critérios de aceitação atendidos
- [x] Proposta visual aprovada pelo PO (Review & Adjust)
- [ ] Code review por quem não escreveu o código
- [x] Critérios comuns de mobile e acessibilidade verificados
- [ ] Aprovação do Product Owner
