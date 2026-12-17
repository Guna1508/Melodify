/**
 * Settings: profile, appearance, playback, password, data export
 */

import { ReactNode, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Download, LogOut, Monitor, Moon, Sun } from 'lucide-react'
import { cn } from '@/utils/helpers'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { useAuthStore } from '@/stores/authStore'
import { useUIStore } from '@/stores/uiStore'
import { useSignOut } from '@/hooks/useSignOut'
import { fetchFollowedArtists, fetchLikedSongs, fetchPlaylistTracks, fetchRecentlyPlayed, fetchSavedAlbums, fetchUserPlaylists } from '@/services/music/catalog'
import { toast, toastError } from '@/utils/actions'

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="bg-surface-elevated rounded-2xl border border-border-subtle p-6 space-y-4">
      <h2 className="text-heading-sm text-text-primary">{title}</h2>
      {children}
    </section>
  )
}

export function Settings() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-heading-lg text-text-primary">Settings</h1>
      <ProfileForm />
      <Appearance />
      <Playback />
      <Password />
      <Account />
    </div>
  )
}

function ProfileForm() {
  const { user, profile, updateProfile } = useAuthStore()
  const queryClient = useQueryClient()
  const [form, setForm] = useState({ username: profile?.username ?? '', full_name: profile?.full_name ?? '', bio: profile?.bio ?? '', avatar_url: profile?.avatar_url ?? '' })
  const [busy, setBusy] = useState(false)
  const field = (key: keyof typeof form) => ({ value: form[key], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value }) })

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    const username = form.username.trim().toLowerCase()
    if (!/^[a-z0-9_]{3,30}$/.test(username)) return toastError('Check your username')(new Error('Use 3–30 letters, numbers or underscores.'))
    setBusy(true)
    try {
      await updateProfile({ username, full_name: form.full_name.trim(), bio: form.bio.trim(), avatar_url: form.avatar_url.trim() || null })
      await queryClient.invalidateQueries({ queryKey: ['profile'] })
      toast('Profile saved')
    } catch (error) {
      const taken = (error as { code?: string }).code === '23505'
      toastError('Could not save your profile')(taken ? new Error('That username is taken.') : error)
    }
    setBusy(false)
  }

  return (
    <Card title="Profile">
      <form onSubmit={save} className="space-y-3">
        <label className="block text-body-sm text-text-secondary">Username<Input {...field('username')} required className="mt-1" /></label>
        <label className="block text-body-sm text-text-secondary">Display name<Input {...field('full_name')} maxLength={100} className="mt-1" /></label>
        <label className="block text-body-sm text-text-secondary">Bio<Input {...field('bio')} maxLength={500} className="mt-1" /></label>
        <label className="block text-body-sm text-text-secondary">Picture address (https://…)<Input type="url" {...field('avatar_url')} className="mt-1" /></label>
        <label className="block text-body-sm text-text-secondary">Email<Input value={user?.email ?? ''} disabled className="mt-1" /></label>
        <Button type="submit" loading={busy}>Save profile</Button>
      </form>
    </Card>
  )
}

function Appearance() {
  const { theme, setTheme } = useUIStore()
  const themes = [['system', 'System', Monitor], ['light', 'Light', Sun], ['dark', 'Dark', Moon]] as const

  return (
    <Card title="Appearance">
      <div className="grid grid-cols-3 gap-3">
        {themes.map(([value, label, Icon]) => (
          <button
            key={value}
            type="button"
            onClick={() => setTheme(value)}
            aria-pressed={theme === value}
            className={cn('flex flex-col items-center gap-2 p-4 rounded-xl border-2 text-text-primary', theme === value ? 'border-brand-green bg-brand-green/10' : 'border-border-subtle hover:bg-surface-overlay')}
          >
            <Icon className="h-5 w-5" /> {label}
          </button>
        ))}
      </div>
    </Card>
  )
}

function Playback() {
  const { settings, updateSettings } = useAuthStore()
  const queryClient = useQueryClient()
  const options = [
    ['autoplay', 'Autoplay', 'Keep playing popular songs when your queue ends'],
    ['explicit_content', 'Explicit content', 'Show songs marked explicit'],
  ] as const

  const change = async (key: 'autoplay' | 'explicit_content', value: boolean) => {
    try {
      await updateSettings({ [key]: value })
      await queryClient.invalidateQueries()
    } catch (error) {
      toastError('Could not save the setting')(error)
    }
  }

  return (
    <Card title="Playback">
      {options.map(([key, label, hint]) => (
        <label key={key} className="flex items-center justify-between gap-4 cursor-pointer">
          <span>
            <span className="block text-text-primary font-medium">{label}</span>
            <span className="text-body-sm text-text-tertiary">{hint}</span>
          </span>
          <input type="checkbox" checked={settings?.[key] ?? true} onChange={(e) => change(key, e.target.checked)} className="h-5 w-5 accent-brand-green" />
        </label>
      ))}
      <p className="text-body-sm text-text-tertiary">Shortcuts: Space play/pause, ← → seek, N next, P previous, M mute, S shuffle, R repeat, L like.</p>
    </Card>
  )
}

function Password() {
  const updatePassword = useAuthStore((s) => s.updatePassword)
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    setBusy(true)
    try {
      await updatePassword(password)
      setPassword('')
      toast('Password changed')
    } catch (error) {
      toastError('Could not change password')(error)
    }
    setBusy(false)
  }

  return (
    <Card title="Change password">
      <form onSubmit={save} className="flex flex-col sm:flex-row gap-3">
        <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required placeholder="New password (8+ characters)" aria-label="New password" autoComplete="new-password" />
        <Button type="submit" loading={busy} className="whitespace-nowrap">Update</Button>
      </form>
    </Card>
  )
}

function Account() {
  const { user, profile, settings } = useAuthStore()
  const signOut = useSignOut()
  const [busy, setBusy] = useState(false)

  const exportData = async () => {
    setBusy(true)
    try {
      const id = user!.id
      const [playlists, likedSongs, savedAlbums, followedArtists, recentlyPlayed] = await Promise.all([
        fetchUserPlaylists(id), fetchLikedSongs(id), fetchSavedAlbums(id), fetchFollowedArtists(id), fetchRecentlyPlayed(id),
      ])
      const withSongs = await Promise.all(playlists.map(async (p) => ({ ...p, songs: await fetchPlaylistTracks(p.id) })))
      const data = { email: user!.email, profile, settings, playlists: withSongs, likedSongs, savedAlbums, followedArtists, recentlyPlayed }
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
      const link = Object.assign(document.createElement('a'), { href: url, download: 'melodify-data.json' })
      link.click()
      URL.revokeObjectURL(url)
    } catch (error) {
      toastError('Could not export your data')(error)
    }
    setBusy(false)
  }

  return (
    <Card title="Account">
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={exportData} loading={busy}><Download className="h-5 w-5" /> Export my data</Button>
        <Button variant="danger" onClick={signOut}><LogOut className="h-5 w-5" /> Sign out</Button>
      </div>
    </Card>
  )
}
