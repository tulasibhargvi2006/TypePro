-- TypePro Supabase Database Schema & Row Level Security (RLS)
-- Run this entire script inside your Supabase SQL Editor

create extension if not exists pgcrypto;

-- 1. User Profiles Table
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Player',
  avatar text not null default '🎧',
  xp integer not null default 0,
  level integer not null default 1,
  streak integer not null default 0,
  last_played_date date,
  best_wpm integer not null default 0,
  best_accuracy integer not null default 0,
  total_tests integer not null default 0,
  race_wins integer not null default 0,
  unlocked_achievements text[] not null default '{}',
  sound_enabled boolean not null default true,
  show_keyboard_guide boolean not null default true,
  typing_theme text not null default 'lavender',
  dark_mode boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Typing Test History Table
create table if not exists public.test_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  wpm integer not null,
  raw_wpm integer not null,
  accuracy integer not null,
  correct_chars integer not null,
  incorrect_chars integer not null,
  total_chars integer not null,
  duration integer not null,
  time_taken integer not null,
  difficulty text not null,
  mode text not null,
  won_race boolean,
  bot_wpm integer,
  xp_earned integer not null default 0,
  is_new_best boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_test_results_user_created
  on public.test_results (user_id, created_at desc);

create index if not exists idx_test_results_wpm_created
  on public.test_results (created_at desc, wpm desc);

-- 3. Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.test_results enable row level security;

-- Profiles policies
drop policy if exists "Public can view leaderboard profile stats" on public.profiles;
create policy "Public can view leaderboard profile stats"
  on public.profiles for select
  using (true);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Test results policies
drop policy if exists "Users can view own test results" on public.test_results;
create policy "Users can view own test results"
  on public.test_results for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own test results" on public.test_results;
create policy "Users can insert own test results"
  on public.test_results for insert
  with check (auth.uid() = user_id);

-- 4. Automatically create a profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, avatar)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), split_part(new.email, '@', 1), 'Player'),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'avatar'), ''), '🎧')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 5. Public Leaderboard RPC (Daily / Weekly / All-Time)
create or replace function public.get_leaderboard(period_type text default 'daily')
returns table (
  user_id uuid,
  display_name text,
  avatar text,
  wpm integer,
  accuracy integer,
  level integer,
  streak integer
)
language sql
security definer
set search_path = public
as $$
  with scoped as (
    select
      tr.user_id,
      max(tr.wpm)::integer as best_period_wpm
    from public.test_results tr
    where
      case
        when period_type = 'daily' then tr.created_at >= now() - interval '24 hours'
        when period_type = 'weekly' then tr.created_at >= now() - interval '7 days'
        else true
      end
    group by tr.user_id
  ),
  ranked as (
    select distinct on (tr.user_id)
      tr.user_id,
      tr.wpm,
      tr.accuracy
    from public.test_results tr
    join scoped s on s.user_id = tr.user_id and tr.wpm = s.best_period_wpm
    where
      case
        when period_type = 'daily' then tr.created_at >= now() - interval '24 hours'
        when period_type = 'weekly' then tr.created_at >= now() - interval '7 days'
        else true
      end
    order by tr.user_id, tr.wpm desc, tr.accuracy desc, tr.created_at desc
  )
  select
    p.id as user_id,
    p.display_name,
    p.avatar,
    r.wpm,
    r.accuracy,
    p.level,
    p.streak
  from ranked r
  join public.profiles p on p.id = r.user_id
  order by r.wpm desc, r.accuracy desc
  limit 10;
$$;

grant execute on function public.get_leaderboard(text) to anon, authenticated;
