// TESTE SEC-001 — telas do cadastro seguro no navegador de verdade (Chrome/Edge sem janela).
// Rodar:  node supabase/testes/sec001_telas.mjs
// Sem dependências: servidor estático do Node + Chrome DevTools Protocol pelo WebSocket nativo (Node 22+).
// NÃO cria conta: o supabaseClient.auth.signUp e o envio da foto são trocados por versões falsas dentro
// da página. Precisa de internet só para baixar o supabase-js do CDN, como o app.
// Caminho do navegador: variável NAVEGADOR, ou o Chrome/Edge padrão do Windows.
import { createServer } from 'node:http';
import { readFile, mkdtemp, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join, normalize, extname } from 'node:path';

const APP = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'helpme-app');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const NAVEGADOR = process.env.NAVEGADOR || [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome', '/usr/bin/chromium'
].find((p) => existsSync(p));
if (!NAVEGADOR) { console.error('Chrome/Edge não encontrado: defina NAVEGADOR.'); process.exit(2); }

// ---------- servidor estático do helpme-app ----------
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png' };
const servidor = createServer(async (req, res) => {
    const caminho = normalize(join(APP, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
    if (!caminho.startsWith(APP)) { res.writeHead(403).end(); return; }
    try {
        const corpo = await readFile(caminho);
        res.writeHead(200, { 'content-type': TIPOS[extname(caminho)] || 'application/octet-stream' }).end(corpo);
    } catch { res.writeHead(404).end(); }
});
await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${servidor.address().port}`;

// ---------- navegador + CDP ----------
const perfil = await mkdtemp(join(tmpdir(), 'helpme-sec001-'));
const PORTA = 9300 + Math.floor(Math.random() * 500);
const nav = spawn(NAVEGADOR, ['--headless=new', `--remote-debugging-port=${PORTA}`, `--user-data-dir=${perfil}`,
    '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: 'ignore' });

let alvo = null;
for (let i = 0; i < 50 && !alvo; i++) {
    await sleep(200);
    try {
        const lista = await (await fetch(`http://127.0.0.1:${PORTA}/json/list`)).json();
        alvo = lista.find((t) => t.type === 'page');
    } catch { /* ainda subindo */ }
}
if (!alvo) { console.error('Não conectou ao navegador.'); nav.kill(); process.exit(2); }

const ws = new WebSocket(alvo.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let proximo = 0;
const pendentes = new Map();
const excecoes = [];
ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pendentes.has(m.id)) {
        const { ok, falha } = pendentes.get(m.id);
        pendentes.delete(m.id);
        m.error ? falha(new Error(m.error.message)) : ok(m.result);
    } else if (m.method === 'Runtime.exceptionThrown') {
        excecoes.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    }
};
const cdp = (method, params = {}) => new Promise((ok, falha) => {
    const id = ++proximo;
    pendentes.set(id, { ok, falha });
    ws.send(JSON.stringify({ id, method, params }));
});
await cdp('Runtime.enable');
await cdp('Page.enable');

