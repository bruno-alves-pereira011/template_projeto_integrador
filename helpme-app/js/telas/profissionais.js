// Profissionais aprovados de uma categoria (US-002), com filtro por cidade e bairro.
// Página pública. Lê só a view pública, nunca a tabela de profissionais.

(function () {
    'use strict';

    const slugCategoria = (new URLSearchParams(window.location.search).get('categoria') || '').trim();

    // Guardados para o filtro não ir ao banco de novo.
    let profissionaisCarregados = [];

    // Para uma resposta atrasada não apagar a mais nova.
    let consultaAtual = 0;

    const el = (id) => document.getElementById(id);

    document.addEventListener('DOMContentLoaded', () => {
        montarNavegacao();

        el('filtro-cidade').addEventListener('input', renderizarProfissionais);
        el('filtro-bairro').addEventListener('input', renderizarProfissionais);

        // Enter no filtro não recarrega a página.
        el('filtros-profissionais').addEventListener('submit', (e) => e.preventDefault());

        el('btn-limpar-filtros').addEventListener('click', () => {
            el('filtro-cidade').value = '';
            el('filtro-bairro').value = '';
            renderizarProfissionais();
            el('filtro-cidade').focus();
        });

        el('btn-tentar-novamente').addEventListener('click', carregarPagina);

        carregarPagina();
    });


    async function carregarPagina() {
        const minhaConsulta = ++consultaAtual;

        mostrarEstado('carregando');

        if (!slugCategoria) {
            mostrarCategoriaNaoEncontrada();
            return;
        }

        try {
            const [categorias, profissionais] = await Promise.all([
                carregarCategorias(),
                buscarProfissionaisDaCategoria(slugCategoria)
            ]);

            if (minhaConsulta !== consultaAtual) return;

            const categoria = mapaCategoriasPorSlug(categorias)[slugCategoria];

            if (!categoria) {
                mostrarCategoriaNaoEncontrada();
                return;
            }

            mostrarCabecalhoCategoria(categoria);
            profissionaisCarregados = profissionais;
            el('filtros-profissionais').hidden = profissionais.length === 0;
            mostrarEstado('lista');
            renderizarProfissionais();
        } catch (falha) {
            if (minhaConsulta !== consultaAtual) return;

            console.error('Erro ao carregar profissionais:', falha);
            profissionaisCarregados = [];
            mostrarEstado('erro');
        }
    }


    // A coluna 'categorias' da view é uma lista de slugs.
    async function buscarProfissionaisDaCategoria(slug) {
        if (!supabaseClient) {
            throw new Error('Cliente do Supabase indisponível.');
        }

        const { data, error } = await supabaseClient
            .from('profissionais_publicos')
            .select('id, nome, cidade, bairro, media_notas, total_avaliacoes')
            .contains('categorias', [slug])
            .order('nome', { ascending: true });

        if (error) throw error;

        return data || [];
    }


    function mostrarEstado(estado) {
        el('profissionais-carregando').hidden = estado !== 'carregando';
        el('profissionais-erro').hidden = estado !== 'erro';
        el('categoria-nao-encontrada').hidden = estado !== 'nao-encontrada';
        el('lista-profissionais').hidden = estado !== 'lista';

        el('profissionais-vazio').hidden = true;
        el('profissionais-sem-resultado').hidden = true;

        if (estado !== 'lista') {
            el('lista-profissionais').replaceChildren();
            el('filtros-profissionais').hidden = true;
        }
    }


    function mostrarCategoriaNaoEncontrada() {
        el('titulo-categoria').textContent = 'Categoria não encontrada';
        el('subtitulo-categoria').textContent = 'Escolha um serviço na página inicial.';
        document.title = 'HelpMe - Categoria não encontrada';
        mostrarEstado('nao-encontrada');
    }


    function mostrarCabecalhoCategoria(categoria) {
        el('titulo-categoria').textContent = categoria.nome;
        el('subtitulo-categoria').textContent = categoria.descricao
            ? categoria.descricao
            : 'Profissionais aprovados que atendem nesta categoria.';
        document.title = `HelpMe - ${categoria.nome}`;
    }


    function renderizarProfissionais() {
        const lista = el('lista-profissionais');
        const modelo = el('modelo-card-profissional');
        const cidade = normalizarTexto(el('filtro-cidade').value);
        const bairro = normalizarTexto(el('filtro-bairro').value);

        const encontrados = profissionaisCarregados.filter((prof) =>
            normalizarTexto(prof.cidade).includes(cidade) &&
            normalizarTexto(prof.bairro).includes(bairro)
        );

        lista.replaceChildren();

        // Uma coisa é a categoria não ter ninguém; outra é o filtro não achar.
        el('profissionais-vazio').hidden = profissionaisCarregados.length > 0;
        el('profissionais-sem-resultado').hidden =
            profissionaisCarregados.length === 0 || encontrados.length > 0;

        encontrados.forEach((prof) => {
            const card = modelo.content.cloneNode(true);

            // O slug vai junto para o "Voltar" do perfil voltar para esta lista.
            card.querySelector('.card-profissional').href =
                `profissional.html?id=${encodeURIComponent(prof.id)}&categoria=${encodeURIComponent(slugCategoria)}`;

            // textContent, para texto do banco nunca virar HTML.
            card.querySelector('.avatar-profissional').textContent = iniciais(prof.nome);
            card.querySelector('.card-profissional-nome').textContent = prof.nome || 'Profissional';
            card.querySelector('.card-profissional-local').textContent = textoLocal(prof);
            preencherNota(card.querySelector('.card-profissional-nota'), prof);

            lista.appendChild(card);
        });
    }


    // "Centro, São Paulo" (ou o que estiver preenchido)
    function textoLocal(prof) {
        const partes = [prof.bairro, prof.cidade].filter((parte) => parte && parte.trim());
        return partes.length ? partes.join(', ') : 'Local não informado';
    }


    // "4,5 de 5 · 2 avaliações" ou "Sem avaliações"
    function preencherNota(elemento, prof) {
        const media = prof.media_notas === null || prof.media_notas === undefined
            ? null
            : Number(prof.media_notas);

        if (media === null || Number.isNaN(media)) {
            elemento.textContent = 'Sem avaliações';
            elemento.classList.add('sem-avaliacoes');
            return;
        }

        const total = Number(prof.total_avaliacoes) || 0;
        const estrela = document.createElement('span');
        estrela.className = 'nota-estrela';
        estrela.setAttribute('aria-hidden', 'true');
        estrela.textContent = '★';

        const texto = document.createElement('span');
        texto.textContent = `Nota ${media.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} de 5 · ` +
            `${total} ${total === 1 ? 'avaliação' : 'avaliações'}`;

        elemento.replaceChildren(estrela, ' ', texto);
    }


    // "João Encanador" -> "JE"
    function iniciais(nome) {
        const partes = (nome || '').trim().split(/\s+/).filter(Boolean);
        if (!partes.length) return '?';
        const primeira = partes[0][0];
        const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
        return (primeira + ultima).toUpperCase();
    }


    // Sem acento e minúsculo: "sao paulo" acha "São Paulo".
    function normalizarTexto(texto) {
        return (texto || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
    }
})();
