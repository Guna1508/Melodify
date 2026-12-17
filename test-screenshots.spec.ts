import { test, expect } from '@playwright/test'

test.describe('Screenshots', () => {
  const pages = [
    { path: '/', name: 'landing' },
    { path: '/login', name: 'login' },
    { path: '/register', name: 'register' },
    { path: '/home', name: 'home' },
    { path: '/explore', name: 'explore' },
    { path: '/search', name: 'search' },
    { path: '/library', name: 'library' },
    { path: '/liked-songs', name: 'liked-songs' },
    { path: '/recently-played', name: 'recently-played' },
    { path: '/settings', name: 'settings' },
    { path: '/profile', name: 'profile' },
  ]

  for (const page of pages) {
    test(`should capture ${page.name} page`, async ({ page: pwPage }) => {
      await pwPage.goto(`http://localhost:5176${page.path}`)
      // Wait longer for lazy-loaded content
      await pwPage.waitForLoadState('networkidle')
      await pwPage.waitForTimeout(3000)
      await pwPage.screenshot({ path: `${page.name}-page.png`, fullPage: true })
    })
  }
})