-- 入れてはいけない値を断るか、消したとき・直したときにつながった記録が正しく変わるかを確かめる
begin;

create extension if not exists pgtap with schema extensions;
-- クラウドでは一時的な利用者でつながり、pgtap の関数を使えない。Macの中と同じ postgres にそろえる
set local role postgres;
set local search_path = public, extensions;

select no_plan();

insert into auth.users (id, email)
values
  ('00000000-0000-4000-8000-00000000000a', 'taro@example.com'),
  ('00000000-0000-4000-8000-00000000000b', 'hanako@example.com');

select set_config('role', 'authenticated', true),
  set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-00000000000a","role":"authenticated"}', true);

insert into public.pets (id, species, name, sex, breed, birth_date)
values ('10000000-0000-4000-8000-000000000001', 'cat', 'コム', 'male', 'mixed', '2020-01-01');

-- ■ 入れてはいけない値

select throws_ok(statement, '23514', null, message)
from (
  values
    ($$ update public.pets set name = '　 ' $$, '全角の空白だけの名前は断る'),
    ($$ update public.pets set breed = 'other' $$, '「その他」のときは、猫種の名前が要る'),
    ($$ update public.pets set breed = 'other', breed_other = ' ' $$, '「その他」の名前は、空白だけでは断る'),
    ($$ update public.pets set breed_other = 'x' $$, '「その他」でないときは、猫種の名前を入れられない'),
    ($$ update public.pets set microchip_number = '12345678901234' $$, 'マイクロチップ番号は15桁だけ'),
    ($$ update public.pets set species = 'bird' $$, '犬と猫だけ'),
    ($$ insert into public.weights (pet_id, weight_kg, measured_on)
        values ('10000000-0000-4000-8000-000000000001', 0, '2026-01-01') $$, '体重は0より大きい'),
    ($$ insert into public.treatments (pet_id, name, dose, start_on)
        values ('10000000-0000-4000-8000-000000000001', '目薬', ' ', '2026-01-01') $$, '1回の量は空白だけでは断る'),
    ($$ insert into public.preventives (pet_id, category, name, interval_months, season_start_month)
        values ('10000000-0000-4000-8000-000000000001', 'other', 'x', 1, 6) $$, 'あげる時期は、始めと終わりの両方が要る')
) as cases (statement, message);

select lives_ok(
  $$ update public.pets set breed = 'other', breed_other = 'ネヴァマスカレード', microchip_number = '392123456789012' $$,
  '正しい値は入る'
);

insert into public.groomings (pet_id, kind, done_on) values ('10000000-0000-4000-8000-000000000001', 'nail', '2026-06-01');
select throws_ok(
  $$ insert into public.groomings (pet_id, kind, done_on) values ('10000000-0000-4000-8000-000000000001', 'nail', '2026-06-01') $$,
  '23505', null, '同じ日の同じお手入れは1行だけ'
);

-- ■ 通院メモと体重

insert into public.vet_notes (id, pet_id, main_concern)
values ('40000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '食欲がない');
insert into public.vet_visits (id, vet_note_id, pet_id, visited_on, weight_kg)
values
  ('50000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '2026-06-01', 4.2),
  ('50000000-0000-4000-8000-000000000002', '40000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '2026-07-01', 4.3);
insert into public.weights (id, pet_id, weight_kg, measured_on, vet_visit_id)
values
  ('60000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 4.2, '2026-06-01', '50000000-0000-4000-8000-000000000001'),
  ('60000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 4.3, '2026-07-01', '50000000-0000-4000-8000-000000000002');

update public.vet_visits set weight_kg = 4.55, visited_on = '2026-06-03' where id = '50000000-0000-4000-8000-000000000001';
select results_eq(
  $$ select weight_kg, measured_on from public.weights order by id $$,
  $$ values (4.55::numeric(5, 2), '2026-06-03'::date), (4.30, '2026-07-01') $$,
  '通院メモを直すと、そこから作った体重だけが同じ値になる'
);

update public.vet_visits set weight_kg = null where id = '50000000-0000-4000-8000-000000000001';
select is((select count(*)::int from public.weights), 1, '通院メモの体重を空にすると、体重の記録も消える');

delete from public.vet_visits where id = '50000000-0000-4000-8000-000000000002';
select results_eq(
  $$ select weight_kg, pet_id::text, vet_visit_id::text from public.weights $$,
  $$ values (4.30::numeric(5, 2), '10000000-0000-4000-8000-000000000001', null::text) $$,
  '通院メモを消しても、体重は残る'
);

-- ■ 証明書を読み取った回数（Edge Function が、管理者の権限で数える）

set local role service_role;
select lives_ok(
  $$ insert into public.certificate_scans (id, user_id)
     values ('60000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-00000000000b') $$,
  'Edge Function は、証明書を読み取った記録をつけられる'
);
select is((select count(*)::int from public.certificate_scans), 1, 'Edge Function は、証明書を読み取った回数を数えられる');
select lives_ok($$ delete from public.certificate_scans $$, 'Edge Function は、証明書を読み取った記録を消せる');

-- ■ 退会とペットの削除

set local role postgres;
insert into public.pet_members (pet_id, user_id, role)
values ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-00000000000b', 'owner');
insert into public.certificate_scans (user_id) values ('00000000-0000-4000-8000-00000000000a');
delete from auth.users where id = '00000000-0000-4000-8000-00000000000a';
select results_eq(
  $$ select weight_kg, created_by::text from public.weights $$,
  $$ values (4.30::numeric(5, 2), null::text) $$,
  '記録した人が退会しても記録は残り、記録した人が空になる'
);
select is((select count(*)::int from public.pet_members), 1, '退会した人は、メンバーから外れる');
select is((select count(*)::int from public.certificate_scans), 0, '退会した人の、証明書を読み取った記録は消える');

insert into public.vet_visits (id, vet_note_id, pet_id, visited_on, created_by)
values ('50000000-0000-4000-8000-000000000003', '40000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '2026-08-01', null);
update public.weights set vet_visit_id = '50000000-0000-4000-8000-000000000003';
select set_config('role', 'authenticated', true),
  set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-00000000000b","role":"authenticated"}', true);
delete from public.pets;
set local role postgres;
select is(
  (select count(*)::int from public.pets)
    + (select count(*)::int from public.weights)
    + (select count(*)::int from public.vet_visits)
    + (select count(*)::int from public.groomings)
    + (select count(*)::int from public.pet_members),
  0, 'ペットを消すと、記録もすべて消える'
);

select * from finish();

rollback;
