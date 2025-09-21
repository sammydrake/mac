-- Create blog posts table for content management
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  excerpt text,
  content text,
  featured_image text,
  tags jsonb default '[]'::jsonb,
  status text default 'draft' check (status in ('draft', 'published', 'archived')),
  is_featured boolean default false,
  published_at timestamp with time zone,
  author_id uuid references public.profiles(id) on delete set null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.blog_posts enable row level security;

-- RLS Policies for blog posts
create policy "blog_posts_select_published"
  on public.blog_posts for select
  using (status = 'published');

create policy "blog_posts_author_all"
  on public.blog_posts for all
  using (auth.uid() = author_id);

create policy "blog_posts_admin_all"
  on public.blog_posts for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role in ('admin', 'super_admin')
    )
  );

-- Create indexes
create index if not exists blog_posts_status_idx on public.blog_posts(status);
create index if not exists blog_posts_published_idx on public.blog_posts(published_at);
create index if not exists blog_posts_featured_idx on public.blog_posts(is_featured);
