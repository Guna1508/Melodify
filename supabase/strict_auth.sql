-- Email-verified sign-in, enforced by the database.
-- Run after setup.sql and admin.sql. Safe to run again.
--
-- A token obtained with only a password can no longer read or change anything
-- as a signed-in user. Tokens from the emailed link work as before.

CREATE OR REPLACE FUNCTION public.email_verified_session()
RETURNS boolean LANGUAGE sql STABLE SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1
    FROM jsonb_array_elements(COALESCE(auth.jwt() -> 'amr', '[]'::jsonb)) AS entry
    WHERE entry ->> 'method' NOT IN ('password', 'token_refresh', 'anonymous')
  )
$$;

GRANT EXECUTE ON FUNCTION public.email_verified_session() TO authenticated;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'profiles', 'artists', 'albums', 'songs', 'playlists', 'playlist_songs', 'liked_songs',
    'saved_albums', 'followed_artists', 'recently_played', 'listening_history', 'user_settings'
  ] LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Email verified session" ON public.%I', t);
    -- RESTRICTIVE: applies on top of every other policy
    EXECUTE format(
      'CREATE POLICY "Email verified session" ON public.%I AS RESTRICTIVE FOR ALL TO authenticated '
      'USING (public.email_verified_session()) WITH CHECK (public.email_verified_session())', t);
  END LOOP;
END $$;

-- Admin functions bypass row level security, so they need the same rule
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.email_verified_session()
    AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin)
$$;

-- Views must obey the policies of the person asking
ALTER VIEW public.playlist_details SET (security_invoker = true);
