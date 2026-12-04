// TESTE DE TELA — EPIC-009 / US-036: base visual (marca, fontes, tema e barra de topo) nas 20 páginas.
// Sem rede e sem login: o Supabase é simulado no Chrome/Edge sem janela (domínio Fetch do CDP), como nos outros
// testes de tela. A primeira passada abre cada página com o JS desligado, para não cair no redirecionamento
// de login e ver a marcação que vale para todos (inclusive sem JS).
// Uso: node supabase/testes/epic009_telas.mjs   (NAVEGADOR=<caminho> para outro Chrome/Edge)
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
const nav = spawn(NAVEGADOR, ['--headless=new', `--remote-debugging-port=${PORTA}`, `--user-data-dir=${await mkdtemp(join(tmpdir(), 'e9-'))}`,
    '--no-first-run', 'about:blank'], { stdio: 'ignore' });
let alvo = null;
for (let i = 0; i < 50 && !alvo; i++) { await sleep(200); try { alvo = (await (await fetch(`http://127.0.0.1:${PORTA}/json/list`)).json()).find((t) => t.type === 'page'); } catch {} }
const ws = new WebSocket(alvo.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let prox = 0; const pend = new Map(); const excecoes = []; const chamadas = [];
let cenario = {};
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
            chamadas.push(u.pathname);
            if (u.pathname.endsWith('/categorias')) corpo = JSON.stringify([{ slug: 'encanador', nome: 'Encanador', descricao: 'x', sigla: 'EN', cor: '#2a7', ativa: true }]);
            else if (u.pathname.endsWith('/profissionais_publicos')) corpo = JSON.stringify(cenario.view);
            else if (u.pathname.endsWith('/rpc/avaliacoes_do_profissional')) { corpo = JSON.stringify(cenario.rpc ?? []); if (cenario.rpcStatus) status = cenario.rpcStatus; }
        }
        // Single row (maybeSingle) pede objeto: o PostgREST devolve objeto com Accept vnd.pgrst.object
        const acc = Object.entries(request.headers).find(([k]) => k.toLowerCase() === 'accept')?.[1] || '';
        if (acc.includes('vnd.pgrst.object') && corpo.startsWith('[')) corpo = JSON.stringify(JSON.parse(corpo)[0] ?? null);
        cdp('Fetch.fulfillRequest', { requestId, responseCode: status, responseHeaders: CORS, body: Buffer.from(corpo).toString('base64') }).catch(() => {});
    }
};
const cdp = (method, params = {}) => new Promise((ok, falha) => { const id = ++prox; pend.set(id, { ok, falha }); ws.send(JSON.stringify({ id, method, params })); });
await cdp('Runtime.enable'); await cdp('Page.enable');
await cdp('Fetch.enable', { patterns: [{ urlPattern: '*supabase.co/*' }] });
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

