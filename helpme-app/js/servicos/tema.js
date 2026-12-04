/*
  TEMA CLARO E ESCURO (tema.js) — US-036
  Carregado como o PRIMEIRO script do <head> de cada página, sem defer: aplica o tema
  antes da pintura, então a página não "pisca" no tema errado.

  - Escolha salva em localStorage['helpme-tema'] ('claro' ou 'escuro'). Sem escolha
    (ou com um valor inválido), segue o sistema e acompanha quando ele muda.
  - O tema fica em <html data-tema="...">; as cores estão em global.css.
  - Todo botão [data-tema-botao] vira o botão de troca (ícone, rótulo e aria-pressed).
  - localStorage bloqueado (modo privado, política do navegador) não quebra nada:
    o tema só não fica salvo.

  Uso em outros scripts: HelpMeTema.atual(), HelpMeTema.definir('escuro'), HelpMeTema.alternar().
*/
(function () {
    var CHAVE = 'helpme-tema';
    var raiz = document.documentElement;
    var sistemaEscuro = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

    var ICONE_LUA = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/></svg>';
    var ICONE_SOL = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/></svg>';

    function valido(tema) {
        return tema === 'claro' || tema === 'escuro';
    }

    function lerSalvo() {
        try {
            var v = window.localStorage.getItem(CHAVE);
            return valido(v) ? v : null;
        } catch (e) {
            return null;
        }
    }

    function salvar(tema) {
        try {
            window.localStorage.setItem(CHAVE, tema);
        } catch (e) { /* sem armazenamento: o tema vale só nesta página */ }
    }

    function doSistema() {
        return sistemaEscuro && sistemaEscuro.matches ? 'escuro' : 'claro';
    }

    function atual() {
        return raiz.dataset.tema === 'escuro' ? 'escuro' : 'claro';
    }

    function pintarBotoes() {
        var escuro = atual() === 'escuro';
        var botoes = document.querySelectorAll('[data-tema-botao]');
        for (var i = 0; i < botoes.length; i++) {
            botoes[i].innerHTML = escuro ? ICONE_SOL : ICONE_LUA;
            botoes[i].setAttribute('aria-label', escuro ? 'Mudar para o tema claro' : 'Mudar para o tema escuro');
            botoes[i].setAttribute('aria-pressed', escuro ? 'true' : 'false');
            botoes[i].title = escuro ? 'Tema claro' : 'Tema escuro';
            botoes[i].hidden = false; // sem JS o botão não faria nada, então nasce escondido
        }
    }

    function aplicar(tema) {
        raiz.dataset.tema = tema;
        pintarBotoes();
    }

    function definir(tema) {
        if (!valido(tema)) return;
        salvar(tema);
        aplicar(tema);
    }

    function alternar() {
        definir(atual() === 'escuro' ? 'claro' : 'escuro');
        return atual();
    }

    // 1) Na hora, ainda no <head>
    aplicar(lerSalvo() || doSistema());

    // 2) Sem escolha salva, acompanha o sistema
    if (sistemaEscuro) {
        var mudou = function () { if (!lerSalvo()) aplicar(doSistema()); };
        if (sistemaEscuro.addEventListener) sistemaEscuro.addEventListener('change', mudou);
        else if (sistemaEscuro.addListener) sistemaEscuro.addListener(mudou);
    }

    // 3) Botões, quando a página terminar de montar (um clique delegado serve até para botões criados depois)
    document.addEventListener('DOMContentLoaded', pintarBotoes);
    document.addEventListener('click', function (e) {
        var botao = e.target.closest ? e.target.closest('[data-tema-botao]') : null;
        if (botao) alternar();
    });

    window.HelpMeTema = { atual: atual, definir: definir, alternar: alternar, pintarBotoes: pintarBotoes };
})();
