// MEU PERFIL DO CLIENTE (meu-perfil.js) — US-012
// OBJETIVO: o cliente vê e edita nome e telefone da própria linha em 'usuarios'.
// SEC-001: também troca a foto de perfil e mostra o CPF mascarado (conta antiga sem CPF informa uma vez).
// DEPENDE DE (nesta ordem): CDN supabase-js -> js/servicos/supabase-config.js -> js/servicos/sessao.js -> js/servicos/telefone.js
//   -> js/servicos/cpf.js -> js/servicos/foto-perfil.js.
// Fluxo:
//   1. exigirSessao('cliente'): visitante vai ao login com ?voltar=meu-perfil.html; profissional vai para a tela dele.
//   2. Preenche o formulário com a linha de 'usuarios' que o exigirSessao já leu.
//   3. Valida no front (nome obrigatório; telefone opcional com DDD) e grava só nome e telefone.
//      O RLS só deixa alterar a própria linha e o trigger proteger_usuario barra tipo_usuario.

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
    let pedeCpf = false; // conta antiga sem CPF: o campo aparece e é gravado uma vez (SEC-001)


    // ==========================================
    // UTILITÁRIOS DE TELA
    // ==========================================

    function mostrarEstado(estado) {
        el.carregando.hidden = estado !== 'carregando';
        el.erroCarga.hidden = estado !== 'erro';
        el.form.hidden = estado !== 'formulario';
    }

    // Sempre por textContent: nada de HTML vindo do banco ou de erro.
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

    // Erros do banco/rede -> texto claro. Detalhe técnico só no console.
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

    // Erros do CPF vindos do banco (migration 020). null = não é erro de CPF.
    function erroDeCpf(erro) {
        const codigo = erro && erro.code;
        const texto = ((erro && erro.message) || '').toLowerCase();
        if (codigo === '23505' && texto.includes('cpf')) return 'Este CPF já está em outra conta. Fale com o suporte se for o seu.';
        if (codigo === '23514' && texto.includes('cpf')) return 'CPF inválido: confira os 11 números.';
        if (codigo === '22023' && texto.includes('cpf')) return 'O CPF já foi informado e não pode ser trocado. Recarregue a página.';
        return null;
    }


    // ==========================================
    // FOTO E CPF (SEC-001)
    // ==========================================
    // Lidos à parte do perfil: se o banco ainda não tem a migration 020, as colunas/função não existem.
    // Aí só esta parte some; nome e telefone continuam funcionando.
    async function carregarFotoECpf() {
        try {
            const [{ data: linha, error: erroFoto }, { data: cpfMascarado, error: erroCpf }] = await Promise.all([
                supabaseClient.from('usuarios').select('foto_path').eq('id', uid).maybeSingle(),
                supabaseClient.rpc('meu_cpf_mascarado')
            ]);
            if (erroFoto) throw erroFoto;
            if (erroCpf) throw erroCpf;

            caminhoFoto = linha && linha.foto_path;
            mostrarFoto(caminhoFoto);
            el.grupoFoto.hidden = false;

            pedeCpf = !cpfMascarado;
            el.cpfLeitura.textContent = cpfMascarado || '';
            el.grupoCpfLeitura.hidden = pedeCpf;
            el.grupoCpf.hidden = !pedeCpf;
        } catch (falha) {
            console.error('Foto e CPF indisponíveis (migration 020 aplicada?):', falha);
            el.grupoFoto.hidden = true;
            el.grupoCpfLeitura.hidden = true;
            el.grupoCpf.hidden = true;
            pedeCpf = false;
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
            mostrarFoto(caminhoFoto); // volta a foto que está salva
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

    el.cpf.addEventListener('input', () => {
        el.cpf.value = formatarCpf(el.cpf.value);
    });


    // ==========================================
    // CARREGAR
    // ==========================================
    async function carregar() {
        mostrarEstado('carregando');

        try {
            const sessao = await exigirSessao('cliente', { comContato: true });
            if (!sessao) return; // já redirecionou

            uid = sessao.user.id;
            el.email.textContent = sessao.user.email || '';
            el.nome.value = sessao.usuario.nome || '';
            el.telefone.value = sessao.usuario.telefone || '';
            await carregarFotoECpf();

            mostrarEstado('formulario');
            el.nome.focus();
        } catch (falha) {
            console.error('Erro ao carregar o perfil do cliente:', falha);
            mostrarEstado('erro');
        }
    }


    // ==========================================
    // SALVAR
    // ==========================================
    async function salvar(evento) {
        evento.preventDefault();
        if (salvando) return;
        mostrarMensagem('');

        const nome = el.nome.value.trim();
        const telefone = el.telefone.value.trim();

        const cpf = pedeCpf ? normalizarCpf(el.cpf.value) : '';

        const erroNome = nome ? '' : 'Informe seu nome.';
        const erroTelefone = !telefone || telefoneValido(telefone) ? '' : 'Telefone inválido: informe DDD + número.';
        // CPF é opcional aqui (conta antiga), mas, se digitado, precisa ser válido.
        const erroCpf = !cpf || cpfValido(cpf) ? '' : 'CPF inválido: confira os 11 números.';
        mostrarErroCampo(el.nome, 'erro-nome', erroNome);
        mostrarErroCampo(el.telefone, 'erro-telefone', erroTelefone);
        mostrarErroCampo(el.cpf, 'erro-cpf', erroCpf);

        if (erroNome) { el.nome.focus(); return; }
        if (erroCpf) { el.cpf.focus(); return; }
        if (erroTelefone) { el.telefone.focus(); return; }

        const campos = { nome: nome, telefone: telefone || null };
        if (cpf) campos.cpf = cpf;

        definirSalvando(true);

        try {
            // .select() devolve a linha alterada: se o RLS bloquear, vem vazio (sem erro) e não mostramos sucesso falso.
            // Só 'nome' volta: usuarios.telefone não é lido pela tabela (migration 014), e o
            // banco grava o telefone como foi enviado.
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
            if (cpf) await carregarFotoECpf(); // troca o campo pelo CPF mascarado
            mostrarMensagem('Dados salvos!', 'sucesso');
            el.mensagem.focus();

            // A saudação da home lê o nome do login (user_metadata). Sincroniza por melhor esforço:
            // o dado oficial já está em 'usuarios', então uma falha aqui só vai para o console.
            supabaseClient.auth.updateUser({ data: { nome: data.nome } }).then(({ error: erroMeta }) => {
                if (erroMeta) console.error('Perfil salvo, mas o nome do login não foi atualizado:', erroMeta);
            }).catch((erroMeta) => {
                console.error('Perfil salvo, mas o nome do login não foi atualizado:', erroMeta);
            });
        } catch (falha) {
            console.error('Erro ao salvar o perfil do cliente:', falha);
            const textoCpf = erroDeCpf(falha);
            if (textoCpf) {
                mostrarErroCampo(el.cpf, 'erro-cpf', textoCpf);
                el.cpf.focus();
                return; // o finally ainda libera o botão
            }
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
