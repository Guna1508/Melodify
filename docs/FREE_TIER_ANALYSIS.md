# MELODIFY - Free Tier Analysis & Limitations

## Executive Summary

All selected services offer generous free tiers suitable for development and small-scale production. However, **none are unlimited** - plan for growth and monitor usage.

---

## 1. Supabase (Primary Backend)

### Free Tier Limits (as of 2026)
| Resource | Limit | Notes |
|----------|-------|-------|
| **Database Storage** | 500 MB | PostgreSQL data only (no audio files) |
| **Database Rows** | ~2M rows estimated | Depends on row size |
| **File Storage** | 1 GB | For avatars, playlist covers (not audio) |
| **Bandwidth (DB)** | 5 GB/month | API responses |
| **Auth Users (MAU)** | 50,000 | Monthly Active Users |
| **Auth Providers** | Email, OAuth (Google, GitHub, etc.) | |
| **Edge Functions** | 500,000 invocations/month | 2M CPU seconds/month |
| **Realtime** | 200 concurrent connections | 1M messages/day |
| **Backups** | 7 days | Point-in-time recovery |
| **Project Pause** | After 7 days inactivity | Auto-pauses, wakes on request |

### Melodify Usage Estimates
```
Per User (typical):
- Profile: ~2 KB
- 5 playlists × 50 songs: ~500 rows playlist_songs
- 100 liked songs: 100 rows
- 10 saved albums: 10 rows
- 20 followed artists: 20 rows
- 500 history entries: 500 rows
- Settings: 1 row
≈ 1,100 rows/user + ~10 KB data

500 MB DB ≈ 50,000 users (before optimization)
50K MAU auth limit reached first
```

### Mitigation Strategies
1. **Archive old listening_history** to cold storage (Edge Function cron)
2. **Limit recently_played** to 50 (already implemented via trigger)
3. **Compress playlist_songs** - store only song_id + position
4. **Monitor**: Set up Supabase alerts at 80% usage

### Upgrade Path
- **Pro Plan**: $25/month - 8GB DB, 100GB bandwidth, 100K MAU, no pause
- **Team Plan**: $599/month - 50GB DB, 250GB bandwidth, 1M MAU

---

## 2. Cloudinary (Media Delivery)

### Free Tier Limits (as of 2026)
| Resource | Limit | Notes |
|----------|-------|-------|
| **Storage** | 25 GB | All media (audio + images) |
| **Bandwidth** | 25 GB/month | Delivery to users |
| **Transformations** | 25 GB/month | On-the-fly processing |
| **Admin API** | 500 calls/hour | Upload, delete, manage |
| **Upload API** | Unlimited (signed) | Direct signed uploads |

### Audio Storage Calculations
```
Typical song: 3-5 min at 128 kbps = 3-5 MB
At 192 kbps = 5-7 MB
At 320 kbps = 8-12 MB

25 GB storage ≈ 3,500-8,000 songs (at 128-192 kbps)

Bandwidth: 25 GB/month
- 1,000 users × 1 hr/day × 128 kbps = ~4.5 GB/month
- 5,000 users × 1 hr/day = ~22.5 GB/month
```

### Optimization for Free Tier
```typescript
// Delivery URL with aggressive optimization
const audioUrl = `https://res.cloudinary.com/${cloudName}/video/upload/
  f_auto,          // Auto format (Opus/AAC/MP3 per browser)
  q_auto:low,      // ~96-128 kbps VBR (good quality, small size)
  br_128k,         // Max 128 kbps bitrate
  ${publicId}`;

// For images: f_auto,q_auto,w_400 (responsive sizes)
```

### Mitigation Strategies
1. **Encode at 128 kbps Opus** - Best quality/size ratio
2. **Use `f_auto,q_auto:low`** - Browser gets optimal format
3. **Pre-generate artwork variants** - Thumbnail, medium, large
4. **Cloudflare caching** - Cloudflare Pages caches Cloudinary responses
5. **Monitor**: Cloudinary dashboard alerts

### Upgrade Path
- **Plus**: $89/month - 225 GB storage, 225 GB bandwidth
- **Advanced**: $224/month - 600 GB storage, 600 GB bandwidth

---

## 3. Cloudflare Pages (Frontend Hosting)

### Free Tier Limits (as of 2026)
| Resource | Limit | Notes |
|----------|-------|-------|
| **Sites** | Unlimited | |
| **Builds/month** | 500 | CI/CD builds |
| **Build minutes** | 500/month | ~8 hours |
| **Bandwidth** | Unlimited | ✅ Major advantage |
| **Requests** | Unlimited | ✅ |
| **Edge Functions** | 100K requests/day | Workers (if needed) |
| **KV Storage** | 1 GB | If using Workers KV |
| **Custom Domains** | Unlimited | |
| **SSL** | Automatic | |

### Melodify Fit
- **Perfect for React SPA**: Static hosting + unlimited bandwidth
- **Build minutes**: `npm run build` ~2-3 min → ~200 builds/month capacity
- **No bandwidth costs** for audio (served from Cloudinary, not Pages)

### Mitigation
- Build locally, push only production builds
- Use preview deployments sparingly

---

## 4. GitHub (Source Control + CI)

### Free Tier Limits
| Resource | Limit |
|----------|-------|
| **Repositories** | Unlimited (public & private) |
| **Collaborators** | Unlimited |
| **Actions Minutes** | 2,000/month (private repos) |
| **Packages Storage** | 500 MB |
| **Codespaces** | 60 hours/month |

### Melodify Usage
- CI: Lint + TypeCheck + Test ~5 min
- 2,000 min = 400 CI runs/month → sufficient

---

## 5. Open-Source Music Providers (Optional)

