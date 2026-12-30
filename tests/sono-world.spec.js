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


test('HOME SONO WORLD wordmark ink aligns on mobile and desktop', async ({ page }) => {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
    await page.setViewportSize(viewport);
    await page.goto('index.html', { waitUntil: 'networkidle' });
    const ink = () => page.evaluate(() => {
      const main = document.querySelector('.hero-title-main');
      const sub = document.querySelector('.hero-title-sub');
      const fontOf = st => st.fontStyle + ' ' + st.fontWeight + ' ' + st.fontSize + ' ' + st.fontFamily;
      const probe = document.createElement('canvas').getContext('2d');
      const glyphInk = (text, st, ls) => {
        probe.font = fontOf(st); probe.letterSpacing = ls || '0px';
        const adv = probe.measureText(text).width;
        const pad = 4, h = Math.ceil(parseFloat(st.fontSize) * 1.7) + 8;
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(adv) + pad * 2 + 4; cv.height = h;
        const c = cv.getContext('2d');
        c.fillStyle = '#000'; c.fillRect(0, 0, cv.width, cv.height);
        c.fillStyle = '#fff'; c.font = fontOf(st); c.letterSpacing = ls || '0px'; c.textBaseline = 'middle';
        c.fillText(text, pad, h / 2);
        const data = c.getImageData(0, 0, cv.width, cv.height).data;
        let minX = -1, maxX = -1;
        for (let y = 0; y < cv.height; y++) {
          for (let x = 0; x < cv.width; x++) {
            if (data[(y * cv.width + x) * 4] > 128) { if (minX < 0 || x < minX) minX = x; if (x > maxX) maxX = x; }
          }
        }
        return { adv, left: minX - pad, right: maxX - pad };
      };
      const ms = getComputedStyle(main), ss = getComputedStyle(sub);
      const mr = main.getBoundingClientRect();
      const spans = sub.children;
      const first = spans[0].getBoundingClientRect();
      const last = spans[spans.length - 1].getBoundingClientRect();
      const mMain = glyphInk(main.textContent.trim(), ms, ms.letterSpacing);
      const mFirst = glyphInk(spans[0].textContent.trim(), ss, '0px');
      const mLast = glyphInk(spans[spans.length - 1].textContent.trim(), ss, '0px');
      const originX = mr.left + (ms.textAlign === 'center' ? (mr.width - mMain.adv) / 2 : 0);
      return {
        mainLeft: originX + mMain.left,
        mainRight: originX + mMain.right,
        subLeft: first.left + mFirst.left,
        subRight: last.left + mLast.right,
        ratio: parseFloat(ss.fontSize) / parseFloat(ms.fontSize)
      };
    });
    await expect.poll(async () => {
      const g = await ink();
      return Math.max(Math.abs(g.mainLeft - g.subLeft), Math.abs(g.mainRight - g.subRight));
    }, { timeout: 5000 }).toBeLessThanOrEqual(1.5);
    const geometry = await ink();
    expect(geometry.ratio).toBeCloseTo(0.5, 2);
    const gaps = await page.evaluate(() => {
      const sub = document.querySelector('.hero-title-sub');
      const ss = getComputedStyle(sub);
      const probe = document.createElement('canvas').getContext('2d');
      const glyphInk = (text, st) => {
        probe.font = st.fontStyle + ' ' + st.fontWeight + ' ' + st.fontSize + ' ' + st.fontFamily;
        const adv = probe.measureText(text).width;
        const pad = 4, h = Math.ceil(parseFloat(st.fontSize) * 1.7) + 8;
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(adv) + pad * 2 + 4; cv.height = h;
        const c = cv.getContext('2d');
        c.fillStyle = '#000'; c.fillRect(0, 0, cv.width, cv.height);
        c.fillStyle = '#fff'; c.font = probe.font; c.textBaseline = 'middle';
        c.fillText(text, pad, h / 2);
        const data = c.getImageData(0, 0, cv.width, cv.height).data;
        let minX = -1, maxX = -1;
        for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) {
          if (data[(y * cv.width + x) * 4] > 128) { if (minX < 0 || x < minX) minX = x; if (x > maxX) maxX = x; }
        }
        return { left: minX - pad, right: maxX - pad };
      };
      const boxes = [...sub.children].map(el => {
        const r = el.getBoundingClientRect();
        const g = glyphInk(el.textContent.trim(), ss);
        return [r.left + g.left, r.left + g.right];
      }).sort((a, b) => a[0] - b[0]);
      const out = [];
      for (let i = 1; i < boxes.length; i++) out.push(+(boxes[i][0] - boxes[i - 1][1]).toFixed(2));
      return out;
    });
    const gapSpread = Math.max(...gaps) - Math.min(...gaps);
    expect(gapSpread, 'ink gaps between WORLD letters are even').toBeLessThanOrEqual(2);
    const btnCompensation = await page.evaluate(() => {
      const b = document.querySelector('.hero-cta .btn');
      const st = getComputedStyle(b);
      return parseFloat(st.paddingLeft) - parseFloat(st.paddingRight);
    });
    const btnFont = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.hero-cta .btn')).fontSize));
    expect(btnCompensation).toBeGreaterThan(btnFont * 0.15);
    expect(btnCompensation).toBeLessThan(btnFont * 0.25);
  }
});

test('content invariants remain six worlds and 119 wallpapers', async ({ request }) => {
  const worldsResponse = await request.get('data/worlds.json');
  const wallpapersResponse = await request.get('data/wallpapers.json');
  const scenesResponse = await request.get('data/scenes.json');
  expect(worldsResponse.ok()).toBeTruthy();
  expect(wallpapersResponse.ok()).toBeTruthy();
  expect(scenesResponse.ok()).toBeTruthy();
  const worlds = await worldsResponse.json();
  const wallpapers = await wallpapersResponse.json();
  const scenes = await scenesResponse.json();
  expect(worlds).toHaveLength(6);
  expect(scenes).toHaveLength(3);
  expect(wallpapers).toHaveLength(119);

  // Check every curated wallpaper image, not only the first visible cards.
  const imagePaths = [...new Set([...worlds, ...wallpapers, ...scenes].map(item => item.image))];
  const imageResponses = await Promise.all(imagePaths.map(path => request.head(path)));
  imageResponses.forEach((response, index) => {
    expect(response.ok(), `wallpaper image must exist: ${imagePaths[index]}`).toBeTruthy();
  });
  for (const world of [...worlds, ...scenes]) {
    expect(world.source).toBe('由專案擁有人使用 Grok（xAI）生成');
    expect(world.author).toBe('專案擁有人');
    // Owner-confirmed AI image provenance does not establish a distribution licence.
    expect(world.license).toBeNull();
  }
  for (const wallpaper of wallpapers) {
    expect(wallpaper.source).toBe('由專案擁有人使用 Grok（xAI）生成');
    expect(wallpaper.author).toBe('專案擁有人');
    // Source provenance is owner-confirmed; do not infer a distribution licence.
    expect(wallpaper.license).toBeNull();
  }
  for (const item of [...worlds, ...wallpapers, ...scenes]) {
    for (const field of ['license', 'source', 'author', 'addedAt', 'premium']) {
      expect(item).toHaveProperty(field);
    }
    expect(item.premium).toBe(false);
  }
  for (const world of [...worlds, ...scenes]) expect(world).not.toHaveProperty('accent');
  for (const wallpaper of wallpapers) {
    expect(wallpaper).not.toHaveProperty('orientation');
    expect(wallpaper).not.toHaveProperty('tags');
  }

  const audioResponse = await request.get('data/audio.json');
  expect(audioResponse.ok()).toBeTruthy();
  const tracks = await audioResponse.json();
  expect(tracks).toHaveLength(6);
  for (const track of tracks) {
    expect(track.license).toBe('CC0 1.0 Universal');
    expect(track.codec).toBe('opus');
    expect(track.loop).toBe(true);
    expect(track.premium).toBe(false);
    for (const field of ['license', 'licenseUrl', 'source', 'author', 'addedAt']) {
      expect(track[field]).toBeTruthy();
    }
    const assetResponse = await request.get(track.file);
    expect(assetResponse.ok()).toBeTruthy();
    expect((await assetResponse.body()).byteLength).toBeLessThan(1000000);
  }

  const swResponse = await request.get('sw.js');
  expect(swResponse.ok()).toBeTruthy();
  const swSource = await swResponse.text();
  expect(swSource).toMatch(/const VERSION = 'sono-world-v\d+';/);
  expect(swSource).toContain("'js/router.js'");
  expect(swSource).toContain("'js/content.js'");
  expect(swSource).toContain("'data/audio.json'");
  expect(swSource).toContain("'data/scenes.json'");
  expect(swSource).toContain("'assets/audio/ocean-dream.opus'");
  expect(swSource).toContain("ignoreSearch: true");
  expect(swSource).toContain("skipWaiting");
  expect(swSource).toContain("clients.claim");
  expect(swSource).toContain("k.startsWith('sono-world-') && k !== VERSION");
});


