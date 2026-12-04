// Configuração do Supabase, num lugar só. Toda página carrega este arquivo logo depois do
// supabase-js (CDN) e antes dos outros scripts, que usam o `supabaseClient` criado aqui.
// Não declare SUPABASE_URL nem supabaseClient em outro script: o const repetido trava a página.


// Termina em .supabase.co, não .com.
const SUPABASE_URL = 'https://btjjbtjxcbvswgezpwgc.supabase.co';

// Chave pública: pode ficar no front porque quem protege os dados é o RLS do banco.
// Nunca coloque aqui a service_role, que passa por cima do RLS.
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ0ampidGp4Y2J2c3dnZXpwd2djIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODkzODYyMjIsImV4cCI6MjEwNDk2MjIyMn0.fgGA99SxR7pYcsg2Ezr6EKyi4PzelHaKP5Z-tcaWgn4';

// Fica aqui para não sobrar um `true` esquecido em outro arquivo. false = dados reais.
const MODO_DEMONSTRACAO = false;

// Sem internet o CDN não carrega: o cliente fica null e a tela mostra um aviso em vez de quebrar.
const supabaseClient = window.supabase
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

if (!supabaseClient) {
    console.error('A biblioteca do Supabase não carregou (CDN). Verifique a conexão com a internet.');
}

window.supabaseClient = supabaseClient;
window.MODO_DEMONSTRACAO = MODO_DEMONSTRACAO;
