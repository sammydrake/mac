-- Create events table
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  description text,
  content text,
  featured_image text,
  location text,
  address text,
  start_date timestamp with time zone not null,
  end_date timestamp with time zone,
  max_attendees integer,
  current_attendees integer default 0,
  registration_fee decimal(10,2) default 0,
  currency text default 'USD',
  status text default 'upcoming' check (status in ('draft', 'upcoming', 'ongoing', 'completed', 'cancelled')),
  is_featured boolean default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.events enable row level security;

-- RLS Policies for events
create policy "events_select_all"
  on public.events for select
  using (status in ('upcoming', 'ongoing', 'completed'));

create policy "events_admin_all"
  on public.events for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role in ('admin', 'super_admin')
    )
  );

-- Create indexes
create index if not exists events_status_idx on public.events(status);
create index if not exists events_date_idx on public.events(start_date);
create index if not exists events_featured_idx on public.events(is_featured);
