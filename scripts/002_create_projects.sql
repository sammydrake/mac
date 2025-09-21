-- Create projects/campaigns table
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  description text,
  content text,
  featured_image text,
  gallery jsonb default '[]'::jsonb,
  goal_amount decimal(12,2),
  raised_amount decimal(12,2) default 0,
  currency text default 'USD',
  start_date date,
  end_date date,
  location text,
  status text default 'active' check (status in ('draft', 'active', 'completed', 'cancelled')),
  is_featured boolean default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.projects enable row level security;

-- RLS Policies for projects
create policy "projects_select_all"
  on public.projects for select
  using (status = 'active' or status = 'completed');

create policy "projects_admin_all"
  on public.projects for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role in ('admin', 'super_admin')
    )
  );

-- Create index for better performance
create index if not exists projects_status_idx on public.projects(status);
create index if not exists projects_featured_idx on public.projects(is_featured);
