-- TESTE 021_avaliacoes_so_logado.sql — DEBT-015 / D11 (notas públicas; comentário e autor só para quem tem conta)
-- Rodar no SQL Editor DEPOIS de aplicar supabase/migrations/021_avaliacoes_so_logado.sql.
-- NÃO grava nada: o bloco termina com raise exception, o Postgres desfaz tudo
-- e o relatório volta na mensagem de erro ("RELATORIO: ...").
-- Contas usadas: cliente@, prof1@ e prof2@helpme.test. Aqui dentro (desfeito no final): força o
-- prof1 como aprovado e grava duas avaliações dele direto como postgres (sem as regras da 018).
-- Resultado esperado: todas as linhas com "ok" e nenhuma com "FALHOU".
-- Substitui as linhas P1 e P5 do roteiro 019 (visitante lia autor e comentário), que passam a falhar por desenho.

do $$
declare
    v_cli uuid := (select id from auth.users where email = 'cliente@helpme.test');
    v_p1  uuid := (select id from auth.users where email = 'prof1@helpme.test');
    v_p2  uuid := (select id from auth.users where email = 'prof2@helpme.test');
    v_n   integer;
    v_txt text;
    v_media numeric;
    v_total bigint;
    r text := '';
begin
    if v_cli is null or v_p1 is null or v_p2 is null then
        raise exception 'RELATORIO: contas de teste não encontradas (cliente@, prof1@, prof2@)';
    end if;

    -- Preparação como postgres: duas avaliações do prof1 (cliente nota 5 com comentário, prof2 nota 3 sem).
    update public.profissionais set status_aprovacao = 'aprovado' where id = v_p1;
    update public.usuarios set nome = 'Ana Paula Rocha' where id = v_cli;
    update public.usuarios set nome = 'João da Silva' where id = v_p2;
    delete from public.avaliacoes where profissional_id = v_p1;
    insert into public.avaliacoes (usuario_id, profissional_id, nota, comentario, created_at) values
        (v_p2,  v_p1, 3, null,            now() - interval '2 days'),
        (v_cli, v_p1, 5, 'Ótimo serviço', now() - interval '1 day');

    -- ============ Visitante (sem login) ============
    perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
    execute 'set local role anon';

    begin
        select count(*) into v_n from public.avaliacoes;
        r := r || 'A1 FALHOU (visitante leu a tabela avaliacoes: ' || v_n || ' linhas)' || E'\n';
    exception when insufficient_privilege then
        r := r || 'A1 ok (visitante não lê a tabela avaliacoes, nem o usuario_id)' || E'\n';
    end;

    select string_agg(nota::text, ',' order by criada_em desc),
           count(*) filter (where comentario is not null or autor is not null)
      into v_txt, v_n
    from public.avaliacoes_do_profissional(v_p1);
    r := r || case when v_txt = '5,3' and v_n = 0
                   then 'A2 ok (visitante vê as notas, sem comentário e sem autor)'
                   else 'A2 FALHOU (notas=' || coalesce(v_txt, 'nada') || ', com comentário/autor=' || v_n || ')' end || E'\n';

    select media_notas, total_avaliacoes into v_media, v_total
    from public.profissionais_publicos where id = v_p1;
    r := r || case when v_media = 4.0 and v_total = 2
                   then 'A3 ok (visitante vê média 4,0 e total 2)'
                   else 'A3 FALHOU (media=' || coalesce(v_media::text, 'null')
                        || ', total=' || coalesce(v_total::text, 'null') || ')' end || E'\n';

    select count(*) into v_n from public.profissionais_publicos;
    r := r || case when v_n > 0 then 'A4 ok (o diretório continua público)' else 'A4 FALHOU (view vazia para o visitante)' end || E'\n';

    begin
        insert into public.avaliacoes (usuario_id, profissional_id, nota) values (v_cli, v_p1, 1);
        r := r || 'A5 FALHOU (visitante gravou avaliação)' || E'\n';
    exception when insufficient_privilege then
        r := r || 'A5 ok (visitante não grava avaliação)' || E'\n';
    end;
    execute 'reset role';

    -- ============ Cliente logado ============
    perform set_config('request.jwt.claims', json_build_object('sub', v_cli, 'role', 'authenticated')::text, true);
    execute 'set local role authenticated';

    select count(*) into v_n from public.avaliacoes where usuario_id <> v_cli;
    r := r || case when v_n = 0 then 'A6 ok (logado não lê avaliação de outra pessoa pela tabela)'
                   else 'A6 FALHOU (leu ' || v_n || ' de outras pessoas)' end || E'\n';

    select count(*) into v_n from public.avaliacoes where usuario_id = v_cli and profissional_id = v_p1;
    r := r || case when v_n = 1 then 'A7 ok (logado lê a própria avaliação, usada na tela do serviço)'
                   else 'A7 FALHOU (' || v_n || ')' end || E'\n';

    select string_agg(autor || ':' || nota || ':' || coalesce(comentario, '-'), ',' order by criada_em desc) into v_txt
    from public.avaliacoes_do_profissional(v_p1);
    r := r || case when v_txt = 'Ana:5:Ótimo serviço,João:3:-' then 'A8 ok (logado vê comentário e só o primeiro nome)'
                   else 'A8 FALHOU (' || coalesce(v_txt, 'nada') || ')' end || E'\n';

    select media_notas, total_avaliacoes into v_media, v_total
    from public.profissionais_publicos where id = v_p1;
    r := r || case when v_media = 4.0 and v_total = 2 then 'A9 ok (logado vê média 4,0 e total 2, contando todas, não só a própria)'
                   else 'A9 FALHOU (media=' || coalesce(v_media::text, 'null') || ', total=' || coalesce(v_total::text, 'null') || ')' end || E'\n';
    execute 'reset role';

    -- ============ Profissional logado (não é autor de nenhuma) ============
    perform set_config('request.jwt.claims', json_build_object('sub', v_p1, 'role', 'authenticated')::text, true);
    execute 'set local role authenticated';

    select count(*) into v_n from public.avaliacoes;
    r := r || case when v_n = 0 then 'A10 ok (profissional não lê pela tabela quem o avaliou)'
                   else 'A10 FALHOU (leu ' || v_n || ')' end || E'\n';

    select count(*) into v_n from public.avaliacoes_do_profissional(v_p1) where autor is not null;
    r := r || case when v_n = 2 then 'A11 ok (profissional vê as avaliações que recebeu, com o primeiro nome, pela função)'
                   else 'A11 FALHOU (' || v_n || ')' end || E'\n';
    execute 'reset role';

    -- ============ Profissional não aprovado: funções públicas não revelam a nota ============
    update public.profissionais set status_aprovacao = 'pendente' where id = v_p1;
    perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
    execute 'set local role anon';
    v_media := public.media_avaliacoes(v_p1);
    v_total := public.total_avaliacoes(v_p1);
    select count(*) into v_n from public.avaliacoes_do_profissional(v_p1);
    r := r || case when v_media is null and v_total = 0 and v_n = 0
                   then 'A13 ok (pendente: média, total e lista não aparecem pela API)'
                   else 'A13 FALHOU (media=' || coalesce(v_media::text, 'null') || ', total=' || coalesce(v_total::text, 'null')
                        || ', lista=' || v_n || ')' end || E'\n';
    execute 'reset role';
    update public.profissionais set status_aprovacao = 'aprovado' where id = v_p1;

    -- ============ Sem avaliações: média null e total 0 ============
    delete from public.avaliacoes where profissional_id = v_p1;
    perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
    execute 'set local role anon';
    select media_notas, total_avaliacoes into v_media, v_total
    from public.profissionais_publicos where id = v_p1;
    r := r || case when v_media is null and v_total = 0 then 'A12 ok (sem avaliações: média null, total 0)'
                   else 'A12 FALHOU (media=' || coalesce(v_media::text, 'null') || ', total=' || coalesce(v_total::text, 'null') || ')' end || E'\n';
    execute 'reset role';

    raise exception 'RELATORIO:%', E'\n' || r;
end;
$$;
