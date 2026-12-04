// O menu da barra de topo, montado conforme quem está logado (DEBT-009, US-036). É uma lista só
// para todas as páginas; se o script não rodar, fica o menu que está escrito no HTML.
// Atributos usados no HTML:
//   data-menu-papel no <nav>: onde o menu é montado;
//   data-menu-conta: vira "Entrar" e "Cadastrar-se" ou o botão "Sair";
//   data-menu-abrir: o botão ☰ do celular;
//   data-sair-para: para onde o "Sair" leva (sem ele, a página recarrega como visitante);
//   data-voltar-historico: o "Voltar" usa o histórico em vez de empilhar a página de novo.
// O menu é só visual: quem libera acesso é o sessao.js e o banco.


// Menu ☰ do celular. Não depende do Supabase, então funciona mesmo com ele fora do ar.
// Sem JS o botão some e o menu já aparece aberto.
(function ligarMenuDoTopo() {
    'use strict';

    const topo = document.querySelector('.topo');
    const botao = topo ? topo.querySelector('[data-menu-abrir]') : null;
    const painel = botao ? document.getElementById(botao.getAttribute('aria-controls')) : null;
    if (!painel) return;

    topo.classList.add('topo--js');
    botao.hidden = false;

    const aberto = () => botao.getAttribute('aria-expanded') === 'true';

    function definir(abrir) {
        botao.setAttribute('aria-expanded', String(abrir));
        botao.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
        topo.classList.toggle('topo--aberto', abrir);
    }

    function focaveis() {
        return [...topo.querySelectorAll('a[href], button:not([disabled])')].filter((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
        });
    }

    botao.addEventListener('click', () => definir(!aberto()));

    document.addEventListener('keydown', (evento) => {
        if (!aberto()) return;

        if (evento.key === 'Escape') {
            definir(false);
            botao.focus();
            return;
        }

        // Com o menu aberto, o Tab fica dentro dele.
        if (evento.key !== 'Tab') return;
        const lista = focaveis();
        if (lista.length === 0) return;
        const posicao = lista.indexOf(document.activeElement);
        const proximo = evento.shiftKey
            ? lista[posicao <= 0 ? lista.length - 1 : posicao - 1]
            : lista[posicao === -1 || posicao === lista.length - 1 ? 0 : posicao + 1];
        evento.preventDefault();
        proximo.focus();
    });

    // Clique fora da barra fecha.
    document.addEventListener('click', (evento) => {
        if (aberto() && evento.target instanceof Node && !topo.contains(evento.target)) definir(false);
    });

    // Na largura de computador o menu vira a barra normal, então deixa de estar "aberto".
    const largo = window.matchMedia('(min-width: 860px)');
    largo.addEventListener('change', () => { if (largo.matches) definir(false); });
})();


