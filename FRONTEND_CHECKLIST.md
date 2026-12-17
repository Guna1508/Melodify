# MELODIFY Frontend Checklist

**Last Updated:** 2026-12-14  
**Phase:** Phase 2 - Frontend Implementation  
**Branch:** main

---

## 📋 Executive Summary

| Category | Completed | In Progress | Pending | Total |
|----------|-----------|-------------|---------|-------|
| Core UI Components | 14 | 0 | 6 | 20 |
| Player Integration | 12 | 0 | 0 | 12 |
| Pages | 19 | 0 | 1 | 20 |
| Music Player Features | 0 | 0 | 7 | 7 |
| Offline & PWA | 0 | 0 | 5 | 5 |
| Accessibility | 6 | 0 | 4 | 10 |
| Performance | 2 | 0 | 6 | 8 |
| Testing | 0 | 0 | 6 | 6 |
| Deployment | 0 | 0 | 5 | 5 |
| Design System | 1 | 0 | 1 | 2 |
| **Total** | **57** | **0** | **38** | **95** |

---

## ✅ COMPLETED ITEMS (Checked Off)

### Core UI Components (14/20)
- [x] **Button** - Primary, secondary, ghost, danger, icon variants; all sizes
- [x] **Input** - With icons, validation states, clear button
- [x] **Toast/Toaster** - Auto-dismiss, actions, multiple types
- [x] **Avatar** - Multiple sizes, shapes, fallback initials
- [x] **Dropdown** - Portal-based, keyboard nav, align options
- [x] **Modal** - Portal, focus trap, animations, sizes
- [x] **Skeleton** - Text, card, avatar, table row variants
- [x] **Tooltip** - CSS-based, positioned
- [x] **ProgressBar** - Drag-to-seek, keyboard nav, hover preview, buffered indicator
- [x] **VolumeControl** - Slider with mute, keyboard arrows, persistent volume
- [x] **ExpandedPlayer** - Full-screen player with artwork, lyrics placeholder, queue
- [x] **QueuePanel** - Side drawer with drag-reorder, clear, save as playlist
- [x] **MobileBottomNav** - 5 tabs, hide on scroll, mini-player integration
- [x] **SearchInput** - Debounced suggestions, recent searches, keyboard nav

### Player Integration (7/12)
- [x] **PlayerStore (Zustand)** - Full queue management, persistence, audio element
- [x] **UIStore (Zustand)** - Modals, sidebars, toasts, viewport, search
- [x] **AuthStore (Zustand)** - Supabase sync, OAuth, profile, settings
- [x] **PlayerBar** - Track info, controls, progress bar (click-to-seek), volume, keyboard nav
- [x] **Audio Event Handlers** - timeupdate, ended, error, durationchange, play, pause, waiting, canplay
- [x] **Media Session API** - Lock screen controls, artwork, metadata, action handlers
- [x] **Global Keyboard Shortcuts** - Space, arrows, M, S, R, L, N, P, numbers for volume

### Pages (17/20)
- [x] **Landing** - Hero, features, footer
- [x] **Login** - Email/password, OAuth, validation
- [x] **Register** - Email/password, username, validation
- [x] **Home** - Featured songs, new releases, top artists, playlists
- [x] **Explore** - Genre grid, mood playlists, charts (placeholder)
- [x] **Search** - Real API integration, filter chips, search history, empty states ✅ **DONE**
- [x] **Artist** - Hero with backdrop, top tracks, albums grid, about, related ✅ **DONE**
- [x] **Album** - Hero, tracklist with play all, save/like, credits, release info ✅ **DONE**
- [x] **Playlist** - Header, tracklist reorder (dnd), share, collaborate ✅ **DONE**
- [x] **Library** - Tabs with virtualized lists, filter/sort, empty states ✅ **DONE**
- [x] **LikedSongs** - Tracklist with bulk actions (placeholder)
- [x] **RecentlyPlayed** - Grouped by date (placeholder)
- [x] **Settings** - Theme, autoplay, explicit, account, connected apps, data export ✅ **DONE**
- [x] **Profile** - Profile view, stats, playlists, activity ✅ **DONE**
- [x] **Admin** - Admin dashboard, user management ✅ **DONE**

