alter type public.tipo_avance add value if not exists 'reapertura';

create function privado.reabrir_ancestros(p_padre uuid, p_nota text)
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
    end if;

    v_actual := v_siguiente;
  end loop;

  perform set_config('tramatask.reabriendo', '', true);
end;
$$;

create function privado.al_reabrir_tarea()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if coalesce(current_setting('tramatask.reabriendo', true), '') = 'si' or new.padre_id is null then
    return new;
  end if;

  if tg_op = 'INSERT' and new.estado <> 'lista' then
    perform privado.reabrir_ancestros(
      new.padre_id,
      format('Volvió a pendiente porque se agregó la subtarea «%s»', new.titulo)
    );
  elsif tg_op = 'UPDATE' and old.estado = 'lista' and new.estado <> 'lista' then
    perform privado.reabrir_ancestros(
      new.padre_id,
      format('Volvió a pendiente porque se reabrió «%s»', new.titulo)
    );
  end if;

  return new;
end;
$$;

create trigger reabrir_madres
after insert or update of estado on public.tareas
for each row execute function privado.al_reabrir_tarea();

revoke execute on function privado.reabrir_ancestros(uuid, text) from public, anon;
