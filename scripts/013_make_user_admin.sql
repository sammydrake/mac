-- Updated script to only update existing profiles, not insert new ones
-- Make specific user an admin (only update existing profile)
UPDATE public.profiles 
SET role = 'super_admin', updated_at = now()
WHERE id = 'b69e1fa1-8e47-4ec9-b5db-97a06e2aa745';

-- Verify the update was successful
SELECT id, email, role, updated_at 
FROM public.profiles 
WHERE id = 'b69e1fa1-8e47-4ec9-b5db-97a06e2aa745';
