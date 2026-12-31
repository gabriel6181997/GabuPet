-- 点検で見つかった、守りの弱いところを直す

-- ■ 使わない権限を外す
-- 新しい表には、TRUNCATE など RLS で止められない権限が自動で付く。何が付くかはプロジェクトの設定でも変わる。
-- どのプロジェクトでも同じになるように、いったん全部外し、要るものだけを付け直す

revoke all on all tables in schema public from anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;

grant select, insert, update on public.profiles, public.notification_settings to authenticated;

-- 同意した日時（agreed_at）は、アプリからは決められないようにする
grant select on public.consents to authenticated;
grant insert (id, user_id, document, version) on public.consents to authenticated;

grant select on public.pet_members to authenticated;

grant select, insert, update, delete on
  public.pets,
  public.vaccinations,
  public.preventives,
  public.preventive_doses,
  public.treatments,
  public.treatment_schedules,
  public.treatment_doses,
  public.weights,
  public.groomings,
  public.vet_notes,
  public.vet_note_questions,
  public.condition_logs,
  public.vet_visits,
  public.vet_visit_tests
to authenticated;

-- ■ 消したペットの写真が残っているIDでは、登録できないようにする
-- 同じIDで登録し直した人が持ち主になり、前の人の写真を見られてしまうため。
-- 登録する人には残った写真が見えないので、security definer で調べる

create function private.reject_leftover_photos()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- すでにいるペットへの upsert でもここを通るので、いないときだけ調べる
  if not exists (select from public.pets where id = new.id)
    and exists (select from storage.objects where bucket_id = 'pets' and name like new.id::text || '/%')
  then
    raise exception 'このIDのペットは登録できません' using errcode = '42501';
  end if;

  return new;
end;
$$;

revoke execute on function private.reject_leftover_photos() from public;

create trigger reject_leftover_photos
before insert on public.pets
for each row execute function private.reject_leftover_photos();

-- ■ 記録した人を、アプリから空にもできないようにする
-- 退会したときは、外部キーが表の持ち主（postgres）として空にするので、アプリの利用者のときだけ元に戻す

create or replace function private.keep_created_by()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.created_by is not null or current_user in ('authenticated', 'anon') then
    new.created_by := old.created_by;
  end if;

  return new;
end;
$$;
