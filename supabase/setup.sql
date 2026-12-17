-- ============================================================================
-- MELODIFY - Complete Database Setup for Fresh Supabase Project
-- ============================================================================
-- Run this entire file in Supabase SQL Editor (Dashboard → SQL Editor → New Query)
-- This combines: migration + views + RPC functions + RLS policies + grants
-- Version: 1.0
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. PROFILES (extends auth.users)
-- ============================================================================
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    username TEXT UNIQUE NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    bio TEXT,
    is_admin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger to auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, username, full_name, avatar_url)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'username', 'user_' || substr(NEW.id::text, 1, 8)),
        NEW.raw_user_meta_data->>'full_name',
        NEW.raw_user_meta_data->>'avatar_url'
    );
    INSERT INTO public.user_settings (user_id) VALUES (NEW.id);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Updated_at trigger function (shared)
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================================
-- 2. ARTISTS
-- ============================================================================
CREATE TABLE artists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    biography TEXT,
    image_url TEXT,
    banner_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER update_artists_updated_at
    BEFORE UPDATE ON artists
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_artists_name ON artists(name);

-- ============================================================================
-- 3. ALBUMS
-- ============================================================================
CREATE TABLE albums (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    artist_id UUID NOT NULL REFERENCES artists(id) ON DELETE CASCADE,
    artwork_url TEXT,
    release_date DATE,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER update_albums_updated_at
    BEFORE UPDATE ON albums
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_albums_artist_id ON albums(artist_id);
CREATE INDEX idx_albums_title ON albums(title);

-- ============================================================================
-- 4. SONGS (Core - references Cloudinary)
-- ============================================================================
CREATE TABLE songs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    artist_id UUID NOT NULL REFERENCES artists(id) ON DELETE CASCADE,
    album_id UUID REFERENCES albums(id) ON DELETE SET NULL,

    -- Cloudinary references
    cloudinary_public_id TEXT NOT NULL,
    audio_url TEXT NOT NULL,
    artwork_url TEXT,

    duration INTEGER NOT NULL,             -- seconds
    genre TEXT,
    release_date DATE,
    track_number INTEGER,
    source TEXT DEFAULT 'cloudinary',      -- 'cloudinary' | 'jamendo' | 'fma' | 'archive'
    license_name TEXT,
    attribution TEXT,
    is_explicit BOOLEAN DEFAULT FALSE,
    play_count BIGINT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER update_songs_updated_at
    BEFORE UPDATE ON songs
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_songs_artist_id ON songs(artist_id);
CREATE INDEX idx_songs_album_id ON songs(album_id);
CREATE INDEX idx_songs_genre ON songs(genre);
CREATE INDEX idx_songs_cloudinary_public_id ON songs(cloudinary_public_id);
CREATE INDEX idx_songs_title ON songs(title);
CREATE INDEX idx_songs_source ON songs(source);

-- Full-text search on songs
ALTER TABLE songs ADD COLUMN search_vector TSVECTOR;
CREATE INDEX idx_songs_search ON songs USING GIN(search_vector);

CREATE OR REPLACE FUNCTION update_songs_search_vector()
RETURNS TRIGGER AS $$
BEGIN
    NEW.search_vector :=
        setweight(to_tsvector('english', COALESCE(NEW.title, '')), 'A') ||
        setweight(to_tsvector('english', COALESCE((SELECT name FROM artists WHERE id = NEW.artist_id), '')), 'B') ||
        setweight(to_tsvector('english', COALESCE(NEW.genre, '')), 'C');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_songs_search_vector
    BEFORE INSERT OR UPDATE ON songs
    FOR EACH ROW EXECUTE FUNCTION update_songs_search_vector();

-- ============================================================================
-- 5. PLAYLISTS
-- ============================================================================
CREATE TABLE playlists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    artwork_url TEXT,
    is_public BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER update_playlists_updated_at
    BEFORE UPDATE ON playlists
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_playlists_user_id ON playlists(user_id);
CREATE INDEX idx_playlists_is_public ON playlists(is_public);

-- ============================================================================
-- 6. PLAYLIST_SONGS
-- ============================================================================
CREATE TABLE playlist_songs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    playlist_id UUID NOT NULL REFERENCES playlists(id) ON DELETE CASCADE,
    song_id UUID NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
    position INTEGER NOT NULL,
    added_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(playlist_id, song_id)
);

