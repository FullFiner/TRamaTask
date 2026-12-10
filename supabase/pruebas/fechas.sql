create or replace function pg_temp.probar_fechas()
returns table (n bigint, resultado text)
language plpgsql
as $$
declare
  v_lider uuid := 'c0000000-0000-4000-8000-000000000001';
  v_proyecto uuid;
  v_libre uuid;
  v_madre uuid;
  v_sub uuid;
  v_sin_fecha uuid;
  v_nieta uuid;
  v_filas int;
  r text[] := '{}';
begin
  begin
    insert into auth.users (id, email, raw_user_meta_data)
    values (v_lider, 'lider@fechas.test', '{"nombre": "Lía Líder"}');

    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);

    insert into public.proyectos (nombre) values ('Sin fecha') returning id into v_libre;
    insert into public.tareas (proyecto_id, titulo, fecha_limite) values (v_libre, 'Libre', '2030-01-01');
    r := r || '✅ Sin fecha en el proyecto, las tareas quedan libres'::text;

    insert into public.proyectos (nombre, fecha_limite) values ('Con fecha', '2027-06-30') returning id into v_proyecto;
    r := r || '✅ El proyecto puede tener fecha límite'::text;

    begin
      insert into public.tareas (proyecto_id, titulo, fecha_limite) values (v_proyecto, 'Tarde', '2027-07-01');
      r := r || '❌ Una tarea venció después del proyecto'::text;
    exception when others then
      r := r || '✅ Una tarea no vence después del proyecto'::text;
    end;

    insert into public.tareas (proyecto_id, titulo, fecha_limite) values (v_proyecto, 'Madre', '2027-03-31') returning id into v_madre;
    insert into public.tareas (proyecto_id, titulo, fecha_limite) values (v_proyecto, 'Mismo día', '2027-06-30');
    r := r || '✅ Una tarea puede vencer el mismo día que el proyecto'::text;

    begin
      insert into public.tareas (proyecto_id, padre_id, titulo, fecha_limite) values (v_proyecto, v_madre, 'Tarde', '2027-04-01');
      r := r || '❌ Una subtarea venció después de su madre'::text;
    exception when others then
      r := r || '✅ Una subtarea no vence después de su madre'::text;
    end;

    insert into public.tareas (proyecto_id, padre_id, titulo, fecha_limite) values (v_proyecto, v_madre, 'Sub', '2027-03-15') returning id into v_sub;
    r := r || '✅ Una subtarea puede vencer antes que su madre'::text;

    insert into public.tareas (proyecto_id, titulo) values (v_proyecto, 'Madre sin fecha') returning id into v_sin_fecha;

    begin
      insert into public.tareas (proyecto_id, padre_id, titulo, fecha_limite) values (v_proyecto, v_sin_fecha, 'Tarde', '2027-08-01');
      r := r || '❌ Una subtarea de madre sin fecha venció después del proyecto'::text;
    exception when others then
      r := r || '✅ Si la madre no tiene fecha, manda la del proyecto'::text;
    end;

    insert into public.tareas (proyecto_id, padre_id, titulo) values (v_proyecto, v_madre, 'Hija sin fecha') returning id into v_nieta;

    begin
      insert into public.tareas (proyecto_id, padre_id, titulo, fecha_limite) values (v_proyecto, v_nieta, 'Tarde', '2027-04-15');
      r := r || '❌ Una sub-subtarea venció después de su abuela'::text;
    exception when others then
      r := r || '✅ Si la madre no tiene fecha, manda la de la abuela'::text;
    end;

    begin
      update public.tareas set fecha_limite = '2027-07-15' where id = v_sub;
      r := r || '❌ Se movió una fecha más allá del límite'::text;
    exception when others then
      r := r || '✅ Al editar una fecha también se respeta el límite'::text;
    end;

    begin
      update public.tareas set fecha_limite = '2027-03-01' where id = v_madre;
      r := r || '❌ Una madre quedó venciendo antes que su subtarea'::text;
    exception when others then
      r := r || '✅ Una madre no puede vencer antes que sus subtareas'::text;
    end;

    begin
      update public.proyectos set fecha_limite = '2027-05-01' where id = v_proyecto;
      r := r || '❌ El proyecto quedó venciendo antes que una tarea'::text;
    exception when others then
      r := r || '✅ El proyecto no puede vencer antes que sus tareas'::text;
    end;

    update public.tareas set fecha_limite = null where id = v_madre;
    update public.tareas set fecha_limite = '2027-06-01' where id = v_sub;
    get diagnostics v_filas = row_count;
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'Al quitar la fecha de la madre, la subtarea queda limitada solo por el proyecto');

    update public.proyectos set fecha_limite = null where id = v_proyecto;
    update public.tareas set fecha_limite = '2031-01-01' where id = v_sub;
    get diagnostics v_filas = row_count;
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'Sin fechas arriba, todo queda libre');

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

select * from pg_temp.probar_fechas();