test('SPA navigation preserves the document and playing audio across routes and history', async ({ page }) => {
  const pageErrors = [];
  const failedRequests = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('requestfailed', request => failedRequests.push(request.url()));

  await page.goto('/', { waitUntil: 'networkidle' });
  await page.evaluate(() => { window.__sonoDocumentMarker = 'same-document'; });

  await page.locator('.top-nav a[href="ambience.html"]').click();
  await expect(page).toHaveURL(/ambience\.html$/);
  await expect(page.locator('.top-nav a[aria-current="page"]')).toHaveText('AMBIENCE');
  await expect(page.locator('.amb-card').first()).toBeVisible();
  await page.locator('.amb-card[data-scene="ocean-dream"]').click();
  await expect.poll(() => page.evaluate(() => window.SonoAudio && window.SonoAudio.snapshot().state)).toBe('playing');

  const initialAudio = await page.evaluate(() => {
    window.SonoAudio.setSleep(5);
    window.__sonoAudioRef = window.SonoAudio;
    return {
      snapshot: window.SonoAudio.snapshot(),
      playing: !window.SonoAudio.element.paused,
      loop: window.SonoAudio.element.loop,
      audioElements: document.querySelectorAll('audio').length,
      src: window.SonoAudio.element.dataset.trackSrc || '',
      mediaSession: ('mediaSession' in navigator) ? {
        title: navigator.mediaSession.metadata ? navigator.mediaSession.metadata.title : null,
        playbackState: navigator.mediaSession.playbackState
      } : null
    };
  });
  expect(initialAudio.snapshot.volume).toBeCloseTo(0.7, 2);
  expect(initialAudio.snapshot.sleepMs).toBe(5);
  expect(initialAudio.playing).toBe(true);
  expect(initialAudio.loop).toBe(true);
  expect(initialAudio.audioElements).toBe(1);
  expect(initialAudio.src).toContain('ocean-dream.opus');
  if (initialAudio.mediaSession) {
    expect(initialAudio.mediaSession.title).toContain('海洋之夢');
    expect(initialAudio.mediaSession.playbackState).toBe('playing');
  }

  await page.locator('.top-nav a[href="wallpapers.html"]').click();
  await expect(page).toHaveURL(/wallpapers\.html$/);
  await expect(page.locator('#wpGrid .wp').first()).toBeVisible();
  await expect.poll(() => page.evaluate(() => ({
    marker: window.__sonoDocumentMarker,
    sameAudio: window.SonoAudio === window.__sonoAudioRef,
    state: window.SonoAudio.snapshot().state,
    scene: window.SonoAudio.snapshot().scene,
    sleepMs: window.SonoAudio.snapshot().sleepMs,
    sleepEndAt: window.SonoAudio.snapshot().sleepEndAt
  }))).toEqual({
    marker: 'same-document',
    sameAudio: true,
    state: initialAudio.snapshot.state,
    scene: initialAudio.snapshot.scene,
    sleepMs: initialAudio.snapshot.sleepMs,
    sleepEndAt: initialAudio.snapshot.sleepEndAt
  });

  await page.locator('.top-nav a[href="my-space.html"]').click();
  await expect(page).toHaveURL(/my-space\.html$/);
  await expect(page.locator('#favCount')).toBeVisible();
  expect(await page.evaluate(() => window.__sonoDocumentMarker)).toBe('same-document');
  expect(await page.evaluate(() => window.SonoAudio === window.__sonoAudioRef)).toBe(true);

  await page.goBack();
  await expect(page).toHaveURL(/wallpapers\.html$/);
  await expect(page.locator('#wpGrid')).toBeVisible();
  expect(await page.evaluate(() => window.__sonoDocumentMarker)).toBe('same-document');

  await page.goForward();
  await expect(page).toHaveURL(/my-space\.html$/);
  await expect(page.locator('#favCount')).toBeVisible();
  expect(await page.evaluate(() => window.SonoAudio === window.__sonoAudioRef)).toBe(true);
  await page.evaluate(() => window.SonoAudio.setSleep(0));
  expect(pageErrors, 'uncaught SPA navigation errors').toEqual([]);
  expect(failedRequests, 'failed SPA navigation requests').toEqual([]);
});


test('rapid SPA link clicks queue the latest destination without a document reload', async ({ page }) => {
  await page.addInitScript(() => {
    const key = 'sono.document.loadCount';
    sessionStorage.setItem(key, String((Number(sessionStorage.getItem(key)) || 0) + 1));
  });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.evaluate(() => { window.__rapidNavMarker = 'persistent'; });

  await page.route('**/wallpapers.html', async route => {
    await new Promise(resolve => setTimeout(resolve, 350));
    await route.continue();
  });

  await page.locator('.top-nav a[href="wallpapers.html"]').click();
  await page.locator('.top-nav a[href="my-space.html"]').click();

  await expect(page).toHaveURL(/my-space\.html$/);
  await expect(page.locator('#favCount')).toBeVisible();
  expect(await page.evaluate(() => window.__rapidNavMarker)).toBe('persistent');
  expect(await page.evaluate(() => Number(sessionStorage.getItem('sono.document.loadCount')))).toBe(1);
  await expect(page.locator('.top-nav a[aria-current="page"]')).toHaveText('MY SPACE');
});



test('a failed in-flight route does not discard a newer queued navigation', async ({ page }) => {
  await page.addInitScript(() => {
    const key = 'sono.document.loadCount';
    sessionStorage.setItem(key, String((Number(sessionStorage.getItem(key)) || 0) + 1));
  });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.route('**/wallpapers.html', async route => {
    await new Promise(resolve => setTimeout(resolve, 250));
    await route.abort();
  });

  await page.locator('.top-nav a[href="wallpapers.html"]').click();
  await page.locator('.top-nav a[href="my-space.html"]').click();

  await expect(page).toHaveURL(/my-space\.html$/);
  await expect(page.locator('#favCount')).toBeVisible();
  expect(await page.evaluate(() => Number(sessionStorage.getItem('sono.document.loadCount')))).toBe(1);
});

test('SPA route modules can be mounted and disposed repeatedly', async ({ page }) => {
  const pageErrors = [];
  const failedRequests = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('requestfailed', request => failedRequests.push(request.url()));

  await page.goto('/', { waitUntil: 'networkidle' });
  await page.evaluate(() => { window.__sonoLifecycleMarker = 2026; });

  const routes = [
    ['worlds.html', '#worldsGrid .wcard'],
    ['wallpapers.html', '#wpGrid .wp'],
    ['ambience.html', '.amb-card'],
    ['my-space.html', '#favCount'],
    ['index.html', '.hero'],
    ['worlds.html', '#worldsGrid .wcard'],
    ['ambience.html', '.amb-card'],
    ['wallpapers.html', '#wpGrid .wp'],
    ['my-space.html', '#favCount']
  ];

  for (const [route, readySelector] of routes) {
    await page.locator('.top-nav a[href="' + route + '"]').click();
    await expect(page.locator(readySelector).first()).toBeVisible();
    await expect.poll(() => page.evaluate(() => typeof window.SonoRouter.currentDispose)).toBe('function');
    expect(await page.evaluate(() => window.__sonoLifecycleMarker)).toBe(2026);
    expect(await page.evaluate(() => document.querySelectorAll('audio').length)).toBe(1);
  }

  expect(pageErrors, 'uncaught repeated-route errors').toEqual([]);
  expect(failedRequests, 'failed repeated-route requests').toEqual([]);
});


