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
        page.on('pageerror', error => pageErrors.push(error.message));
        await page.setViewportSize(viewport);
        await page.addInitScript(value => localStorage.setItem('sono.theme', value), theme);
        await page.goto(route, { waitUntil: 'domcontentloaded' });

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

        expect(pageErrors, 'uncaught page errors').toEqual([]);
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
