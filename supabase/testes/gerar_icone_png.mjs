// Gera helpme-app/assets/img/icone-180.png (ícone de atalho no celular) a partir do icone.svg,
// com o Chrome/Edge sem janela. O fundo verde vai até os cantos: o iOS aplica a própria máscara.
// Uso: node supabase/testes/gerar_icone_png.mjs   (NAVEGADOR=<caminho> para outro Chrome/Edge)
import { readFileSync, writeFileSync, existsSync, mkdtempSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const IMG = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'helpme-app', 'assets', 'img');
const NAVEGADOR = process.env.NAVEGADOR || ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => existsSync(p));
if (!NAVEGADOR) { console.error('Chrome/Edge não encontrado: defina NAVEGADOR.'); process.exit(2); }

const svg = readFileSync(join(IMG, 'icone.svg'), 'utf8')
    .replace('width="48" height="48"', 'width="180" height="180" style="display:block"');
const pasta = mkdtempSync(join(tmpdir(), 'icone-'));
const html = join(pasta, 'icone.html');
writeFileSync(html, `<!DOCTYPE html><html><body style="margin:0;background:#2f6b4f;overflow:hidden">${svg}</body></html>`);
const saida = join(IMG, 'icone-180.png');
spawnSync(NAVEGADOR, ['--headless=new', '--hide-scrollbars', '--force-device-scale-factor=1', `--user-data-dir=${pasta}`,
    '--window-size=180,180', `--screenshot=${saida}`, pathToFileURL(html).href], { stdio: 'ignore' });
const png = readFileSync(saida);
const largura = png.readUInt32BE(16), altura = png.readUInt32BE(20);
console.log(`icone-180.png: ${largura}x${altura}`);
process.exitCode = largura === 180 && altura === 180 ? 0 : 1;
