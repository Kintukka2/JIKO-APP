-- The save snapshot (decision #52): the whole on-device game state as one row per player, newest copy wins.
-- Profile and jiko rows are kept in step from it, so the quest pipeline can read setting, budget and life stage.

create table save (
  user_id uuid primary key references auth.users on delete cascade,
  state jsonb not null,
  updated_at timestamptz not null
);

alter table save enable row level security;
create policy "own save" on save for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Stores the device save if it is newer than the one held, and mirrors the profile and jiko columns.
-- Returns false when the server already has a newer copy. Runs as the caller, so row-level security still applies.
create function push_save(p_state jsonb, p_updated_at timestamptz, p_mirror jsonb) returns boolean
language plpgsql security invoker set search_path = public as $$
declare
  uid uuid := auth.uid();
  stored boolean;
begin
  if uid is null then
    raise exception 'not signed in';
  end if;

  insert into save (user_id, state, updated_at) values (uid, p_state, p_updated_at)
  on conflict (user_id) do update set state = excluded.state, updated_at = excluded.updated_at
    where save.updated_at < excluded.updated_at
  returning true into stored;
  if stored is null then
    return false;
  end if;

  insert into profile (id, timezone, setting, budget)
  values (uid, coalesce(p_mirror->>'timezone', 'UTC'), (p_mirror->>'setting')::setting, coalesce(p_mirror->>'budget', 'free')::budget)
  on conflict (id) do update set timezone = excluded.timezone, setting = excluded.setting, budget = excluded.budget;

  insert into jiko (user_id, name, brave_days, life_stage)
  values (uid, coalesce(nullif(p_mirror->>'name', ''), 'Jiko'), coalesce((p_mirror->>'brave_days')::int, 0),
          coalesce(p_mirror->>'life_stage', 'snowdrop')::life_stage)
  on conflict (user_id) do update set name = excluded.name, brave_days = excluded.brave_days, life_stage = excluded.life_stage;

  return true;
end $$;

revoke execute on function push_save(jsonb, timestamptz, jsonb) from public, anon;
grant execute on function push_save(jsonb, timestamptz, jsonb) to authenticated;
