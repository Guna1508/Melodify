import { test, expect } from '@playwright/test'

test('debug page load', async ({ page }) => {
  const errors: string[] = []
  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push(msg.text())
      console.log('Console error:', msg.text())
    }
  })
  page.on('pageerror', err => {
    errors.push(err.message)
    console.log('Page error:', err.message)
  })

  await page.goto('http://localhost:5176/')
  await page.waitForTimeout(10000)

  const rootHTML = await page.evaluate(() => document.getElementById('root')?.innerHTML || 'empty')
  console.log('Root HTML length:', rootHTML.length)
  console.log('Root HTML preview:', rootHTML.substring(0, 500))

  const html = await page.content()
  console.log('Full HTML length:', html.length)

  await page.screenshot({ path: 'debug.png', fullPage: true })

  console.log('All errors:', errors)
})