test('wallpaper search filters by title and category without changing the collection', async ({ page, request }) => {
  const response = await request.get('data/wallpapers.json');
  const wallpapers = await response.json();
  await page.goto('wallpapers.html', { waitUntil: 'networkidle' });
  await expect(page.locator('#wpGrid .wp')).toHaveCount(119);

  await page.locator('#wpSearch').fill(wallpapers[0].title);
  await expect(page.locator('#wpGrid .wp').first()).toBeVisible();
  expect(await page.locator('#wpGrid .wp').count()).toBeGreaterThan(0);

  await page.locator('#wpSearch').fill('ocean');
  await expect(page.locator('#wpGrid .wp').first()).toBeVisible();
  const labels = await page.locator('#wpGrid .wp-meta span').allTextContents();
  expect(labels.length).toBeGreaterThan(0);
  expect(labels.every(label => label === '海洋')).toBe(true);

  await page.locator('#wpSearch').fill('');
  await expect(page.locator('#wpGrid .wp')).toHaveCount(119);
  expect(await request.get('data/wallpapers.json').then(r => r.json()).then(a => a.length)).toBe(119);
});

test('audio controls expose clear accessible labels and safe playback status', async ({ page }) => {
  await page.goto('ambience.html', { waitUntil: 'networkidle' });

  await expect(page.locator('#pPlay')).toHaveAttribute('aria-label', '播放環境聲');
  await expect(page.locator('#pStop')).toHaveAttribute('aria-label', '停止環境聲');

  // Selecting a scene starts playback; the player button then pauses it.
  await page.locator('.amb-card[data-scene="ocean-dream"]').click();
  await expect.poll(() => page.evaluate(() => window.SonoAudio.snapshot().state)).toBe('playing');
  await expect(page.locator('#pPlay')).toHaveAttribute('aria-label', '暫停環境聲');
  await page.locator('#pPlay').click();
  await expect.poll(() => page.evaluate(() => window.SonoAudio.snapshot().state)).toBe('paused');
  await expect(page.locator('#pPlay')).toHaveAttribute('aria-label', '播放環境聲');

  await page.goto('worlds.html', { waitUntil: 'networkidle' });
  await page.locator('#worldsGrid .wcard').first().click();
  await expect(page.locator('#stagePlay')).toHaveAttribute('aria-label', '播放環境聲');
});

test('SPA navigation moves focus to the destination heading, including browser history', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('index.html', { waitUntil: 'networkidle' });
  await page.locator('.top-nav a[href="worlds.html"]').click();
  await expect(page).toHaveURL(/worlds\.html$/);
  await expect(page.locator('#main h1')).toBeFocused();

  await page.goBack();
  await expect(page).toHaveURL(/index\.html$/);
  await expect(page.locator('#main h1')).toBeFocused();
});

test('reduced-motion preference disables smooth scrolling and long transitions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('index.html', { waitUntil: 'networkidle' });
  const motion = await page.evaluate(() => ({
    scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
    heroTransition: getComputedStyle(document.querySelector('.hero-slide')).transitionDuration,
    worldImageTransition: getComputedStyle(document.querySelector('.world-card img')).transitionDuration
  }));
  expect(motion.scrollBehavior).toBe('auto');
  expect(motion.heroTransition.split(',').every(value => parseFloat(value) <= 0.01)).toBe(true);
  expect(motion.worldImageTransition.split(',').every(value => parseFloat(value) <= 0.01)).toBe(true);
});

test('skip link moves focus to the main landmark on every primary page', async ({ page }) => {
  for (const route of ['index.html', 'worlds.html', 'ambience.html', 'wallpapers.html', 'my-space.html']) {
    await page.goto(route, { waitUntil: 'networkidle' });
    await page.keyboard.press('Tab');
    await expect(page.locator('.skip'), route).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#main'), route).toBeFocused();
  }
});

test('wallpaper category filter keeps keyboard focus after rerender', async ({ page }) => {
  await page.goto('wallpapers.html', { waitUntil: 'networkidle' });
  const ocean = page.locator('#chips [data-filter="ocean"]');
  await expect(ocean).toBeVisible();
  await ocean.focus();
  await page.keyboard.press('Enter');
  const selected = page.locator('#chips [data-filter="ocean"]');
  await expect(selected).toHaveAttribute('aria-pressed', 'true');
  await expect(selected).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#chips [data-filter="forest"]')).toBeFocused();
});

