-- =====================================================================
-- HelpMe — 021: comentário e autor das avaliações só para quem tem conta (DEBT-015)
-- Decisão D11 (docs/DECISOES.md). Altera FR35/NFR15 da US-026.
--
-- PROBLEMA: a 001 deixou a tabela public.avaliacoes com leitura pública
-- ("avaliacoes: leitura publica", using (true), e grant select para anon).
-- A 019 mostrava só o primeiro nome do autor, mas a tabela continuava
-- aberta: qualquer visitante, sem login, lia usuario_id + profissional_id
-- e descobria quais profissionais cada cliente contratou. Com a foto de
-- perfil pública (US-031), isso identificaria a pessoa.
--
-- REGRA (D11): continuam PÚBLICOS a nota média, o total e a nota (estrelas)
-- e a data de cada avaliação. SÓ QUEM TEM CONTA vê o comentário e o
-- primeiro nome de quem avaliou.
--
-- O QUE FAZ:
--   1. Tabela: sai a leitura pública. O visitante (anon) perde todo acesso.
--      O logado lê pela tabela SÓ a própria avaliação (é o que a tela do
--      serviço e "Minhas contratações" usam, US-025). Ninguém lê usuario_id
--      de outra pessoa, nem logado.
--   2. avaliacoes_do_profissional (019): continua pública e com as mesmas
--      colunas, mas comentario e autor vêm NULL quando não há sessão.
--      Com sessão, autor nunca é NULL (nome vazio vira "Cliente"): é assim
--      que a tela sabe que deve mostrar o convite para entrar.
--   3. Média e total na view profissionais_publicos: a view é
--      security_invoker, então depois do item 1 a subconsulta enxergaria só
--      a avaliação do próprio usuário. Por isso passam a vir de
--      media_avaliacoes() e total_avaliacoes() (security definer), públicas.
--      A view tem as mesmas colunas, na mesma ordem e com os mesmos tipos
--      da 020.
--
-- QUANDO RODAR: uma vez, no SQL Editor, depois da 020. Não apaga dados e
-- pode ser rodada de novo. No final ela se confere sozinha. Depois, rode
-- supabase/testes/021_avaliacoes_so_logado.sql.
-- FRONT JUNTO: com o front antigo, o visitante veria as avaliações com
-- "Cliente" no lugar do nome e sem comentário (nada vaza, mas confunde).
-- Aplique a 021 e publique o front (profissional.html,
-- perfil-profissional.js) no mesmo momento.
-- =====================================================================


-- 1. Tabela -------------------------------------------------------------------------------------
drop policy if exists "avaliacoes: leitura publica" on public.avaliacoes;
drop policy if exists "avaliacoes: autor le a propria" on public.avaliacoes;

create policy "avaliacoes: autor le a propria"
    on public.avaliacoes for select to authenticated
    using (usuario_id = (select auth.uid()));

-- A 001 deu "grant select ... to anon"; a 018 já tirou insert/update/delete.
revoke all on public.avaliacoes from anon;


