# MELODIFY - Cloudinary Integration Guide

## Overview

Cloudinary is the **sole media storage and delivery service** for Melodify. All audio files, artwork, and avatars are stored here. The frontend **never uploads directly to Cloudinary** - only reads delivery URLs.

---

## Folder Structure

```
melodify/
├── audio/
│   ├── songs/           # Audio files: MP3, M4A, OGG, Opus
│   │   ├── track_001.mp3
│   │   ├── track_002.opus
│   │   └── ...
│   └── albums/          # Full album audio (if needed)
├── artwork/
│   ├── albums/          # Album covers (square)
│   │   ├── album_001.jpg
│   │   └── ...
│   ├── artists/         # Artist images (profile + banner)
│   │   ├── artist_001_profile.jpg
│   │   ├── artist_001_banner.jpg
│   │   └── ...
│   └── playlists/       # Playlist covers
│       ├── playlist_001.jpg
│       └── ...
└── avatars/             # User profile pictures
    ├── user_abc123.jpg
    └── ...
```

---

## Public IDs & Delivery URLs

### Naming Convention

```
melodify/audio/songs/{slug_or_uuid}
melodify/artwork/albums/{album_id}
melodify/artwork/artists/{artist_id}_profile
melodify/artwork/artists/{artist_id}_banner
melodify/artwork/playlists/{playlist_id}
melodify/avatars/{user_id}
```

### Delivery URL Patterns

**Audio (with optimization):**
```
https://res.cloudinary.com/{cloud_name}/video/upload/f_auto,q_auto:low,br_128k/melodify/audio/songs/track_001
```

**Images (responsive):**
```
# Album artwork - multiple sizes
https://res.cloudinary.com/{cloud_name}/image/upload/f_auto,q_auto,w_100/melodify/artwork/albums/album_001   # Thumbnail
https://res.cloudinary.com/{cloud_name}/image/upload/f_auto,q_auto,w_300/melodify/artwork/albums/album_001   # Card
https://res.cloudinary.com/{cloud_name}/image/upload/f_auto,q_auto,w_600/melodify/artwork/albums/album_001   # Hero

# Artist profile
https://res.cloudinary.com/{cloud_name}/image/upload/f_auto,q_auto,w_200/melodify/artwork/artists/artist_001_profile

# Artist banner
https://res.cloudinary.com/{cloud_name}/image/upload/f_auto,q_auto,w_1200/melodify/artwork/artists/artist_001_banner

# User avatar
https://res.cloudinary.com/{cloud_name}/image/upload/f_auto,q_auto,w_100,h_100,c_fill,g_face/melodify/avatars/user_abc123
```

---

## Audio Format Strategy

### Recommended Upload Format
| Format | Codec | Bitrate | Use Case |
|--------|-------|---------|----------|
| **Opus** | opus | 128 kbps VBR | **Primary** - Best quality/size, modern browser support |
| **MP3** | mp3 | 192 kbps CBR | Fallback for older browsers |
| **M4A** | AAC | 128 kbps VBR | iOS/Safari optimization |

### Cloudinary Auto-Transcoding
```
f_auto → Serves Opus to Chrome/Firefox/Edge, AAC to Safari, MP3 to legacy
q_auto:low → ~96-128 kbps VBR (perceptually transparent for most)
br_128k → Hard cap at 128 kbps
```

### Browser Support for Opus
- ✅ Chrome 27+
- ✅ Firefox 24+
- ✅ Safari 14+ (iOS 14+, macOS 11+)
- ✅ Edge 79+
- ⚠️ Older Safari: Falls back to AAC/MP3 via `f_auto`

---

## Upload Workflows

### 1. Manual Dashboard Upload (Primary for MVP)
```
1. Go to Cloudinary Dashboard → Media Library
2. Navigate to melodify/audio/songs/
3. Upload audio file(s)
4. Copy public_id (e.g., melodify/audio/songs/my_song)
5. Copy delivery URL (click "Copy URL" → "Video URL")
6. In Melodify Admin Panel: Add Song → paste public_id + metadata
```

