-- =====================================================================
-- HelpMe — 020: cadastro seguro (SEC-001)
-- CPF obrigatório e validado, foto de perfil com armazenamento protegido e
-- correções do linter de segurança ligadas ao cadastro.
-- Regra das coding-standards: validação redundante (front + banco). A senha
-- forte é validada no front (js/servicos/senha.js) e no Supabase Auth
-- (painel: Authentication -> Sign In / Providers -> Email -> Password
-- requirements). O banco não enxerga a senha em texto, por isso ela não
-- aparece aqui.
--
-- O QUE FAZ:
--   1. public.cpf_valido(text): 11 dígitos, não repetidos, dígitos
--      verificadores corretos.
--   2. usuarios.cpf (só dígitos, único) e usuarios.foto_path.
--        cpf       ninguém lê pela API (nem o dono); o dono vê a versão
--                  mascarada por meu_cpf_mascarado().
--        foto_path lido por quem já pode ver a linha (RLS) e na view
--                  profissionais_publicos; só aponta para a pasta do dono.
--   3. proteger_usuario: o CPF pode ser informado uma vez (contas antigas,
--      sem CPF) e nunca mais trocado pelo app. search_path fixo (linter).
--   4. handle_new_user: cadastro feito pelo app (tem tipo_usuario nos
--      metadados) EXIGE CPF válido e não repetido. Depois de copiar o CPF
--      para usuarios, apaga-o dos metadados do Auth: assim ele não fica em
--      auth.users nem viaja dentro do token (JWT) de toda requisição.
--      Conta criada pelo painel (Authentication -> Add user, usada pelo
--      seed) não tem tipo_usuario e continua sendo criada sem CPF.
--   5. Bucket "avatars": público para leitura (a foto aparece no perfil),
--      até 2 MB, só webp/jpeg/png. Cada usuário só grava, troca e apaga
--      arquivos na própria pasta <uid>/.
--   6. Linter: handle_new_user deixa de ser chamável pela API e
--      eh_papel_cliente_api ganha search_path fixo.
--
-- QUANDO RODAR: uma vez, no SQL Editor, depois da 019. Não apaga dados e
-- pode ser rodada de novo. No final ela se confere sozinha.
-- FRONT JUNTO: o cadastro novo manda o CPF. O cadastro ANTIGO (sem CPF),
-- depois desta migration, falha com "Database error saving new user".
-- Aplique a 020 e publique o front no mesmo momento.
-- =====================================================================


-- 1. Validação do CPF --------------------------------------------------------------------
create or replace function public.cpf_valido(p_cpf text)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
    d     int[];
    soma  int;
    dv    int;
    i     int;
begin
    if p_cpf is null or p_cpf !~ '^[0-9]{11}$' or p_cpf ~ '^([0-9])\1{10}$' then
        return false;
    end if;

    d := string_to_array(p_cpf, null)::int[];

    soma := 0;
    for i in 1..9 loop soma := soma + d[i] * (11 - i); end loop;
    dv := case when soma % 11 < 2 then 0 else 11 - soma % 11 end;
    if dv <> d[10] then return false; end if;

    soma := 0;
    for i in 1..10 loop soma := soma + d[i] * (12 - i); end loop;
    dv := case when soma % 11 < 2 then 0 else 11 - soma % 11 end;
    return dv = d[11];
end;
$$;


-- 2. Colunas novas -----------------------------------------------------------------------
alter table public.usuarios add column if not exists cpf text;
alter table public.usuarios add column if not exists foto_path text;

alter table public.usuarios drop constraint if exists usuarios_cpf_valido;
alter table public.usuarios add constraint usuarios_cpf_valido
    check (cpf is null or public.cpf_valido(cpf));

create unique index if not exists usuarios_cpf_unico on public.usuarios (cpf) where cpf is not null;

-- <uid>/<uuid>.<ext>: a foto só pode apontar para a pasta do próprio dono.
alter table public.usuarios drop constraint if exists usuarios_foto_path_formato;
alter table public.usuarios add constraint usuarios_foto_path_formato
    check (foto_path is null
           or foto_path ~ ('^' || id::text || '/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|jpg|png)$'));

comment on column public.usuarios.cpf is
    'CPF só com dígitos (020). Não é lido pela API; o dono vê a versão mascarada por meu_cpf_mascarado().';
comment on column public.usuarios.foto_path is
    'Caminho da foto no bucket avatars: <id>/<uuid>.<ext> (020).';

-- Leitura: foto sim (RLS continua escolhendo as linhas), CPF não.
revoke select (cpf) on public.usuarios from anon, authenticated;
grant select (foto_path) on public.usuarios to anon, authenticated;


-- 3. Proteção do CPF depois do cadastro ----------------------------------------------------
create or replace function public.eh_papel_cliente_api()
returns boolean
language sql
stable
set search_path = ''
as $$
    select current_user in ('anon', 'authenticated');
$$;

create or replace function public.proteger_usuario()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    if public.eh_papel_cliente_api() then
        if new.tipo_usuario is distinct from old.tipo_usuario then
            raise exception 'tipo_usuario não pode ser alterado depois do cadastro';
        end if;
        if new.id is distinct from old.id or new.created_at is distinct from old.created_at then
            raise exception 'id e created_at não podem ser alterados';
        end if;
        -- Conta antiga sem CPF pode informar uma vez; depois, só o suporte (SQL Editor) troca.
        if old.cpf is not null and new.cpf is distinct from old.cpf then
            raise exception 'O CPF não pode ser alterado depois de cadastrado.' using errcode = '22023';
        end if;
    end if;
    return new;
end;
$$;


