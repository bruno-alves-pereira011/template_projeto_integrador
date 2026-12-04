// Esqueci minha senha (US-011). Primeiro a pessoa pede o link por e-mail. Quando ela abre o link,
// o Supabase volta para esta página com uma sessão de recuperação, e aí a nova senha é gravada.
// Link vencido ou já usado volta com erro, e a tela pede um link novo.

(function () {
    'use strict';

    const auth = window.HelpMeAuth;

    // Lembra que esta aba está no meio de uma troca de senha, para não voltar a "pedir link" se recarregar.
    const CHAVE_RECUPERACAO = 'helpme-redefinindo-senha';

    // A mesma resposta exista ou não a conta, para não revelar quem tem cadastro (BR22).
    const TEXTO_LINK_ENVIADO = 'Se este e-mail estiver cadastrado, enviamos um link para criar uma nova senha. ' +
        'Veja também a caixa de spam. O link vale por pouco tempo e só pode ser usado uma vez.';

    const MODOS = {
        pedir: {
            titulo: 'Esqueci minha senha',
            subtitulo: 'Informe o e-mail da sua conta e enviaremos um link para criar uma nova senha.'
        },
        nova: {
            titulo: 'Crie uma nova senha',
            subtitulo: 'Escolha a nova senha da sua conta. Depois é só entrar com ela.'
        },
        invalido: {
            titulo: 'Link inválido ou expirado',
            subtitulo: 'Peça um novo link abaixo. Ele chega no mesmo e-mail.'
        }
    };

    const el = (id) => document.getElementById(id);

    const mensagem = el('redefinir-mensagem');
    const formPedir = el('form-pedir-link');
    const formNova = el('form-nova-senha');
    const campoEmail = el('email');
    const campoNova = el('nova-senha');
    const campoConfirmar = el('confirmar-senha');
    const botaoPedir = el('btn-pedir-link');
    const botaoSalvar = el('btn-salvar-senha');
    const listaRegras = el('regras-senha');

    // A nova senha não pode conter o e-mail da conta.
    let emailDaConta = '';

    function avaliar() {
        return avaliarSenha(campoNova.value, { email: emailDaConta });
    }

    function atualizarRegrasSenha() {
        pintarRegrasSenha(listaRegras, avaliar(), campoNova.value !== '');
    }

    campoNova.addEventListener('input', atualizarRegrasSenha);


    // ---------- Modos da tela ----------

    // `focar` leva o foco ao título, para o leitor de tela anunciar a mudança.
    function mostrarModo(modo, focar) {
        const textos = MODOS[modo];
        el('redefinir-titulo').textContent = textos.titulo;
        el('redefinir-subtitulo').textContent = textos.subtitulo;
        document.title = 'HelpMe - ' + textos.titulo;

        formPedir.hidden = modo === 'nova';
        formNova.hidden = modo !== 'nova';

        if (focar) el('redefinir-titulo').focus();
    }

    function mostrarLinkInvalido(texto) {
        sessionStorage.removeItem(CHAVE_RECUPERACAO);
        mostrarModo('invalido', true);
        auth.mostrarMensagem(mensagem, texto ||
            'Este link de redefinição expirou ou já foi usado. Peça um novo link para continuar.', 'erro');
    }

    // O endereço foi guardado antes de o supabase-js limpar o link.
    function lerLinkRecebido() {
        const inicial = window.HELPME_URL_INICIAL || { hash: window.location.hash, search: window.location.search };
        const hash = new URLSearchParams((inicial.hash || '').replace(/^#/, ''));
        const query = new URLSearchParams(inicial.search || '');

        return {
            erro: hash.get('error_code') || hash.get('error') || query.get('error_code') || query.get('error'),
            recuperacao: hash.get('type') === 'recovery'
        };
    }

    async function iniciar() {
        const link = lerLinkRecebido();
        const temMarca = sessionStorage.getItem(CHAVE_RECUPERACAO) === '1';

        if (!supabaseClient) {
            mostrarModo('pedir');
            auth.mostrarMensagem(mensagem, 'Não foi possível conectar ao servidor. Verifique sua internet e recarregue a página.');
            return;
        }

        if (link.erro) {
            console.error('Link de redefinição recusado pelo Supabase:', link.erro);
            limparEnderecoDoLink();
            mostrarLinkInvalido();
            return;
        }

        if (!link.recuperacao && !temMarca) {
            mostrarModo('pedir');
            return;
        }

        // Veio do link: confere se a sessão de recuperação abriu.
        const verificando = el('redefinir-verificando');
        verificando.hidden = false;
        formPedir.hidden = true;

        try {
            const { data, error } = await supabaseClient.auth.getSession();
            if (error) throw error;

            limparEnderecoDoLink();

            if (data && data.session) {
                emailDaConta = (data.session.user && data.session.user.email) || '';
                sessionStorage.setItem(CHAVE_RECUPERACAO, '1');
                mostrarModo('nova');
                campoNova.focus();
            } else {
                mostrarLinkInvalido();
            }
        } catch (erro) {
            console.error('Erro ao abrir a sessão de recuperação:', erro);
            mostrarLinkInvalido('Não foi possível validar o link. Verifique sua internet ou peça um novo link.');
        } finally {
            verificando.hidden = true;
        }
    }

    // Tira o token e o erro da barra de endereço.
    function limparEnderecoDoLink() {
        if (window.location.hash || window.location.search) {
            window.history.replaceState(null, '', window.location.pathname);
        }
    }


    // ---------- Pedir o link ----------
    formPedir.addEventListener('submit', async (evento) => {
        evento.preventDefault();
        auth.mostrarMensagem(mensagem, '');

        const email = campoEmail.value.trim();

        if (!auth.emailValido(email)) {
            auth.mostrarErroCampo(campoEmail, 'erro-email', 'Digite um e-mail válido.');
            campoEmail.focus();
            return;
        }
        auth.mostrarErroCampo(campoEmail, 'erro-email', '');

        if (!supabaseClient) {
            auth.mostrarMensagem(mensagem, 'Não foi possível conectar ao servidor. Verifique sua internet e recarregue a página.');
            return;
        }

        // O link do e-mail volta para cá. Este endereço precisa estar liberado no painel do Supabase
        // (Authentication > URL Configuration).
        const opcoes = {};
        if (/^https?:$/.test(window.location.protocol)) {
            opcoes.redirectTo = new URL('redefinir-senha.html', window.location.href).href;
        }

        auth.definirCarregando(botaoPedir, true, 'Enviando...');

        try {
            const { error } = await supabaseClient.auth.resetPasswordForEmail(email, opcoes);

            if (error) {
                console.error('Erro ao pedir o link de redefinição:', error);
                const traduzido = auth.traduzirErroAuth(error);
                const codigo = error.code || '';
                // Limite de envios e falta de internet podem aparecer, porque não revelam nada.
                const motivoConhecido = error.status === 429 || codigo.indexOf('rate_limit') !== -1 || !error.status;

                if (traduzido.campo === 'email') {
                    auth.mostrarErroCampo(campoEmail, 'erro-email', traduzido.texto);
                    campoEmail.focus();
                } else if (motivoConhecido) {
                    auth.mostrarMensagem(mensagem, traduzido.texto);
                } else {
                    // Os outros erros só acontecem quando a conta existe; mostrar entregaria isso (BR22).
                    auth.mostrarMensagem(mensagem, TEXTO_LINK_ENVIADO, 'sucesso');
                }
                return;
            }

            auth.mostrarMensagem(mensagem, TEXTO_LINK_ENVIADO, 'sucesso');
        } catch (erro) {
            console.error('Erro inesperado ao pedir o link de redefinição:', erro);
            auth.mostrarMensagem(mensagem, auth.traduzirErroAuth(erro).texto);
        } finally {
            auth.definirCarregando(botaoPedir, false);
        }
    });


    // ---------- Gravar a nova senha ----------

    // Estes erros querem dizer que o link venceu e é preciso pedir outro.
    function sessaoDeRecuperacaoPerdida(erro) {
        const codigo = (erro && erro.code) || '';
        return (erro && erro.name === 'AuthSessionMissingError') ||
            erro.status === 401 || erro.status === 403 ||
            ['session_not_found', 'session_expired', 'bad_jwt', 'user_not_found'].indexOf(codigo) !== -1;
    }

    formNova.addEventListener('submit', async (evento) => {
        evento.preventDefault();
        auth.mostrarMensagem(mensagem, '');

        // Sem trim na senha.
        const senha = campoNova.value;
        const confirmacao = campoConfirmar.value;

        atualizarRegrasSenha();
        const erroSenha = avaliar().erro;
        const erroConfirmacao = erroSenha || senha === confirmacao ? '' : 'As senhas não conferem. Digite a mesma senha nos dois campos.';
        auth.mostrarErroCampo(campoNova, 'erro-nova-senha', erroSenha);
        auth.mostrarErroCampo(campoConfirmar, 'erro-confirmar-senha', erroConfirmacao);

        if (erroSenha) { campoNova.focus(); return; }
        if (erroConfirmacao) { campoConfirmar.focus(); return; }

        auth.definirCarregando(botaoSalvar, true, 'Salvando...');

        try {
            const { error } = await supabaseClient.auth.updateUser({ password: senha });

            if (error) {
                console.error('Erro ao gravar a nova senha:', error);
                if (sessaoDeRecuperacaoPerdida(error)) {
                    mostrarLinkInvalido('Seu link de redefinição expirou. Peça um novo link para continuar.');
                    return;
                }
                const traduzido = auth.traduzirErroAuth(error);
                if (traduzido.campo === 'senha') {
                    auth.mostrarErroCampo(campoNova, 'erro-nova-senha', traduzido.texto);
                    campoNova.focus();
                } else {
                    auth.mostrarMensagem(mensagem, traduzido.texto);
                }
                return;
            }

            // Senha trocada: sai de todas as sessões e volta para o login.
            sessionStorage.removeItem(CHAVE_RECUPERACAO);
            try {
                await supabaseClient.auth.signOut();
            } catch (erroSair) {
                console.error('Senha alterada, mas o signOut falhou:', erroSair);
            }
            window.location.replace('entrar.html?senha=redefinida');
        } catch (erro) {
            console.error('Erro inesperado ao gravar a nova senha:', erro);
            auth.mostrarMensagem(mensagem, auth.traduzirErroAuth(erro).texto);
        } finally {
            auth.definirCarregando(botaoSalvar, false);
        }
    });


    // ---------- Mostrar/esconder senha (um botão por campo) ----------
    document.querySelectorAll('.btn-mostrar-senha[data-alvo]').forEach((botao) => {
        botao.addEventListener('click', () => {
            const campo = el(botao.dataset.alvo);
            const mostrar = campo.type === 'password';
            campo.type = mostrar ? 'text' : 'password';
            botao.textContent = mostrar ? 'Ocultar' : 'Mostrar';
            botao.setAttribute('aria-pressed', String(mostrar));
        });
    });


    iniciar();
})();
