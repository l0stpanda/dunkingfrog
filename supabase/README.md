# Supabase setup

Only the NBA standings pool uses Supabase. Until it is set up, that page shows past
seasons and a note instead of this season's leaderboard.

1. Create a project at supabase.com.
2. In its SQL editor, run all of `nba-standings.sql`.
3. Copy this season's picks over. In the **old** project's SQL editor, run:

   ```sql
   select string_agg(format(
     'insert into public.nba_standings_predictions (season_key, participant, picks, updated_at) values (%L, %L, %L, %L) on conflict do nothing;',
     season_key, participant, picks, updated_at), E'\n')
   from public.nba_standings_predictions
   where picks is not null;
   ```

   Then paste the result into the **new** project's SQL editor and run it.
4. In the new project, find the project URL and the **publishable** key. Put them in
   `.env.local` as `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (copy
   `.env.example` to start), and add the same two in Vercel, then redeploy.

Never use the secret or `service_role` key in this app.

## Final standings

After the last regular-season games (mid-April 2027) and before the play-in, run
`npm run freeze-standings` and paste what it prints into the SQL editor. From then on the
page scores against that saved copy instead of live standings.

## A new season

1. In `src/projects/nba-standings/nbaStandingsPicks.ts`, change `SEASON_TIP_OFF_ISO` and
   the participants (also in `nba-standings.sql` if the list changes).
2. In the SQL editor, set the season, a password, and the same deadline:

   ```sql
   insert into public.nba_standings_settings (season_key, passcode_hash, locks_at)
   values ('2027-28', extensions.crypt('PICK A PASSWORD', extensions.gen_salt('bf')), '2027-10-19 12:00 America/Los_Angeles')
   on conflict (season_key) do update
     set passcode_hash = excluded.passcode_hash, locks_at = excluded.locks_at;
   ```
