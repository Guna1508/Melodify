/**
 * Supabase Client Singleton
 */

import { createBrowserClient, createServerClient, isBrowser } from '@supabase/ssr'
import { Database } from '@/types/database'

let browserClient: ReturnType<typeof createBrowserClient<Database>> | null = null

export function getSupabaseBrowserClient() {
  if (!isBrowser()) {
    throw new Error('Supabase browser client can only be created in browser environment')
  }

  if (!browserClient) {
    const url = import.meta.env.VITE_SUPABASE_URL
    const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

    if (!url || !anonKey) {
      throw new Error('Missing Supabase environment variables')
    }

    browserClient = createBrowserClient<Database>(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  }

  return browserClient
}

export function createSupabaseServerClient() {
  return createServerClient<Database>(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return []
        },
        setAll() {},
      },
    }
  )
}

// Export a convenience function for getting the client
export const supabase = {
  get instance() {
    return getSupabaseBrowserClient()
  },
}