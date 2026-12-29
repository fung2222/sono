const { test, expect } = require('@playwright/test');

const routes = [
  ['index.html', 'HOME'],
  ['worlds.html', 'WORLDS'],
  ['ambience.html', 'AMBIENCE'],
  ['wallpapers.html', 'WALLPAPERS'],
  ['my-space.html', 'MY SPACE']
];

for (const [route, label] of routes) {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
    for (const theme of ['light', 'dark']) {
      test(`${route} renders at ${viewport.width}px in ${theme} theme`, async ({ page }) => {
        const pageErrors = [];
        const consoleErrors = [];
        const failedRequests = [];
        const badResponses = [];
        page.on('pageerror', error => pageErrors.push(error.message));
        page.on('console', message => {
          if (message.type() === 'error') consoleErrors.push(message.text());
        });
        page.on('requestfailed', request => failedRequests.push(request.url()));
        page.on('response', response => {
          if (response.url().startsWith('http://127.0.0.1:4173/') && response.status() >= 400) {
            badResponses.push(response.status() + ' ' + response.url());
          }
        });
        await page.setViewportSize(viewport);
        await page.addInitScript(value => localStorage.setItem('sono.theme', value), theme);
        await page.goto(route, { waitUntil: 'networkidle' });

        await expect(page.locator('#main')).toBeVisible();
        await expect(page.locator('.site-head')).toBeVisible();
        await expect(page.locator('#themeBtn')).toBeVisible();
        if (viewport.width < 768) {
          await expect(page.locator('.top-nav')).toBeHidden();
          await expect(page.locator('.tabbar')).toBeVisible();
        } else {
          await expect(page.locator('.top-nav')).toBeVisible();
          await expect(page.locator('.tabbar')).toBeHidden();
        }
        await expect(page.locator('.top-nav a[aria-current="page"]')).toContainText(label);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

        const dimensions = await page.evaluate(() => ({
          width: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth
        }));
        expect(dimensions.scrollWidth, 'no horizontal overflow').toBeLessThanOrEqual(dimensions.width);
        expect(pageErrors, 'uncaught page errors').toEqual([]);
        expect(consoleErrors, 'browser console errors').toEqual([]);
        expect(failedRequests, 'failed requests').toEqual([]);
        expect(badResponses, 'same-origin HTTP errors').toEqual([]);
      });
    }
  }
}

test('content invariants remain six worlds and 119 wallpapers', async ({ request }) => {
  const worldsResponse = await request.get('data/worlds.json');
  const wallpapersResponse = await request.get('data/wallpapers.json');
  expect(worldsResponse.ok()).toBeTruthy();
  expect(wallpapersResponse.ok()).toBeTruthy();
  expect(await worldsResponse.json()).toHaveLength(6);
  expect(await wallpapersResponse.json()).toHaveLength(119);
});
