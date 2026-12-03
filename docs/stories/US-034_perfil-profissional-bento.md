# User Story: [US-034] Perfil do profissional em layout bento

**Epic:** - (polimento visual, continuação das US-032 e US-033)
**GitHub Epic Issue:** -
**GitHub US Issue:** -
**Prioridade:** Média
**Story Points:** 5
**Sprint:** Sprint 05 (entrada em 03/12, decisão do PO)
**Assignee:** A DEFINIR
**Status:** Review
**Behavior Change Esperado:** NO (só aparência e estrutura visual; nenhuma regra, consulta, RLS ou texto de erro muda; todos os ids e ganchos do JS ficam)

---

## Historia

**Como** morador procurando um profissional, muitas vezes numa emergência e pelo celular
**Eu quero** ver de cara quem é o profissional, se ele é verificado e como falar com ele
**Para que** eu decida e ligue em segundos, sem rolar a página procurando o botão

### Contexto Adicional

Briefing do PO (03/12, `/impeccable`): perfil em layout bento, com cabeçalho de destaque, contato de alta conversão, cards e estados de carregamento e vazio melhores.

- **Classificação:** LIGHT PROCESS (`/scope-idea`, C0 aprovado pelo PO em 2026-12-03).
- **Dependências:** US-033 (paleta) e US-032 (carregamento em blocos e barra de abas no celular).

### Decisões do PO (03/12)

| Ponto | Decisão |
|---|---|
| Escopo do layout | Só `profissional.html` |
| Cores | As da US-033 (fundo `#FFFFFF`, verde `#047857`, laranja `#EA580C` com texto escuro em "Ligar" e "Contratar"), não a paleta do briefing |
| Contraste | Tons ajustados para AA onde o briefing ficava abaixo do NFR05 (branco no verde `#059669` 3,77:1, no WhatsApp `#16A34A` 3,30:1, no laranja `#F97316` 2,80:1; estrela laranja no branco 2,80:1) |
| Disponibilidade | Não existe esse dado no banco: no lugar, selo **"Verificado"** (todo perfil público foi aprovado pela triagem e por um administrador) |
| Fonte | **Plus Jakarta Sans no app inteiro** (troca Bricolage Grotesque + Source Sans 3) |

### Pontos de Esclarecimento

- Nenhum ponto pendente.

---

## Criterios de Aceitacao

- [x] **Critério 1 — Cabeçalho:** faixa superior em degradê verde (`#065f46` → `#047857`), avatar com as iniciais sobreposto com borda branca grossa, nome, local, nota com estrela e selo "Verificado".
- [x] **Critério 2 — Grade:** no computador, duas colunas: Serviços, Sobre e Avaliações à esquerda; card de contato fixo (sticky) à direita. No celular, uma coluna com o contato logo depois do cabeçalho.
- [x] **Critério 3 — Contato:** "Ligar" (laranja, texto escuro) e "WhatsApp" (verde escuro, texto branco) grandes, com ícone, sobem 2px no hover e afundam ao pressionar; o WhatsApp tem sombra verde suave. No celular, "Ligar" e "WhatsApp" ficam numa barra fixa embaixo, acima da barra de abas quando ela existir.
- [x] **Critério 4 — Serviços:** chips com a sigla e a cor da categoria e um ícone de verificado verde.
- [x] **Critério 5 — Carregamento e vazio:** blocos no formato do perfil e das avaliações no lugar de "Carregando..." (o texto continua para leitor de tela); "sem avaliações" e "telefone não cadastrado" em caixas com ícone.
- [x] **Critério 6 — Fonte:** Plus Jakarta Sans nas 20 páginas.
- [x] **Critério 7 — Ganchos:** todos os ids, classes e o `closest('.perfil-secao')` usados pelo `js/telas/perfil-profissional.js` e pelo `navegacao.js` continuam funcionando, sem mudar o JS.
- [x] **Critério 8 — Mobile (NFR04) e Acessibilidade (NFR05):** sem rolagem horizontal em 360px, alvos de 44px, contraste AA, foco visível, `prefers-reduced-motion` sem deslocamento no hover.
- [x] **Critério 9:** `sec001_telas.mjs` continua passando.

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 0
- **Justificativa do nivel:** mudança só visual, sem fronteira nova; conferida por testes de tela, contraste calculado e capturas em 360 e 1280px.
- **US exige Spec governada?** Não · **US exige Contract governado?** Não
- **Touch List aplicada:** `helpme-app/profissional.html`, `helpme-app/assets/css/dashboard.css`, `helpme-app/assets/css/global.css` (fonte), o `<link>` das fontes nas 20 páginas e `.impeccable/config.json` (exceção do detector para a fonte escolhida pelo PO).

