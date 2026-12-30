select 'usuarios: nombre de más de 80' as problema, id from public.usuarios where char_length(nombre) > 80
union all
select 'usuarios: apodo de más de 40', id from public.usuarios where char_length(apodo) > 40
union all
select 'usuarios: foto con una dirección no válida', id from public.usuarios
where foto_url is not null
  and foto_url !~ ('^https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/fotos/' || id::text || '/[0-9]+\.(webp|jpg|jpeg|png)$')
union all
select 'proyectos: nombre de más de 80', id from public.proyectos where char_length(nombre) > 80
union all
select 'proyectos: descripción de más de 500', id from public.proyectos where char_length(descripcion) > 500
union all
select 'tareas: título de más de 120', id from public.tareas where char_length(titulo) > 120
union all
select 'tareas: descripción de más de 2000', id from public.tareas where char_length(descripcion) > 2000;
