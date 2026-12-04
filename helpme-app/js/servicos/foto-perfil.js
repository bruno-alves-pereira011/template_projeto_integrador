// Foto de perfil: escolher, conferir, reduzir e enviar para o bucket "avatars".
// Cuidados de segurança:
// - o tipo é conferido pelos primeiros bytes, não pelo nome: um ".jpg" falso é recusado;
// - a foto é redesenhada em 512x512, o que apaga a localização GPS e qualquer coisa escondida;
// - o nome do arquivo é gerado aqui, nada que a pessoa digitou vai para o caminho;
// - o banco confere tudo de novo (tamanho, tipo e só a própria pasta).

const FOTO_BUCKET = 'avatars';
const FOTO_TAMANHO_MAXIMO = 5 * 1024 * 1024; // antes de reduzir
const FOTO_LADO = 512;                       // a foto salva é quadrada
const FOTO_CAMINHO = /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(webp|jpg|png)$/;


// O tipo de verdade, pelos primeiros bytes (jpeg, png ou webp). Outro tipo -> null.
function detectarTipoImagem(bytes) {
    if (!bytes || bytes.length < 12) return null;
    const b = (i) => bytes[i];

    if (b(0) === 0xFF && b(1) === 0xD8 && b(2) === 0xFF) return 'image/jpeg';
    if (b(0) === 0x89 && b(1) === 0x50 && b(2) === 0x4E && b(3) === 0x47 &&
        b(4) === 0x0D && b(5) === 0x0A && b(6) === 0x1A && b(7) === 0x0A) return 'image/png';
    if (b(0) === 0x52 && b(1) === 0x49 && b(2) === 0x46 && b(3) === 0x46 &&
        b(8) === 0x57 && b(9) === 0x45 && b(10) === 0x42 && b(11) === 0x50) return 'image/webp';
    return null;
}


// '' se está tudo certo, senão o texto do erro.
async function validarArquivoFoto(arquivo) {
    if (!arquivo) return 'Escolha uma foto.';
    if (arquivo.size > FOTO_TAMANHO_MAXIMO) return 'A foto é muito grande: escolha uma de até 5 MB.';
    if (arquivo.size === 0) return 'Este arquivo está vazio. Escolha outra foto.';

    const inicio = new Uint8Array(await arquivo.slice(0, 12).arrayBuffer());
    if (!detectarTipoImagem(inicio)) return 'Formato não aceito: use uma foto JPG, PNG ou WEBP.';
    return '';
}


// Recorta o centro e reduz para 512x512, já que no app a foto aparece redonda ou quadrada.
async function prepararFoto(arquivo) {
    const imagem = await createImageBitmap(arquivo);
    try {
        const lado = Math.min(imagem.width, imagem.height);
        const saida = Math.min(FOTO_LADO, lado);
        const canvas = document.createElement('canvas');
        canvas.width = saida;
        canvas.height = saida;
        canvas.getContext('2d').drawImage(
            imagem,
            (imagem.width - lado) / 2, (imagem.height - lado) / 2, lado, lado,
            0, 0, saida, saida
        );

        const gerar = (tipo) => new Promise((resolver) => canvas.toBlob(resolver, tipo, 0.85));
        // WEBP fica menor; se o navegador não souber gerar, vai JPEG.
        let blob = await gerar('image/webp');
        if (blob && blob.type === 'image/webp') return { blob: blob, extensao: 'webp' };
        blob = await gerar('image/jpeg');
        if (!blob) throw new Error('Não foi possível converter a foto.');
        return { blob: blob, extensao: 'jpg' };
    } finally {
        if (imagem.close) imagem.close();
    }
}


function urlDaFoto(caminho) {
    if (!supabaseClient || typeof caminho !== 'string' || !FOTO_CAMINHO.test(caminho)) return null;
    return supabaseClient.storage.from(FOTO_BUCKET).getPublicUrl(caminho).data.publicUrl;
}


