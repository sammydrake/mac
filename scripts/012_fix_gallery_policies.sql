-- Fix gallery policies to avoid recursion
-- Drop existing problematic policy
drop policy if exists "gallery_admin_all" on public.gallery;

-- Create new policy without circular reference
create policy "gallery_admin_all"
  on public.gallery for all
  using (
    (select role from public.profiles where id = auth.uid() limit 1) in ('admin', 'super_admin')
  );
