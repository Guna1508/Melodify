/**
 * Login Page - Modern Design
 */

import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuthProviders } from '@/hooks/useAuthProviders'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Mail, Lock, Eye, EyeOff, Music, Github } from 'lucide-react'

import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { signInSchema, type SignInInput } from '@/schemas/authSchemas'
import { useAuthActions } from '@/hooks/useAuth'
import { useAuthStore } from '@/stores/authStore'
import { RETURN_TO_KEY } from '@/services/supabase/verification'
import { CheckEmail } from './CheckEmail'

import { useUIStore } from '@/stores/uiStore'

export function Login() {
  const navigate = useNavigate()
  const [sentTo, setSentTo] = useState('')
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const providers = useAuthProviders()
  const from = useLocation().state?.from?.pathname as string | undefined
  const { addToast } = useUIStore()
  const { signIn, signInWithOAuth } = useAuthActions()
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
  })

  const onSubmit = async (data: SignInInput) => {
    setIsLoading(true)
    try {
      // The link opens in a new tab, so remember where the listener was heading
      if (from) localStorage.setItem(RETURN_TO_KEY, from)
      else localStorage.removeItem(RETURN_TO_KEY)
      await signIn(data.email, data.password)
      setSentTo(data.email)
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Sign in failed',
        message: error instanceof Error ? error.message : 'Invalid email or password',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleOAuthSignIn = async (provider: 'google' | 'github') => {
    try {
      await signInWithOAuth(provider)
    } catch (error) {
      addToast({
        type: 'error',
        title: 'OAuth sign in failed',
        message: error instanceof Error ? error.message : 'Please try again',
      })
    }
  }

  // The link was clicked in another tab
  useEffect(() => {
    if (sentTo && isAuthenticated) navigate(from ?? '/home', { replace: true })
  }, [sentTo, isAuthenticated, from, navigate])

  if (sentTo) return <CheckEmail email={sentTo} onBack={() => setSentTo('')} />

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 py-12 overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-surface-base via-surface-base to-surface-elevated" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-brand-green/10 via-transparent to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-brand-teal/10 via-transparent to-transparent" />

      {/* Floating decorative elements */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-brand-green/5 rounded-full blur-3xl animate-pulse-slow" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-brand-teal/5 rounded-full blur-3xl animate-pulse-slow delay-1000" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-green/3 rounded-full blur-3xl animate-pulse-slow" />

      {/* Main Card */}
      <div className="relative w-full max-w-md z-10">
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-10">
          <div className="relative">
            <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-green to-brand-teal shadow-lg shadow-brand-green/30">
              <Music className="h-9 w-9 text-white" />
            </div>
            <div className="absolute -bottom-2 -right-2 w-5 h-5 bg-brand-green rounded-full border-4 border-surface-base animate-ping" />
          </div>
          <span className="font-bold text-heading-xl text-text-primary tracking-tight">Melodify</span>
        </div>

        {/* Welcome Text */}
        <div className="text-center mb-10">
          <h1 className="text-heading-lg text-text-primary mb-3 font-semibold">Welcome back</h1>
          <p className="text-body-md text-text-secondary">Sign in to continue your music journey</p>
        </div>

        {/* Auth Card */}
        <div className="bg-surface-elevated/80 backdrop-blur-xl border border-border-subtle/50 rounded-3xl p-8 shadow-2xl">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-body-sm font-medium text-text-secondary mb-2">
                Email Address
              </label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                leftIcon={<Mail className="h-5 w-5" />}
                error={errors.email?.message}
                {...register('email')}
                autoComplete="email"
                disabled={isLoading}
                className="transition-all duration-200"
              />
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-body-sm font-medium text-text-secondary mb-2">
                Password
              </label>
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                leftIcon={<Lock className="h-5 w-5" />}
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-text-tertiary hover:text-text-primary transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                }
                error={errors.password?.message}
                {...register('password')}
                autoComplete="current-password"
                disabled={isLoading}
                className="transition-all duration-200"
              />
            </div>

            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-body-sm text-brand-green hover:text-brand-teal font-medium transition-colors">
                Forgot password?
              </Link>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full"
              size="lg"
              loading={isLoading}
              style={{ minHeight: '52px' }}
            >
              Sign In
            </Button>
          </form>

          {(providers.google || providers.github) && (<>
          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border-subtle" />
            </div>
            <div className="relative flex justify-center text-body-sm">
              <span className="px-4 bg-surface-elevated text-text-tertiary">Or continue with</span>
            </div>
          </div>

          {/* OAuth Buttons */}
          <div className="grid grid-cols-2 gap-3">
            {providers.google && <Button
              variant="secondary"
              onClick={() => handleOAuthSignIn('google')}
              disabled={isLoading}
              className="gap-2.5 h-12 font-medium transition-all duration-200 hover:shadow-md hover:shadow-brand-green/10"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Google
            </Button>}
            {providers.github && <Button
              variant="secondary"
              onClick={() => handleOAuthSignIn('github')}
              disabled={isLoading}
              className="gap-2.5 h-12 font-medium transition-all duration-200 hover:shadow-md hover:shadow-text-primary/10"
            >
              <Github className="h-5 w-5" />
              GitHub
            </Button>}
          </div>
          </>)}

          {/* Sign Up Link */}
          <p className="mt-8 text-center text-body-sm text-text-secondary">
            Don't have an account?{' '}
            <Link to="/register" className="text-brand-green hover:text-brand-teal font-semibold transition-colors">
              Create one
            </Link>
          </p>
        </div>

      </div>
    </div>
  )
}