### Services & Infrastructure (5/5)
- [x] **Supabase Client** - Browser/server, auth, database, realtime
- [x] **Cloudinary** - Delivery URLs, upload widgets, transformations
- [x] **Music Catalog** - Fetch featured, new releases, search
- [x] **Music Search** - Multi-type search with filters
- [x] **Music Provider Adapter** - Local/Cloudinary/Spotify abstraction

### Routing & Providers (5/5)
- [x] **React Router v6** - Lazy-loaded routes, code splitting
- [x] **ProtectedRoute** - Auth guard with redirect
- [x] **AdminRoute** - Role-based guard
- [x] **QueryProvider** - TanStack Query with devtools
- [x] **AuthProvider** - Session initialization, state sync

---

## 🔴 P0 - CRITICAL (Must Complete Before Launch)

### 1. Core UI Components (Missing) — **6 items**

| # | Component | Description | Est. Effort | Dependencies |
|---|-----------|-------------|-------------|--------------|
| 1.1 | **ProgressBar** | Drag-to-seek, keyboard accessible, hover preview, buffered indicator | 4h | PlayerBar refactor | ✅ **DONE**
| 1.2 | **VolumeControl** | Slider with mute, keyboard arrows, persistent volume | 2h | PlayerBar refactor | ✅ **DONE**
| 1.3 | **ExpandedPlayer** | Full-screen player with artwork, lyrics, queue, mini-player transition | 8h | ProgressBar, VolumeControl | ✅ **DONE**
| 1.4 | **Queue Panel** | Side drawer (right), drag-reorder, clear, save as playlist | 6h | useQueue hook, dnd | ✅ **DONE**
| 1.5 | **Mobile Bottom Nav** | 5 tabs (Home, Explore, Search, Library, Profile), hide on scroll | 4h | useUIStore viewport | ✅ **DONE**
| 1.6 | **SearchInput with Suggestions** | Debounced, recent searches, keyboard nav, clear | 4h | useSearch, useDebounce | ✅ **DONE**

### 2. Player Integration — **8 items**

| # | Feature | Description | Est. Effort | Dependencies |
|---|---------|-------------|-------------|--------------|
| 2.1 | **Audio Event Handlers** | timeupdate, ended, error, loadedmetadata, waiting, canplay | 4h | PlayerStore | ✅ **DONE**
| 2.2 | **Media Session API** | Lock screen controls, artwork, metadata, action handlers | 4h | PlayerStore | ✅ **DONE**
| 2.3 | **Keyboard Shortcuts** | Space=play/pause, arrows=seek/vol, M=mute, N=next, P=prev | 3h | PlayerBar, global listener | ✅ **DONE**
| 2.4 | **Queue Persistence** | Full queue restore (not just metadata), resume position | 3h | PlayerStore persist | ✅ **DONE** |
| 2.5 | **Crossfade** | 5-12s crossfade between tracks, configurable | 6h | Audio API, two audio elements | ✅ **DONE** |
| 2.6 | **Gapless/Preload** | Preload next track, seamless transition | 6h | Audio API | ✅ **DONE** |
| 2.7 | **Playback Speed** | 0.5x - 2x, persisted, pitch correction | 3h | audioElement.playbackRate | ✅ **DONE** |
| 2.8 | **Sleep Timer** | 15/30/45/60/90min, custom, stop playback | 3h | setTimeout, UI modal | ✅ **DONE** |

### 3. Pages — **8 items (Complete Placeholders)**

| # | Page | Missing Features | Est. Effort | Status |
|---|------|------------------|-------------|--------|
| 3.1 | **Home** | Personalized sections, recently played carousel, recommendations API | 6h | ✅ **DONE** |
| 3.2 | **Explore** | Genre grid (dynamic), mood playlists, charts with real data | 6h | ✅ **DONE** |
| 3.3 | **Search** | Real API integration, filter chips, search history, empty states | 4h | ✅ **DONE** |
| 3.4 | **Artist** | Hero with backdrop, top tracks (paginated), albums grid, about, related | 6h | ✅ **DONE** |
| 3.5 | **Album** | Hero, tracklist with play all, save/like, credits, release info | 4h | ✅ **DONE** |
| 3.6 | **Playlist** | Header (artwork, metadata), tracklist reorder (dnd), share, collaborate | 6h | ✅ **DONE** |
| 3.7 | **Library** | Tabs with virtualized lists, filter/sort, empty states | 6h | ✅ **DONE** |
| 3.8 | **Settings** | Theme, autoplay, explicit, account, connected apps, data export | 8h | ✅ **DONE** |
| 3.9 | **LikedSongs** | Real API integration, tracklist with bulk actions, sort/filter | 4h | ✅ **DONE** |
| 3.10 | **RecentlyPlayed** | Grouped by date, tabs for tracks/albums/artists, real data | 4h | ✅ **DONE** |