try {
    // ===== Marca, ícone e fontes (Task 2), com o JS desligado =====
    await cdp('Emulation.setScriptExecutionDisabled', { value: true });
    const sem = { icone: [], marca: [], corpo: [], titulo: [], jakarta: [] };
    for (const p of PAGINAS) {
        await abrir(p, 'true');
        const r = await js(`(() => {
            const m = document.querySelector('.marca');
            const h1 = document.querySelector('h1');
            return { icone: !!document.querySelector('link[rel=icon][href$="icone.svg"]'),
                marca: !!m && m.textContent.trim() === 'helpme.' && !!m.getAttribute('aria-label'),
                corpo: getComputedStyle(document.body).fontFamily,
                titulo: h1 ? getComputedStyle(h1).fontFamily : null };
        })()`);
        if (!r.icone) sem.icone.push(p);
        if (!r.marca) sem.marca.push(p);
        if (!/^"?Figtree/.test(r.corpo)) sem.corpo.push(`${p}(${r.corpo.slice(0, 20)})`);
        if (r.titulo !== null && !/^"Bricolage Grotesque"/.test(r.titulo)) sem.titulo.push(`${p}(${r.titulo.slice(0, 20)})`);
        if (/Plus\+?\s?Jakarta/i.test(readFileSync(join(APP, p), 'utf8'))) sem.jakarta.push(p);
    }
    await cdp('Emulation.setScriptExecutionDisabled', { value: false });
    check('T01', `favicon icone.svg nas ${PAGINAS.length} páginas`, PAGINAS.length === 20 && sem.icone.length === 0, sem.icone.join(' '));
    check('T02', 'marca "helpme." com aria-label em todas', sem.marca.length === 0, sem.marca.join(' '));
    check('T03', 'texto em Figtree e h1 em Bricolage Grotesque', sem.corpo.length === 0 && sem.titulo.length === 0, [...sem.corpo, ...sem.titulo].join(' '));
    check('T04', 'nenhuma referência a Plus Jakarta no HTML', sem.jakarta.length === 0, sem.jakarta.join(' '));
    const svg = existsSync(join(APP, 'assets', 'img', 'icone.svg')) ? readFileSync(join(APP, 'assets', 'img', 'icone.svg'), 'utf8') : '';
    check('T05', 'icone.svg existe e é desenhado em caminho (sem <text)', svg.includes('<path') && !svg.includes('<text'), svg ? 'tem <text' : 'arquivo ausente');

    // ===== Tema claro/escuro (Task 3) =====
    // Grava o tema no instante em que o <body> aparece: se já estiver lá, foi aplicado no <head> (sem piscar).
    await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `new MutationObserver((_, o) => {
        if (document.body) { window.__temaNoBody = document.documentElement.dataset.tema || null; o.disconnect(); }
    }).observe(document, { childList: true, subtree: true });` });
    const sistema = (escuro) => cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: escuro ? 'dark' : 'light' }] });
    const limpar = async () => { await abrir('index.html', 'true'); await js('localStorage.clear()'); };

    await sistema(true); await limpar();
    const t6 = [];
    for (const p of ['index.html', 'home-cliente.html']) { await abrir(p, 'true'); t6.push(await js('window.__temaNoBody')); }
    check('T06', 'sem escolha salva, segue o sistema (escuro) já no <head>', t6.every((t) => t === 'escuro'), JSON.stringify(t6));

    await js(`localStorage.setItem('helpme-tema', 'azul')`);
    await sistema(false);
    await abrir('index.html', 'true');
    const t7 = await js('document.documentElement.dataset.tema');
    check('T07', 'valor salvo inválido: segue o sistema, sem exceção', t7 === 'claro' && excecoes.length === 0, `${t7} | ${excecoes.join(' | ')}`);

    await limpar(); await abrir('index.html', `!!document.querySelector('[data-tema-botao][aria-label]')`);
    const antes = await js(`({ tema: document.documentElement.dataset.tema, rotulo: document.querySelector('[data-tema-botao]')?.getAttribute('aria-label') })`);
    await js(`document.querySelector('[data-tema-botao]')?.click()`);
    const depois = await js(`({ tema: document.documentElement.dataset.tema, rotulo: document.querySelector('[data-tema-botao]')?.getAttribute('aria-label'),
        pressionado: document.querySelector('[data-tema-botao]')?.getAttribute('aria-pressed'), salvo: localStorage.getItem('helpme-tema') })`);
    await abrir('cadastro.html', 'true');
    const outra = await js('document.documentElement.dataset.tema');
    check('T08', 'botão troca o tema, o rótulo e salva; vale na próxima tela',
        antes.tema === 'claro' && antes.rotulo === 'Mudar para o tema escuro' && depois.tema === 'escuro' && depois.rotulo === 'Mudar para o tema claro'
        && depois.pressionado === 'true' && depois.salvo === 'escuro' && outra === 'escuro', JSON.stringify({ antes, depois, outra }));
    const fundo = await js('getComputedStyle(document.body).backgroundColor');
    check('T08b', 'fundo do body no escuro é #171815', fundo === 'rgb(23, 24, 21)', fundo);
    await limpar(); await sistema(false);
} finally {
    console.log(`
${passou} passaram, ${falhou} falharam`);
    process.exitCode = falhou ? 1 : 0;
    ws.close(); nav.kill(); servidor.close();
}