### 2. Signed Upload via Edge Function (Future Admin Feature)
```typescript
// supabase/functions/cloudinary-signed-upload/index.ts
import { createClient } from '@supabase/supabase-js'
import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
  cloud_name: Deno.env.get('CLOUDINARY_CLOUD_NAME'),
  api_key: Deno.env.get('CLOUDINARY_API_KEY'),
  api_secret: Deno.env.get('CLOUDINARY_API_SECRET'),
})

export default async function handler(req: Request) {
  const { folder, public_id, resource_type = 'video' } = await req.json()
  
  // Verify admin auth
  const authHeader = req.headers.get('Authorization')
  // ... validate with Supabase
  
  // Generate signed upload params
  const timestamp = Math.floor(Date.now() / 1000)
  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder, public_id, resource_type },
    Deno.env.get('CLOUDINARY_API_SECRET')
  )
  
  return new Response(JSON.stringify({
    signature,
    timestamp,
    api_key: Deno.env.get('CLOUDINARY_API_KEY'),
    cloud_name: Deno.env.get('CLOUDINARY_CLOUD_NAME'),
    folder,
    public_id,
  }))
}
```

**Frontend usage:**
```typescript
// Upload directly from browser to Cloudinary (signed)
const formData = new FormData()
formData.append('file', audioFile)
formData.append('api_key', signedParams.api_key)
formData.append('timestamp', signedParams.timestamp.toString())
formData.append('signature', signedParams.signature)
formData.append('folder', signedParams.folder)
formData.append('public_id', signedParams.public_id)

await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/video/upload`, {
  method: 'POST',
  body: formData,
})
```

---

## Frontend Integration

### Environment Variables (Public)
```env
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_CLOUDINARY_DELIVERY_BASE_URL=https://res.cloudinary.com/your_cloud_name/video/upload
```

### URL Builder Utility
```typescript
// src/services/cloudinary/delivery.ts

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
const BASE_VIDEO = `https://res.cloudinary.com/${CLOUD_NAME}/video/upload`
const BASE_IMAGE = `https://res.cloudinary.com/${CLOUD_NAME}/image/upload`

// Audio delivery with optimization
export function getAudioUrl(publicId: string): string {
  return `${BASE_VIDEO}/f_auto,q_auto:low,br_128k/${publicId}`
}

// Image delivery with transformations
export function getImageUrl(
  publicId: string,
  options: {
    width?: number
    height?: number
    crop?: 'fill' | 'scale' | 'fit' | 'thumb'
    gravity?: 'face' | 'center' | 'auto'
    quality?: 'auto' | 'auto:low' | 'auto:good' | 'auto:best'
    format?: 'auto' | 'webp' | 'avif' | 'jpg' | 'png'
  } = {}
): string {
  const {
    width,
    height,
    crop = 'scale',
    gravity = 'auto',
    quality = 'auto',
    format = 'auto',
  } = options

  const transforms = [
    `f_${format}`,
    `q_${quality}`,
  ]

  if (width) transforms.push(`w_${width}`)
  if (height) transforms.push(`h_${height}`)
  if (crop !== 'scale') transforms.push(`c_${crop}`)
  if (gravity !== 'auto') transforms.push(`g_${gravity}`)

  return `${BASE_IMAGE}/${transforms.join(',')}/${publicId}`
}

// Preset helpers
export const ImagePresets = {
  // Album artwork
  albumThumbnail: (publicId: string) => getImageUrl(publicId, { width: 100, height: 100, crop: 'fill' }),
  albumCard: (publicId: string) => getImageUrl(publicId, { width: 300, height: 300, crop: 'fill' }),
  albumHero: (publicId: string) => getImageUrl(publicId, { width: 600, height: 600, crop: 'limit' }),

  // Artist
  artistProfile: (publicId: string) => getImageUrl(publicId, { width: 200, height: 200, crop: 'fill', gravity: 'face' }),
  artistBanner: (publicId: string) => getImageUrl(publicId, { width: 1200, height: 400, crop: 'fill', gravity: 'center' }),

  // Playlist
  playlistCard: (publicId: string) => getImageUrl(publicId, { width: 300, height: 300, crop: 'fill' }),
  playlistHero: (publicId: string) => getImageUrl(publicId, { width: 600, height: 600, crop: 'limit' }),

  // Avatar
  avatarSmall: (publicId: string) => getImageUrl(publicId, { width: 40, height: 40, crop: 'fill', gravity: 'face' }),
  avatarMedium: (publicId: string) => getImageUrl(publicId, { width: 100, height: 100, crop: 'fill', gravity: 'face' }),
  avatarLarge: (publicId: string) => getImageUrl(publicId, { width: 200, height: 200, crop: 'fill', gravity: 'face' }),
}