test('wallpaper preview dialog is labelled and restores focus to its opener', async ({ page }) => {
  await page.goto('wallpapers.html', { waitUntil: 'networkidle' });
  const opener = page.locator('#wpGrid .wp-open').first();
  await expect(opener).toBeVisible();
  await opener.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAccessibleName(await page.locator('#lbTitle').textContent());
  await expect(dialog).toHaveAttribute('aria-describedby', 'lbDesc');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test('unfavoriting from preview refreshes the favorites filter after close', async ({ page }) => {
  await page.goto('wallpapers.html', { waitUntil: 'networkidle' });
  const firstCard = page.locator('#wpGrid .wp').first();
  const id = await firstCard.locator('.wp-fav').getAttribute('data-fav');
  await firstCard.locator('.wp-fav').click();
  await page.locator('#chips [data-filter="favs"]').click();
  const favoriteCard = page.locator('#wpGrid [data-open="' + id + '"]');
  await expect(favoriteCard).toBeVisible();
  await favoriteCard.click();

  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const favorite = page.locator('#lbFav');
  await expect(favorite).toHaveAttribute('aria-pressed', 'true');
  await favorite.click();
  await expect(favorite).toHaveAttribute('aria-pressed', 'false');
  await expect(dialog).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.locator('#wpGrid .empty')).toContainText('尚未收藏任何桌布');
  await expect(page.locator('#chips [data-filter="favs"]')).toBeFocused();
});

test('wallpaper favorites synchronize between open tabs', async ({ context }) => {
  const first = await context.newPage();
  const second = await context.newPage();
  await first.goto('wallpapers.html', { waitUntil: 'networkidle' });
  await second.goto('wallpapers.html', { waitUntil: 'networkidle' });

  const firstFavorite = first.locator('#wpGrid .wp-fav').first();
  const id = await firstFavorite.getAttribute('data-fav');
  const secondFavorite = second.locator('#wpGrid [data-fav="' + id + '"]');
  await expect(secondFavorite).toHaveAttribute('aria-pressed', 'false');

  await firstFavorite.click();
  await expect(secondFavorite).toHaveAttribute('aria-pressed', 'true');
  await secondFavorite.click();
  await expect(firstFavorite).toHaveAttribute('aria-pressed', 'false');
});

test('My Space favorites refresh when another tab changes a wallpaper favorite', async ({ context }) => {
  const space = await context.newPage();
  const wallpapers = await context.newPage();
  await space.goto('my-space.html', { waitUntil: 'networkidle' });
  await wallpapers.goto('wallpapers.html', { waitUntil: 'networkidle' });
  await expect(space.locator('#favCount')).toHaveText('0 張');

  const favorite = wallpapers.locator('#wpGrid .wp-fav').first();
  await favorite.click();
  await expect(space.locator('#favCount')).toHaveText('1 張');
  await expect(space.locator('#favPreview a')).toHaveCount(1);

  await favorite.click();
  await expect(space.locator('#favCount')).toHaveText('0 張');
  await expect(space.locator('#favPreview .empty')).toContainText('尚未收藏桌布');
});

test('wallpaper preview arrow shortcuts do not hijack focused controls', async ({ page }) => {
  await page.goto('wallpapers.html', { waitUntil: 'networkidle' });
  await page.locator('#wpGrid .wp-open').first().click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();

  const initialTitle = await page.locator('#lbTitle').textContent();
  const favorite = page.locator('#lbFav');
  await favorite.focus();
  await page.keyboard.press('ArrowRight');
  await expect(favorite).toBeFocused();
  await expect(page.locator('#lbTitle')).toHaveText(initialTitle);

  const next = page.locator('#lbNext');
  await next.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(next).toBeFocused();
  await expect(page.locator('#lbTitle')).toHaveText(initialTitle);

  await favorite.click();
  await expect(favorite).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#lbTitle')).toHaveText(initialTitle);

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('immersive scene arrow shortcuts do not hijack focused controls', async ({ page }) => {
  await page.goto('worlds.html', { waitUntil: 'networkidle' });
  await page.locator('#worldsGrid .wcard').first().click();
  await expect(page.locator('#stage')).toBeVisible();

  const title = await page.locator('#stageTitle').textContent();
  const sleep = page.locator('#stageSleep');
  await sleep.focus();
  await page.keyboard.press('ArrowRight');
  await expect(sleep).toBeFocused();
  await expect(page.locator('#stageTitle')).toHaveText(title);

  const play = page.locator('#stagePlay');
  await play.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(play).toBeFocused();
  await expect(page.locator('#stageTitle')).toHaveText(title);

  await page.keyboard.press('Escape');
  await expect(page.locator('#stage')).toBeHidden();
});

test('immersive world dialog traps keyboard focus and restores the opener', async ({ page }) => {
  await page.goto('worlds.html', { waitUntil: 'networkidle' });
  const opener = page.locator('#worldsGrid .wcard').first();
  await opener.click();
  await expect(page.locator('#stage')).toBeVisible();
  await expect(page.locator('#stageBack')).toBeFocused();

  await page.keyboard.press('Shift+Tab');
  await expect(page.locator('#stageSleep')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#stageBack')).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(page.locator('#stage')).toBeHidden();
  await expect(opener).toBeFocused();
});

test('closing the world stage keeps ambience playing across in-app navigation', async ({ page }) => {
  await page.goto('worlds.html', { waitUntil: 'networkidle' });
  await page.locator('#worldsGrid .wcard').first().click();
  await expect(page.locator('#stage')).toBeVisible();
  await page.locator('#stagePlay').click();
  await expect.poll(() => page.evaluate(() => window.SonoAudio.snapshot().state)).toBe('playing');
  const scene = await page.evaluate(() => window.SonoAudio.snapshot().scene);

  await page.locator('#stageBack').click();
  await expect(page.locator('#stage')).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.SonoAudio.snapshot().state)).toBe('playing');
  expect(await page.evaluate(() => window.SonoAudio.snapshot().scene)).toBe(scene);

  await page.locator('.top-nav a[href="wallpapers.html"]').click();
  await expect(page).toHaveURL(/wallpapers\.html$/);
  await expect.poll(() => page.evaluate(() => window.SonoAudio.snapshot().state)).toBe('playing');
  expect(await page.evaluate(() => window.SonoAudio.snapshot().scene)).toBe(scene);
});

test('rapid scene changes and stop cannot resurrect stale audio requests', async ({ page }) => {
  await page.goto('ambience.html', { waitUntil: 'networkidle' });

  const results = await page.evaluate(() => Promise.all([
    window.SonoAudio.play('ocean-dream'),
    window.SonoAudio.play('forest-sanctuary'),
    window.SonoAudio.play('rainy-retreat')
  ]));
  expect(results[2]).toBe(true);
  await expect.poll(() => page.evaluate(() => window.SonoAudio.snapshot().state)).toBe('playing');
  expect(await page.evaluate(() => window.SonoAudio.snapshot().scene)).toBe('rainy-retreat');
  expect(await page.evaluate(() => window.SonoAudio.element.dataset.trackSrc || '')).toContain('rainy-retreat.opus');

  const staleResult = await page.evaluate(async () => {
    const audio = window.SonoAudio.element;
    await window.SonoAudio.stop();
    const originalPlay = audio.play;
    let releasePlay;
    audio.play = () => new Promise(resolve => { releasePlay = resolve; });

    const pending = window.SonoAudio.play('cosmic-silence');
    const deadline = Date.now() + 2000;
    while (!releasePlay && Date.now() < deadline) {
      await new Promise(resolve => setTimeout(resolve, 10));
    }
    if (!releasePlay) {
      audio.play = originalPlay;
      throw new Error('The pending audio.play() request did not start');
    }

    await window.SonoAudio.stop();
    releasePlay();
    const result = await pending;
    audio.play = originalPlay;
    return result;
  });
  expect(staleResult).toBe(false);
  await expect.poll(() => page.evaluate(() => window.SonoAudio.snapshot().state)).toBe('stopped');
  expect(await page.evaluate(() => ({
    scene: window.SonoAudio.snapshot().scene,
    source: window.SonoAudio.element.getAttribute('src')
  }))).toEqual({ scene: null, source: null });
});


test('procedural electronic mode loops in Web Audio and can switch back to source recordings', async ({ page }) => {
  await page.goto('ambience.html', { waitUntil: 'networkidle' });
  await page.locator('#pMode').selectOption('synth');
  await page.locator('.amb-card[data-scene="ocean-dream"]').click();
  await expect.poll(() => page.evaluate(() => window.SonoAudio.snapshot().state)).toBe('playing');

  const synth = await page.evaluate(() => ({
    mode: window.SonoAudio.snapshot().audioMode,
    currentMode: window.SonoAudio.snapshot().currentMode,
    engine: window.SonoAudio.snapshot().engine,
    gaplessLoop: window.SonoAudio.snapshot().gaplessLoop,
    track: window.SonoAudio.element.dataset.trackSrc,
    saved: localStorage.getItem('sono.audio.mode')
  }));
  expect(synth.mode).toBe('synth');
  expect(synth.currentMode).toBe('synth');
  expect(synth.engine).toBe('web-audio-loop');
  expect(synth.gaplessLoop).toBe(true);
  expect(synth.track).toBe('procedural-synth:ocean-dream');
  expect(synth.saved).toBe('synth');

  await page.locator('#pMode').selectOption('recording');
  await expect.poll(() => page.evaluate(() => window.SonoAudio.snapshot().currentMode)).toBe('recording');
  const recording = await page.evaluate(() => ({
    mode: window.SonoAudio.snapshot().audioMode,
    state: window.SonoAudio.snapshot().state,
    track: window.SonoAudio.element.dataset.trackSrc || '',
    saved: localStorage.getItem('sono.audio.mode')
  }));
  expect(recording.mode).toBe('recording');
  expect(recording.state).toBe('playing');
  expect(recording.track).toContain('ocean-dream.opus');
  expect(recording.saved).toBe('recording');
});

test('sound mode preference is shared by Ambience and Worlds and survives reload', async ({ page }) => {
  await page.goto('ambience.html', { waitUntil: 'networkidle' });
  await page.locator('#pMode').selectOption('synth');
  await page.locator('.top-nav a[href="worlds.html"]').click();
  await page.locator('.wcard').first().click();
  await expect(page.locator('#stageMode')).toHaveValue('synth');

  await page.locator('#stageMode').selectOption('recording');
  await expect.poll(() => page.evaluate(() => window.SonoAudio.getMode())).toBe('recording');
  await page.locator('#stageBack').click();
  await page.reload({ waitUntil: 'networkidle' });
  await page.locator('.wcard').first().click();
  await expect(page.locator('#stageMode')).toHaveValue('recording');
});

test('audio exposes the active track while using a decoded looping buffer when supported', async ({ page }) => {
  await page.goto('ambience.html', { waitUntil: 'networkidle' });
  await page.locator('.amb-card[data-scene="ocean-dream"]').click();
  await expect.poll(() => page.evaluate(() => window.SonoAudio.snapshot().state)).toBe('playing');

  const playback = await page.evaluate(() => ({
    engine: window.SonoAudio.snapshot().engine,
    gaplessLoop: window.SonoAudio.snapshot().gaplessLoop,
    loop: window.SonoAudio.element.loop,
    streamSink: !!window.SonoAudio.element.srcObject,
    track: window.SonoAudio.element.dataset.trackSrc || ''
  }));
  expect(playback.track).toContain('ocean-dream.opus');
  expect(playback.loop).toBe(true);
  expect(['web-audio-loop', 'html-audio-fallback']).toContain(playback.engine);
  if (playback.engine === 'web-audio-loop') {
    expect(playback.gaplessLoop).toBe(true);
    expect(playback.streamSink).toBe(true);
  } else {
    expect(playback.gaplessLoop).toBe(false);
  }
});

test('an error event without a current MediaError cannot poison active playback', async ({ page }) => {
  await page.goto('ambience.html', { waitUntil: 'networkidle' });
  await page.evaluate(() => window.SonoAudio.play('ocean-dream'));
  await expect.poll(() => page.evaluate(() => window.SonoAudio.snapshot().state)).toBe('playing');

  const result = await page.evaluate(() => {
    const audio = window.SonoAudio.element;
    const hadError = !!audio.error;
    audio.dispatchEvent(new Event('error'));
    return {
      hadError,
      mediaError: !!audio.error,
      state: window.SonoAudio.snapshot().state,
      scene: window.SonoAudio.snapshot().scene,
      message: window.SonoAudio.snapshot().error
    };
  });
  expect(result.hadError).toBe(false);
  expect(result.mediaError).toBe(false);
  expect(result.state).toBe('playing');
  expect(result.scene).toBe('ocean-dream');
  expect(result.message).toBe('');
});

test('a newer play request supersedes an in-progress manual stop fade', async ({ page }) => {
  await page.goto('ambience.html', { waitUntil: 'networkidle' });
  await page.evaluate(() => window.SonoAudio.play('ocean-dream'));
  await expect.poll(() => page.evaluate(() => window.SonoAudio.snapshot().state)).toBe('playing');

  const result = await page.evaluate(async () => {
    const audio = window.SonoAudio.element;
    const originalPlay = audio.play;
    audio.play = () => Promise.resolve();
    const stopping = window.SonoAudio.stop();
    const starting = window.SonoAudio.play('forest-sanctuary');
    const stopResult = await stopping;
    const playResult = await starting;
    audio.play = originalPlay;
    return {
      stopResult,
      playResult,
      state: window.SonoAudio.snapshot().state,
      scene: window.SonoAudio.snapshot().scene,
      source: audio.dataset.trackSrc || null
    };
  });

  expect(result.stopResult).toBe(false);
  expect(result.playResult).toBe(true);
  expect(result.state).toBe('playing');
  expect(result.scene).toBe('forest-sanctuary');
  expect(result.source).toContain('forest-sanctuary.opus');
});


test('recent ambience playback is local, deduplicated and capped at ten', async ({ page }) => {
  await page.goto('ambience.html', { waitUntil: 'networkidle' });
  const scenes = ['ocean-dream', 'forest-sanctuary', 'aurora-night', 'cosmic-silence', 'rainy-retreat', 'dreamscape'];
  for (const scene of scenes) {
    await page.locator('.amb-card[data-scene="' + scene + '"]').click();
    await expect.poll(() => page.evaluate(() => window.SonoAudio.snapshot().state)).toBe('playing');
    await expect.poll(() => page.evaluate(() => window.SonoAudio.getRecent()[0])).toBe(scene);
    const playback = await page.evaluate(() => ({
      readyState: window.SonoAudio.element.readyState,
      error: window.SonoAudio.snapshot().error,
      source: (window.SonoAudio.element.dataset.trackSrc || '')
    }));
    expect(playback.readyState).toBeGreaterThanOrEqual(2);
    expect(playback.error).toBe('');
    expect(playback.source).toContain(scene + '.opus');
  }

  await page.locator('.amb-card[data-scene="ocean-dream"]').click();
  await expect.poll(() => page.evaluate(() => window.SonoAudio.getRecent()[0])).toBe('ocean-dream');
  const recent = await page.evaluate(() => window.SonoAudio.getRecent());
  expect(recent).toHaveLength(6);
  expect(new Set(recent).size).toBe(6);

  await page.locator('.top-nav a[href="my-space.html"]').click();
  await expect(page.locator('#recentPlayback .recent-item').first()).toBeVisible();
  await expect(page.locator('#recentPlayback .recent-item').first()).toHaveAttribute('href', /scene=ocean-dream/);
  await page.locator('#recentPlayback .recent-item').first().click();
  await expect(page).toHaveURL(/ambience\.html\?scene=ocean-dream$/);
  await expect(page.locator('.amb-card[data-scene="ocean-dream"]')).toHaveAttribute('aria-pressed', 'true');
});

test('daily wallpaper pick is stable for a date and changes the following day', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const pick = page.locator('#dailyPick a');
  await expect(pick).toBeVisible();
  const today = await pick.getAttribute('data-date');
  const todayIndex = Number(await pick.getAttribute('data-index'));
  const tomorrowIndex = await page.evaluate(date => {
    const d = new Date(date + 'T00:00:00');
    d.setDate(d.getDate() + 1);
    return window.SonoDailyPick.indexForDate(window.SonoDailyPick.dateKey(d), 119);
  }, today);
  expect(tomorrowIndex).not.toBe(todayIndex);

  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.locator('#dailyPick a')).toBeVisible();
  expect(Number(await page.locator('#dailyPick a').getAttribute('data-index'))).toBe(todayIndex);

  const href = await page.locator('#dailyPick a').getAttribute('href');
  await page.locator('#dailyPick a').click();
  await expect(page).toHaveURL(/wallpapers\.html\?open=/);
  await expect(page.locator('#lb')).toBeVisible();
  expect(await page.locator('#lbTitle').textContent()).toBeTruthy();
  expect(href).toContain('open=');
});

