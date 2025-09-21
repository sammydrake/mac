-- Create gallery table for standalone gallery images
create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  image_url text not null,
  alt_text text,
  category text default 'general',
  is_featured boolean default false,
  display_order integer default 0,
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.gallery enable row level security;

-- RLS Policies for gallery
create policy "gallery_select_all"
  on public.gallery for select
  using (true);

create policy "gallery_admin_all"
  on public.gallery for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role in ('admin', 'super_admin')
    )
  );

-- Create indexes for better performance
create index if not exists gallery_category_idx on public.gallery(category);
create index if not exists gallery_featured_idx on public.gallery(is_featured);
create index if not exists gallery_order_idx on public.gallery(display_order);
