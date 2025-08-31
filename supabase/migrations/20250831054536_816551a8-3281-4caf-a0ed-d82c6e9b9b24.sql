-- 1) Create a security definer function to get current user's role safely
CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- 2) Drop overly permissive SELECT policy if it exists
DROP POLICY IF EXISTS "Users can view all profiles" ON public.profiles;

-- 3) Create restrictive policies
CREATE POLICY "Users can view their own profile"
ON public.profiles
FOR SELECT
USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles"
ON public.profiles
FOR SELECT
USING (public.get_current_user_role() = 'admin');

CREATE POLICY "Users can view profiles they've messaged with"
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