CREATE INDEX idx_playlist_songs_playlist_id ON playlist_songs(playlist_id);
CREATE INDEX idx_playlist_songs_song_id ON playlist_songs(song_id);
CREATE INDEX idx_playlist_songs_position ON playlist_songs(playlist_id, position);

-- ============================================================================
-- 7. LIKED_SONGS
-- ============================================================================
CREATE TABLE liked_songs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    song_id UUID NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, song_id)
);

CREATE INDEX idx_liked_songs_user_id ON liked_songs(user_id);
CREATE INDEX idx_liked_songs_song_id ON liked_songs(song_id);

-- ============================================================================
-- 8. SAVED_ALBUMS
-- ============================================================================
CREATE TABLE saved_albums (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    album_id UUID NOT NULL REFERENCES albums(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, album_id)
);

CREATE INDEX idx_saved_albums_user_id ON saved_albums(user_id);

-- ============================================================================
-- 9. FOLLOWED_ARTISTS
-- ============================================================================
CREATE TABLE followed_artists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    artist_id UUID NOT NULL REFERENCES artists(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, artist_id)
);

CREATE INDEX idx_followed_artists_user_id ON followed_artists(user_id);

-- ============================================================================
-- 10. RECENTLY_PLAYED (Last 50 per user - maintained by trigger)
-- ============================================================================
CREATE TABLE recently_played (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    song_id UUID NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
    played_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_recently_played_user_id ON recently_played(user_id);
CREATE INDEX idx_recently_played_played_at ON recently_played(played_at DESC);

-- Trigger to maintain max 50 recently played per user
CREATE OR REPLACE FUNCTION maintain_recently_played_limit()
RETURNS TRIGGER AS $$
BEGIN
    DELETE FROM recently_played
    WHERE user_id = NEW.user_id
    AND id NOT IN (
        SELECT id FROM recently_played
        WHERE user_id = NEW.user_id
        ORDER BY played_at DESC
        LIMIT 50
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_maintain_recently_played
    AFTER INSERT ON recently_played
    FOR EACH ROW EXECUTE FUNCTION maintain_recently_played_limit();

-- ============================================================================
-- 11. LISTENING_HISTORY (Full history)
-- ============================================================================
CREATE TABLE listening_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    song_id UUID NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
    played_at TIMESTAMPTZ DEFAULT NOW(),
    playback_duration INTEGER,
    completed BOOLEAN DEFAULT FALSE
);

CREATE INDEX idx_listening_history_user_id ON listening_history(user_id);
CREATE INDEX idx_listening_history_played_at ON listening_history(played_at DESC);
CREATE INDEX idx_listening_history_song_id ON listening_history(song_id);

-- ============================================================================
-- 12. USER_SETTINGS
-- ============================================================================
CREATE TABLE user_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
    theme TEXT DEFAULT 'dark' CHECK (theme IN ('dark', 'light', 'system')),
    autoplay BOOLEAN DEFAULT TRUE,
    explicit_content BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER update_user_settings_updated_at
    BEFORE UPDATE ON user_settings
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE artists ENABLE ROW LEVEL SECURITY;
ALTER TABLE albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE playlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE playlist_songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE liked_songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE followed_artists ENABLE ROW LEVEL SECURITY;
ALTER TABLE recently_played ENABLE ROW LEVEL SECURITY;
ALTER TABLE listening_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;

-- Helper function to check admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM profiles
        WHERE id = auth.uid() AND is_admin = true
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- RLS POLICIES
-- ============================================================================

-- PROFILES: Public read, own update
CREATE POLICY "Profiles readable by all" ON profiles
    FOR SELECT USING (true);

CREATE POLICY "Users update own profile" ON profiles
    FOR UPDATE USING (auth.uid() = id);

-- ARTISTS: Public read, admin write
CREATE POLICY "Artists readable by all" ON artists
    FOR SELECT USING (true);

CREATE POLICY "Admin manage artists" ON artists
    FOR ALL USING (is_admin());

-- ALBUMS: Public read, admin write
CREATE POLICY "Albums readable by all" ON albums
    FOR SELECT USING (true);

CREATE POLICY "Admin manage albums" ON albums
    FOR ALL USING (is_admin());

-- SONGS: Public read (catalog), admin write
CREATE POLICY "Songs readable by all" ON songs
    FOR SELECT USING (true);

CREATE POLICY "Admin insert songs" ON songs
    FOR INSERT WITH CHECK (is_admin());

CREATE POLICY "Admin update songs" ON songs
    FOR UPDATE USING (is_admin());

CREATE POLICY "Admin delete songs" ON songs
    FOR DELETE USING (is_admin());

-- PLAYLISTS: Owner full access, public read if is_public
CREATE POLICY "Users manage own playlists" ON playlists
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Public playlists readable" ON playlists
    FOR SELECT USING (is_public = true);

-- PLAYLIST_SONGS: Follow playlist permissions
CREATE POLICY "Users manage own playlist songs" ON playlist_songs
    FOR ALL USING (
        EXISTS (SELECT 1 FROM playlists WHERE id = playlist_id AND user_id = auth.uid())
    );

CREATE POLICY "Public playlist songs readable" ON playlist_songs
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM playlists WHERE id = playlist_id AND is_public = true)
    );

