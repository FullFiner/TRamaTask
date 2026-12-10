alter table public.proyectos
  add column actualizado_en timestamptz not null default now();

create function privado.tocar_tarea()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  update public.tareas set actualizado_en = now()
  where id = coalesce(new.tarea_id, old.tarea_id);
  return null;
end;
$$;

create trigger tocar_tarea_por_encargados
after insert or delete on public.encargados
for each row execute function privado.tocar_tarea();

create trigger tocar_tarea_por_revisores
after insert or delete on public.revisores
for each row execute function privado.tocar_tarea();

create function privado.tocar_proyecto()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  update public.proyectos set actualizado_en = now()
  where id = coalesce(new.proyecto_id, old.proyecto_id);
  return null;
end;
$$;

create trigger tocar_proyecto_por_miembros
after insert or update or delete on public.miembros
for each row execute function privado.tocar_proyecto();

revoke execute on function privado.tocar_tarea() from public, anon;
revoke execute on function privado.tocar_proyecto() from public, anon;

do $$
declare
  v_tabla text;
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;

  foreach v_tabla in array array['proyectos', 'tareas', 'avances', 'notificaciones'] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = v_tabla
    ) then
      execute format('alter publication supabase_realtime add table public.%I', v_tabla);
    end if;
  end loop;
end;
$$;