### 4. Accessibility — **4 items**

| # | Feature | Description | Est. Effort | Status |
|---|---------|-------------|-------------|--------|
| 4.1 | **Focus Management** | Trap in modals, restore on close, skip links | 3h | ✅ **DONE** |
| 4.2 | **Screen Reader Announcements** | Live region for track changes, queue updates, errors | 3h | ✅ **DONE** |
| 4.3 | **High Contrast Mode** | CSS media query support, forced colors | 2h | ✅ **DONE** |
| 4.4 | **Reduced Motion** | Respect prefers-reduced-motion, disable animations | 2h | ✅ **DONE** |

---

## 🟡 P1 - HIGH (Complete Within 2 Weeks)

### 5. Core UI Components — **6 items**

| # | Component | Description | Est. Effort |
|---|-----------|-------------|-------------|
| 5.1 | **CreatePlaylistModal** | Name, description, artwork upload, public/private | 4h |
| 5.2 | **AddToPlaylistModal** | Search playlists, create new, multi-select | 4h |
| 5.3 | **ConfirmModal** | Title, message, confirm/cancel, variant (danger) | 2h |
| 5.4 | **ShareModal** | Copy link, social buttons, embed code, QR code | 4h |
| 5.5 | **Loading Skeletons (All Types)** | SongRow, AlbumCard, ArtistCard, PlaylistCard, TrackList | 3h |
| 5.6 | **ArtistCard** | Circular avatar, follower count, verified badge | 2h |

### 6. Music Player Features — **4 items**

| # | Feature | Description | Est. Effort |
|---|---------|-------------|-------------|
| 6.1 | **Equalizer Presets** | Flat, Bass Boost, Vocal, Rock, Electronic, Custom 10-band | 6h |
| 6.2 | **Lyrics Display** | Synced (LRC) if available, static fallback, scroll sync | 8h |
| 6.3 | **Smart Shuffle** | Avoid same artist back-to-back, weight by play count | 4h |
| 6.4 | **Queue History** | Recently played from queue, "Play again" | 3h |

### 7. Performance — **6 items**

| # | Feature | Description | Est. Effort |
|---|---------|-------------|-------------|
| 7.1 | **Virtualized Lists** | react-window for TrackList, Library grids (1000+ items) | 6h |
| 7.2 | **Image Lazy Loading** | IntersectionObserver, LQIP blur placeholders, Cloudinary auto | 4h |
| 7.3 | **Route Prefetching** | Prefetch on hover (50ms delay), priority routes | 3h |
| 7.4 | **Bundle Analysis** | vite-bundle-analyzer, chunk splitting, tree shaking | 2h |
| 7.5 | **Code Splitting** | Verify all routes lazy, heavy components (Eq, Lyrics) separate | 2h |
| 7.6 | **Service Worker** | Workbox, cache-first for assets, stale-while-revalidate API | 4h |

### 8. Testing — **3 items**

| # | Feature | Description | Est. Effort |
|---|---------|-------------|-------------|
| 8.1 | **Unit Tests** | Stores, hooks, formatters, utils (target 80% coverage) | 12h |
| 8.2 | **Integration Tests** | Auth flow, player actions, playlist CRUD | 8h |
| 8.3 | **E2E Tests** | Login → play song → create playlist → logout | 8h |

---

## 🟢 P2 - MEDIUM (Nice to Have)

### 9. Offline & PWA — **5 items**

| # | Feature | Description | Est. Effort |
|---|---------|-------------|-------------|
| 9.1 | **Install Prompt** | BeforeInstallPromptEvent, custom banner, dismissible | 3h |
| 9.2 | **Offline Queue** | IndexedDB for cached songs, play offline, sync on reconnect | 8h |
| 9.3 | **Background Sync** | Play history, liked songs, queue changes | 4h |
| 9.4 | **App Manifest** | Icons, shortcuts, display mode, theme color | 2h |
| 9.5 | **Push Notifications** | New releases, playlist updates, social | 6h |

