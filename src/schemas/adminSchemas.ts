/**
 * Admin Validation Schemas (Zod)
 */

import { z } from 'zod'

export const createArtistSchema = z.object({
  name: z
    .string()
    .min(1, 'Artist name is required')
    .max(200, 'Artist name is too long'),
  biography: z
    .string()
    .max(5000, 'Biography is too long')
    .optional(),
  imageUrl: z.string().url('Invalid image URL').optional().or(z.literal('')),
  bannerUrl: z.string().url('Invalid banner URL').optional().or(z.literal('')),
})

export const updateArtistSchema = z.object({
  name: z
    .string()
    .min(1, 'Artist name is required')
    .max(200, 'Artist name is too long')
    .optional(),
  biography: z
    .string()
    .max(5000, 'Biography is too long')
    .optional(),
  imageUrl: z.string().url('Invalid image URL').optional().or(z.literal('')),
  bannerUrl: z.string().url('Invalid banner URL').optional().or(z.literal('')),
})

export const createAlbumSchema = z.object({
  title: z
    .string()
    .min(1, 'Album title is required')
    .max(200, 'Album title is too long'),
  artistId: z.string().uuid('Invalid artist ID'),
  artworkUrl: z.string().url('Invalid artwork URL').optional().or(z.literal('')),
  releaseDate: z.string().date('Invalid date format (YYYY-MM-DD)').optional(),
  description: z
    .string()
    .max(5000, 'Description is too long')
    .optional(),
})

export const updateAlbumSchema = z.object({
  title: z
    .string()
    .min(1, 'Album title is required')
    .max(200, 'Album title is too long')
    .optional(),
  artistId: z.string().uuid('Invalid artist ID').optional(),
  artworkUrl: z.string().url('Invalid artwork URL').optional().or(z.literal('')),
  releaseDate: z.string().date('Invalid date format (YYYY-MM-DD)').optional(),
  description: z
    .string()
    .max(5000, 'Description is too long')
    .optional(),
})

export const createSongSchema = z.object({
  title: z
    .string()
    .min(1, 'Song title is required')
    .max(200, 'Song title is too long'),
  artistId: z.string().uuid('Invalid artist ID'),
  albumId: z.string().uuid('Invalid album ID').optional(),
  cloudinaryPublicId: z
    .string()
    .min(1, 'Cloudinary public ID is required')
    .regex(/^melodify\/audio\/songs\//, 'Public ID must be in melodify/audio/songs/ folder'),
  duration: z
    .number()
    .int()
    .positive('Duration must be a positive number')
    .max(7200, 'Duration cannot exceed 2 hours'),
  genre: z.string().max(50, 'Genre is too long').optional(),
  releaseDate: z.string().date('Invalid date format (YYYY-MM-DD)').optional(),
  trackNumber: z.number().int().positive('Track number must be positive').optional(),
  isExplicit: z.boolean().default(false),
  licenseName: z.string().max(100, 'License name is too long').optional(),
  attribution: z.string().max(500, 'Attribution is too long').optional(),
})

export const updateSongSchema = z.object({
  title: z
    .string()
    .min(1, 'Song title is required')
    .max(200, 'Song title is too long')
    .optional(),
  artistId: z.string().uuid('Invalid artist ID').optional(),
  albumId: z.string().uuid('Invalid album ID').optional().nullable(),
  cloudinaryPublicId: z
    .string()
    .regex(/^melodify\/audio\/songs\//, 'Public ID must be in melodify/audio/songs/ folder')
    .optional(),
  duration: z
    .number()
    .int()
    .positive('Duration must be a positive number')
    .max(7200, 'Duration cannot exceed 2 hours')
    .optional(),
  genre: z.string().max(50, 'Genre is too long').optional().nullable(),
  releaseDate: z.string().date('Invalid date format (YYYY-MM-DD)').optional().nullable(),
  trackNumber: z.number().int().positive('Track number must be positive').optional().nullable(),
  isExplicit: z.boolean().optional(),
  licenseName: z.string().max(100, 'License name is too long').optional().nullable(),
  attribution: z.string().max(500, 'Attribution is too long').optional().nullable(),
})

export type CreateArtistInput = z.infer<typeof createArtistSchema>
export type UpdateArtistInput = z.infer<typeof updateArtistSchema>
export type CreateAlbumInput = z.infer<typeof createAlbumSchema>
export type UpdateAlbumInput = z.infer<typeof updateAlbumSchema>
export type CreateSongInput = z.infer<typeof createSongSchema>
export type UpdateSongInput = z.infer<typeof updateSongSchema>