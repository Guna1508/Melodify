/**
 * Playlist Validation Schemas (Zod)
 */

import { z } from 'zod'

export const createPlaylistSchema = z.object({
  name: z
    .string()
    .min(1, 'Playlist name is required')
    .max(100, 'Playlist name must be at most 100 characters'),
  description: z
    .string()
    .max(500, 'Description must be at most 500 characters')
    .optional(),
  isPublic: z.boolean().default(true),
  artworkUrl: z.string().url('Invalid URL').optional().or(z.literal('')),
})

export const updatePlaylistSchema = z.object({
  name: z
    .string()
    .min(1, 'Playlist name is required')
    .max(100, 'Playlist name must be at most 100 characters')
    .optional(),
  description: z
    .string()
    .max(500, 'Description must be at most 500 characters')
    .optional(),
  isPublic: z.boolean().optional(),
  artworkUrl: z.string().url('Invalid URL').optional().or(z.literal('')),
})

export const addToPlaylistSchema = z.object({
  playlistId: z.string().uuid('Invalid playlist ID'),
  songIds: z.array(z.string().uuid('Invalid song ID')).min(1, 'At least one song is required'),
})

export const reorderPlaylistSchema = z.object({
  playlistId: z.string().uuid('Invalid playlist ID'),
  songId: z.string().uuid('Invalid song ID'),
  newPosition: z.number().int().min(0, 'Position must be non-negative'),
})

export type CreatePlaylistInput = z.infer<typeof createPlaylistSchema>
export type UpdatePlaylistInput = z.infer<typeof updatePlaylistSchema>
export type AddToPlaylistInput = z.infer<typeof addToPlaylistSchema>
export type ReorderPlaylistInput = z.infer<typeof reorderPlaylistSchema>