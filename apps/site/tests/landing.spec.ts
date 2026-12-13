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

test('the banner eases out of the dock after scrolling back to the top', async ({ page }) => {
  await page.goto(origin);
  const banner = page.locator('#banner');
  await page.evaluate(() => window.scrollTo({ top: 850, behavior: 'instant' }));
  await expect(banner).toHaveCSS('height', '100px');
  await page.evaluate(() => window.scrollTo({ top: 180, behavior: 'instant' }));
  await expect(banner).toHaveCSS('height', '100px');
  const heights = await banner.evaluate(async el => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    const samples = [];
    for (let i = 0; i < 12; i++) {
      if (i === 3) window.dispatchEvent(new Event('resize'));
      await new Promise(requestAnimationFrame);
      samples.push(el.getBoundingClientRect().height);
    }
    return samples;
  });
  const expanded = page.viewportSize()!.height * 0.4;
  expect(new Set(heights.slice(3).filter(h => h > 100 && h < expanded)).size).toBeGreaterThan(3);
  await expect(banner).toHaveCSS('height', `${expanded}px`);
  await expect(page.locator('#cue')).toBeVisible();
});

test('navigation and scoring use the default app colors in both themes', async ({ page }) => {
  for (const [colorScheme, text, accent] of [
    ['dark', 'rgb(255, 255, 255)', 'rgb(129, 140, 248)'],
    ['light', 'rgb(58, 63, 91)', 'rgb(79, 70, 229)'],
  ] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto(origin);
    const links = page.locator('header nav a');
    await expect(links).toHaveCount(4);
    for (const link of await links.all()) await expect(link).toHaveCSS('color', text);
    await links.first().hover();
    await expect(links.first()).toHaveCSS('color', text);
    await expect(page.locator('#scoring .points').first()).toHaveCSS('color', accent);
  }
});

test('the original cards, score panel, accordion, call to action and footer retain their layout', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
  await page.goto(origin);
  await expect(page.locator('header .button')).toHaveAttribute('href', 'https://goal.arzaroth.com/login');
  const card = page.locator('#features li').first();
  await expect(card).toHaveCSS('gap', '12px');
  await expect(card.locator('h3')).toHaveCSS('font-size', '18.72px');
  await expect(card.locator('p')).toHaveCSS('margin-top', '14px');
  await expect(page.locator('#scoring .golden-boot')).toBeVisible();
  await expect(page.locator('summary').first()).toHaveCSS('list-style-type', 'none');
  await expect(page.locator('#get img')).toBeVisible();
  await expect(page.locator('#get a')).toHaveAttribute('href', 'https://goal.arzaroth.com/matches');
  await expect(page.locator('#android')).toBeHidden();
  await page.locator('footer .languages summary').click();
  await page.locator('footer a[hreflang="fr"]').click();
  await expect(page).toHaveURL(origin + '/fr/');
  await page.locator('footer a[href="/fr/#android"]').click();
  await expect(page.locator('#android code')).toBeVisible();
});

test('unknown fragments keep the intro and the footer language menu clears the docked banner', async ({ page }) => {
  await page.goto(origin + '/fr/#missing');
  await expect(page.locator('#cue')).toBeVisible();
  await page.setViewportSize({ width: 667, height: 320 });
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await expect(page.locator('#banner')).toHaveCSS('height', '100px');
  await page.locator('.languages summary').click();
  await page.locator('.languages a[hreflang="en"]').click();
  await expect(page).toHaveURL(origin + '/');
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
  await expect(page.locator('footer #theme .pi-moon')).toBeVisible();
  await page.locator('#theme').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect.poll(() => first.evaluate(img => (img as HTMLImageElement).currentSrc)).not.toBe(light);
  await page.reload();
  await expect(page.locator('footer #theme .pi-sun')).toBeVisible();
  await page.locator('#theme').click();
  expect(await page.evaluate(() => localStorage.getItem('theme'))).toBeNull();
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
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });

  test('the app, Android section and FAQ remain accessible', async ({ page }) => {
    await page.goto(origin);
    await expect(page.locator('#pitch a').first()).toBeVisible();
    await page.locator('footer a[href="/#android"]').click();
    await expect(page.locator('#android')).toBeVisible();
    await expect(page.locator('details[name=faq]')).toHaveCount(12);
  });
});
