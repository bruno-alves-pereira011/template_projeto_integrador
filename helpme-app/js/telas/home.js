// HOME DE APRESENTAÇÃO (home.js) — US-037
// OBJETIVO: dar vida ao index.html: menu por papel na barra de topo (visitante e logado veem a home).
// DEPENDE DE: supabase-config.js, categorias.js, foto-perfil.js, sessao.js e navegacao.js carregados antes.

document.addEventListener('DOMContentLoaded', () => {
    // A home é pública: a sessão só muda o menu (js/telas/navegacao.js), nunca redireciona.
    montarNavegacao();
});
