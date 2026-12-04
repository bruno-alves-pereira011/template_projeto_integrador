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
            else if (u.pathname.endsWith('/profissionais_publicos')) corpo = JSON.stringify(cenario.view ?? []);
            else if (u.pathname.endsWith('/rpc/avaliacoes_do_profissional')) { corpo = JSON.stringify(cenario.rpc ?? []); if (cenario.rpcStatus) status = cenario.rpcStatus; }
            // Task 4: papel de quem está logado (lerPapel em sessao.js)
            else if (u.pathname.endsWith('/usuarios')) corpo = JSON.stringify(cenario.usuario ? [cenario.usuario] : []);
            else if (u.pathname.endsWith('/rpc/eh_admin')) corpo = 'false';
            else if (u.pathname.endsWith('/rpc/meu_telefone')) corpo = 'null';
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
    check('T01', `favicon icone.svg nas ${PAGINAS.length} páginas`, PAGINAS.length === 21 && sem.icone.length === 0, sem.icone.join(' '));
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

    // ===== Barra de topo, menu ☰ e abas do logado (Task 4) =====
    const DIRETORIO = ['home-cliente.html', 'profissionais.html?categoria=encanador', 'profissional.html?id=x', 'contratacoes.html'];
    const tela = (largura) => cdp('Emulation.setDeviceMetricsOverride', { width: largura, height: 740, deviceScaleFactor: 1, mobile: largura < 800 });
    const tecla = async (key, code, vk, shift = false) => {
        for (const type of ['rawKeyDown', 'keyUp']) await cdp('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: vk, modifiers: shift ? 8 : 0 });
    };
    const menuLido = `({ links: [...document.querySelectorAll('[data-menu-papel] .menu-item')].map((a) => a.textContent.trim()),
        conta: [...document.querySelectorAll('[data-menu-conta] a, a[data-menu-conta]')].map((a) => [a.textContent.trim(), a.getAttribute('href')]),
        sidebar: !!document.querySelector('.sidebar'), topo: !!document.querySelector('header.topo [data-menu-papel]') })`;
    // Menu montado: o visitante ganha "Cadastrar-se"; o logado, mais de um link.
    const menuPronto = `!!document.querySelector('[data-menu-conta] a[href="cadastro.html"]') || document.querySelectorAll('[data-menu-papel] .menu-item').length > 1`;

    // T09: visitante nas 4 páginas de diretório
    cenario = { view: [] };
    await tela(1280);
    const t9 = [];
    for (const p of DIRETORIO) {
        if (p === 'contratacoes.html') continue; // exige login: coberta pelo T11 e pelo T12
        await abrir(p, menuPronto);
        const r = await js(menuLido);
        const ok = r.topo && !r.sidebar && r.links.join('|') === 'Início|Serviços|Sobre nós'
            && JSON.stringify(r.conta) === JSON.stringify([['Entrar', 'entrar.html'], ['Cadastrar-se', 'cadastro.html']]) && excecoes.length === 0;
        if (!ok) t9.push(`${p}: ${JSON.stringify(r)} ${excecoes.join(' | ')}`);
    }
    check('T09', 'visitante: barra de topo com Início · Serviços · Sobre nós, Entrar e Cadastrar-se, sem barra lateral', t9.length === 0, t9.join(' || '));

    // T09b: sem JS, fica o fallback do HTML (marca, Início e Entrar) na barra de topo
    await cdp('Emulation.setScriptExecutionDisabled', { value: true });
    const t9b = [];
    for (const p of DIRETORIO) {
        await abrir(p, 'true');
        const r = await js(`({ marca: !!document.querySelector('header.topo .marca'), ...${menuLido} })`);
        if (!(r.topo && r.marca && r.links.join('|') === 'Início' && r.conta.some(([t, h]) => t === 'Entrar' && h === 'entrar.html'))) t9b.push(`${p}: ${JSON.stringify(r)}`);
    }
    await cdp('Emulation.setScriptExecutionDisabled', { value: false });
    check('T09b', 'sem JS: barra de topo com a marca, Início e Entrar', t9b.length === 0, t9b.join(' || '));

    // T09c: Supabase fora do ar (biblioteca não carrega): página abre sem exceção e com Entrar
    await cdp('Network.enable');
    await cdp('Network.setBlockedURLs', { urls: ['*supabase-js*'] });
    await abrir('home-cliente.html', `!!document.querySelector('[data-menu-conta]')`);
    await sleep(300);
    const t9c = await js(menuLido);
    await cdp('Network.setBlockedURLs', { urls: [] });
    check('T09c', 'Supabase fora do ar: barra de topo com Entrar e sem exceção',
        t9c.topo && t9c.conta.some(([t]) => t === 'Entrar') && excecoes.length === 0, `${JSON.stringify(t9c)} ${excecoes.join(' | ')}`);

    // T10: menu ☰ no celular (visitante), por teclado
    await tela(360);
    await abrir('home-cliente.html', menuPronto);
    const visivel = (sel) => `(() => { const e = document.querySelector('${sel}'); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; })()`;
    const fechado = await js(`({ links: ${visivel('.topo-links')}, botao: ${visivel('[data-menu-abrir]')}, exp: document.querySelector('[data-menu-abrir]')?.getAttribute('aria-expanded') })`);
    await js(`document.querySelector('[data-menu-abrir]')?.focus(); document.querySelector('[data-menu-abrir]')?.click()`);
    await sleep(150);
    const aberto = await js(`({ links: ${visivel('.topo-links')}, exp: document.querySelector('[data-menu-abrir]')?.getAttribute('aria-expanded') })`);
    let fugiu = '';
    for (let i = 0; i < 10; i++) {
        await tecla('Tab', 'Tab', 9, i % 3 === 2);
        const dentro = await js(`!!document.activeElement.closest('.topo') && document.activeElement !== document.body`);
        if (!dentro) { fugiu = await js('document.activeElement.outerHTML.slice(0, 80)'); break; }
    }
    await tecla('Escape', 'Escape', 27);
    await sleep(150);
    const depoisEsc = await js(`({ exp: document.querySelector('[data-menu-abrir]')?.getAttribute('aria-expanded'), foco: !!document.activeElement?.hasAttribute('data-menu-abrir'), links: ${visivel('.topo-links')} })`);
    check('T10', 'celular: ☰ abre, Tab fica preso no menu, Esc fecha e devolve o foco',
        !fechado.links && fechado.botao && fechado.exp === 'false' && aberto.links && aberto.exp === 'true' && !fugiu
        && depoisEsc.exp === 'false' && depoisEsc.foco && !depoisEsc.links, JSON.stringify({ fechado, aberto, fugiu, depoisEsc }));

    // T11: cliente logado no celular: abas fixas embaixo, sem cobrir o conteúdo, sem ☰
    const UID = '11111111-2222-4333-8444-555555555555';
    const agora = Math.floor(Date.now() / 1000);
    const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
    const token = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: UID, role: 'authenticated', exp: agora + 3600 })}.x`;
    const sessaoFalsa = JSON.stringify({ access_token: token, token_type: 'bearer', expires_in: 3600, expires_at: agora + 3600, refresh_token: 'r',
        user: { id: UID, aud: 'authenticated', role: 'authenticated', email: 'ana@teste.com' } });
    await abrir('home-cliente.html', 'true');
    await js(`localStorage.setItem('sb-btjjbtjxcbvswgezpwgc-auth-token', ${JSON.stringify(sessaoFalsa)})`);
    cenario = { view: [], usuario: { id: UID, nome: 'Ana Teste', tipo_usuario: 'cliente' } };
    await abrir('home-cliente.html', `document.querySelectorAll('[data-menu-papel] .menu-item').length >= 3`);
    await sleep(200);
    const t11 = await js(`(() => {
        const nav = document.querySelector('[data-menu-papel]'); const r = nav.getBoundingClientRect(); const cs = getComputedStyle(nav);
        const main = document.querySelector('main'); const ultimo = main.lastElementChild.getBoundingClientRect();
        window.scrollTo(0, document.documentElement.scrollHeight);
        const fim = main.lastElementChild.getBoundingClientRect(); const barra = nav.getBoundingClientRect();
        const ab = document.querySelector('[data-menu-abrir]');
        return { comAbas: document.body.classList.contains('com-abas'), fixa: cs.position === 'fixed', embaixo: Math.round(barra.bottom) === innerHeight,
            altura: Math.round(r.height), menor: Math.min(...[...nav.querySelectorAll('.menu-item')].map((a) => a.getBoundingClientRect().height)),
            coberto: fim.bottom > barra.top + 1, botaoMenu: !!ab && ab.getBoundingClientRect().width > 0,
            sair: !!document.getElementById('btn-sair'), links: [...nav.querySelectorAll('.menu-item')].map((a) => a.textContent.trim()) };
    })()`);
    check('T11', 'cliente no celular: abas fixas embaixo (≥ 44px), sem cobrir o fim do conteúdo, sem ☰, com Sair',
        t11.comAbas && t11.fixa && t11.embaixo && t11.menor >= 44 && !t11.coberto && !t11.botaoMenu && t11.sair, JSON.stringify(t11) + ' ' + excecoes.join(' | '));
    await js('localStorage.clear()');
    cenario = { view: [] };

    // T12: sem rolagem horizontal e alvos ≥ 44px, nos dois temas, em 360px e 1280px
    const medir = `(() => {
        const pequenos = [...document.querySelectorAll('button, a.btn, a.menu-item, .botao-tema')].filter((e) => {
            const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
            return r.width > 1 && r.height > 1 && cs.visibility !== 'hidden' && r.height < 44;
        }).map((e) => (e.id || e.className || e.tagName) + ':' + Math.round(e.getBoundingClientRect().height));
        return { larga: document.documentElement.scrollWidth > innerWidth, pequenos };
    })()`;
    const PAGINAS_T12 = [...DIRETORIO, 'index.html', 'entrar.html', 'cadastro.html', 'servico-andamento.html?id=x', 'admin.html'];
    const t12 = [];
    for (const tema of ['claro', 'escuro']) {
        for (const largura of [360, 1280]) {
            await tela(largura);
            // Sem JS: a marcação de todas as páginas (as que exigem login não redirecionam)
            await cdp('Emulation.setScriptExecutionDisabled', { value: true });
            for (const p of PAGINAS_T12) {
                await abrir(p, 'true');
                await js(`document.documentElement.dataset.tema = '${tema}'`);
                const r = await js(medir);
                if (r.larga || r.pequenos.length) t12.push(`${tema}/${largura}/sem JS/${p}: ${r.larga ? 'rolagem horizontal ' : ''}${r.pequenos.join(' ')}`);
            }
            await cdp('Emulation.setScriptExecutionDisabled', { value: false });
            // Com JS, visitante: o menu montado pelo navegacao.js
            await js(`localStorage.setItem('helpme-tema', '${tema}')`);
            for (const p of DIRETORIO.slice(0, 3)) {
                await abrir(p, menuPronto);
                const r = await js(medir);
                if (r.larga || r.pequenos.length) t12.push(`${tema}/${largura}/JS/${p}: ${r.larga ? 'rolagem horizontal ' : ''}${r.pequenos.join(' ')}`);
            }
        }
    }
    await js('localStorage.clear()');
    await cdp('Emulation.clearDeviceMetricsOverride');
    check('T12', 'sem rolagem horizontal e alvos ≥ 44px (2 temas × 360/1280px)', t12.length === 0, t12.join(' || '));

    // ===== Capturas para o PR (Task 5): CAPTURAS=1 node supabase/testes/epic009_telas.mjs =====
    // CAPTURAS_PREFIXO (padrão "depois") e CAPTURAS_DIR (padrão docs/tasks/capturas_US-036) mudam o nome e a pasta.
    if (process.env.CAPTURAS) {
        const { mkdirSync, writeFileSync } = await import('node:fs');
        const pasta = process.env.CAPTURAS_DIR || join(APP, '..', 'docs', 'tasks', 'capturas_US-036');
        const prefixo = process.env.CAPTURAS_PREFIXO || 'depois';
        mkdirSync(pasta, { recursive: true });
        const capturar = async (nome) => {
            await sleep(400); // fontes e transições
            const { data } = await cdp('Page.captureScreenshot', { format: 'png' });
            writeFileSync(join(pasta, `${prefixo}_${nome}.png`), Buffer.from(data, 'base64'));
        };
        const PROF = { id: UID, nome: 'João Encanador', whatsapp: '27999990000', telefone: '(27) 99999-0000', cidade: 'Serra', bairro: 'Centro',
            descricao: 'Faço reparos hidráulicos, troca de registros e desentupimento.', categorias: ['encanador'], media_notas: 4.5, total_avaliacoes: 2,
            created_at: '2026-11-01T10:00:00Z', foto_path: null };
        const CAPTURAS = [
            ['home-cliente', 'home-cliente.html', true], ['profissional', `profissional.html?id=${UID}&categoria=encanador`, true],
            ['index', 'index.html', true], ['entrar', 'entrar.html', true], ['servico-andamento', 'servico-andamento.html?id=x', false], ['admin', 'admin.html', false]];
        for (const tema of ['claro', 'escuro']) {
            for (const largura of [1280, 360]) {
                await tela(largura);
                for (const [nome, url, comJs] of CAPTURAS) {
                    cenario = { view: [PROF], rpc: [] };
                    await cdp('Emulation.setScriptExecutionDisabled', { value: !comJs });
                    if (comJs) {
                        await abrir('cadastro.html', 'true');
                        await js(`localStorage.setItem('helpme-tema', '${tema}')`);
                        await abrir(url, `document.querySelectorAll('.esqueleto:not([hidden])').length === 0 || performance.now() > 3000`);
                    } else {
                        await abrir(url, 'true');
                        await js(`document.documentElement.dataset.tema = '${tema}'`);
                    }
                    await capturar(`${nome}_${tema}_${largura}`);
                }
                await cdp('Emulation.setScriptExecutionDisabled', { value: false });
            }
            // Celular: menu ☰ aberto (visitante) e abas do cliente logado
            await tela(360);
            await abrir('home-cliente.html', menuPronto);
            await js(`document.querySelector('[data-menu-abrir]')?.click()`);
            await capturar(`menu-aberto_${tema}_360`);
            await js(`localStorage.setItem('sb-btjjbtjxcbvswgezpwgc-auth-token', ${JSON.stringify(sessaoFalsa)})`);
            cenario = { view: [PROF], rpc: [], usuario: { id: UID, nome: 'Ana Teste', tipo_usuario: 'cliente' } };
            await abrir('home-cliente.html', `document.body.classList.contains('com-abas')`);
            await capturar(`cliente-abas_${tema}_360`);
            await js(`localStorage.removeItem('sb-btjjbtjxcbvswgezpwgc-auth-token')`);
        }
        await js('localStorage.clear()');
        await cdp('Emulation.clearDeviceMetricsOverride');
        console.log(`capturas salvas em ${pasta}`);
    }
} finally {
    console.log(`
${passou} passaram, ${falhou} falharam`);
    process.exitCode = falhou ? 1 : 0;
    ws.close(); nav.kill(); servidor.close();
}
