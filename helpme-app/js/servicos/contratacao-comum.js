// O que as telas da contratação têm em comum: ler a contratação e o contato da outra parte,
// mudar o status, orçamento, avaliação, Realtime, rótulos e datas (US-008 em diante).
// Quem decide o que cada um pode ler e fazer é o banco (RLS e triggers); aqui só usamos.

// Os nomes antigos dos arquivos foram mantidos (D8).
const PAGINA_ESPERA_CLIENTE = 'espera-cliente.html';       // 'solicitada' (e o desfecho recusada/cancelada)
const PAGINA_SERVICO_ANDAMENTO = 'servico-andamento.html'; // 'aceita' e 'concluida'
const PAGINA_CONTRATACOES = 'contratacoes.html';           // listas do cliente e do profissional
const PAGINA_CHAT = 'contratacao.html';                    // conversa das partes, em qualquer status (D9)

const COLUNAS_CONTRATACAO = 'id, cliente_id, profissional_id, descricao, endereco, data_desejada, status, created_at, updated_at';


// Aceita ou concluída abre o serviço em andamento; o resto, a tela de espera.
function paginaDaContratacao(contratacao) {
    const pagina = contratacao.status === 'aceita' || contratacao.status === 'concluida'
        ? PAGINA_SERVICO_ANDAMENTO
        : PAGINA_ESPERA_CLIENTE;
    return `${pagina}?id=${encodeURIComponent(contratacao.id)}`;
}


function linkDoChat(id) {
    return `${PAGINA_CHAT}?id=${encodeURIComponent(id)}`;
}


// ?id= da URL, só se for um inteiro positivo.
function lerIdContratacaoDaUrl() {
    const valor = (new URLSearchParams(window.location.search).get('id') || '').trim();
    return /^[1-9]\d{0,17}$/.test(valor) ? valor : null;
}


// null quando a contratação não existe ou não é sua: o RLS esconde a dos outros.
async function buscarContratacao(id) {
    if (!supabaseClient) throw new Error('Cliente do Supabase indisponível.');

    const { data, error } = await supabaseClient
        .from('contratacoes')
        .select(COLUNAS_CONTRATACAO)
        .eq('id', id)
        .maybeSingle();

    if (error) throw error;
    return data;
}


// Contato da outra parte (BR07). O profissional só vê o telefone do cliente depois de aceitar;
// antes disso, só o primeiro nome.
async function buscarContatoContraparte(id) {
    const { data, error } = await supabaseClient.rpc('contato_contraparte', { p_contratacao_id: Number(id) });
    if (error) throw error;
    return Array.isArray(data) && data.length ? data[0] : null;
}


// Só muda se o status ainda for `statusAtual`, para não atropelar o que a outra parte acabou
// de fazer (ex.: o profissional aceitou enquanto o cliente cancelava). Devolve se mudou.
async function mudarStatusContratacao(id, statusAtual, novoStatus) {
    const { data, error } = await supabaseClient
        .from('contratacoes')
        .update({ status: novoStatus })
        .eq('id', id)
        .eq('status', statusAtual)
        .select('id');

    if (error) throw error;
    return Array.isArray(data) && data.length > 0;
}


// Avisa quando a contratação muda. Só as partes recebem (RLS).
function assinarContratacao(id, aoMudar) {
    return supabaseClient
        .channel('contratacao-' + id)
        .on('postgres_changes',
            { event: 'UPDATE', schema: 'public', table: 'contratacoes', filter: `id=eq.${id}` },
            (evento) => aoMudar(evento && evento.new))
        .subscribe();
}


// Erro ao concluir ou cancelar (BR23). As regras do banco já respondem em português, sem dado
// de ninguém, então mostramos como veio; o resto vira uma frase fixa.
function traduzirErroContratacao(falha, textoPadrao) {
    const codigo = falha && falha.code;
    const texto = ((falha && falha.message) || '').toLowerCase();

    // O erro do RLS vem em inglês, esse não vai para a tela.
    if ((codigo === '22023' || codigo === '42501') && falha.message && !texto.includes('row-level security')) {
        return falha.message;
    }
    if (texto.includes('failed to fetch') || texto.includes('network')) {
        return 'Sem conexão com o servidor. Verifique sua internet e tente de novo.';
    }
    return textoPadrao;
}


// O texto do selo muda conforme quem vê, cliente ou profissional.
function rotuloStatusContratacao(status, papel) {
    const rotulos = {
        solicitada: papel === 'cliente' ? 'Aguardando o profissional' : 'Aguardando resposta',
        aceita: 'Aceita',
        recusada: 'Recusada',
        cancelada: papel === 'cliente' ? 'Cancelada por você' : 'Cancelada pelo cliente',
        concluida: 'Concluída'
    };
    return rotulos[status] || status;
}


// "sex., 24/10 às 10:00", no horário local.
function textoDataContratacao(iso) {
    const data = new Date(iso);
    if (Number.isNaN(data.getTime())) return 'Data não informada';
    const dia = data.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' });
    const hora = data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    return `${dia} às ${hora}`;
}


// ---------- Orçamento (US-022) ----------
// O valor anda sempre em centavos inteiros (NFR12), para não ter erro de arredondamento.

const VALOR_MINIMO_CENTAVOS = 100;        // R$ 1,00 (BR26)
const VALOR_MAXIMO_CENTAVOS = 10000000;   // R$ 100.000,00 (BR26)

const FORMATO_REAIS = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

function formatarReais(centavos) {
    return FORMATO_REAIS.format(Number(centavos) / 100);
}


