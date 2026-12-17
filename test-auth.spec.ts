import { test, expect } from '@playwright/test'

// Helper to register a new user
async function registerUser(page: any) {
  const timestamp = Date.now()
  const email = `test${timestamp}@example.com`
  const username = `testuser${timestamp}`
  const password = 'TestPass123!'

  await page.goto('http://localhost:5176/register')
  await page.waitForLoadState('networkidle')

  await page.fill('input[type="email"]', email)
  await page.fill('input[id="username"]', username)
  await page.fill('input[type="password"]', password)
  await page.fill('input[id="confirmPassword"]', password)
  await page.click('button[type="submit"]')

  // Wait for redirect to home (email confirmations disabled)
  await page.waitForURL('**/home', { timeout: 15000 })
  await page.waitForLoadState('networkidle')

  return { email, password, username }
}

test.describe('Auth Flow', () => {
  test('should show landing page', async ({ page }) => {
    await page.goto('http://localhost:5176/')
    await page.waitForLoadState('networkidle')
    await page.screenshot({ path: 'landing-page.png', fullPage: true })
    await expect(page.locator('header').first()).toBeVisible({ timeout: 10000 })
  })

  test('should navigate to login page', async ({ page }) => {
    await page.goto('http://localhost:5176/')
    await page.waitForLoadState('networkidle')
    await page.click('a:has-text("Log in")')
    await page.waitForURL('**/login')
    await page.waitForLoadState('networkidle')
    await page.screenshot({ path: 'login-page.png', fullPage: true })
    await expect(page.locator('text=Welcome back')).toBeVisible({ timeout: 10000 })
  })

  test('should navigate to register page', async ({ page }) => {
    await page.goto('http://localhost:5176/')
    await page.waitForLoadState('networkidle')
    await page.click('a:has-text("Sign up")')
    await page.waitForURL('**/register')
    await page.waitForLoadState('networkidle')
    await page.screenshot({ path: 'register-page.png', fullPage: true })
    await expect(page.locator('text=Create account')).toBeVisible({ timeout: 10000 })
  })

  test('should register a new user and redirect to home', async ({ page }) => {
    const { email, username } = await registerUser(page)

    await page.screenshot({ path: 'after-register.png', fullPage: true })

    const url = page.url()
    console.log('After register URL:', url)
    expect(url).toContain('/home')

    // Verify success toast appears
    await expect(page.locator('text=Account created!')).toBeVisible({ timeout: 5000 })
  })

  test('should redirect to login when accessing protected route without auth', async ({ page }) => {
    await page.goto('http://localhost:5176/explore')
    await page.waitForURL('**/login', { timeout: 10000 })
    await page.waitForLoadState('networkidle')
    await expect(page.locator('text=Welcome back')).toBeVisible({ timeout: 10000 })
  })

  test('should verify database persistence via network', async ({ page }) => {
    const timestamp = Date.now()
    const email = `test${timestamp}@example.com`
    const username = `testuser${timestamp}`
    const password = 'TestPass123!'

    const authResponses: string[] = []
    const dbResponses: string[] = []

    page.on('response', response => {
      const url = response.url()
      if (url.includes('/auth/v1/signup') || url.includes('/auth/v1/token')) {
        authResponses.push(`${response.status()} ${url}`)
      }
      if (url.includes('/rest/v1/')) {
        dbResponses.push(`${response.status()} ${url}`)
      }
    })

    await page.goto('http://localhost:5176/register')
    await page.waitForLoadState('networkidle')

    await page.fill('input[type="email"]', email)
    await page.fill('input[id="username"]', username)
    await page.fill('input[type="password"]', password)
    await page.fill('input[id="confirmPassword"]', password)
    await page.click('button[type="submit"]')

    await page.waitForURL('**/home', { timeout: 15000 })
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(3000) // Wait for DB triggers

    console.log('Auth responses:', authResponses)
    console.log('DB responses:', dbResponses)

    // Verify auth signup succeeded
    const signupSuccess = authResponses.some(r => r.startsWith('200') && r.includes('signup'))
    expect(signupSuccess).toBeTruthy()

    // Verify profile and user_settings are fetched after creation (triggered by handle_new_user)
    // The trigger creates them server-side, then client fetches with SELECT (200)
    const profileFetched = dbResponses.some(r => r.startsWith('200') && r.includes('profiles'))
    const settingsFetched = dbResponses.some(r => r.startsWith('200') && r.includes('user_settings'))

    // Both profile and user_settings should be fetched after registration
    expect(profileFetched).toBeTruthy()
    expect(settingsFetched).toBeTruthy()
  })
})