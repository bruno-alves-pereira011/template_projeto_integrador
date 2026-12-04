// POLÍTICA DE SENHA (senha.js) — SEC-001
// OBJETIVO: uma única regra de senha forte para o cadastro e a redefinição de senha.
// O Supabase Auth repete o mínimo e os tipos de caractere no servidor (painel: Authentication ->
// Sign In / Providers -> Email -> Password requirements). As regras de "não conter seu nome/e-mail"
// e "não ser senha comum" só existem aqui.
// DEBT-017 / D12: 8 a 16 caracteres e LISTA FECHADA de caracteres (letras sem acento, números e os
// símbolos de SENHA_SIMBOLOS). Fica de fora tudo que não está na lista: espaço, acento, emoji,
// invisíveis, letras de outros alfabetos e os caracteres usados em código (< > ' " ` \ ; { } ( ) | / , :).
// Essas duas regras (máximo e lista) são só da tela: o Supabase Auth não tem como exigi-las.
// A senha nunca é mostrada nem montada em SQL/HTML (vai em JSON ao Auth, que guarda o hash bcrypt):
// a lista fechada é proteção a mais, não a única.
// COMO USAR: script clássico, antes do script da página.
// API PÚBLICA (globais): SENHA_MINIMO, SENHA_MAXIMO, SENHA_SIMBOLOS, avaliarSenha(senha, contexto),
//   pintarRegrasSenha(lista, avaliacao, digitou).
// Não depende do Supabase; só pintarRegrasSenha mexe no DOM.

