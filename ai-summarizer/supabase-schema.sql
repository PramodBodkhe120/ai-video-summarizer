-- Run this once in Supabase SQL Editor.
create table if not exists public.summaries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  source_type text not null check (source_type in ('text', 'pdf', 'youtube')),
  source_url text,
  source_preview text,
  summary text not null,
  key_points jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.summaries enable row level security;

create policy "Users can view their own summaries"
  on public.summaries for select
  using (auth.uid() = user_id);

create policy "Users can insert their own summaries"
  on public.summaries for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own summaries"
  on public.summaries for delete
  using (auth.uid() = user_id);

create index if not exists summaries_user_created_idx
  on public.summaries (user_id, created_at desc);