test('sleep timer persists an absolute deadline and fades to stop after expiry', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-29T12:00:00Z') });
  await page.goto('ambience.html', { waitUntil: 'networkidle' });
  await page.locator('.amb-card[data-scene="ocean-dream"]').click();
  await expect.poll(() => page.evaluate(() => window.SonoAudio.snapshot().state)).toBe('playing');

  const before = await page.evaluate(() => {
    window.SonoAudio.setSleep(0.001);
    return {
      endAt: window.SonoAudio.snapshot().sleepEndAt,
      stored: Number(localStorage.getItem('sono.sleep.endAt'))
    };
  });
  expect(before.endAt).toBeGreaterThan(0);
  expect(before.stored).toBe(before.endAt);

  await page.clock.runFor(60);
  await page.clock.runFor(30000);
  await expect.poll(() => page.evaluate(() => window.SonoAudio.snapshot().state)).toBe('stopped');
  const after = await page.evaluate(() => ({
    endAt: window.SonoAudio.snapshot().sleepEndAt,
    stored: localStorage.getItem('sono.sleep.endAt'),
    source: window.SonoAudio.element.getAttribute('src')
  }));
  expect(after.endAt).toBe(0);
  expect(after.stored).toBeNull();
  expect(after.source).toBeNull();
});




test('sleep timer reconciles an expired deadline after background timer throttling', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-29T12:00:00Z') });
  await page.goto('ambience.html', { waitUntil: 'networkidle' });
  await page.evaluate(() => window.SonoAudio.play('ocean-dream'));
  await expect.poll(() => page.evaluate(() => window.SonoAudio.snapshot().state)).toBe('playing');

  await page.evaluate(() => {
    const nativeSetTimeout = window.setTimeout.bind(window);
    let delayedFirstTimer = false;
    window.setTimeout = function (callback, delay) {
      if (!delayedFirstTimer && delay > 0 && delay < 1000) {
        delayedFirstTimer = true;
        return nativeSetTimeout(function () {}, 1000000);
      }
      return nativeSetTimeout.apply(window, arguments);
    };
    window.SonoAudio.setSleep(0.001);
  });

  await page.clock.runFor(100);
  const overdue = await page.evaluate(() => ({
    state: window.SonoAudio.snapshot().state,
    remaining: window.SonoAudio.snapshot().sleepRemaining,
    deadline: window.SonoAudio.snapshot().sleepEndAt
  }));
  expect(overdue.state).toBe('playing');
  expect(overdue.remaining).toBe(0);
  expect(overdue.deadline).toBeGreaterThan(0);

  await page.evaluate(() => {
    const nativeSetInterval = window.setInterval.bind(window);
    window.__sonoFadeIntervals = 0;
    window.setInterval = function (callback, delay) {
      if (delay === 30) window.__sonoFadeIntervals++;
      return nativeSetInterval.apply(window, arguments);
    };
    document.dispatchEvent(new Event('visibilitychange'));
    window.dispatchEvent(new Event('pageshow'));
    window.dispatchEvent(new Event('focus'));
  });
  await page.clock.runFor(1); // Flush the zero-delay expiry callback before observing its fade interval.
  const fades = await page.evaluate(() => window.__sonoFadeIntervals);
  expect(fades).toBe(1);

  await page.clock.runFor(30000);
  await expect.poll(() => page.evaluate(() => window.SonoAudio.snapshot().state)).toBe('stopped');
  const after = await page.evaluate(() => ({
    deadline: window.SonoAudio.snapshot().sleepEndAt,
    source: window.SonoAudio.element.getAttribute('src')
  }));
  expect(after.deadline).toBe(0);
  expect(after.source).toBeNull();
});

