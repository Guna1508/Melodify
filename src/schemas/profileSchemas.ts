/**
 * Profile Validation Schemas (Zod)
 */

import { z } from 'zod'

export const updateProfileSchema = z.object({
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must be at most 30 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores')
    .transform((val) => val.toLowerCase())
    .optional(),
  fullName: z
    .string()
    .min(1, 'Name is required')
    .max(100, 'Name is too long')
    .regex(/^[a-zA-Z\s\-'\.]+$/, 'Name contains invalid characters')
    .optional(),
  bio: z
    .string()
    .max(500, 'Bio must be at most 500 characters')
    .optional(),
  avatarUrl: z.string().url('Invalid URL').optional().or(z.literal('')),
})

export const followArtistSchema = z.object({
  artistId: z.string().uuid('Invalid artist ID'),
})

export const saveAlbumSchema = z.object({
  albumId: z.string().uuid('Invalid album ID'),
})

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>
export type FollowArtistInput = z.infer<typeof followArtistSchema>
export type SaveAlbumInput = z.infer<typeof saveAlbumSchema>