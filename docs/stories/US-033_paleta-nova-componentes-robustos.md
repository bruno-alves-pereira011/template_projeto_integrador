# User Story: [US-033] Paleta nova e componentes robustos

**Epic:** - (polimento visual, continuação da US-032)
**GitHub Epic Issue:** -
**GitHub US Issue:** -
**Prioridade:** Média
**Story Points:** 5
**Sprint:** Sprint 05 (entrada em 03/12, decisão do PO)
**Assignee:** A DEFINIR
**Status:** Review
**Behavior Change Esperado:** NO (só aparência; nenhuma regra, consulta, RLS ou texto muda)

---

## Historia

**Como** cliente, profissional ou administrador do HelpMe
**Eu quero** telas mais claras e controles que pareçam firmes ao toque
**Para que** eu ache e acione o que preciso rápido, inclusive numa emergência, pelo celular

### Contexto Adicional

O PO definiu uma paleta nova e componentes "robustos e táteis" em 03/12, durante o `/impeccable init` (`docs/PRODUCT.md`). A metáfora "O Talão de Serviço" da US-032 continua (etapas, ficha com linhas, via amarela, carimbo); muda a paleta e o peso dos componentes.

- **Classificação:** LIGHT PROCESS (`/scope-idea`, C0 aprovado pelo PO em 2026-12-03: só aparência, sem regra, banco ou contrato).
- **Dependências:** DEBT-014 (variáveis únicas no `global.css`) e US-032.
- **Depois desta story:** `/impeccable document` gera o `docs/DESIGN.md` a partir do visual implementado.

### Decisões do PO (03/12)

| Ponto | Decisão |
|---|---|
| Fundo | `#FFFFFF` em todas as telas (sai o papel `#f2f4f0`) |
| Texto e títulos | `#09090B` |
| Botões | verde `#047857` (texto branco, 5,48:1) e laranja `#EA580C` com **texto `#09090B`** (5,59:1; texto branco daria 3,56:1, abaixo do NFR05) |
| Componentes | robustos e táteis |
| Metáfora | "O Talão de Serviço" |

### Pontos de Esclarecimento

- Papel do laranja: ação de urgência — **"Ligar"** (perfil e serviço) e **"Contratar"** (perfil e envio do pedido). Decidido pelo PO no Review & Adjust de 03/12.

---

## Criterios de Aceitacao

- [x] **Critério 1 — Paleta:** `global.css` com fundo `#FFFFFF`, texto e títulos `#09090B`, verde `#047857` (e tons derivados) e laranja `#EA580C`; nenhuma cor nova solta fora das variáveis.
- [x] **Critério 2 — Botões:** verde com texto branco e laranja com texto `#09090B`; altura mínima de 44px; estados de hover, foco visível, pressionado e desabilitado.
- [x] **Critério 3 — Robusto e tátil:** bordas visíveis no fundo branco, sombra com deslocamento e desfoque suave (sem sombra dura sem desfoque), botão afunda ao pressionar; cards que não são link não reagem ao hover.
- [x] **Critério 4 — Talão preservado:** etapas, ficha com linhas, via amarela e carimbo continuam legíveis e reconhecíveis com a paleta nova.
- [x] **Critério 5 — Superfícies do navegador:** seleção de texto, cursor de digitação e controles nativos (checkbox, rádio) na paleta.
- [x] **Critério 6 — Contraste (NFR05):** todo texto ≥ 4,5:1 (grande ≥ 3:1), conferido nas cores novas, nos selos de estado e na via amarela.
- [x] **Critério 7 — Mobile (NFR04):** sem rolagem horizontal em 360px; alvos de 44px.
- [ ] **Critério 8:** `sec001_telas.mjs` continua passando; `contratacao_telas.mjs` com `HELPME_SENHA` quando houver a senha.

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 0
- **Justificativa do nivel:** mudança só visual, sem fronteira nova; conferida por testes de tela existentes, contraste calculado e capturas em 360 e 1280px.
- **US exige Spec governada?** Não · **US exige Contract governado?** Não
- **Touch List aplicada:** `helpme-app/assets/css/global.css`, `dashboard.css`, `auth.css`, `contratacao.css`, `admin.css`; classe do botão em `servico-andamento.html` ("Ligar"), `solicitar-pedido.html` ("Enviar solicitação") e `js/telas/perfil-profissional.js` ("Contratar").

---

## Review & Adjust (proposta visual)

Protótipo na branch `feat/US-033-paleta-robusta`, capturado em 360 e 1280px (home, perfil, login, serviço aceito e serviço concluído; o serviço com dados simulados, nada gravado). Proposta de 03/12:

| Elemento | Proposta |
|---|---|
| Fundo / texto / títulos | `#FFFFFF` / `#09090B` / `#09090B` (títulos e nomes saem do verde-escuro) |
| Verde | `#047857` botão principal e links; `#065f46` hover e texto verde de estado (sucesso, etapa atual, valor) |
| Laranja | `#EA580C` com texto `#09090B` nas ações de urgência: **"Ligar"** (perfil e serviço) e **"Contratar"** (perfil e "Enviar solicitação"); hover clareia (`#F97316`, 7,1:1) |
| Texto suave / placeholder | `#52525b` (7,7:1) / `#71717a` (4,8:1; o anterior tinha 3,1:1) |
| Bordas | cards `#d4d4d8`; campos e botões de contorno `#8e8e96` (3,25:1, WCAG 1.4.11) |
| Tátil | sombra com deslocamento e desfoque suave em botões e cards; botão desce 1px e a sombra encolhe ao pressionar; altura mínima 44px |
| Navegador | `accent-color` e `caret-color` verdes; seleção de texto em verde-claro |
| Talão | etapas, ficha, via amarela e carimbo sem mudança de forma; só herdam a paleta |

**Decisão do PO (03/12):** proposta aprovada com um ajuste: o laranja também em "Contratar".

Fora do escopo, registrado para depois: a sigla do **Eletricista** (texto branco sobre `#d0901f`, cor vinda do banco) tem 2,73:1, abaixo do AA; já era assim antes desta story.

---

## Verificacao (2026-12-03)

| O que | Resultado |
|---|---|
| `node supabase/testes/sec001_telas.mjs` | 30/30 |
| 360px (CDP, sem rolagem horizontal) | home, perfil, login, cadastro, contratações, serviço (aceito e concluído), admin e admin-profissionais: `scrollWidth` = 360 |
| Capturas 360 e 1280px | as mesmas 9 telas; serviço, contratações e admin com dados simulados na página (nada gravado) |
| Detector do Impeccable (`helpme-app/`) | contraste baixo: 12 → 0; fonte batida: 1 → 0; os demais avisos já existiam (side-tab, quique do carimbo, contorno da via amarela, espaçamento do admin) |
| Contraste calculado | botões, links, texto suave, placeholder, bordas de campo, selos de estado e via amarela ≥ AA (tabela no Review & Adjust) |
| Pendente | `contratacao_telas.mjs` com `HELPME_SENHA` (critério 8) e conferir logado de verdade |

---

## Definition of Done Checklist

- [ ] Critérios de aceitação atendidos
- [x] Proposta visual aprovada pelo PO (Review & Adjust)
- [ ] Code review por quem não escreveu o código
- [x] Critérios comuns de mobile e acessibilidade verificados
- [x] `docs/DESIGN.md` gerado depois do merge (`/impeccable document`, 2026-12-03, já com a fonte e o perfil da US-034)
- [ ] Aprovação do Product Owner