test('a new scene selected during sleep-expiry fade cancels the stale auto-stop', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-29T12:00:00Z') });
  await page.goto('ambience.html', { waitUntil: 'networkidle' });
  await page.evaluate(() => window.SonoAudio.play('ocean-dream'));
  await expect.poll(() => page.evaluate(() => window.SonoAudio.snapshot().state)).toBe('playing');

  await page.evaluate(() => window.SonoAudio.setSleep(0.001));
  await page.clock.fastForward(60);
  await page.evaluate(() => window.SonoAudio.play('forest-sanctuary'));
  await expect.poll(() => page.evaluate(() => window.SonoAudio.snapshot().state)).toBe('playing');

  const result = await page.evaluate(() => ({
    state: window.SonoAudio.snapshot().state,
    scene: window.SonoAudio.snapshot().scene,
    sleepEndAt: window.SonoAudio.snapshot().sleepEndAt,
    storedDeadline: localStorage.getItem('sono.sleep.endAt'),
    source: (window.SonoAudio.element.dataset.trackSrc || '')
  }));
  expect(result.state).toBe('playing');
  expect(result.scene).toBe('forest-sanctuary');
  expect(result.sleepEndAt).toBe(0);
  expect(result.storedDeadline).toBeNull();
  expect(result.source).toContain('forest-sanctuary.opus');
});





