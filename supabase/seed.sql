-- Melodify dummy data. Run in Supabase Dashboard > SQL Editor. Safe to run more than once.
-- Register demo.user@example.com in the app first to also get playlists, likes and history.

INSERT INTO artists (id, name, biography, image_url, banner_url) VALUES
  ('a0000000-0000-4000-8000-000000000001', 'Luna Waves', 'Dreamy synth-pop from the coast.', 'https://picsum.photos/seed/melodify-artist1/600/600', 'https://picsum.photos/seed/melodify-banner1/600/600'),
  ('a0000000-0000-4000-8000-000000000002', 'The Midnight Raga', 'Indian classical fused with lo-fi beats.', 'https://picsum.photos/seed/melodify-artist2/600/600', 'https://picsum.photos/seed/melodify-banner2/600/600'),
  ('a0000000-0000-4000-8000-000000000003', 'Neon Harbor', 'Retro synthwave duo.', 'https://picsum.photos/seed/melodify-artist3/600/600', 'https://picsum.photos/seed/melodify-banner3/600/600'),
  ('a0000000-0000-4000-8000-000000000004', 'Ember Strings', 'Acoustic folk quartet.', 'https://picsum.photos/seed/melodify-artist4/600/600', 'https://picsum.photos/seed/melodify-banner4/600/600')
ON CONFLICT (id) DO NOTHING;

INSERT INTO albums (id, title, artist_id, release_date, artwork_url, description) VALUES
  ('b0000000-0000-4000-8000-000000000001', 'Tidal Dreams', 'a0000000-0000-4000-8000-000000000001', '2026-03-14', 'https://picsum.photos/seed/melodify-album1/600/600', 'Synth-pop demo album'),
  ('b0000000-0000-4000-8000-000000000002', 'Monsoon Sessions', 'a0000000-0000-4000-8000-000000000002', '2026-07-02', 'https://picsum.photos/seed/melodify-album2/600/600', 'Lo-fi demo album'),
  ('b0000000-0000-4000-8000-000000000003', 'City After Dark', 'a0000000-0000-4000-8000-000000000003', '2025-11-21', 'https://picsum.photos/seed/melodify-album3/600/600', 'Synthwave demo album'),
  ('b0000000-0000-4000-8000-000000000004', 'Campfire Letters', 'a0000000-0000-4000-8000-000000000004', '2025-06-08', 'https://picsum.photos/seed/melodify-album4/600/600', 'Folk demo album')
ON CONFLICT (id) DO NOTHING;

