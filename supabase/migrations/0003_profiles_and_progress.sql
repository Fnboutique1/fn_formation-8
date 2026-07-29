-- Run this in Supabase Dashboard -> SQL Editor (or via `supabase db push`).
--
-- Adds:
--   1. public.profiles   -- full name, WhatsApp number, date of birth,
--                            collected at signup (email/password or Google).
--   2. public.lesson_progress -- which lessons each student has marked
--                                 as completed, used to compute the
--                                 progress bars shown on the dashboard
--                                 and on the course learning page.

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  whatsapp text,
  date_of_birth date,
  email text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = user_id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = user_id);

create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id text not null,
  lesson_id text not null,
  completed_at timestamptz not null default now(),
  unique (user_id, course_id, lesson_id)
);

alter table public.lesson_progress enable row level security;

create policy "Users can view their own progress"
  on public.lesson_progress for select
  using (auth.uid() = user_id);

create policy "Users can mark their own lessons complete"
  on public.lesson_progress for insert
  with check (auth.uid() = user_id);

create policy "Users can unmark their own lessons"
  on public.lesson_progress for delete
  using (auth.uid() = user_id);
