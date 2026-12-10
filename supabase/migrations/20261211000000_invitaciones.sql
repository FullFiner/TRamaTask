create table public.invitaciones (
  proyecto_id uuid primary key references public.proyectos (id) on delete cascade,
  codigo text not null unique,
  creado_en timestamptz not null default now()
);

create function privado.nuevo_codigo()
returns text
language sql volatile set search_path = ''
as $$
  select left(replace(gen_random_uuid()::text, '-', ''), 16);
$$;

create function privado.crear_invitacion()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.invitaciones (proyecto_id, codigo)
  values (new.id, privado.nuevo_codigo());
  return new;
end;
$$;

create trigger al_crear_proyecto_invitacion
after insert on public.proyectos
for each row execute function privado.crear_invitacion();

insert into public.invitaciones (proyecto_id, codigo)
select id, privado.nuevo_codigo() from public.proyectos
on conflict (proyecto_id) do nothing;

alter table public.invitaciones enable row level security;

create policy "lider ve la invitacion" on public.invitaciones
for select to authenticated
using (privado.es_lider(proyecto_id));

create function public.regenerar_invitacion(p_proyecto uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  v_codigo text;
begin
  if not privado.es_lider(p_proyecto) then
    raise exception 'Solo el líder puede generar un link nuevo';
  end if;

  insert into public.invitaciones (proyecto_id, codigo)
  values (p_proyecto, privado.nuevo_codigo())
  on conflict (proyecto_id) do update
    set codigo = excluded.codigo, creado_en = now()
  returning codigo into v_codigo;

  return v_codigo;
end;
$$;

create function public.ver_invitacion(p_codigo text)
returns table (proyecto_id uuid, nombre text, ya_miembro boolean)
language sql stable security definer set search_path = ''
as $$
  select p.id, p.nombre, privado.es_miembro(p.id)
  from public.invitaciones i
  join public.proyectos p on p.id = i.proyecto_id
  where i.codigo = p_codigo
    and (select auth.uid()) is not null;
$$;

create function public.unirse_con_codigo(p_codigo text)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_proyecto uuid;
begin
  if auth.uid() is null then
    raise exception 'Debes iniciar sesión';
  end if;

  select i.proyecto_id into v_proyecto
  from public.invitaciones i
  where i.codigo = p_codigo;

  if v_proyecto is null then
    raise exception 'Invitación no válida';
  end if;

  insert into public.miembros (proyecto_id, usuario_id, rol)
  values (v_proyecto, auth.uid(), 'agente')
  on conflict do nothing;

  return v_proyecto;
end;
$$;

revoke execute on function privado.nuevo_codigo() from public, anon;

revoke execute on function public.regenerar_invitacion(uuid) from public, anon;
revoke execute on function public.ver_invitacion(text) from public, anon;
revoke execute on function public.unirse_con_codigo(text) from public, anon;

grant execute on function public.regenerar_invitacion(uuid) to authenticated;
grant execute on function public.ver_invitacion(text) to authenticated;
grant execute on function public.unirse_con_codigo(text) to authenticated;

grant select on public.invitaciones to authenticated;
