# User Story: [US-030] Foto de perfil obrigatória e tela "Complete seu cadastro"

**Epic:** EPIC-008 Segurança do cadastro
**GitHub Epic Issue:** -
**GitHub US Issue:** -
**Prioridade:** Alta
**Story Points:** 5
**Sprint:** -
**Status:** To Do
**Behavior Change Esperado:** YES

---

## Historia

**Como** cliente ou profissional que cria uma conta
**Eu quero** enviar uma foto de perfil no cadastro e poder trocá-la depois
**Para que** quem contrata e quem presta o serviço se reconheçam antes do encontro

### Contexto Adicional

Decisões do PO no Discovery (Q3 e Q4): foto obrigatória para toda conta nova; contas que já existem (todas de teste) só recebem aviso e continuam usando o app; nenhuma conta é apagada. O banco não consegue exigir a foto na criação da conta (o bucket só aceita quem já está logado), então a obrigatoriedade é garantida pelo app: conta nova sem foto vai para "Complete seu cadastro".

- **Requisitos de origem:** FR41, FR45, FR46, FR47, BR36, BR37, BR39, BR41, NFR21, A17–A19 (`docs/requirements/helpme-cadastro-seguro.md`)
- **Discovery:** `docs/discovery/helpme-cadastro-seguro.md`
- **Decisão:** D10 (`docs/DECISOES.md`)
- **Dependências:** **US-029** (a tela "Complete seu cadastro" também pede o CPF que faltar).

### Pontos de Esclarecimento

- Nenhum ponto pendente.

---

## Criterios de Aceitacao

- [ ] **Critério 1:** O cadastro tem o campo **Foto de perfil** obrigatório:
  - aceita arquivo ou câmera do celular;
  - mostra a prévia;
  - avisa "Sua foto de perfil é pública: aparece para quem vê você no app.";
  - sem foto, aparece "Escolha uma foto de perfil." e nada é enviado (FR41).
- [ ] **Critério 2:** A foto é conferida pelo **conteúdo do arquivo** (assinatura JPG, PNG ou WEBP), não pelo nome. Arquivo falso (ex.: texto com nome `.jpg`), SVG, GIF, PDF ou maior que 5 MB são recusados com mensagem junto ao campo (BR39).
- [ ] **Critério 3:** A foto é salva:
  - quadrada, com no máximo 512×512 px e menos de 2 MB;
  - **sem os metadados da câmera** (EXIF/GPS);
  - na pasta `<id da pessoa>/` do bucket, com nome aleatório (BR39, NFR21).
- [ ] **Critério 4:** Com a conta criada, a foto sobe logo em seguida. Se o envio falhar, a tela avisa e segue; no próximo acesso a pessoa cai em "Complete seu cadastro" (FR45).
- [ ] **Critério 5:** **Conta nova** (criada depois da migration) sem foto ou sem CPF é levada a `completar-cadastro.html` ao entrar e ao abrir qualquer página protegida. A tela:
  - pede só o que falta;
  - depois de completar, segue para o destino normal do login.

  O admin nunca é levado para lá (FR45, BR36, BR41).
- [ ] **Critério 6:** **Conta que já existe** sem CPF ou sem foto vê o aviso "Complete seu cadastro" no menu e no topo do próprio perfil, com link, e usa todas as telas normalmente (FR46, BR37).
- [ ] **Critério 7:** O cliente troca a foto em "Meu perfil" e o profissional em "Completar perfil". A nova substitui a anterior, e a anterior é apagada do bucket. Se a troca falhar, a foto anterior continua (FR47).
- [ ] **Critério 8:** No banco, com roteiro SQL em que todas as linhas dão "ok" (BR37, BR39, NFR19):
  - bucket `avatars` com limite de 2 MB e só `image/webp`, `image/jpeg` e `image/png`;
  - cada um grava, troca e apaga só na própria pasta;
  - `usuarios.foto_path` só aceita caminho na pasta do dono;
  - a data de corte (BR37) fica gravada pela migration, e a função que diz se a conta é "nova" usa essa data.