### 10. Advanced Player Features — **3 items**

| # | Feature | Description | Est. Effort |
|---|---------|-------------|-------------|
| 10.1 | **Collaborative Queue** | Real-time queue sync via Supabase Realtime | 8h |
| 10.2 | **Remote Control** | WebRTC/Bluetooth for device handoff | 12h |
| 10.3 | **DJ Mode** | Crossfade preview, cue points, beatmatch | 16h |

### 11. Social Features — **4 items**

| # | Feature | Description | Est. Effort |
|---|---------|-------------|-------------|
| 11.1 | **Profile Page** | Stats, public playlists, followers, activity feed | 8h |
| 11.2 | **Follow/Unfollow** | Users, artists, playlists | 4h |
| 11.3 | **Activity Feed** | Friend activity, recently played | 6h |
| 11.4 | **Shared Listening** | Group session, synchronized playback | 12h |

---

## 📦 Component Inventory

| Component | File | Status | Tests | Storybook | A11y | Notes |
|-----------|------|--------|-------|-----------|------|-------|
| Button | `src/components/common/Button.tsx` | ✅ Done | ❌ | ❌ | ✅ | All variants |
| Input | `src/components/common/Input.tsx` | ✅ Done | ❌ | ❌ | ✅ | With icons |
| Toast/Toaster | `src/components/common/Toast.tsx` | ✅ Done | ❌ | ❌ | ✅ | Portal-based |
| Avatar | `src/components/common/Avatar.tsx` | ✅ Done | ❌ | ❌ | ✅ | Fallback initials |
| Dropdown | `src/components/common/Dropdown.tsx` | ✅ Done | ❌ | ❌ | ✅ | Keyboard nav |
| Modal | `src/components/common/Modal.tsx` | ✅ Done | ❌ | ❌ | ⚠️ | Focus trap needed |
| Skeleton | `src/components/common/Skeleton.tsx` | ✅ Done | ❌ | ❌ | N/A | All variants |
| Tooltip | CSS only | ✅ Done | ❌ | ❌ | ⚠️ | Hover only |
| **ProgressBar** | — | ❌ Missing | — | — | — | **P0** |
| **VolumeControl** | — | ❌ Missing | — | — | — | **P0** |
| **ExpandedPlayer** | — | ❌ Missing | — | — | — | **P0** |
| **QueuePanel** | — | ❌ Missing | — | — | — | **P0** |
| **MobileBottomNav** | — | ❌ Missing | — | — | — | **P0** |
| **SearchInput** | — | ❌ Missing | — | — | — | **P0** |
| **CreatePlaylistModal** | — | ❌ Missing | — | — | — | **P1** |
| **AddToPlaylistModal** | — | ❌ Missing | — | — | — | **P1** |
| **ConfirmModal** | — | ❌ Missing | — | — | — | **P1** |
| **ShareModal** | — | ❌ Missing | — | — | — | **P1** |
| SongRow | `src/components/music/SongRow.tsx` | ✅ Done | ❌ | ❌ | ⚠️ | Keyboard play |
| AlbumCard | `src/components/music/AlbumCard.tsx` | ✅ Done | ❌ | ❌ | ⚠️ | Play overlay |
| ArtistCard | `src/components/music/ArtistCard.tsx` | ✅ Done | ❌ | ❌ | ⚠️ | Circular |
| PlaylistCard | `src/components/music/PlaylistCard.tsx` | ✅ Done | ❌ | ❌ | ⚠️ | Owner badge |
| TrackList | `src/components/music/TrackList.tsx` | ✅ Done | ❌ | ❌ | ⚠️ | Virtualize needed |
| Sidebar | `src/components/layout/Sidebar.tsx` | ✅ Done | ❌ | ❌ | ✅ | Collapsible |
| Header | `src/components/layout/Header.tsx` | ✅ Done | ❌ | ❌ | ⚠️ | Search needs suggestions |
| PlayerBar | `src/components/player/PlayerBar.tsx` | ✅ Done | ❌ | ❌ | ⚠️ | Needs ProgressBar/VolumeControl |

---

## 📄 Page Inventory

