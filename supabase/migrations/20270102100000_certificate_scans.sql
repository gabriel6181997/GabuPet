-- 証明書の読み取りの回数の上限（1人1日30回）を数えるためだけの表。写真も、読み取った中身も入れない。
-- Edge Function だけが使う。アプリから消せると上限を逃れられるので、アプリには許可せず、ポリシーも作らない

create table public.certificate_scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  scanned_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index on public.certificate_scans (user_id, scanned_at);

alter table public.certificate_scans enable row level security;

create trigger set_updated_at
before update on public.certificate_scans
for each row execute function private.set_updated_at();

-- 新しい表には、管理者の権限（service_role）にも自動では許可が付かない
grant select, insert, delete on public.certificate_scans to service_role;
