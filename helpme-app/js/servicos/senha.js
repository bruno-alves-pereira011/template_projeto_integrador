// A regra de senha forte, a mesma no cadastro e na troca de senha.
// De 8 a 16 caracteres, só letras sem acento, números e os símbolos da lista (D12). Espaço,
// acento, emoji e caracteres de código ficam de fora.
// O Supabase também confere o mínimo e os tipos de caractere. O máximo, a lista e o "não use
// seu nome" só existem aqui, porque o Supabase não tem como exigir.

const SENHA_MINIMO = 8;
const SENHA_MAXIMO = 16;
// Todos contam como símbolo para o Supabase também.
const SENHA_SIMBOLOS = '!@#$%&*_-+=?.';
const SENHA_PERMITIDO = /^[A-Za-z0-9!@#$%&*_\-+=?.]*$/;
const SENHA_SIMBOLO = /[!@#$%&*_\-+=?.]/;
const SIMBOLOS_TEXTO = SENHA_SIMBOLOS.split('').join(' ');

// Passam nas regras, mas estão em toda lista de senhas vazadas.
const SENHAS_COMUNS = [
    'senha@123', 'senha#123', 'senha123!', 'mudar@123', 'mudar123!', 'admin@123', 'admin123!',
    'abc@1234', 'abcd@1234', 'qwer@1234', 'qwerty@123', 'qwerty123!', 'password1!', 'password@1',
    'p@ssw0rd', 'p@ssword1', 'brasil@123', 'helpme@123', 'teste@123', 'bemvindo@1', 'mudar@1234'
];

function semAcento(texto) {
    return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

// Partes do nome e do e-mail que não podem estar na senha. Só as de 4 letras ou mais,
// senão "da" e "de" barrariam senha à toa.
function pedacosPessoais(contexto) {
    const nome = (contexto && contexto.nome) || '';
    const email = (contexto && contexto.email) || '';
    const usuarioEmail = email.split('@')[0] || '';
    return semAcento(nome + ' ' + usuarioEmail)
        .split(/[^a-z0-9]+/)
        .filter((pedaco) => pedaco.length >= 4);
}


// Devolve se a senha vale, a lista de regras para a tela e o primeiro erro.
// contexto = { nome, email } é opcional, para barrar senha com o próprio nome.
function avaliarSenha(senha, contexto) {
    const texto = typeof senha === 'string' ? senha : '';
    const normal = semAcento(texto);

    // Estas só aparecem na lista quando falham.
    const regraQueFalhou = (id, texto) => ({ id: id, texto: texto, ok: false, erro: texto.charAt(0).toLowerCase() + texto.slice(1) });

    // Caractere proibido é o primeiro erro a aparecer.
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

    const todas = regras.concat(proibidos, extras);
    const falha = proibidos.concat(regras, extras).find((regra) => !regra.ok);

    return {
        valida: !falha,
        regras: todas,
        erro: falha ? (proibidos.includes(falha) ? 'Senha inválida: ' : 'Senha fraca: ') + falha.erro + '.' : ''
    };
}


// Marca na tela cada regra cumprida ou que falhou, enquanto a pessoa digita.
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


// Para os testes no Node.
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SENHA_MINIMO, SENHA_MAXIMO, SENHA_SIMBOLOS, avaliarSenha };
}
