// Funções de apoio das telas do admin (US-015), sem banco e sem mexer na página.

(function () {
    'use strict';

    // Resultado da triagem automática (BR12). null = o cadastro ainda não passou por ela.
    const TRIAGEM = {
        verde: { texto: 'Verde', classe: 'triagem-verde' },
        pendencia: { texto: 'Pendência', classe: 'triagem-pendencia' },
        suspeito: { texto: 'Suspeito', classe: 'triagem-suspeito' },
        sem: { texto: 'Sem triagem', classe: 'triagem-sem' }
    };

    const ACOES = {
        triagem: 'Triagem automática',
        aprovacao: 'Aprovado',
        recusa: 'Recusado',
        reenvio: 'Reenviado para análise',
        suspensao: 'Suspenso',
        reativacao: 'Reativado'
    };

    const STATUS = {
        pendente: 'Pendente',
        aprovado: 'Aprovado',
        recusado: 'Recusado',
        suspenso: 'Suspenso'
    };

    function triagem(resultado) {
        return TRIAGEM[resultado] || TRIAGEM.sem;
    }

    // Tempo na fila: "há 5 min", "há 2 dias" (FR17).
    function tempoDesde(iso, agora) {
        const inicio = new Date(iso).getTime();
        if (!iso || Number.isNaN(inicio)) return '';
        const minutos = Math.max(0, Math.floor(((agora || Date.now()) - inicio) / 60000));
        if (minutos < 60) return minutos <= 1 ? 'há 1 min' : `há ${minutos} min`;
        const horas = Math.floor(minutos / 60);
        if (horas < 24) return `há ${horas} h`;
        const dias = Math.floor(horas / 24);
        return dias === 1 ? 'há 1 dia' : `há ${dias} dias`;
    }

    function formatarData(iso) {
        const data = new Date(iso);
        if (!iso || Number.isNaN(data.getTime())) return '';
        return data.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
    }

    // Traduz o erro do banco para uma frase clara; o detalhe técnico vai para o console.
    function traduzirErro(erro) {
        const codigo = (erro && erro.code) || '';
        const texto = ((erro && erro.message) || '').toLowerCase();
        if (codigo === '42501') {
            return 'Sua conta não tem permissão de administrador para esta ação.';
        }
        if (codigo === '22023') {
            // Essas o próprio banco já escreve em português (migration 004).
            return erro.message;
        }
        if (codigo === 'PGRST202') {
            return 'A área de análise ainda não foi instalada no banco (migration 004).';
        }
        if (texto.includes('failed to fetch') || texto.includes('network')) {
            return 'Sem conexão com o servidor. Verifique sua internet e tente de novo.';
        }
        if (texto.includes('jwt')) {
            return 'Sua sessão expirou. Entre de novo.';
        }
        return 'Não foi possível concluir agora. Tente novamente em instantes.';
    }

    // Formata como "(11) 97777-0003". Se não der, mostra como foi digitado.
    function formatarTelefone(numero) {
        const d = typeof normalizarTelefone === 'function' ? normalizarTelefone(numero) : null;
        if (!d) return numero ? String(numero) : '';
        const meio = d.length === 11 ? 7 : 6;
        return `(${d.slice(0, 2)}) ${d.slice(2, meio)}-${d.slice(meio)}`;
    }

    window.HelpMeAdmin = {
        triagem: triagem,
        rotuloAcao: (acao) => ACOES[acao] || acao,
        rotuloStatus: (status) => STATUS[status] || status,
        tempoDesde: tempoDesde,
        formatarData: formatarData,
        formatarTelefone: formatarTelefone,
        traduzirErro: traduzirErro
    };
})();
