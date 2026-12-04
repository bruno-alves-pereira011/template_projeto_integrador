# Assumptions

Registro central de suposicoes e decisoes adiadas usadas durante refinamento, especificacao ou implementacao.

## Como usar

- Registre aqui assumptions que impactam codigo, Spec, BDD ou rollout
- Quando a suposicao for confirmada, atualize o status
- Quando a assumption virar regra permanente, leve a decisao para a Spec, `docs/context.md` ou ADR

## Registro

| Data | ID relacionado | Assumption | Confirmada | Acao seguinte |
|---|---|---|---|---|
| _(YYYY-MM-DD)_ | _(US-XX, F-001, SPEC-001)_ | _(descricao)_ | Nao | _(validar, documentar, remover)_ |
| 2026-12-04 | US-037 | A garantia "Sem taxa" da home vale: o app não cobra pelo contato nem pelo serviço (`docs/PRODUCT.md`, "Contato direto, sem taxa"). | Sim (PRODUCT.md) | Revisar a home se algum dia houver cobrança (EPIC-005, pagamento simulado) |
| 2026-12-04 | US-037 | Enquanto o PO não incluir `entrar.html` nas Redirect URLs do Supabase Auth, os links de e-mail caem na Site URL (`index.html`) com o retorno no `#`; o repasse do `index.html` leva a confirmação para `entrar.html?confirmado=1` e a recuperação para `redefinir-senha.html`. | Não (depende da configuração do painel) | PO confere a Site URL e inclui `entrar.html` (Critério 9); depois, testar com uma conta real |
| 2026-12-04 | A06 (requisitos do Marco 2), US-004 | **A confirmação de e-mail foi ligada no Supabase** (Authentication → Sign In / Providers → Email → Confirm email), pelo Lucas em 04/12. Até então estava desligada: o cadastro entrava direto e não mandava e-mail. O app trata os dois modos (US-004). Efeitos: (1) o cadastro termina sem sessão, então a foto escolhida não é enviada nessa hora e a tela pede para adicioná-la depois no perfil (a foto obrigatória de verdade é a US-030); (2) cada cadastro gasta um e-mail do envio gratuito do Supabase (poucos por hora), e o painel já mostra aviso de bounce. | Sim (configuração aplicada) | Bruno (PO) dá o aceite; decidir um SMTP próprio antes da apresentação, para cadastros em sequência não travarem |
| 2026-12-04 | US-037 | A ordenação dos profissionais da home por `media_notas` (função `media_avaliacoes()` por linha na view) é barata no tamanho atual da base. | Não | Rever se a base passar de algumas centenas de profissionais (coluna materializada ou índice) |
