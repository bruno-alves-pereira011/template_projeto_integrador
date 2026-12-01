// POLÍTICA DE SENHA (senha.js) — SEC-001
// OBJETIVO: uma única regra de senha forte para o cadastro e a redefinição de senha.
// O Supabase Auth repete o mínimo e os tipos de caractere no servidor (painel: Authentication ->
// Sign In / Providers -> Email -> Password requirements). As regras de "não conter seu nome/e-mail"
// e "não ser senha comum" só existem aqui.
// COMO USAR: script clássico, antes do script da página.
// API PÚBLICA (globais): SENHA_MINIMO, SENHA_MAXIMO, avaliarSenha(senha, contexto),
//   pintarRegrasSenha(lista, avaliacao, digitou).
// Não depende do Supabase; só pintarRegrasSenha mexe no DOM.

const SENHA_MINIMO = 8;
// O Supabase guarda a senha com bcrypt, que só usa os primeiros 72 bytes: o resto seria ignorado.
const SENHA_MAXIMO = 72;

// Senhas que passariam nas regras de tipo de caractere, mas aparecem em toda lista de vazamento.
const SENHAS_COMUNS = [
    'senha@123', 'senha#123', 'senha123!', 'mudar@123', 'mudar123!', 'admin@123', 'admin123!',
    'abc@1234', 'abcd@1234', 'qwer@1234', 'qwerty@123', 'qwerty123!', 'password1!', 'password@1',
    'p@ssw0rd', 'p@ssword1', 'brasil@123', 'helpme@123', 'teste@123', 'bemvindo@1', 'mudar@1234'
];

// Bytes em UTF-8 (um "ç" ou emoji ocupa mais de 1 byte no limite do bcrypt).
function bytesUtf8(texto) {
    return typeof TextEncoder !== 'undefined'
        ? new TextEncoder().encode(texto).length
        : unescape(encodeURIComponent(texto)).length;
}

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

    // Símbolo = qualquer caractere que não é letra, número nem espaço (o Supabase aceita os do teclado).
    const regras = [
        { id: 'tamanho', texto: `Pelo menos ${SENHA_MINIMO} caracteres`, ok: texto.length >= SENHA_MINIMO,
            erro: `use pelo menos ${SENHA_MINIMO} caracteres` },
        { id: 'minuscula', texto: 'Uma letra minúscula', ok: /[a-zß-öø-ÿ]/.test(texto), erro: 'falta uma letra minúscula' },
        { id: 'maiuscula', texto: 'Uma letra maiúscula', ok: /[A-ZÀ-ÖØ-Þ]/.test(texto), erro: 'falta uma letra maiúscula' },
        { id: 'numero', texto: 'Um número', ok: /\d/.test(texto), erro: 'falta um número' },
        { id: 'simbolo', texto: 'Um símbolo (ex.: ! @ # $ % *)', ok: /[^A-Za-z0-9À-ÖØ-öø-ÿ\s]/.test(texto),
            erro: 'falta um símbolo (ex.: ! @ # $ % *)' }
    ];

    // Regras que só aparecem quando falham (não fazem sentido como item de checklist vazio).
    const extras = [];
    const falhou = (id, texto) => extras.push({ id: id, texto: texto, ok: false, erro: texto.charAt(0).toLowerCase() + texto.slice(1) });

    if (bytesUtf8(texto) > SENHA_MAXIMO) falhou('maximo', `Use no máximo ${SENHA_MAXIMO} caracteres`);
    if (texto && texto.trim() !== texto) falhou('espacos', 'Não comece nem termine com espaço');
    if (texto && SENHAS_COMUNS.includes(normal)) falhou('comum', 'Não use uma senha comum (ex.: Senha@123)');
    if (texto && pedacosPessoais(contexto).some((pedaco) => normal.includes(pedaco))) {
        falhou('pessoal', 'Não use seu nome ou seu e-mail na senha');
    }
    if (/(.)\1{3,}/.test(texto)) falhou('repeticao', 'Não repita o mesmo caractere 4 vezes seguidas');

    const todas = regras.concat(extras);
    const falha = todas.find((regra) => !regra.ok);

    return {
        valida: !falha,
        regras: todas,
        erro: falha ? 'Senha fraca: ' + falha.erro + '.' : ''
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
    module.exports = { SENHA_MINIMO, SENHA_MAXIMO, avaliarSenha };
}
