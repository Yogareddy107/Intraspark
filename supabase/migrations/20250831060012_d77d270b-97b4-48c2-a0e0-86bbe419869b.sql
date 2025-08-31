-- Security fixes migration
-- 1) Fix Announcements RLS to be role-based and authenticated-only
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

-- Drop existing insecure/overly permissive policies
DROP POLICY IF EXISTS "Anyone can view announcements" ON public.announcements;
DROP POLICY IF EXISTS "Only admin can create announcements" ON public.announcements;

-- Authenticated users can view announcements
CREATE POLICY "Authenticated users can view announcements"
ON public.announcements
FOR SELECT
USING (auth.uid() IS NOT NULL);

-- Admins can create/update/delete announcements
CREATE POLICY "Admins can create announcements"
ON public.announcements
FOR INSERT
WITH CHECK (public.get_current_user_role() = 'admin');

CREATE POLICY "Admins can update announcements"
ON public.announcements
FOR UPDATE
USING (public.get_current_user_role() = 'admin')
WITH CHECK (public.get_current_user_role() = 'admin');

CREATE POLICY "Admins can delete announcements"
ON public.announcements
FOR DELETE
USING (public.get_current_user_role() = 'admin');

-- 2) Ensure profiles are auto-created on signup (missing trigger)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'on_auth_user_created'
  ) THEN
    CREATE TRIGGER on_auth_user_created
      AFTER INSERT ON auth.users
      FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
  END IF;
END$$;