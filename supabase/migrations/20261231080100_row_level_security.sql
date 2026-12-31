-- 誰がどの表に何をできるか。GRANT（表への入り口）と RLS のポリシー（行ごとの判定）の両方がそろって、はじめて読み書きできる。
-- ログインしていない人（anon）には、どの表も許可しない

-- ■ 判定用の関数
-- pet_members を読むときに RLS が自分自身を呼び続けないよう、security definer で動かす

create function private.is_pet_member(target_pet_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select from public.pet_members
    where pet_id = target_pet_id and user_id = (select auth.uid())
  );
$$;

create function private.can_edit_pet(target_pet_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select from public.pet_members
    where pet_id = target_pet_id and user_id = (select auth.uid()) and role in ('owner', 'editor')
  );
$$;

create function private.is_pet_owner(target_pet_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select from public.pet_members
    where pet_id = target_pet_id and user_id = (select auth.uid()) and role = 'owner'
  );
$$;

revoke execute on all functions in schema private from public;

grant usage on schema private to authenticated, service_role;
grant execute on function
  private.is_filled(text),
  private.is_pet_member(uuid),
  private.can_edit_pet(uuid),
  private.is_pet_owner(uuid)
to authenticated, service_role;

-- ■ Edge Functions（管理者用の鍵）。RLS は通らないが、表への許可は要る

grant select, insert, update, delete on all tables in schema public to service_role;

-- ■ 飼い主の表。どれも本人だけ

grant select, insert, update on public.profiles to authenticated;

create policy "本人だけが見る" on public.profiles
for select to authenticated using (id = (select auth.uid()));

create policy "本人だけが追加する" on public.profiles
for insert to authenticated with check (id = (select auth.uid()));

create policy "本人だけが変更する" on public.profiles
for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

grant select, insert, update on public.notification_settings to authenticated;

create policy "本人だけが見る" on public.notification_settings
for select to authenticated using (user_id = (select auth.uid()));

create policy "本人だけが追加する" on public.notification_settings
for insert to authenticated with check (user_id = (select auth.uid()));

create policy "本人だけが変更する" on public.notification_settings
for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- 同意の記録は書き換えない。同意した日時も、アプリからは決められないようにする
grant select on public.consents to authenticated;
grant insert (id, user_id, document, version) on public.consents to authenticated;

create policy "本人だけが見る" on public.consents
for select to authenticated using (user_id = (select auth.uid()));

create policy "本人だけが追加する" on public.consents
for insert to authenticated with check (user_id = (select auth.uid()));

-- contact_requests は Edge Function だけが使うので、アプリには許可しない

-- ■ ペットとメンバー

grant select, insert, update, delete on public.pets to authenticated;

create policy "メンバーが見る" on public.pets
for select to authenticated using (private.is_pet_member(id));

-- 登録した人は、トリガーで持ち主になる
create policy "ログインしていれば登録できる" on public.pets
for insert to authenticated with check ((select auth.uid()) is not null);

create policy "編集できる人が変更する" on public.pets
for update to authenticated using (private.can_edit_pet(id)) with check (private.can_edit_pet(id));

create policy "持ち主が削除する" on public.pets
for delete to authenticated using (private.is_pet_owner(id));

-- 書き込めると、他人のペットに自分を足せてしまうので、見るだけにする
grant select on public.pet_members to authenticated;

create policy "同じペットのメンバーが見る" on public.pet_members
for select to authenticated using (private.is_pet_member(pet_id));

-- ■ 記録の表。どれも pet_id を持つので、同じ決まりにする

do $$
declare
  target text;
begin
  foreach target in array array[
    'vaccinations',
    'preventives',
    'preventive_doses',
    'treatments',
    'treatment_schedules',
    'treatment_doses',
    'weights',
    'groomings',
    'vet_notes',
    'vet_note_questions',
    'condition_logs',
    'vet_visits',
    'vet_visit_tests'
  ]
  loop
    execute format('grant select, insert, update, delete on public.%I to authenticated', target);
    execute format(
      'create policy "メンバーが見る" on public.%I for select to authenticated using (private.is_pet_member(pet_id))',
      target
    );
    execute format(
      'create policy "編集できる人が追加する" on public.%I for insert to authenticated '
      'with check (private.can_edit_pet(pet_id) and created_by = (select auth.uid()))',
      target
    );
    execute format(
      'create policy "編集できる人が変更する" on public.%I for update to authenticated '
      'using (private.can_edit_pet(pet_id)) with check (private.can_edit_pet(pet_id))',
      target
    );
    execute format(
      'create policy "編集できる人が削除する" on public.%I for delete to authenticated using (private.can_edit_pet(pet_id))',
      target
    );
  end loop;
end;
$$;
