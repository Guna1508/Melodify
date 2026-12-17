/**
 * Direct browser-to-Cloudinary upload, signed by the `signed-upload` Edge Function.
 */

import { getSupabaseBrowserClient } from '@/services/supabase/client'

export type MediaKind = 'audio' | 'image'

export interface UploadedMedia {
  publicId: string
  url: string
  /** seconds, audio only */
  duration?: number
}

const MAX_MB: Record<MediaKind, number> = { audio: 100, image: 10 }
// Cloudinary stores audio under its "video" resource type
const RESOURCE_TYPE = { audio: 'video', image: 'image' } as const

// On localhost the dev server runs the functions itself (devFunctions.ts)
async function callDevFunction<T>(name: string, body: object): Promise<T> {
  const { data } = await getSupabaseBrowserClient().auth.getSession()
  const res = await fetch(`/dev-functions/${name}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${data.session?.access_token ?? ''}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const json = await res.json().catch(() => null)
  if (!res.ok) throw new Error(json?.error || `Upload server failed (${res.status})`)
  return json as T
}

async function callFunction<T>(name: string, body: object): Promise<T> {
  if (import.meta.env.DEV) return callDevFunction<T>(name, body)

  // invoke() sends the signed-in user's token, which the function checks
  const { data, error } = await getSupabaseBrowserClient().functions.invoke(name, { body })
  if (error) {
    const detail = await error.context?.json?.().catch(() => null)
    throw new Error(detail?.error || `Upload server "${name}" is not available. Is it deployed?`)
  }
  return data as T
}

export async function uploadMedia(
  file: File,
  kind: MediaKind,
  onProgress?: (percent: number) => void
): Promise<UploadedMedia> {
  if (file.size > MAX_MB[kind] * 1024 * 1024) {
    throw new Error(`${file.name} is larger than ${MAX_MB[kind]} MB`)
  }

  const signed = await callFunction<{
    cloudName: string
    apiKey: string
    timestamp: number
    signature: string
    publicId: string
    allowedFormats: string
  }>('signed-upload', { kind })

  const form = new FormData()
  form.append('file', file)
  form.append('api_key', signed.apiKey)
  form.append('timestamp', String(signed.timestamp))
  form.append('signature', signed.signature)
  form.append('public_id', signed.publicId)
  form.append('allowed_formats', signed.allowedFormats)

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100))
    }
    xhr.onload = () => {
      let res: any
      try {
        res = JSON.parse(xhr.responseText)
      } catch {
        return reject(new Error(`Upload failed (${xhr.status})`))
      }
      if (xhr.status >= 300) return reject(new Error(res.error?.message || 'Upload failed'))
      resolve({ publicId: res.public_id, url: res.secure_url, duration: res.duration })
    }
    xhr.onerror = () => reject(new Error('Network error during upload'))
    xhr.open('POST', `https://api.cloudinary.com/v1_1/${signed.cloudName}/${RESOURCE_TYPE[kind]}/upload`)
    xhr.send(form)
  })
}

export async function deleteMedia(publicId: string, kind: MediaKind): Promise<void> {
  await callFunction('cloudinary-delete', { publicId, resourceType: RESOURCE_TYPE[kind] })
}
