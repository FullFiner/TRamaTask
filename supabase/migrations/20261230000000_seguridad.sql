revoke all on table
  public.usuarios,
  public.proyectos,
  public.miembros,
  public.tareas,
  public.encargados,
  public.avances,
  public.notificaciones,
  public.invitaciones,
  public.revisores,
  public.ramazos
from anon, authenticated;

grant select on table
  public.usuarios,
  public.proyectos,
  public.miembros,
  public.tareas,
  public.encargados,
  public.avances,
  public.notificaciones,
  public.invitaciones,
  public.revisores,
  public.ramazos
to authenticated;

grant delete on table
  public.proyectos,
  public.miembros,
  public.tareas,
  public.encargados,
  public.avances,
  public.notificaciones
to authenticated;

grant update (nombre, apodo, foto_url, acepta_ramazos) on public.usuarios to authenticated;
grant insert (nombre, descripcion, fecha_limite) on public.proyectos to authenticated;
grant update (nombre, descripcion, fecha_limite) on public.proyectos to authenticated;
grant update (rol) on public.miembros to authenticated;
grant insert (proyecto_id, padre_id, titulo, descripcion, fecha_limite) on public.tareas to authenticated;
grant update (titulo, descripcion, estado, fecha_limite) on public.tareas to authenticated;
grant insert (tarea_id, usuario_id) on public.encargados to authenticated;
grant insert (tarea_id, nota) on public.avances to authenticated;
grant update (leida) on public.notificaciones to authenticated;

drop policy "lider agrega miembros" on public.miembros;

create or replace function privado.es_encargado(p_tarea uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.encargados e
    join public.tareas t on t.id = e.tarea_id
    join public.miembros m on m.proyecto_id = t.proyecto_id and m.usuario_id = e.usuario_id
    where e.tarea_id = p_tarea and e.usuario_id = (select auth.uid())
  );
$$;

create or replace function privado.es_revisor(p_tarea uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.revisores r
    join public.tareas t on t.id = r.tarea_id
    join public.miembros m on m.proyecto_id = t.proyecto_id and m.usuario_id = r.usuario_id
    where r.tarea_id = p_tarea and r.usuario_id = (select auth.uid())
  );
$$;

drop policy "borrar mis avances" on public.avances;

create policy "borrar mis notas" on public.avances
for delete to authenticated
using (
  autor_id = (select auth.uid())
  and tipo = 'nota'
  and privado.es_miembro(privado.proyecto_de(tarea_id))
);

alter table public.usuarios drop constraint usuarios_foto_url_check;
alter table public.usuarios add constraint usuarios_foto_url_check check (
  foto_url is null
  or foto_url ~ ('^https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/fotos/' || id::text || '/[0-9]+\.(webp|jpg|jpeg|png)$')
) not valid;

create function privado.renovar_link_al_sacar()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is not null and auth.uid() <> old.usuario_id then
    update public.invitaciones
    set codigo = privado.nuevo_codigo(), creado_en = now()
    where proyecto_id = old.proyecto_id;
  end if;
  return null;
end;
$$;

create trigger al_sacar_miembro_renovar_link
after delete on public.miembros
for each row execute function privado.renovar_link_al_sacar();

create or replace function privado.mantener_lider()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if old.rol = 'lider' and (tg_op = 'DELETE' or new.rol <> 'lider') then
    perform 1 from public.proyectos where id = old.proyecto_id for update;

    if found and not exists (
      select 1 from public.miembros
      where proyecto_id = old.proyecto_id and rol = 'lider' and usuario_id <> old.usuario_id
    ) then
      raise exception 'Un proyecto no puede quedar sin líder';
    end if;
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

create or replace function privado.preparar_tarea()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_proyecto uuid;
  v_nivel smallint;
begin
  if auth.uid() is not null then
    new.creado_por := auth.uid();
  end if;

  if new.padre_id is null then
    if auth.uid() is not null and not privado.es_miembro(new.proyecto_id) then
      raise exception 'Proyecto no encontrado';
    end if;
    new.nivel := 0;
    return new;
  end if;

  select proyecto_id, nivel into v_proyecto, v_nivel
  from public.tareas where id = new.padre_id;

  if not found or (auth.uid() is not null and not privado.es_miembro(v_proyecto)) then
    raise exception 'La tarea madre no existe';
  end if;

  new.proyecto_id := coalesce(new.proyecto_id, v_proyecto);

  if new.proyecto_id <> v_proyecto then
    raise exception 'La subtarea debe estar en el mismo proyecto que su tarea madre';
  end if;

  if v_nivel >= 2 then
    raise exception 'Máximo 2 niveles bajo la tarea madre';
  end if;

  new.nivel := v_nivel + 1;
  return new;
