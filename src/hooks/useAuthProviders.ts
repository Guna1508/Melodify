/**
 * Which social sign-ins are switched on in Supabase
 */

import { useQuery } from '@tanstack/react-query'

export function useAuthProviders() {
  const { data } = useQuery({
    queryKey: ['auth-providers'],
    queryFn: async () => {
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/auth/v1/settings`, {
        headers: { apikey: import.meta.env.VITE_SUPABASE_ANON_KEY },
      })
      if (!response.ok) throw new Error('Could not read sign-in settings')
      return (await response.json()).external as Record<string, boolean>
    },
  })
  return { google: !!data?.google, github: !!data?.github }
}
