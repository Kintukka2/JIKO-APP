-- JIKO v1 data model (spec §16). Every per-user table is locked to its owner with row-level security.
-- Server-only writes (quests, seasons, rewards, gem ledger) go through edge functions with the service role.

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
create type appearance_part as enum ('body_colour', 'eyes', 'cheeks', 'markings', 'mouth', 'belly', 'head_feature');
create type item_kind as enum ('jiko_item', 'home', 'title', 'frame', 'cardback', 'emote', 'wrapped_theme');
create type item_slot as enum ('outfit', 'top', 'bottom', 'hat', 'eyewear', 'neck', 'shoes', 'held', 'back', 'hair', 'aura', 'pal');
create type rarity as enum ('common', 'rare', 'epic', 'legendary');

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

-- Catalogue (read by everyone, written by the server) ---------------------------

create table appearance_option (
  id text primary key,
  part appearance_part not null,
  unlock_stage life_stage not null,
  plus_only boolean not null default false,
  gem_price int,
  source text
);

create table item (
  id text primary key,
  kind item_kind not null,
  slot text, -- item_slot for jiko_item, a home slot (§7.1) for home
  rarity rarity not null default 'common',
  plus_only boolean not null default false,
  gem_price int,
  source text,
  available_from timestamptz,
  story text
);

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

create table season (
  id text primary key,
  name text not null,
  start_at timestamptz not null,
  end_at timestamptz not null,
  tier_count int not null default 60,
  bonus_days int not null default 6
);

create table season_tier (
  season_id text references season on delete cascade,
  tier int,
  reward_id text not null references item,
  is_free boolean not null,
  primary key (season_id, tier)
);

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

create table check_in (
  user_id uuid references profile on delete cascade,
  season_id text references season,
  local_date date,
  primary key (user_id, local_date)
);

create table pass_state (
  user_id uuid references profile on delete cascade,
  season_id text references season,
  tier int not null default 0,
  premium boolean not null default false,
  bonus_checkins int not null default 0,
  purchased_levels int not null default 0,
  primary key (user_id, season_id)
);

create table inventory (
  user_id uuid references profile on delete cascade,
  item_id text references item,
  acquired_at timestamptz not null default now(),
  source text not null,
  primary key (user_id, item_id)
);

create table home_layout (
  user_id uuid references profile on delete cascade,
  room text,
  slot text,
  item_id text references item,
  primary key (user_id, room, slot)
);

create table wandering (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profile on delete cascade,
  started_at timestamptz not null default now(),
  returns_at timestamptz not null,
  discovery_text text,
  item_id text references item,
  gems int not null default 0
);

create table wallet (
  user_id uuid primary key references profile on delete cascade,
  gems int not null default 0 check (gems >= 0)
);

create table ledger (
  id bigint generated always as identity primary key,
  user_id uuid not null references profile on delete cascade,
  delta int not null,
  reason text not null,
  ref_id text,
  at timestamptz not null default now()
);

create table wrapped_snapshot (
  user_id uuid references profile on delete cascade,
  season_id text references season,
  payload jsonb not null,
  primary key (user_id, season_id)
);

-- Row-level security -----------------------------------------------------------

alter table profile enable row level security;
alter table jiko enable row level security;
alter table stat_progress enable row level security;
alter table appearance_option enable row level security;
alter table item enable row level security;
alter table quest enable row level security;
alter table season enable row level security;
alter table season_tier enable row level security;
alter table quest_assignment enable row level security;
alter table completion enable row level security;
alter table check_in enable row level security;
alter table pass_state enable row level security;
alter table inventory enable row level security;
alter table home_layout enable row level security;
alter table wandering enable row level security;
alter table wallet enable row level security;
alter table ledger enable row level security;
alter table wrapped_snapshot enable row level security;

-- Catalogue: anyone signed in can read; only the service role writes.
create policy "read catalogue" on appearance_option for select to authenticated using (true);
create policy "read catalogue" on item for select to authenticated using (true);
create policy "read active quests" on quest for select to authenticated using (status = 'active');
create policy "read catalogue" on season for select to authenticated using (true);
create policy "read catalogue" on season_tier for select to authenticated using (true);

-- Things the user edits directly.
create policy "own profile" on profile for all to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "own jiko" on jiko for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own home" on home_layout for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own completions" on completion for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Things the user reads but the server writes (progress, money, rewards, draws).
create policy "read own" on stat_progress for select to authenticated using (user_id = auth.uid());
create policy "read own" on quest_assignment for select to authenticated using (user_id = auth.uid());
create policy "read own" on check_in for select to authenticated using (user_id = auth.uid());
create policy "read own" on pass_state for select to authenticated using (user_id = auth.uid());
create policy "read own" on inventory for select to authenticated using (user_id = auth.uid());
create policy "read own" on wandering for select to authenticated using (user_id = auth.uid());
create policy "read own" on wallet for select to authenticated using (user_id = auth.uid());
create policy "read own" on ledger for select to authenticated using (user_id = auth.uid());
create policy "read own" on wrapped_snapshot for select to authenticated using (user_id = auth.uid());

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
