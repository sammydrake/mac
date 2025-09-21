-- Create newsletter subscriptions table
create table if not exists public.newsletter_subscriptions (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  name text,
  status text default 'active' check (status in ('active', 'unsubscribed')),
  preferences jsonb default '{}'::jsonb,
  subscribed_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unsubscribed_at timestamp with time zone
);

-- Enable RLS
alter table public.newsletter_subscriptions enable row level security;

-- RLS Policies for newsletter subscriptions
create policy "newsletter_admin_all"
  on public.newsletter_subscriptions for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role in ('admin', 'super_admin')
    )
  );

-- Allow public to subscribe
create policy "newsletter_insert_public"
  on public.newsletter_subscriptions for insert
  with check (true);

-- Create index
create index if not exists newsletter_email_idx on public.newsletter_subscriptions(email);
create index if not exists newsletter_status_idx on public.newsletter_subscriptions(status);
