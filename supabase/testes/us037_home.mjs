// TESTE DE TELA — US-037: home de apresentação no index.html e login em entrar.html.
// Sem rede e sem login: o Supabase é simulado no Chrome/Edge sem janela (domínio Fetch do CDP), como nos outros
// testes de tela. Confere o login no endereço novo, o repasse dos links antigos do index.html, os links "Entrar"
// do app e (TASK-002 em diante) a home.
// Uso: node supabase/testes/us037_home.mjs   (NAVEGADOR=<caminho> para outro Chrome/Edge)
import { createServer } from 'node:http';
import { readFile, mkdtemp } from 'node:fs/promises';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, normalize, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'helpme-app');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAVEGADOR = process.env.NAVEGADOR || ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => existsSync(p));
if (!NAVEGADOR) { console.error('Chrome/Edge não encontrado: defina NAVEGADOR.'); process.exit(2); }
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.png': 'image/png' };
const servidor = createServer(async (req, res) => {
    const caminho = normalize(join(APP, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
    if (!caminho.startsWith(APP)) { res.writeHead(403).end(); return; }
    try { const b = await readFile(caminho); res.writeHead(200, { 'content-type': TIPOS[extname(caminho)] || 'application/octet-stream' }).end(b); }
    catch { res.writeHead(404).end(); }
});
await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${servidor.address().port}`;

const PORTA = 9800 + Math.floor(Math.random() * 100);
const nav = spawn(NAVEGADOR, ['--headless=new', `--remote-debugging-port=${PORTA}`, `--user-data-dir=${await mkdtemp(join(tmpdir(), 'u37-'))}`,
    '--no-first-run', 'about:blank'], { stdio: 'ignore' });
let alvo = null;
for (let i = 0; i < 50 && !alvo; i++) { await sleep(200); try { alvo = (await (await fetch(`http://127.0.0.1:${PORTA}/json/list`)).json()).find((t) => t.type === 'page'); } catch {} }
const ws = new WebSocket(alvo.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let prox = 0; const pend = new Map(); const excecoes = []; const chamadas = [];
// cenario.categorias / cenario.view: linhas devolvidas; cenario.falhar: endpoints que respondem 500
let cenario = {};
const CATEGORIAS = [
    { id: 1, slug: 'encanador', nome: 'Encanador', descricao: 'Vazamentos e instalações', sigla: 'EN', cor: '#2a7a5a', ativa: true },
    { id: 2, slug: 'eletricista', nome: 'Eletricista', descricao: 'Tomadas, fiação e disjuntores', sigla: 'EL', cor: '#b0502a', ativa: true },
    { id: 3, slug: 'pintor', nome: 'Pintor', descricao: 'Pintura de paredes e fachadas', sigla: 'PI', cor: '#3d5a8a', ativa: true }];
const CORS = [{ name: 'Access-Control-Allow-Origin', value: '*' }, { name: 'Access-Control-Allow-Headers', value: '*' },
    { name: 'Access-Control-Allow-Methods', value: '*' }, { name: 'Content-Type', value: 'application/json' }];
ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) { const { ok, falha } = pend.get(m.id); pend.delete(m.id); m.error ? falha(new Error(m.error.message)) : ok(m.result); return; }
    if (m.method === 'Runtime.exceptionThrown') excecoes.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Fetch.requestPaused') {
        const { requestId, request } = m.params;
        const u = new URL(request.url);
        let corpo = '[]', status = 200;
        if (request.method === 'OPTIONS') { status = 204; corpo = ''; }
        else {
            chamadas.push(u.pathname + u.search);
            const falhar = (cenario.falhar || []).some((f) => u.pathname.endsWith(f));
            if (falhar) { status = 500; corpo = JSON.stringify({ code: 'XX000', message: 'falha', details: null, hint: null }); }
            else if (u.pathname.endsWith('/categorias')) corpo = JSON.stringify(cenario.categorias ?? CATEGORIAS);
            else if (u.pathname.endsWith('/profissionais_publicos')) corpo = JSON.stringify(cenario.view ?? []);
            else if (u.pathname.endsWith('/usuarios')) corpo = JSON.stringify(cenario.usuario ? [cenario.usuario] : []);
            else if (u.pathname.endsWith('/rpc/eh_admin')) corpo = 'false';
            else if (u.pathname.endsWith('/rpc/meu_telefone')) corpo = 'null';
            else if (u.pathname.includes('/auth/v1/')) { status = 401; corpo = JSON.stringify({ code: 401, msg: 'invalid' }); }
        }
        const acc = Object.entries(request.headers).find(([k]) => k.toLowerCase() === 'accept')?.[1] || '';
        if (acc.includes('vnd.pgrst.object') && corpo.startsWith('[')) corpo = JSON.stringify(JSON.parse(corpo)[0] ?? null);
        cdp('Fetch.fulfillRequest', { requestId, responseCode: status, responseHeaders: CORS, body: Buffer.from(corpo).toString('base64') }).catch(() => {});
    }
};
const cdp = (method, params = {}) => new Promise((ok, falha) => { const id = ++prox; pend.set(id, { ok, falha }); ws.send(JSON.stringify({ id, method, params })); });
await cdp('Runtime.enable'); await cdp('Page.enable');
await cdp('Fetch.enable', { patterns: [{ urlPattern: '*supabase.co/*' }] });
// Guarda o endereço com que cada documento nasceu, antes de qualquer script da página (o supabase-js limpa o #).
await cdp('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__urlInicial = location.href;' });
const js = async (c) => { const r = await cdp('Runtime.evaluate', { expression: c, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.text); return r.result.value; };
async function abrir(pagina, quando) {
    excecoes.length = 0; chamadas.length = 0;
    await cdp('Page.navigate', { url: `${BASE}/${pagina}` });
    for (let i = 0; i < 80; i++) { await sleep(100); try { if (await js(`document.readyState==='complete' && (${quando})`)) return true; } catch {} }
    return false;
}
let passou = 0, falhou = 0;
const check = (id, nome, ok, det = '') => { ok ? passou++ : falhou++; console.log(`${ok ? 'PASSOU' : 'FALHOU'} ${id} ${nome}${ok ? '' : '  -> ' + det}`); };
const PAGINAS = readdirSync(APP).filter((f) => f.endsWith('.html')).sort();
const fonte = (arq) => readFileSync(join(APP, arq), 'utf8');

try {
    // ===== TASK-001: login em entrar.html =====
    const okLogin = await abrir('entrar.html', `!!document.getElementById('login-form') && typeof PAGINA_LOGIN !== 'undefined'`);
    const login = okLogin ? await js(`({ titulo: document.title, pagina: PAGINA_LOGIN, h1: document.querySelector('h1')?.textContent.trim() })`) : null;
    check('L1', 'entrar.html tem o formulário de login, PAGINA_LOGIN = entrar.html e nenhum erro de JS',
        okLogin && login.pagina === 'entrar.html' && excecoes.length === 0, JSON.stringify(login) + ' ' + excecoes.join(' | '));

    await abrir('entrar.html?senha=redefinida', `!document.getElementById('login-mensagem').hidden`);
    const l2 = await js(`document.getElementById('login-mensagem')?.textContent || ''`);
    check('L2', 'entrar.html?senha=redefinida mostra o aviso de senha alterada', /Senha alterada/.test(l2), l2);

    // Repasse do index.html: mesma query e mesmo #, com replace (sem entrada nova no histórico)
    const repasses = [
        ['index.html?confirmado=1', 'entrar.html?confirmado=1'],
        ['index.html?senha=redefinida', 'entrar.html?senha=redefinida'],
        ['index.html?voltar=meu-perfil.html', 'entrar.html?voltar=meu-perfil.html'],
        ['index.html#access_token=abc&type=signup', 'entrar.html#access_token=abc&type=signup'],
        ['index.html#error=access_denied&error_code=otp_expired', 'entrar.html#error=access_denied&error_code=otp_expired']];
    const r3 = [];
    for (const [de, para] of repasses) {
        await abrir('cadastro.html', 'true');
        const antes = await js('navigation.currentEntry.index');
        await abrir(de, `location.pathname.endsWith('/entrar.html')`);
        const r = await js(`({ url: window.__urlInicial, indice: navigation.currentEntry.index })`);
        if (r.url !== `${BASE}/${para}` || r.indice !== antes + 1) r3.push(`${de} -> ${r.url} (índice ${r.indice}, antes ${antes})`);
    }
    check('L3', 'links antigos do index.html vão para entrar.html com a mesma query e o mesmo #, sem entrada a mais no histórico', r3.length === 0, r3.join(' || '));

    await abrir('index.html', 'true');
    await sleep(300);
    const l4 = await js('location.pathname');
    check('L4', 'index.html sem esses parâmetros não redireciona', l4 === '/index.html', l4);

    // Links "Entrar"/"Sair" do HTML (sem JS) e convite das avaliações
    await cdp('Emulation.setScriptExecutionDisabled', { value: true });
    const errados = [];
    for (const p of PAGINAS) {
        await abrir(p, 'true');
        const r = await js(`[...document.querySelectorAll('a')].filter((a) => /^(Entrar|Sair)$/.test(a.textContent.trim()) || a.id === 'link-entrar-avaliacoes' || a.id === 'link-login')
            .map((a) => a.getAttribute('href')).filter((h) => !/^entrar\\.html(\\?|$)/.test(h))`);
        if (r.length) errados.push(`${p}: ${r.join(', ')}`);
    }
    await cdp('Emulation.setScriptExecutionDisabled', { value: false });
    check('L5', 'todo link "Entrar" do app aponta para entrar.html', errados.length === 0, errados.join(' || '));

    // Retornos do Supabase Auth e da redefinição apontam para entrar.html (fonte)
    const auth = fonte('js/telas/auth.js'); const redef = fonte('js/telas/redefinir-senha.js');
    check('L6', "emailRedirectTo = entrar.html?confirmado=1 e fim da redefinição = entrar.html?senha=redefinida",
        auth.includes("new URL('entrar.html?confirmado=1'") && !auth.includes("'index.html?confirmado=1'")
        && redef.includes("'entrar.html?senha=redefinida'") && !redef.includes("'index.html?senha=redefinida'"));
} finally {
    console.log(`\n${passou} passaram, ${falhou} falharam`);
    process.exitCode = falhou ? 1 : 0;
    ws.close(); nav.kill(); servidor.close();
}
