# MELODIFY - Backend Setup Checklist

## Overview
This checklist tracks all backend setup tasks for MELODIFY, a serverless music streaming app using Supabase + Cloudinary + Cloudflare Pages.

**Status Legend**: ✅ Done | 🔄 In Progress | ⏳ Pending | ❌ Blocked

---

## ✅ COMPLETED: Backend Services (Code Implemented)

All TypeScript services are implemented and ready for deployment:

| Service | File | Status |
|---------|------|--------|
| Supabase Browser/Server Client | `src/services/supabase/client.ts` | ✅ Done |
| Auth Helpers (signup, login, OAuth, password reset) | `src/services/supabase/auth.ts` | ✅ Done |
| Database Queries (50+ typed functions) | `src/services/supabase/database.ts` | ✅ Done |
| Realtime Subscriptions | `src/services/supabase/realtime.ts` | ✅ Done |
| Cloudinary Delivery URLs | `src/services/cloudinary/delivery.ts` | ✅ Done |
| Cloudinary Upload (Edge Function calls) | `src/services/cloudinary/upload.ts` | ✅ Done |
| Music Catalog (domain queries + URL transforms) | `src/services/music/catalog.ts` | ✅ Done |
| Music Search (debounced, multi-type) | `src/services/music/search.ts` | ✅ Done |
| Music Provider Adapter | `src/adapters/musicProviderAdapter.ts` | ✅ Done |
| Database Types (generated from schema) | `src/types/database.ts` | ✅ Done |

---

## ⏳ PENDING: Supabase Project Setup & Migration (P0 - Critical)

### 1. Create Supabase Project
**Priority**: P0 | **Owner**: You | **Time**: 5 min

```bash
# 1. Go to https://supabase.com/dashboard
# 2. Click "New Project"
# 3. Organization: your-org
# 4. Name: melodify
# 5. Database Password: [generate strong password - SAVE THIS]
# 6. Region: closest to users (e.g., US East / EU West)
# 7. Click "Create new project" (takes ~2 minutes)
```

### 2. Run Database Migration
**Priority**: P0 | **Owner**: You | **Time**: 5 min

```bash
# Option A: Via Supabase Dashboard (Recommended)
# 1. Go to SQL Editor in Supabase Dashboard
# 2. Click "New Query"
# 3. Copy ENTIRE contents of supabase/setup.sql (created by this checklist)
# 4. Click "Run"
# 5. Verify: Tables, Views, Functions, RLS all created

# Option B: Via Supabase CLI (if installed)
supabase db push --project-ref YOUR_PROJECT_REF
```

### 3. Verify Migration Success
**Priority**: P0 | **Owner**: You | **Time**: 2 min

Run these verification queries in SQL Editor:

```sql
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
```

**Expected**: 12 tables, 3 views, 6+ functions, 12 tables with RLS, 25+ policies, 6 triggers

---

## ⏳ PENDING: Environment Variables (P0 - Critical)

### 4. Frontend Environment Variables
**Priority**: P0 | **Owner**: You | **Time**: 5 min

Create `.env.local` in project root (or add to Cloudflare Pages environment):

```env
# Supabase (Public - safe for frontend)
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... (anon/public key)

# Cloudinary (Public - safe for frontend)
VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
VITE_CLOUDINARY_DELIVERY_BASE_URL=https://res.cloudinary.com/your-cloud-name/video/upload
```

**Get these from**:
- Supabase Dashboard → Settings → API → Project URL & anon/public key
- Cloudinary Dashboard → Account Details → Cloud Name

### 5. Edge Function Environment Variables (Server Only!)
**Priority**: P0 | **Owner**: You | **Time**: 5 min

In Supabase Dashboard → Edge Functions → Environment Variables:

```env
# Supabase (Service Role - NEVER in frontend!)
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... (service_role key)

# Cloudinary (API Secret - NEVER in frontend!)
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=abcdefghijklmnopqrstuvwxyz123456
```

⚠️ **SECURITY**: Never commit service_role_key or Cloudinary API secret to git!

---

## ⏳ PENDING: Cloudinary Setup (P0 - Critical)