- [ ] **Critério 9:** Os testes existentes continuam passando sem mudar o seed (as contas do seed são "existentes") (NFR23).
- [ ] **Critério 10:** **Mobile (NFR04)** e **Acessibilidade (NFR05):** campo de foto com `<label>`; prévia com `alt`; 360px; foco visível; mensagens com `role="alert"`/`status`.
- [ ] **Critério 11:** **Segurança (NFR01):** nenhum dado digitado pela pessoa entra no caminho do arquivo; nenhuma `service_role` no front.

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 1
- **Justificativa do nivel:** comportamento observável com regra no banco e no Storage, conferida por roteiro SQL e testes de tela; sem runner de contrato.
- **US exige Spec governada?** Não
- **Justificativa da Spec:** regras em `docs/requirements/helpme-cadastro-seguro.md` (BR36, BR37, BR39, BR41).
- **Spec prevista:** N/A
- **US exige Contract governado?** Não
- **Justificativa do Contract:** upload pela API do Supabase Storage, protegido por RLS de `storage.objects` e limites do bucket, documentado em `supabase/`.
- **Contract previsto:** N/A
- **Padrao de erro aplicavel:** N/A
- **BDD previsto:** N/A (roteiro SQL + testes de tela)
- **Gates opcionais aplicaveis:** N/A; roteiro SQL em `supabase/testes/` (NFR19)
- **Touch List preliminar:** supabase/migrations/0NN_situacao_cadastro.sql (novo, só data de corte e função de situação; bucket, políticas e `foto_path` já estão na `020`), supabase/testes/0NN_situacao_cadastro.sql (novo), supabase/README.md, helpme-app/js/servicos/foto-perfil.js (novo), helpme-app/js/servicos/sessao.js, helpme-app/completar-cadastro.html (novo), helpme-app/js/telas/completar-cadastro.js (novo), helpme-app/cadastro.html, helpme-app/js/telas/auth.js, helpme-app/meu-perfil.html, helpme-app/js/telas/meu-perfil.js, helpme-app/completar-perfil.html, helpme-app/js/telas/completar-perfil.js, helpme-app/js/telas/navegacao.js, helpme-app/assets/css/auth.css, supabase/testes/sec001_telas.mjs
- **Task Issues previstas:** N/A

---

## Mockups/Wireframes

Padrão visual atual (`auth.css`): prévia redonda de 72px ao lado do botão de escolher arquivo; `completar-cadastro.html` no mesmo cartão das telas de login e cadastro; aviso das contas existentes no estilo `mensagem-info`.

---

## Notas Tecnicas

### Arquitetura

- **Componentes afetados:** ver Touch List.
- **APIs necessarias:** Supabase Storage (`upload`, `remove`, `getPublicUrl`); RPC nova de situação do cadastro (tem CPF, tem foto, conta nova ou existente) lida por `sessao.js`.
- **Database changes:**
  - **já na `020_cadastro_seguro.sql` (aplicada em 01/12):** `usuarios.foto_path` com check de pasta do dono e `grant select (foto_path)`; bucket `avatars` e políticas de `storage.objects` por pasta;
  - **migration nova:**
  - data de corte da BR37 gravada na migration;
  - função de situação do cadastro (`security definer`, `search_path` fixo, só sobre quem chama);
  - autoconferência.
- **Referencias do modelo de dados:** `001_schema.sql` (`usuarios`), `003_admin.sql` (`eh_admin()`, para isentar o admin)
- **Erros observaveis esperados:** formato não aceito, arquivo grande, falha de rede no envio, sessão expirada; bucket ausente (migration não aplicada) → mensagem para avisar a equipe.

### Dependencias

- [ ] US-029 (CPF) concluída ou na mesma entrega.
- [ ] PO aplica a migration e publica o front juntos (NFR24).

### Consideracoes de Performance

- A situação do cadastro entra na mesma leitura de papel do `sessao.js` (uma RPC a mais por página protegida, em paralelo com as atuais).
- A redução da foto é local (canvas); o arquivo enviado fica por volta de dezenas de KB.