const SENHA_MINIMO = 8;
const SENHA_MAXIMO = 16;
// Símbolos aceitos. Todos estão na lista de símbolos do Supabase Auth (contam para a regra do servidor).
const SENHA_SIMBOLOS = '!@#$%&*_-+=?.';
// Lista fechada: só ASCII visível escolhido a dedo (sem flag "u": cada unidade é conferida).
const SENHA_PERMITIDO = /^[A-Za-z0-9!@#$%&*_\-+=?.]*$/;
const SENHA_SIMBOLO = /[!@#$%&*_\-+=?.]/;
const SIMBOLOS_TEXTO = SENHA_SIMBOLOS.split('').join(' ');

// Senhas que passariam nas regras de tipo de caractere, mas aparecem em toda lista de vazamento.
const SENHAS_COMUNS = [
    'senha@123', 'senha#123', 'senha123!', 'mudar@123', 'mudar123!', 'admin@123', 'admin123!',
    'abc@1234', 'abcd@1234', 'qwer@1234', 'qwerty@123', 'qwerty123!', 'password1!', 'password@1',
    'p@ssw0rd', 'p@ssword1', 'brasil@123', 'helpme@123', 'teste@123', 'bemvindo@1', 'mudar@1234'
];

function semAcento(texto) {
    return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

// Pedaços do nome e do e-mail que não podem aparecer dentro da senha (só os com 4+ letras:
// "da", "de", "ana" dariam falso alarme demais).
function pedacosPessoais(contexto) {
    const nome = (contexto && contexto.nome) || '';
    const email = (contexto && contexto.email) || '';
    const usuarioEmail = email.split('@')[0] || '';
    return semAcento(nome + ' ' + usuarioEmail)
        .split(/[^a-z0-9]+/)
        .filter((pedaco) => pedaco.length >= 4);
}


// Avalia a senha e devolve:
//   { valida, regras: [{ id, texto, ok }], erro }
// `regras` alimenta a lista que a tela mostra enquanto a pessoa digita.
// `erro` é a primeira regra que falhou, em texto para o campo (ou '' se valida).
// contexto = { nome, email } (opcional) para recusar senha com o próprio nome/e-mail.
function avaliarSenha(senha, contexto) {
    const texto = typeof senha === 'string' ? senha : '';
    const normal = semAcento(texto);

    // Regras que só aparecem quando falham (não fazem sentido como item de checklist vazio).
    const regraQueFalhou = (id, texto) => ({ id: id, texto: texto, ok: false, erro: texto.charAt(0).toLowerCase() + texto.slice(1) });

    // Caractere fora da lista fechada (DEBT-017): é o primeiro erro mostrado, antes de qualquer outro.
    const proibidos = [];
    if (/\s/.test(texto)) proibidos.push(regraQueFalhou('espaco', 'Não use espaço'));
    if (!SENHA_PERMITIDO.test(texto.replace(/\s/g, ''))) {
        proibidos.push(regraQueFalhou('caractere', `Use só letras sem acento, números e os símbolos (${SIMBOLOS_TEXTO})`));
    }

    const tamanho = texto.length;
    const regras = [
        { id: 'tamanho', texto: `De ${SENHA_MINIMO} a ${SENHA_MAXIMO} caracteres`,
            ok: tamanho >= SENHA_MINIMO && tamanho <= SENHA_MAXIMO,
            erro: tamanho > SENHA_MAXIMO ? `use no máximo ${SENHA_MAXIMO} caracteres` : `use pelo menos ${SENHA_MINIMO} caracteres` },
        { id: 'minuscula', texto: 'Uma letra minúscula', ok: /[a-z]/.test(texto), erro: 'falta uma letra minúscula' },
        { id: 'maiuscula', texto: 'Uma letra maiúscula', ok: /[A-Z]/.test(texto), erro: 'falta uma letra maiúscula' },
        { id: 'numero', texto: 'Um número', ok: /[0-9]/.test(texto), erro: 'falta um número' },
        { id: 'simbolo', texto: `Um símbolo: ${SIMBOLOS_TEXTO}`, ok: SENHA_SIMBOLO.test(texto),
            erro: `falta um símbolo (${SIMBOLOS_TEXTO})` }
    ];

    const extras = [];
    if (texto && SENHAS_COMUNS.includes(normal)) extras.push(regraQueFalhou('comum', 'Não use uma senha comum (ex.: Senha@123)'));
    if (texto && pedacosPessoais(contexto).some((pedaco) => normal.includes(pedaco))) {
        extras.push(regraQueFalhou('pessoal', 'Não use seu nome ou seu e-mail na senha'));
    }
    if (/(.)\1{3,}/.test(texto)) extras.push(regraQueFalhou('repeticao', 'Não repita o mesmo caractere 4 vezes seguidas'));

    // Na lista da tela: as 5 básicas e depois as extras. No erro: caractere proibido antes de tudo.
    const todas = regras.concat(proibidos, extras);
    const falha = proibidos.concat(regras, extras).find((regra) => !regra.ok);

    return {
        valida: !falha,
        regras: todas,
        erro: falha ? (proibidos.includes(falha) ? 'Senha inválida: ' : 'Senha fraca: ') + falha.erro + '.' : ''
    };
}


// Pinta a lista de regras da tela (<ul> com <li data-regra="...">): .ok quando cumprida, .falhou quando
// já há texto e a regra falha. Regras extras (senha comum, nome na senha...) entram só enquanto falham.
// Usada pelo cadastro e pela redefinição de senha. Sempre por textContent.
function pintarRegrasSenha(lista, avaliacao, digitou) {
    lista.querySelectorAll('li[data-extra]').forEach((item) => item.remove());
    avaliacao.regras.forEach((regra) => {
        let item = lista.querySelector(`li[data-regra="${regra.id}"]`);
        if (!item) {
            item = document.createElement('li');
            item.dataset.regra = regra.id;
            item.dataset.extra = '1';
            item.textContent = regra.texto;
            lista.appendChild(item);
        }
        item.classList.toggle('ok', regra.ok);
        item.classList.toggle('falhou', !regra.ok && digitou);
    });
}


// Permite testar no Node (no navegador `module` não existe e isto é ignorado)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SENHA_MINIMO, SENHA_MAXIMO, SENHA_SIMBOLOS, avaliarSenha };
}
