create or replace function pg_temp.probar_seguridad()
returns table (n bigint, resultado text)
language plpgsql
as $$
declare
  v_lider  uuid := 'f0000000-0000-4000-8000-000000000001';
  v_agente uuid := 'f0000000-0000-4000-8000-000000000002';
  v_otro   uuid := 'f0000000-0000-4000-8000-000000000003';
  v_ajeno  uuid := 'f0000000-0000-4000-8000-000000000004';
  v_proyecto uuid;
  v_tarea uuid;
  v_codigo text;
  v_nuevo text;
  v_filas int;
  v_texto text;
  v_carpeta text;
  r text[] := '{}';
begin
  begin
    insert into auth.users (id, email, raw_user_meta_data) values
      (v_lider,  'lider@seguridad.test',  '{"nombre": "Lía Líder"}'),
      (v_agente, 'agente@seguridad.test', '{"nombre": "Agustín Agente"}'),
      (v_otro,   'otro@seguridad.test',   jsonb_build_object('nombre', repeat('n', 500), 'apodo', repeat('a', 500))),
      (v_ajeno,  'ajeno@seguridad.test',  '{"nombre": "Andrés Ajeno"}');

    select count(*) into v_filas from public.usuarios
    where id = v_otro and char_length(nombre) = 80 and char_length(apodo) = 40;
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'Un nombre gigante al registrarse se recorta y no bloquea la cuenta');

    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);

    insert into public.proyectos (nombre, fecha_limite) values ('Seguro', '2030-06-30') returning id into v_proyecto;
    select codigo into v_codigo from public.invitaciones where proyecto_id = v_proyecto;

    begin
      insert into public.miembros (proyecto_id, usuario_id) values (v_proyecto, v_ajeno);
      r := r || '❌ Un líder metió a alguien sin su permiso'::text;
      delete from public.miembros where proyecto_id = v_proyecto and usuario_id = v_ajeno;
      select codigo into v_codigo from public.invitaciones where proyecto_id = v_proyecto;
    exception when others then
      r := r || '✅ Un líder no puede meter a alguien sin su permiso'::text;
    end;

    perform set_config('request.jwt.claims', json_build_object('sub', v_agente, 'role', 'authenticated')::text, true);
    perform public.unirse_con_codigo(v_codigo);
    perform set_config('request.jwt.claims', json_build_object('sub', v_otro, 'role', 'authenticated')::text, true);
    perform public.unirse_con_codigo(v_codigo);
    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);

    insert into public.tareas (proyecto_id, titulo) values (v_proyecto, 'Informe') returning id into v_tarea;
    insert into public.encargados (tarea_id, usuario_id) values (v_tarea, v_agente);

    perform set_config('request.jwt.claims', json_build_object('sub', v_agente, 'role', 'authenticated')::text, true);
    v_carpeta := '/storage/v1/object/public/fotos/' || v_agente || '/';

    begin
      update public.usuarios set foto_url = 'https://espia.example' || v_carpeta || '1.png' where id = v_agente;
      r := r || '❌ La foto puede venir de un servidor ajeno'::text;
    exception when others then
      r := r || '✅ La foto no puede venir de un servidor ajeno'::text;
    end;

    begin
      update public.usuarios set foto_url = 'https://abc.supabase.co.espia.example' || v_carpeta || '1.png' where id = v_agente;
      r := r || '❌ Se pudo disfrazar un servidor ajeno'::text;
    exception when others then
      r := r || '✅ No sirve disfrazar un servidor ajeno'::text;
    end;

    begin
      update public.usuarios set foto_url = 'https://abc.supabase.co/storage/v1/object/public/fotos/' || v_lider || '/1.png' where id = v_agente;
      r := r || '❌ Se pudo usar la foto de otra persona'::text;
    exception when others then
      r := r || '✅ No se puede usar la foto de otra persona'::text;
    end;

    update public.usuarios set foto_url = 'https://abc.supabase.co' || v_carpeta || '1767000000000.webp' where id = v_agente;
    get diagnostics v_filas = row_count;
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'La foto propia se guarda bien');

    begin
      update public.tareas set estado = 'en_revision' where id = v_tarea;
      r := r || '❌ Se entró a revisión sin elegir a nadie'::text;
    exception when others then
      r := r || '✅ No se entra a revisión sin elegir a quién'::text;
    end;

    begin
      insert into public.tareas (proyecto_id, padre_id, titulo, estado) values (v_proyecto, v_tarea, 'Trampa', 'en_revision');
      r := r || '❌ Se creó una tarea que ya estaba en revisión'::text;
    exception when others then
      r := r || '✅ No se crea una tarea con otro estado'::text;
    end;

    perform public.pedir_revision(v_tarea, 'lideres', '{}', 'Mírala');
    select estado into v_texto from public.tareas where id = v_tarea;
    r := r || (case when v_texto = 'en_revision' then '✅ ' else '❌ ' end || 'Pedir revisión sigue funcionando');

    delete from public.avances where tarea_id = v_tarea and tipo = 'revision_pedida';
    get diagnostics v_filas = row_count;
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'No se borran los registros de una revisión');

    insert into public.avances (tarea_id, nota) values (v_tarea, 'Voy bien');
    delete from public.avances where tarea_id = v_tarea and tipo = 'nota';
    get diagnostics v_filas = row_count;
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'Cada uno borra sus notas');

    begin
      insert into public.avances (tarea_id, nota) values (v_tarea, repeat('x', 2001));
      r := r || '❌ Se guardó una nota gigante'::text;
    exception when others then
      r := r || '✅ No se guardan notas gigantes'::text;
    end;

    begin
      update public.tareas set titulo = repeat('x', 121) where id = v_tarea;
      r := r || '❌ Se guardó un título gigante'::text;
    exception when others then
      r := r || '✅ No se guardan títulos gigantes'::text;
    end;

    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);

    begin
      perform public.comentar_revision(v_tarea, repeat('x', 100000));
      r := r || '❌ Se guardó un comentario gigante'::text;
    exception when check_violation then
      r := r || '✅ No se guardan comentarios gigantes'::text;
    end;

    perform set_config('request.jwt.claims', json_build_object('sub', v_ajeno, 'role', 'authenticated')::text, true);

    v_texto := '';
    begin
      insert into public.tareas (proyecto_id, titulo, fecha_limite) values (v_proyecto, 'Espía', '2031-01-01');
    exception when others then
      v_texto := sqlerrm;
    end;
    r := r || (case when v_texto <> '' and v_texto not like '%2030%' then '✅ ' else '❌ ' end || 'Un ajeno no averigua la fecha del proyecto');

    v_texto := '';
    begin
      insert into public.encargados (tarea_id, usuario_id) values (v_tarea, v_ajeno);
    exception when others then
      v_texto := sqlerrm;
    end;
    r := r || (case when v_texto = 'Tarea no encontrada' then '✅ ' else '❌ ' end || 'Un ajeno no averigua quién está en un proyecto');

    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);
    select codigo into v_codigo from public.invitaciones where proyecto_id = v_proyecto;
    delete from public.miembros where proyecto_id = v_proyecto and usuario_id = v_agente;
    select codigo into v_nuevo from public.invitaciones where proyecto_id = v_proyecto;
    r := r || (case when v_nuevo <> v_codigo then '✅ ' else '❌ ' end || 'Al sacar a alguien cambia el link');

    perform set_config('request.jwt.claims', json_build_object('sub', v_agente, 'role', 'authenticated')::text, true);

    begin
      perform public.unirse_con_codigo(v_codigo);
      r := r || '❌ Quien fue sacado volvió con el link viejo'::text;
    exception when others then
      r := r || '✅ Quien fue sacado no vuelve con el link viejo'::text;
    end;

    perform set_config('request.jwt.claims', json_build_object('sub', v_otro, 'role', 'authenticated')::text, true);
    delete from public.miembros where proyecto_id = v_proyecto and usuario_id = v_otro;
    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);
    select codigo into v_texto from public.invitaciones where proyecto_id = v_proyecto;
    r := r || (case when v_texto = v_nuevo then '✅ ' else '❌ ' end || 'Si alguien sale por su cuenta, el link no cambia');

    perform set_config('request.jwt.claims', json_build_object('sub', v_otro, 'role', 'authenticated')::text, true);
    perform public.unirse_con_codigo(v_nuevo);
    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);
    delete from public.proyectos where id = v_proyecto;
    get diagnostics v_filas = row_count;
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'El líder puede borrar un proyecto con más miembros');

    reset role;

    select count(*) into v_filas
    from pg_catalog.pg_tables t
    where t.schemaname = 'public'
      and has_table_privilege('anon', format('%I.%I', t.schemaname, t.tablename), 'select, insert, update, delete');
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Sin sesión no se toca ninguna tabla');

    select count(*) into v_filas
    from pg_catalog.pg_class c
    join pg_catalog.pg_namespace e on e.oid = c.relnamespace
    where e.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity;
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Todas las tablas tienen Row Level Security');

    select count(*) into v_filas
    from pg_catalog.pg_proc p
    join pg_catalog.pg_namespace e on e.oid = p.pronamespace
    where e.nspname in ('public', 'privado')
      and p.prorettype not in ('pg_catalog.trigger'::regtype, 'pg_catalog.event_trigger'::regtype)
      and has_function_privilege('anon', p.oid, 'execute');
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Sin sesión no se ejecuta ninguna función');

    select count(*) into v_filas
    from pg_catalog.pg_proc p
    join pg_catalog.pg_namespace e on e.oid = p.pronamespace
    where e.nspname in ('public', 'privado') and p.prosecdef and p.proconfig is null;
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Las funciones con permisos altos tienen la ruta de búsqueda fija');

    raise exception 'deshacer';
  exception when others then
    if sqlerrm <> 'deshacer' then
      raise;
    end if;
  end;

  return query
  select x.orden, x.texto from unnest(r) with ordinality as x(texto, orden);
end;
$$;

select * from pg_temp.probar_seguridad();
