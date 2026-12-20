-- SiteForge AI — Per-User Projects Table with Strict Row Level Security (RLS)
-- Run this SQL inside your Supabase project: SQL Editor → New Query → Run.

create table if not exists public.projects (
  id text not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  mode text not null check (mode in ('demo', 'live')),
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

alter table public.projects enable row level security;

-- Each user can read ONLY their own projects
drop policy if exists "Users can read own projects" on public.projects;
create policy "Users can read own projects"
  on public.projects
  for select
  using (auth.uid() = user_id);

-- Each user can insert ONLY projects owned by themselves
drop policy if exists "Users can insert own projects" on public.projects;
create policy "Users can insert own projects"
  on public.projects
  for insert
  with check (auth.uid() = user_id);

-- Each user can update ONLY their own projects
drop policy if exists "Users can update own projects" on public.projects;
create policy "Users can update own projects"
  on public.projects
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Each user can delete ONLY their own projects
drop policy if exists "Users can delete own projects" on public.projects;
create policy "Users can delete own projects"
  on public.projects
  for delete
  using (auth.uid() = user_id);
