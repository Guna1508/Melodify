/**
 * TanStack Query Provider
 */

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 5, // 5 minutes
            gcTime: 1000 * 60 * 30, // 30 minutes
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  )

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {import.meta.env.DEV && (
        // ReactQueryDevtools would be imported dynamically in development
        // import('@tanstack/react-query-devtools').then(({ ReactQueryDevtools }) => (
        //   <ReactQueryDevtools initialIsOpen={false} />
        // ))
        null
      )}
    </QueryClientProvider>
  )
}