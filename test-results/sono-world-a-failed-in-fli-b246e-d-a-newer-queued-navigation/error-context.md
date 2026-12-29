# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: sono-world.spec.js >> a failed in-flight route does not discard a newer queued navigation
- Location: tests/sono-world.spec.js:329:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('.top-nav a[href="my-space.html"]')
    - locator resolved to <a href="my-space.html">MY SPACE</a>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed
    - done scrolling

```

# Test source

```ts
  241 |     return {
  242 |       snapshot: window.SonoAudio.snapshot(),
  243 |       playing: !window.SonoAudio.element.paused,
  244 |       loop: window.SonoAudio.element.loop,
  245 |       audioElements: document.querySelectorAll('audio').length,
  246 |       src: window.SonoAudio.element.dataset.trackSrc || '',
  247 |       mediaSession: ('mediaSession' in navigator) ? {
  248 |         title: navigator.mediaSession.metadata ? navigator.mediaSession.metadata.title : null,
  249 |         playbackState: navigator.mediaSession.playbackState
  250 |       } : null
  251 |     };
  252 |   });
  253 |   expect(initialAudio.snapshot.volume).toBeCloseTo(0.7, 2);
  254 |   expect(initialAudio.snapshot.sleepMs).toBe(5);
  255 |   expect(initialAudio.playing).toBe(true);
  256 |   expect(initialAudio.loop).toBe(true);
  257 |   expect(initialAudio.audioElements).toBe(1);
  258 |   expect(initialAudio.src).toContain('ocean-dream.opus');
  259 |   if (initialAudio.mediaSession) {
  260 |     expect(initialAudio.mediaSession.title).toContain('海洋之夢');
  261 |     expect(initialAudio.mediaSession.playbackState).toBe('playing');
  262 |   }
  263 | 
  264 |   await page.locator('.top-nav a[href="wallpapers.html"]').click();
  265 |   await expect(page).toHaveURL(/wallpapers\.html$/);
  266 |   await expect(page.locator('#wpGrid .wp').first()).toBeVisible();
  267 |   await expect.poll(() => page.evaluate(() => ({
  268 |     marker: window.__sonoDocumentMarker,
  269 |     sameAudio: window.SonoAudio === window.__sonoAudioRef,
  270 |     state: window.SonoAudio.snapshot().state,
  271 |     scene: window.SonoAudio.snapshot().scene,
  272 |     sleepMs: window.SonoAudio.snapshot().sleepMs,
  273 |     sleepEndAt: window.SonoAudio.snapshot().sleepEndAt
  274 |   }))).toEqual({
  275 |     marker: 'same-document',
  276 |     sameAudio: true,
  277 |     state: initialAudio.snapshot.state,
  278 |     scene: initialAudio.snapshot.scene,
  279 |     sleepMs: initialAudio.snapshot.sleepMs,
  280 |     sleepEndAt: initialAudio.snapshot.sleepEndAt
  281 |   });
  282 | 
  283 |   await page.locator('.top-nav a[href="my-space.html"]').click();
  284 |   await expect(page).toHaveURL(/my-space\.html$/);
  285 |   await expect(page.locator('#favCount')).toBeVisible();
  286 |   expect(await page.evaluate(() => window.__sonoDocumentMarker)).toBe('same-document');
  287 |   expect(await page.evaluate(() => window.SonoAudio === window.__sonoAudioRef)).toBe(true);
  288 | 
  289 |   await page.goBack();
  290 |   await expect(page).toHaveURL(/wallpapers\.html$/);
  291 |   await expect(page.locator('#wpGrid')).toBeVisible();
  292 |   expect(await page.evaluate(() => window.__sonoDocumentMarker)).toBe('same-document');
  293 | 
  294 |   await page.goForward();
  295 |   await expect(page).toHaveURL(/my-space\.html$/);
  296 |   await expect(page.locator('#favCount')).toBeVisible();
  297 |   expect(await page.evaluate(() => window.SonoAudio === window.__sonoAudioRef)).toBe(true);
  298 |   await page.evaluate(() => window.SonoAudio.setSleep(0));
  299 |   expect(pageErrors, 'uncaught SPA navigation errors').toEqual([]);
  300 |   expect(failedRequests, 'failed SPA navigation requests').toEqual([]);
  301 | });
  302 | 
  303 | 
  304 | test('rapid SPA link clicks queue the latest destination without a document reload', async ({ page }) => {
  305 |   await page.addInitScript(() => {
  306 |     const key = 'sono.document.loadCount';
  307 |     sessionStorage.setItem(key, String((Number(sessionStorage.getItem(key)) || 0) + 1));
  308 |   });
  309 |   await page.goto('/', { waitUntil: 'networkidle' });
  310 |   await page.evaluate(() => { window.__rapidNavMarker = 'persistent'; });
  311 | 
  312 |   await page.route('**/wallpapers.html', async route => {
  313 |     await new Promise(resolve => setTimeout(resolve, 350));
  314 |     await route.continue();
  315 |   });
  316 | 
  317 |   await page.locator('.top-nav a[href="wallpapers.html"]').click();
  318 |   await page.locator('.top-nav a[href="my-space.html"]').click();
  319 | 
  320 |   await expect(page).toHaveURL(/my-space\.html$/);
  321 |   await expect(page.locator('#favCount')).toBeVisible();
  322 |   expect(await page.evaluate(() => window.__rapidNavMarker)).toBe('persistent');
  323 |   expect(await page.evaluate(() => Number(sessionStorage.getItem('sono.document.loadCount')))).toBe(1);
  324 |   await expect(page.locator('.top-nav a[aria-current="page"]')).toHaveText('MY SPACE');
  325 | });
  326 | 
  327 | 
  328 | 
  329 | test('a failed in-flight route does not discard a newer queued navigation', async ({ page }) => {
  330 |   await page.addInitScript(() => {
  331 |     const key = 'sono.document.loadCount';
  332 |     sessionStorage.setItem(key, String((Number(sessionStorage.getItem(key)) || 0) + 1));
  333 |   });
  334 |   await page.goto('/', { waitUntil: 'networkidle' });
  335 |   await page.route('**/wallpapers.html', async route => {
  336 |     await new Promise(resolve => setTimeout(resolve, 250));
  337 |     await route.abort();
  338 |   });
  339 | 
  340 |   await page.locator('.top-nav a[href="wallpapers.html"]').click();
> 341 |   await page.locator('.top-nav a[href="my-space.html"]').click();
      |                                                          ^ Error: locator.click: Test timeout of 30000ms exceeded.
  342 | 
  343 |   await expect(page).toHaveURL(/my-space\.html$/);
  344 |   await expect(page.locator('#favCount')).toBeVisible();
  345 |   expect(await page.evaluate(() => Number(sessionStorage.getItem('sono.document.loadCount')))).toBe(1);
  346 | });
  347 | 
  348 | test('SPA route modules can be mounted and disposed repeatedly', async ({ page }) => {
  349 |   const pageErrors = [];
  350 |   const failedRequests = [];
  351 |   page.on('pageerror', error => pageErrors.push(error.message));
  352 |   page.on('requestfailed', request => failedRequests.push(request.url()));
  353 | 
  354 |   await page.goto('/', { waitUntil: 'networkidle' });
  355 |   await page.evaluate(() => { window.__sonoLifecycleMarker = 2026; });
  356 | 
  357 |   const routes = [
  358 |     ['worlds.html', '#worldsGrid .wcard'],
  359 |     ['wallpapers.html', '#wpGrid .wp'],
  360 |     ['ambience.html', '.amb-card'],
  361 |     ['my-space.html', '#favCount'],
  362 |     ['index.html', '.hero'],
  363 |     ['worlds.html', '#worldsGrid .wcard'],
  364 |     ['ambience.html', '.amb-card'],
  365 |     ['wallpapers.html', '#wpGrid .wp'],
  366 |     ['my-space.html', '#favCount']
  367 |   ];
  368 | 
  369 |   for (const [route, readySelector] of routes) {
  370 |     await page.locator('.top-nav a[href="' + route + '"]').click();
  371 |     await expect(page.locator(readySelector).first()).toBeVisible();
  372 |     await expect.poll(() => page.evaluate(() => typeof window.SonoRouter.currentDispose)).toBe('function');
  373 |     expect(await page.evaluate(() => window.__sonoLifecycleMarker)).toBe(2026);
  374 |     expect(await page.evaluate(() => document.querySelectorAll('audio').length)).toBe(1);
  375 |   }
  376 | 
  377 |   expect(pageErrors, 'uncaught repeated-route errors').toEqual([]);
  378 |   expect(failedRequests, 'failed repeated-route requests').toEqual([]);
  379 | });
  380 | 
  381 | 
  382 | test('wallpaper search filters by title and category without changing the collection', async ({ page, request }) => {
  383 |   const response = await request.get('data/wallpapers.json');
  384 |   const wallpapers = await response.json();
  385 |   await page.goto('wallpapers.html', { waitUntil: 'networkidle' });
  386 |   await expect(page.locator('#wpGrid .wp')).toHaveCount(119);
  387 | 
  388 |   await page.locator('#wpSearch').fill(wallpapers[0].title);
  389 |   await expect(page.locator('#wpGrid .wp').first()).toBeVisible();
  390 |   expect(await page.locator('#wpGrid .wp').count()).toBeGreaterThan(0);
  391 | 
  392 |   await page.locator('#wpSearch').fill('ocean');
  393 |   await expect(page.locator('#wpGrid .wp').first()).toBeVisible();
  394 |   const labels = await page.locator('#wpGrid .wp-meta span').allTextContents();
  395 |   expect(labels.length).toBeGreaterThan(0);
  396 |   expect(labels.every(label => label === '海洋')).toBe(true);
  397 | 
  398 |   await page.locator('#wpSearch').fill('');
  399 |   await expect(page.locator('#wpGrid .wp')).toHaveCount(119);
  400 |   expect(await request.get('data/wallpapers.json').then(r => r.json()).then(a => a.length)).toBe(119);
  401 | });
  402 | 
  403 | test('audio controls expose clear accessible labels and safe playback status', async ({ page }) => {
  404 |   await page.goto('ambience.html', { waitUntil: 'networkidle' });
  405 | 
  406 |   await expect(page.locator('#pPlay')).toHaveAttribute('aria-label', '播放環境聲');
  407 |   await expect(page.locator('#pStop')).toHaveAttribute('aria-label', '停止環境聲');
  408 | 
  409 |   // Selecting a scene starts playback; the player button then pauses it.
  410 |   await page.locator('.amb-card[data-scene="ocean-dream"]').click();
  411 |   await expect.poll(() => page.evaluate(() => window.SonoAudio.snapshot().state)).toBe('playing');
  412 |   await expect(page.locator('#pPlay')).toHaveAttribute('aria-label', '暫停環境聲');
  413 |   await page.locator('#pPlay').click();
  414 |   await expect.poll(() => page.evaluate(() => window.SonoAudio.snapshot().state)).toBe('paused');
  415 |   await expect(page.locator('#pPlay')).toHaveAttribute('aria-label', '播放環境聲');
  416 | 
  417 |   await page.goto('worlds.html', { waitUntil: 'networkidle' });
  418 |   await page.locator('#worldsGrid .wcard').first().click();
  419 |   await expect(page.locator('#stagePlay')).toHaveAttribute('aria-label', '播放環境聲');
  420 | });
  421 | 
  422 | test('SPA navigation moves focus to the destination heading, including browser history', async ({ page }) => {
  423 |   await page.setViewportSize({ width: 1280, height: 900 });
  424 |   await page.goto('index.html', { waitUntil: 'networkidle' });
  425 |   await page.locator('.top-nav a[href="worlds.html"]').click();
  426 |   await expect(page).toHaveURL(/worlds\.html$/);
  427 |   await expect(page.locator('#main h1')).toBeFocused();
  428 | 
  429 |   await page.goBack();
  430 |   await expect(page).toHaveURL(/index\.html$/);
  431 |   await expect(page.locator('#main h1')).toBeFocused();
  432 | });
  433 | 
  434 | test('reduced-motion preference disables smooth scrolling and long transitions', async ({ page }) => {
  435 |   await page.emulateMedia({ reducedMotion: 'reduce' });
  436 |   await page.goto('index.html', { waitUntil: 'networkidle' });
  437 |   const motion = await page.evaluate(() => ({
  438 |     scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
  439 |     heroTransition: getComputedStyle(document.querySelector('.hero-slide')).transitionDuration,
  440 |     worldImageTransition: getComputedStyle(document.querySelector('.world-card img')).transitionDuration
  441 |   }));
```