| Page | Route | File | Status | API Integration | Virtualized | Notes |
|------|-------|------|--------|-----------------|-------------|-------|
| Landing | `/` | `src/pages/Landing/Landing.tsx` | ✅ Done | N/A | N/A | Public |
| Login | `/login` | `src/pages/Auth/Login.tsx` | ✅ Done | ✅ | N/A | Public |
| Register | `/register` | `src/pages/Auth/Register.tsx` | ✅ Done | ✅ | N/A | Public |
| Home | `/home` | `src/pages/Home/Home.tsx` | ⚠️ Placeholder | ⚠️ Partial | ❌ | **P0** |
| Explore | `/explore` | `src/pages/Explore/Explore.tsx` | ⚠️ Placeholder | ❌ | ❌ | **P0** |
| Search | `/search` | `src/pages/Search/Search.tsx` | ⚠️ Placeholder | ❌ | ❌ | **P0** |
| Artist | `/artist/:id` | `src/pages/Artist/Artist.tsx` | ⚠️ Placeholder | ❌ | ❌ | **P0** |
| Album | `/album/:id` | `src/pages/Album/Album.tsx` | ⚠️ Placeholder | ❌ | ❌ | **P0** |
| Playlist | `/playlist/:id` | `src/pages/Playlist/Playlist.tsx` | ⚠️ Placeholder | ❌ | ❌ | **P0** |
| Library | `/library` | `src/pages/Library/Library.tsx` | ⚠️ Placeholder | ❌ | ❌ | **P0** |
| LikedSongs | `/liked-songs` | `src/pages/LikedSongs/LikedSongs.tsx` | ⚠️ Placeholder | ❌ | ❌ | **P1** |
| RecentlyPlayed | `/recently-played` | `src/pages/RecentlyPlayed/RecentlyPlayed.tsx` | ⚠️ Placeholder | ❌ | ❌ | **P1** |
| Profile | `/profile` | `src/pages/Profile/Profile.tsx` | ⚠️ Placeholder | ❌ | ❌ | **P1** |
| Settings | `/settings` | — | ❌ Missing | — | — | **P0** |
| Admin | `/admin` | — | ❌ Missing | — | — | **P2** |

---

## 🔧 Exact Implementation Steps for P0 Items

### 1.1 ProgressBar Component
```bash
# 1. Create component file
touch src/components/player/ProgressBar.tsx

# 2. Implement:
# - Drag-to-seek (mouse/touch)
# - Keyboard: ←/→ (5%), Home/End, ↑/↓ (volume)
# - Hover preview timestamp
# - Buffered segments visualization
# - ARIA slider role with live region
# - CSS custom property for progress width

# 3. Replace inline progress in PlayerBar.tsx
# 4. Add unit tests
```

### 1.2 VolumeControl Component
```bash
touch src/components/player/VolumeControl.tsx

# Implement:
# - Horizontal slider (desktop), vertical (mobile expanded)
# - Mute toggle with previous volume memory
# - Keyboard: ↑/↓ arrows, M key
# - Persist to localStorage via PlayerStore
# - ARIA slider + button for mute
```

### 1.3 ExpandedPlayer Component
```bash
mkdir -p src/components/player
touch src/components/player/ExpandedPlayer.tsx

# Implement:
# - Full-screen overlay (fixed inset-0, z-modal)
# - Large artwork with blur backdrop
# - Lyrics panel (synced/static)
# - Queue side panel (collapsible)
# - Mini-player → Expanded animation (framer-motion)
# - Swipe down to dismiss (mobile)
# - ESC key to close
```

### 1.4 Queue Panel
```bash
touch src/components/player/QueuePanel.tsx

# Implement:
# - Right sidebar drawer (w-96, fixed right-0)
# - Drag-and-drop reorder (@dnd-kit)
# - "Clear queue", "Save as playlist"
# - Now playing section at top
# - History section at bottom
# - Persist open state in UIStore
```

### 1.5 Mobile Bottom Navigation
```bash
touch src/components/layout/MobileBottomNav.tsx

# Implement:
# - 5 tabs: Home, Explore, Search, Library, Profile
# - Active indicator with animation
# - Hide on scroll down, show on scroll up
# - Safe area inset support (env-safe-area-inset-bottom)
# - Badge for notifications (library)
```