-- 4. Cadastro exige CPF -------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_nome text;
    v_tipo text;
    v_cpf  text;
    v_pelo_app boolean;
begin
    v_nome := nullif(trim(new.raw_user_meta_data ->> 'nome'), '');
    v_tipo := new.raw_user_meta_data ->> 'tipo_usuario';
    v_pelo_app := coalesce(new.raw_user_meta_data, '{}'::jsonb) ? 'tipo_usuario';
    v_cpf := nullif(regexp_replace(coalesce(new.raw_user_meta_data ->> 'cpf', ''), '[^0-9]', '', 'g'), '');

    -- Valor ausente ou inválido vira 'cliente' (o tipo mais restrito).
    if v_tipo is null or v_tipo not in ('cliente', 'profissional') then
        v_tipo := 'cliente';
    end if;

    -- Sem nome no cadastro: usa a parte do e-mail antes do @.
    if v_nome is null then
        v_nome := split_part(coalesce(new.email, 'usuario'), '@', 1);
    end if;

    -- Cadastro pelo app: CPF obrigatório e válido. Pelo painel: CPF opcional, mas se vier, válido.
    if (v_pelo_app or v_cpf is not null) and not public.cpf_valido(v_cpf) then
        raise exception 'CPF ausente ou inválido.' using errcode = '22023';
    end if;

    begin
        insert into public.usuarios (id, nome, tipo_usuario, telefone, cpf)
        values (new.id, v_nome, v_tipo, nullif(trim(new.raw_user_meta_data ->> 'telefone'), ''), v_cpf)
        on conflict (id) do nothing;
    exception when unique_violation then
        raise exception 'Este CPF já está cadastrado.' using errcode = '23505';
    end;

    -- O CPF já está em usuarios: não deixa cópia nos metadados do Auth (nem no JWT).
    if new.raw_user_meta_data ? 'cpf' then
        update auth.users
           set raw_user_meta_data = raw_user_meta_data - 'cpf'
         where id = new.id;
    end if;

    return new;
end;
$$;

-- Função de trigger: não é para ser chamada pela API (linter 0028/0029).
revoke execute on function public.handle_new_user() from public, anon, authenticated;


-- O dono vê o próprio CPF mascarado ("***.456.789-**"), ou null se ainda não informou.
create or replace function public.meu_cpf_mascarado()
returns text
language sql
stable
security definer
set search_path = ''
as $$
    select case when u.cpf is null then null
                else '***.' || substr(u.cpf, 4, 3) || '.' || substr(u.cpf, 7, 3) || '-**' end
    from public.usuarios u
    where u.id = (select auth.uid());
$$;

revoke execute on function public.meu_cpf_mascarado() from public, anon;
grant execute on function public.meu_cpf_mascarado() to authenticated;


-- Foto no perfil público (mesmas colunas da 019 + foto_path no fim).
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
       (select round(avg(a.nota), 1) from public.avaliacoes a where a.profissional_id = p.id) as media_notas,
       (select count(*) from public.avaliacoes a where a.profissional_id = p.id) as total_avaliacoes,
       u.foto_path
from public.profissionais p
join public.usuarios u on u.id = p.id
left join public.profissional_categoria pc on pc.profissional_id = p.id
left join public.categorias c on c.id = pc.categoria_id
where p.status_aprovacao = 'aprovado'
group by p.id, u.id;


-- 5. Armazenamento das fotos -----------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update
    set public = excluded.public,
        file_size_limit = excluded.file_size_limit,
        allowed_mime_types = excluded.allowed_mime_types;

-- Só na própria pasta, e só um nível (<uid>/<arquivo>).
drop policy if exists "avatars: dono le a propria pasta" on storage.objects;
create policy "avatars: dono le a propria pasta" on storage.objects
    for select to authenticated
    using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "avatars: dono envia na propria pasta" on storage.objects;
create policy "avatars: dono envia na propria pasta" on storage.objects
    for insert to authenticated
    with check (bucket_id = 'avatars'
                and (storage.foldername(name))[1] = (select auth.uid())::text
                and array_length(storage.foldername(name), 1) = 1);

drop policy if exists "avatars: dono troca na propria pasta" on storage.objects;
create policy "avatars: dono troca na propria pasta" on storage.objects
    for update to authenticated
    using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
    with check (bucket_id = 'avatars'
                and (storage.foldername(name))[1] = (select auth.uid())::text
                and array_length(storage.foldername(name), 1) = 1);

drop policy if exists "avatars: dono apaga na propria pasta" on storage.objects;
create policy "avatars: dono apaga na propria pasta" on storage.objects
    for delete to authenticated
    using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);


-- 6. Autoconferência ---------------------------------------------------------------------------
do $$
begin
    if not public.cpf_valido('52998224725') then raise exception '020: CPF válido recusado'; end if;
    if public.cpf_valido('52998224724') then raise exception '020: dígito errado aceito'; end if;
    if public.cpf_valido('11111111111') then raise exception '020: CPF repetido aceito'; end if;
    if public.cpf_valido('5299822472') then raise exception '020: CPF curto aceito'; end if;
    if has_column_privilege('anon', 'public.usuarios', 'cpf', 'select')
       or has_column_privilege('authenticated', 'public.usuarios', 'cpf', 'select') then
        raise exception '020: cpf ainda legível pela API';
    end if;
    if has_function_privilege('anon', 'public.handle_new_user()', 'execute') then
        raise exception '020: handle_new_user ainda chamável pela API';
    end if;
    if not exists (select 1 from storage.buckets where id = 'avatars' and file_size_limit = 2097152) then
        raise exception '020: bucket avatars não configurado';
    end if;
    raise notice '020 ok';
end $$;
