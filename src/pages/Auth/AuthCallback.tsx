/**
 * Auth Callback Page
 * Where the emailed sign-in and confirmation links land
 */

import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Loader2, CheckCircle, AlertCircle, Music, ArrowRight } from 'lucide-react'

import { Button } from '@/components/common/Button'
import { useAuthStore } from '@/stores/authStore'
import { RETURN_TO_KEY } from '@/services/supabase/verification'

export function AuthCallback() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [destination, setDestination] = useState('/home')
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('Processing authentication...')
  const [errorDetails, setErrorDetails] = useState<string | null>(null)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>

    const fail = (details: string) => {
      setStatus('error')
      setMessage('Sign in failed')
      setErrorDetails(details)
    }

    const finish = async () => {
      // Supabase reports a bad link in the query or the hash
      const hash = new URLSearchParams(window.location.hash.slice(1))
      const problem = searchParams.get('error_description') ?? hash.get('error_description') ?? searchParams.get('error')
      if (problem) return fail(problem)

      // Waits for the client to swap the link's code for a session
      await useAuthStore.getState().initialize()
      const { isAuthenticated, profile } = useAuthStore.getState()
      if (!isAuthenticated) return fail('This link did not work. Open it in the same browser you signed in from, or sign in again.')

      const next = localStorage.getItem(RETURN_TO_KEY) ?? (profile?.is_admin ? '/admin' : '/home')
      setDestination(next)
      setStatus('success')
      setMessage('Your email is verified.')
      timer = setTimeout(() => {
        localStorage.removeItem(RETURN_TO_KEY)
        navigate(next, { replace: true })
      }, 1000)
    }

    finish().catch((error) => fail(error instanceof Error ? error.message : 'Please sign in again'))
    return () => clearTimeout(timer)
  }, [searchParams, navigate])

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-surface-base flex items-center justify-center px-4 py-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-surface-base via-surface-base to-surface-elevated" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-brand-green/10 via-transparent to-transparent" />

        <div className="relative z-10 text-center">
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-green to-brand-teal shadow-lg shadow-brand-green/30">
              <Music className="h-9 w-9 text-white" />
            </div>
            <span className="font-bold text-heading-xl text-text-primary tracking-tight">Melodify</span>
          </div>

          <div className="bg-surface-elevated/80 backdrop-blur-xl border border-border-subtle/50 rounded-3xl p-10 max-w-md mx-auto shadow-2xl">
            <div className="w-16 h-16 mx-auto mb-6 flex items-center justify-center rounded-full bg-brand-green/10">
              <Loader2 className="h-8 w-8 text-brand-green animate-spin" />
            </div>
            <h2 className="text-heading-md text-text-primary mb-2">Processing...</h2>
            <p className="text-text-secondary">{message}</p>
          </div>
        </div>
      </div>
    )
  }

  if (status === 'success') {
    return (
      <div className="min-h-screen bg-surface-base flex items-center justify-center px-4 py-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-surface-base via-surface-base to-surface-elevated" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-brand-green/10 via-transparent to-transparent" />

        <div className="relative z-10 text-center">
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-green to-brand-teal shadow-lg shadow-brand-green/30">
              <Music className="h-9 w-9 text-white" />
            </div>
            <span className="font-bold text-heading-xl text-text-primary tracking-tight">Melodify</span>
          </div>

          <div className="bg-surface-elevated/80 backdrop-blur-xl border border-border-subtle/50 rounded-3xl p-10 max-w-md mx-auto shadow-2xl">
            <div className="w-16 h-16 mx-auto mb-6 flex items-center justify-center rounded-full bg-brand-green/10">
              <CheckCircle className="h-8 w-8 text-brand-green" />
            </div>
            <h2 className="text-heading-md text-text-primary mb-2">Success!</h2>
            <p className="text-text-secondary mb-8">{message}</p>
            <Button
              onClick={() => navigate(destination)}
              className="w-full"
              size="lg"
            >
              <span className="flex items-center justify-center gap-2">
                Continue
                <ArrowRight className="h-5 w-5" />
              </span>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-surface-base flex items-center justify-center px-4 py-12 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-surface-base via-surface-base to-surface-elevated" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-semantic-error/10 via-transparent to-transparent" />

      <div className="relative z-10 text-center">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-green to-brand-teal shadow-lg shadow-brand-green/30">
            <Music className="h-9 w-9 text-white" />
          </div>
          <span className="font-bold text-heading-xl text-text-primary tracking-tight">Melodify</span>
        </div>

        <div className="bg-surface-elevated/80 backdrop-blur-xl border border-border-subtle/50 rounded-3xl p-10 max-w-md mx-auto shadow-2xl">
          <div className="w-16 h-16 mx-auto mb-6 flex items-center justify-center rounded-full bg-semantic-error/10">
            <AlertCircle className="h-8 w-8 text-semantic-error" />
          </div>
          <h2 className="text-heading-md text-text-primary mb-2">Something went wrong</h2>
          <p className="text-text-secondary mb-4">{message}</p>
          {errorDetails && (
            <p className="text-caption text-text-tertiary mb-6 font-mono bg-surface-overlay px-3 py-2 rounded-lg">{errorDetails}</p>
          )}
          <div className="flex flex-col gap-3">
            <Button
              onClick={() => navigate('/login')}
              className="w-full"
              size="lg"
            >
              Try Signing In
            </Button>
            <Button
              variant="secondary"
              onClick={() => navigate('/register')}
              className="w-full"
              size="lg"
            >
              Create Account
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}