### 6. Create Cloudinary Account & Configure
**Priority**: P0 | **Owner**: You | **Time**: 10 min

```bash
# 1. Sign up at https://cloudinary.com (free tier: 25GB storage, 25GB bandwidth/mo)
# 2. Note your Cloud Name from Dashboard
# 3. Go to Settings → Upload → Upload Presets
# 4. Create upload preset "melodify_signed" with:
#    - Signing Mode: "Signed"
#    - Folder: "melodify/audio/songs" (will be overridden per upload)
# 5. Go to Settings → Security → Restricted media types
#    - Ensure "video" is allowed for audio delivery
```

### 7. Create Folder Structure
**Priority**: P0 | **Owner**: You | **Time**: 2 min

In Cloudinary Media Library, create folders:
```
melodify/
├── audio/
│   └── songs/
├── artwork/
│   ├── albums/
│   ├── artists/
│   └── playlists/
└── avatars/
```

### 8. Configure Delivery Transformations
**Priority**: P1 | **Owner**: You | **Time**: 5 min

The code uses these transformations automatically:
- Audio: `f_auto,q_auto:low,br_128k` (auto format, low quality, 128kbps cap)
- Images: `f_auto,q_auto` (auto format/quality)

Optional: Create named transformations in Cloudinary for consistency:
- `melodify_audio`: `f_auto,q_auto:low,br_128k`
- `melodify_image`: `f_auto,q_auto`

---

## ⏳ PENDING: Edge Functions Deployment (P0 - Critical)

### 9. Create & Deploy Edge Functions
**Priority**: P0 | **Owner**: You | **Time**: 15 min