// Fallback handling
export function getOptimizedAudioUrl(publicId: string, fallbackFormat = 'mp3'): string {
  // Primary: Auto format with Opus preference
  // Fallback: Direct MP3 if needed
  return `${BASE_VIDEO}/f_auto,q_auto:low,br_128k/${publicId}`
}
```

### React Hook for Audio
```typescript
// src/hooks/useCloudinaryAudio.ts
import { useCallback, useMemo } from 'react'
import { getAudioUrl, getOptimizedAudioUrl } from '@/services/cloudinary/delivery'

interface CloudinaryAudioOptions {
  publicId: string
  preload?: 'none' | 'metadata' | 'auto'
  crossOrigin?: 'anonymous' | 'use-credentials'
}

export function useCloudinaryAudio({ publicId, preload = 'metadata', crossOrigin = 'anonymous' }: CloudinaryAudioOptions) {
  const src = useMemo(() => getAudioUrl(publicId), [publicId])

  const createAudioElement = useCallback(() => {
    const audio = new Audio()
    audio.src = src
    audio.preload = preload
    audio.crossOrigin = crossOrigin
    return audio
  }, [src, preload, crossOrigin])

  return { src, createAudioElement }
}
```

---

## Error Handling

### Common Issues & Solutions

| Issue | Cause | Solution |
|-------|-------|----------|
| **404 Not Found** | Wrong public_id or file deleted | Verify public_id in Cloudinary dashboard; check folder path |
| **CORS Error** | Missing `crossOrigin="anonymous"` | Set `audio.crossOrigin = 'anonymous'` |
| **Playback Stalls** | Large file, slow connection | Use `q_auto:low,br_96k`; enable `preload="metadata"` |
| **Format Not Supported** | Browser doesn't support Opus | `f_auto` handles fallback; test on Safari |
| **Range Requests Fail** | Cloudinary config | Cloudinary supports range requests by default for video |

### Audio Element Error Handling
```typescript
// src/utils/audioErrorHandling.ts
export function handleAudioError(error: MediaError, publicId: string): string {
  switch (error.code) {
    case MediaError.MEDIA_ERR_ABORTED:
      return 'Playback aborted'
    case MediaError.MEDIA_ERR_NETWORK:
      return 'Network error - check connection'
    case MediaError.MEDIA_ERR_DECODE:
      return 'Format not supported - trying fallback...'
    case MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED:
      return 'Audio source not supported'
    default:
      return 'Unknown playback error'
  }
}

// Retry with fallback format
export async function tryFallbackAudio(publicId: string): Promise<string> {
  const formats = [
    'f_auto,q_auto:low,br_128k',  // Auto (Opus/AAC/MP3)
    'f_mp3,q_auto:low,br_128k',   // Force MP3
    'f_m4a,q_auto:low,br_128k',   // Force AAC
  ]
  
  for (const fmt of formats) {
    const url = `https://res.cloudinary.com/${CLOUD_NAME}/video/upload/${fmt}/${publicId}`
    try {
      const response = await fetch(url, { method: 'HEAD' })
      if (response.ok) return url
    } catch {}
  }
  throw new Error('All audio formats failed')
}
```

---

## Admin Panel Integration

### Song Metadata Form
```typescript
// src/pages/Admin/AddSongForm.tsx
interface SongFormData {
  title: string
  artistId: string
  albumId?: string
  cloudinaryPublicId: string  // e.g., "melodify/audio/songs/track_001"
  duration: number            // seconds
  genre?: string
  releaseDate?: string
  trackNumber?: number
  isExplicit: boolean
  licenseName?: string
  attribution?: string
}

