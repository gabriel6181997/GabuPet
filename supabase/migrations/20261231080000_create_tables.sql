-- 第1弾の19の表。設計は Notion の「GabuPetのデータベース設計」にある。
-- 表を作ったらすぐ RLS を有効にする。ポリシーと許可（GRANT）は次のマイグレーションで付けるので、それまでは誰も読み書きできない。

-- アプリから直接呼べない場所。RLS の判定やトリガーで使う関数を置く
create schema private;

-- 空白だけの文字を断る。btrim は全角の空白を取り除かないので、正規表現で確かめる
create function private.is_filled(value text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select value ~ '[^[:space:]　]';
$$;

create function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.created_at := old.created_at;
  new.updated_at := now();
  return new;
end;
$$;

-- 記録した人を、あとから別の人に変えられないようにする。
-- 退会したときは外部キーが空にするので、空への変更は通す
create function private.keep_created_by()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.created_by is not null then
    new.created_by := old.created_by;
  end if;

  return new;
end;
$$;

-- ■ 飼い主

create table public.profiles (
  id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  display_name text not null check (private.is_filled(display_name)),
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.notification_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique default auth.uid() references auth.users (id) on delete cascade,
  vaccine_enabled boolean not null default true,
  preventive_enabled boolean not null default true,
  treatment_enabled boolean not null default true,
  grooming_enabled boolean not null default true,
  vet_visit_enabled boolean not null default true,
  reminder_time time not null default '09:00',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  document text not null check (document in ('terms', 'privacy')),
  version text not null check (private.is_filled(version)),
  agreed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index on public.consents (user_id);

-- お問い合わせの回数の上限を数えるためだけの表。中身は入れない
create table public.contact_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  sent_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index on public.contact_requests (user_id, sent_at);

-- ■ ペットとメンバー

create table public.pets (
  id uuid primary key default gen_random_uuid(),
  species text not null check (species in ('dog', 'cat')),
  name text not null check (private.is_filled(name)),
  sex text not null check (sex in ('male', 'female')),
  -- 犬種・猫種のコード。選択肢を足すたびにマイグレーションが要らないように、どのコードが正しいかはアプリで確かめる
  breed text not null check (private.is_filled(breed)),
  breed_other text,
  birth_date date not null,
  coat_color text,
  microchip_number text check (microchip_number ~ '^[0-9]{15}$'),
  photo_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- 「その他」のときだけ、名前を書く
  constraint pets_breed_other_check check (
    case when breed = 'other' then coalesce(private.is_filled(breed_other), false) else breed_other is null end
  )
);

create table public.pet_members (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  -- editor と viewer を使うのは第2弾から
  role text not null check (role in ('owner', 'editor', 'viewer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (pet_id, user_id)
);

create index on public.pet_members (user_id);

-- ■ ワクチン・お薬
-- 「記録の中の記録」は、上の記録と pet_id を組にして参照する。
-- 自分のペットの記録を、他人のペットの記録にぶら下げられないようにするため

create table public.vaccinations (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets (id) on delete cascade,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  -- 犬と猫の種類を合わせた値。どちらの値かはアプリで確かめる
  vaccine_type text not null check (
    vaccine_type in ('rabies', 'combo_3', 'combo_4', 'combo_5', 'combo_6', 'combo_7', 'combo_8', 'combo_10')
  ),
  brand_name text,
  administered_on date not null,
  clinic_name text,
  next_due_on date,
  remind_enabled boolean not null default true,
  certificate_path text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index on public.vaccinations (pet_id);

create table public.preventives (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets (id) on delete cascade,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  category text not null check (category in ('heartworm', 'flea_tick', 'deworming', 'other')),
  name text not null check (private.is_filled(name)),
  interval_months integer not null check (interval_months in (1, 3, 12)),
  season_start_month integer check (season_start_month between 1 and 12),
  season_end_month integer check (season_end_month between 1 and 12),
  remind_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, pet_id),
  constraint preventives_season_check check ((season_start_month is null) = (season_end_month is null))
);

create index on public.preventives (pet_id);

create table public.preventive_doses (
  id uuid primary key default gen_random_uuid(),
  preventive_id uuid not null,
  pet_id uuid not null references public.pets (id) on delete cascade,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  given_on date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (preventive_id, pet_id) references public.preventives (id, pet_id) on delete cascade,
  unique (preventive_id, given_on)
);

create index on public.preventive_doses (pet_id);

create table public.treatments (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets (id) on delete cascade,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  name text not null check (private.is_filled(name)),
  dose text not null check (private.is_filled(dose)),
  start_on date not null,
  end_on date,
  remind_enabled boolean not null default true,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, pet_id)
);

create index on public.treatments (pet_id);

create table public.treatment_schedules (
  id uuid primary key default gen_random_uuid(),
  treatment_id uuid not null,
  pet_id uuid not null references public.pets (id) on delete cascade,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  slot text not null check (slot in ('morning', 'noon', 'evening', 'bedtime')),
  time_of_day time not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (treatment_id, pet_id) references public.treatments (id, pet_id) on delete cascade,
  unique (treatment_id, slot)
);

create index on public.treatment_schedules (pet_id);

-- タイミングの表とはつながない。タイミングを減らしても、過去のあげた記録を残すため
create table public.treatment_doses (
  id uuid primary key default gen_random_uuid(),
  treatment_id uuid not null,
  pet_id uuid not null references public.pets (id) on delete cascade,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  slot text not null check (slot in ('morning', 'noon', 'evening', 'bedtime')),
  scheduled_on date not null,
  given_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (treatment_id, pet_id) references public.treatments (id, pet_id) on delete cascade,
  unique (treatment_id, scheduled_on, slot)
);

create index on public.treatment_doses (pet_id);

-- ■ カルテ

create table public.vet_notes (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets (id) on delete cascade,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  main_concern text not null check (private.is_filled(main_concern)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, pet_id)
);

create index on public.vet_notes (pet_id);

create table public.vet_note_questions (
  id uuid primary key default gen_random_uuid(),
  vet_note_id uuid not null,
  pet_id uuid not null references public.pets (id) on delete cascade,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  body text not null check (private.is_filled(body)),
  position integer not null check (position >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (vet_note_id, pet_id) references public.vet_notes (id, pet_id) on delete cascade
);

create index on public.vet_note_questions (vet_note_id, pet_id);
create index on public.vet_note_questions (pet_id);

create table public.condition_logs (
  id uuid primary key default gen_random_uuid(),
  vet_note_id uuid not null,
  pet_id uuid not null references public.pets (id) on delete cascade,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  logged_on date not null,
  period text not null check (period in ('am', 'pm')),
  energy text not null check (energy in ('good', 'fair', 'poor')),
  appetite text not null check (appetite in ('good', 'fair', 'poor')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (vet_note_id, pet_id) references public.vet_notes (id, pet_id) on delete cascade
);

create index on public.condition_logs (vet_note_id, pet_id);
create index on public.condition_logs (pet_id);

create table public.vet_visits (
  id uuid primary key default gen_random_uuid(),
  vet_note_id uuid not null,
  pet_id uuid not null references public.pets (id) on delete cascade,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  visited_on date not null,
  clinic_name text,
  weight_kg numeric(5, 2) check (weight_kg > 0),
  temperature_c numeric(3, 1) check (temperature_c > 0),
  vet_said text,
  next_visit_on date,
  remind_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (vet_note_id, pet_id) references public.vet_notes (id, pet_id) on delete cascade,
  unique (id, pet_id)
);

create index on public.vet_visits (vet_note_id, pet_id);
create index on public.vet_visits (pet_id);

create table public.vet_visit_tests (
  id uuid primary key default gen_random_uuid(),
  vet_visit_id uuid not null,
  pet_id uuid not null references public.pets (id) on delete cascade,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  name text not null check (private.is_filled(name)),
  result text,
  position integer not null check (position >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (vet_visit_id, pet_id) references public.vet_visits (id, pet_id) on delete cascade
);

create index on public.vet_visit_tests (vet_visit_id, pet_id);
create index on public.vet_visit_tests (pet_id);

-- ■ 体重・お手入れ

create table public.weights (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets (id) on delete cascade,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  weight_kg numeric(5, 2) not null check (weight_kg > 0),
  measured_on date not null,
  notes text,
  vet_visit_id uuid unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- 通院メモを消しても体重は残す。pet_id まで空にしないように、空にする項目を指定する
  foreign key (vet_visit_id, pet_id) references public.vet_visits (id, pet_id) on delete set null (vet_visit_id)
);

create index on public.weights (pet_id);

create table public.groomings (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets (id) on delete cascade,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  kind text not null check (kind in ('nail', 'ear', 'teeth')),
  done_on date not null,
  next_due_on date,
  remind_enabled boolean not null default true,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (pet_id, kind, done_on)
);

-- ■ トリガー

-- ペットを登録した人を持ち主にする。pet_members にはアプリから書き込めないので、security definer で動かす
create function private.add_pet_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.pet_members (pet_id, user_id, role) values (new.id, auth.uid(), 'owner');

  return null;
end;
$$;

create trigger add_pet_owner
after insert on public.pets
for each row execute function private.add_pet_owner();

-- 通院メモの体重や通院日を直したら、そこから作った体重の記録も同じ値にする
create function private.sync_visit_weight()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.weight_kg is null then
    delete from public.weights where vet_visit_id = new.id;
  else
    update public.weights
    set weight_kg = new.weight_kg, measured_on = new.visited_on
    where vet_visit_id = new.id;
  end if;

  return null;
end;
$$;

create trigger sync_visit_weight
after update of weight_kg, visited_on on public.vet_visits
for each row execute function private.sync_visit_weight();

-- どの表にも同じものを付けるので、くり返しで作る
do $$
declare
  target record;
begin
  for target in
    select
      tables.table_name as name,
      exists (
        select from information_schema.columns
        where columns.table_schema = 'public' and columns.table_name = tables.table_name and column_name = 'created_by'
      ) as is_record
    from information_schema.tables
    where tables.table_schema = 'public' and tables.table_type = 'BASE TABLE'
  loop
    execute format('alter table public.%I enable row level security', target.name);
    execute format(
      'create trigger set_updated_at before update on public.%I for each row execute function private.set_updated_at()',
      target.name
    );

    if target.is_record then
      execute format(
        'create trigger keep_created_by before update on public.%I for each row execute function private.keep_created_by()',
        target.name
      );
    end if;
  end loop;
end;
$$;
