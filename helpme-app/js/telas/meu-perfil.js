// Meu perfil do cliente (US-012): nome, telefone, foto e CPF mascarado.
// O banco só deixa mudar a própria linha e nunca o tipo da conta.
// Não jogue o erro inteiro do banco no console: ele traz CPF e telefone. Use resumoDoErro().

(function () {
    'use strict';

    const el = {
        carregando: document.getElementById('perfil-carregando'),
        erroCarga: document.getElementById('perfil-erro-carga'),
        btnRecarregar: document.getElementById('btn-recarregar'),
        form: document.getElementById('form-perfil'),
        mensagem: document.getElementById('perfil-mensagem'),
        email: document.getElementById('perfil-email'),
        nome: document.getElementById('nome'),
        telefone: document.getElementById('telefone'),
        btnSalvar: document.getElementById('btn-salvar'),
        btnSair: document.getElementById('btn-sair'),
        grupoFoto: document.getElementById('grupo-foto'),
        foto: document.getElementById('foto'),
        fotoPreview: document.getElementById('foto-preview'),
        fotoStatus: document.getElementById('foto-status'),
        grupoCpfLeitura: document.getElementById('grupo-cpf-leitura'),
        cpfLeitura: document.getElementById('perfil-cpf'),
        grupoCpf: document.getElementById('grupo-cpf'),
        cpf: document.getElementById('cpf')
    };

    let uid = null;
    let salvando = false;
    let caminhoFoto = null;
    let enviandoFoto = false;

    const cpfPerfil = montarCpfDoPerfil({
        grupoLeitura: el.grupoCpfLeitura,
        valorLeitura: el.cpfLeitura,
        grupoCampo: el.grupoCpf,
        campo: el.cpf,
        idErro: 'erro-cpf'
    });


    // ---------- Utilitários de tela ----------

    function mostrarEstado(estado) {
        el.carregando.hidden = estado !== 'carregando';
        el.erroCarga.hidden = estado !== 'erro';
        el.form.hidden = estado !== 'formulario';
    }

    // Sempre textContent: nada vira HTML.
    function mostrarMensagem(texto, tipo) {
        el.mensagem.textContent = texto || '';
        el.mensagem.className = 'mensagem mensagem-' + (tipo || 'erro');
        el.mensagem.hidden = !texto;
    }

    function mostrarErroCampo(campo, idErro, texto) {
        const erro = document.getElementById(idErro);
        erro.textContent = texto || '';
        erro.hidden = !texto;
        if (texto) campo.setAttribute('aria-invalid', 'true');
        else campo.removeAttribute('aria-invalid');
    }

    function definirSalvando(ativo) {
        salvando = ativo;
        el.btnSalvar.disabled = ativo;
        el.btnSalvar.textContent = ativo ? 'Salvando...' : 'Salvar';
    }

    function traduzirErroBanco(erro) {
        const texto = ((erro && erro.message) || '').toLowerCase();
        if (texto.includes('failed to fetch') || texto.includes('network')) {
            return 'Sem conexão com o servidor. Verifique sua internet e tente de novo.';
        }
        if (erro && (erro.code === '42501' || erro.code === 'PGRST301' || texto.includes('jwt'))) {
            return 'Sua sessão expirou. Entre de novo para salvar.';
        }
        return 'Não foi possível salvar agora. Tente novamente em instantes.';
    }

    // ---------- Foto (SEC-001) ----------
    // Lida separada do resto: se der problema, só a foto some e o perfil continua funcionando.
    async function carregarFoto() {
        try {
            const { data: linha, error } = await supabaseClient.from('usuarios').select('foto_path').eq('id', uid).maybeSingle();
            if (error) throw error;

            caminhoFoto = linha && linha.foto_path;
            mostrarFoto(caminhoFoto);
            el.grupoFoto.hidden = false;
        } catch (falha) {
            console.error('Foto indisponível (migration 020 aplicada?):', resumoDoErro(falha));
            el.grupoFoto.hidden = true;
        }
    }

    function mostrarFoto(caminho) {
        const url = urlDaFoto(caminho);
        el.fotoPreview.hidden = !url;
        if (url) el.fotoPreview.src = url;
    }

    async function trocarFoto(arquivo) {
        if (enviandoFoto) return;
        enviandoFoto = true;
        el.foto.disabled = true;
        el.fotoStatus.textContent = 'Enviando foto...';

        try {
            caminhoFoto = await enviarFotoPerfil(uid, arquivo, caminhoFoto);
            mostrarFoto(caminhoFoto);
            el.fotoStatus.textContent = 'Foto atualizada!';
        } catch (falha) {
            console.error('Erro ao enviar a foto:', falha);
            el.fotoStatus.textContent = '';
            seletorFoto.mostrarErro(traduzirErroFoto(falha));
            mostrarFoto(caminhoFoto); // volta para a foto salva
        } finally {
            enviandoFoto = false;
            el.foto.disabled = false;
            el.foto.value = '';
        }
    }

    const seletorFoto = montarSeletorFoto({
        input: el.foto,
        preview: el.fotoPreview,
        idErro: 'erro-foto',
        aoEscolher: trocarFoto
    });


    // ---------- Carregar ----------
    async function carregar() {
        mostrarEstado('carregando');

        try {
            const sessao = await exigirSessao('cliente', { comContato: true });
            if (!sessao) return; // já redirecionou

            uid = sessao.user.id;
            el.email.textContent = sessao.user.email || '';
            el.nome.value = sessao.usuario.nome || '';
            el.telefone.value = sessao.usuario.telefone || '';
            await Promise.all([carregarFoto(), cpfPerfil.carregar()]);

            mostrarEstado('formulario');
            el.nome.focus();
        } catch (falha) {
            console.error('Erro ao carregar o perfil do cliente:', resumoDoErro(falha));
            mostrarEstado('erro');
        }
    }


    // ---------- Salvar ----------
    async function salvar(evento) {
        evento.preventDefault();
        if (salvando) return;
        mostrarMensagem('');

        const nome = el.nome.value.trim();
        const telefone = el.telefone.value.trim();

        // Aqui o CPF é opcional, mas se for digitado tem que ser válido.
        const cpf = cpfPerfil.lerParaSalvar();

        const erroNome = nome ? '' : 'Informe seu nome.';
        const erroTelefone = !telefone || telefoneValido(telefone) ? '' : 'Telefone inválido: informe DDD + número.';
        mostrarErroCampo(el.nome, 'erro-nome', erroNome);
        mostrarErroCampo(el.telefone, 'erro-telefone', erroTelefone);

        if (erroNome) { el.nome.focus(); return; }
        if (cpf === null) { el.cpf.focus(); return; }
        if (erroTelefone) { el.telefone.focus(); return; }

        const campos = { nome: nome, telefone: telefone || null };
        if (cpf) campos.cpf = cpf;

        definirSalvando(true);

        try {
            // Se o RLS barrar, volta vazio e sem erro: assim não mostramos um "salvo" falso.
            const { data, error } = await supabaseClient
                .from('usuarios')
                .update(campos)
                .eq('id', uid)
                .select('nome')
                .maybeSingle();

            if (error) throw error;
            if (!data) throw new Error('Nenhuma linha alterada (sessão expirada ou sem permissão).');

            el.nome.value = data.nome || '';
            el.telefone.value = telefone || '';
            if (cpf) await cpfPerfil.carregar(); // agora mostra o CPF mascarado
            mostrarMensagem('Dados salvos!', 'sucesso');
            el.mensagem.focus();

            // Atualiza também o nome guardado no login. Se falhar, tudo bem: o que vale é a tabela.
            supabaseClient.auth.updateUser({ data: { nome: data.nome } }).then(({ error: erroMeta }) => {
                if (erroMeta) console.error('Perfil salvo, mas o nome do login não foi atualizado:', erroMeta);
            }).catch((erroMeta) => {
                console.error('Perfil salvo, mas o nome do login não foi atualizado:', erroMeta);
            });
        } catch (falha) {
            console.error('Erro ao salvar o perfil do cliente:', resumoDoErro(falha));
            if (cpfPerfil.tratarErroDoBanco(falha)) return; // o erro já apareceu no campo do CPF
            const texto = falha && falha.message && falha.message.indexOf('Nenhuma linha alterada') === 0
                ? 'Sua sessão expirou. Entre de novo para salvar.'
                : traduzirErroBanco(falha);
            mostrarMensagem(texto);
            el.mensagem.focus();
        } finally {
            definirSalvando(false);
        }
    }


    el.form.addEventListener('submit', salvar);
    el.btnRecarregar.addEventListener('click', carregar);
    el.btnSair.addEventListener('click', sair);

    carregar();
})();