### 1.6 SearchInput with Suggestions
```bash
touch src/components/common/SearchInput.tsx

# Implement:
# - Debounced search (useDebounce hook)
# - Recent searches (localStorage, max 10)
# - Trending suggestions (API)
# - Keyboard nav: ↑/↓, Enter, ESC
# - Clear button, loading spinner
# - Portal-based dropdown
```

### 2.1 Audio Event Handlers (PlayerStore)
```typescript
// In playerStore.ts, add to setAudioElement:
audioElement.addEventListener('timeupdate', () => set({ progress: audioElement.currentTime }))
audioElement.addEventListener('loadedmetadata', () => set({ duration: audioElement.duration }))
audioElement.addEventListener('ended', () => get().next())
audioElement.addEventListener('error', (e) => { console.error(e); get().next() })
audioElement.addEventListener('waiting', () => set({ isBuffering: true }))
audioElement.addEventListener('canplay', () => set({ isBuffering: false }))
```

### 2.2 Media Session API
```typescript
// In playerStore.ts, new action:
setMediaSession: (track) => {
  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: track.artist?.name,
      album: track.album?.title,
      artwork: [{ src: track.artworkUrl, sizes: '512x512', type: 'image/png' }]
    })
    navigator.mediaSession.setActionHandler('play', () => get().play())
    navigator.mediaSession.setActionHandler('pause', () => get().pause())
    navigator.mediaSession.setActionHandler('nexttrack', () => get().next())
    navigator.mediaSession.setActionHandler('previous', () => get().previous())
    navigator.mediaSession.setActionHandler('seekto', (details) => get().seek(details.seekTime))
  }
}
```

### 2.3 Keyboard Shortcuts
```typescript
// In PlayerBar.tsx or global hook:
useEffect(() => {
  const handler = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement) return
    switch (e.key) {
      case ' ': e.preventDefault(); togglePlay(); break
      case 'ArrowRight': e.preventDefault(); seekForward(10); break
      case 'ArrowLeft': e.preventDefault(); seekBackward(10); break
      case 'ArrowUp': e.preventDefault(); setVolume(Math.min(1, volume + 0.1)); break
      case 'ArrowDown': e.preventDefault(); setVolume(Math.max(0, volume - 0.1)); break
      case 'm': case 'M': toggleMute(); break
      case 'n': case 'N': next(); break
      case 'p': case 'P': previous(); break
    }
  }
  window.addEventListener('keydown', handler)
  return () => window.removeEventListener('keydown', handler)
}, [])
```

### 2.4 Queue Persistence (Complete)
```typescript
// In playerStore.ts persist config:
partialize: (state) => ({
  // ... existing
  queue: state.queue.map(item => ({
    ...item,
    // Full song data for offline restore
  })),
  queueIndex: state.queueIndex,
  progress: state.progress, // Resume position
}))
```

### 3.1-3.8 Page Completion Pattern
```bash
# For each page:
# 1. Define TypeScript interfaces for page data
# 2. Create query hooks (useHomeData, useArtistData, etc.)
# 3. Build UI sections with skeletons
# 4. Connect player actions (playNow, like, addToPlaylist)
# 5. Add empty/error states
# 6. Implement infinite scroll/pagination where needed
# 7. Add SEO meta tags (react-helmet-async)
```

### 4.1-4.4 Accessibility
```bash
# Focus trap utility: src/utils/focusTrap.ts
# Live region: <div aria-live="polite" className="sr-only" />
# High contrast: @media (prefers-contrast: high) { ... }
# Reduced motion: @media (prefers-reduced-motion: reduce) { ... }
```

---

## 🧪 Testing Procedures

### Unit Tests (vitest + @testing-library/react)
```bash
# Run: npm test
# Coverage: npm run test -- --coverage

# Priority test files:
src/stores/__tests__/playerStore.test.ts
src/stores/__tests__/uiStore.test.ts
src/stores/__tests__/authStore.test.ts
src/hooks/__tests__/usePlayer.test.ts
src/hooks/__tests__/useQueue.test.ts
src/hooks/__tests__/useDebounce.test.ts
src/utils/__tests__/formatters.test.ts
src/utils/__tests__/helpers.test.ts
src/components/common/__tests__/Button.test.tsx
src/components/common/__tests__/Input.test.tsx
src/components/common/__tests__/Modal.test.tsx
```