Create these functions in `supabase/functions/` (you'll need to write them):

```bash
# Function 1: Signed Upload for Cloudinary
# File: supabase/functions/signed-upload/index.ts
# Purpose: Generate signed upload params for frontend → Cloudinary direct upload
# Called by: src/services/cloudinary/upload.ts

# Function 2: Delete Asset
# File: supabase/functions/cloudinary-delete/index.ts
# Purpose: Delete assets from Cloudinary via admin API
# Called by: src/services/cloudinary/upload.ts

# Function 3: Admin Sync (Bulk Import)
# File: supabase/functions/admin-sync/index.ts
# Purpose: Admin-only bulk song/artist/album import
# Called by: Admin panel

# Function 4: Webhook Handler
# File: supabase/functions/webhook-handler/index.ts
# Purpose: Cloudinary upload webhook → auto-create song metadata
# Triggered by: Cloudinary upload notifications

# Function 5: Cleanup Job
# File: supabase/functions/cleanup/index.ts
# Purpose: Scheduled cleanup (old history, expired tokens)
# Triggered by: pg_cron or external scheduler
```

**Deploy each function**:
```bash
# Via Supabase Dashboard:
# 1. Go to Edge Functions → Create new function
# 2. Name: signed-upload (etc.)
# 3. Paste code, add env vars, Deploy

# Via CLI:
supabase functions deploy signed-upload --project-ref YOUR_PROJECT_REF
supabase functions deploy cloudinary-delete --project-ref YOUR_PROJECT_REF
supabase functions deploy admin-sync --project-ref YOUR_PROJECT_REF
supabase functions deploy webhook-handler --project-ref YOUR_PROJECT_REF
supabase functions deploy cleanup --project-ref YOUR_PROJECT_REF
```

### 10. Configure Cloudinary Webhook
**Priority**: P1 | **Owner**: You | **Time**: 5 min

In Cloudinary Dashboard → Settings → Webhooks:
```
Webhook URL: https://YOUR_PROJECT_REF.supabase.co/functions/v1/webhook-handler
Events to notify: 
  - upload (for auto-creating song metadata)
  - delete (for cleanup)
Notification URL: [your webhook-handler URL]
Secret: [generate random secret, add to Edge Function env as CLOUDINARY_WEBHOOK_SECRET]
```

---

## ⏳ PENDING: Authentication Configuration (P0 - Critical)

### 11. Configure Supabase Auth
**Priority**: P0 | **Owner**: You | **Time**: 10 min

In Supabase Dashboard → Authentication → Settings:

**Site URL**: `https://YOUR_CLOUDFLARE_PAGES_URL.pages.dev` (or localhost:5173 for dev)

**Redirect URLs** (add all):
```
http://localhost:5173/auth/callback
http://localhost:5173/reset-password
https://YOUR_CLOUDFLARE_PAGES_URL.pages.dev/auth/callback
https://YOUR_CLOUDFLARE_PAGES_URL.pages.dev/reset-password
https://YOUR_CUSTOM_DOMAIN.com/auth/callback  # if using custom domain
https://YOUR_CUSTOM_DOMAIN.com/reset-password
```

**Email Templates** (optional but recommended):
- Confirm signup: Customize with MELODIFY branding
- Reset password: Customize with MELODIFY branding
- Magic link: Customize with MELODIFY branding

**OAuth Providers** (enable as needed):
- Google: Add Client ID/Secret from Google Cloud Console
- GitHub: Add Client ID/Secret from GitHub Developer Settings

**Password Requirements**:
- Min length: 8
- Require uppercase, lowercase, number: Yes (recommended)

---

## ⏳ PENDING: RLS Policy Testing (P0 - Critical)

### 12. Test RLS with Multiple Accounts
**Priority**: P0 | **Owner**: You | **Time**: 20 min

Create test accounts and verify:

```bash
# Test Account 1: Regular user
# Test Account 2: Regular user  
# Test Account 3: Admin (set is_admin=true in profiles table)
```

**Test Matrix** (verify each passes):

| Table | Owner Read | Owner Write | Other Read | Other Write | Public Read | Admin All |
|-------|------------|-------------|------------|-------------|-------------|-----------|
| profiles | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ |
| artists | ✅ | ❌ | ✅ | ❌ | ✅ | ✅ |
| albums | ✅ | ❌ | ✅ | ❌ | ✅ | ✅ |
| songs | ✅ | ❌ | ✅ | ❌ | ✅ | ✅ |
| playlists | ✅ | ✅ | ✅ (public only) | ❌ | ✅ (public) | ✅ |
| playlist_songs | ✅ | ✅ | ✅ (public playlist) | ❌ | ✅ (public) | ✅ |
| liked_songs | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ |
| saved_albums | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ |
| followed_artists | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ |
| recently_played | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ |
| listening_history | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ |
| user_settings | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ |

**Test Commands** (run in SQL Editor as each test user):
```sql
-- Set auth context for testing (replace with actual user IDs)
SELECT set_config('request.jwt.claims', '{"sub":"USER_ID_1"}', true)::jsonb;

-- Test: Can user1 read their own profile?
SELECT * FROM profiles WHERE id = 'USER_ID_1';

-- Test: Can user1 read user2's profile? (should work - public read)
SELECT * FROM profiles WHERE id = 'USER_ID_2';

-- Test: Can user1 update user2's profile? (should fail)
UPDATE profiles SET bio = 'hacked' WHERE id = 'USER_ID_2';

-- Test: Can user1 read all songs? (should work - public catalog)
SELECT * FROM songs LIMIT 5;

-- Test: Can user1 insert song? (should fail - admin only)
INSERT INTO songs (title, artist_id, cloudinary_public_id, audio_url, duration) 
VALUES ('Test', 'ARTIST_ID', 'test', 'test', 180);

-- Test: Playlist public/private
-- Create private playlist as user1
INSERT INTO playlists (user_id, name, is_public) VALUES ('USER_ID_1', 'Private', false);
-- Try to read as user2 (should fail)
SELECT * FROM playlists WHERE name = 'Private';
```

---

## ⏳ PENDING: Realtime Configuration (P1 - Important)

### 13. Enable Realtime Publications
**Priority**: P1 | **Owner**: You | **Time**: 5 min

In Supabase Dashboard → Realtime → Publications:
```
Enable for tables:
  - playlist_songs (for collaborative playlists)
  - playlists (for live updates)
  - profiles (for live listening activity - optional)
```

**Note**: Free tier allows 200 concurrent connections. Use sparingly.

### 14. Test Realtime Subscriptions
**Priority**: P1 | **Owner**: You | **Time**: 10 min

```javascript
// In browser console on two different accounts:
const channel = supabase.channel('test')
  .on('postgres_changes', { event: '*', schema: 'public', table: 'playlist_songs' }, console.log)
  .subscribe()

// Add song to playlist from account 1
// Verify account 2 receives realtime event
```

---

## ⏳ PENDING: Performance & Monitoring (P1 - Important)

### 15. Database Indexes (Already in Migration)
**Priority**: P1 | **Owner**: Auto | **Time**: Done

All indexes from migration are created. Verify:
```sql
SELECT indexname, tablename FROM pg_indexes 
WHERE schemaname = 'public' ORDER BY tablename;
```

### 16. Connection Pooling
**Priority**: P1 | **Owner**: You | **Time**: 5 min

In Supabase Dashboard → Settings → Database → Connection Pooling:
```
Mode: Transaction (recommended for serverless)
Pool Size: 20 (default)
```

### 17. Supabase Logs & Monitoring
**Priority**: P1 | **Owner**: You | **Time**: 5 min

- Dashboard → Logs: Monitor API errors, slow queries
- Dashboard → Reports: Database size, API usage, Auth usage
- Set up alerts for: DB size > 400MB, API errors > 5%

---

## ⏳ PENDING: Free Tier Management (P1 - Important)

### 18. Implement Cleanup Jobs
**Priority**: P1 | **Owner**: You | **Time**: 10 min (via Edge Function)

The `cleanup` Edge Function should run daily (via pg_cron or external cron):

```sql
-- Schedule in Supabase (SQL Editor):
SELECT cron.schedule(
  'daily-cleanup',
  '0 3 * * *',  -- 3 AM UTC daily
  $$ SELECT net.http_post(
    url := 'https://YOUR_PROJECT_REF.supabase.co/functions/v1/cleanup',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer YOUR_ANON_KEY"}'::jsonb,
    body := '{}'::jsonb
  ) $$
);
```

**Cleanup Logic** (implement in Edge Function):
```typescript
// 1. Trim listening_history: keep last 1000 per user
DELETE FROM listening_history 
WHERE id NOT IN (
  SELECT id FROM listening_history lh2
  WHERE lh2.user_id = listening_history.user_id
  ORDER BY played_at DESC LIMIT 1000
);

// 2. Trim recently_played: already limited to 50 by trigger ✅

// 3. Clean expired auth tokens (handled by Supabase)

// 4. Remove orphaned Cloudinary assets (optional)
```

### 19. Monitor Free Tier Limits
**Priority**: P1 | **Owner**: You | **Time**: Ongoing

| Resource | Free Limit | Warning Threshold | Action |
|----------|------------|-------------------|--------|
| Supabase DB | 500 MB | 400 MB | Archive old history, compress |
| Supabase Auth | 50K MAU | 40K MAU | Plan Pro upgrade ($25/mo) |
| Supabase Realtime | 200 concurrent | 150 | Reduce subscriptions |
| Supabase Edge | 500K invocations/mo | 400K | Cache signed URLs, batch |
| Cloudinary Storage | 25 GB | 20 GB | Delete unused, lower bitrate |
| Cloudinary Bandwidth | 25 GB/mo | 20 GB | Optimize delivery (q_auto:low) |
| Cloudflare Pages | 500 builds/mo | 400 | Build locally, deploy less |

**Dashboard**: Create a simple monitoring page or use Supabase/Cloudinary dashboards.

---

## ⏳ PENDING: Security Hardening (P1 - Important)

### 20. Security Checklist Verification
**Priority**: P1 | **Owner**: You | **Time**: 15 min

- [ ] No service_role_key in frontend code or .env files committed
- [ ] No Cloudinary API_SECRET in frontend
- [ ] All user tables have RLS enabled (12/12)
- [ ] RLS policies tested with 3+ accounts (Step 12)
- [ ] Admin role stored in DB (profiles.is_admin), not frontend
- [ ] Input validation on all forms (Zod schemas in `src/schemas/`)
- [ ] CSP headers via Cloudflare Pages (add in Cloudflare dashboard)
- [ ] HTTPS only (Cloudflare enforces automatically)
- [ ] Supabase Auth redirect URLs configured (Step 11)
- [ ] Environment variables documented (this checklist)

### 21. CSP Headers (Cloudflare Pages)
**Priority**: P1 | **Owner**: You | **Time**: 5 min

In Cloudflare Pages → Settings → Functions → Header Rules:
```
/*  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://res.cloudinary.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://res.cloudinary.com; media-src 'self' https://res.cloudinary.com; connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api.cloudinary.com; font-src 'self' data:; frame-ancestors 'none';
```

---

## ⏳ PENDING: Testing Procedures (P2 - Nice to Have)

### 22. End-to-End Test Scenarios
**Priority**: P2 | **Owner**: You | **Time**: 30 min

**Scenario 1: New User Registration & First Play**
```
1. Visit landing page → Click "Sign Up"
2. Register with email/password → Check email → Confirm
3. Login → Redirected to /home
4. Browse featured songs → Click play
5. Verify: Audio plays, recently_played updated, play_count incremented
6. Like song → Verify liked_songs updated
7. Create playlist → Add songs → Verify playlist_songs
8. Logout → Login again → Verify library persists
```

**Scenario 2: Admin Content Management**
```
1. Set is_admin=true for test user in profiles table
2. Login as admin → Access /admin
3. Upload audio to Cloudinary (manual or via admin panel)
4. Add song metadata in Supabase (artist, album, song)
5. Verify song appears in catalog immediately
6. Test search finds new song
```

**Scenario 3: Collaborative Playlist (Realtime)**
```
1. User A creates public playlist
2. User B opens playlist page
3. User A adds song → User B sees it instantly (realtime)
4. User B reorders → User A sees update
```

**Scenario 4: Free Tier Limits**
```
1. Simulate 1000 listening_history entries for one user
2. Run cleanup job → Verify only 1000 kept
3. Simulate 60 recently_played → Verify only 50 kept (trigger)
```

---

## 📋 Summary: Setup Order

```mermaid
graph TD
    A[Create Supabase Project] --> B[Run supabase/setup.sql]
    B --> C[Configure Supabase Auth]
    C --> D[Create Cloudinary Account]
    D --> E[Set Frontend Env Vars]
    E --> F[Set Edge Function Env Vars]
    F --> G[Deploy Edge Functions]
    G --> H[Configure Cloudinary Webhook]
    H --> I[Test RLS Policies]
    I --> J[Enable Realtime]
    J --> K[Setup Cleanup Cron]
    K --> L[Security Review]
    L --> M[Deploy Frontend to Cloudflare Pages]
```

---

## 📁 Key Files Reference

| File | Purpose |
|------|---------|
| `supabase/setup.sql` | **Complete SQL for fresh Supabase project** (this checklist creates it) |
| `supabase/migrations/001_initial_schema.sql` | Original migration (source for setup.sql) |
| `src/services/supabase/*.ts` | All Supabase client services |
| `src/services/cloudinary/*.ts` | Cloudinary delivery & upload |
| `src/services/music/*.ts` | Music domain logic |
| `src/types/database.ts` | TypeScript types from schema |
| `.env.local` | Frontend environment (create from template) |

---

## 🆘 Troubleshooting

| Issue | Solution |
|-------|----------|
| "Missing Supabase environment variables" | Check `.env.local` has VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY |
| "RLS policy violation" | Verify user is authenticated, check policies in SQL Editor |
| "Audio not playing" | Check Cloudinary public_id in songs table, verify delivery URL works in browser |
| "Edge Function 401/403" | Verify SUPABASE_SERVICE_ROLE_KEY and CLOUDINARY_API_SECRET in Edge Function env |
| "Realtime not working" | Check Realtime publications enabled, verify channel subscription |
| "Build fails on Cloudflare Pages" | Ensure all env vars set in Cloudflare Pages project settings |

---

*Last Updated: 2026-12-14*  
*Version: 1.0*  
*Next Review: After Supabase project creation*