// Roda `codigo` (expressão ou async IIFE) na página e devolve o valor.
async function js(codigo) {
    const r = await cdp('Runtime.evaluate', { expression: codigo, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
}
async function abrir(pagina, prontaQuando) {
    excecoes.length = 0;
    await cdp('Page.navigate', { url: `${BASE}/${pagina}` });
    for (let i = 0; i < 100; i++) {
        await sleep(100);
        try { if (await js(`document.readyState === 'complete' && (${prontaQuando})`)) return true; } catch { /* navegando */ }
    }
    return false;
}

// ---------- relatório ----------
let passou = 0, falhou = 0, bloqueado = 0;
function check(id, nome, ok, detalhe = '') {
    if (ok) passou++; else falhou++;
    console.log(`${ok ? 'PASSOU' : 'FALHOU'} ${id} ${nome}${ok ? (detalhe ? '  (' + detalhe + ')' : '') : '  -> ' + detalhe}`);
}
function bloquear(id, nome, motivo) { bloqueado++; console.log(`BLOQUEADO ${id} ${nome}  -> ${motivo}`); }

// Cliente Supabase FALSO (US-029), injetado antes dos scripts da página: o supabase-config.js chama
// window.supabase.createClient e recebe este objeto. Responde só o que "Meu perfil" e "Completar
// perfil" usam. cfg = { papel: 'cliente'|'profissional', cpf: null|'dígitos', falharCpf: null|'23505'|'23514' }.
// window.__fake.updates guarda cada update/insert; window.__logs guarda o console (texto e JSON).
function bancoFalso(cfg) {
    return `(() => {
    const cfg = ${JSON.stringify(cfg)};
    const estado = { cpf: cfg.cpf, updates: [] };
    window.__fake = estado;
    window.__logs = [];
    for (const nivel of ['log', 'info', 'warn', 'error']) {
        const original = console[nivel].bind(console);
        console[nivel] = (...args) => {
            try { window.__logs.push(args.map((a) => (typeof a === 'string' ? a : JSON.stringify(a))).join(' ')); } catch (e) { /* ignora */ }
            original(...args);
        };
    }
    const uid = '11111111-2222-4333-8444-555555555555';
    const mascarar = (c) => (c ? '***.' + c.slice(3, 6) + '.' + c.slice(6, 9) + '-**' : null);
    const r = (data, error = null, extra = {}) => ({ data, error, ...extra });

    function responder(st) {
        if (st.table === 'usuarios') {
            if (st.op === 'update') {
                estado.updates.push({ ...st.body });
                if (st.body.cpf && cfg.falharCpf === '23505') {
                    return r(null, { code: '23505', message: 'duplicate key value violates unique constraint "usuarios_cpf_unico"',
                        details: 'Key (cpf)=(' + st.body.cpf + ') already exists.' });
                }
                if (st.body.cpf && cfg.falharCpf === '23514') {
                    return r(null, { code: '23514', message: 'new row for relation "usuarios" violates check constraint "usuarios_cpf_valido"',
                        details: 'Failing row contains (' + uid + ', Ana Teste, cliente, (27) 99999-0000, ' + st.body.cpf + ').' });
                }
                if (st.body.cpf) estado.cpf = st.body.cpf;
                const linha = { id: uid, nome: st.body.nome || 'Ana Teste' };
                return r(st.single ? linha : [linha]);
            }
            if (String(st.cols).includes('foto_path')) return r({ foto_path: null });
            return r({ id: uid, nome: 'Ana Teste', tipo_usuario: cfg.papel });
        }
        if (st.table === 'profissionais') {
            if (st.op === 'update' || st.op === 'insert') { estado.updates.push({ tabela: 'profissionais', ...st.body }); return r([{ id: uid }]); }
            return r({ whatsapp: '(27) 99999-0001', telefone: null, cidade: 'Vitória', bairro: 'Centro', descricao: 'Encanador', status_aprovacao: 'aprovado' });
        }
        if (st.table === 'profissional_categoria') {
            if (st.opts && st.opts.head) return r(null, null, { count: 1 });
            return r(st.op === 'select' ? [{ categoria_id: 1 }] : null);
        }
        if (st.table === 'categorias') return r([{ id: 1, slug: 'encanador', nome: 'Encanador', descricao: '', sigla: 'EN', cor: '#1a7f6b', ativa: true }]);
        return r([]);
    }

    function consulta(tabela) {
        const st = { table: tabela, op: 'select', cols: null, opts: null, body: null, single: false };
        const b = {
            select(c, o) { if (st.op === 'select') { st.cols = c; st.opts = o; } return b; },
            eq() { return b; }, in() { return b; }, order() { return b; }, limit() { return b; },
            update(x) { st.op = 'update'; st.body = x; return b; },
            insert(x) { st.op = 'insert'; st.body = x; return b; },
            upsert(x) { st.op = 'upsert'; st.body = x; return b; },
            delete() { st.op = 'delete'; return b; },
            maybeSingle() { st.single = true; return b; }, single() { st.single = true; return b; },
            then(ok, falha) { return Promise.resolve(responder(st)).then(ok, falha); }
        };
        return b;
    }

    const rpcs = {
        eh_admin: () => false, meu_telefone: () => '(27) 99999-0000', meu_cpf_mascarado: () => mascarar(estado.cpf),
        minha_data_nascimento: () => '1990-05-10', solicitar_analise: () => ({ status: 'aprovado', pendencias: [] })
    };
    const cliente = {
        auth: {
            storageKey: 'sb-falso-auth-token',
            getSession: async () => ({ data: { session: { user: { id: uid, email: 'ana@exemplo.com' } } }, error: null }),
            updateUser: async () => ({ data: {}, error: null }),
            signOut: async () => ({ error: null }),
            onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } })
        },
        from: consulta,
        rpc: async (nome) => (rpcs[nome] ? r(rpcs[nome]()) : r(null, { code: 'PGRST202', message: 'função falsa ausente: ' + nome })),
        storage: { from: () => ({ getPublicUrl: (p) => ({ data: { publicUrl: 'https://exemplo.invalid/' + p } }),
            upload: async () => ({ error: null }), remove: async () => ({ error: null }) }) },
        channel: () => ({ on() { return this; }, subscribe() { return this; } })
    };
    let real;
    Object.defineProperty(window, 'supabase', {
        configurable: true,
        get() { return real && { ...real, createClient: () => cliente }; },
        set(v) { real = v; }
    });
})();`;
}

// Utilitários injetados na página: digitar (dispara input/change), enviar o form, ler erros.
const UTIL = `
window.__t = {
    digitar(id, valor) { const c = document.getElementById(id); c.value = valor;
        c.dispatchEvent(new Event('input', { bubbles: true })); c.dispatchEvent(new Event('change', { bubbles: true })); },
    erro(id) { const p = document.getElementById(id); return p && !p.hidden ? p.textContent : ''; },
    enviar() { document.getElementById('form-cadastro').requestSubmit(); },
    regras() { return [...document.querySelectorAll('#regras-senha li')].map((li) => ({ id: li.dataset.regra, ok: li.classList.contains('ok'), falhou: li.classList.contains('falhou') })); },
    async png(largura, altura) { const c = document.createElement('canvas'); c.width = largura; c.height = altura;
        const g = c.getContext('2d'); g.fillStyle = '#3a7'; g.fillRect(0, 0, largura, altura); g.fillStyle = '#fff'; g.fillRect(10, 10, largura / 3, altura / 3);
        return new Promise((r) => c.toBlob((b) => r(new File([b], 'foto.png', { type: 'image/png' })), 'image/png')); },
    // JPEG com um bloco EXIF falso contendo "GPS-SEGREDO", como a câmera do celular grava.
    async jpegComExif() { const c = document.createElement('canvas'); c.width = 900; c.height = 600;
        c.getContext('2d').fillRect(0, 0, 900, 600);
        const jpg = new Uint8Array(await (await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.9))).arrayBuffer());
        const carga = new TextEncoder().encode('Exif\\0\\0GPS-SEGREDO-23.5505,-46.6333');
        const tam = carga.length + 2;
        const app1 = new Uint8Array([0xFF, 0xE1, tam >> 8, tam & 0xFF, ...carga]);
        const saida = new Uint8Array([...jpg.slice(0, 2), ...app1, ...jpg.slice(2)]);
        return new File([saida], 'camera.jpg', { type: 'image/jpeg' }); },
    escolher(id, arquivo) { const dt = new DataTransfer(); dt.items.add(arquivo); const c = document.getElementById(id);
        c.files = dt.files; c.dispatchEvent(new Event('change', { bubbles: true })); },
    // Troca o signUp e o envio da foto por versões falsas que só registram a chamada.
    falsificar(resposta) { window.__chamadas = { signUp: [], foto: [] };
        supabaseClient.auth.signUp = async (args) => { window.__chamadas.signUp.push(args); return resposta; };
        // sessionStorage: a página navega logo depois do envio e as variáveis somem; o storage fica.
        sessionStorage.removeItem('__foto');
        window.enviarFotoPerfil = async (uid, arquivo) => { const c = { uid, nome: arquivo.name };
            window.__chamadas.foto.push(c); sessionStorage.setItem('__foto', JSON.stringify(c)); return uid + '/x.webp'; }; }
};
true`;

try {
    // ================= CADASTRO =================
    const carregou = await abrir('cadastro.html', "typeof avaliarSenha === 'function' && typeof montarSeletorFoto === 'function'");
    check('T01', 'cadastro.html carrega os scripts novos sem erro de JS', carregou && excecoes.length === 0, excecoes.join(' | '));
    const temSupabase = await js('Boolean(window.supabaseClient)');
    await js(UTIL);

    check('T02', 'campos novos presentes (CPF, confirmar senha, foto, checklist)',
        await js(`['cpf','confirmar-senha','foto','regras-senha'].every((id) => document.getElementById(id))`));

    await js(`__t.digitar('cpf', '52998224725')`);
    check('T03', 'máscara do CPF enquanto digita', (await js(`document.getElementById('cpf').value`)) === '529.982.247-25');

    await js(`__t.digitar('senha', 'abc')`);
    let regras = await js('__t.regras()');
    check('T04', 'checklist marca o que falta e o que já cumpriu',
        regras.find((r) => r.id === 'tamanho').falhou && regras.find((r) => r.id === 'minuscula').ok, JSON.stringify(regras));

    await js(`__t.digitar('senha', 'Casa#Verde42')`);
    regras = await js('__t.regras()');
    check('T05', 'senha forte: as 5 regras ficam ok', regras.length === 5 && regras.every((r) => r.ok), JSON.stringify(regras));

    await js(`__t.digitar('nome', 'Roberto Silva'); __t.digitar('senha', 'Roberto#2024')`);
    regras = await js('__t.regras()');
    check('T06', 'senha com o próprio nome mostra a regra extra', regras.some((r) => r.id === 'pessoal' && r.falhou), JSON.stringify(regras));

    if (!temSupabase) {
        bloquear('T07-T13', 'envio do formulário', 'supabase-js não carregou do CDN (sem internet?)');
    } else {
        // Formulário vazio: nenhum envio ao servidor e erro em cada campo obrigatório.
        await abrir('cadastro.html', "typeof avaliarSenha === 'function'");
        await js(UTIL);
        await js(`__t.falsificar({ data: {}, error: null }); __t.enviar()`);
        await sleep(200);
        const erros = await js(`({ nome: __t.erro('erro-nome'), email: __t.erro('erro-email'), cpf: __t.erro('erro-cpf'),
            senha: __t.erro('erro-senha'), tipo: __t.erro('erro-tipo'), chamadas: __chamadas.signUp.length })`);
        check('T07', 'formulário vazio: erros por campo e nada enviado',
            erros.nome && erros.email && erros.cpf === 'Informe seu CPF.' && erros.senha && erros.tipo && erros.chamadas === 0, JSON.stringify(erros));

        // Preenche tudo certo e vai estragando um campo por vez.
        const preencher = `__t.digitar('nome', 'Maria Teste'); __t.digitar('email', 'maria.teste@exemplo.com');
            __t.digitar('cpf', '529.982.247-25'); __t.digitar('senha', 'Casa#Verde42'); __t.digitar('confirmar-senha', 'Casa#Verde42');
            document.querySelector('input[name=tipo_usuario][value=cliente]').checked = true;`;

        await js(`${preencher} __t.digitar('cpf', '529.982.247-24'); __t.enviar()`);
        await sleep(200);
        check('T08', 'CPF com dígito errado: erro no campo e nada enviado',
            (await js(`__t.erro('erro-cpf')`)).startsWith('CPF inválido') && (await js('__chamadas.signUp.length')) === 0);

        await js(`${preencher} __t.digitar('confirmar-senha', 'Casa#Verde43'); __t.enviar()`);
        await sleep(200);
        check('T09', 'confirmação diferente: erro no campo e nada enviado',
            (await js(`__t.erro('erro-confirmar-senha')`)).includes('não conferem') && (await js('__chamadas.signUp.length')) === 0);

        await js(`${preencher} __t.digitar('senha', 'senha1234'); __t.digitar('confirmar-senha', 'senha1234'); __t.enviar()`);
        await sleep(200);
        check('T10', 'senha fraca (só minúscula e número): erro e nada enviado',
            (await js(`__t.erro('erro-senha')`)).startsWith('Senha fraca') && (await js('__chamadas.signUp.length')) === 0);

        // ---- DEBT-017 / D12: 8 a 16 caracteres, sem espaço, lista fechada de caracteres ----
        const tentar = async (senha) => {
            await js(`${preencher} __t.digitar('senha', ${JSON.stringify(senha)}); __t.digitar('confirmar-senha', ${JSON.stringify(senha)}); __t.enviar()`);
            await sleep(200);
            return js(`({ erro: __t.erro('erro-senha'), chamadas: __chamadas.signUp.length,
                regras: [...document.querySelectorAll('#regras-senha li')].map((li) => ({ id: li.dataset.regra, falhou: li.classList.contains('falhou') })),
                injetado: document.querySelectorAll('#erro-senha *, #regras-senha li *').length })`);
        };
        let d = await tentar('<script>Ab1#</script>');
        check('T39', 'cadastro: senha com código (<script>) bloqueada, nada enviado e nada injetado na tela',
            d.erro.includes('sem acento') && d.chamadas === 0 && d.injetado === 0 && d.regras.some((x) => x.id === 'caractere' && x.falhou), JSON.stringify(d));
        d = await tentar('Casa #Verde42');
        check('T40', 'cadastro: espaço no meio bloqueado, com a regra "Não use espaço" na lista',
            d.erro.includes('espaço') && d.chamadas === 0 && d.regras.some((x) => x.id === 'espaco' && x.falhou), JSON.stringify(d));
        d = await tentar('Casa#Verde42\u{1F600}');
        check('T41', 'cadastro: emoji bloqueado e nada enviado', d.erro.includes('sem acento') && d.chamadas === 0, JSON.stringify(d));
        d = await tentar('Casa#Verde42Az9!xy');
        check('T42', 'cadastro: 18 caracteres não são cortados; erro "no máximo 16" e nada enviado',
            (await js(`document.getElementById('senha').value.length`)) === 18 && d.erro.includes('no máximo 16') && d.chamadas === 0, JSON.stringify(d));
        check('T43', 'cadastro: lista mostra "De 8 a 16" e os símbolos aceitos; campos com maxlength 32 (sem corte calado em 16)',
            await js(`document.querySelector('#regras-senha li[data-regra=tamanho]').textContent === 'De 8 a 16 caracteres' &&
                document.querySelector('#regras-senha li[data-regra=simbolo]').textContent === 'Um símbolo: ! @ # $ % & * _ - + = ? .' &&
                document.getElementById('senha').maxLength === 32 && document.getElementById('confirmar-senha').maxLength === 32`));

        // O banco recusa o CPF (repetido/ inválido): o Auth devolve o texto genérico, a tela aponta o CPF.
        await js(`__t.falsificar({ data: { user: null, session: null }, error: { message: 'Database error saving new user', status: 500 } })`);
        await js(`${preencher} __t.enviar()`);
        await sleep(300);
        const enviado = await js('__chamadas.signUp[0]');
        check('T11', 'signUp recebe o CPF só com dígitos e a senha forte',
            enviado && enviado.options.data.cpf === '52998224725' && enviado.password === 'Casa#Verde42', JSON.stringify(enviado && enviado.options.data));
        check('T12', 'recusa do banco aparece no campo CPF', (await js(`__t.erro('erro-cpf')`)).includes('CPF'));

        // Foto: arquivo falso com nome .jpg é recusado pela assinatura.
        await js(`__t.escolher('foto', new File(['<script>alert(1)</script>'], 'virus.jpg', { type: 'image/jpeg' }))`);
        await sleep(300);
        check('T13', 'arquivo .jpg que não é imagem é recusado',
            (await js(`__t.erro('erro-foto')`)).startsWith('Formato não aceito') && (await js(`document.getElementById('foto').value`)) === '');

        await js(`(async () => __t.escolher('foto', await __t.png(1200, 800)))()`);
        await sleep(400);
        check('T14', 'foto PNG válida: prévia aparece e sem erro',
            (await js(`!document.getElementById('foto-preview').hidden && __t.erro('erro-foto') === ''`)));

        // Cadastro completo com sessão: envia a foto com o uid novo e segue para a home.
        await js(`__t.falsificar({ data: { user: { id: 'u-123', identities: [{}] }, session: { access_token: 'x' } }, error: null })`);
        await js(`${preencher} __t.enviar()`);
        let caminho = '';
        for (let i = 0; i < 50 && !caminho.endsWith('home-cliente.html'); i++) {
            await sleep(100);
            try { caminho = await js('location.pathname'); } catch { /* navegando */ }
        }
        const foto = JSON.parse(await js(`sessionStorage.getItem('__foto')`) || 'null');
        check('T15', 'com sessão, a foto é enviada com o uid da conta nova', foto && foto.uid === 'u-123' && foto.nome === 'foto.png', JSON.stringify(foto));
        check('T16', 'depois do cadastro vai para a home do cliente', caminho.endsWith('home-cliente.html'), caminho);

        // Redução da foto: 1200x800 -> 512x512 webp, sem os metadados EXIF/GPS do original.
        await abrir('cadastro.html', "typeof prepararFoto === 'function'");
        await js(UTIL);
        const reduzida = await js(`(async () => {
            const original = await __t.jpegComExif();
            const tinhaGps = new TextDecoder('latin1').decode(new Uint8Array(await original.arrayBuffer())).includes('GPS-SEGREDO');
            const { blob, extensao } = await prepararFoto(original);
            const bytes = new TextDecoder('latin1').decode(new Uint8Array(await blob.arrayBuffer()));
            const img = await createImageBitmap(blob);
            return { tinhaGps, temGps: bytes.includes('GPS-SEGREDO'), temExif: bytes.includes('Exif'), extensao, tipo: blob.type,
                     largura: img.width, altura: img.height, tamanho: blob.size,
                     assinaturaOk: detectarTipoImagem(new Uint8Array(await blob.slice(0, 12).arrayBuffer())) === blob.type };
        })()`);
        check('T17', 'foto reduzida para no máximo 512x512 (quadrada)', reduzida.largura <= 512 && reduzida.largura === reduzida.altura, JSON.stringify(reduzida));
        check('T18', 'EXIF/GPS da câmera removidos da foto salva', reduzida.tinhaGps && !reduzida.temGps && !reduzida.temExif, JSON.stringify(reduzida));
        check('T19', 'foto salva cabe no limite do bucket (2 MB) e tem assinatura válida',
            reduzida.tamanho < 2 * 1024 * 1024 && reduzida.assinaturaOk, `${reduzida.tipo}, ${reduzida.tamanho} bytes`);
    }

    // ================= REDEFINIR SENHA =================
    const redef = await abrir('redefinir-senha.html', "typeof avaliarSenha === 'function' && document.getElementById('regras-senha')");
    check('T20', 'redefinir-senha.html carrega com a mesma checklist e sem erro de JS',
        redef && excecoes.length === 0 && (await js(`document.querySelectorAll('#regras-senha li').length`)) === 5, excecoes.join(' | '));

    // ================= LOGIN =================
    // entrar.html (login, US-037) também carrega auth.js, mas sem cpf.js/senha.js/foto-perfil.js: não pode quebrar.
    const login = await abrir('entrar.html', "document.getElementById('login-form') && window.HelpMeAuth");
    check('T22', 'entrar.html (login) continua carregando sem erro de JS', login && excecoes.length === 0, excecoes.join(' | '));
    // DEBT-017: contas antigas podem ter senha com mais de 16 caracteres ou com espaço: o login não aplica a regra nova.
    check('T45', 'login sem limite nem regra de senha (senhas antigas continuam entrando)',
        await js(`document.getElementById('senha').maxLength === -1 && typeof avaliarSenha === 'undefined'`));

    // ================= US-028: REDEFINIR SENHA (critério 4) =================
    // A página abre no modo "pedir link"; aqui o formulário de nova senha é mostrado direto e o
    // updateUser é falso (registra no sessionStorage, porque o sucesso navega para o login).
    const SENHA_FRACA_SERVIDOR = 'Senha fraca: use de 8 a 16 caracteres, com letra maiúscula, minúscula, número e símbolo.';
    const prepararRedefinicao = async (respostaUpdate) => {
        await abrir('redefinir-senha.html', "typeof avaliarSenha === 'function' && window.HelpMeAuth");
        await js(UTIL);
        await js(`(() => {
            sessionStorage.removeItem('__update');
            supabaseClient.auth.updateUser = async (args) => {
                sessionStorage.setItem('__update', JSON.stringify(args)); return ${JSON.stringify(respostaUpdate)}; };
            supabaseClient.auth.signOut = async () => ({ error: null });
            document.getElementById('form-pedir-link').hidden = true;
            document.getElementById('form-nova-senha').hidden = false;
        })()`);
    };
    const enviarRedefinicao = async (nova, confirmacao) => {
        await js(`__t.digitar('nova-senha', ${JSON.stringify(nova)}); __t.digitar('confirmar-senha', ${JSON.stringify(confirmacao)});
                  document.getElementById('form-nova-senha').requestSubmit()`);
        await sleep(300);
    };

    if (!temSupabase) {
        bloquear('T23-T27', 'redefinição e weak_password', 'supabase-js não carregou do CDN (sem internet?)');
    } else {
        await prepararRedefinicao({ data: {}, error: null });
        await enviarRedefinicao('abc', 'abc');
        const regrasRedef = await js(`[...document.querySelectorAll('#regras-senha li')].map((li) => ({ id: li.dataset.regra, ok: li.classList.contains('ok'), falhou: li.classList.contains('falhou') }))`);
        check('T23', 'redefinição: senha fraca bloqueada, lista marca o que falta, nada enviado',
            (await js(`__t.erro('erro-nova-senha')`)).startsWith('Senha fraca') &&
            regrasRedef.find((r) => r.id === 'tamanho').falhou && regrasRedef.find((r) => r.id === 'minuscula').ok &&
            (await js(`sessionStorage.getItem('__update')`)) === null, JSON.stringify(regrasRedef));

        await enviarRedefinicao('Casa#Verde42', 'Casa#Verde43');
        check('T24', 'redefinição: confirmação diferente bloqueada e nada enviado',
            (await js(`__t.erro('erro-confirmar-senha')`)).includes('não conferem') && (await js(`sessionStorage.getItem('__update')`)) === null);

        // DEBT-017: a mesma lista fechada vale na redefinição.
        await enviarRedefinicao('Casa#Verde42"<b>', 'Casa#Verde42"<b>');
        check('T44', 'redefinição: caracteres fora da lista bloqueados e nada enviado',
            (await js(`__t.erro('erro-nova-senha')`)).includes('sem acento') && (await js(`sessionStorage.getItem('__update')`)) === null,
            await js(`__t.erro('erro-nova-senha')`));

        await enviarRedefinicao('Casa#Verde42', 'Casa#Verde42');
        let enviadoRedef = null;
        for (let i = 0; i < 20 && !enviadoRedef; i++) { await sleep(100); try { enviadoRedef = JSON.parse(await js(`sessionStorage.getItem('__update')`) || 'null'); } catch { /* navegando */ } }
        check('T25', 'redefinição: senha forte vai ao updateUser sem alteração', enviadoRedef && enviadoRedef.password === 'Casa#Verde42', JSON.stringify(enviadoRedef));

        // Critério 5: o servidor recusa (política do Supabase Auth) e a tela traduz no campo.
        const respostaFraca = { data: { user: null, session: null }, error: { code: 'weak_password', status: 422, message: 'Password should contain at least one character of each: abcdefghijklmnopqrstuvwxyz, ABCDEFGHIJKLMNOPQRSTUVWXYZ, 0123456789, !@#$%^&*()_+-=[]{};\'\\:"|<>?,./`~.' } };
        await prepararRedefinicao(respostaFraca);
        await enviarRedefinicao('Casa#Verde42', 'Casa#Verde42');
        check('T26', 'redefinição: weak_password do servidor aparece no campo da senha', (await js(`__t.erro('erro-nova-senha')`)) === SENHA_FRACA_SERVIDOR, await js(`__t.erro('erro-nova-senha')`));

        await abrir('cadastro.html', "typeof avaliarSenha === 'function'");
        await js(UTIL);
        await js(`__t.falsificar(${JSON.stringify(respostaFraca)});
            __t.digitar('nome', 'Maria Teste'); __t.digitar('email', 'maria.teste@exemplo.com'); __t.digitar('cpf', '529.982.247-25');
            __t.digitar('senha', 'Casa#Verde42'); __t.digitar('confirmar-senha', 'Casa#Verde42');
            document.querySelector('input[name=tipo_usuario][value=cliente]').checked = true; __t.enviar()`);
        await sleep(300);
        check('T27', 'cadastro: weak_password do servidor aparece no campo da senha', (await js(`__t.erro('erro-senha')`)) === SENHA_FRACA_SERVIDOR, await js(`__t.erro('erro-senha')`));
    }

    // ================= US-028: 360px (critério 7) =================
    await cdp('Emulation.setDeviceMetricsOverride', { width: 360, height: 740, deviceScaleFactor: 2, mobile: true });
    const medir = `(() => {
        const botoes = [...document.querySelectorAll('.btn-mostrar-senha')].filter((b) => b.offsetParent)
            .map((b) => { const r = b.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; });
        return { largura: document.documentElement.scrollWidth, botoes };
    })()`;
    await abrir('cadastro.html', "typeof avaliarSenha === 'function'");
    await js(UTIL);
    await js(`__t.digitar('nome', 'Roberto Silva'); __t.digitar('senha', 'Roberto#2024 ')`); // lista com regras extras
    const m1 = await js(medir);
    check('T28', 'cadastro em 360px: sem rolagem horizontal, com a lista de regras aberta', m1.largura <= 360, JSON.stringify(m1));
    check('T29', 'cadastro: botão "Mostrar" com pelo menos 44×44 px', m1.botoes.length >= 1 && m1.botoes.every((b) => b.w >= 44 && b.h >= 44), JSON.stringify(m1.botoes));
    await abrir('redefinir-senha.html', "typeof avaliarSenha === 'function'");
    await js(`document.getElementById('form-pedir-link').hidden = true; document.getElementById('form-nova-senha').hidden = false`);
    const m2 = await js(medir);
    check('T30', 'redefinição em 360px: sem rolagem horizontal e os dois "Mostrar" com 44×44 px',
        m2.largura <= 360 && m2.botoes.length === 2 && m2.botoes.every((b) => b.w >= 44 && b.h >= 44), JSON.stringify(m2));
    await cdp('Emulation.clearDeviceMetricsOverride');

    // ================= MEU PERFIL =================
    // Sem sessão: precisa só carregar sem quebrar e mandar para o login.
    await cdp('Page.navigate', { url: `${BASE}/meu-perfil.html` });
    excecoes.length = 0;
    let destino = '';
    for (let i = 0; i < 50; i++) { await sleep(100); try { destino = await js('location.pathname + location.search'); } catch { /* navegando */ } if (destino.startsWith('/entrar.html')) break; }
    check('T21', 'meu-perfil.html sem sessão: sem erro de JS e vai ao login com voltar',
        destino === '/entrar.html?voltar=meu-perfil.html' && excecoes.length === 0, destino + ' ' + excecoes.join(' | '));

    // ================= US-029: CPF EM "MEU PERFIL" E "COMPLETAR PERFIL" =================
    // Banco FALSO injetado antes dos scripts da página (bancoFalso): sessão, papel, meu_cpf_mascarado e
    // as recusas do banco com o `details` que o PostgREST manda de verdade (linha com CPF e telefone).
    // O console é capturado para provar que CPF e telefone não vazam (critério 9).
    const CPF = '52998224725';
    const MASCARADO = '***.982.247-**';
    async function comBancoFalso(cfg, pagina) {
        const { identifier } = await cdp('Page.addScriptToEvaluateOnNewDocument', { source: bancoFalso(cfg) });
        try {
            return await abrir(pagina, "document.getElementById('form-perfil') && !document.getElementById('form-perfil').hidden");
        } finally {
            await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier });
        }
    }
    const estadoCpf = () => js(`({
        leitura: !document.getElementById('grupo-cpf-leitura').hidden, campo: !document.getElementById('grupo-cpf').hidden,
        mascarado: document.getElementById('perfil-cpf').textContent, erro: (() => { const p = document.getElementById('erro-cpf'); return p.hidden ? '' : p.textContent; })(),
        updates: window.__fake.updates, logs: window.__logs })`);
    const semVazamento = (logs) => !logs.some((l) => l.includes(CPF) || l.includes('99999-0000'));
    const enviarPerfil = async (cpfDigitado) => {
        await js(`(() => { const c = document.getElementById('cpf'); c.value = ${JSON.stringify(cpfDigitado)};
            c.dispatchEvent(new Event('input', { bubbles: true })); document.getElementById('form-perfil').requestSubmit(); })()`);
        await sleep(500);
    };

    if (!temSupabase) {
        bloquear('T31-T38', 'CPF nos perfis', 'supabase-js não carregou do CDN (sem internet?)');
    } else {
        // --- Meu perfil (cliente) ---
        const okCliente = await comBancoFalso({ papel: 'cliente', cpf: null }, 'meu-perfil.html');
        let e = await estadoCpf();
        check('T31', 'meu perfil, conta antiga sem CPF: campo para informar, sem leitura', okCliente && e.campo && !e.leitura && excecoes.length === 0, JSON.stringify(e) + excecoes.join(' | '));

        await enviarPerfil('529.982.247-24');
        e = await estadoCpf();
        check('T32', 'meu perfil: CPF inválido fica no campo e não vai ao banco',
            e.erro.startsWith('CPF inválido') && !e.updates.some((u) => 'cpf' in u), JSON.stringify(e));

        await enviarPerfil('529.982.247-25');
        e = await estadoCpf();
        check('T33', 'meu perfil: CPF válido vai só com dígitos e o campo vira o CPF mascarado',
            e.updates.some((u) => u.cpf === CPF) && e.leitura && !e.campo && e.mascarado === MASCARADO, JSON.stringify(e));

        await comBancoFalso({ papel: 'cliente', cpf: null, falharCpf: '23505' }, 'meu-perfil.html');
        await enviarPerfil('529.982.247-25');
        e = await estadoCpf();
        check('T34', 'meu perfil: CPF de outra conta (23505) no campo, sem CPF nem telefone no console',
            e.erro.includes('outra conta') && semVazamento(e.logs) && e.logs.some((l) => l.includes('23505')), JSON.stringify(e));

        await comBancoFalso({ papel: 'cliente', cpf: CPF }, 'meu-perfil.html');
        e = await estadoCpf();
        check('T35', 'meu perfil, conta com CPF: só o mascarado, sem campo', e.leitura && !e.campo && e.mascarado === MASCARADO, JSON.stringify(e));

        // --- Completar perfil (profissional) ---
        const okProf = await comBancoFalso({ papel: 'profissional', cpf: CPF }, 'completar-perfil.html');
        e = await estadoCpf();
        check('T36', 'completar perfil, conta com CPF: só o mascarado, sem campo',
            okProf && e.leitura && !e.campo && e.mascarado === MASCARADO && excecoes.length === 0, JSON.stringify(e) + excecoes.join(' | '));

        await comBancoFalso({ papel: 'profissional', cpf: null }, 'completar-perfil.html');
        await enviarPerfil('529.982.247-25');
        e = await estadoCpf();
        const ordem = e.updates.map((u) => (u.tabela === 'profissionais' ? 'perfil' : ('cpf' in u ? 'cpf' : 'outro')));
        check('T37', 'completar perfil, conta antiga: CPF gravado ANTES do perfil e vira mascarado',
            ordem[0] === 'cpf' && ordem.includes('perfil') && e.updates[0].cpf === CPF && e.leitura && e.mascarado === MASCARADO, JSON.stringify({ ordem, e }));

        await comBancoFalso({ papel: 'profissional', cpf: null, falharCpf: '23514' }, 'completar-perfil.html');
        await enviarPerfil('529.982.247-25');
        e = await estadoCpf();
        check('T38', 'completar perfil: CPF recusado (23514) no campo, perfil não gravado, sem CPF nem telefone no console',
            e.erro.startsWith('CPF inválido') && !e.updates.some((u) => u.tabela === 'profissionais') && semVazamento(e.logs), JSON.stringify(e));
    }
} catch (erro) {
    check('T99', 'execução do roteiro', false, erro.message);
} finally {
    console.log(`\n${passou} passaram, ${falhou} falharam, ${bloqueado} bloqueados`);
    ws.close();
    nav.kill();
    servidor.close();
    await sleep(300);
    await rm(perfil, { recursive: true, force: true }).catch(() => {});
    process.exit(falhou ? 1 : 0);
}
