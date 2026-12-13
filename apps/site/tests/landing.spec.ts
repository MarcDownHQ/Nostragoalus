import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from '@playwright/test';

const origin = 'https://nostragoalus.marcdown.dev';
const dist = join(process.cwd(), 'dist');
const csp = readFileSync(join(dist, '_headers'), 'utf8').match(/Content-Security-Policy: (.+)/)![1];

test.beforeEach(async ({ page }) => {
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    const file = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname;
    await route.fulfill({ path: join(dist, file), headers: { 'Content-Security-Policy': csp } });
  });
});

test('the banner docks, returns at the top and stays out of the way of the download', async ({ page }) => {
  await page.goto(origin);
  const banner = page.locator('#banner');
  await expect(page.locator('#cue')).toBeVisible();
  expect((await banner.boundingBox())!.width).toBeCloseTo(page.viewportSize()!.width * 0.88, 0);
  await page.locator('#cue').click();
  await expect(banner).toHaveCSS('height', '100px');
  await expect(page.locator('#pitch h1')).toBeInViewport();
  await expect(page.locator('#pitch a').first()).toHaveAttribute('href', 'https://goal.arzaroth.com');
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = 'auto';
  });
  await page.locator('header a[href="/#android"]').click();
  await expect(page.locator('#android')).toBeInViewport();
  await expect(page.locator('#subtitle')).toHaveAttribute('opacity', '0');
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(page.locator('#cue')).toBeVisible();
  await expect(page.locator('#subtitle')).toHaveAttribute('opacity', '1');
});

test('the first click on an exposed action works while the banner is shrinking', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(origin);
  await page.evaluate(() => window.scrollTo({ top: 510, behavior: 'instant' }));
  const action = page.locator('#pitch a').first();
  await expect(action).toBeInViewport();
  await action.evaluate(link => link.addEventListener('click', event => {
    event.preventDefault();
    link.setAttribute('data-clicked', 'true');
  }));
  await action.click();
  await expect(action).toHaveAttribute('data-clicked', 'true');
  await page.setViewportSize({ width: 3840, height: 1080 });
  await page.evaluate(() => window.scrollTo({ top: 800, behavior: 'instant' }));
  await expect(page.locator('#banner')).toHaveCSS('height', '100px');
  const box = (await page.locator('#banner').boundingBox())!;
  const title = (await page.locator('#wordmark text').first().boundingBox())!;
  expect(title.y).toBeGreaterThan(box.y);
  expect(title.y + title.height).toBeLessThan(box.y + box.height);
});

test('a saved theme switches the screenshots and reduced motion leaves the banner in flow', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
  await page.goto(origin);
  await expect(page.locator('#cue')).toBeHidden();
  await expect(page.locator('#banner')).toHaveCSS('position', 'static');
  const first = page.locator('picture img').first();
  await first.scrollIntoViewIfNeeded();
  await expect(first).toHaveJSProperty('complete', true);
  const light = await first.evaluate(img => (img as HTMLImageElement).currentSrc);
  await page.selectOption('#theme', 'dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect.poll(() => first.evaluate(img => (img as HTMLImageElement).currentSrc)).not.toBe(light);
  await page.reload();
  await expect(page.locator('#theme')).toHaveValue('dark');
  await page.selectOption('#theme', 'system');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('.autoplay')).toHaveAccessibleName('Play slideshow');
});

test.describe('high density screens', () => {
  test.use({ deviceScaleFactor: 2 });
  test('the stars cover one viewport', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(origin);
    await expect(page.locator('#stars')).toHaveCSS('width', '390px');
    await expect(page.locator('#stars')).toHaveCSS('height', '844px');
  });
});

test('mobile pages fit in both directions and the carousel and FAQ work', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const prefix of ['', '/fr', '/ar', '/th', '/tlh']) {
    await page.goto(origin + prefix + '/#screens');
    await expect(page.locator('.next')).toBeVisible();
    const wordmark = page.locator('#wordmark text').first();
    expect(await wordmark.evaluate(node => getComputedStyle(node).direction)).toBe('ltr');
    await page.locator('.next').click();
    await expect(page.locator('.dot').nth(1)).toHaveAttribute('aria-current', 'true');
    await page.locator('details[name=faq] summary').last().click();
    await expect(page.locator('pre')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  }
});

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });

  test('the app, Android section and FAQ remain accessible', async ({ page }) => {
    await page.goto(origin);
    await expect(page.locator('#pitch a').first()).toBeVisible();
    await expect(page.locator('#android')).toBeVisible();
    await expect(page.locator('details[name=faq]')).toHaveCount(12);
  });
});
