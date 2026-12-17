# MELODIFY - Phase 2 Deployment Steps

## Prerequisites (Complete These First)

### 1. Supabase CLI Login
```bash
npx supabase login
```
This opens a browser for authentication.

### 2. Link Your Project
```bash
npx supabase link --project-ref your-project-ref
```

### 3. Get Your Service Role Key
Go to Supabase Dashboard → Settings → API → Copy `service_role` key (NOT the anon key)

---

## Step 1: Run Database Migration (P0 - Critical)

### Option A: Via Supabase Dashboard (Recommended)
1. Go to: https://supabase.com/dashboard/project/your-project-ref/sql
2. Click "New Query"
3. Copy **ENTIRE** contents of `supabase/setup.sql`
4. Click "Run"
5. Verify success (see verification queries below)

### Option B: Via CLI (After login/link)
```bash
npx supabase db push --project-ref your-project-ref
```

### Verification Queries (Run in SQL Editor)
```sql
-- Check all 12 tables exist
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' ORDER BY table_name;

-- Check views exist
SELECT table_name FROM information_schema.views WHERE table_schema = 'public';

-- Check RPC functions
SELECT proname FROM pg_proc WHERE pronamespace = 'public'::regnamespace;

-- Check RLS enabled (should be 12 tables)
SELECT tablename, rowsecurity FROM pg_tables 
WHERE schemaname = 'public' AND rowsecurity = true;

-- Check policies (should be 25+)
SELECT tablename, policyname FROM pg_policies WHERE schemaname = 'public' ORDER BY tablename;

-- Check triggers
SELECT trigger_name, event_object_table FROM information_schema.triggers WHERE trigger_schema = 'public';
```

**Expected**: 12 tables, 3 views, 6+ functions, 12 tables with RLS, 25+ policies, 6 triggers

---

## Step 2: Configure Environment Variables (P0 - Critical)

### Frontend (.env.local) - Already Created ✅
```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
VITE_CLOUDINARY_DELIVERY_BASE_URL=https://res.cloudinary.com/your-cloud-name/video/upload
```

### Edge Functions (Supabase Dashboard → Edge Functions → Environment Variables)
Add these **secret** variables (NEVER in frontend!):
```env
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key-from-dashboard>
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_WEBHOOK_SECRET=<generate-random-secret>
CRON_SECRET=<generate-random-secret-for-cleanup-job>
```

---

## Step 3: Create Cloudinary Upload Preset (P0 - Critical)

1. Go to: https://cloudinary.com/console/settings/upload
2. Click "Add upload preset"
3. Name: `melodify_signed`
4. Signing Mode: **Signed**
5. Folder: `melodify/audio/songs`
6. Save

### Create Folder Structure in Cloudinary Media Library:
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

---

## Step 4: Deploy Edge Functions (P0 - Critical)

### Via CLI (After login):
```bash
npx supabase functions deploy signed-upload --project-ref your-project-ref
npx supabase functions deploy cloudinary-delete --project-ref your-project-ref
npx supabase functions deploy admin-sync --project-ref your-project-ref
npx supabase functions deploy webhook-handler --project-ref your-project-ref
npx supabase functions deploy cleanup --project-ref your-project-ref
```

### Or Via Dashboard:
1. Go to: https://supabase.com/dashboard/project/your-project-ref/functions
2. For each function (signed-upload, cloudinary-delete, admin-sync, webhook-handler, cleanup):
   - Click "Create new function"
   - Name: function name
   - Copy code from `supabase/functions/<name>/index.ts`
   - Add environment variables
   - Deploy

---

## Step 5: Configure Cloudinary Webhook (P1 - Important)

1. Go to: https://cloudinary.com/console/settings/webhooks
2. Add webhook:
   - **Webhook URL**: `https://your-project-ref.supabase.co/functions/v1/webhook-handler`
   - **Events**: `upload`, `delete`
   - **Secret**: Use the `CLOUDINARY_WEBHOOK_SECRET` from Step 2

---

## Step 6: Configure Supabase Auth (P0 - Critical)

Go to: https://supabase.com/dashboard/project/your-project-ref/auth/settings

### Site URL:
```
https://<your-cloudflare-pages-url>.pages.dev
```
(Use `http://localhost:5173` for local development)

### Redirect URLs (add all):
```
http://localhost:5173/auth/callback
http://localhost:5173/reset-password
https://<your-cloudflare-pages-url>.pages.dev/auth/callback
https://<your-cloudflare-pages-url>.pages.dev/reset-password
```

### Email Templates (Optional):
- Customize "Confirm signup", "Reset password", "Magic link" with MELODIFY branding