---

## Plano de Testes

### Testes Unitarios

- [ ] `node supabase/testes/sec001_regras.mjs`: assinatura de imagem F01 a F08 e formato do caminho F09 e F10.

### Testes de Integracao

- [ ] Roteiro SQL da migration (desfaz tudo ao final), cobrindo o Critério 8.
- [ ] `node supabase/testes/sec001_telas.mjs`:
  - arquivo falso recusado;
  - foto válida com prévia;
  - foto reduzida para 512×512 e sem o EXIF/GPS de um JPEG de câmera;
  - cadastro sem foto bloqueado;
  - conta nova sem foto levada a `completar-cadastro.html`;
  - conta existente só com aviso.
- [ ] Regressão: `contratacao_api.mjs` e `contratacao_telas.mjs`.

### Testes de Contract

- [ ] N/A

### Testes Manuais

- [ ] Cadastro real pelo celular tirando a foto com a câmera (inclusive iPhone).
- [ ] Trocar a foto em "Meu perfil" e em "Completar perfil"; conferir no Storage que a anterior foi apagada.
- [ ] Entrar com uma conta do seed: aviso aparece, app funciona normalmente.

### BDD / Cenarios de Comportamento

- [ ] N/A

---

## Tasks (Breakdown)

- [ ] **[TASK-001]** Migration da foto (bucket, políticas, `foto_path`, data de corte, situação do cadastro) e roteiro SQL
  - GitHub Task Issue: N/A
  - Estimativa: -
  - Assignee: -
- [ ] **[TASK-002]** Foto obrigatória no cadastro (`foto-perfil.js`: conferência, redução e envio)
  - GitHub Task Issue: N/A
  - Estimativa: -
  - Assignee: -
- [ ] **[TASK-003]** `completar-cadastro.html` e roteamento em `sessao.js` (conta nova sem foto ou CPF; admin isento)
  - GitHub Task Issue: N/A
  - Estimativa: -
  - Assignee: -
- [ ] **[TASK-004]** Aviso para contas existentes (menu e perfil) e troca de foto em "Meu perfil" e "Completar perfil"
  - GitHub Task Issue: N/A
  - Estimativa: -
  - Assignee: -

---

## IA Insights

### Sugestoes de Implementacao

O protótipo já tem `foto-perfil.js` (conferência, redução e envio), a foto opcional no cadastro, a troca em "Meu perfil" e a parte de Storage da `020_cadastro_seguro.sql`. Faltam:
- tornar a foto obrigatória;
- a data de corte e a função de situação;
- `completar-cadastro.html` e o roteamento;
- o aviso das contas existentes;
- a troca de foto do profissional.

### Riscos Identificados

- **Roteamento novo em `sessao.js`** afeta todas as páginas protegidas: cobrir com teste de tela para cliente, profissional, admin e conta existente.
- **Foto do iPhone (HEIC):** depende de o navegador converter para JPEG; se não converter, é recusada com mensagem.
- Ver `docs/discovery/helpme-cadastro-seguro.md` (Risks).

### Alternativas Consideradas

- Exigir a foto no banco: impossível na criação da conta (o upload depende de sessão).
- Bloquear também as contas existentes: descartado pelo PO (Q4).

---

## Notas e Comentarios

- 2026-12-01: story gerada no Modo Backlog a partir de `docs/requirements/helpme-cadastro-seguro.md` (REQUIREMENTS_READY), aprovada pelo PO.

---

## Definition of Done Checklist

- [ ] Código implementado conforme os critérios de aceitação
- [ ] Roteiro SQL com todas as linhas "ok" no banco real
- [ ] Testes de regras, de tela e de regressão passando
- [ ] Code review por quem não escreveu o código
- [ ] Critérios comuns de mobile e acessibilidade verificados
- [ ] Documentação atualizada (`supabase/README.md`)
- [ ] `Behavior change` documentado no PR
- [ ] Aprovação do Product Owner
