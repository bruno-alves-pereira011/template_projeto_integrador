// Página de serviços: um card por categoria, com busca. Funciona com ou sem login.


// Guardada para a busca filtrar sem ir ao banco de novo.
let categoriasCarregadas = [];

document.addEventListener('DOMContentLoaded', async () => {

    // Página pública: o login só muda o menu e a saudação.
    montarNavegacao().then(mostrarSaudacao);

    if (document.getElementById('lista-categorias')) {
        // A busca da home pode mandar o termo para cá (US-037); o campo já abre preenchido.
        const buscaDaUrl = new URLSearchParams(window.location.search).get('busca');
        if (buscaDaUrl) document.getElementById('busca-categoria').value = buscaDaUrl.slice(0, 100);

        document.getElementById('busca-categoria').addEventListener('input', (e) => {
            renderizarCategorias(e.target.value);
        });

        document.getElementById('btn-tentar-novamente').addEventListener('click', buscarEMostrarCategorias);

        await buscarEMostrarCategorias();
    }
});


// "Olá, Ana!" para quem está logado; sem nome, fica o título padrão.
function mostrarSaudacao(info) {
    const nome = info && info.usuario && info.usuario.nome;
    if (nome && primeiroNome(nome)) {
        document.getElementById('saudacao').textContent = `Olá, ${primeiroNome(nome)}!`;
    }
}


// Carregando, erro ou a lista.
async function buscarEMostrarCategorias() {
    const carregando = document.getElementById('categorias-carregando');
    const erro = document.getElementById('categorias-erro');

    carregando.hidden = false;
    erro.hidden = true;

    try {
        // Categoria desativada pelo admin não aparece (US-018).
        categoriasCarregadas = await carregarCategorias({ somenteAtivas: true });
        renderizarCategorias(document.getElementById('busca-categoria').value);
    } catch (falha) {
        console.error('Erro ao carregar categorias:', falha);
        categoriasCarregadas = [];
        document.getElementById('lista-categorias').replaceChildren();
        document.getElementById('categorias-vazio').hidden = true;
        erro.hidden = false;
    } finally {
        carregando.hidden = true;
    }
}


function renderizarCategorias(textoBusca) {
    const lista = document.getElementById('lista-categorias');
    const vazio = document.getElementById('categorias-vazio');
    const modelo = document.getElementById('modelo-card-categoria');
    const busca = normalizar(textoBusca);

    const encontradas = categoriasCarregadas.filter((categoria) =>
        normalizar(categoria.nome + ' ' + (categoria.descricao || '')).includes(busca)
    );

    lista.replaceChildren();
    vazio.hidden = encontradas.length > 0;

    encontradas.forEach((categoria) => {
        const card = modelo.content.cloneNode(true);

        card.querySelector('.card-categoria').href =
            `profissionais.html?categoria=${encodeURIComponent(categoria.slug)}`;

        // textContent, para texto do banco nunca virar HTML.
        const avatar = card.querySelector('.avatar-categoria');
        avatar.textContent = categoria.sigla;
        pintarSigla(avatar, categoria.cor);

        card.querySelector('.card-categoria-nome').textContent = categoria.nome;
        card.querySelector('.card-categoria-descricao').textContent = categoria.descricao || '';

        lista.appendChild(card);
    });
}


// "Ana Paula Rocha" -> "Ana"
function primeiroNome(nome) {
    return (nome || '').trim().split(' ')[0];
}

// Sem acento e minúsculo, para "eletrica" achar "Elétrica".
function normalizar(texto) {
    return (texto || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
}
