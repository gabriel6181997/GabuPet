-- 写真の置き場所。どちらも非公開で、見るたびに一時的な URL を作る。
-- pets    … {ペットのID}/photo.jpg、{ペットのID}/vaccinations/{ワクチンのID}.jpg
-- avatars … {利用者のID}/avatar.jpg

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('pets', 'pets', false, 5 * 1024 * 1024, array['image/jpeg', 'image/png', 'image/webp']),
  ('avatars', 'avatars', false, 5 * 1024 * 1024, array['image/jpeg', 'image/png', 'image/webp']);

-- パスの最初のフォルダーのID。IDの形でないときは空にして、判定で断る（uuid への変換でエラーにしない）
create function private.path_owner_id(object_name text)
returns uuid
language sql
immutable
set search_path = ''
as $$
  select case
    when object_name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/'
      then split_part(object_name, '/', 1)::uuid
  end;
$$;

revoke execute on function private.path_owner_id(text) from public;
grant execute on function private.path_owner_id(text) to authenticated, service_role;

create policy "ペットの写真：メンバーが見る" on storage.objects
for select to authenticated
using (bucket_id = 'pets' and private.is_pet_member(private.path_owner_id(name)));

create policy "ペットの写真：編集できる人が置く" on storage.objects
for insert to authenticated
with check (bucket_id = 'pets' and private.can_edit_pet(private.path_owner_id(name)));

create policy "ペットの写真：編集できる人が差し替える" on storage.objects
for update to authenticated
using (bucket_id = 'pets' and private.can_edit_pet(private.path_owner_id(name)))
with check (bucket_id = 'pets' and private.can_edit_pet(private.path_owner_id(name)));

create policy "ペットの写真：編集できる人が消す" on storage.objects
for delete to authenticated
using (bucket_id = 'pets' and private.can_edit_pet(private.path_owner_id(name)));

create policy "プロフィール画像：本人が見る" on storage.objects
for select to authenticated
using (bucket_id = 'avatars' and private.path_owner_id(name) = (select auth.uid()));

create policy "プロフィール画像：本人が置く" on storage.objects
for insert to authenticated
with check (bucket_id = 'avatars' and private.path_owner_id(name) = (select auth.uid()));

create policy "プロフィール画像：本人が差し替える" on storage.objects
for update to authenticated
using (bucket_id = 'avatars' and private.path_owner_id(name) = (select auth.uid()))
with check (bucket_id = 'avatars' and private.path_owner_id(name) = (select auth.uid()));

create policy "プロフィール画像：本人が消す" on storage.objects
for delete to authenticated
using (bucket_id = 'avatars' and private.path_owner_id(name) = (select auth.uid()));
