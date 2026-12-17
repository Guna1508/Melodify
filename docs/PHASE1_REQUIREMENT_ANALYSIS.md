# MELODIFY - Phase 1: Requirement Analysis & Architecture Design

## 1. Project Overview

**MELODIFY** is a premium, full-stack, serverless music streaming application inspired by Spotify, built with modern technologies prioritizing free-tier infrastructure.

### Core Requirements
- **Premium UX**: Spotify-inspired user experience with beautiful dark-themed UI
- **Serverless Architecture**: No custom backend server - Supabase + Cloudinary + Cloudflare Pages
- **Free-tier First**: Prioritize free hosting, database, auth, and media storage
- **Cloudinary for Audio**: All audio files stored in Cloudinary (songs only, metadata in Supabase)
- **Dynamic Catalog**: Add songs via Cloudinary dashboard + Supabase metadata without redeployment
- **Production Quality**: Real authentication, real playback, real data persistence

---

## 2. Technology Stack Decisions

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18+ | UI Framework |
| Vite | 5+ | Build tool & dev server |
| TypeScript | 5+ | Type safety |
| Tailwind CSS | 3+ | Styling (utility-first) |
| React Router DOM | 6+ | Client-side routing |
| Zustand | 4+ | Global state (player, UI) |
| TanStack Query | 5+ | Server state management |
| Lucide React | 0.4+ | Icons |
| Framer Motion | 11+ | Animations |
| React Hook Form | 7+ | Form handling |
| Zod | 3+ | Schema validation |

### Backend Services (Serverless)
| Service | Purpose | Free Tier Limits |
|---------|---------|------------------|
| **Supabase Auth** | Authentication | 50K MAU, email/password, OAuth |
| **Supabase PostgreSQL** | Database, RLS, Realtime | 500MB DB, 1GB file storage, 2M rows |
| **Supabase Edge Functions** | Server-side ops (signed uploads, admin) | 500K invocations/month |
| **Cloudinary** | Media storage & delivery | 25GB storage, 25GB bandwidth/month |
| **Cloudflare Pages** | Frontend hosting | Unlimited sites, 500 builds/month, unlimited bandwidth |

### Key Architectural Decisions

1. **No Traditional Backend**: All business logic in React + Supabase client + Edge Functions
2. **Cloudinary for Audio Only**: Songs stored in Cloudinary, metadata (artist, album, genre) in Supabase
3. **Dynamic Catalog**: Admin adds song metadata to Supabase pointing to Cloudinary public IDs
4. **RLS for Security**: Row Level Security on all user-owned data
5. **Edge Functions for Secrets**: Cloudinary API secrets only in Edge Functions, never frontend

---

## 3. Database Architecture (PostgreSQL via Supabase)

### Table Relationships

```
profiles (1) ──────< playlists
profiles (1) ──────< liked_songs
profiles (1) ──────< saved_albums
profiles (1) ──────< followed_artists
profiles (1) ──────< recently_played
profiles (1) ──────< listening_history
profiles (1) ──────< user_settings

artists (1) ──────< albums
artists (1) ──────< songs

albums (1) ──────< songs

playlists (1) ──────< playlist_songs >────── (1) songs

songs ── Cloudinary public_id, audio_url, artwork_url
```

### Detailed Schema

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES (extends Supabase auth.users)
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

