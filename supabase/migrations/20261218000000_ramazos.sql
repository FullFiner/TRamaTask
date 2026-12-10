alter type public.tipo_notificacion add value if not exists 'ramazo';

alter table public.usuarios
  add column acepta_ramazos boolean not null default true;

grant update (acepta_ramazos) on public.usuarios to authenticated;

create table public.ramazos (
  id uuid primary key default gen_random_uuid(),
  proyecto_id uuid not null references public.proyectos (id) on delete cascade,
  de_id uuid references public.usuarios (id) on delete set null,
  para_id uuid not null references public.usuarios (id) on delete cascade,
  tarea_id uuid references public.tareas (id) on delete set null,
  tipo text not null check (
    tipo in ('ramita', 'cafecito', 'abrazo', 'despertador', 'caracol', 'confeti', 'empanada', 'tomatazo')
  ),
  mensaje text check (char_length(mensaje) <= 200),
  creado_en timestamptz not null default now()
);

create index ramazos_limite_idx on public.ramazos (de_id, para_id, creado_en);
create index ramazos_para_idx on public.ramazos (para_id);

alter table public.ramazos enable row level security;

create policy "ver mis ramazos" on public.ramazos
for select to authenticated
using (de_id = (select auth.uid()) or para_id = (select auth.uid()));

grant select on public.ramazos to authenticated;

alter table public.notificaciones
  add column ramazo_id uuid references public.ramazos (id) on delete cascade;

create function public.lanzar_ramazo(
  p_proyecto uuid,
  p_para uuid,
  p_tipo text,
  p_tarea uuid default null,
  p_mensaje text default null
)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_nombre text;
  v_acepta boolean;
  v_mensaje text := nullif(trim(p_mensaje), '');
  v_recientes int;
  v_ramazo uuid;
begin
  if auth.uid() is null or not privado.es_miembro(p_proyecto) then
    raise exception 'Proyecto no encontrado';
  end if;

  if p_para = auth.uid() then
    raise exception 'No puedes lanzarte un ramazo a ti mismo';
  end if;

  select u.nombre_visible, u.acepta_ramazos into v_nombre, v_acepta
  from public.usuarios u
  join public.miembros m on m.usuario_id = u.id and m.proyecto_id = p_proyecto
  where u.id = p_para;

  if v_nombre is null then
    raise exception 'Esa persona no está en el proyecto';
  end if;

  if p_tipo is null or p_tipo not in ('ramita', 'cafecito', 'abrazo', 'despertador', 'caracol', 'confeti', 'empanada', 'tomatazo') then
    raise exception 'Ese ramazo no existe';
  end if;

  if p_tarea is not null and not exists (
    select 1 from public.tareas where id = p_tarea and proyecto_id = p_proyecto
  ) then
    raise exception 'Tarea no encontrada';
  end if;

  if char_length(v_mensaje) > 200 then
    raise exception 'El mensaje puede tener hasta 200 caracteres';
  end if;

  if not v_acepta then
    raise exception '% está en modo tranquilo y no recibe ramazos', v_nombre;
  end if;

  perform pg_advisory_xact_lock(hashtext(auth.uid()::text || p_para::text));

  select count(*) into v_recientes
  from public.ramazos
  where de_id = auth.uid()
    and para_id = p_para
    and creado_en > now() - interval '1 hour';

  if v_recientes >= 3 then
    raise exception 'Dale un respiro a % 🌿 (máximo 3 ramazos por hora a la misma persona)', v_nombre;
  end if;

  insert into public.ramazos (proyecto_id, de_id, para_id, tarea_id, tipo, mensaje)
  values (p_proyecto, auth.uid(), p_para, p_tarea, p_tipo, v_mensaje)
  returning id into v_ramazo;

  insert into public.notificaciones (destinatario_id, tarea_id, proyecto_id, actor_id, tipo, mensaje, ramazo_id)
  values (p_para, p_tarea, p_proyecto, auth.uid(), 'ramazo', v_mensaje, v_ramazo);
end;
$$;

revoke execute on function public.lanzar_ramazo(uuid, uuid, text, uuid, text) from public, anon;
grant execute on function public.lanzar_ramazo(uuid, uuid, text, uuid, text) to authenticated;
