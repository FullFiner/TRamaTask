create or replace function pg_temp.probar_permisos()
returns table (n bigint, resultado text)
language plpgsql
as $$
declare
  v_lider  uuid := 'a0000000-0000-4000-8000-000000000001';
  v_agente uuid := 'a0000000-0000-4000-8000-000000000002';
  v_otro   uuid := 'a0000000-0000-4000-8000-000000000003';
  v_ajeno  uuid := 'a0000000-0000-4000-8000-000000000004';
  v_proyecto uuid;
  v_t1 uuid;
  v_t2 uuid;
  v_s1 uuid;
  v_s2 uuid;
  v_notificacion uuid;
  v_filas int;
  v_texto text;
  r text[] := '{}';
begin
  begin
    insert into auth.users (id, email, raw_user_meta_data) values
      (v_lider,  'lider@prueba.test',  '{"nombre": "Lía Líder"}'),
      (v_agente, 'agente@prueba.test', '{"nombre": "Agustín Agente", "apodo": "Agus"}'),
      (v_otro,   'otro@prueba.test',   '{"nombre": "Olga Otra"}'),
      (v_ajeno,  'ajeno@prueba.test',  '{"nombre": "Andrés Ajeno"}');

    select nombre_visible into v_texto from public.usuarios where id = v_agente;
    r := r || (case when v_texto = 'Agus' then '✅ ' else '❌ ' end || 'Se muestra el apodo cuando existe');

    select nombre_visible into v_texto from public.usuarios where id = v_lider;
    r := r || (case when v_texto = 'Lía Líder' then '✅ ' else '❌ ' end || 'Se muestra el nombre cuando no hay apodo');

    set local role authenticated;

    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);

    insert into public.proyectos (nombre) values ('Proyecto de prueba') returning id into v_proyecto;
    r := r || '✅ Cualquier usuario con sesión puede crear un proyecto'::text;

    select count(*) into v_filas from public.miembros
    where proyecto_id = v_proyecto and usuario_id = v_lider and rol = 'lider';
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'El creador queda como líder');

    reset role;
    insert into public.miembros (proyecto_id, usuario_id) values (v_proyecto, v_agente), (v_proyecto, v_otro);
    set local role authenticated;

    begin
      insert into public.miembros (proyecto_id, usuario_id) values (v_proyecto, v_ajeno);
      r := r || '❌ El líder metió a alguien sin su permiso'::text;
    exception when others then
      r := r || '✅ El líder no mete a nadie a mano: se entra con el link'::text;
    end;

    insert into public.tareas (proyecto_id, titulo) values (v_proyecto, 'Tarea 1') returning id into v_t1;
    insert into public.tareas (proyecto_id, titulo) values (v_proyecto, 'Tarea 2') returning id into v_t2;
    insert into public.encargados (tarea_id, usuario_id) values (v_t1, v_agente), (v_t1, v_otro), (v_t2, v_otro);
    r := r || '✅ El líder crea tareas y asigna varios encargados'::text;

    begin
      insert into public.encargados (tarea_id, usuario_id) values (v_t2, v_ajeno);
      r := r || '❌ Se pudo asignar a alguien que no es miembro'::text;
    exception when others then
      r := r || '✅ No se puede asignar a alguien que no es miembro'::text;
    end;

    perform set_config('request.jwt.claims', json_build_object('sub', v_ajeno, 'role', 'authenticated')::text, true);

    select count(*) into v_filas from public.proyectos where id = v_proyecto;
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Un ajeno no ve el proyecto');

    select count(*) into v_filas from public.tareas where proyecto_id = v_proyecto;
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Un ajeno no ve las tareas');

    select count(*) into v_filas from public.usuarios where id = v_agente;
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Un ajeno no ve a los miembros');

    begin
      insert into public.miembros (proyecto_id, usuario_id) values (v_proyecto, v_ajeno);
      r := r || '❌ Un ajeno se pudo meter al proyecto'::text;
    exception when others then
      r := r || '✅ Un ajeno no se puede meter al proyecto'::text;
    end;

    perform set_config('request.jwt.claims', json_build_object('sub', v_agente, 'role', 'authenticated')::text, true);

    select count(*) into v_filas from public.usuarios where id = v_otro;
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'Un agente ve a los demás miembros');

    select count(*) into v_filas from public.tareas where proyecto_id = v_proyecto;
    r := r || (case when v_filas = 2 then '✅ ' else '❌ ' end || 'Un agente ve todas las tareas');

    begin
      insert into public.miembros (proyecto_id, usuario_id) values (v_proyecto, v_ajeno);
      r := r || '❌ Un agente pudo agregar miembros'::text;
    exception when others then
      r := r || '✅ Un agente no puede agregar miembros'::text;
    end;

    update public.tareas set estado = 'lista' where id = v_t1;
    get diagnostics v_filas = row_count;
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'Un encargado edita su tarea');

    update public.tareas set titulo = 'Hackeada' where id = v_t2;
    get diagnostics v_filas = row_count;
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Un agente no edita tareas donde no es encargado');

    begin
      update public.tareas set padre_id = v_t2 where id = v_t1;
      r := r || '❌ Un agente pudo mover una tarea'::text;
    exception when others then
      r := r || '✅ Nadie puede mover tareas de lugar ni de proyecto'::text;
    end;

    insert into public.tareas (proyecto_id, padre_id, titulo) values (v_proyecto, v_t1, 'Subtarea 1') returning id into v_s1;
    select count(*) into v_filas from public.tareas t
    join public.encargados e on e.tarea_id = t.id
    where t.id = v_s1 and t.nivel = 1 and e.usuario_id = v_agente;
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'Un encargado crea una subtarea y queda como su encargado');

    begin
      insert into public.tareas (proyecto_id, padre_id, titulo) values (v_proyecto, v_t2, 'Intrusa');
      r := r || '❌ Un agente creó una subtarea en una tarea ajena'::text;
    exception when others then
      r := r || '✅ Un agente no crea subtareas en tareas ajenas'::text;
    end;

    insert into public.encargados (tarea_id, usuario_id) values (v_s1, v_otro);
    r := r || '✅ Un agente suma a su subtarea a un encargado de la tarea madre'::text;

    begin
      insert into public.encargados (tarea_id, usuario_id) values (v_s1, v_lider);
      r := r || '❌ Un agente sumó a alguien que no es encargado de la tarea madre'::text;
    exception when others then
      r := r || '✅ Un agente no suma a quien no es encargado de la tarea madre'::text;
    end;

    begin
      insert into public.encargados (tarea_id, usuario_id) values (v_t1, v_lider);
      r := r || '❌ Un agente agregó encargados a una tarea del líder'::text;
    exception when others then
      r := r || '✅ Un agente no agrega encargados a tareas que no creó'::text;
    end;

    delete from public.encargados where tarea_id = v_s1 and usuario_id = v_otro;
    get diagnostics v_filas = row_count;
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Un agente no quita encargados');

    insert into public.tareas (proyecto_id, padre_id, titulo) values (v_proyecto, v_s1, 'Sub-subtarea') returning id into v_s2;
    select nivel into v_filas from public.tareas where id = v_s2;
    r := r || (case when v_filas = 2 then '✅ ' else '❌ ' end || 'Se permite la sub-subtarea (nivel 2)');

    begin
      insert into public.tareas (proyecto_id, padre_id, titulo) values (v_proyecto, v_s2, 'Nivel 3');
      r := r || '❌ Se pudo crear un nivel 3'::text;
    exception when others then
      r := r || '✅ No se permite un nivel 3'::text;
    end;

    insert into public.avances (tarea_id, nota) values (v_t1, 'Voy en la mitad');
    r := r || '✅ Un encargado escribe avances en su tarea'::text;

    begin
      insert into public.avances (tarea_id, nota) values (v_t2, 'No debería');
      r := r || '❌ Un agente escribió avances en una tarea ajena'::text;
    exception when others then
      r := r || '✅ Un agente no escribe avances en tareas ajenas'::text;
    end;

    update public.proyectos set nombre = 'Hackeado' where id = v_proyecto;
    get diagnostics v_filas = row_count;
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Un agente no edita el proyecto');

    delete from public.tareas where id = v_t1;
    get diagnostics v_filas = row_count;
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Un agente no borra tareas que le asignaron');

    delete from public.tareas where id = v_s2;
    get diagnostics v_filas = row_count;
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'Un agente borra subtareas que él creó');

    perform set_config('request.jwt.claims', json_build_object('sub', v_otro, 'role', 'authenticated')::text, true);

    update public.tareas set descripcion = 'Editada por otra encargada' where id = v_t1;
    get diagnostics v_filas = row_count;
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'Todos los encargados de una tarea pueden editarla');

    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);

    begin
      delete from public.miembros where proyecto_id = v_proyecto and usuario_id = v_lider;
      r := r || '❌ El único líder pudo salir del proyecto'::text;
    exception when others then
      r := r || '✅ El único líder no puede salir del proyecto'::text;
    end;

    begin
      update public.miembros set rol = 'agente' where proyecto_id = v_proyecto and usuario_id = v_lider;
      r := r || '❌ El único líder pudo quitarse el rol'::text;
    exception when others then
      r := r || '✅ El único líder no puede quitarse el rol'::text;
    end;

    delete from public.miembros where proyecto_id = v_proyecto and usuario_id = v_otro;

    select count(*) into v_filas from public.encargados e
    join public.tareas t on t.id = e.tarea_id
    where t.proyecto_id = v_proyecto and e.usuario_id = v_otro;
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Al sacar a un miembro se quita de sus tareas');

    select count(*) into v_filas from public.tareas where id = v_t2;
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'Las tareas del miembro que salió no se borran');

    reset role;
    insert into public.notificaciones (destinatario_id, tarea_id, tipo)
    values (v_agente, v_t1, 'tarea_devuelta') returning id into v_notificacion;
    set local role authenticated;

    select count(*) into v_filas from public.notificaciones where id = v_notificacion;
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Nadie ve notificaciones ajenas');

    perform set_config('request.jwt.claims', json_build_object('sub', v_agente, 'role', 'authenticated')::text, true);

    update public.notificaciones set leida = true where id = v_notificacion;
    get diagnostics v_filas = row_count;
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'Cada uno marca sus notificaciones como leídas');

    begin
      update public.notificaciones set tipo = 'tarea_lista' where id = v_notificacion;
      r := r || '❌ Se pudo cambiar el tipo de una notificación'::text;
    exception when others then
      r := r || '✅ De una notificación solo se puede cambiar si está leída'::text;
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

select * from pg_temp.probar_permisos();