-- LIKED_SONGS: User owns their likes
CREATE POLICY "Users manage own likes" ON liked_songs
    FOR ALL USING (auth.uid() = user_id);

-- SAVED_ALBUMS: User owns their saves
CREATE POLICY "Users manage own saved albums" ON saved_albums
    FOR ALL USING (auth.uid() = user_id);

-- FOLLOWED_ARTISTS: User owns their follows
CREATE POLICY "Users manage own follows" ON followed_artists
    FOR ALL USING (auth.uid() = user_id);

-- RECENTLY_PLAYED: User owns their recent
CREATE POLICY "Users manage own recent" ON recently_played
    FOR ALL USING (auth.uid() = user_id);

-- LISTENING_HISTORY: User owns their history
CREATE POLICY "Users manage own history" ON listening_history
    FOR ALL USING (auth.uid() = user_id);

-- USER_SETTINGS: User owns their settings
CREATE POLICY "Users manage own settings" ON user_settings
    FOR ALL USING (auth.uid() = user_id);

-- ============================================================================
-- HELPER VIEWS
-- ============================================================================

-- Song with artist/album details
CREATE VIEW song_details AS
SELECT
    s.*,
    a.name AS artist_name,
    a.image_url AS artist_image_url,
    al.title AS album_title,
    al.artwork_url AS album_artwork_url,
    al.release_date AS album_release_date
FROM songs s
JOIN artists a ON s.artist_id = a.id
LEFT JOIN albums al ON s.album_id = al.id;

-- Playlist with song count
CREATE VIEW playlist_details AS
SELECT
    p.*,
    COUNT(ps.song_id) AS song_count,
    COALESCE(SUM(s.duration), 0) AS total_duration
FROM playlists p
LEFT JOIN playlist_songs ps ON p.id = ps.playlist_id
LEFT JOIN songs s ON ps.song_id = s.id
GROUP BY p.id;