end;
$$;

create or replace function privado.validar_encargado()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_proyecto uuid;
begin
  select proyecto_id into v_proyecto from public.tareas where id = new.tarea_id;

  if auth.uid() is not null and not privado.es_miembro(v_proyecto) then
    raise exception 'Tarea no encontrada';
  end if;

  if not exists (
    select 1 from public.miembros
    where proyecto_id = v_proyecto and usuario_id = new.usuario_id
  ) then
    raise exception 'El encargado debe ser miembro del proyecto';
  end if;
  return new;
end;
$$;

create function privado.exigir_revisores()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.estado = 'en_revision' and old.estado <> 'en_revision' and not exists (
    select 1 from public.revisores where tarea_id = new.id
  ) then
    raise exception 'Elige a quién pedirle revisión';
  end if;
  return new;
end;
$$;

create trigger exigir_revisores
before update of estado on public.tareas
for each row execute function privado.exigir_revisores();

create or replace function public.pedir_revision(
  p_tarea uuid,
  p_destino text,
  p_usuarios uuid[] default '{}',
  p_mensaje text default null
)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_proyecto uuid;
  v_destinatarios uuid[];
  v_nombres text;
begin
  select proyecto_id into v_proyecto from public.tareas where id = p_tarea
  for update;

  if v_proyecto is null or not privado.es_miembro(v_proyecto) then
    raise exception 'Tarea no encontrada';
  end if;

  if not privado.es_lider(v_proyecto) and not privado.es_encargado(p_tarea) then
    raise exception 'Solo los encargados o el líder pueden pedir revisión';
  end if;

  if p_destino is null or p_destino not in ('lideres', 'todos', 'personas') then
    raise exception 'Elige a quién pedirle revisión';
  end if;

  select coalesce(array_agg(m.usuario_id), '{}') into v_destinatarios
  from public.miembros m
  where m.proyecto_id = v_proyecto
    and m.usuario_id <> auth.uid()
    and not exists (
      select 1 from public.encargados e
      where e.tarea_id = p_tarea and e.usuario_id = m.usuario_id
    )
    and case p_destino
      when 'lideres' then m.rol = 'lider'
      when 'todos' then true
      else m.usuario_id = any (coalesce(p_usuarios, '{}'))
    end;

  if cardinality(v_destinatarios) = 0 then
    raise exception 'No hay a quién pedirle revisión';
  end if;

  delete from public.revisores where tarea_id = p_tarea;
  insert into public.revisores (tarea_id, usuario_id)
  select p_tarea, unnest(v_destinatarios);

  update public.tareas set estado = 'en_revision' where id = p_tarea;

  select string_agg(u.nombre_visible, ', ' order by u.nombre_visible) into v_nombres
  from public.usuarios u
  where u.id = any (v_destinatarios);

  insert into public.avances (tarea_id, autor_id, nota, tipo)
  values (
    p_tarea,
    auth.uid(),
    'Para: ' || v_nombres || coalesce(E'\n' || nullif(trim(p_mensaje), ''), ''),
    'revision_pedida'
  );

  perform privado.notificar(v_destinatarios, p_tarea, 'revision_pedida', p_mensaje);
end;
$$;

