-- ============================================================================
-- PinkDo — Supabase PostgreSQL Schema & Row Level Security (RLS)
-- ============================================================================
-- Run this script once in Supabase Dashboard -> SQL Editor.
-- Each authenticated user can only read, create, update, and delete their own tasks.
-- ============================================================================

-- 1. Create tasks table with strict data-integrity constraints
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null
    constraint tasks_title_not_empty check (char_length(trim(title)) between 1 and 200),
  description text not null default ''
    constraint tasks_description_length check (char_length(description) <= 2000),
  due_date date,
  priority text not null default 'medium'
    constraint tasks_priority_valid check (priority in ('low', 'medium', 'high')),
  category text not null default 'Personal'
    constraint tasks_category_not_empty check (char_length(trim(category)) between 1 and 50),
  completed boolean not null default false,
  position integer not null default 0
    constraint tasks_position_non_negative check (position >= 0),
  subtasks jsonb not null default '[]'::jsonb
    constraint tasks_subtasks_is_array check (jsonb_typeof(subtasks) = 'array'),
  created_at timestamptz not null default now()
);

-- Safe idempotent migration for existing installations
alter table public.tasks
  add column if not exists subtasks jsonb not null default '[]'::jsonb;

-- 2. Performance indexes for per-user queries, ordering, and due-date sorting
create index if not exists idx_tasks_user_position
  on public.tasks (user_id, position asc, created_at desc);

create index if not exists idx_tasks_user_due_date
  on public.tasks (user_id, due_date asc nulls last);

create index if not exists idx_tasks_user_completed
  on public.tasks (user_id, completed);

-- 3. Enable Row Level Security (RLS)
alter table public.tasks enable row level security;

-- Drop existing policies if re-running script idempotently
drop policy if exists "Users can view their own tasks" on public.tasks;
drop policy if exists "Users can insert their own tasks" on public.tasks;
drop policy if exists "Users can update their own tasks" on public.tasks;
drop policy if exists "Users can delete their own tasks" on public.tasks;

-- 4. RLS Policies: enforce strict per-user isolation
create policy "Users can view their own tasks"
  on public.tasks
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert their own tasks"
  on public.tasks
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their own tasks"
  on public.tasks
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own tasks"
  on public.tasks
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- 5. Atomic drag-and-drop reorder RPC (runs with caller's permissions via SECURITY INVOKER)
create or replace function public.reorder_tasks(task_ids uuid[])
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  idx integer := 0;
  tid uuid;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  foreach tid in array task_ids loop
    update public.tasks
       set position = idx
     where id = tid
       and user_id = auth.uid();
    idx := idx + 1;
  end loop;
end;
$$;

grant execute on function public.reorder_tasks(uuid[]) to authenticated;
