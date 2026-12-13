import { test, expect } from '@playwright/test'
import { ADMIN, dismissOnboarding, typeInto } from './helpers/auth'
import { cleanup, closeDb, seedCompetitionWithMatch } from './helpers/db'

test.afterAll(async () => {
  await cleanup()
  await closeDb()
})

test('the public entry offers sign-in, signup and the product site with the saved skin', async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: 'ng-skin', value: 'fluttershy', url: baseURL! }])
  await page.goto('/')
  await expect(page).toHaveURL('/login')
  await expect(page.getByRole('link', { name: 'Need an account? Sign up' })).toHaveAttribute('href', '/signup')
  await expect(page.getByRole('link', { name: 'Product site' })).toHaveAttribute('href', 'https://nostragoalus.marcdown.dev/')
  await expect(page.locator('main svg image[href="/skins/fluttershy.png"]')).toBeVisible()
  await page.goto('/about#android')
  await expect(page.locator('#android')).toBeVisible()
  await expect(page.locator('#changelog')).toBeAttached()
  await expect(page.locator('main svg image[href="/skins/fluttershy.png"]')).toBeVisible()
})

test('sign-in restores a protected link and the logo goes to the same competition’s matches', async ({ page }) => {
  const { slug, matchId } = await seedCompetitionWithMatch()
  const destination = `/${slug}/leaderboard?from=entry`
  await page.goto(destination)
  await expect(page).toHaveURL(/\/login\?next=/)
  expect(new URL(page.url()).searchParams.get('next')).toBe(destination)
  await page.waitForLoadState('networkidle')
  await typeInto(page.locator('input[type=email]'), ADMIN.email)
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  await typeInto(page.locator('input[type=password]'), ADMIN.password)
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page).toHaveURL(destination)
  await dismissOnboarding(page)
  await page.locator('.logo-home').click()
  await expect(page).toHaveURL(`/${slug}/matches`)
  await page.getByRole('button', { name: 'Make your pick' }).click()
  await expect(page.locator(`#match-${matchId}`)).toBeInViewport()
})