// Descobre quem está vendo e monta o menu. Pode receber a sessão já lida, para não consultar o
// banco de novo. Se não der para saber o papel, o menu mostra só Início e Sair.
const montarNavegacao = (function () {
    'use strict';

    const VISITANTE = { papel: 'visitante', uid: null, usuario: null, paginaInicial: 'home-cliente.html', perfilPublico: null };

    // Scripts na ordem errada: avisa e fica o menu do HTML.
    if (typeof supabaseClient === 'undefined' || typeof lerPapel !== 'function') {
        console.error('js/telas/navegacao.js precisa de js/servicos/supabase-config.js e js/servicos/sessao.js '
            + 'carregados ANTES dele. O menu fica como está no HTML.');
        return function montarNavegacaoIndisponivel() {
            return Promise.resolve(VISITANTE);
        };
    }

    const ICONES = {
        inicio: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
        contratacoes: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
        perfil: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
        painel: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
        editar: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
        publico: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
        servicos: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
        sobre: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><path d="M12 7.5h.01"/>',
        sair: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>'
    };

    // O menu de todas as páginas. Item sem destino não aparece (ex.: perfil público de quem não
    // foi aprovado). `curto` é o nome na barra de abas do celular.
    const ITENS_MENU = [
        { texto: 'Início', curto: 'Início', icone: 'inicio', papeis: ['todos'], href: () => 'index.html' },
        { texto: 'Serviços', curto: 'Serviços', icone: 'servicos', papeis: ['todos'], href: () => 'home-cliente.html' },
        { texto: 'Sobre nós', curto: 'Sobre', icone: 'sobre', papeis: ['visitante'], href: () => 'index.html#sobre' },
        { texto: 'Minhas contratações', curto: 'Contratações', icone: 'contratacoes', papeis: ['cliente'], href: () => 'contratacoes.html' },
        { texto: 'Meu perfil', curto: 'Perfil', icone: 'perfil', papeis: ['cliente'], href: () => 'meu-perfil.html' },
        { texto: 'Meu painel', curto: 'Painel', icone: 'painel', papeis: ['profissional', 'admin'], href: (info) => info.paginaInicial },
        { texto: 'Editar meu perfil', curto: 'Editar', icone: 'editar', papeis: ['profissional'], href: () => PAGINA_COMPLETAR_PERFIL },
        { texto: 'Meu perfil público', curto: 'Público', icone: 'publico', papeis: ['profissional'], href: (info) => info.perfilPublico }
    ];

    let promessa = null;
    let uidMostrado = null; // de quem é o menu na tela (null = visitante)
    let voltando = false;

    function infoDoPapel(uid, papelLido) {
        const liberado = papelLido.papel === 'profissional' && profissionalLiberado(papelLido.situacao);
        return {
            papel: papelLido.papel,
            uid: uid,
            usuario: papelLido.usuario || null,
            paginaInicial: destinoDoPapel(papelLido, null),
            perfilPublico: liberado ? 'profissional.html?id=' + encodeURIComponent(uid) : null
        };
    }

    function papelDesconhecido(uid) {
        return { papel: 'desconhecido', uid: uid, usuario: null, paginaInicial: PAGINA_INICIAL_CLIENTE, perfilPublico: null };
    }

    async function lerQuemVe() {
        if (!supabaseClient) return VISITANTE;

        let uid;
        try {
            const { data, error } = await supabaseClient.auth.getSession();
            if (error) throw error;
            uid = data && data.session ? data.session.user.id : null;
        } catch (falha) {
            console.error('Erro ao ler a sessão para o menu:', falha);
            uid = uidDaSessaoSalva();
            return uid ? papelDesconhecido(uid) : VISITANTE;
        }

        if (!uid) return VISITANTE;

        try {
            return infoDoPapel(uid, await lerPapel(uid));
        } catch (falha) {
            // Sem o papel, o id já basta para a página reconhecer o próprio perfil.
            console.error('Erro ao ler o papel do usuário para o menu:', falha);
            return papelDesconhecido(uid);
        }
    }

    function criarIcone(nome) {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('width', '18');
        svg.setAttribute('height', '18');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '2');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        svg.setAttribute('aria-hidden', 'true');
        svg.innerHTML = ICONES[nome]; // ícone fixo deste arquivo, nunca dado do banco
        return svg;
    }

    // O link aponta para a página aberta agora? Link com âncora (#sobre) nunca conta.
    function ehPaginaAtual(href) {
        const destino = new URL(href, window.location.href);
        const atual = new URL(window.location.href);
        if (destino.hash) return false;
        const arquivo = (url) => url.pathname.replace(/\/$/, '/index.html');
        if (arquivo(destino) !== arquivo(atual)) return false;
        for (const [chave, valor] of destino.searchParams) {
            if (atual.searchParams.get(chave) !== valor) return false;
        }
        return true;
    }

    function criarItem(item, href) {
        const link = document.createElement('a');
        link.className = 'menu-item';
        link.href = href;
        if (ehPaginaAtual(href)) {
            link.classList.add('ativo');
            link.setAttribute('aria-current', 'page');
        }
        // No celular aparece o nome curto, mas o leitor de tela continua lendo o completo.
        const rotulo = document.createElement('span');
        rotulo.className = 'menu-rotulo';
        rotulo.textContent = item.texto;
        link.dataset.curto = item.curto || item.texto;
        link.append(criarIcone(item.icone), rotulo);
        return link;
    }

    function criarConta(info) {
        if (info.papel === 'visitante') {
            const conta = document.createElement('div');
            conta.className = 'topo-conta';

            const entrar = document.createElement('a');
            entrar.href = PAGINA_LOGIN;
            entrar.className = 'menu-item menu-sair';
            entrar.textContent = 'Entrar';

            const cadastrar = document.createElement('a');
            cadastrar.href = 'cadastro.html';
            cadastrar.className = 'btn btn-primario';
            cadastrar.textContent = 'Cadastrar-se';

            conta.append(entrar, cadastrar);
            return conta;
        }

        const sair = document.createElement('button');
        sair.type = 'button';
        sair.id = 'btn-sair';
        sair.className = 'menu-item menu-sair';
        sair.append(criarIcone('sair'), document.createTextNode('Sair'));
        sair.addEventListener('click', aoClicarSair);
        return sair;
    }

    // 'carregando' = já sabemos que tem alguém logado, mas o papel ainda vem do banco.
    function aplicar(info) {
        uidMostrado = info.uid;

        // No celular, cliente e profissional usam abas embaixo; os outros, o ☰.
        document.body.classList.toggle('com-abas', info.papel === 'cliente' || info.papel === 'profissional');

        const nav = document.querySelector('[data-menu-papel]');
        if (nav) {
            const itens = [];
            ITENS_MENU.forEach((item) => {
                if (!item.papeis.includes('todos') && !item.papeis.includes(info.papel)) return;
                const href = item.href(info);
                if (href) itens.push(criarItem(item, href));
            });
            nav.replaceChildren(...itens);
        }

        const contaAtual = document.querySelector('[data-menu-conta]');
        if (contaAtual) {
            const conta = criarConta(info);
            conta.setAttribute('data-menu-conta', '');
            contaAtual.replaceWith(conta);
        }
    }

    async function aoClicarSair(evento) {
        const botao = evento.currentTarget;
        if (botao.disabled) return;
        botao.disabled = true; // evita sair duas vezes com clique duplo

        await encerrarSessao(); // sem rede, apaga a sessão salva mesmo assim

        const nav = document.querySelector('[data-menu-papel]');
        const destino = nav ? voltarSeguro(nav.dataset.sairPara || '') : null;
        if (destino) {
            window.location.replace(destino);
        } else {
            window.location.reload(); // página pública: continua nela, agora como visitante
        }
    }

    // A página anterior desta aba, ou null se o navegador não souber dizer.
    // history.length não serve, porque conta também as páginas "à frente".
    function entradaAnteriorDaAba() {
        const navegacao = window.navigation;
        if (!navegacao || typeof navegacao.entries !== 'function' || !navegacao.currentEntry) return null;

        const indice = navegacao.currentEntry.index;
        if (typeof indice !== 'number' || indice < 1) return null;

        const anterior = navegacao.entries()[indice - 1];
        return anterior && anterior.url ? anterior.url : null;
    }

    function mesmoEndereco(a, b) {
        return a.origin === b.origin && a.pathname === b.pathname && a.search === b.search;
    }

    // Se a página anterior da aba é o destino do "Voltar", volta pelo histórico em vez de empilhar.
    // Ctrl+clique e botão do meio continuam abrindo em outra aba.
    function aoClicarVoltar(evento) {
        const link = evento.target instanceof Element ? evento.target.closest('a[data-voltar-historico]') : null;
        if (!link) return;
        if (evento.defaultPrevented || evento.button !== 0
            || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;

        // Clique duplo não volta duas páginas.
        if (voltando) {
            evento.preventDefault();
            return;
        }

        const anterior = entradaAnteriorDaAba();
        if (!anterior) return;

        let enderecoAnterior;
        let destino;
        try {
            enderecoAnterior = new URL(anterior);
            destino = new URL(link.href, window.location.href); // lido na hora: o link pode ter mudado
        } catch (falha) {
            return;
        }

        if (mesmoEndereco(enderecoAnterior, destino)) {
            evento.preventDefault();
            voltando = true;
            window.history.back();
        }
    }

    // Se a pessoa entrou ou saiu em outra aba, recarrega para o menu não ficar desatualizado.
    function conferirSessaoDaTela() {
        if (uidDaSessaoSalva() !== uidMostrado) window.location.reload();
    }

    document.addEventListener('click', aoClicarVoltar);

    window.addEventListener('pageshow', (evento) => {
        voltando = false;
        if (evento.persisted) conferirSessaoDaTela();
    });

    window.addEventListener('storage', (evento) => {
        if (evento.key === null || evento.key === chaveDaSessaoSalva()) conferirSessaoDaTela();
    });

    // Quem já está logado não vê o "Entrar" piscar enquanto o menu carrega.
    const uidSalvo = uidDaSessaoSalva();
    aplicar(uidSalvo ? { ...papelDesconhecido(uidSalvo), papel: 'carregando' } : VISITANTE);

    return function montarNavegacao(sessaoJaLida) {
        if (promessa) return promessa;

        const leitura = sessaoJaLida && sessaoJaLida.user
            ? Promise.resolve(infoDoPapel(sessaoJaLida.user.id, sessaoJaLida))
            : lerQuemVe();

        promessa = leitura
            .catch((falha) => {
                console.error('Erro ao montar o menu:', falha);
                return VISITANTE;
            })
            .then((info) => {
                aplicar(info);
                return info;
            });

        return promessa;
    };
})();
