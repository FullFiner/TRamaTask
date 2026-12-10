create schema if not exists privado;

create type public.rol_miembro as enum ('lider', 'agente');
create type public.estado_tarea as enum ('pendiente', 'en_revision', 'lista');
create type public.tipo_notificacion as enum ('tarea_lista', 'revision_pedida', 'tarea_devuelta', 'encargado_asignado');

create table public.usuarios (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null check (length(trim(nombre)) > 0),
  apodo text check (apodo is null or length(trim(apodo)) > 0),
  nombre_visible text generated always as (coalesce(apodo, nombre)) stored,
  foto_url text,
  creado_en timestamptz not null default now()
);

create table public.proyectos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (length(trim(nombre)) > 0),
  descripcion text,
  creado_por uuid default auth.uid() references public.usuarios (id) on delete set null,
  creado_en timestamptz not null default now()
);

create table public.miembros (
  proyecto_id uuid not null references public.proyectos (id) on delete cascade,
  usuario_id uuid not null references public.usuarios (id) on delete cascade,
  rol public.rol_miembro not null default 'agente',
  unido_en timestamptz not null default now(),
  primary key (proyecto_id, usuario_id)
);

create index miembros_usuario_idx on public.miembros (usuario_id);

create table public.tareas (
  id uuid primary key default gen_random_uuid(),
  proyecto_id uuid not null references public.proyectos (id) on delete cascade,
  padre_id uuid references public.tareas (id) on delete cascade,
  nivel smallint not null default 0 check (nivel between 0 and 2),
  titulo text not null check (length(trim(titulo)) > 0),
  descripcion text,
  estado public.estado_tarea not null default 'pendiente',
  fecha_limite date,
  creado_por uuid default auth.uid() references public.usuarios (id) on delete set null,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create index tareas_proyecto_idx on public.tareas (proyecto_id);
create index tareas_padre_idx on public.tareas (padre_id);

create table public.encargados (
  tarea_id uuid not null references public.tareas (id) on delete cascade,
  usuario_id uuid not null references public.usuarios (id) on delete cascade,
  asignado_en timestamptz not null default now(),
  primary key (tarea_id, usuario_id)
);

create index encargados_usuario_idx on public.encargados (usuario_id);

create table public.avances (
  id uuid primary key default gen_random_uuid(),
  tarea_id uuid not null references public.tareas (id) on delete cascade,
  autor_id uuid default auth.uid() references public.usuarios (id) on delete set null,
  nota text not null check (length(trim(nota)) > 0),
  creado_en timestamptz not null default now()
);

create index avances_tarea_idx on public.avances (tarea_id);

create table public.notificaciones (
  id uuid primary key default gen_random_uuid(),
  destinatario_id uuid not null references public.usuarios (id) on delete cascade,
  tarea_id uuid references public.tareas (id) on delete cascade,
  tipo public.tipo_notificacion not null,
  leida boolean not null default false,
  creado_en timestamptz not null default now()
);

create index notificaciones_destinatario_idx on public.notificaciones (destinatario_id);

create function privado.es_miembro(p_proyecto uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.miembros
    where proyecto_id = p_proyecto and usuario_id = (select auth.uid())
  );
$$;

create function privado.es_lider(p_proyecto uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.miembros
    where proyecto_id = p_proyecto and usuario_id = (select auth.uid()) and rol = 'lider'
  );
$$;

create function privado.tiene_miembros(p_proyecto uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.miembros where proyecto_id = p_proyecto);
$$;

create function privado.es_encargado(p_tarea uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.encargados
    where tarea_id = p_tarea and usuario_id = (select auth.uid())
  );
$$;

create function privado.proyecto_de(p_tarea uuid)
returns uuid
language sql stable security definer set search_path = ''
as $$
  select proyecto_id from public.tareas where id = p_tarea;
$$;

create function privado.comparte_proyecto(p_usuario uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.miembros yo
    join public.miembros otro on otro.proyecto_id = yo.proyecto_id
    where yo.usuario_id = (select auth.uid()) and otro.usuario_id = p_usuario
  );
$$;

create function privado.puede_sumar_encargado(p_tarea uuid, p_usuario uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.tareas t
    where t.id = p_tarea
      and t.padre_id is not null
      and t.creado_por = (select auth.uid())
      and exists (
        select 1 from public.encargados e
        where e.tarea_id = t.padre_id and e.usuario_id = (select auth.uid())
      )
      and exists (
        select 1 from public.encargados e
        where e.tarea_id = t.padre_id and e.usuario_id = p_usuario
      )
  );
$$;

create function privado.crear_usuario()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.usuarios (id, nombre, apodo)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'nombre'), ''), split_part(new.email, '@', 1)),
    nullif(trim(new.raw_user_meta_data ->> 'apodo'), '')
  );
  return new;
