-- Run this in your Supabase SQL editor

create table if not exists qualified_leads (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  email text not null,
  company text,
  role text,
  message text not null,
  budget text,
  timeline text,
  source text,
  score integer not null,
  priority text not null check (priority in ('HIGH', 'MEDIUM', 'LOW')),
  scoring jsonb not null,
  enrichment jsonb not null,
  processed_at timestamptz not null,
  created_at timestamptz default now()
);

-- Index for priority filtering
create index if not exists idx_leads_priority on qualified_leads(priority);
create index if not exists idx_leads_processed_at on qualified_leads(processed_at desc);

-- Enable RLS
alter table qualified_leads enable row level security;

create policy "Service role full access"
  on qualified_leads for all
  using (true) with check (true);
