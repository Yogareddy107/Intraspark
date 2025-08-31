-- 1) Create a security definer function to get current user's role safely
CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- 2) Tighten RLS on profiles
-- Drop overly permissive SELECT policy if it exists
DROP POLICY IF EXISTS "Users can view all profiles" ON public.profiles;

-- Ensure RLS is enabled
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Allow users to view only their own profile
CREATE POLICY IF NOT EXISTS "Users can view their own profile"
ON public.profiles
FOR SELECT
USING (auth.uid() = id);

-- Allow admins to view all profiles using the helper function (prevents recursion)
CREATE POLICY IF NOT EXISTS "Admins can view all profiles"
ON public.profiles
FOR SELECT
USING (public.get_current_user_role() = 'admin');

-- Allow users to view profiles of users they've exchanged messages with
CREATE POLICY IF NOT EXISTS "Users can view profiles they've messaged with"
ON public.profiles
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM public.messages m
    WHERE (
      m.sender_id = public.profiles.id AND m.receiver_id = auth.uid()
    ) OR (
      m.receiver_id = public.profiles.id AND m.sender_id = auth.uid()
    )
  )
);
