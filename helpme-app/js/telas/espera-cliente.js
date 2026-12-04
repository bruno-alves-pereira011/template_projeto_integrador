// O cliente esperando a resposta do profissional (US-009, D8). Dá para cancelar enquanto
// espera, e quando o profissional aceita a tela já vai para o serviço em andamento.

(function () {
    'use strict';

    const el = (id) => document.getElementById(id);

    const idContratacao = lerIdContratacaoDaUrl();
    let uid = null;
    let consultaAtual = 0;
    let assinada = false;

    const TEXTO_SITUACAO = {
        solicitada: 'Aguardando o profissional aceitar ou recusar. Você pode cancelar enquanto ele não responde.',
        recusada: 'O profissional recusou esta solicitação. Você pode procurar outro profissional da mesma categoria.',
        cancelada: 'Você cancelou esta contratação.'
    };

    function mostrarEstado(estado) {
        el('espera-carregando').hidden = estado !== 'carregando';
        el('espera-erro').hidden = estado !== 'erro';
        el('espera-nao-encontrada').hidden = estado !== 'nao-encontrada';
        el('espera-detalhe').hidden = estado !== 'detalhe';
    }

    function mostrarAviso(texto) {
        el('espera-aviso').textContent = texto || '';
        el('espera-aviso').hidden = !texto;
    }

    function preencher(c, nomeProfissional) {
        el('detalhe-profissional').textContent = nomeProfissional;
        const selo = el('detalhe-status');
        selo.textContent = rotuloStatusContratacao(c.status, 'cliente');
        selo.className = 'badge-status status-' + c.status;
        el('detalhe-data').textContent = textoDataContratacao(c.data_desejada);
        el('detalhe-descricao').textContent = c.descricao;
        el('detalhe-endereco').textContent = c.endereco;
        el('espera-situacao').textContent = TEXTO_SITUACAO[c.status] || '';

        el('btn-cancelar').hidden = c.status !== 'solicitada';
        el('btn-cancelar').disabled = false;
        el('link-buscar-outro').hidden = c.status === 'solicitada';

        el('link-chat').href = linkDoChat(c.id);
        el('link-chat').textContent = c.status === 'solicitada' ? 'Conversar com o profissional' : 'Ver conversa';
    }

    async function carregar() {
        const minhaConsulta = ++consultaAtual;

        try {
            const c = await buscarContratacao(idContratacao);
            if (minhaConsulta !== consultaAtual) return;

            if (!c) {
                mostrarEstado('nao-encontrada');
                return;
            }

            // Esta tela é do cliente; o profissional responde pela lista.
            if (c.profissional_id === uid) {
                window.location.replace(c.status === 'aceita' || c.status === 'concluida'
                    ? paginaDaContratacao(c)
                    : PAGINA_CONTRATACOES);
                return;
            }

            if (c.status === 'aceita' || c.status === 'concluida') {
                window.location.replace(paginaDaContratacao(c));
                return;
            }

            // Se não vier o nome do profissional, a tela segue sem ele.
            let nome = 'Profissional';
            try {
                const contato = await buscarContatoContraparte(c.id);
                if (contato && contato.nome) nome = contato.nome;
            } catch (falha) {
                console.error('Erro ao ler o nome do profissional:', falha);
            }
            if (minhaConsulta !== consultaAtual) return;

            preencher(c, nome);
            mostrarEstado('detalhe');

            if (!assinada) {
                assinada = true;
                assinarContratacao(c.id, () => carregar());
            }
        } catch (falha) {
            if (minhaConsulta !== consultaAtual) return;
            console.error('Erro ao carregar a contratação:', falha);
            mostrarEstado('erro');
        }
    }

    async function cancelar() {
        if (!window.confirm('Cancelar esta solicitação? O profissional verá que ela foi cancelada.')) return;

        el('btn-cancelar').disabled = true;
        mostrarAviso('');

        try {
            const mudou = await mudarStatusContratacao(idContratacao, 'solicitada', 'cancelada');
            mostrarAviso(mudou
                ? 'Solicitação cancelada.'
                : 'O profissional respondeu antes do cancelamento. A tela foi atualizada.');
        } catch (falha) {
            console.error('Erro ao cancelar:', falha);
            const texto = ((falha && falha.message) || '').toLowerCase();
            mostrarAviso(texto.includes('failed to fetch') || texto.includes('network')
                ? 'Sem conexão com o servidor. Verifique sua internet e tente de novo.'
                : 'Não foi possível cancelar agora. Tente novamente.');
        }

        el('espera-aviso').focus();
        await carregar();
    }

    async function iniciar() {
        mostrarEstado('carregando');

        try {
            const sessao = await exigirSessao();
            if (!sessao) return; // já redirecionou
            uid = sessao.user.id;
            // "Voltar para o início" leva cada um para a sua página inicial (DEBT-013).
            document.getElementById('link-inicio').href = destinoDoPapel(sessao, null);
        } catch (falha) {
            console.error('Erro ao verificar a sessão:', falha);
            mostrarEstado('erro');
            return;
        }

        if (!idContratacao) {
            mostrarEstado('nao-encontrada');
            return;
        }

        await carregar();
    }

    el('btn-cancelar').addEventListener('click', cancelar);
    el('btn-tentar-novamente').addEventListener('click', () => (uid ? carregar() : iniciar()));

    iniciar();
})();
