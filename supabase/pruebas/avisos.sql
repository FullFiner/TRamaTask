create or replace function pg_temp.probar_avisos()
returns table (n bigint, resultado text)
language plpgsql
as $$
declare
  v_lider  uuid := 'f0000000-0000-4000-8000-000000000001';
  v_agente uuid := 'f0000000-0000-4000-8000-000000000002';
  v_rita   uuid := 'f0000000-0000-4000-8000-000000000003';
  v_miron  uuid := 'f0000000-0000-4000-8000-000000000004';
  v_ajeno  uuid := 'f0000000-0000-4000-8000-000000000005';
  v_proyecto uuid;
  v_madre uuid;
  v_sub uuid;
  v_otra uuid;
  v_aviso uuid;
  v_actor uuid;
  v_proy uuid;
  v_texto text;
  v_filas int;
  r text[] := '{}';
begin
  begin
    insert into auth.users (id, email, raw_user_meta_data) values
      (v_lider,  'lider@avisos.test',  '{"nombre": "Lía Líder"}'),
      (v_agente, 'agente@avisos.test', '{"nombre": "Agustín Agente"}'),
      (v_rita,   'rita@avisos.test',   '{"nombre": "Rita Revisora"}'),
      (v_miron,  'miron@avisos.test',  '{"nombre": "Mario Mirón"}'),
      (v_ajeno,  'ajeno@avisos.test',  '{"nombre": "Andrés Ajeno"}');

    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);

    insert into public.proyectos (nombre) values ('Proyecto con avisos') returning id into v_proyecto;
    reset role;
    insert into public.miembros (proyecto_id, usuario_id) values (v_proyecto, v_agente), (v_proyecto, v_rita), (v_proyecto, v_miron);
    set local role authenticated;
    insert into public.tareas (proyecto_id, titulo) values (v_proyecto, 'Informe') returning id into v_madre;
    insert into public.tareas (proyecto_id, titulo) values (v_proyecto, 'Póster') returning id into v_otra;
    insert into public.encargados (tarea_id, usuario_id) values (v_madre, v_agente), (v_madre, v_lider), (v_otra, v_agente);

    select count(*) into v_filas from public.notificaciones;
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Nadie recibe aviso de lo que hizo uno mismo');

    perform set_config('request.jwt.claims', json_build_object('sub', v_agente, 'role', 'authenticated')::text, true);

    select count(*) into v_filas from public.notificaciones where tipo = 'encargado_asignado';
    select actor_id, proyecto_id into v_actor, v_proy from public.notificaciones where tarea_id = v_madre and tipo = 'encargado_asignado';
    r := r || (case when v_filas = 2 and v_actor = v_lider and v_proy = v_proyecto then '✅ ' else '❌ ' end
      || 'Al asignar encargado le llega un aviso con quién lo hizo y en qué proyecto');

    insert into public.tareas (proyecto_id, padre_id, titulo) values (v_proyecto, v_madre, 'Bibliografía') returning id into v_sub;
    select count(*) into v_filas from public.notificaciones where tarea_id = v_sub;
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Crear una subtarea propia no avisa a uno mismo');

    perform public.pedir_revision(v_otra, 'personas', array[v_rita], 'Mira los colores');

    perform set_config('request.jwt.claims', json_build_object('sub', v_rita, 'role', 'authenticated')::text, true);

    select id, mensaje into v_aviso, v_texto from public.notificaciones where tarea_id = v_otra and tipo = 'revision_pedida';
    r := r || (case when v_aviso is not null and v_texto = 'Mira los colores' then '✅ ' else '❌ ' end
      || 'A quien se le pide revisión le llega el aviso con el mensaje');

    perform set_config('request.jwt.claims', json_build_object('sub', v_miron, 'role', 'authenticated')::text, true);

    select count(*) into v_filas from public.notificaciones;
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'A quien no se le pidió revisión no le llega nada');

    select count(*) into v_filas from public.notificaciones where id = v_aviso;
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Nadie ve avisos ajenos');

    perform set_config('request.jwt.claims', json_build_object('sub', v_rita, 'role', 'authenticated')::text, true);

    perform public.comentar_revision(v_otra, 'El azul no se lee');

    perform set_config('request.jwt.claims', json_build_object('sub', v_agente, 'role', 'authenticated')::text, true);

    select mensaje into v_texto from public.notificaciones where tarea_id = v_otra and tipo = 'nuevo_comentario';
    r := r || (case when v_texto = 'El azul no se lee' then '✅ ' else '❌ ' end || 'Los encargados reciben los comentarios de la revisión');

    perform set_config('request.jwt.claims', json_build_object('sub', v_rita, 'role', 'authenticated')::text, true);

    perform public.aprobar_tarea(v_otra);

    perform set_config('request.jwt.claims', json_build_object('sub', v_agente, 'role', 'authenticated')::text, true);

    select count(*) into v_filas from public.notificaciones where tarea_id = v_otra and tipo = 'tarea_aprobada';
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'Los encargados saben que su tarea fue aprobada');

    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);

    select count(*) into v_filas from public.notificaciones where tarea_id = v_otra and tipo = 'tarea_lista';
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'El líder sabe cuando una tarea queda lista');

    perform public.devolver_tarea(v_otra, 'Falta la fuente');

    perform set_config('request.jwt.claims', json_build_object('sub', v_agente, 'role', 'authenticated')::text, true);

    select mensaje into v_texto from public.notificaciones where tarea_id = v_otra and tipo = 'tarea_devuelta';
    r := r || (case when v_texto = 'Falta la fuente' then '✅ ' else '❌ ' end || 'Los encargados saben que el líder devolvió su tarea');

    perform public.pedir_revision(v_otra, 'lideres');

    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);

    select count(*) into v_filas from public.notificaciones where tarea_id = v_otra and tipo = 'revision_pedida';
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'Pedir revisión a líderes les avisa a ellos');

    perform public.devolver_tarea(v_otra, 'Agranda el título');

    perform set_config('request.jwt.claims', json_build_object('sub', v_agente, 'role', 'authenticated')::text, true);

    select count(*) into v_filas from public.notificaciones where tarea_id = v_otra and tipo = 'cambios_pedidos';
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'Los encargados saben que les pidieron cambios');

    update public.tareas set estado = 'lista' where id in (v_sub, v_madre);

    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);

    select count(*) into v_filas from public.notificaciones where tipo = 'tarea_lista' and tarea_id in (v_sub, v_madre);
    r := r || (case when v_filas = 2 then '✅ ' else '❌ ' end || 'Marcar lista directo también avisa al líder');

    update public.tareas set estado = 'pendiente' where id = v_sub;

    perform set_config('request.jwt.claims', json_build_object('sub', v_agente, 'role', 'authenticated')::text, true);

    select count(*) into v_filas from public.notificaciones where tarea_id = v_madre and tipo = 'tarea_reabierta' and mensaje like '%Bibliografía%';
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'Si la madre se reabre, sus encargados lo saben y por qué');

    update public.notificaciones set leida = true where tarea_id = v_otra;
    get diagnostics v_filas = row_count;
    r := r || (case when v_filas >= 3 then '✅ ' else '❌ ' end || 'Cada uno marca sus avisos como leídos');

    begin
      insert into public.notificaciones (destinatario_id, tarea_id, proyecto_id, tipo)
      values (v_rita, v_otra, v_proyecto, 'tarea_lista');
      r := r || '❌ Alguien inventó un aviso a mano'::text;
    exception when others then
      r := r || '✅ Nadie puede inventar avisos a mano'::text;
    end;

    begin
      update public.notificaciones set mensaje = 'otro' where tarea_id = v_otra;
      r := r || '❌ Alguien cambió el texto de un aviso'::text;
    exception when others then
      r := r || '✅ Nadie puede cambiar el texto de un aviso'::text;
    end;

    perform public.pedir_revision(v_otra, 'personas', array[v_rita]);

    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);
    delete from public.miembros where proyecto_id = v_proyecto and usuario_id = v_rita;

    perform set_config('request.jwt.claims', json_build_object('sub', v_rita, 'role', 'authenticated')::text, true);
    select count(*) into v_filas from public.notificaciones;
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Al sacar a alguien del proyecto se borran sus avisos de ese proyecto');

    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);
    select count(*) into v_filas from public.revisores where tarea_id = v_otra;
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Y deja de ser revisora de sus tareas');

    begin
      perform set_config('request.jwt.claims', json_build_object('sub', v_agente, 'role', 'authenticated')::text, true);
      perform public.pedir_revision(v_otra, 'personas', array[v_rita, v_ajeno]);
      r := r || '❌ Se pidió revisión a alguien fuera del proyecto'::text;
    exception when others then
      r := r || '✅ No se pide revisión a gente fuera del proyecto'::text;
    end;

    perform set_config('request.jwt.claims', json_build_object('sub', v_ajeno, 'role', 'authenticated')::text, true);
    select count(*) into v_filas from public.notificaciones;
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Un ajeno nunca recibe avisos del proyecto');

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

select * from pg_temp.probar_avisos();
