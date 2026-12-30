create or replace function pg_temp.probar_invitaciones()
returns table (n bigint, resultado text)
language plpgsql
as $$
declare
  v_lider  uuid := 'b0000000-0000-4000-8000-000000000001';
  v_agente uuid := 'b0000000-0000-4000-8000-000000000002';
  v_nuevo  uuid := 'b0000000-0000-4000-8000-000000000003';
  v_tardio uuid := 'b0000000-0000-4000-8000-000000000004';
  v_proyecto uuid;
  v_codigo text;
  v_codigo_nuevo text;
  v_id uuid;
  v_filas int;
  v_texto text;
  v_bool boolean;
  r text[] := '{}';
begin
  begin
    insert into auth.users (id, email, raw_user_meta_data) values
      (v_lider,  'lider@invitacion.test',  '{"nombre": "Lía Líder"}'),
      (v_agente, 'agente@invitacion.test', '{"nombre": "Agustín Agente"}'),
      (v_nuevo,  'nuevo@invitacion.test',  '{"nombre": "Nina Nueva"}'),
      (v_tardio, 'tardio@invitacion.test', '{"nombre": "Tomás Tardío"}');

    set local role authenticated;

    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);

    insert into public.proyectos (nombre) values ('Proyecto con link') returning id into v_proyecto;
    reset role;
    insert into public.miembros (proyecto_id, usuario_id) values (v_proyecto, v_agente);
    set local role authenticated;

    select codigo into v_codigo from public.invitaciones where proyecto_id = v_proyecto;
    r := r || (case when v_codigo is not null then '✅ ' else '❌ ' end || 'Al crear un proyecto se crea su link y el líder lo ve');

    perform set_config('request.jwt.claims', json_build_object('sub', v_agente, 'role', 'authenticated')::text, true);

    select count(*) into v_filas from public.invitaciones where proyecto_id = v_proyecto;
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Un agente no ve el link');

    begin
      perform public.regenerar_invitacion(v_proyecto);
      r := r || '❌ Un agente generó un link nuevo'::text;
    exception when others then
      r := r || '✅ Un agente no puede generar un link nuevo'::text;
    end;

    perform set_config('request.jwt.claims', json_build_object('sub', v_nuevo, 'role', 'authenticated')::text, true);

    select count(*) into v_filas from public.proyectos where id = v_proyecto;
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Antes de unirse no se ve el proyecto');

    select count(*) into v_filas from public.ver_invitacion('codigo-falso');
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Un código falso no muestra nada');

    select nombre, ya_miembro into v_texto, v_bool from public.ver_invitacion(v_codigo);
    r := r || (case when v_texto = 'Proyecto con link' and not v_bool then '✅ ' else '❌ ' end || 'Con el código se ve solo el nombre del proyecto');

    begin
      perform public.unirse_con_codigo('codigo-falso');
      r := r || '❌ Alguien se unió con un código falso'::text;
    exception when others then
      r := r || '✅ No se puede unir con un código falso'::text;
    end;

    v_id := public.unirse_con_codigo(v_codigo);
    select count(*) into v_filas from public.miembros
    where proyecto_id = v_proyecto and usuario_id = v_nuevo and rol = 'agente';
    r := r || (case when v_id = v_proyecto and v_filas = 1 then '✅ ' else '❌ ' end || 'Con el link se entra como agente');

    select count(*) into v_filas from public.proyectos where id = v_proyecto;
    r := r || (case when v_filas = 1 then '✅ ' else '❌ ' end || 'Después de unirse se ve el proyecto');

    perform public.unirse_con_codigo(v_codigo);
    select count(*) into v_filas from public.miembros where proyecto_id = v_proyecto and usuario_id = v_nuevo;
    select ya_miembro into v_bool from public.ver_invitacion(v_codigo);
    r := r || (case when v_filas = 1 and v_bool then '✅ ' else '❌ ' end || 'Unirse dos veces no duplica');

    begin
      insert into public.invitaciones (proyecto_id, codigo) values (v_proyecto, 'inventado');
      r := r || '❌ Alguien creó una invitación a mano'::text;
    exception when others then
      r := r || '✅ Nadie crea invitaciones a mano'::text;
    end;

    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);

    v_codigo_nuevo := public.regenerar_invitacion(v_proyecto);
    r := r || (case when v_codigo_nuevo <> v_codigo then '✅ ' else '❌ ' end || 'El líder genera un link nuevo');

    perform set_config('request.jwt.claims', json_build_object('sub', v_tardio, 'role', 'authenticated')::text, true);

    select count(*) into v_filas from public.ver_invitacion(v_codigo);
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'El link viejo deja de mostrarse');

    begin
      perform public.unirse_con_codigo(v_codigo);
      r := r || '❌ Alguien se unió con el link viejo'::text;
    exception when others then
      r := r || '✅ No se puede unir con el link viejo'::text;
    end;

    reset role;
    set local role anon;

    begin
      perform public.ver_invitacion(v_codigo_nuevo);
      r := r || '❌ Alguien sin sesión pudo usar el link'::text;
    exception when others then
      r := r || '✅ Sin sesión no se puede usar el link'::text;
    end;

    reset role;
    set local role authenticated;
    perform set_config('request.jwt.claims', json_build_object('sub', v_lider, 'role', 'authenticated')::text, true);

    delete from public.proyectos where id = v_proyecto;
    reset role;
    select count(*) into v_filas from public.invitaciones where proyecto_id = v_proyecto;
    r := r || (case when v_filas = 0 then '✅ ' else '❌ ' end || 'Al borrar el proyecto se borra su link');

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

select * from pg_temp.probar_invitaciones();
