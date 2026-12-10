create type public.tipo_avance as enum ('nota', 'aprobacion', 'cambios', 'devolucion');

alter table public.avances add column tipo public.tipo_avance not null default 'nota';
alter table public.avances drop constraint avances_nota_check;
alter table public.avances alter column nota drop not null;
alter table public.avances add constraint avances_nota_check
  check (tipo = 'aprobacion' or (nota is not null and length(trim(nota)) > 0));

create function public.aprobar_tarea(p_tarea uuid, p_comentario text default null)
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

  if not privado.es_lider(v_proyecto) and privado.es_encargado(p_tarea) then
    raise exception 'No puedes aprobar una tarea donde eres encargado';
  end if;

  update public.tareas set estado = 'lista' where id = p_tarea;

  insert into public.avances (tarea_id, autor_id, nota, tipo)
  values (p_tarea, auth.uid(), nullif(trim(p_comentario), ''), 'aprobacion');
end;
$$;

create function public.devolver_tarea(p_tarea uuid, p_comentario text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_proyecto uuid;
  v_estado public.estado_tarea;
  v_tipo public.tipo_avance;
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
    if not privado.es_lider(v_proyecto) and privado.es_encargado(p_tarea) then
      raise exception 'No puedes revisar una tarea donde eres encargado';
    end if;
    v_tipo := 'cambios';
  elsif v_estado = 'lista' then
    if not privado.es_lider(v_proyecto) then
      raise exception 'Solo el líder puede devolver una tarea lista';
    end if;
    v_tipo := 'devolucion';
  else
    raise exception 'Solo se pueden devolver tareas en revisión o listas';
  end if;

  update public.tareas set estado = 'pendiente' where id = p_tarea;

  insert into public.avances (tarea_id, autor_id, nota, tipo)
  values (p_tarea, auth.uid(), trim(p_comentario), v_tipo);
end;
$$;

revoke execute on function public.aprobar_tarea(uuid, text) from public, anon;
revoke execute on function public.devolver_tarea(uuid, text) from public, anon;
grant execute on function public.aprobar_tarea(uuid, text) to authenticated;
grant execute on function public.devolver_tarea(uuid, text) to authenticated;