-- 2. ARTISTS
CREATE TABLE artists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    biography TEXT,
    image_url TEXT,           -- Cloudinary URL
    banner_url TEXT,          -- Cloudinary URL
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. ALBUMS
CREATE TABLE albums (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    artist_id UUID NOT NULL REFERENCES artists(id) ON DELETE CASCADE,
    artwork_url TEXT,         -- Cloudinary URL
    release_date DATE,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. SONGS (Core - references Cloudinary)
CREATE TABLE songs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    artist_id UUID NOT NULL REFERENCES artists(id) ON DELETE CASCADE,
    album_id UUID REFERENCES albums(id) ON DELETE SET NULL,
    
    -- Cloudinary references (YOU PROVIDE THESE)
    cloudinary_public_id TEXT NOT NULL,    -- e.g., "melodify/audio/songs/abc123"
    audio_url TEXT NOT NULL,               -- Cloudinary delivery URL
    artwork_url TEXT,                      -- Cloudinary URL (album/artist art)
    
    duration INTEGER NOT NULL,             -- seconds
    genre TEXT,
    release_date DATE,
    track_number INTEGER,
    source TEXT DEFAULT 'cloudinary',      -- 'cloudinary' | 'jamendo' | 'fma' | 'archive'
    license_name TEXT,                     -- For attribution
    attribution TEXT,                      -- Required license text
    is_explicit BOOLEAN DEFAULT FALSE,
    play_count BIGINT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. PLAYLISTS
CREATE TABLE playlists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    artwork_url TEXT,              -- Cloudinary URL
    is_public BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. PLAYLIST_SONGS (Many-to-Many with ordering)
CREATE TABLE playlist_songs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    playlist_id UUID NOT NULL REFERENCES playlists(id) ON DELETE CASCADE,
    song_id UUID NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
    position INTEGER NOT NULL,
    added_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(playlist_id, song_id)
);

-- 7. LIKED_SONGS
CREATE TABLE liked_songs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    song_id UUID NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, song_id)
);

-- 8. SAVED_ALBUMS
CREATE TABLE saved_albums (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    album_id UUID NOT NULL REFERENCES albums(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, album_id)
);

-- 9. FOLLOWED_ARTISTS
CREATE TABLE followed_artists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    artist_id UUID NOT NULL REFERENCES artists(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, artist_id)
);

-- 10. RECENTLY_PLAYED (Last 50 per user)
CREATE TABLE recently_played (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    song_id UUID NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
    played_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. LISTENING_HISTORY (Full history)
CREATE TABLE listening_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    song_id UUID NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
    played_at TIMESTAMPTZ DEFAULT NOW(),
    playback_duration INTEGER,  -- seconds actually played
    completed BOOLEAN DEFAULT FALSE
);

-- 12. USER_SETTINGS
CREATE TABLE user_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
    theme TEXT DEFAULT 'dark',           -- 'dark' | 'light' | 'system'
    autoplay BOOLEAN DEFAULT TRUE,
    explicit_content BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_songs_artist_id ON songs(artist_id);
CREATE INDEX idx_songs_album_id ON songs(album_id);
CREATE INDEX idx_songs_genre ON songs(genre);
CREATE INDEX idx_songs_cloudinary_public_id ON songs(cloudinary_public_id);
CREATE INDEX idx_playlist_songs_playlist_id ON playlist_songs(playlist_id);
CREATE INDEX idx_playlist_songs_song_id ON playlist_songs(song_id);
CREATE INDEX idx_liked_songs_user_id ON liked_songs(user_id);
CREATE INDEX idx_recently_played_user_id ON recently_played(user_id);
CREATE INDEX idx_listening_history_user_id ON listening_history(user_id);
CREATE INDEX idx_listening_history_played_at ON listening_history(played_at DESC);
CREATE INDEX idx_albums_artist_id ON albums(artist_id);
```

---

## 4. Cloudinary Integration Plan

### Folder Structure (as specified)
```
melodify/
├── audio/
│   ├── songs/           # Audio files (.mp3, .m4a, .ogg, .wav)
│   └── albums/          # Album audio if needed
├── artwork/
│   ├── albums/          # Album cover images
│   ├── artists/         # Artist profile/banner images
│   └── playlists/       # Playlist cover images
└── avatars/             # User profile images
```

### Audio File Handling

**You upload manually to Cloudinary Dashboard:**
1. Upload song → Get `public_id` (e.g., `melodify/audio/songs/track_001`)
2. Get delivery URL: `https://res.cloudinary.com/{cloud_name}/video/upload/{public_id}`
3. Add metadata to Supabase `songs` table with that `public_id` and `audio_url`

**Frontend never uploads audio directly** - only admin via dashboard or Edge Function signed uploads.

### Cloudinary Configuration Needed
```env
# Public (frontend)
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_CLOUDINARY_DELIVERY_BASE_URL=https://res.cloudinary.com/your_cloud_name/video/upload

# Private (Edge Functions only - never in frontend)
CLOUDINARY_API_KEY=xxx
CLOUDINARY_API_SECRET=xxx
```