-- User library stats
CREATE VIEW user_library_stats AS
SELECT
    u.id AS user_id,
    (SELECT COUNT(*) FROM liked_songs WHERE user_id = u.id) AS liked_songs_count,
    (SELECT COUNT(*) FROM playlists WHERE user_id = u.id) AS playlists_count,
    (SELECT COUNT(*) FROM saved_albums WHERE user_id = u.id) AS saved_albums_count,
    (SELECT COUNT(*) FROM followed_artists WHERE user_id = u.id) AS followed_artists_count
FROM profiles u;

-- ============================================================================
-- RPC FUNCTIONS
-- ============================================================================

-- Increment play count atomically
CREATE OR REPLACE FUNCTION increment_play_count(song_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE songs
    SET play_count = play_count + 1
    WHERE id = song_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute to authenticated users
GRANT EXECUTE ON FUNCTION increment_play_count(UUID) TO authenticated;

-- ============================================================================
-- GRANTS (for Supabase anon/authenticated roles)
-- ============================================================================

-- Authenticated users can read catalog
GRANT SELECT ON artists, albums, songs, song_details TO authenticated;
GRANT SELECT ON playlist_details TO authenticated;

-- Authenticated users can manage their own data
GRANT ALL ON playlists, playlist_songs, liked_songs, saved_albums, followed_artists,
    recently_played, listening_history, user_settings TO authenticated;

-- Profiles: read all, update own
GRANT SELECT ON profiles TO authenticated;
GRANT UPDATE ON profiles TO authenticated;

-- Admin functions
GRANT EXECUTE ON FUNCTION is_admin() TO authenticated;

-- ============================================================================
-- OPTIONAL: SAMPLE DATA (for testing - remove in production)
-- ============================================================================

-- Insert a test artist
INSERT INTO artists (id, name, biography) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Test Artist', 'A test artist for development')
ON CONFLICT (id) DO NOTHING;

-- Insert a test album
INSERT INTO albums (id, title, artist_id, release_date) VALUES
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Test Album', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '2024-01-01')
ON CONFLICT (id) DO NOTHING;

-- Note: Songs require Cloudinary public_id and audio_url
-- Add via admin panel after Cloudinary setup:
-- INSERT INTO songs (title, artist_id, album_id, cloudinary_public_id, audio_url, duration)
-- VALUES ('Test Song', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'melodify/audio/songs/test_track', 'https://res.cloudinary.com/YOUR_CLOUD/video/upload/melodify/audio/songs/test_track', 180);

-- ============================================================================
-- VERIFICATION QUERIES (run after setup to confirm)
-- ============================================================================

-- Uncomment and run these to verify:
/*
-- Check all 12 tables exist
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;

-- Check views exist
SELECT table_name FROM information_schema.views
WHERE table_schema = 'public';

-- Check RPC functions
SELECT proname FROM pg_proc
WHERE pronamespace = 'public'::regnamespace;

-- Check RLS enabled
SELECT tablename, rowsecurity FROM pg_tables
WHERE schemaname = 'public' AND rowsecurity = true;

-- Check policies
SELECT tablename, policyname FROM pg_policies
WHERE schemaname = 'public' ORDER BY tablename;

-- Check triggers
SELECT trigger_name, event_object_table FROM information_schema.triggers
WHERE trigger_schema = 'public';

-- Check indexes
SELECT indexname, tablename FROM pg_indexes
WHERE schemaname = 'public' ORDER BY tablename;
*/

-- ============================================================================
-- END OF SETUP
-- ============================================================================
-- After running this:
-- 1. Configure Supabase Auth (Settings → Authentication)
-- 2. Set environment variables (frontend + Edge Functions)
-- 3. Deploy Edge Functions (signed-upload, cloudinary-delete, admin-sync, webhook-handler, cleanup)
-- 4. Configure Cloudinary webhook
-- 5. Test RLS policies with multiple accounts
-- 6. Enable Realtime for playlist_songs, playlists
-- 7. Schedule cleanup cron job
-- ============================================================================