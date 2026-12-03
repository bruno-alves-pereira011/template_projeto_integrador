// CPF NO PERFIL (cpf-perfil.js) — US-029
// OBJETIVO: o mesmo bloco de CPF em "Meu perfil" (cliente) e "Completar perfil" (profissional):
//   - conta com CPF: mostra só a versão mascarada ("***.456.789-**"), sem campo (BR35);
//   - conta antiga sem CPF: mostra o campo para informar UMA vez (FR48); depois vira só leitura.
// O banco é quem decide (migration 020): cpf_valido, índice único e trigger proteger_usuario.
// DEPENDE DE: supabase-config.js (supabaseClient) e cpf.js (normalizarCpf, cpfValido, formatarCpf).
// API PÚBLICA (globais): resumoDoErro(erro), montarCpfDoPerfil(opcoes).
//
// PRIVACIDADE: nunca registre no console o objeto de erro do banco inteiro. O campo `details` do
// PostgREST traz a linha recusada ("Key (cpf)=(...)", "Failing row contains (..., cpf, telefone)"),
// ou seja, CPF e telefone. Registre resumoDoErro(erro).

// Só o que identifica o erro, sem os dados da linha.
function resumoDoErro(erro) {
    if (!erro || typeof erro !== 'object') return erro;
    return { code: erro.code, message: erro.message, status: erro.status };
}


// opcoes = { grupoLeitura, valorLeitura, grupoCampo, campo, idErro }
// Devolve { carregar(), lerParaSalvar(), tratarErroDoBanco(erro), mostrarErro(texto) }.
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

    // Máscara enquanto digita.
    campo.addEventListener('input', () => {
        campo.value = formatarCpf(campo.value);
    });

    function esconderTudo() {
        pede = false;
        grupoLeitura.hidden = true;
        grupoCampo.hidden = true;
    }

    // Lê o CPF mascarado do dono. Se o banco ainda não tem a migration 020 (ou falhou), o bloco some
    // e o resto da tela continua funcionando. Nunca lança.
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

    // O que gravar junto com o perfil:
    //   ''     nada (a conta já tem CPF, ou a conta antiga deixou o campo vazio: aqui ele é opcional);
    //   string o CPF só com dígitos;
    //   null   CPF digitado e inválido (o erro já está no campo; quem chama não deve salvar).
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

    // Erro do banco ao gravar o CPF -> texto no campo. Devolve true se era erro de CPF (já tratado).
    // Os códigos vêm da migration 020: índice único (23505), check (23514), trigger (22023).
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