### Audio Format Strategy
- **Upload**: MP3 (universal), optionally M4A/OGG for quality
- **Delivery**: Cloudinary auto-transcodes via `f_auto` (serves best format per browser)
- **URL Pattern**: `https://res.cloudinary.com/{cloud}/video/upload/f_auto,q_auto/{public_id}`

---

## 5. Authentication Architecture (Supabase Auth)

### Flow
```
User registers → Supabase sends verification email → User confirms → Session created
User logs in → Supabase returns JWT (access_token + refresh_token) → Stored in memory/localStorage
Protected routes → Check session → Redirect to /login if invalid
```

### Protected Routes
- `/home`, `/explore`, `/search/*`, `/artist/*`, `/album/*`, `/playlist/*`
- `/library`, `/liked-songs`, `/recently-played`, `/queue`, `/profile`, `/settings`
- `/admin/*` (additional admin role check)

### Public Routes
- `/` (landing), `/login`, `/register`, `/forgot-password`

---

## 6. Row Level Security (RLS) Policies

```sql
-- Enable RLS on all user-owned tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE playlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE playlist_songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE liked_songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE followed_artists ENABLE ROW LEVEL SECURITY;
ALTER TABLE recently_played ENABLE ROW LEVEL SECURITY;
ALTER TABLE listening_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;

-- Public read access for catalog (songs, artists, albums)
ALTER TABLE songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE artists ENABLE ROW LEVEL SECURITY;
ALTER TABLE albums ENABLE ROW LEVEL SECURITY;

-- POLICIES

-- Profiles: Users read all, update own
CREATE POLICY "Profiles readable by all" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Songs: Public read (catalog), admin write
CREATE POLICY "Songs readable by all" ON songs FOR SELECT USING (true);
CREATE POLICY "Admin insert songs" ON songs FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
);
CREATE POLICY "Admin update songs" ON songs FOR UPDATE USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
);

-- Artists/Albums: Public read, admin write
CREATE POLICY "Artists readable by all" ON artists FOR SELECT USING (true);
CREATE POLICY "Admin manage artists" ON artists FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
);

CREATE POLICY "Albums readable by all" ON albums FOR SELECT USING (true);
CREATE POLICY "Admin manage albums" ON albums FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
);

-- Playlists: Owner full access, public read if is_public
CREATE POLICY "Users manage own playlists" ON playlists FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Public playlists readable" ON playlists FOR SELECT USING (is_public = true);

-- Playlist songs: Follow playlist permissions
CREATE POLICY "Playlist songs follow playlist" ON playlist_songs FOR ALL USING (
    EXISTS (SELECT 1 FROM playlists WHERE id = playlist_id AND user_id = auth.uid())
);
CREATE POLICY "Public playlist songs readable" ON playlist_songs FOR SELECT USING (
    EXISTS (SELECT 1 FROM playlists WHERE id = playlist_id AND is_public = true)
);

-- Liked songs: User owns their likes
CREATE POLICY "Users manage own likes" ON liked_songs FOR ALL USING (auth.uid() = user_id);

-- Saved albums: User owns their saves
CREATE POLICY "Users manage own saved albums" ON saved_albums FOR ALL USING (auth.uid() = user_id);

-- Followed artists: User owns their follows
CREATE POLICY "Users manage own follows" ON followed_artists FOR ALL USING (auth.uid() = user_id);

-- Recently played: User owns their history
CREATE POLICY "Users manage own recent" ON recently_played FOR ALL USING (auth.uid() = user_id);

-- Listening history: User owns their history
CREATE POLICY "Users manage own history" ON listening_history FOR ALL USING (auth.uid() = user_id);

-- User settings: User owns their settings
CREATE POLICY "Users manage own settings" ON user_settings FOR ALL USING (auth.uid() = user_id);
```

---

## 7. Music Provider Adapter Architecture

For open-source music integration (Jamendo, FMA, Internet Archive, etc.):

