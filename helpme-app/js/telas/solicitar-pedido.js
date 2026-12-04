// Contratar um profissional (US-007). O arquivo manteve o nome antigo (D8).
// O visitante faz login e volta para cá. Depois de enviar, vai para a tela de espera.
// O status e as datas nunca saem daqui: quem preenche é o banco, que também confere se o
// profissional está aprovado (BR10) e se a data não ficou no passado (BR09).

(function () {
    'use strict';

    // id que não é UUID nem chega a ir para o banco.
    const FORMATO_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    // Os mesmos limites do HTML.
    const MAX_DESCRICAO = 1000;
    const MAX_ENDERECO = 200;

    const el = {
        carregando: document.getElementById('contratar-carregando'),
        erroCarga: document.getElementById('contratar-erro-carga'),
        btnRecarregar: document.getElementById('btn-recarregar'),
        naoEncontrado: document.getElementById('contratar-nao-encontrado'),
        form: document.getElementById('form-contratar'),
        resumoNome: document.getElementById('resumo-nome'),
        resumoLocal: document.getElementById('resumo-local'),
        mensagem: document.getElementById('contratar-mensagem'),
        descricao: document.getElementById('descricao'),
        endereco: document.getElementById('endereco'),
        data: document.getElementById('data_desejada'),
        btnEnviar: document.getElementById('btn-enviar'),
        linkVoltarPerfil: document.getElementById('link-voltar-perfil'),
        // Esta tela não tem "Sair", só "Voltar para o início" (DEBT-013).
    };

    const idProfissional = (new URLSearchParams(window.location.search).get('profissional') || '').trim();

    let uid = null;
    let enviando = false;

    // ---------- Regras puras (sem tela nem banco) ----------

    // Data no horário local, no formato do campo. toISOString() não serve: usa UTC e, no Brasil,
    // mostraria 3 horas a mais.
    function paraValorLocal(data) {
        const doisDigitos = (n) => String(n).padStart(2, '0');
        return data.getFullYear() + '-' + doisDigitos(data.getMonth() + 1) + '-' + doisDigitos(data.getDate()) +
            'T' + doisDigitos(data.getHours()) + ':' + doisDigitos(data.getMinutes());
    }

    // null se a data não existir (ex.: 30/02).
    function lerDataLocal(valor) {
        const partes = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(valor || '');
        if (!partes) return null;

        const [ano, mes, dia, hora, minuto] = partes.slice(1).map(Number);
        const data = new Date(ano, mes - 1, dia, hora, minuto);

        if (data.getFullYear() !== ano || data.getMonth() !== mes - 1 || data.getDate() !== dia ||
            data.getHours() !== hora || data.getMinutes() !== minuto) {
            return null;
        }
        return data;
    }

    // Devolve só os campos com problema e a mensagem de cada um.
    function validar(dados, agora) {
        const erros = {};

        if (!dados.descricao) erros.descricao = 'Descreva o serviço que você precisa.';
        else if (dados.descricao.length > MAX_DESCRICAO) erros.descricao = `Use no máximo ${MAX_DESCRICAO} caracteres.`;

        if (!dados.endereco) erros.endereco = 'Informe o endereço onde o serviço será feito.';
        else if (dados.endereco.length > MAX_ENDERECO) erros.endereco = `Use no máximo ${MAX_ENDERECO} caracteres.`;

        if (!dados.valorData) {
            erros.data_desejada = 'Escolha a data e o horário.';
        } else if (!dados.data) {
            erros.data_desejada = 'Data ou horário inválido.';
        } else if (dados.data.getTime() <= agora.getTime()) {
            // O banco também recusa (BR09).
            erros.data_desejada = 'Escolha uma data e horário a partir de agora.';
        }

        return erros;
    }

    // ---------- Utilitários de tela ----------

    function mostrarEstado(estado) {
        el.carregando.hidden = estado !== 'carregando';
        el.erroCarga.hidden = estado !== 'erro';
        el.naoEncontrado.hidden = estado !== 'nao-encontrado';
        el.form.hidden = estado !== 'formulario';
    }

    function mostrarMensagem(texto, tipo) {
        el.mensagem.textContent = texto || '';
        el.mensagem.className = 'mensagem mensagem-' + (tipo || 'erro');
        el.mensagem.hidden = !texto;
    }

    function mostrarErroCampo(campo, texto) {
        const erro = document.getElementById('erro-' + campo.id);
        erro.textContent = texto || '';
        erro.hidden = !texto;
        if (texto) campo.setAttribute('aria-invalid', 'true');
        else campo.removeAttribute('aria-invalid');
    }

    function definirCarregando(carregando) {
        enviando = carregando;
        el.btnEnviar.disabled = carregando;
        el.btnEnviar.textContent = carregando ? 'Enviando...' : 'Enviar solicitação';
    }

    // Traduz o erro e diz em qual campo mostrar.
    function traduzirErroBanco(erro) {
        const texto = ((erro && erro.message) || '').toLowerCase();
        if (texto.includes('passado')) {
            return { campo: el.data, texto: 'Escolha uma data e horário a partir de agora.' };
        }
        // O profissional deixou de estar aprovado ou a conta não é de cliente (BR10).
        if ((erro && erro.code === '42501') || texto.includes('row-level security')) {
            return { campo: null, texto: 'Não foi possível contratar este profissional: ele pode não estar mais disponível. Volte ao perfil e tente de novo.' };
        }
        if (texto.includes('failed to fetch') || texto.includes('network')) {
            return { campo: null, texto: 'Sem conexão com o servidor. Verifique sua internet e tente de novo.' };
        }
        return { campo: null, texto: 'Não foi possível enviar a solicitação agora. Tente novamente.' };
    }

    // "Centro, Serra" (ou o que estiver preenchido)
    function textoLocal(prof) {
        const partes = [prof.bairro, prof.cidade].filter((parte) => parte && parte.trim());
        return partes.length ? partes.join(', ') : 'Local não informado';
    }

    // ---------- Carga ----------

    async function carregar() {
        mostrarEstado('carregando');

        try {
            const sessao = await exigirSessao('cliente');
            if (!sessao) return; // já redirecionou
            uid = sessao.user.id;

            if (!FORMATO_UUID.test(idProfissional)) {
                mostrarEstado('nao-encontrado');
                return;
            }

            const { data: prof, error } = await supabaseClient
                .from('profissionais_publicos')
                .select('id, nome, cidade, bairro')
                .eq('id', idProfissional)
                .maybeSingle();

            if (error) throw error;

            // A view não devolve quem não existe ou não foi aprovado.
            if (!prof) {
                mostrarEstado('nao-encontrado');
                return;
            }

            const nome = (prof.nome || '').trim() || 'Profissional';
            document.title = `HelpMe - Contratar ${nome}`;
            el.resumoNome.textContent = nome;
            el.resumoLocal.textContent = textoLocal(prof);

            const linkPerfil = `profissional.html?id=${encodeURIComponent(prof.id)}`;
            el.linkVoltarPerfil.href = linkPerfil;

            // O seletor não deixa escolher data passada.
            el.data.min = paraValorLocal(new Date());

            mostrarEstado('formulario');
            el.descricao.focus();
        } catch (falha) {
            console.error('Erro ao carregar a página de contratação:', falha);
            mostrarEstado('erro');
        }
    }

    // ---------- Envio ----------

    async function enviar(evento) {
        evento.preventDefault();
        if (enviando) return; // evita clique duplo

        mostrarMensagem('');

        const dados = {
            descricao: el.descricao.value.trim(),
            endereco: el.endereco.value.trim(),
            valorData: el.data.value,
            data: lerDataLocal(el.data.value)
        };

        const erros = validar(dados, new Date());
        [el.descricao, el.endereco, el.data].forEach((campo) => mostrarErroCampo(campo, erros[campo.id]));

        const primeiroInvalido = [el.descricao, el.endereco, el.data].find((campo) => erros[campo.id]);
        if (primeiroInvalido) {
            primeiroInvalido.focus();
            return;
        }

        definirCarregando(true);

        try {
            const { data, error } = await supabaseClient
                .from('contratacoes')
                .insert({
                    cliente_id: uid,
                    profissional_id: idProfissional,
                    descricao: dados.descricao,
                    endereco: dados.endereco,
                    // Vai com o fuso, para o banco comparar com a hora certa (BR09).
                    data_desejada: dados.data.toISOString()
                })
                .select('id')
                .single();

            if (error) throw error;

            // replace, para o "voltar" do navegador não reenviar o formulário.
            window.location.replace('espera-cliente.html?id=' + encodeURIComponent(data.id));
        } catch (falha) {
            console.error('Erro ao criar a contratação:', falha);
            const traduzido = traduzirErroBanco(falha);
            if (traduzido.campo) {
                mostrarErroCampo(traduzido.campo, traduzido.texto);
                traduzido.campo.focus();
            } else {
                mostrarMensagem(traduzido.texto);
                el.mensagem.focus();
            }
            definirCarregando(false);
        }
    }

    // ---------- Início ----------

    el.form.addEventListener('submit', enviar);
    el.btnRecarregar.addEventListener('click', carregar);

    carregar();
})();
