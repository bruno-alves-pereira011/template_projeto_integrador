// TESTE DE TELA — DEBT-015 / D11: avaliações no perfil (profissional.html) e nota nos cards (profissionais.html).
// Sem rede e sem login: o Supabase é simulado no Chrome/Edge sem janela (domínio Fetch do CDP), como nos outros
// testes de tela. Confere que o visitante vê média, total e as estrelas de cada avaliação, mas não o comentário
// nem quem avaliou, e recebe o convite para entrar; e que o logado continua vendo tudo.
// Uso: node supabase/testes/debt015_telas.mjs   (NAVEGADOR=<caminho> para outro Chrome/Edge)
import { createServer } from 'node:http';
import { readFile, mkdtemp } from 'node:fs/promises';
import { existsSync } from 'node:fs';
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
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg' };
const servidor = createServer(async (req, res) => {
    const caminho = normalize(join(APP, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
    if (!caminho.startsWith(APP)) { res.writeHead(403).end(); return; }
    try { const b = await readFile(caminho); res.writeHead(200, { 'content-type': TIPOS[extname(caminho)] || 'application/octet-stream' }).end(b); }
    catch { res.writeHead(404).end(); }
});
await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${servidor.address().port}`;

const PORTA = 9800 + Math.floor(Math.random() * 100);
const nav = spawn(NAVEGADOR, ['--headless=new', `--remote-debugging-port=${PORTA}`, `--user-data-dir=${await mkdtemp(join(tmpdir(), 'd11-'))}`,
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

const ID = '11111111-2222-4333-8444-555555555555';
const prof = (media, total) => ({ id: ID, nome: 'João Encanador', whatsapp: '27999990000', telefone: null, cidade: 'Serra', bairro: 'Centro',
    descricao: 'Faço reparos', categorias: ['encanador'], media_notas: media, total_avaliacoes: total });
const pronto = "!document.getElementById('avaliacoes-carregando') || document.getElementById('avaliacoes-carregando').hidden";

try {
    const ler = `({ entrar: !document.getElementById('avaliacoes-entrar').hidden,
        href: document.getElementById('link-entrar-avaliacoes').getAttribute('href'),
        nota: document.getElementById('perfil-nota').textContent,
        itens: document.querySelectorAll('#lista-avaliacoes li').length,
        estrelas: [...document.querySelectorAll('#lista-avaliacoes .item-avaliacao-estrelas')].map((e) => e.getAttribute('aria-label')),
        autores: [...document.querySelectorAll('#lista-avaliacoes .item-avaliacao-autor')].map((e) => e.textContent),
        comentarios: [...document.querySelectorAll('#lista-avaliacoes .item-avaliacao-comentario')].map((e) => e.textContent),
        datas: document.querySelectorAll('#lista-avaliacoes time').length,
        vazio: !document.getElementById('avaliacoes-vazio').hidden, erro: !document.getElementById('avaliacoes-erro').hidden })`;
    const URL_PERFIL = `profissional.html?id=${ID}&categoria=encanador`;
    const esperaPerfil = `document.getElementById('perfil-nome').textContent!=='' && ${pronto}`;

    // V: visitante (função devolve comentário e autor NULL; média e total públicos)
    cenario = { view: [prof(4.0, 2)], rpc: [{ nota: 5, comentario: null, autor: null, criada_em: '2026-12-01T10:00:00Z' },
        { nota: 3, comentario: null, autor: null, criada_em: '2026-11-30T10:00:00Z' }] };
    await abrir(URL_PERFIL, esperaPerfil);
    const v = await js(ler);
    check('V1', 'visitante vê as estrelas de cada avaliação, com data', v.itens === 2 && v.estrelas.join('|') === 'Nota 5 de 5|Nota 3 de 5' && v.datas === 2, JSON.stringify(v));
    check('V2', 'visitante não vê autor nem comentário', v.autores.length === 0 && v.comentarios.length === 0, JSON.stringify(v));
    check('V3', 'visitante vê a nota média e o total no topo', v.nota === 'Nota 4,0 de 5 · 2 avaliações', v.nota);
    check('V4', 'visitante vê o convite, com login que volta ao perfil', v.entrar && v.href === `entrar.html?voltar=${encodeURIComponent(URL_PERFIL)}`, v.href);
    check('V5', 'sem erro de JS', excecoes.length === 0, excecoes.join(' | '));

    // L: logado (autor e comentário vêm do banco)
    cenario = { view: [prof(4.0, 2)], rpc: [{ nota: 5, comentario: 'Ótimo <b>x</b>', autor: 'Ana', criada_em: '2026-12-01T10:00:00Z' },
        { nota: 3, comentario: null, autor: 'João', criada_em: '2026-11-30T10:00:00Z' }] };
    await abrir(URL_PERFIL, esperaPerfil);
    const l = await js(ler);
    check('L1', 'logado vê autor e comentário (como texto)', l.autores.join('|') === 'Ana|João' && l.comentarios.join('|') === 'Ótimo <b>x</b>', JSON.stringify(l));
    check('L2', 'logado não vê o convite', !l.entrar, JSON.stringify(l));
    cenario.rpc[1].autor = '  ';
    await abrir(URL_PERFIL, esperaPerfil);
    const l4 = await js(ler);
    check('L4', 'nome vazio vira "Cliente" e não é tratado como visitante', l4.autores.join('|') === 'Ana|Cliente' && !l4.entrar, JSON.stringify(l4));

    // Z: sem avaliações
    cenario = { view: [prof(null, 0)], rpc: [] };
    await abrir(URL_PERFIL, esperaPerfil);
    const z = await js(ler);
    check('Z1', 'sem avaliações: "ainda não foi avaliado", "Sem avaliações", sem convite', z.vazio && !z.entrar && z.nota === 'Sem avaliações', JSON.stringify(z));

    // E: erro na função não mostra convite
    cenario = { view: [prof(4.0, 2)], rpc: { code: 'XX000', message: 'falha', details: null, hint: null }, rpcStatus: 500 };
    await abrir(URL_PERFIL, esperaPerfil);
    const e = await js(ler);
    check('E1', 'erro: mostra "Não foi possível" e esconde o convite', !e.entrar && e.erro && e.itens === 0, JSON.stringify(e));

    // P: cards da lista continuam com a nota para o visitante
    cenario = { view: [prof(4.5, 2)] };
    await abrir('profissionais.html?categoria=encanador', `document.querySelectorAll('#lista-profissionais .card-profissional-nota').length>0`);
    const p2 = await js(`[...document.querySelectorAll('#lista-profissionais .card-profissional-nota')].map((e)=>({h:e.hidden,t:e.textContent}))`);
    check('P1', 'visitante: card com a nota', p2.every((x) => !x.h && x.t.includes('4,5')), JSON.stringify(p2));
    check('P2', 'sem erro de JS', excecoes.length === 0, excecoes.join(' | '));
} finally {
    console.log(`\n${passou} passaram, ${falhou} falharam`);
    process.exitCode = falhou ? 1 : 0;
    ws.close(); nav.kill(); servidor.close();
}
