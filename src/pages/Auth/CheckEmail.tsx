/**
 * Shown after a correct password: waiting for the emailed link to be clicked
 */

import { useEffect, useState } from 'react'
import { MailCheck } from 'lucide-react'
import { Button } from '@/components/common/Button'
import { sendSignInLink } from '@/services/supabase/verification'
import { toast, toastError } from '@/utils/actions'

export function CheckEmail({ email, onBack }: { email: string; onBack: () => void }) {
  const [wait, setWait] = useState(60)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!wait) return
    const timer = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(timer)
  }, [wait])

  const resend = async () => {
    setBusy(true)
    try {
      await sendSignInLink(email)
      toast('Email sent again')
      setWait(60)
    } catch (error) {
      toastError('Could not send the email')(error)
    }
    setBusy(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-surface-elevated border border-border-subtle rounded-2xl p-6 space-y-4 text-center">
        <MailCheck className="h-10 w-10 mx-auto text-brand-green" aria-hidden="true" />
        <h1 className="text-heading-md text-text-primary">Check your email</h1>
        <p className="text-body-sm text-text-secondary">
          We sent a verification link to <strong className="text-text-primary break-all">{email}</strong>. Click it to finish signing in.
        </p>
        <p className="text-body-sm text-text-tertiary">Open it in this browser. Check your spam folder too.</p>
        <Button className="w-full" onClick={resend} loading={busy} disabled={wait > 0}>
          {wait > 0 ? `Resend email in ${wait}s` : 'Resend email'}
        </Button>
        <button type="button" onClick={onBack} className="text-body-sm text-brand-green">Back to sign in</button>
      </div>
    </div>
  )
}
