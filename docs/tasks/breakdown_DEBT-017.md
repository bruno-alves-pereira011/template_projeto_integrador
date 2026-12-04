# Task Breakdown: [DEBT-017] Senha: 8 a 16 caracteres, sem espaço e só com caracteres de uma lista fechada

**Data:** 2026-12-03
**Participantes:** Lucas dos Santos Felipe (pedido e implementação); Bruno Alves (PO: aceite da D12)
**Estimativa total:** 1 ponto (~1,5 h)
**Nivel ScrumAIDev:** 1
**Spec governada:** N/A
**Contract governado:** N/A
**Padrao de erro:** N/A (mensagens no campo, como na US-028: "Senha inválida: ..." para caractere fora da lista, "Senha fraca: ..." para o resto)
**BDD associado:** N/A (testes de regra `sec001_regras.mjs` e de tela `sec001_telas.mjs`)
**Behavior change:** YES (cadastro e redefinição de senha recusam senha com mais de 16 caracteres, espaço, acento, emoji ou símbolo fora da lista)
**GitHub Epic Issue:** - (dívida técnica, sem Epic)
**GitHub Parent US Issue:** - (pendente)
**GitHub Sprint Container:** Milestone [Sprint: 05](https://github.com/bruno-alves-pereira011/template_projeto_integrador/milestone/1)

---

## Pre-Flight de Governanca

- **Origem:** pedido do Lucas em 03/12: "sem espaços na senha, sem emoji, limite de 16 caracteres, protegido de qualquer código inserido pela senha, só caracteres especiais específicos".
- **Decisão (D12):** altera a BR40 da US-028 (já na `main`) só para senhas novas. Falta o aceite do PO.
- **US exige Spec/Contract governado?** Não. Regra de tela em `js/servicos/senha.js`; o boundary é o Supabase Auth, que não muda.
- **Requisitos afetados:** BR40 e FR44 (mensagem do `weak_password`).
- **Touch List:** `helpme-app/js/servicos/senha.js`, `helpme-app/cadastro.html`, `helpme-app/redefinir-senha.html`, `helpme-app/js/telas/auth.js` (só a mensagem do `weak_password`), `supabase/testes/sec001_regras.mjs`, `supabase/testes/sec001_telas.mjs`, docs (D12, BR40, backlog, Sprint 05, US-028).
- **Fora da Touch List, de propósito:** `index.html` (login). Contas antigas podem ter senha com mais de 16 caracteres ou com espaço e precisam continuar entrando.

## Checagem de Principios

- **É a abordagem mais simples?** Sim. Uma lista fechada (`SENHA_PERMITIDO`) em vez de uma lista de caracteres proibidos: o que não está na lista não passa, sem depender de lembrar cada caso (emoji, invisíveis, letras parecidas de outros alfabetos).
- **Dependência externa nova?** Não.
- **Escopo respeita a Touch List?** Sim.

### Decisões de implementação

| Ponto | Decisão |
|---|---|
| Caracteres aceitos | `A–Z`, `a–z`, `0–9` e `! @ # $ % & * _ - + = ? .`. Todos esses símbolos estão na lista do Supabase Auth, então contam para a regra "símbolo" do servidor. |
| Fora da lista | Espaço (em qualquer lugar), acento, emoji, tab, quebra de linha, espaço sem quebra, caractere de largura zero, letras de outros alfabetos (`Ｃ`, `а` cirílico) e os caracteres de código: `<` `>` aspas simples e duplas, crase, barra invertida, `;` `{` `}` `(` `)` barra vertical, `/` `,` `:` `^` `~` `[` `]`. |
| Ordem dos erros | Caractere fora da lista é o primeiro erro ("Senha inválida: não use espaço." / "Senha inválida: use só letras sem acento, números e os símbolos (...)."). Na lista da tela, aparece como regra extra, só enquanto falha. |
| Limite de 16 no campo | `maxlength` 32, não 16. Com 16, uma senha maior colada seria cortada sem aviso nos dois campos (senha e confirmação iguais), a conta seria criada com os 16 primeiros caracteres e a pessoa não conseguiria entrar. Com 32, a regra mostra "use no máximo 16 caracteres" e nada é enviado. |
| Login | Sem mudança: sem `maxlength` e sem `avaliarSenha`. |
| Servidor | O Supabase Auth exige mínimo 8 e os quatro tipos (US-028). O máximo de 16 e a lista fechada não têm onde ser configurados no Auth: ficam só na tela. |

---

## Tasks Tecnicas

#### [TASK-001] Regra nova em `senha.js` e textos das telas
- **Estimativa:** 0,75 h
- **Status:** Done
- **Critério de conclusão:** `avaliarSenha` recusa mais de 16, espaço e qualquer caractere fora da lista; a lista das duas telas mostra "De 8 a 16 caracteres" e "Um símbolo: ! @ # $ % & * _ - + = ? ."; mensagem do `weak_password` com "de 8 a 16".

#### [TASK-002] Testes
- **Estimativa:** 0,5 h
- **Status:** Done
- **Critério de conclusão:** S12–S25 em `sec001_regras.mjs`; T39–T45 em `sec001_telas.mjs`; sem regressão.

#### [TASK-003] Documentação
- **Estimativa:** 0,25 h
- **Status:** Done
- **Critério de conclusão:** D12, BR40, backlog (DEBT-017), Sprint 05 e US-028 coerentes com a regra nova.

---

## Roteiro de Testes

| ID | Cenário | Esperado | Gate |
|---|---|---|---|
| S12 / S12b | 17 caracteres / exatamente 16 | Recusa "no máximo 16" / passa | Done |
| S13 | Espaço no começo, no meio e no fim | Recusa "espaço" | Done |
| S15 | Letra acentuada (`Ação#Verde42`) | Recusa | Done |
| S18 | Emoji | Recusa | Done |
| S19 | `<script>`, aspas, `;`, crase, `$( )`, chaves e barra vertical, barra invertida, `<img/src=x>`, `,` e `:` | Recusa | Done |
| S20 | Cada símbolo da lista | Passa | Done |
| S21 | Tab, quebra de linha, espaço sem quebra, largura zero | Recusa | Done |
| S22 | `Ｃ` largo e `а` cirílico | Recusa | Done |
| S23 | `^ ~ [ ]` (do teclado, fora da lista) | Recusa | Done |
| S24 | Caractere proibido junto com outras falhas | Vira regra extra e é o primeiro erro | Done |
| S25 | A própria lista de símbolos | Sem nenhum caractere de código | Done |
| T39 | Cadastro com `<script>` | Erro no campo, nada enviado, nada injetado na tela | Done |
| T40 | Cadastro com espaço no meio | Erro e regra "Não use espaço" na lista | Done |
| T41 | Cadastro com emoji | Erro e nada enviado | Done |
| T42 | Cadastro com 18 caracteres | Não é cortado; erro "no máximo 16"; nada enviado | Done |
| T43 | Textos da lista e `maxlength` 32 nos dois campos | Conferidos | Done |
| T44 | Redefinição com `"` e `<b>` | Erro e nada enviado | Done |
| T45 | Login | Sem limite e sem a regra (senhas antigas entram) | Done |
| Regressão | `sec001_regras.mjs` / `sec001_telas.mjs` / `debt015_telas.mjs` | 47/47 / 45/45 / 12/12 | Done |
| Manual | Cadastro real e redefinição com link real, no celular | Lista e mensagens legíveis em 360px | PO |

---

## Ordem de Execucao Sugerida

1. TASK-001 → TASK-002 → TASK-003 (feito com TDD: testes escritos antes e vistos falhando).
2. Code review por quem não escreveu.
3. PO dá o aceite da D12 e faz o teste manual.

---

## Notas

- 2026-12-03: **revisão de segurança.** Pensando como atacante:
  - A senha nunca é mostrada na tela nem montada em SQL ou HTML: vai em JSON para o Supabase Auth, que guarda só o hash bcrypt. A lista fechada é defesa em profundidade, não a única barreira.
  - Mensagens de erro e lista de regras só por `textContent` (T39 confere que nada vira elemento na tela). Nenhum `console` registra a senha.
  - A regex não usa a flag `u`: um emoji (par substituto) ou qualquer unidade fora da lista falha.
  - **Risco aceito (registrar com o PO):** o máximo de 16 e a lista fechada são só da tela. Quem chama a API do Auth direto consegue gravar a própria senha fora dessas regras (ainda com mínimo 8 e os quatro tipos). Isso só afeta a própria conta de quem faz.
  - **Risco conhecido:** o teto de 16 é mais baixo do que o recomendado para senhas geradas por gerenciador (NIST SP 800-63B pede aceitar pelo menos 64). Decisão consciente do pedido; se o PO preferir, basta mudar `SENHA_MAXIMO` e o texto da lista.
- 2026-12-03: **Definition of Done.** Feito: regra, telas, testes e documentação. Pendente: issue no GitHub, commit, PR com o Behavior change, code review por outra pessoa, aceite da D12 e teste manual do PO.
