// TESTE EPIC-009 / US-036 — tokens de cor da paleta Sálvia & Terracota (sem rede, sem navegador).
// Rodar:  node supabase/testes/epic009_tokens.mjs
// Lê helpme-app/assets/css/global.css, resolve as variáveis do :root (claro) e do :root[data-tema="escuro"]
// e confere o contraste WCAG dos pares usados nas telas, nos DOIS temas. Também confere que nenhuma cor
// solta (hex ou rgba) aparece fora do global.css: as outras folhas só usam variáveis.
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const CSS = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'helpme-app', 'assets', 'css');
const semComentario = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '');
const global = semComentario(readFileSync(join(CSS, 'global.css'), 'utf8'));

let passou = 0, falhou = 0;
const check = (id, nome, ok, det = '') => { ok ? passou++ : falhou++; console.log(`${ok ? 'PASSOU' : 'FALHOU'} ${id} ${nome}${ok ? '' : '  -> ' + det}`); };

// Corpo do primeiro bloco cujo seletor é exatamente `seletor`.
function bloco(seletor) {
    const re = new RegExp(seletor.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*\\{([^}]*)\\}');
    const m = global.match(re);
    return m ? m[1] : null;
}
function variaveis(corpo) {
    const mapa = {};
    if (!corpo) return mapa;
    for (const m of corpo.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) mapa[m[1]] = m[2].trim();
    return mapa;
}
const claro = variaveis(bloco(':root'));
const escuro = { ...claro, ...variaveis(bloco(':root[data-tema="escuro"]')) };
const temEscuro = bloco(':root[data-tema="escuro"]') !== null;

function resolver(mapa, nome, profundidade = 0) {
    const v = mapa[nome];
    if (!v || profundidade > 5) return null;
    const ref = v.match(/^var\((--[\w-]+)\)$/);
    return ref ? resolver(mapa, ref[1], profundidade + 1) : v;
}
function rgb(hex) {
    const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return null;
    const h = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1];
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}
function luminancia([r, g, b]) {
    const canal = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b);
}
function contraste(a, b) {
    const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
    return (l1 + 0.05) / (l2 + 0.05);
}

// [texto, fundo, mínimo]
const PARES = [
    ['--cor-texto', '--cor-fundo', 4.5], ['--cor-texto', '--cor-superficie', 4.5],
    ['--cor-texto-suave', '--cor-fundo', 4.5], ['--cor-texto-suave', '--cor-superficie', 4.5],
    ['--cor-placeholder', '--cor-superficie', 4.5],
    ['--cor-sobre-primaria', '--cor-primaria', 4.5], ['--cor-sobre-primaria', '--cor-primaria-escura', 4.5],
    ['--cor-primaria', '--cor-fundo', 4.5], ['--cor-primaria', '--cor-superficie', 4.5],
    ['--cor-primaria-escura', '--cor-primaria-clara', 4.5],
    ['--cor-apoio', '--cor-fundo', 4.5], ['--cor-apoio-texto', '--cor-apoio-clara', 4.5],
    ['--cor-estrela', '--cor-superficie', 4.5],
    ['--cor-borda-campo', '--cor-superficie', 3], ['--cor-primaria', '--cor-superficie', 3],
    ['--cor-alerta-texto', '--cor-alerta-fundo', 4.5], ['--cor-erro-texto', '--cor-erro-fundo', 4.5],
    ['--cor-ok-texto', '--cor-ok-fundo', 4.5], ['--cor-info-texto', '--cor-info-fundo', 4.5],
    ['--cor-neutro-texto', '--cor-neutro-fundo', 4.5], ['--cor-sobre-whatsapp', '--cor-whatsapp', 4.5]
];

check('K00', 'existe o bloco :root[data-tema="escuro"]', temEscuro);
for (const [tema, mapa, prefixo] of [['claro', claro, 'K'], ['escuro', escuro, 'E']]) {
    PARES.forEach(([t, f, min], i) => {
        const id = prefixo + String(i + 1).padStart(2, '0');
        const ct = rgb(resolver(mapa, t)), cf = rgb(resolver(mapa, f));
        if (!ct || !cf) { check(id, `${tema}: ${t} sobre ${f}`, false, `token ausente ou não é hex (${resolver(mapa, t)} / ${resolver(mapa, f)})`); return; }
        const c = contraste(ct, cf);
        check(id, `${tema}: ${t} sobre ${f} ≥ ${min}`, c >= min, c.toFixed(2) + ':1');
    });
}

// K22: toda cor do claro tem versão no escuro declarada (não só herdada)
const corDoClaro = Object.keys(claro).filter((n) => n.startsWith('--cor-') && rgb(resolver(claro, n)));
const declaradasEscuro = variaveis(bloco(':root[data-tema="escuro"]'));
const faltando = corDoClaro.filter((n) => !(n in declaradasEscuro));
check('K22', 'toda cor do tema claro tem versão escura', temEscuro && faltando.length === 0, faltando.join(' '));

check('K23', 'sem o limão (#bafc00 / #d0ff4d) no global.css', !/#bafc00|#d0ff4d/i.test(global));

// K24: as outras folhas não têm cor solta
const soltas = [];
for (const arq of ['dashboard.css', 'auth.css', 'contratacao.css', 'admin.css', 'topo.css', 'home.css']) {
    const caminho = join(CSS, arq);
    if (!existsSync(caminho)) continue;
    const texto = semComentario(readFileSync(caminho, 'utf8'));
    const achados = [...texto.matchAll(/#[0-9a-fA-F]{3,8}\b|rgba?\(/g)].map((m) => m[0]);
    if (achados.length) soltas.push(`${arq}: ${achados.length} (${[...new Set(achados)].slice(0, 4).join(' ')})`);
}
check('K24', 'nenhuma cor solta fora do global.css', soltas.length === 0, soltas.join(' | '));

// K25: fontes novas
check('K25', 'fontes Bricolage Grotesque (títulos) e Figtree (texto)',
    /--fonte-titulo:\s*'Bricolage Grotesque'/.test(global) && /--fonte-texto:\s*'Figtree'/.test(global),
    `${claro['--fonte-titulo']} / ${claro['--fonte-texto']}`);

console.log(`\n${passou} passaram, ${falhou} falharam`);
process.exitCode = falhou ? 1 : 0;
