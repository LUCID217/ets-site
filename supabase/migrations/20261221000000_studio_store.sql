-- ============================================================================
-- Studio store (21 Dec 2026, docs/store.md): the cloud saves and the purchase record become studio-wide.
-- Run after 20261211000000_cloud_saves.sql and 20261213000000_payments.sql (both copied unchanged from Monster Fusion
-- Tycoon). Every row now names its game (the id in netlify/store/catalogues.mjs, e.g. 'mft'); a player keeps one
-- cloud save per game.
--
-- Security stays exactly as before:
--   - cloud_saves: row-level security on; anon gets nothing; a signed-in player may select, insert and update only
--     rows whose user_id is their own (any game); no delete; the guard trigger now also refuses moving a save to
--     another game.
--   - purchases, grants, stripe_events: row-level security on, no policy, everything revoked from anon and
--     authenticated: only the service role (inside the Netlify Functions) reads or writes them.
--
-- Written for the manager to run once in the SQL Editor (one transaction). The tables are empty today; the update
-- lines only matter if a test row exists (it is MFT's, the only game so far).
--
-- Security check afterwards (every row must read: rls true | anon_sel false | auth_sel_money false):
--   select c.relname, c.relrowsecurity as rls,
--          has_table_privilege('anon', c.oid, 'select') as anon_sel,
--          has_table_privilege('authenticated', c.oid, 'select') and c.relname <> 'cloud_saves' as auth_sel_money
--   from pg_class c join pg_namespace n on n.oid = c.relnamespace
--   where n.nspname = 'public' and c.relname in ('cloud_saves', 'purchases', 'grants', 'stripe_events');
-- And the cloud save key (must list user_id, game):
--   select a.attname from pg_index i join pg_attribute a on a.attrelid = i.indrelid and a.attnum = any(i.indkey)
--   where i.indrelid = 'public.cloud_saves'::regclass and i.indisprimary;
-- Then Advisors -> Security: no "RLS disabled" or "function search_path" warning on these tables.
-- ============================================================================

begin;

-- --- purchases and grants: which game sold it ---------------------------------------------------------------------
alter table public.purchases add column if not exists game text;
update public.purchases set game = 'mft' where game is null;
alter table public.purchases alter column game set not null;
alter table public.purchases drop constraint if exists purchases_game_id;
alter table public.purchases add constraint purchases_game_id check (game ~ '^[a-z0-9-]{1,32}$');

alter table public.grants add column if not exists game text;
update public.grants g set game = p.game from public.purchases p where g.game is null and p.session_id = g.session_id;
alter table public.grants alter column game set not null;
alter table public.grants drop constraint if exists grants_game_id;
alter table public.grants add constraint grants_game_id check (game ~ '^[a-z0-9-]{1,32}$');

-- The store lists a player's unclaimed grants for one game.
drop index if exists public.grants_user;
create index if not exists grants_user_game on public.grants (user_id, game) where claim_id is null;

-- --- cloud_saves: one save per player per game ----------------------------------------------------------------------
alter table public.cloud_saves add column if not exists game text;
update public.cloud_saves set game = 'mft' where game is null;
alter table public.cloud_saves alter column game set not null;
alter table public.cloud_saves drop constraint if exists cloud_saves_game_id;
-- Signed-in players write these rows directly, so only known games are accepted (review M1). Each new game adds its
-- id here in its own migration (drop and re-add cloud_saves_game_id with the longer list).
alter table public.cloud_saves add constraint cloud_saves_game_id check (game in ('mft'));
alter table public.cloud_saves drop constraint if exists cloud_saves_pkey;
alter table public.cloud_saves add constraint cloud_saves_pkey primary key (user_id, game);

-- The guard: no older version over a newer one, no move to another account, and now no move to another game.
create or replace function public.cloud_saves_guard() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    if new.version < old.version then
      raise exception 'cloud save is from a newer version (v%); refusing to write v% over it', old.version, new.version
        using errcode = 'P0001';
    end if;
    if new.user_id <> old.user_id then
      raise exception 'a cloud save can''t move to another account' using errcode = 'P0001';
    end if;
    if new.game <> old.game then
      raise exception 'a cloud save can''t move to another game' using errcode = 'P0001';
    end if;
  end if;
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

-- --- Privileges and policies, restated (same guarantees as before) ---------------------------------------------------
alter table public.cloud_saves enable row level security;
revoke all on public.cloud_saves from anon, authenticated;
grant select, insert, update on public.cloud_saves to authenticated;
-- The policies of 20261211000000_cloud_saves.sql test auth.uid() = user_id and so already cover every game's row of
-- that player; they are left as they are.

alter table public.purchases enable row level security;
alter table public.grants enable row level security;
alter table public.stripe_events enable row level security;
revoke all on public.purchases, public.grants, public.stripe_events from anon, authenticated;

commit;