// Envia a foto nova e apaga a antiga. Se não conseguir gravar no perfil, apaga a que acabou
// de subir, para não sobrar arquivo perdido no bucket.
async function enviarFotoPerfil(uid, arquivo, caminhoAnterior) {
    if (!supabaseClient) throw new Error('Cliente do Supabase indisponível.');

    const erro = await validarArquivoFoto(arquivo);
    if (erro) throw { code: 'FOTO_INVALIDA', message: erro };

    const { blob, extensao } = await prepararFoto(arquivo);
    const caminho = `${uid}/${crypto.randomUUID()}.${extensao}`;
    const balde = supabaseClient.storage.from(FOTO_BUCKET);

    const { error: erroEnvio } = await balde.upload(caminho, blob, {
        contentType: extensao === 'webp' ? 'image/webp' : 'image/jpeg',
        cacheControl: '3600',
        upsert: false
    });
    if (erroEnvio) throw erroEnvio;

    const { data, error: erroPerfil } = await supabaseClient
        .from('usuarios')
        .update({ foto_path: caminho })
        .eq('id', uid)
        .select('foto_path')
        .maybeSingle();

    if (erroPerfil || !data) {
        await balde.remove([caminho]).catch(() => {});
        throw erroPerfil || new Error('Nenhuma linha alterada (sessão expirada ou sem permissão).');
    }

    if (caminhoAnterior && caminhoAnterior !== caminho && FOTO_CAMINHO.test(caminhoAnterior)) {
        const { error: erroApagar } = await balde.remove([caminhoAnterior]);
        if (erroApagar) console.error('Foto nova salva, mas a anterior não foi apagada:', erroApagar);
    }

    return caminho;
}


function traduzirErroFoto(erro) {
    const codigo = (erro && (erro.code || erro.statusCode || erro.error)) || '';
    const texto = ((erro && erro.message) || '').toLowerCase();

    if (codigo === 'FOTO_INVALIDA') return erro.message;
    if (texto.includes('failed to fetch') || texto.includes('network')) {
        return 'Sem conexão com o servidor. A foto não foi enviada; tente de novo.';
    }
    if (String(codigo) === '413' || texto.includes('maximum allowed size') || texto.includes('too large')) {
        return 'A foto ficou grande demais. Tente outra foto.';
    }
    if (texto.includes('mime type') || texto.includes('invalid_mime')) {
        return 'Formato não aceito: use uma foto JPG, PNG ou WEBP.';
    }
    if (texto.includes('bucket not found')) {
        return 'O envio de fotos ainda não foi ativado. Avise a equipe (migration 020).';
    }
    if (String(codigo) === '403' || codigo === '42501' || texto.includes('row-level security') ||
        texto.includes('jwt') || texto.includes('nenhuma linha alterada')) {
        return 'Sua sessão expirou. Entre de novo para enviar a foto.';
    }
    if (texto.includes('decode') || texto.includes('source image') || texto.includes('converter')) {
        return 'Não conseguimos abrir esta foto. Tente outra imagem.';
    }
    return 'Não foi possível enviar a foto agora. Tente novamente.';
}


// Liga o campo de arquivo à prévia. Aqui só confere; quem envia é a tela que chamou.
function montarSeletorFoto(opcoes) {
    const input = opcoes.input;
    const preview = opcoes.preview;
    const erro = document.getElementById(opcoes.idErro);
    let aceito = null;
    let urlPreview = null;

    function mostrarErro(texto) {
        erro.textContent = texto || '';
        erro.hidden = !texto;
        if (texto) input.setAttribute('aria-invalid', 'true');
        else input.removeAttribute('aria-invalid');
    }

    input.addEventListener('change', async () => {
        const arquivo = input.files && input.files[0];
        aceito = null;
        mostrarErro('');
        if (!arquivo) return;

        const problema = await validarArquivoFoto(arquivo);
        if (problema) {
            input.value = '';
            mostrarErro(problema);
            return;
        }

        aceito = arquivo;
        if (urlPreview) URL.revokeObjectURL(urlPreview);
        urlPreview = URL.createObjectURL(arquivo);
        preview.src = urlPreview;
        preview.hidden = false;
        if (opcoes.aoEscolher) opcoes.aoEscolher(arquivo);
    });

    return {
        arquivo: () => aceito,
        mostrarErro: mostrarErro
    };
}


// Para os testes no Node.
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { detectarTipoImagem, FOTO_CAMINHO };
}
