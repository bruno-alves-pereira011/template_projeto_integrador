-- TESTE 020 — cadastro seguro (SEC-001)
-- Rodar no SQL Editor do Supabase DEPOIS da migration 020. NÃO grava nada: o bloco termina com
-- raise exception, o Postgres desfaz tudo e o relatório volta na mensagem de erro ("RELATORIO: ...").
-- Usa as contas do seed: cliente@helpme.test e prof1@helpme.test.
-- Esperado: todos os itens "ok".
--   P1  cpf_valido aceita CPF certo e recusa dígito errado, repetido e curto
--   P2  cadastro pelo app sem CPF é recusado
--   P3  cadastro pelo app com CPF inválido é recusado
--   P4  cadastro pelo app com CPF válido grava o CPF em usuarios
--   P5  ... e apaga o CPF dos metadados do Auth (não vai no JWT)
--   P6  cadastro com CPF repetido é recusado
--   P7  cadastro pelo painel (sem tipo_usuario) continua funcionando sem CPF
--   P8  usuário logado não lê a coluna cpf (nem a própria)
--   P9  meu_cpf_mascarado devolve só o miolo do CPF
--   P10 conta sem CPF informa uma vez; trocar depois é recusado
--   P11 foto_path só aceita a pasta do próprio dono
--   P12 bucket: grava na própria pasta, não na pasta de outro
--   P13 visitante não chama handle_new_user nem meu_cpf_mascarado

do $$
declare
    v_cli  uuid := (select id from auth.users where email = 'cliente@helpme.test');
    v_prof uuid := (select id from auth.users where email = 'prof1@helpme.test');
    v_novo uuid := gen_random_uuid();
    v_txt  text;
    v_meta jsonb;
    r      text := '';
