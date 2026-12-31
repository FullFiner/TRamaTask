create or replace function pg_temp.probar_tiempo_real()
returns table (n bigint, resultado text)
language plpgsql
as $$
declare
  v_lider  uuid := 'a1000000-0000-4000-8000-000000000001';
  v_agente uuid := 'a1000000-0000-4000-8000-000000000002';
  v_rita   uuid := 'a1000000-0000-4000-8000-000000000003';
  v_viejo  timestamptz := '2000-01-01';
  v_proyecto uuid;
  v_tarea uuid;
  v_sub uuid;
  v_fecha timestamptz;
  v_filas int;
  v_texto text;
  v_codigo text;
  r text[] := '{}';
begin
  select string_agg(tablename, ',' order by tablename) into v_texto
  from pg_publication_tables
  where pubname = 'supabase_realtime' and schemaname = 'public';
  r := r || (case when v_texto = 'avances,notificaciones,proyectos,tareas' then '✅ ' else '❌ ' end
    || 'En tiempo real van proyectos, tareas, avances y avisos (y nada más)');

  begin
    insert into auth.users (id, email, raw_user_meta_data) values
      (v_lider,  'lider@vivo.test',  '{"nombre": "Lía Líder"}'),
      (v_agente, 'agente@vivo.test', '{"nombre": "Agustín Agente"}'),
      (v_rita,   'rita@vivo.test',   '{"nombre": "Rita Revisora"}');

    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);

    insert into public.proyectos (nombre) values ('En vivo') returning id into v_proyecto;
    reset role;
    insert into public.miembros (proyecto_id, usuario_id) values (v_proyecto, v_rita);
    set local role authenticated;
    insert into public.tareas (proyecto_id, titulo) values (v_proyecto, 'Informe') returning id into v_tarea;

    reset role;
    update public.tareas set actualizado_en = v_viejo where id = v_tarea;
    update public.proyectos set actualizado_en = v_viejo where id = v_proyecto;
    set local role authenticated;

    insert into public.encargados (tarea_id, usuario_id) values (v_tarea, v_rita);
    select actualizado_en into v_fecha from public.tareas where id = v_tarea;
    r := r || (case when v_fecha > v_viejo then '✅ ' else '❌ ' end || 'Asignar un encargado marca la tarea como cambiada');

    reset role;
    update public.tareas set actualizado_en = v_viejo where id = v_tarea;
    set local role authenticated;

    delete from public.encargados where tarea_id = v_tarea and usuario_id = v_rita;
    select actualizado_en into v_fecha from public.tareas where id = v_tarea;
    r := r || (case when v_fecha > v_viejo then '✅ ' else '❌ ' end || 'Quitar un encargado marca la tarea como cambiada');

    perform public.pedir_revision(v_tarea, 'personas', array[v_rita]);
    reset role;
    update public.tareas set actualizado_en = v_viejo where id = v_tarea;
    update public.proyectos set actualizado_en = v_viejo where id = v_proyecto;
    set local role authenticated;

    delete from public.miembros where proyecto_id = v_proyecto and usuario_id = v_rita;
    select actualizado_en into v_fecha from public.tareas where id = v_tarea;
    r := r || (case when v_fecha > v_viejo then '✅ ' else '❌ ' end || 'Si un revisor sale del proyecto, la tarea queda marcada como cambiada');

    select actualizado_en into v_fecha from public.proyectos where id = v_proyecto;
    r := r || (case when v_fecha > v_viejo then '✅ ' else '❌ ' end || 'Si alguien sale, el proyecto queda marcado como cambiado');

    reset role;
    update public.proyectos set actualizado_en = v_viejo where id = v_proyecto;
    set local role authenticated;

    select codigo into v_codigo from public.invitaciones where proyecto_id = v_proyecto;
    perform set_config('request.jwt.claims', json_build_object('sub', v_agente, 'role', 'authenticated')::text, true);
    perform public.unirse_con_codigo(v_codigo);

    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);
    select actualizado_en into v_fecha from public.proyectos where id = v_proyecto;
    r := r || (case when v_fecha > v_viejo then '✅ ' else '❌ ' end || 'Si alguien entra con el link, el proyecto queda marcado como cambiado');

    reset role;
    update public.proyectos set actualizado_en = v_viejo where id = v_proyecto;
    set local role authenticated;

    update public.miembros set rol = 'lider' where proyecto_id = v_proyecto and usuario_id = v_agente;
    select actualizado_en into v_fecha from public.proyectos where id = v_proyecto;
    r := r || (case when v_fecha > v_viejo then '✅ ' else '❌ ' end || 'Cambiar un rol marca el proyecto como cambiado');

    begin
      update public.proyectos set actualizado_en = now() where id = v_proyecto;
      r := r || '❌ Alguien cambió a mano la marca del proyecto'::text;
    exception when others then
      r := r || '✅ Nadie cambia a mano la marca del proyecto'::text;
    end;

    perform set_config('request.jwt.claims', json_build_object('sub', v_agente, 'role', 'authenticated')::text, true);
    insert into public.tareas (proyecto_id, padre_id, titulo) values (v_proyecto, v_tarea, 'Bibliografía') returning id into v_sub;

    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);
    delete from public.tareas where id = v_tarea;
    select count(*) into v_filas from public.tareas where id in (v_tarea, v_sub);
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Borrar una tarea con encargados y subtareas sigue funcionando');

    delete from public.proyectos where id = v_proyecto;
    select count(*) into v_filas from public.proyectos where id = v_proyecto;
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Borrar un proyecto con miembros sigue funcionando');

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

select * from pg_temp.probar_tiempo_real();