test('PWA manifest, primary-page metadata and icon dimensions are consistent', async ({ request }) => {
  const manifestResponse = await request.get('manifest.webmanifest');
  expect(manifestResponse.ok()).toBeTruthy();
  const manifest = await manifestResponse.json();

  expect(manifest.lang).toBe('zh-HK');
  expect(manifest.dir).toBe('ltr');
  expect(manifest.display).toBe('standalone');
  expect(manifest.orientation).toBe('portrait');
  expect(manifest.id).toBe('./');
  expect(manifest.start_url).toBe('./');
  expect(manifest.scope).toBe('./');
  expect(manifest.theme_color).toBe('#060b18');
  expect(manifest.background_color).toBe('#060b18');
  expect(manifest.short_name).toBe('SONO WORLD');
  expect(manifest.icons).toEqual(expect.arrayContaining([
    expect.objectContaining({ src: 'assets/sono-icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }),
    expect.objectContaining({ src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' }),
    expect.objectContaining({ src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }),
    expect.objectContaining({ src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' })
  ]));

  const deploymentPage = new URL('my-space.html', 'https://example.github.io/sono/');
  const manifestUrl = new URL('manifest.webmanifest', deploymentPage);
  expect(new URL(manifest.start_url, manifestUrl).pathname).toBe('/sono/');
  expect(new URL(manifest.scope, manifestUrl).pathname).toBe('/sono/');
  expect(new URL('sw.js', deploymentPage).pathname).toBe('/sono/sw.js');
  expect(new URL('assets/sono-icon.svg', manifestUrl).pathname).toBe('/sono/assets/sono-icon.svg');

  for (const [route] of routes) {
    const response = await request.get(route);
    expect(response.ok(), route).toBeTruthy();
    const html = await response.text();
    expect(html, route).toMatch(/<html lang="zh-HK"/);
    expect(html, route).toMatch(/<meta name="viewport"/);
    expect(html, route).toMatch(/<link rel="manifest" href="manifest\.webmanifest"/);
    expect(html, route).toMatch(/<meta name="theme-color"/);
    expect(html, route).toMatch(/<link rel="icon" type="image\/svg\+xml" href="assets\/sono-icon\.svg"/);
    expect(html, route).toMatch(/<link rel="icon" type="image\/png" sizes="32x32" href="favicon-32x32\.png"/);
    expect(html, route).toMatch(/<link rel="icon" type="image\/png" sizes="16x16" href="favicon-16x16\.png"/);
    expect(html, route).toMatch(/<link rel="apple-touch-icon" href="apple-touch-icon\.png"/);
    expect(html, route).toMatch(/<link rel="stylesheet" href="css\/sono\.css"/);
  }

  const vectorIcon = await request.get('assets/sono-icon.svg');
  expect(vectorIcon.ok()).toBeTruthy();
  expect(vectorIcon.headers()['content-type']).toContain('image/svg+xml');
  expect(await vectorIcon.text()).toContain('<svg');

  const appleIcon = await request.get('apple-touch-icon.png');
  expect(appleIcon.ok()).toBeTruthy();
  const appleBytes = await appleIcon.body();
  expect(appleBytes.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  expect(appleBytes.readUInt32BE(16)).toBeGreaterThan(0);
  expect(appleBytes.readUInt32BE(20)).toBeGreaterThan(0);

  const pngSizes = { 'icon-192.png': 192, 'icon-512.png': 512, 'icon-maskable-512.png': 512, 'favicon-32x32.png': 32, 'favicon-16x16.png': 16 };
  for (const [file, size] of Object.entries(pngSizes)) {
    const png = await request.get(file);
    expect(png.ok(), file).toBeTruthy();
    const bytes = await png.body();
    expect(bytes.subarray(0, 8), file).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    expect(bytes.readUInt32BE(16), file).toBe(size);
    expect(bytes.readUInt32BE(20), file).toBe(size);
  }
});

test('installed app icons are full-bleed opaque and named SONO WORLD', async ({ page, request }) => {
  await page.goto('index.html', { waitUntil: 'domcontentloaded' });
  const manifest = await (await request.get('manifest.webmanifest')).json();
  expect(manifest.name).toBe('SONO WORLD');
  expect(manifest.short_name).toBe('SONO WORLD');
  const maskable = manifest.icons.find(icon => icon.purpose === 'maskable');
  expect(maskable).toBeTruthy();
  expect(maskable.sizes).toBe('512x512');
  for (const file of ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png']) {
    const opaque = await page.evaluate(async (src) => {
      const img = new Image(); img.src = src; await img.decode();
      const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
      const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0);
      const w = img.naturalWidth - 2, h = img.naturalHeight - 2;
      return [[1, 1], [w, 1], [1, h], [w, h]].every(([x, y]) => ctx.getImageData(x, y, 1, 1).data[3] === 255);
    }, '/' + file);
    expect(opaque, file + ' corners must be opaque so Android shows no white plate').toBe(true);
  }
});

test.describe('offline PWA acceptance', () => {
test.use({ serviceWorkers: 'allow' });

test('Service Worker ignores colliding entries in unrelated origin caches', async ({ page }) => {
  await page.route('**/js/app.js', route => route.fulfill({
    status: 200,
    contentType: 'application/javascript',
    body: ''
  }));
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    const foreign = await caches.open('another-app-cache');
    await foreign.put('/js/content.js', new Response('window.__foreignCacheExecuted = true;', {
      headers: { 'Content-Type': 'application/javascript' }
    }));
  });
  await page.unroute('**/js/app.js');
  await page.reload({ waitUntil: 'networkidle' });
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload({ waitUntil: 'networkidle' });
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await page.reload({ waitUntil: 'networkidle' });

  const result = await page.evaluate(async () => ({
    foreignCodeExecuted: window.__foreignCacheExecuted === true,
    contentApiAvailable: !!window.SonoContent,
    sonoCache: (await caches.keys()).some(key => /^sono-world-v\d+$/.test(key))
  }));
  expect(result.foreignCodeExecuted).toBe(false);
  expect(result.contentApiAvailable).toBe(true);
  expect(result.sonoCache).toBe(true);
});

test('Service Worker update waits for an existing controlled client to close', async ({ page, context }) => {
  await page.goto('/tests/fixtures/client.html', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => navigator.serviceWorker.register('/tests/fixtures/sw-update-v1.js', { scope: '/tests/fixtures/' }));
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);

  const activeBeforeUpdate = await page.evaluate(() => new Promise(resolve => {
    const channel = new MessageChannel();
    channel.port1.onmessage = event => resolve(event.data);
    navigator.serviceWorker.controller.postMessage('version', [channel.port2]);
  }));
  expect(activeBeforeUpdate).toBe('v1');

  await page.evaluate(() => navigator.serviceWorker.register('/tests/fixtures/sw-update-v2.js', { scope: '/tests/fixtures/' }));
  await expect.poll(() => page.evaluate(async () => {
    const registration = await navigator.serviceWorker.getRegistration('/tests/fixtures/');
    return !!registration && !!registration.waiting;
  })).toBe(true);

  const stillControlledByOldWorker = await page.evaluate(() => new Promise(resolve => {
    const channel = new MessageChannel();
    channel.port1.onmessage = event => resolve(event.data);
    navigator.serviceWorker.controller.postMessage('version', [channel.port2]);
  }));
  expect(stillControlledByOldWorker).toBe('v1');

  await page.close();
  const nextPage = await context.newPage();
  await nextPage.goto('/tests/fixtures/client.html', { waitUntil: 'domcontentloaded' });
  await expect.poll(() => nextPage.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  const activeAfterOldClientClosed = await nextPage.evaluate(() => new Promise(resolve => {
    const channel = new MessageChannel();
    channel.port1.onmessage = event => resolve(event.data);
    navigator.serviceWorker.controller.postMessage('version', [channel.port2]);
  }));
  expect(activeAfterOldClientClosed).toBe('v2');
});

test('code requests are network-first so a new deploy appears on the next load', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload({ waitUntil: 'networkidle' });
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  const result = await page.evaluate(async () => {
    const current = (await caches.keys()).find(key => /^sono-world-v\d+$/.test(key));
    const cache = await caches.open(current);
    await cache.put('/js/content.js', new Response('window.SonoContent = "STALE";', { headers: { 'Content-Type': 'application/javascript' } }));
    const text = await (await fetch('/js/content.js')).text();
    return { stale: text.includes('STALE'), fresh: text.includes('SonoContent') && !text.includes('STALE') };
  });
  expect(result.stale).toBe(false);
  expect(result.fresh).toBe(true);
});

test('Service Worker precaches the app and supports offline SPA/audio navigation', async ({ page, context }) => {
  const failedRequests = [];
  // Seed the legacy cache on a same-origin page before the app registers its worker.
  // addInitScript does not await async work, so it can race worker installation.
  await page.goto('/tests/fixtures/client.html', { waitUntil: 'domcontentloaded' });
  await page.evaluate(async () => {
    const legacy = await caches.open('sono-world-v12');
    await legacy.put('/legacy-cache-marker', new Response('stale cache'));
  });

  await page.goto('/', { waitUntil: 'networkidle' });
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload({ waitUntil: 'networkidle' });
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);

  const cached = await page.evaluate(async () => {
    const currentCache = (await caches.keys()).find(key => /^sono-world-v\d+$/.test(key));
    const cache = await caches.open(currentCache);
    const keys = await cache.keys();
    const urls = keys.map(request => new URL(request.url).pathname);
    return {
      routes: ['/', '/index.html', '/worlds.html', '/ambience.html', '/wallpapers.html', '/my-space.html'].every(path => urls.includes(path)),
      content: urls.includes('/js/content.js') && urls.includes('/data/audio.json') && urls.includes('/data/scenes.json'),
      audio: ['ocean-dream', 'forest-sanctuary', 'aurora-night', 'cosmic-silence', 'rainy-retreat', 'dreamscape'].every(id => urls.includes('/assets/audio/' + id + '.opus')),
      legacyCacheRemoved: !(await caches.keys()).includes('sono-world-v12')
    };
  });
  expect(cached.routes).toBe(true);
  expect(cached.content).toBe(true);
  expect(cached.audio).toBe(true);
  expect(cached.legacyCacheRemoved).toBe(true);

  await context.setOffline(true);
  page.on('requestfailed', request => {
    const pathname = new URL(request.url()).pathname;
    if (pathname !== '/sw.js' && pathname !== '/favicon.ico' && !['image', 'font'].includes(request.resourceType())) failedRequests.push(request.url());
  });
  await page.locator('#dailyPick a').click();
  await expect(page.locator('#wpGrid .wp').first()).toBeVisible();
  await expect(page.locator('#lb')).toBeVisible();
  await page.locator('#lbClose').click();
  await page.locator('.top-nav a[href="ambience.html"]').click();
  await expect(page.locator('.amb-card[data-scene="ocean-dream"]')).toBeVisible();
  await page.locator('.amb-card[data-scene="ocean-dream"]').click();
  await expect.poll(() => page.evaluate(() => window.SonoAudio.snapshot().state)).toBe('playing');
  expect(await page.evaluate(() => (window.SonoAudio.element.dataset.trackSrc || ''))).toContain('ocean-dream.opus');

  await page.goto('worlds.html', { waitUntil: 'networkidle' });
  await expect(page.locator('#worldsGrid .wcard').first()).toBeVisible();
  expect(failedRequests).toEqual([]);
  await context.setOffline(false);
});

test('offline navigation to an unknown path returns the cached 404 page', async ({ page, context }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload({ waitUntil: 'networkidle' });
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);

  await context.setOffline(true);
  const response = await page.goto('/this-route-does-not-exist.html', { waitUntil: 'domcontentloaded' });
  expect(response).not.toBeNull();
  expect(response.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('這裡沒有可顯示的頁面');
  await expect(page.getByRole('link', { name: '返回首頁' })).toBeVisible();
  await context.setOffline(false);
});

});

test('ambience scene selection state stays in sync with playback and stop', async ({ page }) => {
  await page.goto('ambience.html', { waitUntil: 'networkidle' });
  const ocean = page.locator('.amb-card[data-scene="ocean-dream"]');
  const forest = page.locator('.amb-card[data-scene="forest-sanctuary"]');

  // The first available scene is selected on initial load, but playback remains stopped.
  await expect(ocean).toHaveAttribute('aria-pressed', 'true');
  await expect(forest).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(() => page.evaluate(() => window.SonoAudio.snapshot().state)).toBe('stopped');

  await ocean.click();
  await expect.poll(() => page.evaluate(() => window.SonoAudio.snapshot().state)).toBe('playing');
  await expect(ocean).toHaveAttribute('aria-pressed', 'true');
  await expect(forest).toHaveAttribute('aria-pressed', 'false');

  await forest.click();
  await expect.poll(() => page.evaluate(() => window.SonoAudio.snapshot().scene)).toBe('forest-sanctuary');
  await expect(forest).toHaveAttribute('aria-pressed', 'true');
  await expect(ocean).toHaveAttribute('aria-pressed', 'false');

  await page.locator('#pStop').click();
  await expect.poll(() => page.evaluate(() => window.SonoAudio.snapshot().state)).toBe('stopped');
  await expect(page.locator('#pStop')).toBeDisabled();
  await expect(forest).toHaveAttribute('aria-pressed', 'true');
});

test('first visit defaults to dark theme even when the system prefers light', async ({ browser }) => {
  const context = await browser.newContext({ colorScheme: 'light' });
  const page = await context.newPage();
  await page.goto('index.html', { waitUntil: 'networkidle' });
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('dark');
  expect(await page.evaluate(() => localStorage.getItem('sono.theme'))).toBeNull();
  await page.locator('#themeBtn').click();
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('light');
  expect(await page.evaluate(() => localStorage.getItem('sono.theme'))).toBe('light');
  await context.close();
});

test('Android install prompt uses the deferred beforeinstallprompt event and can be dismissed', async ({ browser }) => {
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36'
  });
  const page = await context.newPage();
  await page.goto('index.html', { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    window.__prompted = 0;
    const event = new Event('beforeinstallprompt');
    event.prompt = () => { window.__prompted += 1; };
    event.userChoice = Promise.resolve({ outcome: 'accepted' });
    window.dispatchEvent(event);
  });
  const bar = page.locator('#installBar');
  await expect(bar).toBeVisible({ timeout: 8000 });
  await expect(bar.locator('.install-msg')).toContainText('安裝 SONO WORLD');
  await bar.locator('.install-ok').click();
  expect(await page.evaluate(() => window.__prompted)).toBe(1);
  await expect(bar).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('sono.install.dismiss2'))).toBeNull();
  await context.close();
});

