// Perfil público de um profissional aprovado (US-003), com "Ligar", "WhatsApp" e "Contratar".
// Funciona com ou sem login, e lê só a view pública, nunca a tabela de profissionais.
// Só cliente e visitante veem o "Contratar" (BR10). O profissional, no próprio perfil, vê
// "Editar meu perfil", e o "Voltar" leva ao painel dele.
// As avaliações (US-026) carregam depois do perfil. Nota e estrelas são públicas; o comentário
// e quem avaliou, só para quem está logado (D11).

(function () {
    'use strict';

    const parametros = new URLSearchParams(window.location.search);
    const idProfissional = (parametros.get('id') || '').trim();
    const slugOrigem = (parametros.get('categoria') || '').trim();

    // id que não é UUID nem chega a ir para o banco.
    const FORMATO_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    const FORMATO_SLUG = /^[a-z0-9_-]{1,64}$/i;

    // Para uma resposta atrasada não apagar a mais nova.
    let consultaAtual = 0;
    let consultaAvaliacoes = 0;       // o mesmo, para as avaliações
    let profissionalAtual = null;
    const LIMITE_AVALIACOES = 20;     // o mesmo limite do banco

    // Quem está vendo; decide o "Contratar", o aviso e o "Voltar".
    let quemVePromessa = Promise.resolve(null);

    const el = (id) => document.getElementById(id);

    document.addEventListener('DOMContentLoaded', () => {
        aplicarVoltar(null, false);

        el('btn-tentar-novamente').addEventListener('click', carregarPerfil);
        el('btn-recarregar-avaliacoes').addEventListener('click', () => {
            if (profissionalAtual) carregarAvaliacoes(profissionalAtual);
        });

        quemVePromessa = montarNavegacao();

        carregarPerfil();
    });


    // Para onde o "Voltar" leva: a lista de onde veio, o painel (se é o próprio perfil) ou a home.
    function aplicarVoltar(quemVe, perfilProprio) {
        let destino = PAGINA_INICIAL_CLIENTE;
        let texto = 'Voltar para as categorias';

        if (FORMATO_SLUG.test(slugOrigem)) {
            destino = `profissionais.html?categoria=${encodeURIComponent(slugOrigem)}`;
            texto = 'Voltar para a lista';
        } else if (perfilProprio && quemVe && quemVe.paginaInicial) {
            destino = quemVe.paginaInicial;
            texto = 'Voltar para o meu painel';
        }

        el('link-voltar').href = destino;
        el('texto-voltar').textContent = texto;
        el('link-voltar-nao-encontrado').href = destino;
        el('link-voltar-nao-encontrado').textContent = texto;
    }


    async function carregarPerfil() {
        const minhaConsulta = ++consultaAtual;

        mostrarEstado('carregando');

        if (!FORMATO_UUID.test(idProfissional)) {
            mostrarEstado('nao-encontrado');
            return;
        }

        try {
            // Perfil e categorias vão juntos. Se só as categorias falharem, o perfil aparece sem as cores.
            const [profissional, categorias] = await Promise.all([
                buscarProfissional(idProfissional),
                carregarCategorias().catch((falha) => {
                    console.error('Erro ao carregar categorias (os chips ficam sem cor):', falha);
                    return [];
                })
            ]);

            if (minhaConsulta !== consultaAtual) return;

            // A view não devolve quem não existe ou não foi aprovado.
            if (!profissional) {
                mostrarEstado('nao-encontrado');
                return;
            }

            preencherPerfil(profissional, mapaCategoriasPorSlug(categorias));
            mostrarEstado('perfil');
            profissionalAtual = profissional;
            carregarAvaliacoes(profissional);   // sem await, para não segurar o resto da tela
            await prepararAcoesDoPerfil(profissional, minhaConsulta);
        } catch (falha) {
            if (minhaConsulta !== consultaAtual) return;

            console.error('Erro ao carregar o perfil:', falha);
            mostrarEstado('erro');
        }
    }


    async function buscarProfissional(id) {
        if (!supabaseClient) {
            throw new Error('Cliente do Supabase indisponível.');
        }

        const { data, error } = await supabaseClient
            .from('profissionais_publicos')
            .select('id, nome, whatsapp, telefone, cidade, bairro, descricao, categorias, media_notas, total_avaliacoes')
            .eq('id', id)
            .maybeSingle();

        if (error) throw error;

        return data;
    }


    // ---------- Avaliações (US-026) ----------

    function mostrarAvaliacoes(estado) {
        el('avaliacoes-carregando').hidden = estado !== 'carregando';
        el('avaliacoes-vazio').hidden = estado !== 'vazio';
        el('avaliacoes-erro').hidden = estado !== 'erro';
        el('lista-avaliacoes').hidden = estado !== 'lista';
        if (estado !== 'lista') {
            el('avaliacoes-limite').hidden = true;
            el('avaliacoes-entrar').hidden = true;
        }
    }

    // Para quem está logado o banco sempre manda o autor. Sem autor, é visitante (D11).
    function listaDeVisitante(avaliacoes) {
        return avaliacoes.every((av) => av.autor === null || av.autor === undefined);
    }

    // Depois do login, volta para este perfil.
    function linkEntrarComVolta() {
        const voltar = voltarSeguro('profissional.html' + window.location.search);
        return voltar ? `${PAGINA_LOGIN}?voltar=${encodeURIComponent(voltar)}` : PAGINA_LOGIN;
    }

    // Se falhar, só esta seção avisa; o resto do perfil já está na tela.
    async function carregarAvaliacoes(prof) {
        const minhaConsulta = ++consultaAvaliacoes;
        mostrarAvaliacoes('carregando');

        try {
            const { data, error } = await supabaseClient.rpc('avaliacoes_do_profissional', { p_profissional_id: prof.id });
            if (error) throw error;
            if (minhaConsulta !== consultaAvaliacoes) return;

            const avaliacoes = Array.isArray(data) ? data : [];
            if (!avaliacoes.length) {
                mostrarAvaliacoes('vazio');
                return;
            }

            el('lista-avaliacoes').replaceChildren(...avaliacoes.map(montarAvaliacao));
            mostrarAvaliacoes('lista');

            const visitante = listaDeVisitante(avaliacoes);
            if (visitante) el('link-entrar-avaliacoes').href = linkEntrarComVolta();
            el('avaliacoes-entrar').hidden = !visitante;

            // A média conta todas; a lista mostra só as 20 mais recentes.
            const total = Number(prof.total_avaliacoes) || 0;
            const limite = el('avaliacoes-limite');
            limite.textContent = `Mostrando as ${LIMITE_AVALIACOES} avaliações mais recentes de ${total}.`;
            limite.hidden = !(avaliacoes.length >= LIMITE_AVALIACOES && total > avaliacoes.length);
        } catch (falha) {
            if (minhaConsulta !== consultaAvaliacoes) return;
            console.error('Erro ao carregar as avaliações (o resto do perfil continua):', falha);
            mostrarAvaliacoes('erro');
        }
    }

    function montarAvaliacao(av) {
        const item = el('modelo-avaliacao').content.cloneNode(true);
        const nota = Math.min(5, Math.max(1, Math.round(Number(av.nota)) || 1));

        const estrelas = item.querySelector('.item-avaliacao-estrelas');
        estrelas.textContent = '★'.repeat(nota) + '☆'.repeat(5 - nota);
        estrelas.setAttribute('aria-label', `Nota ${nota} de 5`);

        // O visitante não vê quem avaliou nem o comentário (D11).
        const autor = item.querySelector('.item-avaliacao-autor');
        if (av.autor === null || av.autor === undefined) autor.remove();
        else autor.textContent = av.autor.trim() || 'Cliente';

        const data = item.querySelector('.item-avaliacao-data');
        const quando = new Date(av.criada_em);
        if (Number.isNaN(quando.getTime())) {
            data.remove();
        } else {
            data.dateTime = quando.toISOString();
            data.textContent = quando.toLocaleDateString('pt-BR');
        }

        const comentario = item.querySelector('.item-avaliacao-comentario');
        const texto = (av.comentario || '').trim();
        if (texto) comentario.textContent = texto;
        else comentario.remove();

        return item;
    }


    // O visitante também vê o "Contratar": ao clicar, faz login e volta. Se o papel não pôde ser lido,
    // o botão aparece também, porque a próxima tela e o banco conferem de novo.
    async function prepararAcoesDoPerfil(prof, minhaConsulta) {
        const container = el('acoes-contratacao');
        container.replaceChildren();
        el('aviso-perfil-proprio').hidden = true;

        const quemVe = await quemVePromessa;
        if (minhaConsulta !== consultaAtual) return; // já chegou uma resposta mais nova

        const perfilProprio = Boolean(quemVe && quemVe.uid && quemVe.uid === prof.id);
        el('aviso-perfil-proprio').hidden = !perfilProprio;
        aplicarVoltar(quemVe, perfilProprio);

        // Só cliente contrata (BR10), e ninguém contrata a si mesmo.
        const naoContrata = quemVe && (quemVe.papel === 'profissional' || quemVe.papel === 'admin');
        if (perfilProprio || naoContrata) return;

        const nome = (prof.nome || '').trim() || 'Profissional';
        const link = document.createElement('a');
        link.className = 'btn btn-destaque btn-bloco'; // cor de destaque: é a ação principal (US-033)
        link.href = `solicitar-pedido.html?profissional=${encodeURIComponent(prof.id)}`;
        link.textContent = 'Contratar';
        link.setAttribute('aria-label', `Contratar ${nome}`);
        container.appendChild(link);
    }


    function mostrarEstado(estado) {
        el('perfil-carregando').hidden = estado !== 'carregando';
        el('perfil-profissional').hidden = estado !== 'perfil';
        el('perfil-erro').hidden = estado !== 'erro';
        el('perfil-nao-encontrado').hidden = estado !== 'nao-encontrado';

        if (estado === 'nao-encontrado') {
            document.title = 'HelpMe - Profissional não encontrado';
        }
    }


    // Só textContent e atributos: dado do banco nunca vira HTML.
    function preencherPerfil(prof, categoriasPorSlug) {
        const nome = (prof.nome || '').trim() || 'Profissional';

        document.title = `HelpMe - ${nome}`;
        el('perfil-nome').textContent = nome;
        el('perfil-iniciais').textContent = iniciais(nome);
        el('perfil-local').textContent = textoLocal(prof);
        el('perfil-nota').textContent = textoNota(prof);
        el('perfil-descricao').textContent = (prof.descricao || '').trim() || 'Este profissional ainda não escreveu uma descrição.';

        // O avatar pega a cor da categoria de onde a pessoa veio.
        const slugs = Array.isArray(prof.categorias) ? prof.categorias : [];
        const categoriaPrincipal = categoriasPorSlug[slugOrigem] && slugs.includes(slugOrigem)
            ? categoriasPorSlug[slugOrigem]
            : categoriasPorSlug[slugs[0]];
        if (categoriaPrincipal && categoriaPrincipal.cor) {
            pintarSigla(el('perfil-iniciais'), categoriaPrincipal.cor);
        }

        preencherCategorias(slugs, categoriasPorSlug);
        preencherContato(prof, nome);
    }


    function preencherCategorias(slugs, categoriasPorSlug) {
        const lista = el('perfil-categorias');
        const modelo = el('modelo-chip-categoria');

        lista.replaceChildren();

        slugs.forEach((slug) => {
            const categoria = categoriasPorSlug[slug];
            const chip = modelo.content.cloneNode(true);
            const sigla = chip.querySelector('.chip-categoria-sigla');

            sigla.textContent = categoria && categoria.sigla ? categoria.sigla : slug.slice(0, 2).toUpperCase();
            if (categoria && categoria.cor) {
                pintarSigla(sigla, categoria.cor);
            }
            chip.querySelector('.chip-categoria-nome').textContent = categoria ? categoria.nome : slug;

            lista.appendChild(chip);
        });

        el('perfil-categorias').closest('.perfil-secao').hidden = slugs.length === 0;
    }


    // Cada botão só aparece se o número for válido.
    function preencherContato(prof, nome) {
        const btnLigar = el('btn-ligar');
        const btnWhatsApp = el('btn-whatsapp');

        const hrefTel = linkTel(prof.telefone);
        const hrefWhatsApp = linkWhatsApp(prof.whatsapp);

        if (hrefTel) {
            btnLigar.href = hrefTel;
            btnLigar.setAttribute('aria-label', `Ligar para ${nome}`);
        } else {
            btnLigar.removeAttribute('href');
        }
        btnLigar.hidden = !hrefTel;

        if (hrefWhatsApp) {
            btnWhatsApp.href = hrefWhatsApp;
            btnWhatsApp.setAttribute('aria-label', `Conversar com ${nome} no WhatsApp (abre em nova aba)`);
        } else {
            btnWhatsApp.removeAttribute('href');
        }
        btnWhatsApp.hidden = !hrefWhatsApp;

        el('contato-indisponivel').hidden = Boolean(hrefTel || hrefWhatsApp);
    }


    // "Centro, São Paulo" (ou o que estiver preenchido)
    function textoLocal(prof) {
        const partes = [prof.bairro, prof.cidade].filter((parte) => parte && parte.trim());
        return partes.length ? partes.join(', ') : 'Local não informado';
    }


    // "Nota 4,5 de 5 · 2 avaliações" ou "Sem avaliações"
    function textoNota(prof) {
        const media = prof.media_notas === null || prof.media_notas === undefined
            ? NaN
            : Number(prof.media_notas);
        const total = Number(prof.total_avaliacoes) || 0;

        if (Number.isNaN(media)) return 'Sem avaliações';

        const mediaFormatada = media.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
        return `Nota ${mediaFormatada} de 5 · ${total} ${total === 1 ? 'avaliação' : 'avaliações'}`;
    }


    // "João Encanador" -> "JE"
    function iniciais(nome) {
        const partes = (nome || '').trim().split(/\s+/).filter(Boolean);
        if (!partes.length) return '?';
        const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
        return (partes[0][0] + ultima).toUpperCase();
    }
})();
