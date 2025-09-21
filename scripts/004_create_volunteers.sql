-- Create volunteers table
create table if not exists public.volunteers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  -- Added missing fields for volunteer applications
  full_name text not null,
  email text not null,
  phone text,
  interests text, -- Store comma-separated interests
  skills text, -- Changed from jsonb to text to match form
  availability text,
  experience text,
  motivation text,
  emergency_contact_name text,
  emergency_contact_phone text,
  background_check_status text default 'pending' check (background_check_status in ('pending', 'approved', 'rejected')),
  status text default 'pending' check (status in ('pending', 'active', 'inactive', 'suspended')), -- Added 'pending' status for new applications
  joined_at timestamp with time zone default timezone('utc'::text, now()) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.volunteers enable row level security;

-- RLS Policies for volunteers
create policy "volunteers_select_own"
  on public.volunteers for select
  using (auth.uid() = user_id);

create policy "volunteers_insert_own"
  on public.volunteers for insert
  with check (auth.uid() = user_id);

-- Added policy to allow anonymous volunteer applications
create policy "volunteers_insert_anonymous"
  on public.volunteers for insert
  with check (user_id is null);

create policy "volunteers_update_own"
  on public.volunteers for update
  using (auth.uid() = user_id);

create policy "volunteers_admin_all"
  on public.volunteers for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role in ('admin', 'super_admin')
    )
  );

-- Create index
create index if not exists volunteers_user_idx on public.volunteers(user_id);
create index if not exists volunteers_status_idx on public.volunteers(status);
-- Added indexes for new fields
create index if not exists volunteers_email_idx on public.volunteers(email);
create index if not exists volunteers_status_pending_idx on public.volunteers(status) where status = 'pending';