test('iOS Safari shows add-to-home-screen instructions once', async ({ browser }) => {
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
  });
  const page = await context.newPage();
  await page.goto('index.html', { waitUntil: 'networkidle' });
  const bar = page.locator('#installBar');
  await expect(bar).toBeVisible({ timeout: 8000 });
  await expect(bar.locator('.install-msg')).toContainText('加入主畫面');
  await expect(bar.locator('.install-ok')).toHaveCount(0);
  await bar.locator('.install-no').click();
  await expect(bar).toHaveCount(0);
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(3200);
  await expect(page.locator('#installBar')).toHaveCount(0);
  await context.close();
});

test('home world cards stack the English title above the Chinese name', async ({ page }) => {
  await page.goto('index.html', { waitUntil: 'networkidle' });
  const card = page.locator('#homeWorlds .world-card').first();
  await expect(card).toBeVisible();
  const geometry = await card.evaluate(el => {
    const title = el.querySelector('.wc-title').getBoundingClientRect();
    const cn = el.querySelector('.wc-cn').getBoundingClientRect();
    return { titleBottom: title.bottom, cnTop: cn.top, titleLeft: title.left, cnLeft: cn.left,
      titleDisplay: getComputedStyle(el.querySelector('.wc-title')).display,
      cnDisplay: getComputedStyle(el.querySelector('.wc-cn')).display };
  });
  expect(geometry.titleDisplay).toBe('block');
  expect(geometry.cnDisplay).toBe('block');
  expect(geometry.cnTop).toBeGreaterThanOrEqual(geometry.titleBottom - 0.5);
  expect(Math.abs(geometry.cnLeft - geometry.titleLeft)).toBeLessThanOrEqual(1);
});

test('Android without a beforeinstallprompt event still shows manual install instructions', async ({ browser }) => {
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36'
  });
  const page = await context.newPage();
  await page.goto('index.html', { waitUntil: 'networkidle' });
  const bar = page.locator('#installBar');
  await expect(bar).toBeVisible({ timeout: 9000 });
  await expect(bar.locator('.install-msg')).toContainText('選單');
  await expect(bar.locator('.install-ok')).toHaveCount(0);
  await bar.locator('.install-no').click();
  await expect(bar).toHaveCount(0);
  expect(await page.evaluate(() => Number(localStorage.getItem('sono.install.dismiss2')) > 0)).toBe(true);
  await context.close();
});

test('mobile world controls stay reachable with touch-sized targets at 390px and 360px', async ({ page }) => {
  for (const viewport of [{ width: 390, height: 844 }, { width: 360, height: 800 }]) {
    await page.setViewportSize(viewport);
    await page.goto('worlds.html', { waitUntil: 'networkidle' });
    await page.locator('#worldsGrid .wcard').first().click();
    await expect(page.locator('#stage')).toBeVisible();

    const controls = page.locator('.stage-top button, .stage-controls button, .stage-row input, .stage-row select');
    await expect(controls).toHaveCount(9);
    const geometry = await controls.evaluateAll(elements => elements.map(element => {
      const rect = element.getBoundingClientRect();
      return {
        id: element.id,
        width: rect.width,
        height: rect.height,
        inside: rect.left >= 0 && rect.top >= 0 && rect.right <= window.innerWidth && rect.bottom <= window.innerHeight
      };
    }));
    for (const control of geometry) {
      expect(control.width, control.id + ' touch width').toBeGreaterThanOrEqual(44);
      expect(control.height, control.id + ' touch height').toBeGreaterThanOrEqual(44);
      expect(control.inside, control.id + ' remains inside the viewport').toBe(true);
    }
    expect(await page.locator('.tabbar a').first().evaluate(element => parseFloat(getComputedStyle(element).fontSize))).toBeGreaterThanOrEqual(10);
  }
});

test('landscape world player separates the title and playback controls', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto('worlds.html', { waitUntil: 'networkidle' });
  await page.locator('#worldsGrid .wcard').first().click();
  await expect(page.locator('#stage')).toBeVisible();

  const geometry = await page.evaluate(() => {
    const top = document.querySelector('.stage-top').getBoundingClientRect();
    const middle = document.querySelector('.stage-mid').getBoundingClientRect();
    const foot = document.querySelector('.stage-foot').getBoundingClientRect();
    return { topBottom: top.bottom, middleTop: middle.top, middleBottom: middle.bottom, footTop: foot.top };
  });
  expect(geometry.middleTop).toBeGreaterThanOrEqual(geometry.topBottom);
  expect(geometry.middleBottom).toBeLessThanOrEqual(geometry.footTop);
});

test('wallpaper search label stays on one line and input remains touch-sized', async ({ page }) => {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
    await page.setViewportSize(viewport);
    await page.goto('wallpapers.html', { waitUntil: 'networkidle' });
    const label = page.locator('.wp-search > span');
    const textLines = await label.evaluate(element => {
      const range = document.createRange();
      range.selectNodeContents(element);
      return range.getClientRects().length;
    });
    expect(textLines).toBe(1);
    expect(await label.evaluate(element => getComputedStyle(element).whiteSpace)).toBe('nowrap');
    expect((await page.locator('#wpSearch').boundingBox()).height).toBeGreaterThanOrEqual(44);
  }
});

test('world descriptions reserve consistent height on mobile and desktop', async ({ page }) => {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
    await page.setViewportSize(viewport);
    await page.goto('worlds.html', { waitUntil: 'networkidle' });
    await expect(page.locator('#worldsGrid .wcard')).toHaveCount(9);
    const heights = await page.locator('#worldsGrid .wc-line').evaluateAll(elements =>
      elements.map(element => element.getBoundingClientRect().height)
    );
    expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(1);
    expect(Math.min(...heights)).toBeGreaterThanOrEqual(39);
  }
});

test('three wallpaper scenes stay separate from HOME and play their mapped audio', async ({ page, request }) => {
  const scenes = await (await request.get('data/scenes.json')).json();
  expect(scenes.map(scene => scene.image)).toEqual([
    'assets/wallpapers/w131.jpg',
    'assets/wallpapers/w005.jpg',
    'assets/wallpapers/w110.jpg'
  ]);

  await page.goto('index.html', { waitUntil: 'networkidle' });
  await expect(page.locator('#homeWorlds .world-card')).toHaveCount(6);

  await page.goto('worlds.html', { waitUntil: 'networkidle' });
  await expect(page.locator('#worldsGrid .wcard')).toHaveCount(9);
  await expect(page.locator('.worlds-divider')).toHaveText('靜景 · 桌布精選');

  for (const scene of scenes) {
    const card = page.locator('[data-scene="' + scene.id + '"]');
    await card.scrollIntoViewIfNeeded();
    await card.click();
    await expect(page.locator('#stageCn')).toHaveText(scene.cn);
    expect(await page.locator('#stageBg').evaluate(element => element.style.backgroundImage)).toContain(scene.image);
    await page.locator('#stagePlay').click();
    await expect.poll(() => page.evaluate(() => window.SonoAudio.snapshot().state)).toBe('playing');
    expect(await page.evaluate(() => window.SonoAudio.snapshot().scene)).toBe(scene.audioId);
    await page.locator('#stageStop').click();
    await expect.poll(() => page.evaluate(() => window.SonoAudio.snapshot().state)).toBe('stopped');
    await page.locator('#stageBack').click();
    await expect(page.locator('#stage')).toBeHidden();
  }
});

test('home hero tagline sits centered below the six worlds line and above actions', async ({ page }) => {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
    await page.setViewportSize(viewport);
    await page.goto('index.html', { waitUntil: 'networkidle' });
    const tagline = page.locator('.hero-tagline');
    await expect(tagline).toHaveText('沉浸式放鬆空間');
    const geometry = await page.evaluate(() => {
      const sub = document.querySelector('.hero-sub').getBoundingClientRect();
      const tag = document.querySelector('.hero-tagline').getBoundingClientRect();
      const actions = document.querySelector('.hero-cta').getBoundingClientRect();
      return {
        subBottom: sub.bottom,
        tagTop: tag.top,
        tagBottom: tag.bottom,
        tagCenter: tag.left + tag.width / 2,
        actionsTop: actions.top,
        viewportCenter: window.innerWidth / 2
      };
    });
    expect(geometry.tagTop).toBeGreaterThanOrEqual(geometry.subBottom);
    expect(geometry.tagBottom).toBeLessThanOrEqual(geometry.actionsTop);
    expect(Math.abs(geometry.tagCenter - geometry.viewportCenter)).toBeLessThanOrEqual(2);
  }
});