-- 2. Lista do perfil: nota e data para todos; comentário e autor só com sessão -----------------
create or replace function public.avaliacoes_do_profissional(p_profissional_id uuid)
returns table (nota smallint, comentario text, autor text, criada_em timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
    select a.nota,
           case when (select auth.uid()) is null then null else a.comentario end,
           -- Primeiro nome (igual à 019): espaços viram um, apara as pontas, primeira palavra.
           case when (select auth.uid()) is null then null
                else coalesce(nullif(split_part(btrim(regexp_replace(u.nome, '\s+', ' ', 'g')), ' ', 1), ''), 'Cliente') end,
           a.created_at
    from public.avaliacoes a
    join public.usuarios u on u.id = a.usuario_id
    where a.profissional_id = p_profissional_id
      and exists (select 1 from public.profissionais p
                  where p.id = p_profissional_id and p.status_aprovacao = 'aprovado')
    order by a.created_at desc, a.id desc
    limit 20;
$$;

comment on function public.avaliacoes_do_profissional(uuid) is
    'US-026 + D11: até 20 avaliações mais recentes de profissional aprovado. Nota e data para todos; comentário e primeiro nome do autor (NFR15) só com sessão (NULL para o visitante).';

revoke execute on function public.avaliacoes_do_profissional(uuid) from public;
grant execute on function public.avaliacoes_do_profissional(uuid) to anon, authenticated;


-- 3. Média e total --------------------------------------------------------------------------------
-- Públicas (D11): média com 1 casa (NULL se não houver avaliação) e total. Só números, nada de
-- quem avaliou. anon precisa de EXECUTE porque a view roda com o papel de quem consulta.
-- Só de profissional APROVADO (o mesmo que a view e a 019 mostram): chamadas direto pela API
-- não revelam a nota de quem está pendente, recusado ou suspenso (NULL e 0).
create or replace function public.media_avaliacoes(p_profissional_id uuid)
returns numeric
language sql
stable
security definer
set search_path = ''
as $$
    select round(avg(a.nota), 1) from public.avaliacoes a
    where a.profissional_id = p_profissional_id
      and exists (select 1 from public.profissionais p
                  where p.id = p_profissional_id and p.status_aprovacao = 'aprovado');
$$;

create or replace function public.total_avaliacoes(p_profissional_id uuid)
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
    select count(*) from public.avaliacoes a
    where a.profissional_id = p_profissional_id
      and exists (select 1 from public.profissionais p
                  where p.id = p_profissional_id and p.status_aprovacao = 'aprovado');
$$;

comment on function public.media_avaliacoes(uuid) is
    'D11: média das notas (1 casa) de um profissional aprovado, para todos; NULL sem avaliações ou não aprovado.';
comment on function public.total_avaliacoes(uuid) is
    'D11: quantidade de avaliações de um profissional aprovado, para todos; 0 se não aprovado.';

revoke execute on function public.media_avaliacoes(uuid) from public;
revoke execute on function public.total_avaliacoes(uuid) from public;
grant execute on function public.media_avaliacoes(uuid) to anon, authenticated;
grant execute on function public.total_avaliacoes(uuid) to anon, authenticated;

-- Mesmas colunas da 020; só a origem de media_notas e total_avaliacoes muda.
create or replace view public.profissionais_publicos
with (security_invoker = true)
as
select p.id,
       u.nome,
       p.whatsapp,
       public.telefone_publico(p.id) as telefone,
       p.cidade,
       p.bairro,
       p.descricao,
       p.created_at,
       coalesce(array_agg(distinct c.slug) filter (where c.slug is not null), '{}'::text[]) as categorias,
       public.media_avaliacoes(p.id) as media_notas,
       public.total_avaliacoes(p.id) as total_avaliacoes,
       u.foto_path
from public.profissionais p
join public.usuarios u on u.id = p.id
left join public.profissional_categoria pc on pc.profissional_id = p.id
left join public.categorias c on c.id = pc.categoria_id
where p.status_aprovacao = 'aprovado'
group by p.id, u.id;


-- 4. Autoconferência ----------------------------------------------------------------------------
do $$
declare
    v_fn text;
begin
    if exists (select 1 from pg_policy where polrelid = 'public.avaliacoes'::regclass
               and polname = 'avaliacoes: leitura publica') then
        raise exception '021: a leitura pública de avaliacoes continua';
    end if;
    if exists (select 1 from pg_policy where polrelid = 'public.avaliacoes'::regclass and polcmd = 'r'
               and polname <> 'avaliacoes: autor le a propria') then
        raise exception '021: há outra política de leitura em avaliacoes';
    end if;
    if has_table_privilege('anon', 'public.avaliacoes', 'SELECT')
    or has_column_privilege('anon', 'public.avaliacoes', 'usuario_id', 'SELECT') then
        raise exception '021: visitante ainda lê a tabela avaliacoes';
    end if;
    if not has_function_privilege('anon', 'public.avaliacoes_do_profissional(uuid)', 'EXECUTE')
    or not has_function_privilege('authenticated', 'public.avaliacoes_do_profissional(uuid)', 'EXECUTE') then
        raise exception '021: avaliacoes_do_profissional precisa ser chamável por visitante e logado';
    end if;
    if position('auth.uid()' in pg_get_functiondef('public.avaliacoes_do_profissional(uuid)'::regprocedure)) = 0 then
        raise exception '021: avaliacoes_do_profissional não esconde comentário e autor do visitante';
    end if;
    foreach v_fn in array array['public.avaliacoes_do_profissional(uuid)',
                                'public.media_avaliacoes(uuid)',
                                'public.total_avaliacoes(uuid)'] loop
        if not (select prosecdef from pg_proc where oid = v_fn::regprocedure) then
            raise exception '021: % precisa ser security definer', v_fn;
        end if;
        if not exists (select 1 from pg_proc p, unnest(p.proconfig) c
                       where p.oid = v_fn::regprocedure and c like 'search_path=%') then
            raise exception '021: % sem search_path fixo', v_fn;
        end if;
    end loop;
    if not has_function_privilege('anon', 'public.media_avaliacoes(uuid)', 'EXECUTE')
    or not has_function_privilege('anon', 'public.total_avaliacoes(uuid)', 'EXECUTE') then
        raise exception '021: a view quebraria para o visitante (sem EXECUTE nas funções de média/total)';
    end if;
    if pg_get_viewdef('public.profissionais_publicos'::regclass) like '%avaliacoes a%' then
        raise exception '021: a view ainda lê avaliacoes direto (veria só a do próprio usuário)';
    end if;
    raise notice '021 ok';
end $$;
