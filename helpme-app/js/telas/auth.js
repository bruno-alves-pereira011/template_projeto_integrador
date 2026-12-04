// Login e cadastro (US-004). Cada parte só roda se o formulário dela estiver na página.
// Para onde a pessoa vai depois de entrar quem decide é o sessao.js, não aqui.
// O cadastro não grava em tabela nenhuma: quem cria o usuário é o trigger do banco.

(function () {
    'use strict';

    // ---------- Utilitários de tela ----------

    // Sempre textContent: texto de erro nunca vira HTML.
    function mostrarMensagem(elemento, texto, tipo) {
        if (!elemento) return;
        elemento.textContent = texto || '';
        elemento.className = 'mensagem mensagem-' + (tipo || 'erro');
        elemento.hidden = !texto;
    }

    // Erro embaixo do campo, ligado a ele para o leitor de tela.
    function mostrarErroCampo(campo, idErro, texto) {
        const erro = document.getElementById(idErro);
        if (erro) {
            erro.textContent = texto || '';
            erro.hidden = !texto;
        }
        if (campo) {
            if (texto) campo.setAttribute('aria-invalid', 'true');
            else campo.removeAttribute('aria-invalid');
        }
    }

    // Desabilita o botão enquanto carrega, para não enviar duas vezes.
    function definirCarregando(botao, carregando, textoCarregando) {
        if (!botao) return;
        if (!botao.dataset.textoOriginal) botao.dataset.textoOriginal = botao.textContent.trim();
        botao.disabled = carregando;
        botao.textContent = carregando ? textoCarregando : botao.dataset.textoOriginal;
    }

    // Traduz os erros do Supabase Auth e diz em qual campo mostrar.
    function traduzirErroAuth(erro) {
        const codigo = (erro && erro.code) || '';
        const texto = ((erro && erro.message) || '').toLowerCase();
        const status = erro && erro.status;

        if (codigo === 'invalid_credentials' || texto.includes('invalid login credentials')) {
            return { campo: null, texto: 'E-mail ou senha incorretos. Confira os dados e tente de novo.' };
        }
        if (codigo === 'email_not_confirmed' || texto.includes('email not confirmed')) {
            return { campo: null, texto: 'Seu e-mail ainda não foi confirmado. Abra o link que enviamos (veja também o spam) e depois entre.' };
        }
        if (codigo === 'user_already_exists' || codigo === 'email_exists' || texto.includes('already registered')) {
            return { campo: 'email', texto: 'Este e-mail já está cadastrado. Entre com ele ou use outro e-mail.' };
        }
        // Na troca de senha, a nova não pode ser igual à atual (US-011).
        if (codigo === 'same_password' || texto.includes('should be different from the old password')) {
            return { campo: 'senha', texto: 'A nova senha precisa ser diferente da anterior.' };
        }
        if (codigo === 'weak_password' || texto.includes('password should') || texto.includes('weak password')) {
            return { campo: 'senha', texto: 'Senha fraca: use de 8 a 16 caracteres, com letra maiúscula, minúscula, número e símbolo.' };
        }
        // O banco recusou o CPF (inválido ou já usado). O Supabase esconde qual dos dois,
        // então os dois casos chegam com o mesmo texto.
        if (texto.includes('database error saving new user')) {
            return { campo: 'cpf', texto: 'Não foi possível criar a conta com este CPF. Confira os números; se você já tem conta, entre com ela ou recupere a senha.' };
        }
        if (codigo === 'email_address_invalid' || texto.includes('invalid email') || texto.includes('unable to validate email')) {
            return { campo: 'email', texto: 'Digite um e-mail válido.' };
        }
        if (status === 429 || codigo.indexOf('rate_limit') !== -1) {
            return { campo: null, texto: 'Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente de novo.' };
        }
        if ((erro && erro.name === 'AuthRetryableFetchError') || status === 0 || texto.includes('failed to fetch')) {
            return { campo: null, texto: 'Sem conexão com o servidor. Verifique sua internet e tente de novo.' };
        }
        return { campo: null, texto: 'Não foi possível concluir agora. Tente novamente em instantes.' };
    }

    // Só o formato básico; quem valida de verdade é o Supabase.
    function emailValido(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }


    // Leva o ?voltar= junto entre login e cadastro, para a pessoa não perder onde estava.
    function propagarVoltar(idLink) {
        const link = document.getElementById(idLink);
        const voltar = voltarSeguro(new URLSearchParams(window.location.search).get('voltar'));
        if (link && voltar) {
            link.href = link.getAttribute('href') + '?voltar=' + encodeURIComponent(voltar);
        }
    }

    // ---------- Mostrar/esconder senha (as duas telas) ----------
    const botaoMostrarSenha = document.getElementById('toggle-password');
    const campoSenha = document.getElementById('senha');

    if (botaoMostrarSenha && campoSenha) {
        botaoMostrarSenha.addEventListener('click', () => {
            const mostrar = campoSenha.type === 'password';
            campoSenha.type = mostrar ? 'text' : 'password';
            botaoMostrarSenha.textContent = mostrar ? 'Ocultar' : 'Mostrar';
            botaoMostrarSenha.setAttribute('aria-pressed', String(mostrar));
        });
    }

    // ---------- Login (entrar.html) ----------
    const formLogin = document.getElementById('login-form');

    if (formLogin) {
        const mensagemLogin = document.getElementById('login-mensagem');
        const botaoLogin = document.getElementById('btn-login');
        propagarVoltar('link-cadastro');

        async function rotearUsuario(userId) {
            const destino = await destinoDoUsuario(userId);
            window.location.replace(destino);
        }

        // Acabou de trocar a senha (US-011).
        if (new URLSearchParams(window.location.search).get('senha') === 'redefinida') {
            mostrarMensagem(mensagemLogin, 'Senha alterada! Agora entre com a nova senha.', 'sucesso');
        }

        // Veio do link de confirmação do e-mail; o supabase-js já abriu a sessão.
        if (new URLSearchParams(window.location.search).get('confirmado') === '1' && supabaseClient) {
            supabaseClient.auth.getSession().then(({ data }) => {
                if (data && data.session) {
                    mostrarMensagem(mensagemLogin, 'E-mail confirmado! Entrando...', 'sucesso');
                    return rotearUsuario(data.session.user.id);
                }
                mostrarMensagem(mensagemLogin, 'E-mail confirmado! Agora entre com seu e-mail e senha.', 'sucesso');
            }).catch((erro) => {
                console.error('Erro ao abrir a sessão confirmada:', erro);
            });
        }

        formLogin.addEventListener('submit', async (evento) => {
            evento.preventDefault();
            mostrarMensagem(mensagemLogin, '');

            const email = document.getElementById('email').value.trim();
            // Sem trim na senha: contas antigas podem ter espaço nela.
            const senha = campoSenha.value;

            if (!email || !senha) {
                mostrarMensagem(mensagemLogin, 'Preencha e-mail e senha.');
                return;
            }

            if (!supabaseClient) {
                mostrarMensagem(mensagemLogin, 'Não foi possível conectar ao servidor. Verifique sua internet e recarregue a página.');
                return;
            }

            definirCarregando(botaoLogin, true, 'Entrando...');

            try {
                const { data, error } = await supabaseClient.auth.signInWithPassword({ email: email, password: senha });

                if (error) {
                    console.error('Erro no login:', error);
                    mostrarMensagem(mensagemLogin, traduzirErroAuth(error).texto);
                    definirCarregando(botaoLogin, false);
                    return;
                }

                await rotearUsuario(data.user.id);
            } catch (erro) {
                // Entrou, mas não deu para ler o perfil.
                console.error('Erro ao decidir o destino após o login:', erro);
                mostrarMensagem(mensagemLogin, 'Você entrou, mas não conseguimos carregar seu perfil. Tente de novo em instantes.');
                definirCarregando(botaoLogin, false);
            }
        });
    }

    // ---------- Cadastro (cadastro.html) ----------
    const formCadastro = document.getElementById('form-cadastro');

    if (formCadastro) {
        const mensagemCadastro = document.getElementById('cadastro-mensagem');
        const botaoCadastro = document.getElementById('btn-cadastrar');
        const campoNome = document.getElementById('nome');
        const campoEmail = document.getElementById('email');
        const campoTelefone = document.getElementById('telefone');
        const campoCpf = document.getElementById('cpf');
        const campoConfirmar = document.getElementById('confirmar-senha');
        const listaRegras = document.getElementById('regras-senha');
        const grupoTipo = document.getElementById('grupo-tipo');
        const seletorFoto = montarSeletorFoto({
            input: document.getElementById('foto'),
            preview: document.getElementById('foto-preview'),
            idErro: 'erro-foto'
        });
        propagarVoltar('link-login');

        // O "Você é profissional?" da home já abre com profissional marcado (US-037).
        const tipoDaUrl = new URLSearchParams(window.location.search).get('tipo');
        if (tipoDaUrl === 'profissional' || tipoDaUrl === 'cliente') {
            const opcao = formCadastro.querySelector(`input[name="tipo_usuario"][value="${tipoDaUrl}"]`);
            if (opcao) opcao.checked = true;
        }

        // A senha não pode ter o nome nem o e-mail, então a regra olha esses campos também.
        function avaliar() {
            return avaliarSenha(campoSenha.value, { nome: campoNome.value, email: campoEmail.value });
        }

        // Lista das regras marcando enquanto a pessoa digita.
        function atualizarRegrasSenha() {
            pintarRegrasSenha(listaRegras, avaliar(), campoSenha.value !== '');
        }

        campoSenha.addEventListener('input', atualizarRegrasSenha);
        campoNome.addEventListener('change', atualizarRegrasSenha);
        campoEmail.addEventListener('change', atualizarRegrasSenha);

        campoCpf.addEventListener('input', () => {
            campoCpf.value = formatarCpf(campoCpf.value);
        });

        // Marca cada campo com problema e devolve o primeiro, para levar o foco até ele.
        function validarCadastro(dados) {
            let primeiroInvalido = null;
            const marcar = (campo, idErro, texto) => {
                mostrarErroCampo(campo, idErro, texto);
                if (texto && !primeiroInvalido) primeiroInvalido = campo;
            };

            const avaliacao = avaliar();
            atualizarRegrasSenha();

            marcar(campoNome, 'erro-nome', dados.nome ? '' : 'Informe seu nome.');
            marcar(campoEmail, 'erro-email', emailValido(dados.email) ? '' : 'Digite um e-mail válido.');
            marcar(campoCpf, 'erro-cpf', !dados.cpf ? 'Informe seu CPF.'
                : cpfValido(dados.cpf) ? '' : 'CPF inválido: confira os 11 números.');
            marcar(campoSenha, 'erro-senha', avaliacao.erro);
            marcar(campoConfirmar, 'erro-confirmar-senha', !avaliacao.valida || dados.senha === dados.confirmacao
                ? '' : 'As senhas não conferem. Digite a mesma senha nos dois campos.');
            marcar(campoTelefone, 'erro-telefone',
                !dados.telefone || telefoneValido(dados.telefone) ? '' : 'Telefone inválido: informe DDD + número.');

            const erroTipo = dados.tipo ? '' : 'Escolha se você quer contratar ou prestar serviços.';
            mostrarErroCampo(grupoTipo, 'erro-tipo', erroTipo);
            if (erroTipo && !primeiroInvalido) primeiroInvalido = grupoTipo.querySelector('input');

            return primeiroInvalido;
        }

        formCadastro.addEventListener('submit', async (evento) => {
            evento.preventDefault();
            mostrarMensagem(mensagemCadastro, '');

            const tipoMarcado = formCadastro.querySelector('input[name="tipo_usuario"]:checked');
            const dados = {
                nome: campoNome.value.trim(),
                email: campoEmail.value.trim(),
                cpf: normalizarCpf(campoCpf.value),
                senha: campoSenha.value,
                confirmacao: campoConfirmar.value,
                telefone: campoTelefone.value.trim(),
                tipo: tipoMarcado ? tipoMarcado.value : ''
            };

            const invalido = validarCadastro(dados);
            if (invalido) {
                invalido.focus();
                return;
            }

            if (!supabaseClient) {
                mostrarMensagem(mensagemCadastro, 'Não foi possível conectar ao servidor. Verifique sua internet e recarregue a página.');
                return;
            }

            definirCarregando(botaoCadastro, true, 'Criando conta...');

            // O CPF vai junto só para o trigger copiar para 'usuarios'. Logo depois o próprio trigger
            // apaga essa cópia, então o CPF não fica no Auth nem no token.
            const opcoes = { data: { nome: dados.nome, tipo_usuario: dados.tipo, telefone: dados.telefone || null, cpf: dados.cpf } };
            if (/^https?:$/.test(window.location.protocol)) {
                opcoes.emailRedirectTo = new URL('entrar.html?confirmado=1', window.location.href).href;
            }

            try {
                const { data, error } = await supabaseClient.auth.signUp({
                    email: dados.email,
                    password: dados.senha,
                    options: opcoes
                });

                if (error) {
                    console.error('Erro no cadastro:', error);
                    const traduzido = traduzirErroAuth(error);
                    if (traduzido.campo === 'email') {
                        mostrarErroCampo(campoEmail, 'erro-email', traduzido.texto);
                        campoEmail.focus();
                    } else if (traduzido.campo === 'cpf') {
                        mostrarErroCampo(campoCpf, 'erro-cpf', traduzido.texto);
                        campoCpf.focus();
                    } else if (traduzido.campo === 'senha') {
                        mostrarErroCampo(campoSenha, 'erro-senha', traduzido.texto);
                        campoSenha.focus();
                    } else {
                        mostrarMensagem(mensagemCadastro, traduzido.texto);
                    }
                    definirCarregando(botaoCadastro, false);
                    return;
                }

                // Com confirmação de e-mail ligada, o Supabase não conta que o e-mail já existe:
                // devolve um usuário vazio. É assim que percebemos.
                if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
                    mostrarErroCampo(campoEmail, 'erro-email', 'Este e-mail já está cadastrado. Entre com ele ou use outro e-mail.');
                    campoEmail.focus();
                    definirCarregando(botaoCadastro, false);
                    return;
                }

                // Sem sessão, a conta espera a confirmação do e-mail. A foto fica para depois,
                // porque só quem está logado pode enviar.
                if (!data.session) {
                    const painel = document.getElementById('cadastro-confirmar');
                    document.getElementById('cadastro-confirmar-texto').textContent =
                        'Enviamos um link para ' + dados.email + '. Abra o e-mail (veja também o spam), confirme e depois entre.' +
                        (seletorFoto.arquivo() ? ' Depois de entrar, adicione sua foto no seu perfil.' : '');
                    formCadastro.hidden = true;
                    painel.hidden = false;
                    painel.focus();
                    return;
                }

                const destino = dados.tipo === 'profissional'
                    ? PAGINA_COMPLETAR_PERFIL
                    : voltarSeguro(new URLSearchParams(window.location.search).get('voltar')) || PAGINA_INICIAL_CLIENTE;

                // Se a foto falhar, a conta continua criada: avisamos e ela pode mandar depois.
                if (seletorFoto.arquivo()) {
                    definirCarregando(botaoCadastro, true, 'Enviando foto...');
                    try {
                        await enviarFotoPerfil(data.user.id, seletorFoto.arquivo(), null);
                    } catch (erroFoto) {
                        console.error('Conta criada, mas a foto não foi enviada:', erroFoto);
                        mostrarMensagem(mensagemCadastro, 'Conta criada! A foto não foi enviada (' +
                            traduzirErroFoto(erroFoto) + ') Você pode adicioná-la depois no seu perfil. Continuando...', 'info');
                        setTimeout(() => window.location.replace(destino), 5000);
                        return;
                    }
                }

                window.location.replace(destino);
            } catch (erro) {
                console.error('Erro inesperado no cadastro:', erro);
                mostrarMensagem(mensagemCadastro, traduzirErroAuth(erro).texto);
                definirCarregando(botaoCadastro, false);
            }
        });
    }

    // ---------- Utilitários compartilhados ----------
    // A tela de troca de senha usa as mesmas mensagens.
    window.HelpMeAuth = {
        mostrarMensagem: mostrarMensagem,
        mostrarErroCampo: mostrarErroCampo,
        definirCarregando: definirCarregando,
        traduzirErroAuth: traduzirErroAuth,
        emailValido: emailValido
    };
})();
