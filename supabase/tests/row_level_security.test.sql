-- 他人のペット・記録・写真を、読む・書く・消すことができないかを確かめる。
-- 太郎がペットと全種類の記録を作り、花子（他人）とログインしていない人が触れないことを見る
begin;

create extension if not exists pgtap with schema extensions;
-- クラウドでは一時的な利用者でつながり、pgtap の関数を使えない。Macの中と同じ postgres にそろえる
set local role postgres;
set local search_path = public, extensions;

select no_plan();

-- ■ 準備

insert into auth.users (id, email)
values
  ('00000000-0000-4000-8000-00000000000a', 'taro@example.com'),
  ('00000000-0000-4000-8000-00000000000b', 'hanako@example.com');

create function pg_temp.sign_in(user_id text) returns void language sql as $$
  select
    set_config('role', 'authenticated', true),
    set_config('request.jwt.claims', json_build_object('sub', user_id, 'role', 'authenticated')::text, true);
$$;

-- SQL を動かし、変わった行の数を返す
create function pg_temp.affected(statement text) returns integer language plpgsql as $$
declare
  row_count integer;
begin
  execute statement;
  get diagnostics row_count = row_count;
  return row_count;
end;
$$;

create temporary table record_tables (name text);
insert into record_tables
select table_name from information_schema.columns
where table_schema = 'public' and column_name = 'created_by';
grant select on record_tables to authenticated, anon;

select is((select count(*)::int from record_tables), 13, '記録の表は13個');

-- 今ある記録を写して、指定したIDの記録を1つ足す。重なると断られる項目は、別の値にする
create function pg_temp.copy_record(table_name text, new_id text) returns integer language plpgsql as $$
begin
  return pg_temp.affected(format(
    'insert into public.%1$I select (jsonb_populate_record(source, %2$L)).* from public.%1$I as source '
    'where pet_id = ''10000000-0000-4000-8000-000000000001'' limit 1',
    table_name,
    jsonb_build_object(
      'id', new_id,
      'created_by', auth.uid(),
      'given_on', '2026-12-01',
      'scheduled_on', '2026-12-01',
      'done_on', '2026-12-01',
      'slot', 'noon'
    ) || case when table_name = 'weights' then '{"vet_visit_id": null}'::jsonb else '{}'::jsonb end
  ));
end;
$$;

-- ■ 太郎が、ペットと全種類の記録を作る

select pg_temp.sign_in('00000000-0000-4000-8000-00000000000a');

insert into public.profiles (display_name) values ('太郎');
insert into public.notification_settings default values;
insert into public.consents (document, version) values ('terms', '1');

select throws_ok(
  $$ insert into public.pets (species, name, sex, breed, birth_date) values ('cat', 'コム', 'male', 'mixed', '2020-01-01') returning id $$,
  '42501', null, 'ペットは、登録した行をその場で返してもらえない（登録と読み込みを分ける）'
);

insert into public.pets (id, species, name, sex, breed, birth_date)
values ('10000000-0000-4000-8000-000000000001', 'cat', 'コム', 'male', 'mixed', '2020-01-01');

select results_eq(
  $$ select user_id::text, role from public.pet_members $$,
  $$ values ('00000000-0000-4000-8000-00000000000a', 'owner') $$,
  '登録した人が持ち主になる'
);

