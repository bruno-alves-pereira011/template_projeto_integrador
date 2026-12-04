// Categorias de serviço, sempre lidas do banco: mudou lá, muda no app inteiro.


// Cor do texto da sigla (DEBT-016). O admin escolhe qualquer cor para a categoria, e texto
// sempre branco ficava ilegível nas cores claras. Aqui escolhemos branco ou escuro, o que
// der mais contraste pela fórmula da WCAG.
const TINTA_CLARA = '#ffffff';
const TINTA_ESCURA = '#09090b';
const COR_CATEGORIA_VALIDA = /^#[0-9a-fA-F]{6}$/;

function luminanciaRelativa(hex) {
    const canais = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
        .map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
    return 0.2126 * canais[0] + 0.7152 * canais[1] + 0.0722 * canais[2];
}

function contraste(a, b) {
    const [claro, escuro] = [luminanciaRelativa(a), luminanciaRelativa(b)].sort((x, y) => y - x);
    return (claro + 0.05) / (escuro + 0.05);
}

// Cor inválida fica com o branco.
function tintaSobre(cor) {
    if (!COR_CATEGORIA_VALIDA.test(cor || '')) return TINTA_CLARA;
    return contraste(TINTA_CLARA, cor) >= contraste(TINTA_ESCURA, cor) ? TINTA_CLARA : TINTA_ESCURA;
}

function pintarSigla(elemento, cor) {
    if (!elemento || !COR_CATEGORIA_VALIDA.test(cor || '')) return;
    elemento.style.setProperty('--cor-categoria', cor);
    elemento.style.setProperty('--cor-categoria-tinta', tintaSobre(cor));
}


// Categorias em ordem de nome. A home pede só as ativas (BR20); as outras telas pedem todas,
// porque um profissional pode continuar ligado a uma categoria desativada.
// Se falhar, lança o erro: melhor a tela avisar do que mostrar uma lista vazia sem explicação.
async function carregarCategorias(opcoes) {
    if (!supabaseClient) {
        throw new Error('Cliente do Supabase indisponível.');
    }

    let consulta = supabaseClient
        .from('categorias')
        .select('slug, nome, descricao, sigla, cor, ativa')
        .order('nome', { ascending: true });
    if (opcoes && opcoes.somenteAtivas) consulta = consulta.eq('ativa', true);

    const { data, error } = await consulta;

    if (error) throw error;

    return data || [];
}


// { slug: categoria }, para achar a cor e a sigla de quem só guarda o slug.
function mapaCategoriasPorSlug(categorias) {
    const mapa = {};

    (categorias || []).forEach((categoria) => {
        mapa[categoria.slug] = categoria;
    });

    return mapa;
}