end;
$$;

create trigger al_crear_usuario
after insert on auth.users
for each row execute function privado.crear_usuario();

create function privado.agregar_lider()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.creado_por is not null then
    insert into public.miembros (proyecto_id, usuario_id, rol)
    values (new.id, new.creado_por, 'lider');
  end if;
  return new;
end;
$$;

create trigger al_crear_proyecto
after insert on public.proyectos
for each row execute function privado.agregar_lider();

create function privado.mantener_lider()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if old.rol = 'lider' and (tg_op = 'DELETE' or new.rol <> 'lider') then
    if exists (select 1 from public.proyectos where id = old.proyecto_id)
      and not exists (
        select 1 from public.miembros
        where proyecto_id = old.proyecto_id and rol = 'lider' and usuario_id <> old.usuario_id
      )
    then
      raise exception 'Un proyecto no puede quedar sin líder';
    end if;
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

create trigger proteger_lider
before update or delete on public.miembros
for each row execute function privado.mantener_lider();

create function privado.quitar_de_tareas()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  delete from public.encargados e
  using public.tareas t
  where e.tarea_id = t.id
    and t.proyecto_id = old.proyecto_id
    and e.usuario_id = old.usuario_id;
  return old;
end;
$$;

create trigger al_salir_miembro
after delete on public.miembros
for each row execute function privado.quitar_de_tareas();

create function privado.preparar_tarea()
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
    new.nivel := 0;
    return new;
  end if;

  select proyecto_id, nivel into v_proyecto, v_nivel
  from public.tareas where id = new.padre_id;

  if not found then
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

create trigger antes_de_crear_tarea
before insert on public.tareas
for each row execute function privado.preparar_tarea();

create function privado.sumar_creador()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.creado_por is not null and not exists (
    select 1 from public.miembros
    where proyecto_id = new.proyecto_id and usuario_id = new.creado_por and rol = 'lider'
  ) then
    insert into public.encargados (tarea_id, usuario_id)
    values (new.id, new.creado_por)
    on conflict do nothing;
  end if;
  return new;
end;
$$;

create trigger al_crear_tarea
after insert on public.tareas
for each row execute function privado.sumar_creador();

create function privado.marcar_actualizacion()
returns trigger
language plpgsql
as $$
begin
  new.actualizado_en := now();
  return new;
end;
$$;

create trigger al_editar_tarea
before update on public.tareas
for each row execute function privado.marcar_actualizacion();

create function privado.validar_encargado()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.tareas t
    join public.miembros m on m.proyecto_id = t.proyecto_id
    where t.id = new.tarea_id and m.usuario_id = new.usuario_id
  ) then
    raise exception 'El encargado debe ser miembro del proyecto';
  end if;
  return new;
end;
$$;

create trigger antes_de_asignar
before insert on public.encargados
for each row execute function privado.validar_encargado();

insert into public.usuarios (id, nombre, apodo)
select
  u.id,
  coalesce(nullif(trim(u.raw_user_meta_data ->> 'nombre'), ''), split_part(u.email, '@', 1)),
  nullif(trim(u.raw_user_meta_data ->> 'apodo'), '')
from auth.users u
on conflict (id) do nothing;

alter table public.usuarios enable row level security;
alter table public.proyectos enable row level security;
alter table public.miembros enable row level security;
alter table public.tareas enable row level security;
alter table public.encargados enable row level security;
alter table public.avances enable row level security;
alter table public.notificaciones enable row level security;

create policy "ver usuarios conocidos" on public.usuarios
for select to authenticated
using (id = (select auth.uid()) or privado.comparte_proyecto(id));

create policy "editar mi usuario" on public.usuarios
for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

create policy "ver mis proyectos" on public.proyectos
for select to authenticated
using (
  privado.es_miembro(id)
  or (creado_por = (select auth.uid()) and not privado.tiene_miembros(id))
);

create policy "crear proyecto" on public.proyectos
for insert to authenticated
with check (creado_por = (select auth.uid()));

create policy "lider edita proyecto" on public.proyectos
for update to authenticated
using (privado.es_lider(id))
with check (privado.es_lider(id));

create policy "lider borra proyecto" on public.proyectos
for delete to authenticated
using (privado.es_lider(id));

