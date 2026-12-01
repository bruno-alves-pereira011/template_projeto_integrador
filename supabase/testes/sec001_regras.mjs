// TESTE SEC-001 — regras puras do cadastro seguro (sem rede, sem banco).
// Rodar:  node supabase/testes/sec001_regras.mjs
// Cobre: js/servicos/cpf.js, js/servicos/senha.js e a detecção de tipo de js/servicos/foto-perfil.js.
// Os mesmos CPFs são usados na autoconferência da migration 020 (a regra do banco é a mesma).
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const SERVICOS = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'helpme-app', 'js', 'servicos');
const { normalizarCpf, cpfValido, formatarCpf } = require(join(SERVICOS, 'cpf.js'));
const { avaliarSenha, SENHA_MINIMO } = require(join(SERVICOS, 'senha.js'));
const { detectarTipoImagem, FOTO_CAMINHO } = require(join(SERVICOS, 'foto-perfil.js'));

let passou = 0;
let falhou = 0;
function check(id, nome, ok, detalhe = '') {
    if (ok) passou++; else falhou++;
    console.log(`${ok ? 'PASSOU' : 'FALHOU'} ${id} ${nome}${ok ? '' : '  -> ' + detalhe}`);
}

// ---------- CPF ----------
check('C01', 'CPF válido com máscara', cpfValido('529.982.247-25'));
check('C02', 'CPF válido só dígitos', cpfValido('52998224725'));
check('C03', 'CPF válido com dígito verificador 0', cpfValido('11144477735'));
check('C04', '1º dígito verificador errado', !cpfValido('529.982.247-35'));
check('C05', '2º dígito verificador errado', !cpfValido('529.982.247-24'));
check('C06', 'todos os dígitos iguais', ['00000000000', '11111111111', '99999999999'].every((c) => !cpfValido(c)));
check('C07', 'curto / longo / vazio / null', ['5299822472', '529982247250', '', null, undefined].every((c) => !cpfValido(c)));
check('C08', 'letras no meio não viram dígito válido', !cpfValido('529.98a.247-25'));
check('C09', 'normalizarCpf tira máscara', normalizarCpf(' 529.982.247-25 ') === '52998224725');
check('C10', 'formatarCpf parcial', formatarCpf('5299822') === '529.982.2', formatarCpf('5299822'));
check('C11', 'formatarCpf completo e corta excesso', formatarCpf('529982247259999') === '529.982.247-25');

// ---------- Senha ----------
const forte = 'Casa#Verde42';
const r = (s, ctx) => avaliarSenha(s, ctx);
check('S01', 'senha forte passa', r(forte).valida, r(forte).erro);
check('S02', `mínimo de ${SENHA_MINIMO} caracteres`, !r('Ab1!xyz').valida && r('Ab1!xyz').erro.includes('8 caracteres'));
check('S03', 'sem maiúscula', !r('casa#verde42').valida && r('casa#verde42').erro.includes('maiúscula'));
check('S04', 'sem minúscula', !r('CASA#VERDE42').valida && r('CASA#VERDE42').erro.includes('minúscula'));
check('S05', 'sem número', !r('Casa#Verdeee').valida && r('Casa#Verdeee').erro.includes('número'));
check('S06', 'sem símbolo', !r('CasaVerde42').valida && r('CasaVerde42').erro.includes('símbolo'));
check('S07', 'senha comum recusada mesmo cumprindo os tipos', !r('Senha@123').valida && r('Senha@123').erro.includes('comum'));
check('S08', 'contém o nome', !r('Roberto#2024', { nome: 'Roberto Silva' }).valida);
check('S09', 'contém o usuário do e-mail', !r('Xmarquinhos#9', { email: 'marquinhos@gmail.com' }).valida);
check('S10', 'nome curto (até 3 letras) não gera falso alarme', r('Ana#Verde42', { nome: 'Ana' }).valida);
check('S11', 'acento no nome é comparado sem acento', !r('Joao#Casa42', { nome: 'João Pedro' }).valida);
const longa = 'Aa1!' + 'kw'.repeat(35); // 74 bytes, sem repetição
check('S12', 'mais de 72 bytes', !r(longa).valida && r(longa).regras.some((x) => x.id === 'maximo' && !x.ok), r(longa).erro);
check('S12b', '72 caracteres acentuados passam de 72 bytes', r('Aa1!' + 'çã'.repeat(30)).regras.some((x) => x.id === 'maximo'));
check('S13', 'espaço no começo/fim', !r(' Casa#Verde42').valida);
check('S14', 'mesmo caractere 4x seguidas', !r('Caaaa#Verde42').valida);
check('S15', 'letra acentuada conta como letra, não como símbolo', !r('Ação1234').valida && r('Ação1234').erro.includes('símbolo'));
check('S16', 'checklist sempre traz as 5 regras básicas',
    ['tamanho', 'minuscula', 'maiuscula', 'numero', 'simbolo'].every((id) => r('').regras.some((x) => x.id === id)));
check('S17', 'senha não-string não quebra', r(undefined).valida === false && r(12345678).valida === false);

// ---------- Foto: tipo pela assinatura ----------
const bytes = (...b) => Uint8Array.from([...b, ...new Array(12).fill(0)].slice(0, 12));
check('F01', 'JPEG', detectarTipoImagem(bytes(0xFF, 0xD8, 0xFF, 0xE0)) === 'image/jpeg');
check('F02', 'PNG', detectarTipoImagem(bytes(0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A)) === 'image/png');
check('F03', 'WEBP', detectarTipoImagem(bytes(0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x45, 0x42, 0x50)) === 'image/webp');
check('F04', 'RIFF que não é WEBP (ex.: WAV)', detectarTipoImagem(bytes(0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x41, 0x56, 0x45)) === null);
check('F05', 'HTML/script com nome .jpg', detectarTipoImagem(new TextEncoder().encode('<script>alert(1)</script>')) === null);
check('F06', 'SVG recusado (pode conter script)', detectarTipoImagem(new TextEncoder().encode('<svg xmlns="http://')) === null);
check('F07', 'GIF / PDF recusados', detectarTipoImagem(new TextEncoder().encode('GIF89a......')) === null &&
    detectarTipoImagem(new TextEncoder().encode('%PDF-1.7....')) === null);
check('F08', 'arquivo curto', detectarTipoImagem(Uint8Array.from([0xFF, 0xD8, 0xFF])) === null);

const uid = '3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b';
const arq = 'a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d';
check('F09', 'caminho da foto válido', FOTO_CAMINHO.test(`${uid}/${arq}.webp`));
check('F10', 'caminho com pasta extra / subir pasta / extensão errada',
    ![`${uid}/x/${arq}.webp`, `../${uid}/${arq}.webp`, `${uid}/${arq}.svg`, `${uid}/${arq}.webp?x=1`]
        .some((c) => FOTO_CAMINHO.test(c)));

console.log(`\n${passou} passaram, ${falhou} falharam (de ${passou + falhou})`);
process.exit(falhou ? 1 : 0);
