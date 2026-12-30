create or replace function pg_temp.probar_revision()
returns table (n bigint, resultado text)
language plpgsql
as $$
declare
  v_lider  uuid := 'd0000000-0000-4000-8000-000000000001';
  v_agente uuid := 'd0000000-0000-4000-8000-000000000002';
  v_rita   uuid := 'd0000000-0000-4000-8000-000000000003';
  v_miron  uuid := 'd0000000-0000-4000-8000-000000000004';
  v_ajeno  uuid := 'd0000000-0000-4000-8000-000000000005';
  v_proyecto uuid;
  v_tarea uuid;
  v_estado text;
  v_tipo text;
  v_texto text;
  v_autor uuid;
  v_filas int;
  r text[] := '{}';
begin
  begin
    insert into auth.users (id, email, raw_user_meta_data) values
      (v_lider,  'lider@revision.test',  '{"nombre": "Lía Líder"}'),
      (v_agente, 'agente@revision.test', '{"nombre": "Agustín Agente"}'),
      (v_rita,   'rita@revision.test',   '{"nombre": "Rita Revisora"}'),
      (v_miron,  'miron@revision.test',  '{"nombre": "Mario Mirón"}'),
      (v_ajeno,  'ajeno@revision.test',  '{"nombre": "Andrés Ajeno"}');

    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);

    insert into public.proyectos (nombre) values ('Proyecto en revisión') returning id into v_proyecto;
    reset role;
    insert into public.miembros (proyecto_id, usuario_id) values (v_proyecto, v_agente), (v_proyecto, v_rita), (v_proyecto, v_miron);
    set local role authenticated;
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

    perform set_config('request.jwt.claims', json_build_object('sub', v_rita, 'role', 'authenticated')::text, true);

    begin
      perform public.aprobar_tarea(v_tarea);
      r := r || '❌ Se aprobó una tarea que no estaba en revisión'::text;
    exception when others then
      r := r || '✅ No se aprueba una tarea que no está en revisión'::text;
    end;

    perform set_config('request.jwt.claims', json_build_object('sub', v_miron, 'role', 'authenticated')::text, true);

    begin
      perform public.pedir_revision(v_tarea, 'lideres');
      r := r || '❌ Alguien que no es encargado pidió revisión'::text;
    exception when others then
      r := r || '✅ Solo los encargados o el líder piden revisión'::text;
    end;

    perform set_config('request.jwt.claims', json_build_object('sub', v_ajeno, 'role', 'authenticated')::text, true);

    begin
      perform public.pedir_revision(v_tarea, 'todos');
      r := r || '❌ Un ajeno pidió revisión'::text;
    exception when others then
      r := r || '✅ Un ajeno no puede pedir revisión'::text;
    end;

    perform set_config('request.jwt.claims', json_build_object('sub', v_agente, 'role', 'authenticated')::text, true);

    begin
      perform public.pedir_revision(v_tarea, 'cualquiera');
      r := r || '❌ Se aceptó un destino inventado'::text;
    exception when others then
      r := r || '✅ El destino debe ser líderes, todos o personas'::text;
    end;

    begin
      perform public.pedir_revision(v_tarea, 'personas', array[v_agente, v_ajeno]);
      r := r || '❌ Se pidió revisión sin nadie válido a quien pedirle'::text;
    exception when others then
      r := r || '✅ No se pide revisión a uno mismo ni a ajenos'::text;
    end;

    perform public.pedir_revision(v_tarea, 'personas', array[v_rita, v_agente, v_ajeno], '¿Está bien la introducción?');
    select estado into v_estado from public.tareas where id = v_tarea;
    select count(*) into v_filas from public.revisores where tarea_id = v_tarea and usuario_id = v_rita;
    r := r || (case when v_estado = 'en_revision' and v_filas = 1 then '✅ ' else '❌ ' end
      || 'Pedir revisión a una persona: pasa a revisión y solo ella queda como revisora');

    select nota into v_texto from public.avances where tarea_id = v_tarea and tipo = 'revision_pedida';
    r := r || (case when v_texto like 'Para: Rita Revisora%' and v_texto like '%introducción?' then '✅ ' else '❌ ' end
      || 'El historial dice a quién se le pidió y el mensaje');

    begin
      perform public.aprobar_tarea(v_tarea);
      r := r || '❌ Un encargado aprobó su propia tarea'::text;
    exception when others then
      r := r || '✅ Un encargado no aprueba su propia tarea'::text;
    end;

    perform set_config('request.jwt.claims', json_build_object('sub', v_miron, 'role', 'authenticated')::text, true);

    select count(*) into v_filas from public.revisores where tarea_id = v_tarea;
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'Los miembros ven a quién se le pidió revisión');

    begin
      perform public.aprobar_tarea(v_tarea);
      r := r || '❌ Alguien a quien no se le pidió aprobó la tarea'::text;
    exception when others then
      r := r || '✅ Solo aprueban los invitados a revisar'::text;
    end;

    begin
      perform public.devolver_tarea(v_tarea, 'Cámbialo');
      r := r || '❌ Alguien a quien no se le pidió pidió cambios'::text;
    exception when others then
      r := r || '✅ Solo piden cambios los invitados a revisar'::text;
    end;

    begin
      perform public.comentar_revision(v_tarea, 'Opino que...');
      r := r || '❌ Alguien a quien no se le pidió comentó la revisión'::text;
    exception when others then
      r := r || '✅ Solo comentan los invitados a revisar'::text;
    end;

    perform set_config('request.jwt.claims', json_build_object('sub', v_ajeno, 'role', 'authenticated')::text, true);

    select count(*) into v_filas from public.revisores where tarea_id = v_tarea;
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Un ajeno no ve los revisores');

    perform set_config('request.jwt.claims', json_build_object('sub', v_rita, 'role', 'authenticated')::text, true);

    begin
      perform public.comentar_revision(v_tarea, '  ');
      r := r || '❌ Se guardó un comentario vacío'::text;
    exception when others then
      r := r || '✅ No se guardan comentarios vacíos'::text;
    end;

    perform public.comentar_revision(v_tarea, 'La segunda parte está muy larga');
    select estado into v_estado from public.tareas where id = v_tarea;
    select count(*) into v_filas from public.avances where tarea_id = v_tarea and tipo = 'comentario' and autor_id = v_rita;
    r := r || (case when v_estado = 'en_revision' and v_filas = 1 then '✅ ' else '❌ ' end
      || 'La revisora comenta sin cambiar el estado');

    begin
      perform public.devolver_tarea(v_tarea, '  ');
      r := r || '❌ Se pidieron cambios sin comentario'::text;
    exception when others then
      r := r || '✅ Pedir cambios exige un comentario'::text;
    end;

    perform public.devolver_tarea(v_tarea, 'Falta la bibliografía');
    select estado into v_estado from public.tareas where id = v_tarea;
    select autor_id into v_autor from public.avances where tarea_id = v_tarea and tipo = 'cambios';
    select count(*) into v_filas from public.revisores where tarea_id = v_tarea;
    r := r || (case when v_estado = 'pendiente' and v_autor = v_rita and v_filas = 0 then '✅ ' else '❌ ' end
      || 'La revisora pide cambios: vuelve a pendiente y se cierra la ronda');

    begin
      perform public.comentar_revision(v_tarea, 'Otra cosa');
      r := r || '❌ Se comentó una tarea que no está en revisión'::text;
    exception when others then
      r := r || '✅ Solo se comenta mientras está en revisión'::text;
    end;

    perform set_config('request.jwt.claims', json_build_object('sub', v_agente, 'role', 'authenticated')::text, true);
    perform public.pedir_revision(v_tarea, 'lideres');
    select count(*) into v_filas from public.revisores where tarea_id = v_tarea and usuario_id = v_lider;
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'Pedir revisión a los líderes');

    perform set_config('request.jwt.claims', json_build_object('sub', v_rita, 'role', 'authenticated')::text, true);

    begin
      perform public.aprobar_tarea(v_tarea);
      r := r || '❌ Una revisora de la ronda anterior aprobó'::text;
    exception when others then
      r := r || '✅ Cada ronda tiene sus propios revisores'::text;
    end;

    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);

    perform public.aprobar_tarea(v_tarea);
    select estado into v_estado from public.tareas where id = v_tarea;
    select count(*) into v_filas from public.avances where tarea_id = v_tarea and tipo = 'aprobacion' and autor_id = v_lider;
    r := r || (case when v_estado = 'lista' and v_filas = 1 then '✅ ' else '❌ ' end
      || 'El líder aprueba: pasa a lista y queda registrado');

    perform set_config('request.jwt.claims', json_build_object('sub', v_rita, 'role', 'authenticated')::text, true);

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

    perform public.pedir_revision(v_tarea, 'todos');
    select count(*) into v_filas from public.revisores where tarea_id = v_tarea;
    r := r || (case when v_filas = 3 then '✅ ' else '❌ ' end || 'Pedir revisión a todos (menos los encargados)');

    perform set_config('request.jwt.claims', json_build_object('sub', v_miron, 'role', 'authenticated')::text, true);

    perform public.aprobar_tarea(v_tarea);
    select estado into v_estado from public.tareas where id = v_tarea;
    r := r || (case when v_estado = 'lista' then '✅ ' else '❌ ' end || 'Basta una aprobación de cualquiera de los invitados');

    select count(*) into v_filas from public.avances where tarea_id = v_tarea;
    r := r || (case when v_filas = 9 then '✅ ' else '❌ ' end || 'Todos los miembros ven el historial de avances');

    reset role;
    set local role anon;
    begin
      perform public.pedir_revision(v_tarea, 'todos');
      r := r || '❌ Alguien sin sesión pudo pedir revisión'::text;
    exception when others then
      r := r || '✅ Sin sesión no se puede pedir revisión'::text;
    end;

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
