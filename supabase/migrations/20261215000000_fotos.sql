insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 524288, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

create policy "ver mis fotos" on storage.objects
for select to authenticated
using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "subir mi foto" on storage.objects
for insert to authenticated
with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "cambiar mi foto" on storage.objects
for update to authenticated
using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text)
with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "borrar mi foto" on storage.objects
for delete to authenticated
using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);

alter table public.usuarios add constraint usuarios_foto_url_check
  check (foto_url is null or foto_url ~ '^https://[^/]+/storage/v1/object/public/fotos/');
