-- Admin setup + test data. Paste the whole file into Supabase > SQL Editor and Run. Safe to re-run.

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

-- ---------- Test data (files are already in Cloudinary) ----------
INSERT INTO artists (id, name, biography, image_url, banner_url) VALUES
  ('a0000000-0000-4000-8000-000000000001', 'Luna Waves', 'Dreamy synth-pop from the coast.', 'https://res.cloudinary.com/anjf7goa/image/upload/v1797414570/melodify/artwork/test-artist-1.jpg', 'https://res.cloudinary.com/anjf7goa/image/upload/v1797414570/melodify/artwork/test-artist-1.jpg'),
  ('a0000000-0000-4000-8000-000000000002', 'The Midnight Raga', 'Indian classical fused with lo-fi beats.', 'https://res.cloudinary.com/anjf7goa/image/upload/v1797414574/melodify/artwork/test-artist-2.jpg', 'https://res.cloudinary.com/anjf7goa/image/upload/v1797414574/melodify/artwork/test-artist-2.jpg'),
  ('a0000000-0000-4000-8000-000000000003', 'Neon Harbor', 'Retro synthwave duo.', 'https://res.cloudinary.com/anjf7goa/image/upload/v1797414579/melodify/artwork/test-artist-3.jpg', 'https://res.cloudinary.com/anjf7goa/image/upload/v1797414579/melodify/artwork/test-artist-3.jpg'),
  ('a0000000-0000-4000-8000-000000000004', 'Ember Strings', 'Acoustic folk quartet.', 'https://res.cloudinary.com/anjf7goa/image/upload/v1797414583/melodify/artwork/test-artist-4.jpg', 'https://res.cloudinary.com/anjf7goa/image/upload/v1797414583/melodify/artwork/test-artist-4.jpg')
ON CONFLICT (id) DO UPDATE SET image_url = EXCLUDED.image_url, banner_url = EXCLUDED.banner_url;

INSERT INTO albums (id, title, artist_id, release_date, artwork_url, description) VALUES
  ('b0000000-0000-4000-8000-000000000001', 'Tidal Dreams', 'a0000000-0000-4000-8000-000000000001', '2026-03-14', 'https://res.cloudinary.com/anjf7goa/image/upload/v1797414571/melodify/artwork/test-album-1.jpg', 'Synth-pop demo album'),
  ('b0000000-0000-4000-8000-000000000002', 'Monsoon Sessions', 'a0000000-0000-4000-8000-000000000002', '2026-07-02', 'https://res.cloudinary.com/anjf7goa/image/upload/v1797414575/melodify/artwork/test-album-2.jpg', 'Lo-fi demo album'),
  ('b0000000-0000-4000-8000-000000000003', 'City After Dark', 'a0000000-0000-4000-8000-000000000003', '2025-11-21', 'https://res.cloudinary.com/anjf7goa/image/upload/v1797414579/melodify/artwork/test-album-3.jpg', 'Synthwave demo album'),
  ('b0000000-0000-4000-8000-000000000004', 'Campfire Letters', 'a0000000-0000-4000-8000-000000000004', '2025-06-08', 'https://res.cloudinary.com/anjf7goa/image/upload/v1797414584/melodify/artwork/test-album-4.jpg', 'Folk demo album')
ON CONFLICT (id) DO UPDATE SET artwork_url = EXCLUDED.artwork_url;

INSERT INTO songs (id, title, artist_id, album_id, cloudinary_public_id, audio_url, artwork_url, duration, genre, release_date, track_number, license_name, attribution) VALUES
  ('c0000000-0000-4000-8000-000000000001', 'Low Tide', 'a0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000001', 'melodify/audio/songs/test-song-1', 'https://res.cloudinary.com/anjf7goa/video/upload/v1797414573/melodify/audio/songs/test-song-1.mp3', 'https://res.cloudinary.com/anjf7goa/image/upload/v1797414571/melodify/artwork/test-album-1.jpg', 373, 'Synth-pop', '2026-03-14', 1, 'SoundHelix demo', 'Music: soundhelix.com'),
  ('c0000000-0000-4000-8000-000000000002', 'First Rain', 'a0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000002', 'melodify/audio/songs/test-song-2', 'https://res.cloudinary.com/anjf7goa/video/upload/v1797414577/melodify/audio/songs/test-song-2.mp3', 'https://res.cloudinary.com/anjf7goa/image/upload/v1797414575/melodify/artwork/test-album-2.jpg', 426, 'Lo-fi', '2026-07-02', 1, 'SoundHelix demo', 'Music: soundhelix.com'),
  ('c0000000-0000-4000-8000-000000000003', 'Neon Mile', 'a0000000-0000-4000-8000-000000000003', 'b0000000-0000-4000-8000-000000000003', 'melodify/audio/songs/test-song-3', 'https://res.cloudinary.com/anjf7goa/video/upload/v1797414582/melodify/audio/songs/test-song-3.mp3', 'https://res.cloudinary.com/anjf7goa/image/upload/v1797414579/melodify/artwork/test-album-3.jpg', 344, 'Synthwave', '2025-11-21', 1, 'SoundHelix demo', 'Music: soundhelix.com'),
  ('c0000000-0000-4000-8000-000000000004', 'Old Pine Road', 'a0000000-0000-4000-8000-000000000004', 'b0000000-0000-4000-8000-000000000004', 'melodify/audio/songs/test-song-4', 'https://res.cloudinary.com/anjf7goa/video/upload/v1797414586/melodify/audio/songs/test-song-4.mp3', 'https://res.cloudinary.com/anjf7goa/image/upload/v1797414584/melodify/artwork/test-album-4.jpg', 303, 'Folk', '2025-06-08', 1, 'SoundHelix demo', 'Music: soundhelix.com')
ON CONFLICT (id) DO UPDATE SET cloudinary_public_id = EXCLUDED.cloudinary_public_id, audio_url = EXCLUDED.audio_url, artwork_url = EXCLUDED.artwork_url, duration = EXCLUDED.duration;

SELECT s.title, a.name AS artist, s.audio_url FROM songs s JOIN artists a ON a.id = s.artist_id;