### OAuth Providers (Optional):
- Google: Add Client ID/Secret from Google Cloud Console
- GitHub: Add Client ID/Secret from GitHub Developer Settings

---

## Step 7: Test RLS Policies (P0 - Critical)

### Create 3 Test Accounts:
1. Regular user 1
2. Regular user 2
3. Admin (set `is_admin=true` in profiles table after signup)

### Test Matrix (Run in SQL Editor as each user):
```sql
-- Set auth context (replace with actual user IDs)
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
INSERT INTO playlists (user_id, name, is_public) VALUES ('USER_ID_1', 'Private', false);
SELECT * FROM playlists WHERE name = 'Private'; -- As user2 (should fail)
```

---

## Step 8: Enable Realtime (P1 - Important)

Go to: https://supabase.com/dashboard/project/your-project-ref/realtime/publications

Enable for tables:
- `playlist_songs` (collaborative playlists)
- `playlists` (live updates)
- `profiles` (listening activity - optional)

---

## Step 9: Setup Cleanup Cron (P1 - Important)

Run in SQL Editor:
```sql
-- Enable pg_cron extension
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Schedule daily cleanup at 3 AM UTC
SELECT cron.schedule(
  'daily-cleanup',
  '0 3 * * *',
  $$ SELECT net.http_post(
    url := 'https://your-project-ref.supabase.co/functions/v1/cleanup',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer YOUR_ANON_KEY", "x-cron-secret": "YOUR_CRON_SECRET"}'::jsonb,
    body := '{}'::jsonb
  ) $$
);
```

---

## Step 10: Deploy Frontend to Cloudflare Pages (P0 - Critical)

### Option A: Via Cloudflare Dashboard
1. Go to: https://dash.cloudflare.com/pages
2. Click "Create a project" → "Connect to Git"
3. Select your repository
4. Build settings:
   - Framework: Vite
   - Build command: `npm run build`
   - Output directory: `dist`
5. Add environment variables (from .env.local):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_CLOUDINARY_CLOUD_NAME`
   - `VITE_CLOUDINARY_DELIVERY_BASE_URL`
6. Deploy

### Option B: Via Wrangler CLI
```bash
npm run build
npx wrangler pages deploy dist --project-name=melodify
```

---

## Step 11: Configure CSP Headers (P1 - Important)

In Cloudflare Pages → Settings → Functions → Header Rules:
```
/*  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://res.cloudinary.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://res.cloudinary.com; media-src 'self' https://res.cloudinary.com; connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api.cloudinary.com; font-src 'self' data:; frame-ancestors 'none';
```

---

## Step 12: Verify Everything Works

### Test Checklist:
- [ ] Sign up new user → email confirmation → login
- [ ] Browse home page → featured songs load
- [ ] Play a song → audio works, recently_played updates
- [ ] Like a song → heart icon fills, appears in library
- [ ] Create playlist → add songs → reorder
- [ ] Search → results appear with suggestions
- [ ] Artist/Album pages load correctly
- [ ] Admin panel accessible (after setting is_admin=true)
- [ ] Realtime: open playlist on two accounts, add song from one, see on other

---

## Free Tier Monitoring (Ongoing)

| Resource | Free Limit | Warning | Action |
|----------|------------|---------|--------|
| Supabase DB | 500 MB | 400 MB | Archive old history |
| Supabase Auth | 50K MAU | 40K MAU | Plan Pro upgrade ($25/mo) |
| Supabase Realtime | 200 concurrent | 150 | Reduce subscriptions |
| Supabase Edge | 500K inv/mo | 400K | Cache signed URLs |
| Cloudinary Storage | 25 GB | 20 GB | Delete unused, lower bitrate |
| Cloudinary Bandwidth | 25 GB/mo | 20 GB | Optimize delivery (q_auto:low) |
| Cloudflare Pages | 500 builds/mo | 400 | Build locally, deploy less |

---

## Quick Commands Reference

```bash
# Run migration via CLI
npx supabase db push --project-ref your-project-ref

# Deploy all functions
npx supabase functions deploy signed-upload cloudinary-delete admin-sync webhook-handler cleanup --project-ref your-project-ref

# View function logs
npx supabase functions logs signed-upload --project-ref your-project-ref

# Local development
npm run dev

# Production build
npm run build

# Type check
npm run typecheck
```

---

## Support Links

- Supabase Dashboard: https://supabase.com/dashboard/project/your-project-ref
- Cloudinary Console: https://cloudinary.com/console
- Cloudflare Pages: https://dash.cloudflare.com/pages
- Project Repository: (your git repo)