### Jamendo
- **API**: Free for non-commercial, paid for commercial
- **Streaming**: Allows direct streaming via their URLs
- **Attribution**: Required (artist, track, license)
- **Catalog**: ~600K tracks, mostly indie/electronic

### Free Music Archive (FMA)
- **API**: Limited/Deprecated - check current status
- **License**: CC-BY, CC-BY-SA, etc. - attribution required
- **Streaming**: Direct MP3 links available

### Internet Archive
- **API**: Open, generous
- **Content**: Live recordings, 78rpm, netlabels
- **Quality**: Variable
- **Attribution**: Required per item

### Pixabay Music
- **API**: Free tier (200 requests/day)
- **License**: Pixabay License (free commercial use, no attribution required but appreciated)
- **Catalog**: ~10K tracks

### Openverse (WordPress)
- **API**: Open, no key required
- **Content**: CC-licensed audio from multiple sources
- **Attribution**: Provided in API response

---

## 6. Cost Projection Scenarios

### Scenario A: Development / Personal Use
| Service | Monthly Cost |
|---------|-------------|
| Supabase | Free |
| Cloudinary | Free |
| Cloudflare Pages | Free |
| GitHub | Free |
| **Total** | **$0** |

### Scenario B: 1,000 Active Users
| Service | Usage | Cost |
|---------|-------|------|
| Supabase | ~10K MAU, 2GB DB | Free (Pro at 50K MAU) |
| Cloudinary | ~5 GB bandwidth, 10 GB storage | Free |
| Cloudflare Pages | Unlimited | Free |
| **Total** | | **$0** |

### Scenario C: 10,000 Active Users
| Service | Usage | Cost |
|---------|-------|------|
| Supabase | ~100K MAU (over 50K limit) | $25/mo (Pro) |
| Cloudinary | ~50 GB bandwidth (over 25 GB) | $89/mo (Plus) |
| Cloudflare Pages | Unlimited | Free |
| **Total** | | **~$114/mo** |

### Scenario D: 50,000 Active Users
| Service | Usage | Cost |
|---------|-------|------|
| Supabase | 500K MAU | $599/mo (Team) |
| Cloudinary | 250 GB bandwidth | $224/mo (Advanced) |
| Cloudflare Pages | Unlimited | Free |
| **Total** | | **~$823/mo** |

---

## 7. Inactivity & Recovery

### Supabase Project Pause
- **Trigger**: 7 days of no database/API activity
- **Effect**: Project pauses, subsequent requests wake it (10-30 sec cold start)
- **Recovery**: Automatic on first request, or manual "Resume" in dashboard
- **Prevention**: 
  - Cron job (Edge Function) pinging DB daily
  - Or accept cold start (acceptable for personal/small projects)

### Cloudinary
- No auto-pause for inactive accounts
- Account deletion after 1 year total inactivity

### Cloudflare Pages
- No auto-pause
- Sites persist indefinitely

---

## 8. Recommended Monitoring Setup

### Supabase Alerts (Dashboard > Settings > Alerts)
- Database size > 400 MB (80%)
- API requests > 4M/month (80%)
- MAU > 40K (80%)
- Edge Function invocations > 400K/month

### Cloudinary Alerts (Dashboard > Settings > Notifications)
- Storage > 20 GB (80%)
- Bandwidth > 20 GB/month (80%)
- Transformation quota > 20 GB/month

### Custom Monitoring (Edge Function)
```typescript
// Daily cron to check usage and log
// supabase/functions/monitor-usage/index.ts
export default async function handler() {
  const { data: dbSize } = await supabase.rpc('get_db_size');
  const { data: cloudinaryUsage } = await fetchCloudinaryUsage();
  
  // Log to Supabase table or send alert if thresholds exceeded
}
```

---

## 9. Architecture Decisions Based on Free Tiers

| Decision | Rationale |
|----------|-----------|
| **Audio in Cloudinary, not Supabase Storage** | Supabase 1GB file storage too small; Cloudinary 25GB + optimized delivery |
| **No Supabase Realtime for player sync** | 200 concurrent limit; use polling or local state |
| **Edge Functions for admin uploads only** | 500K invocations sufficient for manual admin ops |
| **Client-side search with DB indexes** | Avoids full-text search costs; PostgreSQL GIN index efficient |
| **Cloudflare Pages for frontend** | Unlimited bandwidth critical for SPA assets |
| **Optimistic UI updates** | Reduces perceived latency, fewer API calls |
| **Local queue + server sync** | Minimizes Supabase writes for playback events |

---

## 10. Emergency Procedures

### If Supabase Pauses
1. Visit Supabase Dashboard → Click "Resume Project"
2. Wait 10-30 seconds
3. Application recovers automatically

### If Cloudinary Bandwidth Exceeded
1. Enable `q_auto:low` and `br_96k` for more aggressive compression
2. Serve lower quality to free users, higher to premium (future)
3. Implement client-side caching of recently played

### If Database Near Limit
1. Run cleanup: `DELETE FROM listening_history WHERE played_at < NOW() - INTERVAL '1 year'`
2. Archive to CSV/JSON in Cloudinary (as backup)
3. Consider Supabase Pro upgrade

---

## 11. Conclusion

**Free tiers are sufficient for:**
- Development & testing
- Personal use
- Small communities (< 5K active users)
- MVP / Beta launch

**Plan for paid upgrades when:**
- MAU > 40K (Supabase)
- Bandwidth > 20 GB/month (Cloudinary)
- Need guaranteed uptime / SLA

**Key Principle**: Build for free tier first, monitor usage, upgrade only when metrics demand it.

---

*Document Version: 1.0*  
*Last Updated: 2026-12-10*  
*Sources: Supabase, Cloudinary, Cloudflare pricing pages (checked 2026-12-10)*