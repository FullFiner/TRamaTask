create or replace function pg_temp.probar_revision()
returns table (n bigint, resultado text)
language plpgsql
as $$
declare
  v_lider   uuid := 'd0000000-0000-4000-8000-000000000001';
  v_agente  uuid := 'd0000000-0000-4000-8000-000000000002';
  v_revisor uuid := 'd0000000-0000-4000-8000-000000000003';
  v_ajeno   uuid := 'd0000000-0000-4000-8000-000000000004';
  v_proyecto uuid;
  v_tarea uuid;
  v_estado text;
  v_tipo text;
  v_autor uuid;
  v_filas int;
  r text[] := '{}';
begin
  begin
    insert into auth.users (id, email, raw_user_meta_data) values
      (v_lider,   'lider@revision.test',   '{"nombre": "Lía Líder"}'),
      (v_agente,  'agente@revision.test',  '{"nombre": "Agustín Agente"}'),
      (v_revisor, 'revisor@revision.test', '{"nombre": "Rita Revisora"}'),
      (v_ajeno,   'ajeno@revision.test',   '{"nombre": "Andrés Ajeno"}');

    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);

    insert into public.proyectos (nombre) values ('Proyecto en revisión') returning id into v_proyecto;
    insert into public.miembros (proyecto_id, usuario_id) values (v_proyecto, v_agente), (v_proyecto, v_revisor);
    insert into public.tareas (proyecto_id, titulo) values (v_proyecto, 'Informe') returning id into v_tarea;
    insert into public.encargados (tarea_id, usuario_id) values (v_tarea, v_agente);

    perform set_config('request.jwt.claims', json_build_object('sub', v_agente, 'role', 'authenticated')::text, true);

    insert into public.avances (tarea_id, nota) values (v_tarea, 'Voy en la introducción');
    select tipo into v_tipo from public.avances where tarea_id = v_tarea;
    r := r || (case when v_tipo = 'nota' then '✅ ' else '❌ ' end || 'Un encargado escribe una nota de avance');

    begin
      insert into public.avances (tarea_id, nota) values (v_tarea, '   ');
      r := r || '❌ Se guardó una nota vacía'::text;
    exception when others then
      r := r || '✅ No se guardan notas vacías'::text;
    end;

    begin
      insert into public.avances (tarea_id, nota, tipo) values (v_tarea, 'Me apruebo solo', 'aprobacion');
      r := r || '❌ Alguien inventó una aprobación a mano'::text;
    exception when others then
      r := r || '✅ Nadie puede inventar una aprobación a mano'::text;
    end;

    perform set_config('request.jwt.claims', json_build_object('sub', v_revisor, 'role', 'authenticated')::text, true);

    begin
      perform public.aprobar_tarea(v_tarea);
      r := r || '❌ Se aprobó una tarea que no estaba en revisión'::text;
    exception when others then
      r := r || '✅ No se aprueba una tarea que no está en revisión'::text;
    end;

    perform set_config('request.jwt.claims', json_build_object('sub', v_agente, 'role', 'authenticated')::text, true);

    update public.tareas set estado = 'en_revision' where id = v_tarea;
    r := r || '✅ Un encargado pide revisión'::text;

    begin
      perform public.aprobar_tarea(v_tarea);
      r := r || '❌ Un encargado aprobó su propia tarea'::text;
    exception when others then
      r := r || '✅ Un encargado no aprueba su propia tarea'::text;
    end;

    perform set_config('request.jwt.claims', json_build_object('sub', v_ajeno, 'role', 'authenticated')::text, true);

    begin
      perform public.aprobar_tarea(v_tarea);
      r := r || '❌ Un ajeno aprobó la tarea'::text;
    exception when others then
      r := r || '✅ Un ajeno no puede aprobar'::text;
    end;

    perform set_config('request.jwt.claims', json_build_object('sub', v_revisor, 'role', 'authenticated')::text, true);

    begin
      perform public.devolver_tarea(v_tarea, '  ');
      r := r || '❌ Se pidieron cambios sin comentario'::text;
    exception when others then
      r := r || '✅ Pedir cambios exige un comentario'::text;
    end;

    perform public.devolver_tarea(v_tarea, 'Falta la bibliografía');
    select estado into v_estado from public.tareas where id = v_tarea;
    select tipo, autor_id into v_tipo, v_autor from public.avances where tarea_id = v_tarea order by creado_en desc, tipo desc limit 1;
    r := r || (case when v_estado = 'pendiente' and v_tipo = 'cambios' and v_autor = v_revisor then '✅ ' else '❌ ' end
      || 'Otro agente pide cambios: vuelve a pendiente y queda registrado');

    perform set_config('request.jwt.claims', json_build_object('sub', v_agente, 'role', 'authenticated')::text, true);
    update public.tareas set estado = 'en_revision' where id = v_tarea;

    perform set_config('request.jwt.claims', json_build_object('sub', v_revisor, 'role', 'authenticated')::text, true);

    perform public.aprobar_tarea(v_tarea);
    select estado into v_estado from public.tareas where id = v_tarea;
    select count(*) into v_filas from public.avances where tarea_id = v_tarea and tipo = 'aprobacion' and autor_id = v_revisor;
    r := r || (case when v_estado = 'lista' and v_filas = 1 then '✅ ' else '❌ ' end
      || 'Otro agente aprueba: pasa a lista y queda registrado');

    begin
      perform public.devolver_tarea(v_tarea, 'No me gusta');
      r := r || '❌ Un agente devolvió una tarea lista'::text;
    exception when others then
      r := r || '✅ Solo el líder devuelve una tarea lista'::text;
    end;

    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);

    perform public.devolver_tarea(v_tarea, 'Corrige el formato de las citas');
    select estado into v_estado from public.tareas where id = v_tarea;
    select count(*) into v_filas from public.avances where tarea_id = v_tarea and tipo = 'devolucion' and autor_id = v_lider;
    r := r || (case when v_estado = 'pendiente' and v_filas = 1 then '✅ ' else '❌ ' end
      || 'El líder devuelve una tarea lista con comentario');

    begin
      perform public.devolver_tarea(v_tarea, 'Otra vez');
      r := r || '❌ Se devolvió una tarea pendiente'::text;
    exception when others then
      r := r || '✅ No se devuelve una tarea pendiente'::text;
    end;

    perform set_config('request.jwt.claims', json_build_object('sub', v_agente, 'role', 'authenticated')::text, true);

    update public.tareas set estado = 'lista' where id = v_tarea;
    get diagnostics v_filas = row_count;
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'Un encargado puede marcar lista sin aprobación');

    select count(*) into v_filas from public.avances where tarea_id = v_tarea;
    r := r || (case when v_filas = 4 then '✅ ' else '❌ ' end || 'Todos los miembros ven el historial de avances');

    reset role;
    set local role anon;
    begin
      perform public.aprobar_tarea(v_tarea);
      r := r || '❌ Alguien sin sesión pudo aprobar'::text;
    exception when others then
      r := r || '✅ Sin sesión no se puede aprobar'::text;
    end;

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

select * from pg_temp.probar_revision();