```typescript
// types/music-provider.ts
interface MusicProvider {
  name: string;
  searchSongs(query: string, options?: SearchOptions): Promise<Song[]>;
  getSong(id: string): Promise<Song | null>;
  getAlbums(artistId?: string): Promise<Album[]>;
  getArtists(): Promise<Artist[]>;
  getGenres(): Promise<Genre[]>;
  getFeaturedSongs(): Promise<Song[]>;
  getAudioUrl(song: Song): string;  // Returns playable URL
  getAttribution(song: Song): string; // License attribution
}

interface Song {
  id: string;
  title: string;
  artist: Artist;
  album?: Album;
  duration: number;
  genre?: string;
  artworkUrl?: string;
  audioUrl: string;
  source: 'cloudinary' | 'jamendo' | 'fma' | 'archive';
  attribution?: string;
  licenseName?: string;
  isExplicit: boolean;
}

// Separate providers - each independent
class CloudinaryProvider implements MusicProvider { ... }
class JamendoProvider implements MusicProvider { ... }
class FMAProvider implements MusicProvider { ... }

// Registry
const providers: MusicProvider[] = [
  new CloudinaryProvider(),
  // new JamendoProvider(), // Add when API keys available
];
```

**Important**: External provider songs NEVER mixed with Cloudinary catalog in same UI lists without clear labeling. Attribution shown wherever required.

---

## 8. Frontend Architecture

### Folder Structure
```
src/
├── app/
│   ├── App.tsx
│   ├── providers/
│   │   ├── QueryProvider.tsx      # TanStack Query
│   │   ├── AuthProvider.tsx       # Supabase auth state
│   │   └── ThemeProvider.tsx      # Dark/light theme
├── assets/
├── components/
│   ├── common/           # Button, Input, Modal, Toast, Avatar, Dropdown, Skeleton
│   ├── layout/           # Sidebar, Header, MainLayout, Footer
│   ├── navigation/       # NavLink, NavItem, MobileNav
│   ├── music/            # SongRow, AlbumCard, ArtistCard, PlaylistCard, TrackList
│   ├── player/           # PlayerBar, ExpandedPlayer, ProgressBar, VolumeControl, Queue
│   ├── albums/           # AlbumHero, AlbumTracks, AlbumActions
│   ├── artists/          # ArtistHero, ArtistTopTracks, ArtistAlbums
│   ├── playlists/        # PlaylistHeader, PlaylistTracks, PlaylistActions
│   ├── search/           # SearchInput, SearchResults, SearchSuggestions
│   ├── profile/          # ProfileHeader, ProfileTabs, SettingsForm
│   ├── forms/            # FormField, FormError, ValidationMessage
│   └── modals/           # ConfirmModal, CreatePlaylistModal, AddToPlaylistModal
├── pages/
│   ├── Landing/
│   ├── Auth/
│   ├── Home/
│   ├── Explore/
│   ├── Search/
│   ├── Artist/
│   ├── Album/
│   ├── Playlist/
│   ├── Library/
│   ├── LikedSongs/
│   ├── RecentlyPlayed/
│   ├── Profile/
│   ├── Settings/
│   └── Admin/
├── routes/
│   ├── index.tsx         # Route definitions
│   ├── ProtectedRoute.tsx
│   └── AdminRoute.tsx
├── hooks/
│   ├── useAuth.ts
│   ├── usePlayer.ts
│   ├── useQueue.ts
│   ├── useSearch.ts
│   ├── useDebounce.ts
│   └── useMediaSession.ts
├── stores/
│   ├── playerStore.ts        # Zustand: current track, queue, playback state
│   ├── uiStore.ts            # Zustand: sidebar, modals, toasts
│   └── authStore.ts          # Zustand: user session (sync with Supabase)
├── services/
│   ├── supabase/
│   │   ├── client.ts         # Supabase client singleton
│   │   ├── auth.ts           # Auth helpers
│   │   ├── database.ts       # Typed database queries
│   │   └── realtime.ts       # Realtime subscriptions
│   ├── cloudinary/
│   │   ├── delivery.ts       # URL builders, transformations
│   │   └── upload.ts         # Edge Function calls for signed uploads
│   ├── music/
│   │   ├── catalog.ts        # Song/artist/album queries
│   │   ├── providers/        # Provider implementations
│   │   └── search.ts         # Search logic
│   └── auth/
│       └── authService.ts
├── adapters/
│   └── musicProviderAdapter.ts
├── types/
│   ├── database.ts           # Supabase generated types
│   ├── music.ts              # Song, Artist, Album, Playlist
│   ├── auth.ts               # User, Session
│   └── ui.ts                 # Toast, Modal, etc.
├── schemas/
│   ├── authSchemas.ts        # Zod validation
│   ├── playlistSchemas.ts
│   └── profileSchemas.ts
├── utils/
│   ├── formatters.ts         # Duration, date, numbers
│   ├── helpers.ts            # Classnames, debounce, etc.
│   └── constants.ts
└── styles/
    ├── globals.css
    ├── variables.css         # CSS custom properties (design tokens)
    └── animations.css
```

