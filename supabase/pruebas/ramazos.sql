create or replace function pg_temp.probar_ramazos()
returns table (n bigint, resultado text)
language plpgsql
as $$
declare
  v_lider  uuid := 'b1000000-0000-4000-8000-000000000001';
  v_agente uuid := 'b1000000-0000-4000-8000-000000000002';
  v_rita   uuid := 'b1000000-0000-4000-8000-000000000003';
  v_ajeno  uuid := 'b1000000-0000-4000-8000-000000000004';
  v_proyecto uuid;
  v_otro_proyecto uuid;
  v_tarea uuid;
  v_tarea_ajena uuid;
  v_filas int;
  v_texto text;
  v_actor uuid;
  v_ramazo uuid;
  v_acepta boolean;
  r text[] := '{}';
begin
  begin
    insert into auth.users (id, email, raw_user_meta_data) values
      (v_lider,  'lider@ramazos.test',  '{"nombre": "Lía Líder"}'),
      (v_agente, 'agente@ramazos.test', '{"nombre": "Agustín Agente"}'),
      (v_rita,   'rita@ramazos.test',   '{"nombre": "Rita Rama"}'),
      (v_ajeno,  'ajeno@ramazos.test',  '{"nombre": "Andrés Ajeno"}');

    set local role authenticated;

    perform set_config('request.jwt.claims', json_build_object('sub', v_ajeno, 'role', 'authenticated')::text, true);
    insert into public.proyectos (nombre) values ('Otro proyecto') returning id into v_otro_proyecto;
    insert into public.tareas (proyecto_id, titulo) values (v_otro_proyecto, 'Tarea ajena') returning id into v_tarea_ajena;

    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);
    insert into public.proyectos (nombre) values ('Con ramazos') returning id into v_proyecto;
    reset role;
    insert into public.miembros (proyecto_id, usuario_id) values (v_proyecto, v_agente), (v_proyecto, v_rita);
    set local role authenticated;
    insert into public.tareas (proyecto_id, titulo) values (v_proyecto, 'Informe') returning id into v_tarea;

    perform set_config('request.jwt.claims', json_build_object('sub', v_agente, 'role', 'authenticated')::text, true);

    perform public.lanzar_ramazo(v_proyecto, v_rita, 'cafecito', v_tarea, '  Vamos que se puede  ');
    select count(*) into v_filas from public.ramazos where de_id = v_agente and para_id = v_rita;
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'Un agente le lanza un ramazo a una compañera');

    select count(*) into v_filas from public.notificaciones;
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Quien lanza no recibe aviso');

    perform set_config('request.jwt.claims', json_build_object('sub', v_rita, 'role', 'authenticated')::text, true);

    select actor_id, mensaje, ramazo_id into v_actor, v_texto, v_ramazo
    from public.notificaciones where tipo = 'ramazo';
    r := r || (case when v_actor = v_agente and v_texto = 'Vamos que se puede' and v_ramazo is not null then '✅ ' else '❌ ' end
      || 'A quien lo recibe le llega el aviso con quién y el mensaje');

    select tipo into v_texto from public.ramazos where id = v_ramazo;
    r := r || (case when v_texto = 'cafecito' then '✅ ' else '❌ ' end || 'Quien lo recibe ve qué le lanzaron');

    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);

    select count(*) into v_filas from public.ramazos;
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Los demás no ven ramazos ajenos (ni el líder)');

    perform public.lanzar_ramazo(v_proyecto, v_rita, 'confeti');
    select count(*) into v_filas from public.ramazos where de_id = v_lider and mensaje is null and tarea_id is null;
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'El mensaje y la tarea son opcionales');

    begin
      perform public.lanzar_ramazo(v_proyecto, v_lider, 'ramita');
      r := r || '❌ Alguien se lanzó un ramazo a sí mismo'::text;
    exception when others then
      r := r || '✅ Nadie se lanza ramazos a sí mismo'::text;
    end;

    begin
      perform public.lanzar_ramazo(v_proyecto, v_ajeno, 'ramita');
      r := r || '❌ Se le lanzó un ramazo a alguien fuera del proyecto'::text;
    exception when others then
      r := r || '✅ Solo se lanzan ramazos a miembros del proyecto'::text;
    end;

    begin
      perform public.lanzar_ramazo(v_proyecto, v_rita, 'piedra');
      r := r || '❌ Se lanzó un ramazo inventado'::text;
    exception when others then
      r := r || '✅ Solo se lanzan los ramazos de la lista'::text;
    end;

    begin
      perform public.lanzar_ramazo(v_proyecto, v_rita, 'ramita', null, repeat('a', 201));
      r := r || '❌ Se aceptó un mensaje de más de 200 caracteres'::text;
    exception when others then
      r := r || '✅ El mensaje tiene máximo 200 caracteres'::text;
    end;

    begin
      perform public.lanzar_ramazo(v_proyecto, v_rita, 'ramita', v_tarea_ajena);
      r := r || '❌ Se asoció un ramazo a una tarea de otro proyecto'::text;
    exception when others then
      r := r || '✅ La tarea del ramazo debe ser del mismo proyecto'::text;
    end;

    perform set_config('request.jwt.claims', json_build_object('sub', v_ajeno, 'role', 'authenticated')::text, true);

    begin
      perform public.lanzar_ramazo(v_proyecto, v_rita, 'tomatazo');
      r := r || '❌ Un ajeno lanzó un ramazo dentro del proyecto'::text;
    exception when others then
      r := r || '✅ Un ajeno no puede lanzar ramazos en el proyecto'::text;
    end;

    perform set_config('request.jwt.claims', json_build_object('sub', v_agente, 'role', 'authenticated')::text, true);

    perform public.lanzar_ramazo(v_proyecto, v_rita, 'despertador');
    perform public.lanzar_ramazo(v_proyecto, v_rita, 'caracol');
    begin
      perform public.lanzar_ramazo(v_proyecto, v_rita, 'tomatazo');
      r := r || '❌ Se lanzaron más de 3 ramazos en una hora a la misma persona'::text;
    exception when others then
      r := r || (case when sqlerrm like 'Dale un respiro a Rita Rama%' then '✅ ' else '❌ ' end
        || 'Máximo 3 ramazos por hora a la misma persona');
    end;

    perform public.lanzar_ramazo(v_proyecto, v_lider, 'empanada');
    select count(*) into v_filas from public.ramazos where de_id = v_agente and para_id = v_lider;
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'El límite es por persona: a otra sí se le puede lanzar');

    perform set_config('request.jwt.claims', json_build_object('sub', v_rita, 'role', 'authenticated')::text, true);
    delete from public.notificaciones where tipo = 'ramazo';

    perform set_config('request.jwt.claims', json_build_object('sub', v_agente, 'role', 'authenticated')::text, true);
    begin
      perform public.lanzar_ramazo(v_proyecto, v_rita, 'tomatazo');
      r := r || '❌ Borrar los avisos reinició el límite'::text;
    exception when others then
      r := r || '✅ Borrar los avisos no reinicia el límite'::text;
    end;

    begin
      insert into public.ramazos (proyecto_id, de_id, para_id, tipo) values (v_proyecto, v_agente, v_rita, 'ramita');
      r := r || '❌ Alguien creó un ramazo a mano'::text;
    exception when others then
      r := r || '✅ Nadie crea ramazos a mano (solo con la función)'::text;
    end;

    begin
      update public.usuarios set acepta_ramazos = false where id = v_rita;
      get diagnostics v_filas = row_count;
      r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Nadie cambia el modo tranquilo de otra persona');
    exception when others then
      r := r || '✅ Nadie cambia el modo tranquilo de otra persona'::text;
    end;

    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);
    update public.usuarios set acepta_ramazos = false where id = v_lider;
    get diagnostics v_filas = row_count;
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'Cada uno activa su modo tranquilo');

    perform set_config('request.jwt.claims', json_build_object('sub', v_rita, 'role', 'authenticated')::text, true);

    select acepta_ramazos into v_acepta from public.usuarios where id = v_lider;
    r := r || (case when v_acepta = false then '✅ ' else '❌ ' end || 'Los compañeros ven quién está en modo tranquilo');

    begin
      perform public.lanzar_ramazo(v_proyecto, v_lider, 'ramita');
      r := r || '❌ Se le lanzó un ramazo a alguien en modo tranquilo'::text;
    exception when others then
      r := r || (case when sqlerrm like '%modo tranquilo%' then '✅ ' else '❌ ' end
        || 'A quien está en modo tranquilo no le llegan ramazos');
    end;

    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);
    update public.usuarios set acepta_ramazos = true where id = v_lider;

    perform set_config('request.jwt.claims', json_build_object('sub', v_rita, 'role', 'authenticated')::text, true);
    perform public.lanzar_ramazo(v_proyecto, v_lider, 'abrazo');
    r := r || '✅ Al salir del modo tranquilo vuelven a llegar'::text;

    reset role;
    set local role anon;
    begin
      perform public.lanzar_ramazo(v_proyecto, v_rita, 'ramita');
      r := r || '❌ Alguien sin sesión lanzó un ramazo'::text;
    exception when others then
      r := r || '✅ Sin sesión no se lanzan ramazos'::text;
    end;

    reset role;
    delete from public.proyectos where id = v_proyecto;
    select count(*) into v_filas from public.ramazos where proyecto_id = v_proyecto;
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Al borrar el proyecto se borran sus ramazos');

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

select * from pg_temp.probar_ramazos();