begin
    if v_cli is null or v_prof is null then
        raise exception 'RELATORIO: contas do seed não encontradas';
    end if;

    -- P1 ---------------------------------------------------------------------------------------
    r := r || case when public.cpf_valido('52998224725') and public.cpf_valido('11144477735')
                        and not public.cpf_valido('52998224724') and not public.cpf_valido('11111111111')
                        and not public.cpf_valido('5299822472') and not public.cpf_valido(null)
                   then 'P1 ok' else 'P1 FALHOU' end || ' | ';

    -- Libera o CPF de teste se alguma conta real já o usa (só dentro deste teste: tudo é desfeito).
    update public.usuarios set cpf = null where cpf in ('52998224725', '11144477735');

    -- P2 / P3: cadastro pelo app (tem tipo_usuario) ------------------------------------------------
    begin
        insert into auth.users (id, email, raw_user_meta_data)
        values (gen_random_uuid(), 'sec001-p2@helpme.test', '{"nome":"P2","tipo_usuario":"cliente"}');
        r := r || 'P2 FALHOU (criou sem CPF) | ';
    exception when others then r := r || 'P2 ok | ';
    end;

    begin
        insert into auth.users (id, email, raw_user_meta_data)
        values (gen_random_uuid(), 'sec001-p3@helpme.test', '{"nome":"P3","tipo_usuario":"cliente","cpf":"529.982.247-24"}');
        r := r || 'P3 FALHOU (aceitou CPF inválido) | ';
    exception when others then r := r || 'P3 ok | ';
    end;

    -- P4 / P5 ----------------------------------------------------------------------------------------
    insert into auth.users (id, email, raw_user_meta_data)
    values (v_novo, 'sec001-p4@helpme.test', '{"nome":"P4","tipo_usuario":"cliente","cpf":"529.982.247-25"}');
    select cpf into v_txt from public.usuarios where id = v_novo;
    r := r || case when v_txt = '52998224725' then 'P4 ok' else 'P4 FALHOU (' || coalesce(v_txt, 'null') || ')' end || ' | ';
    select raw_user_meta_data into v_meta from auth.users where id = v_novo;
    r := r || case when not (v_meta ? 'cpf') and v_meta ->> 'nome' = 'P4' then 'P5 ok' else 'P5 FALHOU (' || v_meta::text || ')' end || ' | ';

    -- P6 ---------------------------------------------------------------------------------------------
    begin
        insert into auth.users (id, email, raw_user_meta_data)
        values (gen_random_uuid(), 'sec001-p6@helpme.test', '{"nome":"P6","tipo_usuario":"profissional","cpf":"52998224725"}');
        r := r || 'P6 FALHOU (CPF repetido aceito) | ';
    exception when others then r := r || 'P6 ok (' || sqlerrm || ') | ';
    end;

    -- P7 ---------------------------------------------------------------------------------------------
    begin
        insert into auth.users (id, email, raw_user_meta_data) values (gen_random_uuid(), 'sec001-p7@helpme.test', '{}');
        r := r || 'P7 ok | ';
    exception when others then r := r || 'P7 FALHOU (' || sqlerrm || ') | ';
    end;

    -- P13 (antes de trocar de papel) ---------------------------------------------------------------
    r := r || case when not has_function_privilege('anon', 'public.handle_new_user()', 'execute')
                        and not has_function_privilege('authenticated', 'public.handle_new_user()', 'execute')
                        and not has_function_privilege('anon', 'public.meu_cpf_mascarado()', 'execute')
                   then 'P13 ok' else 'P13 FALHOU' end || ' | ';

    -- Daqui em diante: como o cliente do seed, pela API (papel authenticated + RLS) -------------------
    update public.usuarios set cpf = null where id = v_cli;
    perform set_config('request.jwt.claims', json_build_object('sub', v_cli, 'role', 'authenticated')::text, true);
    execute 'set local role authenticated';

    -- P8
    begin
        execute 'select cpf from public.usuarios where id = $1' into v_txt using v_cli;
        r := r || 'P8 FALHOU (leu cpf) | ';
    exception when insufficient_privilege then r := r || 'P8 ok | ';
    end;

    -- P10: informa uma vez (ok) e tenta trocar (recusado)
    begin
        update public.usuarios set cpf = '11144477735' where id = v_cli;
        r := r || 'P10a ok | ';
    exception when others then r := r || 'P10a FALHOU (' || sqlerrm || ') | ';
    end;
    begin
        update public.usuarios set cpf = '52998224725' where id = v_cli;
        r := r || 'P10b FALHOU (trocou o CPF) | ';
    exception when others then r := r || 'P10b ok | ';
    end;

    -- P9
    v_txt := public.meu_cpf_mascarado();
    r := r || case when v_txt = '***.444.777-**' then 'P9 ok' else 'P9 FALHOU (' || coalesce(v_txt, 'null') || ')' end || ' | ';

    -- P11
    begin
        update public.usuarios set foto_path = v_prof::text || '/' || gen_random_uuid()::text || '.webp' where id = v_cli;
        r := r || 'P11a FALHOU (foto na pasta de outro) | ';
    exception when check_violation then r := r || 'P11a ok | ';
    end;
    begin
        update public.usuarios set foto_path = v_cli::text || '/' || gen_random_uuid()::text || '.webp' where id = v_cli;
        r := r || 'P11b ok | ';
    exception when others then r := r || 'P11b FALHOU (' || sqlerrm || ') | ';
    end;

    -- P12: RLS do bucket (a API de Storage grava em storage.objects com o papel authenticated)
    begin
        insert into storage.objects (bucket_id, name, owner_id)
        values ('avatars', v_cli::text || '/' || gen_random_uuid()::text || '.webp', v_cli::text);
        r := r || 'P12a ok | ';
    exception when others then r := r || 'P12a FALHOU (' || sqlerrm || ') | ';
    end;
    begin
        insert into storage.objects (bucket_id, name, owner_id)
        values ('avatars', v_prof::text || '/' || gen_random_uuid()::text || '.webp', v_cli::text);
        r := r || 'P12b FALHOU (gravou na pasta de outro)';
    exception when others then r := r || 'P12b ok';
    end;

    raise exception 'RELATORIO: %', r;
end $$;
