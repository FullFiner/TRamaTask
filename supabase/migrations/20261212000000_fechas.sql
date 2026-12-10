alter table public.proyectos add column fecha_limite date;

create function privado.limite_de_fecha(p_proyecto uuid, p_padre uuid)
returns date
language sql stable security definer set search_path = ''
as $$
  with recursive ancestros as (
    select t.id, t.padre_id, t.fecha_limite
    from public.tareas t
    where t.id = p_padre
    union all
    select t.id, t.padre_id, t.fecha_limite
    from public.tareas t
    join ancestros a on t.id = a.padre_id
  )
  select min(f) from (
    select fecha_limite as f from ancestros
    union all
    select fecha_limite from public.proyectos where id = p_proyecto
  ) fechas;
$$;

create function privado.fecha_mas_tardia_debajo(p_tarea uuid)
returns date
language sql stable security definer set search_path = ''
as $$
  with recursive descendientes as (
    select t.id, t.fecha_limite
    from public.tareas t
    where t.padre_id = p_tarea
    union all
    select t.id, t.fecha_limite
    from public.tareas t
    join descendientes d on t.padre_id = d.id
  )
  select max(fecha_limite) from descendientes;
$$;

create function privado.validar_fecha_tarea()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_limite date;
  v_debajo date;
begin
  if new.fecha_limite is null then
    return new;
  end if;

  v_limite := privado.limite_de_fecha(new.proyecto_id, new.padre_id);
  if v_limite is not null and new.fecha_limite > v_limite then
    raise exception 'La fecha límite no puede ser posterior a %', to_char(v_limite, 'DD-MM-YYYY');
  end if;

  if tg_op = 'UPDATE' then
    v_debajo := privado.fecha_mas_tardia_debajo(new.id);
    if v_debajo is not null and v_debajo > new.fecha_limite then
      raise exception 'Hay tareas que vencen después: el %', to_char(v_debajo, 'DD-MM-YYYY');
    end if;
  end if;

  return new;
end;
$$;

create trigger validar_fechas_tarea
before insert or update of fecha_limite on public.tareas
for each row execute function privado.validar_fecha_tarea();

create function privado.validar_fecha_proyecto()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_debajo date;
begin
  if new.fecha_limite is null then
    return new;
  end if;

  select max(fecha_limite) into v_debajo
  from public.tareas
  where proyecto_id = new.id;

  if v_debajo is not null and v_debajo > new.fecha_limite then
    raise exception 'Hay tareas que vencen después: el %', to_char(v_debajo, 'DD-MM-YYYY');
  end if;

  return new;
end;
$$;

create trigger validar_fecha_proyecto
before update of fecha_limite on public.proyectos
for each row execute function privado.validar_fecha_proyecto();

revoke execute on function privado.limite_de_fecha(uuid, uuid) from public, anon;
revoke execute on function privado.fecha_mas_tardia_debajo(uuid) from public, anon;

grant insert (fecha_limite) on public.proyectos to authenticated;
grant update (fecha_limite) on public.proyectos to authenticated;
