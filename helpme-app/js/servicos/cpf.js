// Valida e formata CPF com a mesma regra do banco (cpf_valido). A palavra final é do banco;
// aqui é só para a tela avisar na hora.


// '529.982.247-25' -> '52998224725'
function normalizarCpf(valor) {
    if (typeof valor !== 'string' && typeof valor !== 'number') return '';
    return String(valor).replace(/\D/g, '');
}


// 11 dígitos com os verificadores certos. Todos iguais (111.111.111-11) passa na conta,
// mas é recusado: não é CPF de verdade.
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


// Máscara enquanto digita: '5299822' -> '529.982.2'.
function formatarCpf(valor) {
    const d = normalizarCpf(valor).slice(0, 11);
    if (d.length <= 3) return d;
    if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
    if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
    return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}


// Para os testes no Node; no navegador não faz nada.
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { normalizarCpf, cpfValido, formatarCpf };
}