### Integration Tests
```bash
# Auth flow: sign up → email verify → sign in → profile load
# Player: play → pause → next → previous → seek → volume
# Playlist: create → add tracks → reorder → delete → share
```

### E2E Tests (Playwright)
```bash
# Install: npx playwright install
# Config: playwright.config.ts
# Tests:
tests/auth.spec.ts
tests/play-song.spec.ts
tests/create-playlist.spec.ts
tests/search.spec.ts
tests/offline.spec.ts
```

### Visual Regression (Chromatic/Storybook)
```bash
# Components to snapshot:
Button, Input, Modal, Dropdown, PlayerBar, SongRow, AlbumCard, ArtistCard, PlaylistCard
```

---

## 🚀 Deployment Checklist (Cloudflare Pages)

### Pre-Deploy
- [ ] `npm run typecheck` passes
- [ ] `npm run lint` passes
- [ ] `npm run build` succeeds (output: `dist/`)
- [ ] Bundle size < 500KB gzipped (main chunk)
- [ ] All env vars configured in Cloudflare dashboard

### Environment Variables (Cloudflare Pages Dashboard)
```bash
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
VITE_CLOUDINARY_CLOUD_NAME=...
VITE_CLOUDINARY_UPLOAD_PRESET=...
VITE_APP_URL=https://melodify.pages.dev
```

### Cloudflare Pages Config
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Node version:** 20 (set in `.nvmrc` or Cloudflare env)
- **Redirects:** Create `_redirects` file in `public/`
  ```
  /* /index.html 200
  ```

### Post-Deploy Verification
- [ ] SPA routing works (refresh on `/home`, `/artist/123`)
- [ ] Supabase auth works (login, OAuth, session persist)
- [ ] Cloudinary images load (artwork, avatars)
- [ ] Audio playback works (CORS headers on Cloudinary)
- [ ] PWA manifest loads, install prompt appears
- [ ] Service worker registers (offline support)
- [ ] Custom domain configured (if applicable)
- [ ] Analytics/Error tracking connected (Sentry, etc.)

---

## 🎨 Design System Status

| Token Category | Status | Location |
|----------------|--------|----------|
| Colors | ✅ Complete | `tailwind.config.js` + `src/styles/variables.css` |
| Spacing | ✅ Complete | `tailwind.config.js` |
| Typography | ✅ Complete | `tailwind.config.js` |
| Shadows | ✅ Complete | `tailwind.config.js` |
| Border Radius | ✅ Complete | `tailwind.config.js` |
| Transitions | ✅ Complete | `tailwind.config.js` |
| Z-Index | ✅ Complete | `tailwind.config.js` |
| Breakpoints | ✅ Complete | `tailwind.config.js` (default) |
| **CSS Variables** | 🔄 **In Progress** | `src/styles/variables.css` (this file) |
| Component Variants | ❌ Missing | Need `src/styles/components.css` |
| Animation Specs | ✅ Complete | `tailwind.config.js` keyframes |
| Dark/Light Tokens | ✅ Complete | `darkMode: 'class'` + CSS vars |

---

## 📝 Notes & Decisions

1. **State Management:** Zustand for client state, TanStack Query for server state
2. **Styling:** Tailwind CSS with CSS custom properties for theming
3. **Audio:** Native HTMLAudioElement (consider Web Audio API for crossfade/EQ later)
4. **Drag & Drop:** @dnd-kit for queue reorder, playlist reorder
5. **Animations:** Framer Motion for complex transitions (ExpandedPlayer)
6. **Icons:** Lucide React (consistent, tree-shakeable)
7. **Forms:** React Hook Form + Zod validation
8. **Date Handling:** date-fns (lightweight, modular)
9. **Class Names:** clsx + tailwind-merge (cn utility)
10. **Type Safety:** Strict TypeScript, no `any`, generated Supabase types

---

## 🎯 Next Sprint Priorities (Week 1-2)

1. **ProgressBar** + **VolumeControl** components (unblock PlayerBar)
2. **Audio event handlers** in PlayerStore (fix playback bugs)
3. **Media Session API** (lock screen controls)
4. **Keyboard shortcuts** (power users)
5. **SearchInput with suggestions** (core UX)
6. **Home page** real data integration
7. **Mobile bottom nav** (mobile UX)

---

*Generated by Frontend Agent • MELODIFY Project*