create policy "ver miembros" on public.miembros
for select to authenticated
using (privado.es_miembro(proyecto_id));

create policy "lider agrega miembros" on public.miembros
for insert to authenticated
with check (privado.es_lider(proyecto_id));

create policy "lider cambia roles" on public.miembros
for update to authenticated
using (privado.es_lider(proyecto_id))
with check (privado.es_lider(proyecto_id));

create policy "lider saca miembros o uno sale" on public.miembros
for delete to authenticated
using (privado.es_lider(proyecto_id) or usuario_id = (select auth.uid()));

create policy "ver tareas" on public.tareas
for select to authenticated
using (privado.es_miembro(proyecto_id));

create policy "crear tareas" on public.tareas
for insert to authenticated
with check (
  privado.es_lider(proyecto_id)
  or (padre_id is not null and privado.es_encargado(padre_id))
);

create policy "editar tareas" on public.tareas
for update to authenticated
using (privado.es_lider(proyecto_id) or privado.es_encargado(id))
with check (privado.es_lider(proyecto_id) or privado.es_encargado(id));

create policy "borrar tareas" on public.tareas
for delete to authenticated
using (
  privado.es_lider(proyecto_id)
  or (nivel > 0 and creado_por = (select auth.uid()) and privado.es_miembro(proyecto_id))
);

create policy "ver encargados" on public.encargados
for select to authenticated
using (privado.es_miembro(privado.proyecto_de(tarea_id)));

create policy "asignar encargados" on public.encargados
for insert to authenticated
with check (
  privado.es_lider(privado.proyecto_de(tarea_id))
  or privado.puede_sumar_encargado(tarea_id, usuario_id)
);

create policy "lider quita encargados" on public.encargados
for delete to authenticated
using (privado.es_lider(privado.proyecto_de(tarea_id)));

create policy "ver avances" on public.avances
for select to authenticated
using (privado.es_miembro(privado.proyecto_de(tarea_id)));

create policy "escribir avances" on public.avances
for insert to authenticated
with check (
  autor_id = (select auth.uid())
  and (privado.es_encargado(tarea_id) or privado.es_lider(privado.proyecto_de(tarea_id)))
);

create policy "borrar mis avances" on public.avances
for delete to authenticated
using (autor_id = (select auth.uid()));

create policy "ver mis notificaciones" on public.notificaciones
for select to authenticated
using (destinatario_id = (select auth.uid()));

create policy "marcar mis notificaciones" on public.notificaciones
for update to authenticated
using (destinatario_id = (select auth.uid()))
with check (destinatario_id = (select auth.uid()));

create policy "borrar mis notificaciones" on public.notificaciones
for delete to authenticated
using (destinatario_id = (select auth.uid()));

grant usage on schema public to authenticated;
grant usage on schema privado to authenticated, supabase_auth_admin;

revoke execute on all functions in schema privado from public, anon;
grant execute on function privado.es_miembro(uuid) to authenticated;
grant execute on function privado.es_lider(uuid) to authenticated;
grant execute on function privado.tiene_miembros(uuid) to authenticated;
grant execute on function privado.es_encargado(uuid) to authenticated;
grant execute on function privado.proyecto_de(uuid) to authenticated;
grant execute on function privado.comparte_proyecto(uuid) to authenticated;
grant execute on function privado.puede_sumar_encargado(uuid, uuid) to authenticated;
grant execute on function privado.crear_usuario() to supabase_auth_admin;

grant select on public.usuarios to authenticated;
grant update (nombre, apodo, foto_url) on public.usuarios to authenticated;

grant select, delete on public.proyectos to authenticated;
grant insert (nombre, descripcion) on public.proyectos to authenticated;
grant update (nombre, descripcion) on public.proyectos to authenticated;

grant select, delete on public.miembros to authenticated;
grant insert (proyecto_id, usuario_id, rol) on public.miembros to authenticated;
grant update (rol) on public.miembros to authenticated;

grant select, delete on public.tareas to authenticated;
grant insert (proyecto_id, padre_id, titulo, descripcion, estado, fecha_limite) on public.tareas to authenticated;
grant update (titulo, descripcion, estado, fecha_limite) on public.tareas to authenticated;

grant select, delete on public.encargados to authenticated;
grant insert (tarea_id, usuario_id) on public.encargados to authenticated;

grant select, delete on public.avances to authenticated;
grant insert (tarea_id, nota) on public.avances to authenticated;

grant select, delete on public.notificaciones to authenticated;
grant update (leida) on public.notificaciones to authenticated;
