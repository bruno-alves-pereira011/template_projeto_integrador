// HOME DE APRESENTAÇÃO (home.js) — US-037
// OBJETIVO: dar vida ao index.html:
// - menu por papel na barra de topo (visitante e logado veem a home; nada redireciona);
// - hero com até 3 profissionais reais da view profissionais_publicos (maior nota, depois mais avaliações,
//   depois mais recentes); sem profissional, ou sem conexão, fica a ordem de serviço de exemplo;
// - "Do que você precisa hoje?" com as categorias ativas, com carregando, erro e "Tentar de novo";
// - busca do hero entre as categorias ativas (nome e descrição, sem acento): uma só -> lista de
//   profissionais dela; várias ou nenhuma -> Serviços (home-cliente.html?busca=) já filtrada.
// Textos do banco sempre por textContent. O card não pede nem mostra contato (telefone, WhatsApp).
// DEPENDE DE: supabase-config.js, categorias.js (carregarCategorias, pintarSigla), foto-perfil.js (urlDaFoto),
// sessao.js e navegacao.js (montarNavegacao) carregados antes deste arquivo.

(function () {
    'use strict';

    const MAX_PROFISSIONAIS = 3;

    // Categorias ativas (para a busca e para o nome/cor do serviço nos cards). null = ainda não carregou ou falhou.
    let categoriasAtivas = null;

    // "Elétrica" -> "eletrica": a busca não diferencia acento nem maiúscula (igual a cliente.js).
    function normalizar(texto) {
        return (texto || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
    }

    // "Ana Paula Rocha" -> "AR"; "Ana" -> "A".
    function iniciais(nome) {
        const partes = (nome || '').trim().split(/\s+/).filter(Boolean);
        if (partes.length === 0) return '?';
        const primeira = partes[0][0];
        const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
        return (primeira + ultima).toUpperCase();
    }

    function formatarNota(media) {
        return Number(media).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    }

    // Maior nota primeiro (sem nota vai para o fim); empate: mais avaliações; depois o mais recente.
    // O banco já ordena; ordenar aqui também garante a regra mesmo se a ordem da resposta mudar.
    function compararProfissionais(a, b) {
        const notaA = a.media_notas == null ? -1 : Number(a.media_notas);
        const notaB = b.media_notas == null ? -1 : Number(b.media_notas);
        if (notaA !== notaB) return notaB - notaA;
        const totalA = Number(a.total_avaliacoes) || 0;
        const totalB = Number(b.total_avaliacoes) || 0;
        if (totalA !== totalB) return totalB - totalA;
        return String(b.created_at || '').localeCompare(String(a.created_at || ''));
    }

    // ---------- Categorias ----------
    async function lerCategorias() {
        const categorias = await carregarCategorias({ somenteAtivas: true });
        categoriasAtivas = categorias;
        return categorias;
    }

    function mostrarCategorias() {
        const carregando = document.getElementById('categorias-home-carregando');
        const erro = document.getElementById('categorias-home-erro');
        const vazio = document.getElementById('categorias-home-vazio');
        const lista = document.getElementById('lista-categorias-home');
        const modelo = document.getElementById('modelo-categoria-home');

        erro.hidden = true;
        vazio.hidden = true;
        lista.replaceChildren();
        carregando.hidden = false;

        return lerCategorias()
            .then((categorias) => {
                vazio.hidden = categorias.length > 0;
                categorias.forEach((categoria) => {
                    const item = modelo.content.cloneNode(true);
                    const link = item.querySelector('.home-categoria');
                    link.href = 'profissionais.html?categoria=' + encodeURIComponent(categoria.slug);
                    const sigla = item.querySelector('.home-categoria-sigla');
                    sigla.textContent = categoria.sigla || iniciais(categoria.nome);
                    pintarSigla(sigla, categoria.cor); // cor do banco + tinta legível (DEBT-016)
                    item.querySelector('.home-categoria-nome').textContent = categoria.nome;
                    lista.appendChild(item);
                });
                return categorias;
            })
            .catch((falha) => {
                console.error('Erro ao carregar as categorias da home:', falha);
                categoriasAtivas = null;
                erro.hidden = false;
                return null;
            })
            .finally(() => {
                carregando.hidden = true;
            });
    }

    // ---------- Profissionais do hero ----------
    async function lerProfissionais() {
        if (!supabaseClient) throw new Error('Cliente do Supabase indisponível.');

        // Só o que o card mostra: nada de telefone nem WhatsApp.
        const { data, error } = await supabaseClient
            .from('profissionais_publicos')
            .select('id, nome, cidade, bairro, categorias, media_notas, total_avaliacoes, foto_path, created_at')
            .order('media_notas', { ascending: false, nullsFirst: false })
            .order('total_avaliacoes', { ascending: false })
            .order('created_at', { ascending: false })
            .limit(MAX_PROFISSIONAIS);
        if (error) throw error;
        return (data || []).slice().sort(compararProfissionais).slice(0, MAX_PROFISSIONAIS);
    }

    function montarCardProfissional(profissional, categoriasPorSlug) {
        const card = document.getElementById('modelo-card-hero').content.cloneNode(true);
        const link = card.querySelector('.hero-card');
        link.href = 'profissional.html?id=' + encodeURIComponent(profissional.id);

        const principal = categoriasPorSlug[(profissional.categorias || [])[0]] || null;

        const avatar = card.querySelector('.hero-card-avatar');
        const foto = urlDaFoto(profissional.foto_path);
        if (foto) {
            const img = document.createElement('img');
            img.src = foto;
            img.alt = '';
            img.loading = 'lazy';
            avatar.appendChild(img);
        } else {
            avatar.textContent = iniciais(profissional.nome);
        }
        if (principal) pintarSigla(avatar, principal.cor);

        card.querySelector('.hero-card-nome').textContent = profissional.nome || 'Profissional';

        const local = [profissional.bairro, profissional.cidade].filter(Boolean).join(', ');
        const servico = [principal ? principal.nome : '', local].filter(Boolean).join(' · ');
        card.querySelector('.hero-card-servico').textContent = servico;

        const nota = card.querySelector('.hero-card-nota');
        const total = Number(profissional.total_avaliacoes) || 0;
        if (profissional.media_notas != null && total > 0) {
            const estrela = document.createElement('span');
            estrela.className = 'nota-estrela';
            estrela.setAttribute('aria-hidden', 'true');
            estrela.textContent = '★ ';
            nota.append(estrela, document.createTextNode(
                `Nota ${formatarNota(profissional.media_notas)} · ${total} ${total === 1 ? 'avaliação' : 'avaliações'}`));
        } else {
            nota.textContent = 'Novo no HelpMe';
        }

        return card;
    }

    async function mostrarProfissionais(promessaCategorias) {
        const vitrine = document.getElementById('hero-vitrine');
        const exemplo = document.getElementById('hero-exemplo');
        try {
            const [profissionais, categorias] = await Promise.all([lerProfissionais(), promessaCategorias]);
            if (profissionais.length === 0) return; // sem ninguém aprovado: fica o exemplo

            const porSlug = mapaCategoriasPorSlug(categorias || []);
            const cards = profissionais.map((p) => montarCardProfissional(p, porSlug));
            exemplo.hidden = true;
            vitrine.append(...cards);
        } catch (falha) {
            console.error('Erro ao carregar os profissionais da home:', falha);
            // Fica a ordem de serviço de exemplo.
        } finally {
            vitrine.dataset.estado = 'pronto';
        }
    }

    // ---------- Busca do hero ----------
    function destinoDaBusca(termo) {
        const busca = normalizar(termo);
        if (!busca) return 'home-cliente.html';

        const servicos = 'home-cliente.html?busca=' + encodeURIComponent(termo.trim());
        if (!categoriasAtivas) return servicos; // sem a lista, Serviços filtra sozinha

        const encontradas = categoriasAtivas.filter((c) => normalizar(c.nome + ' ' + (c.descricao || '')).includes(busca));
        return encontradas.length === 1
            ? 'profissionais.html?categoria=' + encodeURIComponent(encontradas[0].slug)
            : servicos;
    }

    function ligarBusca() {
        const form = document.getElementById('form-busca-hero');
        const campo = document.getElementById('busca-hero');
        form.addEventListener('submit', (evento) => {
            evento.preventDefault();
            window.location.href = destinoDaBusca(campo.value);
        });
    }

    // ---------- Entrada das seções ----------
    // Cada .revelar aparece com um fade curto quando entra na tela, uma vez só (home.css).
    // O script do <head> do index.html já pôs .com-revelar no <html> (para não piscar); aqui o
    // observador é ligado e o data-revelar avisa a rede de segurança de 3 s que deu certo.
    // Quem pediu menos movimento, ou navegador sem IntersectionObserver, vê tudo de uma vez.
    function ligarRevelar() {
        const raiz = document.documentElement;
        const secoes = document.querySelectorAll('.revelar');
        if (secoes.length === 0 || !('IntersectionObserver' in window)
            || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            raiz.classList.remove('com-revelar');
            return;
        }
        raiz.dataset.revelar = 'ligado';

        const observador = new IntersectionObserver((entradas) => {
            entradas.forEach((entrada) => {
                if (!entrada.isIntersecting) return;
                entrada.target.classList.add('visivel');
                observador.unobserve(entrada.target);
            });
        }, { rootMargin: '0px 0px -8% 0px' });

        document.documentElement.classList.add('com-revelar');
        secoes.forEach((secao) => observador.observe(secao));
    }

    document.addEventListener('DOMContentLoaded', () => {
        ligarRevelar();

        // A home é pública: a sessão só muda o menu (js/telas/navegacao.js), nunca redireciona.
        montarNavegacao();

        ligarBusca();
        document.getElementById('btn-categorias-home-tentar').addEventListener('click', mostrarCategorias);

        const categorias = mostrarCategorias();
        mostrarProfissionais(categorias);
    });
})();
