-- Create donations table
create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  donor_id uuid references public.profiles(id) on delete set null,
  project_id uuid references public.projects(id) on delete set null,
  amount decimal(12,2) not null,
  currency text default 'USD',
  donor_name text,
  donor_email text,
  donor_phone text,
  is_anonymous boolean default false,
  payment_method text check (payment_method in ('stripe', 'paypal', 'paystack', 'bank_transfer')),
  payment_id text,
  payment_status text default 'pending' check (payment_status in ('pending', 'completed', 'failed', 'refunded')),
  message text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.donations enable row level security;

-- RLS Policies for donations
create policy "donations_select_own"
  on public.donations for select
  using (auth.uid() = donor_id);

create policy "donations_insert_own"
  on public.donations for insert
  with check (auth.uid() = donor_id or donor_id is null);

create policy "donations_admin_all"
  on public.donations for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role in ('admin', 'super_admin')
    )
  );

-- Create indexes
create index if not exists donations_donor_idx on public.donations(donor_id);
create index if not exists donations_project_idx on public.donations(project_id);
create index if not exists donations_status_idx on public.donations(payment_status);
