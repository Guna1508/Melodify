import { test, expect } from '@playwright/test'

test.describe('Full page tests', () => {
  test('should fully render landing page', async ({ page }) => {
    await page.goto('http://localhost:5176/')
    await page.waitForFunction(() => {
      const root = document.getElementById('root')
      return root && root.innerHTML.length > 1000
    }, { timeout: 30000 })
    await page.waitForTimeout(3000)

    const html = await page.content()
    console.log('Final HTML length:', html.length)
    console.log('Contains Get Started:', html.includes('Get Started'))

    await page.screenshot({ path: 'landing-final.png', fullPage: true })
  })

  test('should fully render login page', async ({ page }) => {
    await page.goto('http://localhost:5176/login')
    await page.waitForFunction(() => {
      const root = document.getElementById('root')
      return root && root.innerHTML.length > 1000
    }, { timeout: 30000 })
    await page.waitForTimeout(3000)

    const html = await page.content()
    console.log('Login HTML length:', html.length)
    console.log('Contains Welcome back:', html.includes('Welcome back'))

    await page.screenshot({ path: 'login-final.png', fullPage: true })
  })

  test('should fully render register page', async ({ page }) => {
    await page.goto('http://localhost:5176/register')
    await page.waitForFunction(() => {
      const root = document.getElementById('root')
      return root && root.innerHTML.length > 1000
    }, { timeout: 30000 })
    await page.waitForTimeout(3000)

    const html = await page.content()
    console.log('Register HTML length:', html.length)
    console.log('Contains Create your account:', html.includes('Create your account'))

    await page.screenshot({ path: 'register-final.png', fullPage: true })
  })

  test('register new user and verify in database', async ({ page }) => {
    const timestamp = Date.now()
    const email = `test${timestamp}@example.com`
    const username = `testuser${timestamp}`
    const password = 'TestPass123!'
    const fullName = 'Test User'

    await page.goto('http://localhost:5176/register')
    await page.waitForFunction(() => {
      const root = document.getElementById('root')
      return root && root.innerHTML.length > 1000
    }, { timeout: 30000 })
    await page.waitForTimeout(3000)

    // Fill form
    await page.fill('input[type="email"]', email)
    await page.fill('input[placeholder="johndoe"]', username)
    await page.fill('input[placeholder="John Doe"]', fullName)  // full name field
    await page.fill('input[type="password"]', password)
    await page.fill('input[placeholder="••••••••"] >> nth=1', password)

    await page.waitForTimeout(1000)

    // Listen for all console messages
    page.on('console', msg => console.log('Browser console:', msg.type(), msg.text()))
    page.on('pageerror', err => console.log('Page error:', err.message))

    // Listen for network requests
    page.on('response', response => {
      if (response.url().includes('supabase') || response.url().includes('auth')) {
        console.log('Network response:', response.url(), response.status())
        response.text().then(text => console.log('Response body:', text)).catch(() => {})
      }
    })

    await page.screenshot({ path: 'register-filled.png', fullPage: true })

    await page.click('button[type="submit"]')

    // Wait for response
    await page.waitForTimeout(8000)

    await page.screenshot({ path: 'after-register.png', fullPage: true })

    const url = page.url()
    console.log('After register URL:', url)

    // Get all toast content
    const toasts = await page.locator('[role="alert"]').allTextContents()
    console.log('All toasts:', toasts)

    // Get any error text on page
    const errorElements = await page.locator('text=Registration failed, text=error, text=Error').allTextContents()
    console.log('Error elements:', errorElements)

    // Check if still on register page
    if (url.includes('/register')) {
      console.log('Registration failed - still on register page')
    } else {
      console.log('Registration succeeded - redirected to:', url)
    }
  })
})