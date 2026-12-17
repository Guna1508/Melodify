-- Melodify admin setup. Run in Supabase Dashboard > SQL Editor. Safe to run more than once.

-- 1. Let signed-in users attempt catalogue writes; the existing RLS policies allow admins only
GRANT INSERT, UPDATE, DELETE ON public.artists, public.albums, public.songs TO authenticated;

-- 2. SECURITY: stop users from making themselves admin
CREATE OR REPLACE FUNCTION public.protect_is_admin()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.is_admin IS DISTINCT FROM OLD.is_admin AND auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only an admin can change roles';
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS protect_profiles_is_admin ON public.profiles;
CREATE TRIGGER protect_profiles_is_admin BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_is_admin();

-- 3. Admins can change other users' roles
DROP POLICY IF EXISTS "Admins update profiles" ON public.profiles;
CREATE POLICY "Admins update profiles" ON public.profiles FOR UPDATE USING (public.is_admin());

-- 4. User list with email and activity counts (admins only)
CREATE OR REPLACE FUNCTION public.admin_list_users(p_search TEXT DEFAULT '', p_limit INT DEFAULT 20, p_offset INT DEFAULT 0)
RETURNS TABLE (user_data JSONB, total_count BIGINT)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_admin() THEN RAISE EXCEPTION 'Admins only'; END IF;
  RETURN QUERY
  SELECT to_jsonb(p) || jsonb_build_object(
           'email', u.email,
           'settings', (SELECT to_jsonb(s) FROM user_settings s WHERE s.user_id = p.id),
           'stats', jsonb_build_object(
             'liked_songs_count', (SELECT count(*) FROM liked_songs x WHERE x.user_id = p.id),
             'playlists_count', (SELECT count(*) FROM playlists x WHERE x.user_id = p.id),
             'saved_albums_count', (SELECT count(*) FROM saved_albums x WHERE x.user_id = p.id),
             'followed_artists_count', (SELECT count(*) FROM followed_artists x WHERE x.user_id = p.id),
             'recently_played_count', (SELECT count(*) FROM recently_played x WHERE x.user_id = p.id))),
         count(*) OVER ()
  FROM profiles p JOIN auth.users u ON u.id = p.id
  WHERE p_search = '' OR p.username ILIKE '%' || p_search || '%'
     OR p.full_name ILIKE '%' || p_search || '%' OR u.email ILIKE '%' || p_search || '%'
  ORDER BY p.created_at DESC
  LIMIT p_limit OFFSET p_offset;
END $$;

-- 5. Delete a user (admins only, never yourself)
CREATE OR REPLACE FUNCTION public.admin_delete_user(p_user_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_admin() THEN RAISE EXCEPTION 'Admins only'; END IF;
  IF p_user_id = auth.uid() THEN RAISE EXCEPTION 'You cannot delete your own account'; END IF;
  DELETE FROM auth.users WHERE id = p_user_id;
END $$;

REVOKE ALL ON FUNCTION public.admin_list_users(TEXT, INT, INT), public.admin_delete_user(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_users(TEXT, INT, INT), public.admin_delete_user(UUID) TO authenticated;

NOTIFY pgrst, 'reload schema';

-- SECURITY: views ignore row level security unless told otherwise, which exposes private playlists
ALTER VIEW public.playlist_details SET (security_invoker = true);
