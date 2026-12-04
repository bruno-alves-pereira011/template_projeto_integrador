// Sessão e roteamento: o único lugar que decide quem pode ver cada página e para onde
// o login leva. Assim nenhuma tela inventa a sua própria regra.
// Carregue depois do supabase-config.js e antes do script da página.

const PAGINA_INICIAL_CLIENTE = 'home-cliente.html';
const PAGINA_LOGIN = 'entrar.html'; // US-037: o index.html virou a home de apresentação
const PAGINA_COMPLETAR_PERFIL = 'completar-perfil.html';
const PAGINA_BLOQUEIO = 'bloqueio.html';

// Admin não é um tipo_usuario: é quem está na tabela 'administradores' (US-014, BR11).
const PAGINA_ADMIN = 'admin.html';

// Profissional aprovado começa pelas contratações recebidas (US-008).
const DESTINO_PROFISSIONAL_APROVADO = 'contratacoes.html';


// Confere o ?voltar= para ninguém usar um link nosso para mandar o usuário a outro site.
// Só aceita uma página .html do próprio app, como 'profissional.html?id=abc'. Senão, null.
function voltarSeguro(valor) {
    if (typeof valor !== 'string') return null;

    const texto = valor.trim();
    if (!texto || texto.length > 300) return null;

    // Bloqueia http:, javascript:, //, .. e barra invertida.
    if (texto.includes('//') || texto.includes(':') || texto.includes('..') || texto.includes('\\')) {
        return null;
    }

    if (!/^[A-Za-z0-9_-]+\.html(\?[^#\s]*)?$/.test(texto)) return null;

    // Não faz sentido "voltar" para o próprio login.
    if (texto.split('?')[0] === PAGINA_LOGIN) return null;

    return texto;
}


function lerVoltarDaUrl() {
    const parametros = new URLSearchParams(window.location.search);
    return voltarSeguro(parametros.get('voltar'));
}


function ehPaginaAdmin(pagina) {
    return typeof pagina === 'string' && /^admin[A-Za-z0-9_-]*\.html$/.test(pagina.split('?')[0]);
}


// Profissional só usa o app aprovado e com pelo menos uma categoria (BR03).
function profissionalLiberado(situacao) {
    return Boolean(situacao) && situacao.status === 'aprovado' && situacao.totalCategorias > 0;
}


// A regra de para onde cada um vai, sem tocar no banco, para dar para testar sozinha.
// status null quer dizer que o profissional ainda não preencheu o perfil.
function calcularDestino(situacao, voltar) {
    const voltarOk = voltarSeguro(voltar);

    // O admin é checado primeiro e só volta para páginas do admin (US-014).
    if (situacao && situacao.ehAdmin) {
        return voltarOk && ehPaginaAdmin(voltarOk) ? voltarOk : PAGINA_ADMIN;
    }

    if (!situacao || situacao.tipo !== 'profissional') {
        return voltarOk || PAGINA_INICIAL_CLIENTE;
    }

    // O cadastro pode ter parado no meio: falta o perfil ou a categoria.
    if (!situacao.status || !situacao.totalCategorias) {
        return PAGINA_COMPLETAR_PERFIL;
    }

    if (profissionalLiberado(situacao)) {
        return voltarOk || DESTINO_PROFISSIONAL_APROVADO;
    }

    // Pendente, recusado, suspenso ou qualquer coisa estranha: não entra.
    return PAGINA_BLOQUEIO;
}


// Dados do usuário logado. O telefone só vem com comContato, porque só as telas de perfil
// precisam dele, e vem de meu_telefone(): a tabela não deixa ler telefone (migration 014).
async function buscarUsuario(userId, comContato) {
    const { data, error } = await supabaseClient
        .from('usuarios')
        .select('id, nome, tipo_usuario')
        .eq('id', userId)
        .maybeSingle();

    if (error) throw error;
    if (!data || !comContato) return data;

    const { data: telefone, error: erroTelefone } = await supabaseClient.rpc('meu_telefone');
    if (erroTelefone) throw erroTelefone;
    data.telefone = telefone;
    return data;
}


// Status de aprovação (null se ainda não tem perfil) e quantas categorias o profissional tem.
async function buscarSituacaoProfissional(userId) {
    const { data: perfil, error: erroPerfil } = await supabaseClient
        .from('profissionais')
        .select('status_aprovacao')
        .eq('id', userId)
        .maybeSingle();

    if (erroPerfil) throw erroPerfil;
    if (!perfil) return { status: null, totalCategorias: 0 };

    // head: true só conta, sem baixar as linhas.
    const { count, error: erroCategorias } = await supabaseClient
        .from('profissional_categoria')
        .select('categoria_id', { count: 'exact', head: true })
        .eq('profissional_id', userId);

    if (erroCategorias) throw erroCategorias;

    return { status: perfil.status_aprovacao, totalCategorias: count || 0 };
}


// Pergunta ao banco se quem está logado é admin. Se a função ainda não existe (banco sem a
// migration 003), ninguém é admin e o login dos outros continua funcionando.
async function buscarEhAdmin() {
    const { data, error } = await supabaseClient.rpc('eh_admin');

    if (error) {
        if (error.code === 'PGRST202') {
            console.warn('Função eh_admin() não encontrada: aplique supabase/migrations/003_admin.sql.');
            return false;
        }
        throw error;
    }
    return data === true;
}


// Descobre se quem está logado é admin, profissional ou cliente. É a única regra de "quem é
// quem" do app, usada pelo login, pela proteção das páginas e pelo menu (DEBT-009).
// O admin vem primeiro: no banco a conta dele é do tipo cliente, mas ele não contrata (BR10).
async function lerPapel(userId, comContato) {
    const [usuario, ehAdmin] = await Promise.all([buscarUsuario(userId, comContato), buscarEhAdmin()]);

    if (ehAdmin) return { papel: 'admin', usuario: usuario, situacao: null };

    if (!usuario) throw new Error('Perfil de usuário não encontrado.');

    if (usuario.tipo_usuario !== 'profissional') return { papel: 'cliente', usuario: usuario, situacao: null };

    const situacao = await buscarSituacaoProfissional(userId);
    return { papel: 'profissional', usuario: usuario, situacao: situacao };
}


function destinoDoPapel(papelLido, voltar) {
    return calcularDestino({
        ehAdmin: papelLido.papel === 'admin',
        tipo: papelLido.papel === 'profissional' ? 'profissional' : 'cliente',
        ...(papelLido.situacao || {})
    }, voltar);
}


// Para onde o login leva este usuário. Sem `voltar`, usa o ?voltar= da URL.
async function destinoDoUsuario(userId, voltar) {
    if (!supabaseClient) throw new Error('Cliente do Supabase indisponível.');

    const voltarUsado = voltar === undefined ? lerVoltarDaUrl() : voltar;
    return destinoDoPapel(await lerPapel(userId), voltarUsado);
}


// Protege uma página: `const sessao = await exigirSessao('profissional'); if (!sessao) return;`
// Sem login, manda para o login e depois volta. Com o papel errado, manda para a página
// inicial do papel da pessoa. Se der tudo certo, devolve a sessão e os dados do usuário.
async function exigirSessao(tipoEsperado, opcoes) {
    if (!supabaseClient) throw new Error('Cliente do Supabase indisponível.');

    const { data, error } = await supabaseClient.auth.getSession();
    if (error) throw error;

    const sessao = data && data.session;

    if (!sessao) {
        const paginaAtual = window.location.pathname.split('/').pop() + window.location.search;
        const voltar = voltarSeguro(paginaAtual);
        // replace para o "voltar" do navegador não cair de novo aqui.
        window.location.replace(voltar ? PAGINA_LOGIN + '?voltar=' + encodeURIComponent(voltar) : PAGINA_LOGIN);
        return null;
    }

    const papelLido = await lerPapel(sessao.user.id, Boolean(opcoes && opcoes.comContato));

    if (!papelLido.usuario) {
        throw new Error('Perfil de usuário não encontrado.');
    }

    if (tipoEsperado && papelLido.papel !== tipoEsperado) {
        window.location.replace(destinoDoPapel(papelLido, null));
        return null;
    }

    return {
        user: sessao.user,
        usuario: papelLido.usuario,
        papel: papelLido.papel,
        situacao: papelLido.situacao,
        ehAdmin: papelLido.papel === 'admin'
    };
}


// Onde o supabase-js guarda a sessão no localStorage.
function chaveDaSessaoSalva() {
    const daBiblioteca = supabaseClient && supabaseClient.auth && supabaseClient.auth.storageKey;
    return daBiblioteca || `sb-${new URL(SUPABASE_URL).hostname.split('.')[0]}-auth-token`;
}


// id de quem está logado neste navegador, lido na hora e sem rede. Serve só para a tela
// reagir rápido (esconder "Entrar", notar login em outra aba); quem libera acesso é o banco.
function uidDaSessaoSalva() {
    try {
        const bruto = window.localStorage.getItem(chaveDaSessaoSalva());
        const salvo = bruto ? JSON.parse(bruto) : null;
        const usuario = salvo && (salvo.user || (salvo.currentSession && salvo.currentSession.user));
        return usuario && typeof usuario.id === 'string' ? usuario.id : null;
    } catch (erro) {
        return null;
    }
}


// Sai só deste navegador. Se estiver sem internet o supabase-js não apaga a sessão,
// então apagamos aqui: o "Sair" nunca pode deixar a pessoa logada.
async function encerrarSessao() {
    if (!supabaseClient) return;

    let falhou = false;
    try {
        const { error } = await supabaseClient.auth.signOut({ scope: 'local' });
        if (error) {
            falhou = true;
            console.error('Erro ao sair (a sessão deste navegador é apagada mesmo assim):', error);
        }
    } catch (erro) {
        falhou = true;
        console.error('Erro ao sair (a sessão deste navegador é apagada mesmo assim):', erro);
    }

    if (falhou) {
        try {
            window.localStorage.removeItem(chaveDaSessaoSalva());
        } catch (erro) {
            console.error('Não foi possível apagar a sessão salva:', erro);
        }
    }
}


// Sai e volta para a home.
async function sair() {
    await encerrarSessao();
    window.location.replace(PAGINA_INICIAL_CLIENTE);
}