insert into public.vaccinations (pet_id, vaccine_type, administered_on)
values ('10000000-0000-4000-8000-000000000001', 'combo_3', '2026-01-01');
insert into public.preventives (id, pet_id, category, name, interval_months)
values ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'heartworm', 'フィラリア予防', 1);
insert into public.preventive_doses (preventive_id, pet_id, given_on)
values ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '2026-06-01');
insert into public.treatments (id, pet_id, name, dose, start_on)
values ('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '目薬', '1滴', '2026-06-01');
insert into public.treatment_schedules (treatment_id, pet_id, slot, time_of_day)
values ('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'morning', '08:00');
insert into public.treatment_doses (treatment_id, pet_id, slot, scheduled_on)
values ('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'morning', '2026-06-01');
insert into public.groomings (pet_id, kind, done_on)
values ('10000000-0000-4000-8000-000000000001', 'nail', '2026-06-01');
insert into public.vet_notes (id, pet_id, main_concern)
values ('40000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '食欲がない');
insert into public.vet_note_questions (vet_note_id, pet_id, body, position)
values ('40000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '検査は要りますか', 0);
insert into public.condition_logs (vet_note_id, pet_id, logged_on, period, energy, appetite)
values ('40000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '2026-06-01', 'am', 'good', 'poor');
insert into public.vet_visits (id, vet_note_id, pet_id, visited_on, weight_kg)
values ('50000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '2026-06-01', 4.2);
insert into public.vet_visit_tests (vet_visit_id, pet_id, name, position)
values ('50000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '血液検査', 0);
insert into public.weights (pet_id, weight_kg, measured_on, vet_visit_id)
values ('10000000-0000-4000-8000-000000000001', 4.2, '2026-06-01', '50000000-0000-4000-8000-000000000001');
insert into storage.objects (bucket_id, name)
values
  ('pets', '10000000-0000-4000-8000-000000000001/photo.jpg'),
  ('avatars', '00000000-0000-4000-8000-00000000000a/avatar.jpg');

select is(pg_temp.affected(format('select 1 from public.%I', name)), 1, format('太郎は自分の %s を見られる', name))
from record_tables;
select is(
  pg_temp.affected(format('update public.%I set updated_at = now()', name)), 1, format('太郎は自分の %s を変えられる', name)
)
from record_tables;
select is((select count(*)::int from storage.objects), 2, '太郎は自分の写真を見られる');

select throws_ok(
  $$ insert into public.weights (pet_id, weight_kg, measured_on, created_by)
     values ('10000000-0000-4000-8000-000000000001', 4, '2026-06-02', '00000000-0000-4000-8000-00000000000b') $$,
  '42501', null, '他人になりすました記録は作れない'
);
update public.weights set created_by = '00000000-0000-4000-8000-00000000000b';
select is(
  (select created_by::text from public.weights), '00000000-0000-4000-8000-00000000000a', '記録した人は、あとから変えられない'
);
select is(pg_temp.affected(format('update public.%I set created_by = null', name)), 1, format('%s の更新は通る', name))
from record_tables;
select is(
  pg_temp.affected(format('select 1 from public.%I where created_by is null', name)), 0, format('%s の記録した人は、空にできない', name)
)
from record_tables;
select throws_ok($$ update public.consents set version = '2' $$, '42501', null, '同意の記録は書き換えられない');
select throws_ok($$ delete from public.consents $$, '42501', null, '同意の記録は消せない');
select throws_ok(
  $$ insert into public.consents (document, version, agreed_at) values ('terms', '1', '2020-01-01') $$,
  '42501', null, '同意した日時は、アプリからは決められない'
);
select throws_ok($$ select * from public.contact_requests $$, '42501', null, 'お問い合わせの送信記録は、本人でも見られない');
select throws_ok(
  $$ insert into public.contact_requests (user_id) values ('00000000-0000-4000-8000-00000000000a') $$,
  '42501', null, 'お問い合わせの送信記録は、本人でも書けない'
);
select throws_ok($$ select * from public.certificate_scans $$, '42501', null, '証明書を読み取った記録は、本人でも見られない');
select throws_ok(
  $$ insert into public.certificate_scans (user_id) values ('00000000-0000-4000-8000-00000000000a') $$,
  '42501', null, '証明書を読み取った記録は、本人でも書けない'
);
select throws_ok($$ delete from public.certificate_scans $$, '42501', null, '証明書を読み取った記録は、本人でも消せない');
select throws_ok($$ update public.pet_members set role = 'viewer' $$, '42501', null, '役割はアプリから変えられない');
select throws_ok($$ delete from public.pet_members $$, '42501', null, 'メンバーはアプリから外せない');

-- ■ 花子（他人）は、太郎のものに触れない

select pg_temp.sign_in('00000000-0000-4000-8000-00000000000b');

insert into public.pets (id, species, name, sex, breed, birth_date)
values ('10000000-0000-4000-8000-000000000002', 'dog', 'ハナ', 'female', 'unknown', '2021-01-01');

select is(pg_temp.affected(format('select 1 from public.%I', name)), 0, format('他人の %s は見えない', name))
from (select name from record_tables union all values ('profiles'), ('notification_settings'), ('consents')) as targets;
select is(
  pg_temp.affected(format('update public.%I set updated_at = now()', name)), 0, format('他人の %s は変えられない', name)
)
from (select name from record_tables union all values ('profiles'), ('notification_settings')) as targets;
select is(pg_temp.affected(format('delete from public.%I', name)), 0, format('他人の %s は消せない', name))
from record_tables;

select results_eq($$ select name from public.pets $$, $$ values ('ハナ') $$, '他人のペットは見えない');
select is(
  pg_temp.affected($$ update public.pets set name = 'x' where id = '10000000-0000-4000-8000-000000000001' $$),
  0, '他人のペットは変えられない'
);
select is(
  pg_temp.affected($$ delete from public.pets where id = '10000000-0000-4000-8000-000000000001' $$),
  0, '他人のペットは消せない'
);
select throws_ok(
  $$ insert into public.pet_members (pet_id, user_id, role)
     values ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-00000000000b', 'owner') $$,
  '42501', null, '他人のペットのメンバーに、自分を足せない'
);
select throws_ok(
  $$ insert into public.weights (pet_id, weight_kg, measured_on)
     values ('10000000-0000-4000-8000-000000000001', 4, '2026-06-02') $$,
  '42501', null, '他人のペットに記録を足せない'
);
select throws_ok(
  $$ insert into public.vet_visit_tests (vet_visit_id, pet_id, name, position)
     values ('50000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002', 'x', 1) $$,
  '23503', null, '自分のペットの記録を、他人の通院メモにぶら下げられない'
);

insert into public.weights (pet_id, weight_kg, measured_on) values ('10000000-0000-4000-8000-000000000002', 9, '2026-06-02');
select throws_ok(
  $$ update public.weights set pet_id = '10000000-0000-4000-8000-000000000001' $$,
  '42501', null, '自分の記録を、他人のペットへ移せない'
);
select throws_ok(
  $$ insert into public.profiles (id, display_name) values ('00000000-0000-4000-8000-00000000000a', 'x') $$,
  '42501', null, '他人のプロフィールは作れない'
);

select is((select count(*)::int from storage.objects), 0, '他人の写真は見えない');
select is(pg_temp.affected($$ update storage.objects set metadata = '{}' $$), 0, '他人の写真は差し替えられない');
select set_config('storage.allow_delete_query', 'true', true);
select is(pg_temp.affected($$ delete from storage.objects $$), 0, '他人の写真は消せない');
select throws_ok(
  format('insert into storage.objects (bucket_id, name) values (%L, %L)', bucket, path), '42501', null, message
)
from (
  values
    ('pets', '10000000-0000-4000-8000-000000000001/x.jpg', '他人のペットに写真を置けない'),
    ('avatars', '00000000-0000-4000-8000-00000000000a/x.jpg', '他人のプロフィール画像の場所に置けない'),
    ('pets', 'x.jpg', 'フォルダーのない場所に写真を置けない'),
    ('pets', 'not-an-id/x.jpg', 'IDでないフォルダーに写真を置けない')
) as paths (bucket, path, message);

-- ■ ログインしていない人は、どの表にも触れない

select set_config('role', 'anon', true), set_config('request.jwt.claims', '{"role":"anon"}', true);

select throws_ok(format('select * from public.%I', name), '42501', null, format('ログインしないと %s は見られない', name))
from (
  select name from record_tables
  union all
  values ('profiles'), ('notification_settings'), ('consents'), ('contact_requests'), ('certificate_scans'), ('pets'), ('pet_members')
) as targets;
select is((select count(*)::int from storage.objects), 0, 'ログインしないと写真は見えない');

-- ■ 役割ごとの違い（第2弾の家族共有の土台）

set local role postgres;
insert into public.pet_members (pet_id, user_id, role)
values ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-00000000000b', 'viewer');
select pg_temp.sign_in('00000000-0000-4000-8000-00000000000b');
select is(
  pg_temp.affected(format('select 1 from public.%I where pet_id = ''10000000-0000-4000-8000-000000000001''', name)),
  1, format('見るだけの人は、%s を見られる', name)
)
from record_tables;
select throws_ok(
  format('select pg_temp.copy_record(%L, %L)', name, '90000000-0000-4000-8000-000000000001'),
  '42501', null, format('見るだけの人は、%s を足せない', name)
)
from record_tables;
select is(
  pg_temp.affected(format('update public.%I set updated_at = now() where pet_id = ''10000000-0000-4000-8000-000000000001''', name)),
  0, format('見るだけの人は、%s を変えられない', name)
)
from record_tables;
select is(
  pg_temp.affected(format('delete from public.%I where pet_id = ''10000000-0000-4000-8000-000000000001''', name)),
  0, format('見るだけの人は、%s を消せない', name)
)
from record_tables;
select is(
  pg_temp.affected($$ update public.pets set name = 'x' where id = '10000000-0000-4000-8000-000000000001' $$),
  0, '見るだけの人は、ペットを変えられない'
);
select is((select count(*)::int from storage.objects), 1, '見るだけの人は、ペットの写真を見られる');
select throws_ok(
  $$ insert into storage.objects (bucket_id, name) values ('pets', '10000000-0000-4000-8000-000000000001/x.jpg') $$,
  '42501', null, '見るだけの人は、ペットの写真を置けない'
);
select is(pg_temp.affected($$ update storage.objects set metadata = '{}' $$), 0, '見るだけの人は、写真を差し替えられない');
select is(pg_temp.affected($$ delete from storage.objects $$), 0, '見るだけの人は、写真を消せない');
select is(
  pg_temp.affected($$ delete from public.pets where id = '10000000-0000-4000-8000-000000000001' $$),
  0, '見るだけの人は、ペットを消せない'
);

set local role postgres;
update public.pet_members set role = 'editor'
where pet_id = '10000000-0000-4000-8000-000000000001' and user_id = '00000000-0000-4000-8000-00000000000b';
select pg_temp.sign_in('00000000-0000-4000-8000-00000000000b');
select is(
  pg_temp.copy_record(name, '90000000-0000-4000-8000-000000000001'), 1, format('編集できる人は、%s を足せる', name)
)
from record_tables;
select is(
  pg_temp.affected(format('update public.%I set updated_at = now() where id = ''90000000-0000-4000-8000-000000000001''', name)),
  1, format('編集できる人は、%s を変えられる', name)
)
from record_tables;
select is(
  pg_temp.affected(format('delete from public.%I where id = ''90000000-0000-4000-8000-000000000001''', name)),
  1, format('編集できる人は、%s を消せる', name)
)
from record_tables;
select lives_ok(
  $$ insert into storage.objects (bucket_id, name) values ('pets', '10000000-0000-4000-8000-000000000001/x.jpg') $$,
  '編集できる人は、ペットの写真を置ける'
);
select is(
  pg_temp.affected($$ update storage.objects set metadata = '{}' where name like '%/x.jpg' $$), 1, '編集できる人は、写真を差し替えられる'
);
select is(pg_temp.affected($$ delete from storage.objects where name like '%/x.jpg' $$), 1, '編集できる人は、写真を消せる');
select is(
  pg_temp.affected($$ delete from public.pets where id = '10000000-0000-4000-8000-000000000001' $$),
  0, '編集できる人でも、ペットは消せない'
);

-- ■ 消したペットのIDを、別の人が使い回せない

select pg_temp.sign_in('00000000-0000-4000-8000-00000000000a');
select lives_ok(
  $$ insert into public.pets (id, species, name, sex, breed, birth_date)
     values ('10000000-0000-4000-8000-000000000001', 'cat', 'コム', 'male', 'mixed', '2020-01-01')
     on conflict (id) do update set name = excluded.name $$,
  '写真のあるペットでも、持ち主は upsert で直せる'
);
delete from public.pets where id = '10000000-0000-4000-8000-000000000001';

select pg_temp.sign_in('00000000-0000-4000-8000-00000000000b');
select throws_ok(
  $$ insert into public.pets (id, species, name, sex, breed, birth_date)
     values ('10000000-0000-4000-8000-000000000001', 'cat', 'x', 'male', 'mixed', '2020-01-01') $$,
  '42501', 'このIDのペットは登録できません', '写真が残っているIDでは、ペットを登録できない'
);
select is((select count(*)::int from storage.objects), 0, '消したペットに残った写真は、別の人には見えない');

-- ■ 表への許可

set local role postgres;
create table public.new_table (id uuid);
create temporary view granted as
select relname, grantee::regrole::text as grantee, privilege_type
from pg_class, aclexplode(relacl)
where relnamespace = 'public'::regnamespace and grantee <> 0;

select is_empty($$ select * from granted where grantee = 'anon' $$, 'ログインしていない人には、どの表にも何も許可していない');
select is_empty(
  $$ select * from granted
     where grantee = 'authenticated' and privilege_type not in ('SELECT', 'INSERT', 'UPDATE', 'DELETE') $$,
  'RLS で止められない権限（TRUNCATE など）を、アプリに許可していない'
);
select is_empty(
  $$ select * from granted where grantee = 'authenticated' and relname = 'new_table' $$, '新しい表には、自動では何も許可されない'
);
select ok(
  not has_table_privilege('authenticated', 'public.consents', 'insert'), '同意の記録は、決まった項目だけを入れられる'
);
drop table public.new_table;

-- ■ すべての表で RLS が有効

select is_empty(
  $$ select relname from pg_class where relnamespace = 'public'::regnamespace and relkind in ('r', 'p') and not relrowsecurity $$,
  'RLS が無効な表はない'
);

select * from finish();

rollback;
