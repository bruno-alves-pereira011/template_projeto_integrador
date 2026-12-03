# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Morador (cliente):** precisa resolver um problema em casa. Na emergência (cano estourado, porta trancada, falta de luz) precisa achar um profissional confiável e falar com ele em segundos, muitas vezes pelo celular e sob pressão. Depois, acompanha o serviço: valor, conversa, etapas e avaliação.
- **Profissional de serviço residencial** (encanador, eletricista, chaveiro, pedreiro, pintor, gesseiro): quer ser encontrado. Cria e mantém o próprio perfil, passa pela verificação, recebe contratações, envia o valor e conversa com o cliente.
- **Administrador (equipe):** verifica e aprova profissionais, gerencia categorias e acompanha indicadores. Não contrata nem conversa.
- **Visitante:** busca, vê perfis e contata sem login; precisa entrar só para contratar, avaliar e favoritar.

## Product Purpose

Conectar o morador a um profissional de serviço residencial verificado: primeiro o contato rápido na emergência, depois o serviço registrado de ponta a ponta no app (contratação, valor aprovado, conversa, conclusão e avaliação). O sucesso é o morador resolver o problema com alguém de confiança, e o profissional ser encontrado e trabalhar sem intermediário cobrando.

## Positioning

- **Profissional verificado:** ninguém aparece no diretório sem triagem automática e aprovação de um administrador (18+, CPF, foto, categorias).
- **Contato direto, sem taxa:** ligação e WhatsApp direto com o profissional; o app não cobra pelo contato nem pelo serviço.
- **Tudo registrado, como uma ordem de serviço:** o combinado, o valor aprovado, a conversa e as etapas (Solicitada → Aceita → Valor aprovado → Concluída) ficam no app antes de concluir e avaliar. Só avalia quem teve o serviço concluído.
- **Local:** profissionais da região do morador. *Decisão em aberto: a região de lançamento ainda não foi definida.*

## Operating Context

- Projeto Integrador do IFES Campus Serra, avaliado por professores em Marcos (Marco 2: MVP; Marco 3: orçamento, avaliação e engajamento). A equipe quer lançar com usuários reais depois da disciplina.
- A avaliação cobra rastreabilidade entre história de usuário, tela e tabela.
- Uso principal no celular, inclusive em situação de urgência; o admin usa mais o computador.
- Processo de trabalho: ScrumAIDev (sprints semanais, stories em `docs/stories/`, backlog em `docs/product_backlog.md`, decisões em `docs/DECISOES.md`).

## Capabilities and Constraints

- **Diretório público:** categorias na home, lista de profissionais aprovados por categoria (filtro por cidade e bairro), perfil público com avaliações e contato por `tel:` e WhatsApp.
- **Conta:** cadastro de cliente e profissional, login com destino por papel, recuperação de senha, senha forte, perfil do cliente, foto de perfil.
- **Contratação no app:** pedido pelo perfil (descrição, endereço, data desejada), aceitar ou recusar, chat em tempo real, orçamento enviado pelo profissional e aprovado pelo cliente, conclusão só com valor aprovado, cancelamento antes de aprovar, avaliação depois de concluído. Favoritos estão planejados.
- **Administração:** fila de análise com triagem automática, aprovação individual e em lote, suspensão e reativação, categorias, painel de indicadores e consulta de contratações sem acesso ao chat.
- **Regras no banco:** toda regra vale no Supabase (RLS, triggers, funções), não só na tela. Nenhuma `service_role` no front. Texto do banco sempre por `textContent`.
- **Stack fixa:** HTML, CSS e JavaScript puro em `helpme-app/`, sem build nem framework; Supabase (Auth, Postgres, Realtime) com supabase-js fixado no CDN. Nenhuma dependência nova sem aprovação da equipe.
- **Pagamento:** só simulado no planejamento; nenhum gateway real.
- **Idioma:** português do Brasil no app, no código e na documentação.

## Brand Commitments

- Nome: **HelpMe**.
- Voz: português do Brasil, direto e acolhedor, tratando por "você". Mensagens de erro dizem o que aconteceu e o que fazer, sem jargão técnico; detalhes técnicos só no console.

## Evidence on Hand

- Dados de teste do `supabase/seed.sql` (categorias e contas de teste); nenhum usuário real ainda.
- Insumos da disciplina em `arquivos/` (personas, requisitos, Balsamiq, matriz de seleção, PMC), apenas consulta.
- Não existem depoimentos, clientes, números de uso, parcerias nem imprensa. Trabalho futuro não deve inventá-los.

## Product Principles

1. **Urgência primeiro:** na emergência, o caminho até falar com um profissional é o mais curto possível. Login nunca bloqueia buscar e contatar.
2. **Confiança verificável:** o que o app afirma sobre um profissional (aprovado, avaliado) vem de verificação real no banco, nunca de um selo decorativo.
3. **O combinado fica registrado:** valor, etapas e conversa ficam no app e as duas partes veem a mesma coisa.
4. **Sem intermediário cobrando:** o app aproxima e registra; não se coloca entre o morador e o profissional.
5. **Funciona para todos:** celular de entrada, conexão ruim e leitor de tela fazem parte do uso normal, não são exceção.

## Accessibility & Inclusion

- Todas as stories exigem os critérios comuns: sem rolagem horizontal em 360px de largura, alvos de toque de pelo menos 44px (NFR04), `<label>` em todo campo, foco visível, mensagens com `role="alert"` ou `role="status"` e contraste adequado (NFR05).
- Estado nunca só pela cor (o texto diz o estado); animações respeitam `prefers-reduced-motion`.
