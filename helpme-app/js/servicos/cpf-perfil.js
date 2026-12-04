// O bloco de CPF das telas de perfil (US-029). Quem já tem CPF vê só a versão mascarada
// (BR35); conta antiga sem CPF pode informar uma vez (FR48).
// Cuidado: não jogue o erro inteiro do banco no console. Ele traz a linha recusada, com CPF e
// telefone. Use resumoDoErro(erro).

function resumoDoErro(erro) {
    if (!erro || typeof erro !== 'object') return erro;
    return { code: erro.code, message: erro.message, status: erro.status };
}


function montarCpfDoPerfil(opcoes) {
    const { grupoLeitura, valorLeitura, grupoCampo, campo, idErro } = opcoes;
    const paragrafoErro = document.getElementById(idErro);
    let pede = false;

    function mostrarErro(texto) {
        paragrafoErro.textContent = texto || '';
        paragrafoErro.hidden = !texto;
        if (texto) campo.setAttribute('aria-invalid', 'true');
        else campo.removeAttribute('aria-invalid');
    }

    campo.addEventListener('input', () => {
        campo.value = formatarCpf(campo.value);
    });

    function esconderTudo() {
        pede = false;
        grupoLeitura.hidden = true;
        grupoCampo.hidden = true;
    }

    // Se não der para ler o CPF, o bloco some e o resto da tela segue normal.
    async function carregar() {
        try {
            const { data, error } = await supabaseClient.rpc('meu_cpf_mascarado');
            if (error) throw error;

            pede = !data;
            valorLeitura.textContent = data || '';
            grupoLeitura.hidden = pede;
            grupoCampo.hidden = !pede;
            campo.value = '';
            mostrarErro('');
        } catch (falha) {
            console.error('CPF indisponível (migration 020 aplicada?):', resumoDoErro(falha));
            esconderTudo();
        }
    }

    // '' = não grava nada; os dígitos = grava; null = CPF inválido, não salve.
    function lerParaSalvar() {
        if (!pede) return '';
        const cpf = normalizarCpf(campo.value);
        if (!cpf) {
            mostrarErro('');
            return '';
        }
        if (!cpfValido(cpf)) {
            mostrarErro('CPF inválido: confira os 11 números.');
            return null;
        }
        mostrarErro('');
        return cpf;
    }

    // Mostra no campo o erro de CPF vindo do banco (repetido, inválido...). Devolve true se tratou.
    function tratarErroDoBanco(erro) {
        const codigo = erro && erro.code;
        const texto = ((erro && erro.message) || '').toLowerCase();
        let mensagem = '';

        if (codigo === '23505' && texto.includes('cpf')) {
            mensagem = 'Este CPF já está em outra conta. Fale com o suporte se for o seu.';
        } else if (codigo === '23514' && texto.includes('cpf')) {
            mensagem = 'CPF inválido: confira os 11 números.';
        } else if (codigo === '22023' && texto.includes('cpf')) {
            mensagem = 'O CPF já foi informado e não pode ser trocado. Recarregue a página.';
        }

        if (!mensagem) return false;
        mostrarErro(mensagem);
        campo.focus();
        return true;
    }

    return { carregar, lerParaSalvar, tratarErroDoBanco, mostrarErro };
}