// Transforma o que a pessoa digitou em centavos, ou null. Aceita "350", "350,50",
// "R$ 1.234,56" e "1234.56": com vírgula, o ponto é de milhar.
function lerValorEmCentavos(texto) {
    let valor = String(texto || '').replace(/R\$/gi, '').replace(/\s/g, '');
    if (!valor) return null;

    if (valor.includes(',')) {
        valor = valor.replace(/\./g, '').replace(',', '.');
    } else if (/^\d{1,3}(\.\d{3})+$/.test(valor)) {
        valor = valor.replace(/\./g, '');
    }

    if (!/^\d{1,9}(\.\d{1,2})?$/.test(valor)) return null;

    const [inteiro, decimal = ''] = valor.split('.');
    return Number(inteiro) * 100 + Number((decimal + '00').slice(0, 2));
}


// Do mais antigo para o mais novo.
async function buscarOrcamentos(idContratacao) {
    const { data, error } = await supabaseClient
        .from('orcamentos')
        .select('id, valor_centavos, observacao, situacao, created_at, respondido_em')
        .eq('contratacao_id', idContratacao)
        .order('created_at', { ascending: true })
        .order('id', { ascending: true });

    if (error) throw error;
    return data || [];
}


async function enviarOrcamento(idContratacao, valorCentavos, observacao) {
    const { data, error } = await supabaseClient.rpc('enviar_orcamento', {
        p_contratacao_id: Number(idContratacao),
        p_valor_centavos: valorCentavos,
        p_observacao: observacao || null
    });
    if (error) throw error;
    return data;
}


// O cliente aprova (true) ou recusa (false).
async function responderOrcamento(idOrcamento, aprovar) {
    const { data, error } = await supabaseClient.rpc('responder_orcamento', {
        p_orcamento_id: Number(idOrcamento),
        p_aprovar: Boolean(aprovar)
    });
    if (error) throw error;
    return data;
}


function assinarOrcamentos(idContratacao, aoMudar) {
    return supabaseClient
        .channel('orcamentos-' + idContratacao)
        .on('postgres_changes',
            { event: '*', schema: 'public', table: 'orcamentos', filter: `contratacao_id=eq.${idContratacao}` },
            () => aoMudar())
        .subscribe();
}


// O banco já responde em português nas regras do orçamento; o resto vira uma frase fixa.
function traduzirErroOrcamento(falha) {
    const codigo = falha && falha.code;
    const texto = ((falha && falha.message) || '').toLowerCase();

    if ((codigo === '22023' || codigo === '42501') && falha.message) return falha.message;
    if (texto.includes('failed to fetch') || texto.includes('network')) {
        return 'Sem conexão com o servidor. Verifique sua internet e tente de novo.';
    }
    if (codigo === 'PGRST202' || texto.includes('could not find the function')) {
        return 'O orçamento ainda não está disponível. Avise a equipe (migration 015).';
    }
    return 'Não foi possível concluir agora. Tente novamente.';
}


// ---------- Avaliação (US-025) ----------
// O banco só deixa avaliar quem concluiu uma contratação com o profissional, uma vez só (BR27).

const COMENTARIO_AVALIACAO_MAXIMO = 500; // o mesmo limite do banco
const COLUNAS_AVALIACAO = 'id, nota, comentario, created_at';

async function buscarMinhaAvaliacao(uid, profissionalId) {
    const { data, error } = await supabaseClient
        .from('avaliacoes')
        .select(COLUNAS_AVALIACAO)
        .eq('usuario_id', uid)
        .eq('profissional_id', profissionalId)
        .maybeSingle();

    if (error) throw error;
    return data;
}


// Sem idAvaliacao cria; com ele, edita só a nota e o comentário (o banco não deixa mais nada).
async function salvarAvaliacao({ idAvaliacao, uid, profissionalId, nota, comentario }) {
    const campos = { nota: nota, comentario: comentario || null };

    const consulta = idAvaliacao
        ? supabaseClient.from('avaliacoes').update(campos).eq('id', idAvaliacao).select(COLUNAS_AVALIACAO).maybeSingle()
        : supabaseClient.from('avaliacoes')
            .insert({ usuario_id: uid, profissional_id: profissionalId, ...campos })
            .select(COLUNAS_AVALIACAO).single();

    const { data, error } = await consulta;
    if (error) throw error;
    if (!data) throw { code: 'SEM_LINHA', message: 'Nenhuma avaliação foi alterada.' };
    return data;
}


// Aqui os erros do banco vêm em inglês, então cada um vira uma frase fixa.
function traduzirErroAvaliacao(falha) {
    const codigo = falha && falha.code;
    const texto = ((falha && falha.message) || '').toLowerCase();

    if (codigo === '23505') return 'Você já tinha avaliado este profissional. A tela foi atualizada.';
    if (codigo === 'SEM_LINHA') return 'Não encontramos sua avaliação para editar. A tela foi atualizada.';
    if (codigo === '42501') {
        return 'Não foi possível salvar: só o cliente de um serviço concluído avalia o profissional, e ele precisa estar ativo.';
    }
    if (codigo === '23514') return 'Confira a nota (de 1 a 5) e o comentário (até 500 caracteres).';
    if (texto.includes('failed to fetch') || texto.includes('network')) {
        return 'Sem conexão com o servidor. Verifique sua internet e tente de novo.';
    }
    if (texto.includes('jwt') || codigo === 'PGRST301') return 'Sua sessão expirou. Entre de novo para avaliar.';
    return 'Não foi possível salvar a avaliação agora. Tente novamente.';
}
