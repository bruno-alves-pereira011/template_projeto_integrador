// Telefone: o mesmo número chega digitado de vários jeitos, então tudo passa por aqui para
// os botões "Ligar" e "WhatsApp" funcionarem igual em todas as telas.


// Só os dígitos com DDD, sem o 55: '+55 11 97777-0001' -> '11977770001'.
// Sem DDD ou com dígitos demais -> null.
function normalizarTelefone(numero) {
    if (typeof numero !== 'string' && typeof numero !== 'number') return null;

    let digitos = String(numero).replace(/\D/g, '');

    // Com o 55 na frente são 12 (fixo) ou 13 (celular) dígitos.
    if ((digitos.length === 12 || digitos.length === 13) && digitos.startsWith('55')) {
        digitos = digitos.slice(2);
    }

    if (digitos.length < 10 || digitos.length > 11) return null;

    return digitos;
}


// Para os formulários: o número precisa ter DDD (US-012).
function telefoneValido(numero) {
    return normalizarTelefone(numero) !== null;
}


function linkTel(numero) {
    const digitos = normalizarTelefone(numero);
    return digitos ? `tel:${digitos}` : null;
}


function linkWhatsApp(numero) {
    const digitos = normalizarTelefone(numero);
    return digitos ? `https://wa.me/55${digitos}` : null;
}


// Para os testes no Node.
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { normalizarTelefone, telefoneValido, linkTel, linkWhatsApp };
}
