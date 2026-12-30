create or replace function pg_temp.probar_reapertura()
returns table (n bigint, resultado text)
language plpgsql
as $$
declare
  v_lider  uuid := 'e0000000-0000-4000-8000-000000000001';
  v_agente uuid := 'e0000000-0000-4000-8000-000000000002';
  v_otro   uuid := 'e0000000-0000-4000-8000-000000000003';
  v_proyecto uuid;
  v_madre uuid;
  v_s1 uuid;
  v_s1a uuid;
  v_s2 uuid;
  v_s3 uuid;
  v_filas int;
  v_texto text;
  r text[] := '{}';
begin
  begin
    insert into auth.users (id, email, raw_user_meta_data) values
      (v_lider,  'lider@reapertura.test',  '{"nombre": "Lía Líder"}'),
      (v_agente, 'agente@reapertura.test', '{"nombre": "Agustín Agente"}'),
      (v_otro,   'otro@reapertura.test',   '{"nombre": "Olga Otra"}');

    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);

    insert into public.proyectos (nombre) values ('Reaperturas') returning id into v_proyecto;
    reset role;
    insert into public.miembros (proyecto_id, usuario_id) values (v_proyecto, v_agente), (v_proyecto, v_otro);
    set local role authenticated;
    insert into public.tareas (proyecto_id, titulo) values (v_proyecto, 'Informe') returning id into v_madre;
    insert into public.encargados (tarea_id, usuario_id) values (v_madre, v_agente);

    perform set_config('request.jwt.claims', json_build_object('sub', v_agente, 'role', 'authenticated')::text, true);

    insert into public.tareas (proyecto_id, padre_id, titulo) values (v_proyecto, v_madre, 'Capítulo 1') returning id into v_s1;
    insert into public.tareas (proyecto_id, padre_id, titulo) values (v_proyecto, v_s1, 'Bibliografía') returning id into v_s1a;
    insert into public.tareas (proyecto_id, padre_id, titulo) values (v_proyecto, v_madre, 'Capítulo 2') returning id into v_s2;

    select count(*) into v_filas from public.avances where tipo = 'reapertura';
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Crear subtareas en tareas pendientes no deja registros de más');

    update public.tareas set estado = 'lista' where id in (v_s1a, v_s1, v_s2, v_madre);

    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);
    insert into public.encargados (tarea_id, usuario_id) values (v_s1a, v_otro);

    perform set_config('request.jwt.claims', json_build_object('sub', v_otro, 'role', 'authenticated')::text, true);

    update public.tareas set estado = 'pendiente' where id = v_s1a;

    select count(*) into v_filas from public.tareas where id in (v_s1, v_madre) and estado = 'pendiente';
    r := r || (case when v_filas = 2 then '✅ ' else '❌ ' end || 'Al reabrir una sub-subtarea vuelven a pendiente su madre y su abuela');

    select count(*) into v_filas from public.tareas where id = v_s2 and estado = 'lista';
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'Las tareas hermanas no se tocan');

    select count(*) into v_filas from public.avances where tarea_id = v_madre and tipo = 'reapertura';
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'Cada tarea reabierta recibe un solo registro');

    select nota into v_texto from public.avances where tarea_id = v_madre and tipo = 'reapertura';
    r := r || (case when v_texto like '%Bibliografía%' then '✅ ' else '❌ ' end || 'El registro dice qué subtarea se reabrió');

    select count(*) into v_filas from public.avances where tarea_id = v_madre and tipo = 'reapertura' and autor_id = v_otro;
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'Funciona aunque quien reabre no sea encargado de la madre');

    perform set_config('request.jwt.claims', json_build_object('sub', v_agente, 'role', 'authenticated')::text, true);

    update public.tareas set estado = 'lista' where id in (v_s1a, v_s1);
    perform public.pedir_revision(v_madre, 'lideres');
    update public.tareas set estado = 'pendiente' where id = v_s2;
    select estado into v_texto from public.tareas where id = v_madre;
    r := r || (case when v_texto = 'pendiente' then '✅ ' else '❌ ' end || 'Una madre en revisión también vuelve a pendiente');

    update public.tareas set estado = 'lista' where id in (v_s2, v_madre);
    insert into public.tareas (proyecto_id, padre_id, titulo) values (v_proyecto, v_madre, 'Anexo') returning id into v_s3;
    select estado into v_texto from public.tareas where id = v_madre;
    select count(*) into v_filas from public.avances where tarea_id = v_madre and nota like '%se agregó la subtarea «Anexo»%';
    r := r || (case when v_texto = 'pendiente' and v_filas = 1 then '✅ ' else '❌ ' end || 'Agregar una subtarea a una tarea lista la reabre');

    update public.tareas set estado = 'lista' where id = v_madre;
    get diagnostics v_filas = row_count;
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'Se puede marcar la madre lista aunque falte una subtarea');

    perform public.pedir_revision(v_s3, 'lideres');
    select estado into v_texto from public.tareas where id = v_madre;
    r := r || (case when v_texto = 'lista' then '✅ ' else '❌ ' end || 'Mover una subtarea que no estaba lista no reabre nada');

    update public.tareas set estado = 'lista' where id = v_s3;
    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);
    perform public.devolver_tarea(v_s2, 'Faltan los gráficos');
    select estado into v_texto from public.tareas where id = v_madre;
    r := r || (case when v_texto = 'pendiente' then '✅ ' else '❌ ' end || 'Si el líder devuelve una subtarea lista, la madre también se reabre');

    select count(*) into v_filas from public.tareas where id = v_s1 and estado = 'lista';
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'Las ramas que no tienen que ver siguen listas');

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

select * from pg_temp.probar_reapertura();
