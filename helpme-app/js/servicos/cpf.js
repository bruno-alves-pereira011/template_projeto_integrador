// CPF (cpf.js) — SEC-001
// OBJETIVO: validar e formatar CPF com a MESMA regra do banco (public.cpf_valido, migration 020).
// O banco é quem decide (trigger handle_new_user); esta validação só responde rápido na tela.
// COMO USAR: script clássico, antes do script da página.
// API PÚBLICA (globais): normalizarCpf(str), cpfValido(str), formatarCpf(str).
// Não depende do Supabase nem do DOM.


// Só os dígitos: '529.982.247-25' -> '52998224725'. Qualquer outra coisa -> ''.
function normalizarCpf(valor) {
    if (typeof valor !== 'string' && typeof valor !== 'number') return '';
    return String(valor).replace(/\D/g, '');
}


// 11 dígitos, não todos iguais, e os dois dígitos verificadores corretos.
//   cpfValido('529.982.247-25') -> true
//   cpfValido('529.982.247-24') -> false (dígito errado)
//   cpfValido('111.111.111-11') -> false (passa na conta, mas não existe)
function cpfValido(valor) {
    const cpf = normalizarCpf(valor);
    if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) return false;

    const d = cpf.split('').map(Number);
    const digito = (quantos) => {
        let soma = 0;
        for (let i = 0; i < quantos; i++) soma += d[i] * (quantos + 1 - i);
        const resto = soma % 11;
        return resto < 2 ? 0 : 11 - resto;
    };

    return digito(9) === d[9] && digito(10) === d[10];
}


// Máscara enquanto digita: '5299822' -> '529.982.2'; corta no 11º dígito.
function formatarCpf(valor) {
    const d = normalizarCpf(valor).slice(0, 11);
    if (d.length <= 3) return d;
    if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
    if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
    return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}


// Permite testar no Node (no navegador `module` não existe e isto é ignorado)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { normalizarCpf, cpfValido, formatarCpf };
}
