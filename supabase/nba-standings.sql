-- NBA standings pool. Run this whole file in the Supabase SQL editor.
-- Running it again is safe: it keeps existing picks.
--
-- Anyone can read the picks. Nobody can write to the tables directly: saving
-- goes through nba_standings_save_picks, which checks the passcode and deadline.

create extension if not exists pgcrypto with schema extensions;

-- One row per person per season.
create table if not exists public.nba_standings_predictions (
  season_key text not null,
  participant text not null check (
    participant in ('Owen', 'Jacob', 'Ben', 'Eli', 'Oliver', 'Ronan', 'Alejandro', 'Dennis')
  ),
  picks jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (season_key, participant)
);

-- A season's final standings, so later ESPN changes can't alter the results.
create table if not exists public.nba_standings_snapshots (
  season_key text primary key,
  snapshot jsonb not null,
  frozen_at timestamptz not null default now()
);

-- Passcode (stored as a hash) and deadline per season. Never readable by visitors.
create table if not exists public.nba_standings_settings (
  season_key text primary key,
  passcode_hash text not null,
  locks_at timestamptz not null
);

alter table public.nba_standings_predictions enable row level security;
alter table public.nba_standings_snapshots enable row level security;
alter table public.nba_standings_settings enable row level security;

revoke all on public.nba_standings_predictions from anon, authenticated;
revoke all on public.nba_standings_snapshots from anon, authenticated;
revoke all on public.nba_standings_settings from anon, authenticated;
grant select on public.nba_standings_predictions to anon, authenticated;
grant select on public.nba_standings_snapshots to anon, authenticated;

drop policy if exists "picks are public" on public.nba_standings_predictions;
create policy "picks are public" on public.nba_standings_predictions
  for select to anon, authenticated using (true);

drop policy if exists "final standings are public" on public.nba_standings_snapshots;
create policy "final standings are public" on public.nba_standings_snapshots
  for select to anon, authenticated using (true);

create or replace function public.nba_standings_check_passcode(p_season text, p_passcode text)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.nba_standings_settings s
    where s.season_key = p_season
      and s.passcode_hash = extensions.crypt(trim(p_passcode), s.passcode_hash)
  );
$$;

create or replace function public.nba_standings_save_picks(
  p_season text, p_participant text, p_picks jsonb, p_passcode text
)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  conf text;
begin
  if not public.nba_standings_check_passcode(p_season, p_passcode) then
    raise exception 'That password does not match.';
  end if;

  if not exists (
    select 1 from public.nba_standings_settings s
    where s.season_key = p_season and now() < s.locks_at
  ) then
    raise exception 'The season has tipped off, so picks are locked.';
  end if;

  foreach conf in array array['West', 'East'] loop
    if jsonb_typeof(p_picks -> conf) is distinct from 'array'
      or (select count(*) <> 15 or count(distinct t) <> 15
          from jsonb_array_elements_text(p_picks -> conf) t) then
      raise exception 'Each conference list needs its 15 teams, once each.';
    end if;
  end loop;

  if length(p_picks::text) > 4000 then
    raise exception 'Those picks are too long.';
  end if;

  insert into public.nba_standings_predictions as p (season_key, participant, picks)
  values (p_season, p_participant, p_picks)
  on conflict (season_key, participant)
  do update set picks = excluded.picks, updated_at = now();
end;
$$;

revoke all on function public.nba_standings_check_passcode(text, text) from public;
revoke all on function public.nba_standings_save_picks(text, text, jsonb, text) from public;
grant execute on function public.nba_standings_check_passcode(text, text) to anon, authenticated;
grant execute on function public.nba_standings_save_picks(text, text, jsonb, text) to anon, authenticated;
