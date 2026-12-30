# SONO WORLD

沉浸式放鬆空間：六個聲景世界、119 張 9:16 直幅桌布、可離線使用的靜態 PWA。

- Live：https://fung2222.github.io/sono/
- 純靜態（無 build step、無框架、無第三方 CDN）；所有路徑相對，支援 GitHub Pages `/sono/` 子路徑
- 無後端、無帳戶；偏好（主題、收藏、最近播放、音量）只存於瀏覽器 `localStorage`

## 五個主頁

| 頁面 | 內容 |
|---|---|
| `index.html` | HOME — 全螢幕 hero、六個世界、今日推薦、精選桌布 |
| `worlds.html` | WORLDS — 六個聲景世界＋三幅靜景的全螢幕 stage（播放／暫停／停止、音量、睡眠計時、模式、全螢幕） |
| `ambience.html` | AMBIENCE — 環境聲播放器（先選世界再播放） |
| `wallpapers.html` | WALLPAPERS — 119 張桌布：分類、搜尋、收藏、放大、下載 |
| `my-space.html` | MY SPACE — 主題（系統／淺／深）、音量、收藏摘要、最近播放、重設本機資料 |

另有 `404.html`（兼離線 fallback）。

## 結構

```
index.html worlds.html ambience.html wallpapers.html my-space.html 404.html
css/sono.css        全站樣式（深／淺 token、元件）
js/app.js           主題、安裝提示（Android / iOS）、SW 註冊
js/router.js        SPA 導覽（跨頁播放不中斷）
js/content.js       載入＋驗證 data/*.json
js/audio.js         環境聲引擎（Web Audio 無縫 loop；HTMLAudio 回退）
js/home.js worlds.js ambience.js wallpapers.js my-space.js
data/worlds.json    6 個核心世界（標題、中文名、文案、圖、聲音、accent）
data/scenes.json    3 幅桌布靜景（wallpaperId 來源圖、audioId 配對環境聲）
data/wallpapers.json 119 張桌布（id / title / category / image / description / orientation / tags / source / author / license / addedAt / premium）
data/audio.json     6 條聲景（檔案、授權、來源）
assets/wallpapers/wNNN.jpg   119 張（1080×1920）
assets/audio/<world>.opus     6 條 CC0 錄音（57s loop；見 docs/AUDIO-CREDITS.md）
assets/sono-icon.svg          品牌 Icon A（星球）＝所有圖示唯一來源
icon-192.png icon-512.png icon-maskable-512.png apple-touch-icon.png favicon-32x32.png favicon-16x16.png
sw.js manifest.webmanifest
tests/sono-world.spec.js  Playwright 測試（70 項）
scripts/                 音檔處理、中文文案掃描
docs/                    見「文件」
```

## 內容規則

- **6 個核心世界**：ocean-dream / forest-sanctuary / aurora-night / cosmic-silence / rainy-retreat / dreamscape（`data/worlds.json`）
- **3 幅靜景**：雲霧茶山（w131）、漁港暮色（w005）、星河湖面（w110）（`data/scenes.json`）；只出現於 WORLDS，分別配森林、海浪、深空環境聲
- **119 張桌布**：分類 ocean 29、space 24、forest 22、mountain 15、desert 13、aurora 4、waterfall 4、dreamscape 4、nature 4（`data/wallpapers.json`）；加／刪桌布只需改 JSON＋放圖＋bump SW
- **6 條聲景**：CC0 錄音 Opus（57s loop），另有可選「電子合成」模式；永不自動播放；切場景先淡出舊聲源
- 圖示：全部 PNG 由 `assets/sono-icon.svg` 輸出（全出血、不透明；maskable 512 留安全區）
- 品牌寫法：`SONO WORLD`（header）、`SONO`（hero 大字）、`short_name`＝`SONO WORLD`

## 即時更新規則（所有站一致）

`sw.js`：本機檔（HTML／JS／CSS／JSON／圖示）**network-first ＋ `cache:'no-cache'`**；install 逐個 `fetch(url,{cache:'reload'})+put`（不用 `addAll`）→ `skipWaiting()`；activate 清自己前綴舊 cache ＋ `clients.claim()`；頁面收到 `controllerchange` 自動 reload（播放中不打斷）。**每次改 precache 內容 bump `VERSION`**。推送後刷新一次即見新版。

## 開發／驗證

```bash
npm install --no-save @playwright/test
npx playwright test                 # 70 項；CI：.github/workflows/sono-world-browser.yml
node scripts/check-chinese-copy.mjs # 中文文案掃描（書面語，不用粵語口語）
```

## 素材與授權

- 桌布：專案擁有人用 Grok（xAI）生成，經逐張審核保留 119 張（原 321 張）；`license` 欄維持 `null`（未另行確立授權）
- 聲景：CC0 來源錄音，經裁切／交叉淡化／音量標準化／Opus 編碼；來源、作者、授權見 `docs/AUDIO-CREDITS.md`
- 環境聲為合成／錄音混合；無外部授權限制音檔

## 文件

- `docs/DESIGN-SYSTEM.md` — 顏色 token、字體、版面、元件、動效、無障礙
- `docs/AUDIO-CREDITS.md` — 六條聲景來源與授權
- `docs/SONO-TRADITIONAL-CHINESE-STYLE-GUIDE.md` — 繁體中文文案風格
- `docs/HANDOVER.md` — 交接（架構、狀態、限制、如何改）
- `CHANGELOG.md` — 版本紀錄
