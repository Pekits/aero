-- Aero — backend schema (Supabase / Postgres).
--
-- Principle: the server only stores what it needs to authenticate users and to organise and
-- sync their ENCRYPTED records. Journal entries, reflections, reasons, partner details and every
-- other personal content are encrypted on the phone (XChaCha20-Poly1305) before upload; the
-- server never receives a key able to decrypt them.
--
-- Stored per user:
--   auth.users (managed by Supabase Auth): email, timestamps.
--   public.vaults:  the user's data key WRAPPED with their recovery code (unreadable without it).
--   public.records: one row per synced item: opaque ciphertext + sync metadata.

-- ---------------------------------------------------------------------------------------------
-- Vault: the wrapped data key (one per user)
-- ---------------------------------------------------------------------------------------------
create table public.vaults (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  wrapped_key jsonb not null,
  key_version integer not null default 1 check (key_version > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------------------------
-- Records: encrypted items to sync
-- ---------------------------------------------------------------------------------------------
create table public.records (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  collection text not null check (collection in ('settings', 'journal_entries', 'streaks', 'reasons', 'lesson_progress')),
  record_id text not null check (char_length(record_id) between 1 and 100),
  -- "v1.<nonce>.<ciphertext>" produced by the app; null only for deleted items (tombstones).
  ciphertext text check (ciphertext is null or (ciphertext like 'v1.%' and char_length(ciphertext) <= 65536)),
  deleted boolean not null default false,
  -- Server-managed: incremented on every change, used to detect conflicts between devices.
  version bigint not null default 1,
  -- When the change was made on the device (ms since epoch), for last-writer-wins decisions.
  client_updated_at bigint not null,
  -- Server-managed: when the server accepted the change, used for incremental sync.
  server_updated_at timestamptz not null default now(),
  primary key (user_id, collection, record_id),
  constraint records_tombstone check ((deleted and ciphertext is null) or (not deleted and ciphertext is not null))
);

create index records_incremental_sync on public.records (user_id, server_updated_at);

-- Server-managed columns can't be forged by clients.
create function public.records_before_write() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.version := 1;
  else
    if new.user_id <> old.user_id or new.collection <> old.collection or new.record_id <> old.record_id then
      raise exception 'records: identity columns are immutable';
    end if;
    new.version := old.version + 1;
  end if;
  new.server_updated_at := clock_timestamp();
  return new;
end;
$$;

create trigger records_before_write
  before insert or update on public.records
  for each row execute function public.records_before_write();

create function public.vaults_before_update() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.user_id := old.user_id;
  new.created_at := old.created_at;
  new.updated_at := now();
  return new;
end;
$$;

create trigger vaults_before_update
  before update on public.vaults
  for each row execute function public.vaults_before_update();

-- ---------------------------------------------------------------------------------------------
-- Row Level Security: every user can only see and change their own rows.
-- ---------------------------------------------------------------------------------------------
alter table public.vaults enable row level security;
alter table public.records enable row level security;

create policy "vaults: own rows" on public.vaults
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "records: own rows" on public.records
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Anonymous (not signed in) clients get nothing.
revoke all on public.vaults, public.records from anon, public;
grant select, insert, update, delete on public.vaults, public.records to authenticated;

-- ---------------------------------------------------------------------------------------------
-- Permanent account deletion, requested by the user from the app.
-- Deleting the auth user cascades to vaults and records.
-- ---------------------------------------------------------------------------------------------
create function public.delete_my_account() returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not authenticated';
  end if;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
