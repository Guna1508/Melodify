/**
 * Page building blocks: titled section, card grid, empty state
 */

import { ReactNode } from 'react'
import { Link } from 'react-router-dom'

export function Section({ title, to, action, children }: { title: string; to?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section>
      <div className="flex items-center justify-between gap-3 mb-3">
        <h2 className="text-heading-sm text-text-primary">{title}</h2>
        {action}
        {to && <Link to={to} className="text-body-sm text-text-tertiary hover:text-brand-green">View all</Link>}
      </div>
      {children}
    </section>
  )
}

export function CardGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2">{children}</div>
}

export function Empty({ title, hint, children }: { title: string; hint?: string; children?: ReactNode }) {
  return (
    <div className="text-center py-12">
      <p className="text-heading-sm text-text-secondary">{title}</p>
      {hint && <p className="text-body-sm text-text-tertiary mt-1">{hint}</p>}
      {children && <div className="mt-4 flex justify-center gap-3">{children}</div>}
    </div>
  )
}

export function Loading() {
  return <p className="py-12 text-center text-body-sm text-text-tertiary" role="status">Loading…</p>
}