---

## 9. Free Tier Limitations & Mitigations

| Service | Free Limit | Risk | Mitigation |
|---------|------------|------|------------|
| **Supabase DB** | 500MB | Song metadata growth | Store only metadata, not audio; archive old history |
| **Supabase Auth** | 50K MAU | User growth | Monitor, plan for Pro ($25/mo) |
| **Supabase Realtime** | 200 concurrent | Listening activity | Use sparingly; poll instead for history |
| **Supabase Edge** | 500K invocations | Admin uploads, signed URLs | Cache signed URLs; batch operations |
| **Cloudinary** | 25GB storage, 25GB BW | Audio storage & streaming | Optimize audio quality (128-192kbps); use `f_auto,q_auto` |
| **Cloudflare Pages** | 500 builds/mo | Frequent deploys | Build locally, push only when needed |

### Cloudinary Audio Optimization
```typescript
// Delivery URL with optimization
const audioUrl = `https://res.cloudinary.com/${cloudName}/video/upload/f_auto,q_auto:low/${publicId}`;
// f_auto = best format (opus/mp3/aac per browser)
// q_auto:low = ~96-128kbps variable bitrate
```

---

## 10. Security Checklist

- [ ] No service-role keys in frontend
- [ ] No Cloudinary API secrets in frontend
- [ ] All user tables have RLS enabled
- [ ] RLS policies tested with multiple accounts
- [ ] Admin role stored in DB, not frontend boolean
- [ ] Input validation on all forms (Zod)
- [ ] XSS prevention (React auto-escapes, but sanitize user HTML)
- [ ] CSP headers via Cloudflare Pages
- [ ] HTTPS only (Cloudflare enforces)
- [ ] Supabase auth redirect URLs configured
- [ ] Environment variables documented

---

## 11. Phase 1 Deliverables Summary

✅ **This Document**: Complete architecture analysis
✅ **Database Schema**: SQL migrations ready for Phase 4
✅ **RLS Policies**: Documented and ready
✅ **Cloudinary Plan**: Folder structure, delivery URLs, optimization
✅ **Auth Architecture**: Supabase Auth flows
✅ **Provider Architecture**: Adapter pattern for open-source music
✅ **Frontend Structure**: Folder layout defined
✅ **Free Tier Analysis**: Limits documented with mitigations
✅ **Security Checklist**: Pre-deployment requirements

---

## 12. Next Steps (Phase 2)

**Figma Design System** - Create before any code:
1. Design tokens (colors, typography, spacing, shadows)
2. Component library (buttons, cards, inputs, player, modals)
3. All 32+ screens (desktop, tablet, mobile)
4. Responsive breakpoints
5. Animation specs

**Approval Required**: Wait for your design approval before Phase 3 (Project Setup).

---

## 13. Configuration Details Needed from You

When ready for Phase 3-4, I'll need:

**Supabase** (create project at supabase.com):
- Project URL
- Anon/Public Key
- (Service role key - for Edge Functions only, never frontend)

**Cloudinary** (create account at cloudinary.com):
- Cloud Name
- API Key (for Edge Functions)
- API Secret (for Edge Functions)

**GitHub**: Repository for Cloudflare Pages deployment

**Domain** (optional): Custom domain for Cloudflare Pages

---

*Document Version: 1.0*  
*Created: 2026-12-10*  
*Status: Ready for Phase 2 - Figma Design*