/**
 * Forgot password (ask for a link) and reset password (the link lands here)
 */

import { ReactNode, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { useAuthStore } from '@/stores/authStore'
import { toast, toastError } from '@/utils/actions'

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-surface-elevated border border-border-subtle rounded-2xl p-6 space-y-4">
        <h1 className="text-heading-md text-text-primary">{title}</h1>
        {children}
        <Link to="/login" className="block text-center text-body-sm text-brand-green">Back to sign in</Link>
      </div>
    </div>
  )
}

export function ForgotPassword() {
  const resetPassword = useAuthStore((s) => s.resetPassword)
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setBusy(true)
    try {
      await resetPassword(email)
      setSent(true)
    } catch (error) {
      toastError('Could not send the email')(error)
    }
    setBusy(false)
  }

  return (
    <Panel title="Forgot password">
      {sent ? (
        <p className="text-body-sm text-text-secondary">If {email} has an account, a reset link is on its way.</p>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" aria-label="Email" />
          <Button type="submit" className="w-full" loading={busy}>Send reset link</Button>
        </form>
      )}
    </Panel>
  )
}

export function ResetPassword() {
  const { isAuthenticated, isLoading, updatePassword } = useAuthStore()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setBusy(true)
    try {
      await updatePassword(password)
      toast('Password changed')
      navigate('/home')
    } catch (error) {
      toastError('Could not change password')(error)
      setBusy(false)
    }
  }

  return (
    <Panel title="Set a new password">
      {isLoading ? null : !isAuthenticated ? (
        <p className="text-body-sm text-text-secondary">This link has expired. <Link to="/forgot-password" className="text-brand-green">Ask for a new one.</Link></p>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} placeholder="New password (8+ characters)" aria-label="New password" autoComplete="new-password" />
          <Button type="submit" className="w-full" loading={busy}>Save password</Button>
        </form>
      )}
    </Panel>
  )
}
