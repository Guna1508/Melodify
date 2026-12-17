/**
 * Register Page - Modern Design with Password Strength
 */

import { useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Mail, Lock, User, Eye, EyeOff, Music, Check, AtSign, Headphones, ListMusic, Heart, Sparkles } from 'lucide-react'
import { cn } from '@/utils/helpers'

import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { signUpSchema, type SignUpInput } from '@/schemas/authSchemas'
import { useAuthActions } from '@/hooks/useAuth'

import { useUIStore } from '@/stores/uiStore'

// Password strength calculation
function calculatePasswordStrength(password: string): { score: number; label: string; color: string; checks: boolean[] } {
  const checks = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ]
  const score = checks.filter(Boolean).length
  const labels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong']
  const colors = ['text-red-500', 'text-orange-500', 'text-amber-500', 'text-lime-500', 'text-green-500']
  return { score, label: labels[score - 1] || 'Very Weak', color: colors[score - 1] || colors[0], checks }
}

export function Register() {
  const navigate = useNavigate()
  const { addToast } = useUIStore()
  const { signUp } = useAuthActions()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
  })

  const password = watch('password', '')
  const passwordStrength = useMemo(() => calculatePasswordStrength(password), [password])
  const confirmPassword = watch('confirmPassword', '')
  const passwordsMatch = password && confirmPassword && password === confirmPassword

  const onSubmit = async (data: SignUpInput) => {
    setIsLoading(true)
    try {
      await signUp(data.email, data.password, data.username, data.fullName)
      addToast({ type: 'success', title: 'Account created', message: 'Sign in, then click the link we email you.', duration: 8000 })
      navigate('/login')
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Please try again'
      // Check for Supabase email rate limit
      if (errorMessage.includes('rate limit') || errorMessage.includes('429')) {
        addToast({
          type: 'error',
          title: 'Email limit reached',
          message: 'Too many emails were requested. Please wait a few minutes and try again.',
          duration: 8000,
        })
      } else {
        addToast({
          type: 'error',
          title: 'Registration failed',
          message: errorMessage,
          duration: 5000,
        })
      }
    } finally {
      setIsLoading(false)
    }
  }

  const strengthChecks = [
    { label: 'At least 8 characters', check: passwordStrength.checks[0] },
    { label: 'Uppercase letter', check: passwordStrength.checks[1] },
    { label: 'Lowercase letter', check: passwordStrength.checks[2] },
    { label: 'Number', check: passwordStrength.checks[3] },
    { label: 'Special character', check: passwordStrength.checks[4] },
  ]

  const bar = ['bg-red-500', 'bg-orange-500', 'bg-amber-500', 'bg-brand-teal', 'bg-brand-green'][Math.max(passwordStrength.score - 1, 0)]
  const perks = [
    { icon: Headphones, title: 'Stream anywhere', text: 'Your music follows you across every device.' },
    { icon: ListMusic, title: 'Build playlists', text: 'Collect your favourites into mixes for every mood.' },
    { icon: Heart, title: 'Like what you love', text: 'One tap saves a song to your library.' },
  ]
  const label = 'block text-body-sm font-medium text-text-secondary mb-1.5'

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-surface-base">
      {/* Brand panel */}
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden p-12 bg-gradient-to-br from-brand-green/30 via-brand-teal/20 to-surface-elevated">
        <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-brand-green/30 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-brand-blue/20 blur-3xl" aria-hidden />
        <Link to="/" className="relative flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-green to-brand-teal shadow-lg shadow-brand-green/30"><Music className="h-7 w-7 text-white" /></span>
          <span className="text-heading-lg font-bold text-text-primary">Melodify</span>
        </Link>

        <div className="relative">
          <h2 className="text-5xl font-extrabold leading-tight tracking-tight text-text-primary">
            Your music,<br /><span className="bg-gradient-to-r from-brand-green to-brand-teal bg-clip-text text-transparent">your world.</span>
          </h2>
          <ul className="mt-10 space-y-6">
            {perks.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-4">
                <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-white/10 backdrop-blur"><Icon className="h-5 w-5 text-brand-green" /></span>
                <div><p className="font-semibold text-text-primary">{title}</p><p className="text-body-sm text-text-secondary">{text}</p></div>
              </li>
            ))}
          </ul>
        </div>

        {/* Equalizer */}
        <div className="relative flex h-16 items-end gap-1.5" aria-hidden>
          {Array.from({ length: 28 }).map((_, i) => (
            <span key={i} className="w-2 rounded-full bg-brand-green/50 animate-pulse-soft" style={{ height: `${20 + ((i * 37) % 80)}%`, animationDelay: `${(i % 7) * 180}ms` }} />
          ))}
        </div>
      </aside>

      {/* Form panel */}
      <main className="relative flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="pointer-events-none absolute top-0 right-0 h-72 w-72 rounded-full bg-brand-teal/10 blur-3xl lg:hidden" aria-hidden />
        <div className="relative w-full max-w-md animate-slide-up">
          <Link to="/" className="mb-8 flex items-center justify-center gap-2 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-green to-brand-teal"><Music className="h-6 w-6 text-white" /></span>
            <span className="text-heading-md font-bold text-text-primary">Melodify</span>
          </Link>

          <div className="mb-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-green/10 px-3 py-1 text-caption font-semibold text-brand-green"><Sparkles className="h-3.5 w-3.5" /> Free forever</span>
            <h1 className="mt-3 text-heading-xl text-text-primary">Create your account</h1>
            <p className="mt-1 text-body-md text-text-secondary">Join Melodify and start listening in under a minute.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="fullName" className={label}>Full name <span className="text-text-tertiary">(optional)</span></label>
                <Input id="fullName" type="text" placeholder="John Doe" leftIcon={<User className="h-5 w-5" />} error={errors.fullName?.message} {...register('fullName')} autoComplete="name" disabled={isLoading} />
              </div>
              <div>
                <label htmlFor="username" className={label}>Username</label>
                <Input id="username" type="text" placeholder="johndoe" leftIcon={<AtSign className="h-5 w-5" />} error={errors.username?.message} {...register('username')} autoComplete="username" disabled={isLoading} />
              </div>
            </div>
            <p className="-mt-2 text-caption text-text-tertiary">Username: 3–30 characters, letters, numbers and underscores.</p>

            <div>
              <label htmlFor="email" className={label}>Email address</label>
              <Input id="email" type="email" placeholder="you@example.com" leftIcon={<Mail className="h-5 w-5" />} error={errors.email?.message} {...register('email')} autoComplete="email" disabled={isLoading} />
            </div>

            <div>
              <label htmlFor="password" className={label}>Password</label>
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Create a strong password"
                leftIcon={<Lock className="h-5 w-5" />}
                rightIcon={
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-text-tertiary hover:text-text-primary transition-colors" aria-label={showPassword ? 'Hide password' : 'Show password'}>
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                }
                error={errors.password?.message}
                {...register('password')}
                autoComplete="new-password"
                disabled={isLoading}
              />
              {password && (
                <div className="mt-3 space-y-3 animate-fade-in">
                  <div className="flex items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-overlay">
                      <div className={cn('h-full rounded-full transition-all duration-300', bar)} style={{ width: `${(passwordStrength.score / 5) * 100}%` }} />
                    </div>
                    <span className={cn('text-caption font-semibold', passwordStrength.color)}>{passwordStrength.label}</span>
                  </div>
                  <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                    {strengthChecks.map((item) => (
                      <li key={item.label} className={cn('flex items-center gap-2 text-caption transition-colors', item.check ? 'text-text-secondary' : 'text-text-tertiary')}>
                        <span className={cn('flex h-4 w-4 items-center justify-center rounded-full transition-all', item.check ? 'bg-brand-green text-white scale-110' : 'border border-border-subtle')}>
                          {item.check && <Check className="h-3 w-3" strokeWidth={3} />}
                        </span>
                        {item.label}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="confirmPassword" className={label}>Confirm password</label>
              <Input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Repeat your password"
                leftIcon={<Lock className="h-5 w-5" />}
                rightIcon={
                  <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="text-text-tertiary hover:text-text-primary transition-colors" aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}>
                    {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                }
                error={errors.confirmPassword?.message}
                helperText={password && confirmPassword ? (passwordsMatch ? 'Passwords match ✓' : 'Passwords do not match') : undefined}
                {...register('confirmPassword')}
                autoComplete="new-password"
                disabled={isLoading}
              />
            </div>

            <Button type="submit" className="w-full shadow-lg shadow-brand-green/20" size="lg" loading={isLoading} style={{ minHeight: '52px' }}>
              Create account
            </Button>
          </form>

          <p className="mt-8 text-center text-body-md text-text-secondary">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-brand-green hover:text-brand-green-hover hover:underline">Sign in</Link>
          </p>
        </div>
      </main>
    </div>
  )
}
