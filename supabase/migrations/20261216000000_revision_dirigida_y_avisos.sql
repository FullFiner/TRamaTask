alter type public.tipo_avance add value if not exists 'revision_pedida';
alter type public.tipo_avance add value if not exists 'comentario';
alter type public.tipo_notificacion add value if not exists 'tarea_aprobada';
alter type public.tipo_notificacion add value if not exists 'cambios_pedidos';
alter type public.tipo_notificacion add value if not exists 'tarea_reabierta';
alter type public.tipo_notificacion add value if not exists 'nuevo_comentario';

alter table public.notificaciones
  add column actor_id uuid references public.usuarios (id) on delete set null,
  add column proyecto_id uuid references public.proyectos (id) on delete cascade,
  add column mensaje text;

create index notificaciones_proyecto_idx on public.notificaciones (proyecto_id);

create table public.revisores (
  tarea_id uuid not null references public.tareas (id) on delete cascade,
  usuario_id uuid not null references public.usuarios (id) on delete cascade,
  pedido_en timestamptz not null default now(),
  primary key (tarea_id, usuario_id)
);

create index revisores_usuario_idx on public.revisores (usuario_id);

alter table public.revisores enable row level security;

create policy "ver revisores" on public.revisores
for select to authenticated
using (privado.es_miembro(privado.proyecto_de(tarea_id)));

create function privado.es_revisor(p_tarea uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.revisores
    where tarea_id = p_tarea and usuario_id = (select auth.uid())
  );
$$;

create function privado.encargados_de(p_tarea uuid)
returns uuid[]
language sql stable security definer set search_path = ''
as $$
  select coalesce(array_agg(usuario_id), '{}') from public.encargados where tarea_id = p_tarea;
$$;

create function privado.lideres_de(p_proyecto uuid)
returns uuid[]
language sql stable security definer set search_path = ''
as $$
  select coalesce(array_agg(usuario_id), '{}')
  from public.miembros
  where proyecto_id = p_proyecto and rol = 'lider';
$$;

create function privado.notificar(p_destinatarios uuid[], p_tarea uuid, p_tipo text, p_mensaje text default null)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_proyecto uuid;
begin
  select proyecto_id into v_proyecto from public.tareas where id = p_tarea;
  if v_proyecto is null then
    return;
  end if;

  insert into public.notificaciones (destinatario_id, tarea_id, proyecto_id, actor_id, tipo, mensaje)
  select distinct d, p_tarea, v_proyecto, auth.uid(), p_tipo::public.tipo_notificacion, nullif(trim(p_mensaje), '')
  from unnest(p_destinatarios) as d
  where d is not null
    and d is distinct from auth.uid()
    and exists (select 1 from public.miembros m where m.proyecto_id = v_proyecto and m.usuario_id = d);
end;
$$;

create function privado.avisar_encargado()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  perform privado.notificar(array[new.usuario_id], new.tarea_id, 'encargado_asignado');
  return new;
end;
$$;

create trigger avisar_al_asignar
after insert on public.encargados
for each row execute function privado.avisar_encargado();

create function privado.al_cambiar_estado()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if old.estado = 'en_revision' and new.estado <> 'en_revision' then
    delete from public.revisores where tarea_id = new.id;
  end if;

  if new.estado = 'lista' and old.estado <> 'lista' then
    perform privado.notificar(privado.lideres_de(new.proyecto_id), new.id, 'tarea_lista');
  end if;

  return new;
end;
$$;

create trigger al_cambiar_estado
after update of estado on public.tareas
for each row execute function privado.al_cambiar_estado();

create or replace function privado.reabrir_ancestros(p_padre uuid, p_nota text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_actual uuid := p_padre;
  v_siguiente uuid;
  v_estado public.estado_tarea;
begin
  perform set_config('tramatask.reabriendo', 'si', true);

  while v_actual is not null loop
    select padre_id, estado into v_siguiente, v_estado
    from public.tareas where id = v_actual;

    if v_estado in ('lista', 'en_revision') then
      update public.tareas set estado = 'pendiente' where id = v_actual;
      insert into public.avances (tarea_id, autor_id, nota, tipo)
      values (v_actual, auth.uid(), p_nota, 'reapertura');
      perform privado.notificar(privado.encargados_de(v_actual), v_actual, 'tarea_reabierta', p_nota);
    end if;

    v_actual := v_siguiente;
  end loop;

  perform set_config('tramatask.reabriendo', '', true);
end;
$$;

create or replace function privado.quitar_de_tareas()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  delete from public.encargados e
  using public.tareas t
  where e.tarea_id = t.id
    and t.proyecto_id = old.proyecto_id
    and e.usuario_id = old.usuario_id;

  delete from public.revisores r
  using public.tareas t
  where r.tarea_id = t.id
    and t.proyecto_id = old.proyecto_id
    and r.usuario_id = old.usuario_id;

  delete from public.notificaciones
  where destinatario_id = old.usuario_id and proyecto_id = old.proyecto_id;

  return old;
end;
$$;

create function public.pedir_revision(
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
  select proyecto_id into v_proyecto from public.tareas where id = p_tarea;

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

create function public.comentar_revision(p_tarea uuid, p_nota text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_proyecto uuid;
  v_estado public.estado_tarea;
begin
  select proyecto_id, estado into v_proyecto, v_estado
  from public.tareas where id = p_tarea;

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
  from public.tareas where id = p_tarea;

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
  from public.tareas where id = p_tarea;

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

revoke execute on function privado.es_revisor(uuid) from public, anon;
revoke execute on function privado.encargados_de(uuid) from public, anon;
revoke execute on function privado.lideres_de(uuid) from public, anon;
revoke execute on function privado.notificar(uuid[], uuid, text, text) from public, anon;

revoke execute on function public.pedir_revision(uuid, text, uuid[], text) from public, anon;
revoke execute on function public.comentar_revision(uuid, text) from public, anon;
grant execute on function public.pedir_revision(uuid, text, uuid[], text) to authenticated;
grant execute on function public.comentar_revision(uuid, text) to authenticated;

grant select on public.revisores to authenticated;