INSERT INTO songs (id, title, artist_id, album_id, cloudinary_public_id, audio_url, artwork_url, duration, genre, release_date, track_number, license_name, attribution, play_count) VALUES
  ('c0000000-0000-4000-8000-000000000001', 'Low Tide', 'a0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000001', 'demo/song-1', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', 'https://picsum.photos/seed/melodify-album1/600/600', 187, 'Synth-pop', '2026-03-14', 1, 'SoundHelix demo', 'Music: soundhelix.com', 1808),
  ('c0000000-0000-4000-8000-000000000002', 'Glass Horizon', 'a0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000001', 'demo/song-2', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', 'https://picsum.photos/seed/melodify-album1/600/600', 194, 'Synth-pop', '2026-03-14', 2, 'SoundHelix demo', 'Music: soundhelix.com', 1695),
  ('c0000000-0000-4000-8000-000000000003', 'Salt and Light', 'a0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000001', 'demo/song-3', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', 'https://picsum.photos/seed/melodify-album1/600/600', 201, 'Synth-pop', '2026-03-14', 3, 'SoundHelix demo', 'Music: soundhelix.com', 1582),
  ('c0000000-0000-4000-8000-000000000004', 'Drift', 'a0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000001', 'demo/song-4', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', 'https://picsum.photos/seed/melodify-album1/600/600', 208, 'Synth-pop', '2026-03-14', 4, 'SoundHelix demo', 'Music: soundhelix.com', 1469),
  ('c0000000-0000-4000-8000-000000000005', 'First Rain', 'a0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000002', 'demo/song-5', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', 'https://picsum.photos/seed/melodify-album2/600/600', 215, 'Lo-fi', '2026-07-02', 1, 'SoundHelix demo', 'Music: soundhelix.com', 1356),
  ('c0000000-0000-4000-8000-000000000006', 'Evening Bhairavi', 'a0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000002', 'demo/song-6', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', 'https://picsum.photos/seed/melodify-album2/600/600', 222, 'Lo-fi', '2026-07-02', 2, 'SoundHelix demo', 'Music: soundhelix.com', 1243),
  ('c0000000-0000-4000-8000-000000000007', 'Chai Break', 'a0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000002', 'demo/song-7', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3', 'https://picsum.photos/seed/melodify-album2/600/600', 229, 'Lo-fi', '2026-07-02', 3, 'SoundHelix demo', 'Music: soundhelix.com', 1130),
  ('c0000000-0000-4000-8000-000000000008', 'Rooftop Clouds', 'a0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000002', 'demo/song-8', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3', 'https://picsum.photos/seed/melodify-album2/600/600', 236, 'Lo-fi', '2026-07-02', 4, 'SoundHelix demo', 'Music: soundhelix.com', 1017),
  ('c0000000-0000-4000-8000-000000000009', 'Neon Mile', 'a0000000-0000-4000-8000-000000000003', 'b0000000-0000-4000-8000-000000000003', 'demo/song-9', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3', 'https://picsum.photos/seed/melodify-album3/600/600', 243, 'Synthwave', '2025-11-21', 1, 'SoundHelix demo', 'Music: soundhelix.com', 904),
  ('c0000000-0000-4000-8000-000000000010', 'Night Ferry', 'a0000000-0000-4000-8000-000000000003', 'b0000000-0000-4000-8000-000000000003', 'demo/song-10', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3', 'https://picsum.photos/seed/melodify-album3/600/600', 250, 'Synthwave', '2025-11-21', 2, 'SoundHelix demo', 'Music: soundhelix.com', 791),
  ('c0000000-0000-4000-8000-000000000011', 'Signal Lost', 'a0000000-0000-4000-8000-000000000003', 'b0000000-0000-4000-8000-000000000003', 'demo/song-11', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3', 'https://picsum.photos/seed/melodify-album3/600/600', 257, 'Synthwave', '2025-11-21', 3, 'SoundHelix demo', 'Music: soundhelix.com', 678),
  ('c0000000-0000-4000-8000-000000000012', 'Afterglow', 'a0000000-0000-4000-8000-000000000003', 'b0000000-0000-4000-8000-000000000003', 'demo/song-12', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3', 'https://picsum.photos/seed/melodify-album3/600/600', 264, 'Synthwave', '2025-11-21', 4, 'SoundHelix demo', 'Music: soundhelix.com', 565),
  ('c0000000-0000-4000-8000-000000000013', 'Old Pine Road', 'a0000000-0000-4000-8000-000000000004', 'b0000000-0000-4000-8000-000000000004', 'demo/song-13', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-13.mp3', 'https://picsum.photos/seed/melodify-album4/600/600', 271, 'Folk', '2025-06-08', 1, 'SoundHelix demo', 'Music: soundhelix.com', 452),
  ('c0000000-0000-4000-8000-000000000014', 'Paper Lantern', 'a0000000-0000-4000-8000-000000000004', 'b0000000-0000-4000-8000-000000000004', 'demo/song-14', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-14.mp3', 'https://picsum.photos/seed/melodify-album4/600/600', 278, 'Folk', '2025-06-08', 2, 'SoundHelix demo', 'Music: soundhelix.com', 339),
  ('c0000000-0000-4000-8000-000000000015', 'River Song', 'a0000000-0000-4000-8000-000000000004', 'b0000000-0000-4000-8000-000000000004', 'demo/song-15', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-15.mp3', 'https://picsum.photos/seed/melodify-album4/600/600', 285, 'Folk', '2025-06-08', 3, 'SoundHelix demo', 'Music: soundhelix.com', 226),
  ('c0000000-0000-4000-8000-000000000016', 'Homeward', 'a0000000-0000-4000-8000-000000000004', 'b0000000-0000-4000-8000-000000000004', 'demo/song-16', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-16.mp3', 'https://picsum.photos/seed/melodify-album4/600/600', 292, 'Folk', '2025-06-08', 4, 'SoundHelix demo', 'Music: soundhelix.com', 113)
ON CONFLICT (id) DO NOTHING;

-- Per-user data for the demo account (does nothing if it does not exist)
DO $$
DECLARE uid UUID;
BEGIN
  SELECT id INTO uid FROM auth.users WHERE email = 'demo.user@example.com';
  IF uid IS NULL THEN RETURN; END IF;

  INSERT INTO playlists (id, user_id, name, description, artwork_url) VALUES
    ('d0000000-0000-4000-8000-000000000001', uid, 'Focus Mix', 'Calm tracks for working', 'https://picsum.photos/seed/melodify-playlist1/600/600'),
    ('d0000000-0000-4000-8000-000000000002', uid, 'Night Drive', 'Synths for the road', 'https://picsum.photos/seed/melodify-playlist2/600/600')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO playlist_songs (playlist_id, song_id, position)
  SELECT CASE WHEN g <= 8 THEN 'd0000000-0000-4000-8000-000000000001'::uuid ELSE 'd0000000-0000-4000-8000-000000000002'::uuid END,
         ('c0000000-0000-4000-8000-' || lpad(g::text, 12, '0'))::uuid, g
  FROM generate_series(5, 12) AS g
  ON CONFLICT (playlist_id, song_id) DO NOTHING;

  INSERT INTO liked_songs (user_id, song_id)
  SELECT uid, id FROM songs WHERE id::text LIKE 'c0000000-%' ORDER BY play_count DESC LIMIT 6
  ON CONFLICT (user_id, song_id) DO NOTHING;

  INSERT INTO saved_albums (user_id, album_id) VALUES (uid, 'b0000000-0000-4000-8000-000000000001'), (uid, 'b0000000-0000-4000-8000-000000000003')
  ON CONFLICT (user_id, album_id) DO NOTHING;

  INSERT INTO followed_artists (user_id, artist_id) VALUES (uid, 'a0000000-0000-4000-8000-000000000001'), (uid, 'a0000000-0000-4000-8000-000000000002')
  ON CONFLICT (user_id, artist_id) DO NOTHING;

  IF NOT EXISTS (SELECT 1 FROM recently_played WHERE user_id = uid) THEN
    INSERT INTO recently_played (user_id, song_id, played_at)
    SELECT uid, id, NOW() - (row_number() OVER (ORDER BY id)) * INTERVAL '1 hour'
    FROM songs WHERE id::text LIKE 'c0000000-%' LIMIT 8;
  END IF;
END $$;
