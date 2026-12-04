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
        // Confirmação que caiu na Site URL (sem ?confirmado=1): o repasse acrescenta, para o login tratar como confirmação
        ['index.html#access_token=abc&type=signup', 'entrar.html?confirmado=1#access_token=abc&type=signup'],
        ['index.html?confirmado=1#access_token=abc&type=signup', 'entrar.html?confirmado=1#access_token=abc&type=signup'],
        // Link de redefinição que caiu na Site URL: vai para a tela de nova senha, que lê o # (US-011)
        ['index.html#access_token=abc&type=recovery', 'redefinir-senha.html#access_token=abc&type=recovery'],
        ['index.html#error=access_denied&error_code=otp_expired', 'entrar.html#error=access_denied&error_code=otp_expired']];
    const r3 = [];
    for (const [de, para] of repasses) {
        await abrir('cadastro.html', 'true');
        const antes = await js('navigation.currentEntry.index');
        await abrir(de, `location.pathname !== '/index.html'`);
        const r = await js(`({ url: window.__urlInicial, indice: navigation.currentEntry.index })`);
        if (r.url !== `${BASE}/${para}` || r.indice !== antes + 1) r3.push(`${de} -> ${r.url} (índice ${r.indice}, antes ${antes})`);
    }
    check('L3', 'links antigos do index.html vão para entrar.html (ou redefinir-senha.html, se for recuperação) com a mesma query e o mesmo #, sem entrada a mais no histórico', r3.length === 0, r3.join(' || '));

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

    // ===== TASK-002: estrutura da home =====
    // H1: sem JS, a página inteira já existe (textos, seções, exemplo, busca e links)
    await cdp('Emulation.setScriptExecutionDisabled', { value: true });
    await abrir('index.html', 'true');
    const h1 = await js(`(() => {
        const titulos = [...document.querySelectorAll('h1, h2, h3')].map((h) => +h.tagName[1]);
        const pulou = titulos.some((n, i) => i > 0 && n > titulos[i - 1] + 1);
        const texto = (s) => document.querySelector(s)?.textContent.replace(/\\s+/g, ' ').trim();
        const form = document.getElementById('form-busca-hero');
        return {
            h1s: document.querySelectorAll('h1').length, pulou, h1: texto('h1'),
            secoes: [...document.querySelectorAll('main h2')].map((h) => h.textContent.trim()),
            sobre: !!document.querySelector('section#sobre p'),
            exemplos: [...document.querySelectorAll('.os-exemplo .os-etiqueta')].map((e) => e.textContent.trim()),
            exemploHero: !!document.querySelector('#hero-vitrine #hero-exemplo'),
            busca: form && { acao: form.getAttribute('action'), nome: form.querySelector('input').name, dica: form.querySelector('input').placeholder,
                rotulo: !!document.querySelector('label[for=busca-hero]'), botao: form.querySelector('button').textContent.trim() },
            garantias: [...document.querySelectorAll('.home-garantias li')].map((l) => l.textContent.trim()),
            profissional: document.querySelector('a[href="cadastro.html?tipo=profissional"]')?.textContent.trim(),
            todos: document.querySelector('a.home-link-seta')?.getAttribute('href'),
            rodape: !!document.querySelector('footer .marca'),
            marca: document.querySelector('header.topo .marca')?.getAttribute('href') };
    })()`);
    await cdp('Emulation.setScriptExecutionDisabled', { value: false });
    check('H1', 'sem JS: um h1, títulos em ordem, as 5 seções, exemplos etiquetados, busca, garantias e rodapé',
        h1.h1s === 1 && !h1.pulou && h1.h1 === 'Encontre o profissional certo para você.'
        && JSON.stringify(h1.secoes) === JSON.stringify(['Do que você precisa hoje?', 'Como funciona', 'Por que o HelpMe', 'Você é profissional?', 'Sobre nós'])
        && h1.sobre && h1.exemplos.length === 2 && h1.exemplos.every((e) => e === 'Exemplo de serviço') && h1.exemploHero
        && h1.busca?.acao === 'home-cliente.html' && h1.busca.nome === 'busca' && h1.busca.dica === 'Ex.: encanador, eletricista' && h1.busca.rotulo && h1.busca.botao === 'Encontrar'
        && h1.garantias.join('|') === 'Perfis verificados|Sem taxa|Tudo registrado'
        && !!h1.profissional && h1.todos === 'home-cliente.html' && h1.rodape && h1.marca === 'index.html', JSON.stringify(h1));

    // H2: visitante com JS: Início · Serviços · Sobre nós, Entrar + Cadastrar-se; Início é a página atual
    cenario = {};
    await abrir('index.html', `!!document.querySelector('[data-menu-conta] a[href="cadastro.html"]')`);
    const h2 = await js(`({ links: [...document.querySelectorAll('[data-menu-papel] .menu-item')].map((a) => [a.textContent.trim(), a.getAttribute('href'), a.getAttribute('aria-current')]),
        conta: [...document.querySelectorAll('[data-menu-conta] a')].map((a) => [a.textContent.trim(), a.getAttribute('href')]) })`);
    check('H2', 'visitante: Início (atual) · Serviços · Sobre nós, Entrar e Cadastrar-se, sem erro de JS',
        JSON.stringify(h2.links) === JSON.stringify([['Início', 'index.html', 'page'], ['Serviços', 'home-cliente.html', null], ['Sobre nós', 'index.html#sobre', null]])
        && JSON.stringify(h2.conta) === JSON.stringify([['Entrar', 'entrar.html'], ['Cadastrar-se', 'cadastro.html']]) && excecoes.length === 0,
        JSON.stringify(h2) + ' ' + excecoes.join(' | '));

    // H3: "Sobre nós" leva à âncora na própria página (sem recarregar)
    await js(`window.__semRecarregar = true; [...document.querySelectorAll('[data-menu-papel] .menu-item')].find((a) => a.textContent.trim() === 'Sobre nós').click()`);
    await sleep(900);
    const h3 = await js(`({ hash: location.hash, mesma: window.__semRecarregar === true, topo: Math.round(document.getElementById('sobre').getBoundingClientRect().top) })`);
    check('H3', '"Sobre nós" rola até #sobre, abaixo da barra de topo, sem recarregar', h3.hash === '#sobre' && h3.mesma && h3.topo >= 60 && h3.topo <= 120, JSON.stringify(h3));

    // H4: logado (cliente) continua na home e vê o menu da conta
    const UID = '11111111-2222-4333-8444-555555555555';
    const agora = Math.floor(Date.now() / 1000);
    const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
    const token = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: UID, role: 'authenticated', exp: agora + 3600 })}.x`;
    const sessaoFalsa = JSON.stringify({ access_token: token, token_type: 'bearer', expires_in: 3600, expires_at: agora + 3600, refresh_token: 'r',
        user: { id: UID, aud: 'authenticated', role: 'authenticated', email: 'ana@teste.com' } });
    await js(`localStorage.setItem('sb-btjjbtjxcbvswgezpwgc-auth-token', ${JSON.stringify(sessaoFalsa)})`);
    cenario = { usuario: { id: UID, nome: 'Ana Teste', tipo_usuario: 'cliente' } };
    await abrir('index.html', `document.querySelectorAll('[data-menu-papel] .menu-item').length >= 4`);
    await sleep(300);
    const h4 = await js(`({ pagina: location.pathname, sair: !!document.getElementById('btn-sair'), entrar: !!document.querySelector('[data-menu-conta] a[href="entrar.html"]'),
        links: [...document.querySelectorAll('[data-menu-papel] .menu-item')].map((a) => a.textContent.trim()) })`);
    check('H4', 'cliente logado: fica na home, com Sair e o menu do cliente (sem "Sobre nós")',
        h4.pagina === '/index.html' && h4.sair && !h4.entrar && h4.links.join('|') === 'Início|Serviços|Minhas contratações|Meu perfil', JSON.stringify(h4));
    await js('localStorage.clear()');
    cenario = {};

    // ===== TASK-003: dados reais e busca =====
    const prof = (id, nome, slug, media, total, criado, foto = null) => ({ id, nome, cidade: 'Serra', bairro: 'Centro', categorias: [slug],
        media_notas: media, total_avaliacoes: total, created_at: criado, foto_path: foto, whatsapp: '27999990000', telefone: '(27) 99999-0000' });
    const FOTO = '11111111-2222-4333-8444-555555555555/22222222-3333-4444-8555-666666666666.webp';
    const lerHero = `({ cards: [...document.querySelectorAll('#hero-vitrine .hero-card')].map((c) => ({ nome: c.querySelector('.hero-card-nome').textContent,
            href: c.getAttribute('href'), servico: c.querySelector('.hero-card-servico').textContent, nota: c.querySelector('.hero-card-nota').textContent.trim(),
            avatar: c.querySelector('.hero-card-avatar').textContent, img: c.querySelector('.hero-card-avatar img')?.getAttribute('src') || null,
            cor: c.querySelector('.hero-card-avatar').style.getPropertyValue('--cor-categoria'), texto: c.textContent })),
        exemplo: !!document.querySelector('#hero-vitrine #hero-exemplo:not([hidden])'),
        consulta: decodeURIComponent((window.__chamadas || []).join(' ')) })`;
    const heroPronto = `document.getElementById('hero-vitrine').dataset.estado === 'pronto'`;
    const consultaView = () => chamadas.find((c) => c.includes('/profissionais_publicos')) || '';

    // D1: 4 profissionais fora de ordem -> os 3 primeiros por nota, depois total, depois mais recente
    cenario = { view: [prof('p1', 'Ana Souza', 'pintor', 4.5, 10, '2026-10-01T00:00:00Z'), prof('p2', 'Bruno Dias', 'encanador', 4.9, 5, '2026-10-02T00:00:00Z', FOTO),
        prof('p3', 'Caio Lima', 'eletricista', 4.9, 20, '2026-10-03T00:00:00Z'), prof('p4', 'Davi Melo', 'encanador', 4.5, 10, '2026-11-01T00:00:00Z')] };
    await abrir('index.html', heroPronto);
    const d1 = await js(lerHero); const q1 = consultaView();
    check('D1', 'hero: até 3 profissionais, ordem nota → total → recente, com serviço, nota, foto ou iniciais na cor da categoria, link do perfil',
        JSON.stringify(d1.cards.map((c) => c.nome)) === JSON.stringify(['Caio Lima', 'Bruno Dias', 'Davi Melo'])
        && d1.cards[0].href === 'profissional.html?id=p3' && d1.cards[0].servico === 'Eletricista · Centro, Serra'
        && /4,9/.test(d1.cards[0].nota) && /20 avaliações/.test(d1.cards[0].nota)
        && d1.cards[0].avatar === 'CL' && d1.cards[0].cor === '#b0502a'
        && /\/storage\/v1\/object\/public\/avatars\//.test(d1.cards[1].img || '') && !d1.exemplo && excecoes.length === 0,
        JSON.stringify(d1) + ' ' + excecoes.join(' | '));
    check('D1b', 'hero não pede nem mostra contato (telefone, WhatsApp)',
        /select=/.test(q1) && !/whatsapp|telefone/.test(q1) && d1.cards.every((c) => !/9999|27999/.test(c.texto)), q1);

    // D2: ninguém avaliado -> os aprovados mais recentes, com "Novo no HelpMe" no lugar da nota
    cenario = { view: [prof('n1', 'Eva Rocha', 'pintor', null, 0, '2026-09-01T00:00:00Z'), prof('n2', 'Fábio Reis', 'encanador', null, 0, '2026-11-20T00:00:00Z')] };
    await abrir('index.html', heroPronto);
    const d2 = await js(lerHero);
    check('D2', 'sem avaliações: os mais recentes primeiro, com "Novo no HelpMe"',
        d2.cards.map((c) => c.nome).join('|') === 'Fábio Reis|Eva Rocha' && d2.cards.every((c) => c.nota === 'Novo no HelpMe'), JSON.stringify(d2));

    // D3 e D4: sem profissionais, ou com a view fora do ar -> o exemplo continua
    cenario = { view: [] };
    await abrir('index.html', heroPronto);
    const d3 = await js(lerHero);
    cenario = { falhar: ['/profissionais_publicos'] };
    await abrir('index.html', heroPronto);
    const d4 = await js(lerHero);
    check('D3', 'sem profissionais: a ordem de serviço de exemplo continua na vitrine', d3.cards.length === 0 && d3.exemplo, JSON.stringify(d3));
    check('D4', 'view fora do ar: o exemplo continua e não há exceção', d4.cards.length === 0 && d4.exemplo && excecoes.length === 0, JSON.stringify(d4) + excecoes.join(' | '));

    // D5: categorias ativas, com erro e "Tentar de novo"
    cenario = {};
    await abrir('index.html', `document.querySelectorAll('#lista-categorias-home .home-categoria').length > 0`);
    const d5 = await js(`({ itens: [...document.querySelectorAll('#lista-categorias-home .home-categoria')].map((a) => [a.textContent.replace(/\\s+/g, ''), a.getAttribute('href'),
        a.querySelector('.home-categoria-sigla').style.getPropertyValue('--cor-categoria')]), consulta: '' })`);
    const q5 = chamadas.find((c) => c.includes('/categorias')) || '';
    cenario = { falhar: ['/categorias'] };
    await abrir('index.html', `!document.getElementById('categorias-home-erro').hidden`);
    const d5erro = await js(`({ erro: !document.getElementById('categorias-home-erro').hidden, itens: document.querySelectorAll('#lista-categorias-home li').length,
        carregando: !document.getElementById('categorias-home-carregando').hidden })`);
    cenario = {};
    await js(`document.getElementById('btn-categorias-home-tentar').click()`);
    await sleep(800);
    const d5volta = await js(`({ erro: !document.getElementById('categorias-home-erro').hidden, itens: document.querySelectorAll('#lista-categorias-home li').length })`);
    check('D5', 'categorias ativas com sigla na cor e link da lista; erro com "Tentar de novo" que recarrega',
        d5.itens.length === 3 && d5.itens[0][0] === 'ENEncanador' && d5.itens[0][1] === 'profissionais.html?categoria=encanador' && d5.itens[0][2] === '#2a7a5a'
        && /ativa=eq\.true/.test(q5) && d5erro.erro && d5erro.itens === 0 && !d5erro.carregando && !d5volta.erro && d5volta.itens === 3,
        JSON.stringify({ d5, q5, d5erro, d5volta }));

    // D6: busca do hero
    const buscar = async (termo, antes = true) => {
        cenario = {};
        await abrir('index.html', antes ? `document.querySelectorAll('#lista-categorias-home li').length === 3` : 'true');
        await js(`document.getElementById('busca-hero').value = ${JSON.stringify(termo)}; document.getElementById('form-busca-hero').requestSubmit()`);
        for (let i = 0; i < 40; i++) { await sleep(100); try { const p = await js('location.pathname'); if (p !== '/index.html') break; } catch {} }
        await sleep(200);
        return js('location.pathname.slice(1) + location.search');
    };
    const d6 = { um: await buscar('encanador'), acento: await buscar('  ELÉTRI '), varios: await buscar('a'), nenhum: await buscar('jardinagem'), vazio: await buscar('   ') };
    check('D6', 'busca: uma categoria vai direto à lista; várias ou nenhuma vão a Serviços filtrada; vazia vai a Serviços',
        d6.um === 'profissionais.html?categoria=encanador' && d6.acento === 'profissionais.html?categoria=eletricista'
        && d6.varios === 'home-cliente.html?busca=a' && d6.nenhum === 'home-cliente.html?busca=jardinagem' && d6.vazio === 'home-cliente.html', JSON.stringify(d6));
    cenario = { falhar: ['/categorias'] };
    await abrir('index.html', `!document.getElementById('categorias-home-erro').hidden`);
    await js(`document.getElementById('busca-hero').value = 'encanador'; document.getElementById('form-busca-hero').requestSubmit()`);
    await sleep(800);
    const d6b = await js('location.pathname.slice(1) + location.search');
    check('D6b', 'busca com as categorias fora do ar: vai a Serviços com o termo', d6b === 'home-cliente.html?busca=encanador', d6b);

    // D7: Serviços abre filtrada pelo ?busca=
    cenario = {};
    await abrir('home-cliente.html?busca=pint', `document.querySelectorAll('#lista-categorias .card-categoria').length > 0`);
    const d7 = await js(`({ valor: document.getElementById('busca-categoria').value, nomes: [...document.querySelectorAll('#lista-categorias .card-categoria-nome')].map((e) => e.textContent) })`);
    check('D7', 'home-cliente.html?busca=pint abre com o campo preenchido e só Pintor', d7.valor === 'pint' && d7.nomes.join('|') === 'Pintor', JSON.stringify(d7));

    // D8: cadastro.html?tipo=profissional já marca "prestar serviços"
    await abrir('cadastro.html?tipo=profissional', `!!document.querySelector('input[name=tipo_usuario]')`);
    await sleep(200);
    const d8 = await js(`document.querySelector('input[name=tipo_usuario]:checked')?.value || null`);
    await abrir('cadastro.html?tipo=admin', `!!document.querySelector('input[name=tipo_usuario]')`);
    await sleep(200);
    const d8b = await js(`document.querySelector('input[name=tipo_usuario]:checked')?.value || null`);
    check('D8', 'cadastro.html?tipo=profissional marca o tipo; valor desconhecido não marca nada', d8 === 'profissional' && d8b === null, JSON.stringify({ d8, d8b }));
    cenario = {};

    // ===== TASK-004: movimento, acessibilidade e tamanhos =====
    const movimento = (reduzir) => cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduzir ? 'reduce' : 'no-preference' }] });
    const opacidades = `[...document.querySelectorAll('.revelar')].map((s) => ({ o: getComputedStyle(s).opacity, v: s.classList.contains('visivel') }))`;

    // M1: com movimento, as seções abaixo da dobra entram com fade quando aparecem, uma vez só
    await movimento(false);
    await cdp('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    cenario = { view: [prof('p3', 'Caio Lima', 'eletricista', 4.9, 20, '2026-10-03T00:00:00Z')] };
    await abrir('index.html', heroPronto);
    await sleep(300);
    const m1antes = await js(opacidades);
    await js(`document.getElementById('sobre').scrollIntoView({ behavior: 'instant' })`);
    await sleep(1200);
    const m1sobre = await js(`({ v: document.getElementById('sobre').classList.contains('visivel'), o: getComputedStyle(document.getElementById('sobre')).opacity })`);
    await js(`window.scrollTo({ top: 0, behavior: 'instant' })`);
    await sleep(500);
    const m1volta = await js(`document.getElementById('sobre').classList.contains('visivel')`);
    check('M1', 'com movimento: seções escondidas até aparecer, entram com fade e não somem de novo',
        m1antes.some((s) => s.o === '0' && !s.v) && m1sobre.v && m1sobre.o === '1' && m1volta, JSON.stringify({ m1antes, m1sobre, m1volta }));

    // M1b: se o home.js não carregar, a rede de segurança do <head> mostra tudo em até 3 s
    await cdp('Network.enable');
    await cdp('Network.setBlockedURLs', { urls: ['*js/telas/home.js'] });
    await abrir('index.html', 'true');
    const m1bAntes = await js(opacidades);
    await sleep(3400);
    const m1bDepois = await js(opacidades);
    await cdp('Network.setBlockedURLs', { urls: [] });
    check('M1b', 'sem o home.js: seções começam escondidas e aparecem em até 3 s',
        m1bAntes.every((s) => s.o === '0') && m1bDepois.every((s) => s.o === '1'), JSON.stringify({ m1bAntes, m1bDepois }));

    // M2: prefers-reduced-motion: tudo visível na hora, cards retos, sem rolagem suave
    await movimento(true);
    await abrir('index.html', heroPronto);
    await sleep(200);
    const m2 = await js(`({ ops: ${opacidades}, giro: getComputedStyle(document.querySelector('.hero-card')).transform, suave: getComputedStyle(document.documentElement).scrollBehavior })`);
    check('M2', 'sem movimento: todas as seções visíveis, cards sem giro e rolagem sem animação',
        m2.ops.every((s) => s.o === '1') && m2.giro === 'none' && m2.suave === 'auto', JSON.stringify(m2));
    await movimento(false);

    // M3: sem JS, nenhuma seção fica escondida
    await cdp('Emulation.setScriptExecutionDisabled', { value: true });
    await abrir('index.html', 'true');
    const m3 = await js(opacidades);
    await cdp('Emulation.setScriptExecutionDisabled', { value: false });
    check('M3', 'sem JS: nenhuma seção fica escondida', m3.every((s) => s.o === '1'), JSON.stringify(m3));

    // M4: home e entrar.html sem rolagem horizontal e com alvos ≥ 44px, nos dois temas, em 360 e 1280px
    const medir = `(() => {
        const alvos = 'button, a.btn, a.menu-item, .botao-tema, a.home-categoria, a.home-link-seta, a.hero-card, .home-rodape-links a, input[type=search]';
        const pequenos = [...document.querySelectorAll(alvos)].filter((e) => {
            const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
            return r.width > 1 && r.height > 1 && cs.visibility !== 'hidden' && r.height < 43.5; // meio pixel de tolerância (valores quebrados de layout)
        }).map((e) => (e.id || e.className || e.tagName) + ':' + Math.round(e.getBoundingClientRect().height));
        return { larga: document.documentElement.scrollWidth > innerWidth, pequenos };
    })()`;
    const m4 = [];
    for (const tema of ['claro', 'escuro']) {
        for (const largura of [360, 1280]) {
            await cdp('Emulation.setDeviceMetricsOverride', { width: largura, height: 800, deviceScaleFactor: 1, mobile: largura < 800 });
            for (const p of ['index.html', 'entrar.html']) {
                cenario = { view: [prof('p3', 'Caio Lima Albuquerque de Souza', 'eletricista', 4.9, 20, '2026-10-03T00:00:00Z')] };
                await abrir('cadastro.html', 'true');
                await js(`localStorage.setItem('helpme-tema', '${tema}')`);
                await abrir(p, p === 'index.html' ? `${heroPronto} && document.querySelectorAll('#lista-categorias-home li').length === 3` : 'true');
                await sleep(500); // animação de entrada do cartão do login
                const r = await js(medir);
                if (r.larga || r.pequenos.length || excecoes.length) m4.push(`${tema}/${largura}/${p}: ${r.larga ? 'rolagem horizontal ' : ''}${r.pequenos.join(' ')} ${excecoes.join(' | ')}`);
            }
        }
    }
    await js('localStorage.clear()');
    await cdp('Emulation.clearDeviceMetricsOverride');
    check('M4', 'home e entrar.html: sem rolagem horizontal, alvos ≥ 44px e sem erro de JS (2 temas × 360/1280px)', m4.length === 0, m4.join(' || '));
    cenario = {};

    // ===== Capturas para o PR: CAPTURAS=1 node supabase/testes/us037_home.mjs =====
    // Página inteira da home e do entrar.html, em 1280 e 360px, claro e escuro, em docs/tasks/capturas_US-037/.
    if (process.env.CAPTURAS) {
        const { mkdirSync, writeFileSync } = await import('node:fs');
        const pasta = process.env.CAPTURAS_DIR || join(APP, '..', 'docs', 'tasks', 'capturas_US-037');
        mkdirSync(pasta, { recursive: true });
        const PROFS = [
            { id: 'a1', nome: 'Carlos Menezes', cidade: 'Serra', bairro: 'Laranjeiras', categorias: ['encanador'], media_notas: 4.9, total_avaliacoes: 31, foto_path: null, created_at: '2026-10-01T10:00:00Z' },
            { id: 'a2', nome: 'Renata Lima', cidade: 'Vitória', bairro: 'Jardim Camburi', categorias: ['eletricista'], media_notas: 4.8, total_avaliacoes: 22, foto_path: null, created_at: '2026-10-05T10:00:00Z' },
            { id: 'a3', nome: 'Paulo Souza', cidade: 'Vila Velha', bairro: 'Praia da Costa', categorias: ['pintor'], media_notas: 4.7, total_avaliacoes: 12, foto_path: null, created_at: '2026-10-09T10:00:00Z' }];
        for (const tema of ['claro', 'escuro']) {
            for (const largura of [1280, 360]) {
                await cdp('Emulation.setDeviceMetricsOverride', { width: largura, height: 800, deviceScaleFactor: 1, mobile: largura < 800 });
                for (const [nome, url] of [['home', 'index.html'], ['entrar', 'entrar.html']]) {
                    cenario = { view: PROFS };
                    await abrir('cadastro.html', 'true');
                    await js(`localStorage.setItem('helpme-tema', '${tema}')`);
                    await abrir(url, `document.fonts.status === 'loaded' && !document.querySelector('[role=status]:not([hidden])')`);
                    await js(`document.querySelectorAll('.revelar').forEach((s) => s.classList.add('visivel'))`);
                    await sleep(700);
                    const { contentSize } = await cdp('Page.getLayoutMetrics');
                    const { data } = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true,
                        clip: { x: 0, y: 0, width: largura, height: Math.ceil(contentSize.height), scale: 1 } });
                    writeFileSync(join(pasta, `depois_${nome}_${tema}_${largura}.png`), Buffer.from(data, 'base64'));
                }
            }
        }
        await js('localStorage.clear()');
        await cdp('Emulation.clearDeviceMetricsOverride');
        cenario = {};
        console.log(`capturas salvas em ${pasta}`);
    }
} finally {
    console.log(`\n${passou} passaram, ${falhou} falharam`);
    process.exitCode = falhou ? 1 : 0;
    ws.close(); nav.kill(); servidor.close();
}
