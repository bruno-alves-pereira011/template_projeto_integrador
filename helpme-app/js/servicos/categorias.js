// CATEGORIAS DE SERVIÇO (categorias.js)
// OBJETIVO: Buscar as categorias na tabela 'categorias' do Supabase.
// POR QUÊ: antes cada script tinha a sua lista fixa (e elas divergiam). Agora o banco é a
// única fonte: renomear uma categoria no Table Editor muda o app inteiro após recarregar.
// DEPENDE DE: js/servicos/supabase-config.js carregado antes (usa a global `supabaseClient`).


// ---------- Tinta da sigla (DEBT-016) ----------
// A cor de cada categoria vem do banco e o admin escolhe qualquer uma (US-018). Texto sempre branco
// falhava em cores claras (o Eletricista #d0901f dava 2,7:1). Aqui o app escolhe, para cada cor, a tinta
// (branco ou a tinta quase preta do DESIGN.md) que der mais contraste, pela fórmula da WCAG 2.
const TINTA_CLARA = '#ffffff';
const TINTA_ESCURA = '#09090b';
const COR_CATEGORIA_VALIDA = /^#[0-9a-fA-F]{6}$/;

// Luminância relativa de '#rrggbb' (WCAG 2.x).
function luminanciaRelativa(hex) {
    const canais = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
        .map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
    return 0.2126 * canais[0] + 0.7152 * canais[1] + 0.0722 * canais[2];
}

function contraste(a, b) {
    const [claro, escuro] = [luminanciaRelativa(a), luminanciaRelativa(b)].sort((x, y) => y - x);
    return (claro + 0.05) / (escuro + 0.05);
}

// Tinta legível sobre a cor da categoria; cor inválida fica com o branco de sempre.
function tintaSobre(cor) {
    if (!COR_CATEGORIA_VALIDA.test(cor || '')) return TINTA_CLARA;
    return contraste(TINTA_CLARA, cor) >= contraste(TINTA_ESCURA, cor) ? TINTA_CLARA : TINTA_ESCURA;
}

// Pinta uma sigla/avatar com a cor da categoria e a tinta certa (variáveis lidas pelo CSS).
function pintarSigla(elemento, cor) {
    if (!elemento || !COR_CATEGORIA_VALIDA.test(cor || '')) return;
    elemento.style.setProperty('--cor-categoria', cor);
    elemento.style.setProperty('--cor-categoria-tinta', tintaSobre(cor));
}


// Busca as categorias ordenadas por nome.
// opcoes.somenteAtivas (US-018, BR20): true na home, que só oferece categorias ativas.
// Sem a opção vêm todas: o perfil público e a lista de profissionais precisam da cor/sigla
// também das desativadas, porque o vínculo do profissional é mantido.
// Retorna: [{ slug, nome, descricao, sigla, cor, ativa }, ...]
// Em caso de falha (sem internet, RLS, tabela inexistente) LANÇA um erro:
// quem chama decide como avisar o usuário (try/catch), em vez de receber uma lista vazia silenciosa.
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


// Monta um "dicionário" { slug: categoria } a partir da lista,
// útil para achar a cor/sigla de um item que só guarda o slug (ex.: um pedido).
function mapaCategoriasPorSlug(categorias) {
    const mapa = {};

    (categorias || []).forEach((categoria) => {
        mapa[categoria.slug] = categoria;
    });

    return mapa;
}
