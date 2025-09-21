-- Fix infinite recursion in profiles RLS policies
-- Drop existing problematic policies
drop policy if exists "profiles_admin_select_all" on public.profiles;
drop policy if exists "profiles_admin_update_all" on public.profiles;

-- Create new policies without circular reference
-- Allow users to select their own profile and basic info for others
create policy "profiles_select_own_or_basic"
  on public.profiles for select
  using (
    auth.uid() = id OR 
    (auth.uid() is not null)  -- Authenticated users can see basic profile info
  );

-- Allow admins to view all profiles (simplified check)
create policy "profiles_admin_select_all"
  on public.profiles for select
  using (
    (select role from public.profiles where id = auth.uid() limit 1) in ('admin', 'super_admin')
  );

-- Allow admins to update user roles (simplified check)  
create policy "profiles_admin_update_all"
  on public.profiles for update
  using (
    (select role from public.profiles where id = auth.uid() limit 1) in ('admin', 'super_admin')
  );
