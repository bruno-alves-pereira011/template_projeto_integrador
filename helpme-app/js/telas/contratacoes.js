// Lista de contratações do cliente e do profissional (US-008, US-009), separada em aguardando,
// aceitas e encerradas, e atualizada sozinha pelo tempo real.
// O profissional aceita ou recusa daqui; se o cliente cancelou antes, a tela avisa.
// Cada aceita mostra como está o orçamento (US-024), e a concluída ganha "Avaliar" (US-025).
// Quem barra qualquer mudança de status errada é o banco (BR06), mesmo vinda do console.

(function () {
    'use strict';

    const GRUPO_DO_STATUS = {
        solicitada: 'grupo-solicitadas',
        aceita: 'grupo-aceitas',
        recusada: 'grupo-encerradas',
        cancelada: 'grupo-encerradas',
        concluida: 'grupo-encerradas'
    };

    const GRUPOS = ['grupo-solicitadas', 'grupo-aceitas', 'grupo-encerradas'];

    // Os textos mudam conforme quem está vendo.
    const TEXTOS = {
        profissional: {
            titulo: 'Contratações recebidas',
            subtitulo: 'Novas solicitações aparecem aqui automaticamente.',
            vazio: 'Quando um cliente contratar você pelo seu perfil, a solicitação aparece aqui.',
            grupos: { 'grupo-solicitadas': 'Aguardando sua resposta', 'grupo-aceitas': 'Aceitas', 'grupo-encerradas': 'Encerradas' }
        },
        cliente: {
            titulo: 'Minhas contratações',
            subtitulo: 'O status se atualiza sozinho quando o profissional responder.',
            vazio: 'Você ainda não contratou ninguém. Escolha uma categoria na página inicial e contrate pelo perfil do profissional.',
            grupos: { 'grupo-solicitadas': 'Aguardando o profissional', 'grupo-aceitas': 'Aceitas', 'grupo-encerradas': 'Encerradas' }
        }
    };

    const el = (id) => document.getElementById(id);

    let uid = null;
    let papel = null;            // 'cliente' ou 'profissional'
    let consultaAtual = 0;       // para ignorar respostas que chegaram atrasadas
    let recargaAgendada = null;  // vários avisos seguidos viram uma recarga só
    let avaliados = new Set();   // profissionais que o cliente já avaliou
    let orcamentosPorContratacao = new Map();

    // ---------- Regras puras (sem tela nem banco) ----------

    // Separa por grupo. Aguardando e aceitas pela data mais próxima; encerradas pela mais recente.
    function agrupar(contratacoes) {
        const grupos = { 'grupo-solicitadas': [], 'grupo-aceitas': [], 'grupo-encerradas': [] };

        contratacoes.forEach((c) => {
            const grupo = GRUPO_DO_STATUS[c.status];
            if (grupo) grupos[grupo].push(c);
        });

        const porDataDesejada = (a, b) => new Date(a.data_desejada) - new Date(b.data_desejada);
        grupos['grupo-solicitadas'].sort(porDataDesejada);
        grupos['grupo-aceitas'].sort(porDataDesejada);
        grupos['grupo-encerradas'].sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));

        return grupos;
    }

    // Como está o orçamento para quem está vendo: é a sua vez, está esperando o outro ou aprovado.
    function situacaoOrcamento(orcamentos, papelQueVe) {
        const lista = orcamentos || [];
        const aprovado = lista.find((o) => o.situacao === 'aprovado');
        if (aprovado) {
            return { tipo: 'aprovado', texto: `Valor aprovado: ${formatarReais(aprovado.valor_centavos)}` };
        }

        const aguardando = lista.find((o) => o.situacao === 'aguardando');
        if (aguardando) {
            const valor = formatarReais(aguardando.valor_centavos);
            return papelQueVe === 'cliente'
                ? { tipo: 'sua-vez', texto: `Valor para aprovar: ${valor}` }
                : { tipo: 'esperando', texto: `Aguardando o cliente (${valor})` };
        }

        if (papelQueVe === 'cliente') {
            return { tipo: 'esperando', texto: 'Aguardando valor do profissional' };
        }
        const ultimo = lista[lista.length - 1];
        return ultimo && ultimo.situacao === 'recusado'
            ? { tipo: 'sua-vez', texto: 'Valor recusado — envie outro' }
            : { tipo: 'sua-vez', texto: 'Enviar orçamento' };
    }

    function traduzirErroBanco(erro) {
        const texto = ((erro && erro.message) || '').toLowerCase();
        if (texto.includes('somente profissional aprovado')) {
            return 'Seu cadastro não está aprovado no momento, então não é possível aceitar novas contratações.';
        }
        if (texto.includes('transição de status inválida')) {
            return 'Esta solicitação já foi respondida ou cancelada. A lista foi atualizada.';
        }
        if (texto.includes('failed to fetch') || texto.includes('network')) {
            return 'Sem conexão com o servidor. Verifique sua internet e tente de novo.';
        }
        return 'Não foi possível concluir a ação agora. Tente novamente.';
    }

    // ---------- Tela ----------

    function mostrarEstado(estado) {
        el('contratacoes-carregando').hidden = estado !== 'carregando';
        el('contratacoes-erro').hidden = estado !== 'erro';
        el('contratacoes-vazio').hidden = estado !== 'vazio';
        if (estado !== 'lista') GRUPOS.forEach((id) => { el(id).hidden = true; });
    }

    function mostrarAviso(texto) {
        const aviso = el('contratacoes-aviso');
        aviso.textContent = texto || '';
        aviso.hidden = !texto;
    }

    function configurarPapel() {
        const textos = TEXTOS[papel];
        document.title = `HelpMe - ${textos.titulo}`;
        el('titulo-pagina').textContent = textos.titulo;
        el('subtitulo-pagina').textContent = textos.subtitulo;
        el('texto-vazio').textContent = textos.vazio;
        GRUPOS.forEach((id) => { el(id).querySelector('.titulo-grupo').textContent = textos.grupos[id]; });
    }

    function criarBotao(classe, texto, rotulo, aoClicar) {
        const botao = document.createElement('button');
        botao.type = 'button';
        botao.className = classe;
        botao.textContent = texto;
        botao.setAttribute('aria-label', rotulo);
        botao.addEventListener('click', aoClicar);
        return botao;
    }

    function criarLink(texto, rotulo, href) {
        const link = document.createElement('a');
        link.className = 'link-card';
        link.textContent = texto;
        link.setAttribute('aria-label', rotulo);
        link.href = href;
        return link;
    }

    function montarCard(c, nomes) {
        const card = el('modelo-card-contratacao').content.cloneNode(true);

        card.querySelector('.card-numero').textContent = `Solicitação nº ${c.id}`;
        card.querySelector('.card-tempo').textContent = papel === 'cliente'
            ? `Para ${nomes[c.profissional_id] || 'Profissional'}`
            : `Recebida em ${new Date(c.created_at).toLocaleDateString('pt-BR')}`;

        const selo = card.querySelector('.badge-status');
        selo.textContent = rotuloStatusContratacao(c.status, papel);
        selo.classList.add('status-' + c.status);

        card.querySelector('.card-data').textContent = `Para: ${textoDataContratacao(c.data_desejada)}`;

        // Situação do orçamento, só nas aceitas.
        const linhaOrcamento = card.querySelector('.card-orcamento');
        if (c.status === 'aceita' && orcamentosPorContratacao) {
            const situacao = situacaoOrcamento(orcamentosPorContratacao.get(c.id), papel);
            linhaOrcamento.textContent = situacao.texto;
            linhaOrcamento.classList.add('orcamento-' + situacao.tipo);
            linhaOrcamento.hidden = false;
        }
        card.querySelector('.card-descricao').textContent = c.descricao;
        card.querySelector('.texto-endereco').textContent = c.endereco;

        const acoes = card.querySelector('.acoes-card');

        if (papel === 'profissional' && c.status === 'solicitada') {
            const botoes = [];
            botoes.push(criarBotao('btn-aceitar', 'Aceitar', `Aceitar a solicitação nº ${c.id}`,
                () => responder(c.id, 'aceita', botoes)));
            botoes.push(criarBotao('btn-recusar', 'Recusar', `Recusar a solicitação nº ${c.id}`, () => {
                if (window.confirm(`Recusar a solicitação nº ${c.id}? O cliente verá que ela foi recusada.`)) {
                    responder(c.id, 'recusada', botoes);
                }
            }));
            botoes.forEach((b) => acoes.appendChild(b));
        } else if (papel === 'profissional' && (c.status === 'aceita' || c.status === 'concluida')) {
            acoes.appendChild(criarLink('Ver contato e detalhes', `Ver contato e detalhes da solicitação nº ${c.id}`, paginaDaContratacao(c)));
        } else if (papel === 'cliente') {
            acoes.appendChild(criarLink('Acompanhar', `Acompanhar a solicitação nº ${c.id}`, paginaDaContratacao(c)));
            if (c.status === 'concluida') {
                const jaAvaliou = avaliados.has(c.profissional_id);
                const nome = nomes[c.profissional_id] || 'o profissional';
                acoes.appendChild(criarLink(
                    jaAvaliou ? 'Ver minha avaliação' : 'Avaliar profissional',
                    jaAvaliou ? `Ver minha avaliação de ${nome}` : `Avaliar ${nome}, da solicitação nº ${c.id}`,
                    `${paginaDaContratacao(c)}#avaliacao`));
            }
        }

        // O chat aparece sempre; depois do fim, só para ler.
        const ativa = c.status === 'solicitada' || c.status === 'aceita';
        acoes.appendChild(criarLink(ativa ? 'Conversar' : 'Ver conversa', `Abrir a conversa da solicitação nº ${c.id}`, linkDoChat(c.id)));

        return card;
    }

    function renderizar(contratacoes, nomes) {
        if (!contratacoes.length) {
            mostrarEstado('vazio');
            return;
        }

        const grupos = agrupar(contratacoes);
        mostrarEstado('lista');

        GRUPOS.forEach((id) => {
            const secao = el(id);
            const itens = grupos[id];

            secao.querySelector('.grade-pedidos').replaceChildren(...itens.map((c) => montarCard(c, nomes)));
            secao.querySelector('.contador-grupo').textContent = `(${itens.length})`;
            secao.hidden = itens.length === 0;
        });
    }

    // ---------- Banco ----------

    // Nome dos profissionais, pela view pública. Se falhar, a lista aparece mesmo assim.
    async function buscarNomesProfissionais(contratacoes) {
        const ids = [...new Set(contratacoes.map((c) => c.profissional_id))];
        if (!ids.length) return {};

        try {
            const { data, error } = await supabaseClient
                .from('profissionais_publicos')
                .select('id, nome')
                .in('id', ids);
            if (error) throw error;

            const nomes = {};
            (data || []).forEach((p) => { nomes[p.id] = p.nome; });
            return nomes;
        } catch (falha) {
            console.error('Erro ao ler os nomes dos profissionais (a lista aparece sem eles):', falha);
            return {};
        }
    }

    // Quem o cliente já avaliou. Se falhar, o link sai como "Avaliar" e a tela do serviço acerta depois.
    async function buscarAvaliados(contratacoes) {
        if (!contratacoes.some((c) => c.status === 'concluida')) return new Set();

        try {
            const { data, error } = await supabaseClient
                .from('avaliacoes')
                .select('profissional_id')
                .eq('usuario_id', uid);
            if (error) throw error;
            return new Set((data || []).map((a) => a.profissional_id));
        } catch (falha) {
            console.error('Erro ao ler as avaliações do cliente (a lista aparece sem elas):', falha);
            return new Set();
        }
    }

    // Os orçamentos de todas as aceitas numa consulta só. Se falhar, a lista sai sem eles.
    async function buscarOrcamentosDasAceitas(contratacoes) {
        const ids = contratacoes.filter((c) => c.status === 'aceita').map((c) => c.id);
        const porContratacao = new Map();
        if (!ids.length) return porContratacao;

        try {
            const { data, error } = await supabaseClient
                .from('orcamentos')
                .select('id, contratacao_id, valor_centavos, situacao, created_at')
                .in('contratacao_id', ids)
                .order('created_at', { ascending: true })
                .order('id', { ascending: true });
            if (error) throw error;

            (data || []).forEach((o) => {
                if (!porContratacao.has(o.contratacao_id)) porContratacao.set(o.contratacao_id, []);
                porContratacao.get(o.contratacao_id).push(o);
            });
            return porContratacao;
        } catch (falha) {
            console.error('Erro ao ler os orçamentos (a lista aparece sem a situação do orçamento):', falha);
            return null;
        }
    }

    async function carregar() {
        const minhaConsulta = ++consultaAtual;
        const coluna = papel === 'cliente' ? 'cliente_id' : 'profissional_id';

        try {
            const { data, error } = await supabaseClient
                .from('contratacoes')
                .select('id, profissional_id, descricao, endereco, data_desejada, status, created_at, updated_at')
                .eq(coluna, uid)
                .order('created_at', { ascending: false });

            if (error) throw error;

            const contratacoes = data || [];
            const [nomes, jaAvaliados, orcamentos] = await Promise.all([
                papel === 'cliente' ? buscarNomesProfissionais(contratacoes) : {},
                papel === 'cliente' ? buscarAvaliados(contratacoes) : new Set(),
                buscarOrcamentosDasAceitas(contratacoes)
            ]);
            if (minhaConsulta !== consultaAtual) return;
            avaliados = jaAvaliados;
            orcamentosPorContratacao = orcamentos;

            renderizar(contratacoes, nomes);
        } catch (falha) {
            if (minhaConsulta !== consultaAtual) return;
            console.error('Erro ao carregar as contratações:', falha);
            mostrarEstado('erro');
        }
    }

    // Só muda se ainda estiver solicitada.
    async function responder(id, novoStatus, botoes) {
        botoes.forEach((b) => { b.disabled = true; });
        mostrarAviso('');

        try {
            const mudou = await mudarStatusContratacao(id, 'solicitada', novoStatus);

            if (!mudou) {
                mostrarAviso('Esta solicitação foi cancelada pelo cliente (ou já foi respondida). A lista foi atualizada.');
            } else {
                mostrarAviso(novoStatus === 'aceita'
                    ? `Solicitação nº ${id} aceita. O contato do cliente agora está liberado em "Ver contato e detalhes".`
                    : `Solicitação nº ${id} recusada.`);
            }
        } catch (falha) {
            console.error('Erro ao responder a contratação:', falha);
            mostrarAviso(traduzirErroBanco(falha));
        }

        el('contratacoes-aviso').focus();
        await carregar();
    }

    // Tempo real: cada um só recebe avisos das próprias contratações (RLS).
    function assinarRealtime() {
        const coluna = papel === 'cliente' ? 'cliente_id' : 'profissional_id';
        const agendarRecarga = () => {
            clearTimeout(recargaAgendada);
            recargaAgendada = setTimeout(carregar, 300);
        };
        supabaseClient
            .channel(`contratacoes-${papel}-${uid}`)
            .on('postgres_changes',
                { event: '*', schema: 'public', table: 'contratacoes', filter: `${coluna}=eq.${uid}` },
                agendarRecarga)
            .on('postgres_changes',
                { event: '*', schema: 'public', table: 'orcamentos' },
                agendarRecarga)
            .subscribe();
    }

    // ---------- Início ----------

    async function iniciar() {
        mostrarEstado('carregando');

        try {
            const sessao = await exigirSessao();
            if (!sessao) return; // já redirecionou

            // Admin não contrata (BR10) e profissional só entra aprovado (BR03).
            const usaEstaTela = sessao.papel === 'cliente'
                || (sessao.papel === 'profissional' && profissionalLiberado(sessao.situacao));
            if (!usaEstaTela) {
                window.location.replace(destinoDoPapel(sessao, null));
                return;
            }

            papel = sessao.papel;
            uid = sessao.user.id;
            montarNavegacao(sessao);
        } catch (falha) {
            console.error('Erro ao verificar a sessão:', falha);
            mostrarEstado('erro');
            return;
        }

        configurarPapel();
        await carregar();
        assinarRealtime();
    }

    el('btn-tentar-novamente').addEventListener('click', () => {
        if (!uid) { iniciar(); return; }
        mostrarEstado('carregando');
        carregar();
    });

    iniciar();
})();