create or replace function public.comentar_revision(p_tarea uuid, p_nota text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_proyecto uuid;
  v_estado public.estado_tarea;
begin
  select proyecto_id, estado into v_proyecto, v_estado
  from public.tareas where id = p_tarea
  for update;

  if v_proyecto is null or not privado.es_miembro(v_proyecto) then
    raise exception 'Tarea no encontrada';
  end if;

  if v_estado <> 'en_revision' then
    raise exception 'La tarea no está en revisión';
  end if;

  if not privado.es_lider(v_proyecto) and not privado.es_revisor(p_tarea) then
    raise exception 'Solo quienes fueron invitados a revisar pueden comentar';
  end if;

  if nullif(trim(p_nota), '') is null then
    raise exception 'Escribe un comentario';
  end if;

  insert into public.avances (tarea_id, autor_id, nota, tipo)
  values (p_tarea, auth.uid(), trim(p_nota), 'comentario');

  perform privado.notificar(privado.encargados_de(p_tarea), p_tarea, 'nuevo_comentario', p_nota);
end;
$$;

create or replace function public.aprobar_tarea(p_tarea uuid, p_comentario text default null)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_proyecto uuid;
  v_estado public.estado_tarea;
begin
  select proyecto_id, estado into v_proyecto, v_estado
  from public.tareas where id = p_tarea
  for update;

  if v_proyecto is null or not privado.es_miembro(v_proyecto) then
    raise exception 'Tarea no encontrada';
  end if;

  if v_estado <> 'en_revision' then
    raise exception 'La tarea no está en revisión';
  end if;

  if not privado.es_lider(v_proyecto) and (privado.es_encargado(p_tarea) or not privado.es_revisor(p_tarea)) then
    raise exception 'Solo quienes fueron invitados a revisar pueden aprobar';
  end if;

  update public.tareas set estado = 'lista' where id = p_tarea;

  insert into public.avances (tarea_id, autor_id, nota, tipo)
  values (p_tarea, auth.uid(), nullif(trim(p_comentario), ''), 'aprobacion');

  perform privado.notificar(privado.encargados_de(p_tarea), p_tarea, 'tarea_aprobada', p_comentario);
end;
$$;

create or replace function public.devolver_tarea(p_tarea uuid, p_comentario text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_proyecto uuid;
  v_estado public.estado_tarea;
  v_tipo public.tipo_avance;
  v_aviso text;
begin
  select proyecto_id, estado into v_proyecto, v_estado
  from public.tareas where id = p_tarea
  for update;

  if v_proyecto is null or not privado.es_miembro(v_proyecto) then
    raise exception 'Tarea no encontrada';
  end if;

  if nullif(trim(p_comentario), '') is null then
    raise exception 'Escribe un comentario para explicar qué falta';
  end if;

  if v_estado = 'en_revision' then
    if not privado.es_lider(v_proyecto) and (privado.es_encargado(p_tarea) or not privado.es_revisor(p_tarea)) then
      raise exception 'Solo quienes fueron invitados a revisar pueden pedir cambios';
    end if;
    v_tipo := 'cambios';
    v_aviso := 'cambios_pedidos';
  elsif v_estado = 'lista' then
    if not privado.es_lider(v_proyecto) then
      raise exception 'Solo el líder puede devolver una tarea lista';
    end if;
    v_tipo := 'devolucion';
    v_aviso := 'tarea_devuelta';
  else
    raise exception 'Solo se pueden devolver tareas en revisión o listas';
  end if;

  update public.tareas set estado = 'pendiente' where id = p_tarea;

  insert into public.avances (tarea_id, autor_id, nota, tipo)
  values (p_tarea, auth.uid(), trim(p_comentario), v_tipo);

  perform privado.notificar(privado.encargados_de(p_tarea), p_tarea, v_aviso, p_comentario);
end;
$$;

create or replace function privado.crear_usuario()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.usuarios (id, nombre, apodo)
  values (
    new.id,
    left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'nombre'), ''), split_part(new.email, '@', 1)), 80),
    left(nullif(trim(new.raw_user_meta_data ->> 'apodo'), ''), 40)
  );
  return new;
end;
$$;

alter table public.usuarios
  add constraint usuarios_nombre_largo check (char_length(nombre) <= 80) not valid,
  add constraint usuarios_apodo_largo check (char_length(apodo) <= 40) not valid;

alter table public.proyectos
  add constraint proyectos_nombre_largo check (char_length(nombre) <= 80) not valid,
  add constraint proyectos_descripcion_largo check (char_length(descripcion) <= 500) not valid;

alter table public.tareas
  add constraint tareas_titulo_largo check (char_length(titulo) <= 120) not valid,
  add constraint tareas_descripcion_largo check (char_length(descripcion) <= 2000) not valid;

alter table public.avances
  add constraint avances_nota_largo check (tipo = 'revision_pedida' or char_length(nota) <= 2000) not valid;

alter table public.notificaciones
  add constraint notificaciones_mensaje_largo check (char_length(mensaje) <= 2000) not valid;

alter function privado.marcar_actualizacion() set search_path = '';

revoke execute on all functions in schema privado from public, anon;
