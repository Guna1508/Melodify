/**
 * Landing Page
 */

import { Link } from 'react-router-dom'
import { Music, Play, Heart, Users, Music2, Zap, CheckCircle } from 'lucide-react'
import { Button } from '@/components/common/Button'

const features = [
  {
    icon: Music2,
    title: 'Premium Sound Quality',
    description: 'Stream music in high quality with adaptive bitrate streaming powered by Cloudinary.',
  },
  {
    icon: Zap,
    title: 'Lightning Fast',
    description: 'Global CDN delivery ensures instant playback anywhere in the world.',
  },
  {
    icon: Heart,
    title: 'Personal Library',
    description: 'Create playlists, like songs, follow artists, and build your music collection.',
  },
  {
    icon: Users,
    title: 'Social Features',
    description: 'Share playlists, see what friends are listening to, and discover new music together.',
  },
  {
    icon: Play,
    title: 'Seamless Playback',
    description: 'Gapless playback, crossfade, and smart queue management for uninterrupted listening.',
  },
  {
    icon: CheckCircle,
    title: 'Free Forever',
    description: 'Built on free-tier infrastructure - no subscription required for core features.',
  },
]

export function Landing() {
  return (
    <div className="min-h-screen bg-surface-base flex flex-col">
      {/* Hero Section */}
      <section className="relative flex-1 flex items-center justify-center px-6 py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-green/10 via-transparent to-transparent" />
        <div className="relative max-w-4xl mx-auto text-center">
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="flex items-center justify-center w-16 h-16 rounded-xl bg-brand-green">
              <Music className="h-10 w-10 text-surface-base" />
            </div>
            <span className="font-bold text-display-lg text-text-primary">Melodify</span>
          </div>

          <h1 className="text-display-md text-text-primary mb-6 font-bold leading-tight">
            Your music,{' '}
            <span className="gradient-text">your way</span>
          </h1>

          <p className="text-body-lg text-text-secondary max-w-2xl mx-auto mb-10 leading-relaxed">
            A premium music streaming experience built with modern technology.
            Free, fast, and yours to customize.
          </p>

          <div className="flex items-center justify-center gap-4">
            <Button asChild size="lg" className="gap-2">
              <Link to="/register">
                <Play className="h-5 w-5" />
                Get Started Free
              </Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link to="/login">Sign In</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 bg-surface-elevated/50 border-y border-border-subtle">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-heading-lg text-text-primary mb-4">Everything you need</h2>
            <p className="text-body-lg text-text-secondary">Built for music lovers, by music lovers</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group p-6 rounded-xl bg-surface-elevated border border-border-subtle hover:border-brand-green/30 hover:shadow-elevation-2 transition-all duration-normal"
              >
                <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-brand-green/10 text-brand-green mb-4 group-hover:bg-brand-green group-hover:text-surface-base transition-colors">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="text-heading-sm text-text-primary mb-2">{feature.title}</h3>
                <p className="text-body-md text-text-secondary">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack Section */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-heading-lg text-text-primary mb-4">Built with the best</h2>
            <p className="text-body-lg text-text-secondary">Modern stack, free-tier optimized</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {[
              { name: 'React 18', icon: '⚛️' },
              { name: 'TypeScript', icon: '🔷' },
              { name: 'Tailwind CSS', icon: '🎨' },
              { name: 'Vite', icon: '⚡' },
              { name: 'Supabase', icon: '🗄️' },
              { name: 'Cloudinary', icon: '☁️' },
              { name: 'Cloudflare', icon: '🌐' },
              { name: 'Zustand', icon: '🐻' },
            ].map((tech) => (
              <div
                key={tech.name}
                className="p-4 rounded-lg bg-surface-elevated border border-border-subtle text-center"
              >
                <span className="text-3xl mb-2 block">{tech.icon}</span>
                <span className="text-body-sm font-medium text-text-primary">{tech.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 bg-gradient-to-r from-brand-green/10 to-transparent">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-heading-lg text-text-primary mb-4">Ready to start listening?</h2>
          <p className="text-body-lg text-text-secondary mb-8">
            Join thousands of music lovers. No credit card required.
          </p>
          <Button asChild size="lg" className="gap-2">
            <Link to="/register">
              <Play className="h-5 w-5" />
              Create Free Account
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-border-subtle">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-brand-green flex items-center justify-center">
                <Music className="h-5 w-5 text-surface-base" />
              </div>
              <span className="font-bold text-heading-sm text-text-primary">Melodify</span>
            </div>
            <p className="text-body-sm text-text-tertiary">
              Built with ❤️ using React, Supabase, Cloudinary & Cloudflare
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}