// On submit:
// 1. Validate public_id exists in Cloudinary (optional HEAD request)
// 2. Build audio_url using getAudioUrl(publicId)
// 3. Build artwork_url from album/artist artwork
// 4. INSERT into songs table via Supabase (admin only, RLS allows)
```

### Cloudinary Verification (Optional)
```typescript
async function verifyCloudinaryAsset(publicId: string, resourceType: 'video' | 'image' = 'video'): Promise<boolean> {
  const url = `https://res.cloudinary.com/${CLOUD_NAME}/${resourceType}/upload/${publicId}`
  try {
    const response = await fetch(url, { method: 'HEAD' })
    return response.ok
  } catch {
    return false
  }
}
```

---

## Performance Optimization

### 1. Preconnect to Cloudinary
```html
<!-- index.html -->
<link rel="preconnect" href="https://res.cloudinary.com" crossorigin>
<link rel="dns-prefetch" href="https://res.cloudinary.com">
```

### 2. Audio Preloading Strategy
```typescript
// Only preload metadata for next track in queue
const preloadNextTrack = (nextSongId: string) => {
  const audio = new Audio()
  audio.src = getAudioUrl(nextSongId)
  audio.preload = 'metadata'  // Only loads headers, not full file
  audio.crossOrigin = 'anonymous'
}
```

### 3. Image Loading with Blur Placeholder
```typescript
// Using Cloudinary's low-quality placeholder (LQIP)
const getBlurPlaceholder = (publicId: string) => 
  getImageUrl(publicId, { width: 20, quality: 'auto:low', format: 'webp' })

// In component:
<img 
  src={getImageUrl(publicId, { width: 300 })} 
  alt={title}
  style={{ filter: isLoading ? 'blur(20px)' : 'none' }}
/>
```

---

## Monitoring & Alerts

### Cloudinary Dashboard Metrics to Watch
- **Storage Usage** → Alert at 20 GB (80%)
- **Bandwidth Usage** → Alert at 20 GB/month (80%)
- **Transformation Usage** → Alert at 20 GB/month (80%)
- **Failed Requests** → Alert on > 1% error rate

### Custom Usage Tracking (Edge Function)
```typescript
// supabase/functions/monitor-cloudinary/index.ts
// Runs daily via pg_cron or external cron
export default async function handler() {
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/usage`,
    {
      headers: {
        Authorization: `Basic ${btoa(`${API_KEY}:${API_SECRET}`)}`,
      },
    }
  )
  const usage = await response.json()
  
  // Store in Supabase for tracking
  await supabase.from('cloudinary_usage_logs').insert({
    storage_bytes: usage.storage.usage,
    bandwidth_bytes: usage.bandwidth.usage,
    transformations_bytes: usage.transformations.usage,
    recorded_at: new Date().toISOString(),
  })
  
  // Alert if thresholds exceeded
  if (usage.storage.usage > 20 * 1024 ** 3) {
    // Send notification
  }
}
```

---

## Security Checklist

- [ ] **Never** put `CLOUDINARY_API_SECRET` in frontend code
- [ ] **Never** put `CLOUDINARY_API_KEY` in frontend (only in Edge Functions)
- [ ] Frontend only uses **delivery URLs** (public, no auth needed)
- [ ] Signed uploads only via **Edge Functions** with admin verification
- [ ] Cloudinary **upload presets** configured for signed uploads only
- [ ] **CORS** configured on Cloudinary for your domain only
- [ ] **Allowed formats** restricted (audio: mp3, m4a, ogg, opus; images: jpg, png, webp, avif)

---

## Migration Checklist (If Moving Providers)

1. Export all public_ids from `songs` table
2. Download all audio from Cloudinary (or re-upload from source)
3. Upload to new provider with same folder structure
4. Update `audio_url` in `songs` table to new provider URLs
5. Update `getAudioUrl()` utility to new provider
6. Test playback across browsers
7. Update Cloudinary references in codebase

---

*Document Version: 1.0*  
*Last Updated: 2026-12-10*