---

## Review & Adjust (proposta visual)

Protótipo na branch `feat/US-034-perfil-bento`, capturado em 360 e 1280px: perfil real (Supabase, só leitura), cliente logado com barra de abas, perfil sem telefone e sem avaliações, e carregando (os três últimos com dados simulados na página, nada gravado).

| Elemento | Proposta |
|---|---|
| Voltar | pílula branca com borda, seta verde |
| Cabeçalho | faixa em degradê `#065f46` → `#047857` (104px; 128px no computador), avatar de 112px com borda branca de 5px sobreposto, selo "Verificado" (verde claro), nome em Plus Jakarta Sans 800, local e nota com estrela |
| Grade | 2 colunas a partir de 1100px (conteúdo + contato de 340px, sticky); abaixo disso, 1 coluna com o contato logo depois do cabeçalho |
| Contato | Ligar (laranja, texto escuro) e WhatsApp (`#1b6e3f`, 6,9:1) com 56px, ícone, sombra na cor do botão, sobem 2px no hover e afundam ao pressionar; no celular viram barra fixa com desfoque, acima da barra de abas quando logado |
| Serviços | chips com sigla na cor da categoria, contorno verde-claro e visto verde |
| Carregamento | blocos no formato do cabeçalho, dos cards e do contato; nas avaliações, dois blocos |
| Vazio | "sem telefone" e "sem avaliações" em caixas cinza-claras com ícone; erro das avaliações em caixa vermelha clara |
| Fonte | Plus Jakarta Sans nas 20 páginas |

---

**Decisão do PO (03/12):** proposta aprovada sem ajustes.

Fora do escopo: o pedido de "pulse" no carregamento ficou com os blocos com brilho que o app já usa (US-032), para não ter dois estilos de carregamento.

---

## Verificacao (2026-12-03)

| O que | Resultado |
|---|---|
| `node supabase/testes/sec001_telas.mjs` | 30/30 |
| Ganchos do JS | os 27 ids usados por `perfil-profissional.js` existem uma vez cada; `closest('.perfil-secao')` da seção Serviços preservado; nenhuma linha de JS mudou |
| 360px (CDP) | perfil real, cliente logado, sem telefone/avaliações e carregando: `scrollWidth` = 360 |
| Capturas 360 e 1280px | os mesmos 4 cenários; barra de contato acima da barra de abas quando logado |
| Detector do Impeccable (`profissional.html`) | 0 avisos (a fonte escolhida pelo PO registrada como exceção) |
| Corrigido no caminho | `backdrop-filter` na barra do topo prendia a barra de abas (position: fixed) no topo; o desfoque foi para um pseudo-elemento |
| Pendente | conferir logado de verdade e `contratacao_telas.mjs` com `HELPME_SENHA` |

---

## Definition of Done Checklist

- [ ] Critérios de aceitação atendidos
- [x] Proposta visual aprovada pelo PO (Review & Adjust)
- [ ] Code review por quem não escreveu o código
- [x] Critérios comuns de mobile e acessibilidade verificados
- [ ] Aprovação do Product Owner
