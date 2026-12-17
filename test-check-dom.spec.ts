import { test, expect } from '@playwright/test'

test.describe('Check DOM', () => {
  test('should show landing page content', async ({ page }) => {
    await page.goto('http://localhost:5176/')
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(5000)

    // Check what's in the DOM
    const html = await page.content()
    console.log('Landing page HTML length:', html.length)
    console.log('Contains Melodify:', html.includes('Melodify'))
    console.log('Contains Get Started:', html.includes('Get Started'))
    console.log('Contains skeleton:', html.includes('skeleton') || html.includes('animate-pulse'))

    // Take screenshot
    await page.screenshot({ path: 'landing-check.png', fullPage: true })

    // Check for actual content elements
    const heading = await page.locator('text=Your music').first()
    await expect(heading).toBeVisible({ timeout: 10000 })
  })

  test('should show login page content', async ({ page }) => {
    await page.goto('http://localhost:5176/login')
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(3000)

    const html = await page.content()
    console.log('Login page HTML length:', html.length)
    console.log('Contains Welcome back:', html.includes('Welcome back'))
    console.log('Contains skeleton:', html.includes('skeleton') || html.includes('animate-pulse'))

    await page.screenshot({ path: 'login-check.png', fullPage: true })
  })
})