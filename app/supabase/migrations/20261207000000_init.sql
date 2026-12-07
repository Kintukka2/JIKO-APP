-- JIKO data model, first slice (spec §16): what M1 needs. Later milestones add their own tables in their own migrations.
-- Every per-user table is locked to its owner with row-level security. Quests are written with the service role (scripts/fill-pool.ts).

create type stat as enum ('courage', 'curiosity', 'connection', 'body', 'mind');
create type life_stage as enum ('snowdrop', 'scamp', 'wanderer', 'trailblazer');
create type setting as enum ('any', 'city', 'town', 'countryside');
create type budget as enum ('free', 'some', 'flexible');
create type time_band as enum ('5min', '30min', '2hr', 'half_day');
create type cost_band as enum ('free', 'low', 'medium');
create type quest_mode as enum ('anywhere', 'home', 'out', 'online');
create type quest_source as enum ('seed', 'ai');
create type quest_status as enum ('active', 'retired');
create type assignment_type as enum ('spark', 'weekly', 'trial', 'pack');
create type assignment_status as enum ('open', 'done', 'skipped');

-- People ---------------------------------------------------------------------

create table profile (
  id uuid primary key references auth.users on delete cascade,
  created_at timestamptz not null default now(),
  timezone text not null default 'UTC',
  setting setting,
  budget budget not null default 'free',
  time_pref time_band not null default '30min',
  enabled_categories text[] not null default '{}',
  notification_time time,
  plus_status boolean not null default false -- written by the purchase webhook only
);

create table jiko (
  user_id uuid primary key references profile on delete cascade,
  name text not null check (char_length(name) between 1 and 20),
  brave_days int not null default 0,
  life_stage life_stage not null default 'snowdrop',
  likes text[] not null default '{}',
  equipped jsonb not null default '{}',   -- item_slot -> item id (§6.6)
  appearance jsonb not null default '{}'  -- appearance_part -> option id, gated by life stage
);

create table stat_progress (
  user_id uuid references profile on delete cascade,
  stat stat,
  xp int not null default 0,
  level int not null default 1,
  edge_level int not null default 1 check (edge_level between 1 and 10),
  primary key (user_id, stat)
);

-- Quest pool (read by everyone signed in, written by the service role) ------------

create table quest (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  title text not null,
  flavour text not null,
  action text not null,
  stat stat not null,
  bravery int not null check (bravery between 1 and 10),
  time_band time_band not null,
  cost_band cost_band not null,
  setting_fit setting[] not null,
  mode quest_mode not null,
  categories text[] not null default '{}',
  reflection_prompt text not null,
  source quest_source not null,
  status quest_status not null default 'active',
  rating_avg real,
  rating_count int not null default 0
);
-- The pool draw: active quests by stat and bravery, then filtered by setting and cost.
create index quest_pool on quest (stat, bravery) where status = 'active';

-- Play -----------------------------------------------------------------------

create table quest_assignment (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profile on delete cascade,
  quest_id uuid not null references quest,
  type assignment_type not null,
  week_id text,
  drawn_at timestamptz not null default now(),
  redrawn boolean not null default false,
  status assignment_status not null default 'open'
);
create index quest_assignment_user on quest_assignment (user_id, drawn_at desc);

create table completion (
  assignment_id uuid primary key references quest_assignment on delete cascade,
  user_id uuid not null references profile on delete cascade,
  forecast int check (forecast between 1 and 10),
  actual int check (actual between 1 and 10),
  reflection text,
  photo_url text,
  location_tag text,
  completed_at timestamptz not null default now(),
  feedback smallint check (feedback in (-1, 1))
);

-- Row-level security -----------------------------------------------------------

alter table profile enable row level security;
alter table jiko enable row level security;
alter table stat_progress enable row level security;
alter table quest enable row level security;
alter table quest_assignment enable row level security;
alter table completion enable row level security;

-- Quest pool: anyone signed in can read active quests; only the service role writes.
create policy "read active quests" on quest for select to authenticated using (status = 'active');

-- Things the user edits directly.
create policy "own profile" on profile for all to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "own jiko" on jiko for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own completions" on completion for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Things the user reads but the server writes (progress, draws).
create policy "read own" on stat_progress for select to authenticated using (user_id = auth.uid());
create policy "read own" on quest_assignment for select to authenticated using (user_id = auth.uid());

-- plus_status is set by the purchase webhook only. A column revoke is not enough on Supabase,
-- which grants table-wide privileges to signed-in users, so a trigger guards it.
create function guard_plus_status() returns trigger language plpgsql as $$
begin
  if current_user in ('authenticated', 'anon') then
    if tg_op = 'INSERT' then
      new.plus_status := false;
    elsif new.plus_status is distinct from old.plus_status then
      raise exception 'plus_status is managed by purchases';
    end if;
  end if;
  return new;
end $$;
create trigger guard_plus_status before insert or update on profile for each row execute function guard_plus_status();

-- Seed pool: the five example quests from spec §4.1 and §4.3. The full ~100 are written in M1.
insert into quest (title, flavour, action, stat, bravery, time_band, cost_band, setting_fit, mode, reflection_prompt, source) values
  ('The Long-Lost Text', 'Somewhere out there, someone would love to hear from you.', 'Message a friend you haven''t spoken to in over a year.', 'connection', 3, '5min', 'free', '{any}', 'anywhere', 'What did they say? How did it feel to hit send?', 'seed'),
  ('The Haggle', 'Shops have more wiggle room than they let on.', 'Politely ask for a discount on something you are buying today.', 'courage', 5, '30min', 'free', '{any}', 'out', 'What did they say? Was asking as scary as it felt beforehand?', 'seed'),
  ('Mystery Menu', 'Somewhere near you is a flavour you''ve never met.', 'Eat a dish from a cuisine you have never tried before.', 'curiosity', 2, '2hr', 'low', '{city,town}', 'out', 'What surprised you most about the taste?', 'seed'),
  ('First Class', 'Everyone in the room was new once.', 'Go to a beginner class in a kind of movement you have never done.', 'body', 6, '2hr', 'low', '{city,town}', 'out', 'Which moment felt wobbliest, and how did you get through it?', 'seed'),
  ('Show and Tell', 'Something you made deserves an audience.', 'Share one thing you made where other people can see it.', 'mind', 5, '30min', 'free', '{any}', 'online', 'What did it feel like just after you shared it?', 'seed');
