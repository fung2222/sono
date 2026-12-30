# SONO WORLD

沉浸式放鬆空間：6 個聲景世界、3 幅桌布靜景、119 張 9:16 桌布、6 段 CC0 環境聲，以及可離線使用的 PWA。

- Live：https://fung2222.github.io/sono/
- Repository：`fung2222/sono`，部署分支 `main`
- 純靜態：無 build step、無前端框架、無第三方 CDN
- 所有執行路徑均使用相對路徑，支援 GitHub Pages 的 `/sono/` 子路徑
- 無後端、無帳戶；主題、音量、收藏與播放紀錄只儲存於瀏覽器 `localStorage`

AI 或新接手開發者：先閱讀 [`AGENTS.md`](AGENTS.md) 與 [`docs/HANDOVER.md`](docs/HANDOVER.md)。

## 頁面

| 檔案 | 內容 |
|---|---|
| `index.html` | HOME — 全螢幕 Hero、「沉浸式放鬆空間」標語、6 個核心世界、今日推薦、精選桌布 |
| `worlds.html` | WORLDS — 6 個核心世界＋「靜景 · 桌布精選」3 幅靜景；全螢幕播放、音量、聲音模式、睡眠計時 |
| `ambience.html` | AMBIENCE — 環境聲播放器；選擇場景後才播放 |
| `wallpapers.html` | WALLPAPERS — 119 張桌布，分類、搜尋、收藏、預覽、下載 |
| `my-space.html` | MY SPACE — 主題、音量、收藏摘要、最近播放、重設部分本機資料 |
| `404.html` | 站內錯誤頁及 Service Worker 離線 fallback |

## 目錄與資料

```text
index.html worlds.html ambience.html wallpapers.html my-space.html 404.html
css/sono.css               全站唯一樣式表；深藍／暖米色 token、響應式及 44px 觸控規則
js/app.js                  主題、安裝提示、Service Worker 註冊與更新
js/router.js               SPA 導覽、路由生命週期、焦點及歷史記錄
js/content.js              四組 JSON 載入、數量及關聯驗證
js/audio.js                單一音訊引擎、無縫 loop、睡眠計時、Media Session、最近播放
js/home.js                 首頁、Hero 字標墨水對齊及輪播
js/worlds.js               核心世界＋靜景列表及全螢幕 stage
js/ambience.js             環境聲選擇及播放器介面
js/wallpapers.js           分類、搜尋、收藏、預覽、URL 參數
js/my-space.js             個人設定、收藏摘要及最近播放
data/worlds.json           6 個核心世界；id 與 audio.json 的 id 相同
data/scenes.json           3 幅靜景；wallpaperId 對應桌布，audioId 對應環境聲
data/wallpapers.json       119 張桌布；含分類、描述、圖片路徑及來源欄位
data/audio.json            6 段 CC0 音訊及授權資料
assets/wallpapers/         119 張 1080×1920 JPG；目前全部有引用
assets/audio/              6 個 Opus 循環音檔；目前全部有引用
assets/sono-icon.svg       品牌圖示來源；PNG 圖示均由此衍生
scripts/                   中文文案檢查及手動音效再製工具
tests/                     Playwright 測試及 Service Worker fixtures
docs/                      設計系統、音效授權、文案規範、完整交接文件
sw.js                      Precache、network-first／cache-first 策略及離線 404
manifest.webmanifest       PWA manifest
.github/workflows/         僅保留 main 分支瀏覽器測試 workflow
```

通用圖片 metadata 為 `license`、`source`、`author`、`addedAt`、`premium`。`premium` 在現階段必須為 `false`；圖片 `license` 維持 `null`，因為擁有人確認來源並不等於已確立分發授權。不要自行填上推測的授權。

## 內容結構重點

- 核心世界 6 個：`ocean-dream`、`forest-sanctuary`、`aurora-night`、`cosmic-silence`、`rainy-retreat`、`dreamscape`。
- 靜景 3 個：
  - `misty-terraces`：桌布 `w131`，音訊 `forest-sanctuary`，中文名「雲霧茶山」
  - `harbour-dusk`：桌布 `w005`，音訊 `ocean-dream`，中文名「漁港暮色」
  - `starry-lake`：桌布 `w110`，音訊 `cosmic-silence`，中文名「星河湖面」
- 核心世界與靜景共用 `worlds.js` 的 stage，但靜景播放時以 `audioId` 而非自身 `id` 尋找音檔。
- 首頁只渲染 `data/worlds.json`，不會顯示 `data/scenes.json`。
- 桌布分類數量：ocean 29、space 24、forest 22、mountain 15、desert 13、aurora 4、waterfall 4、dreamscape 4、nature 4，合共 119。

## 本機開發與測試

```bash
npm install --no-save @playwright/test
npx playwright install chromium
npx playwright test                 # 目前 70 項；config 固定 1 worker
node scripts/check-chinese-copy.mjs # 產品介面、資料文案及 README 掃描（21 個檔案）
```

也可直接用任何靜態伺服器預覽，例如 `python3 -m http.server 4173 --bind 127.0.0.1`，再開啟 `http://127.0.0.1:4173/`。不要以 `file://` 方式開啟，因為 SPA 與 JSON `fetch` 需要 HTTP 環境。

CI 名稱為 `SONO WORLD browser smoke tests`，只在 push 到 `main`、針對 `main` 的 PR 或手動觸發時執行。音效再製腳本沒有自動 workflow，詳見 `docs/HANDOVER.md`。

## Service Worker 更新規則

目前版本為 `sono-world-v34`，實際值以 `sw.js` 的 `VERSION` 為準。

- HTML、JS、CSS、JSON、webmanifest：`network-first` 並帶 `cache: 'no-cache'`，離線才使用 cache。
- 音檔與圖片：`cache-first` 加背景更新；桌布大圖不是全部預載，而是使用後才進入執行階段快取。
- install 使用 `cache: 'reload'` 預載 app shell；完成後 `skipWaiting()`，activate 清理同前綴舊 cache 並 `clients.claim()`。
- **任何 precache 內容或離線行為改動，必須提升 `VERSION`**。頁面在非播放狀態收到 `controllerchange` 會自動重載。

## 素材與授權

- 119 張桌布及世界圖：專案擁有人使用 Grok（xAI）生成；來源欄照實記錄，`license` 保持 `null`。
- 6 段環境聲：CC0 1.0 來源錄音，經裁切、交叉淡化、音量標準化及 Opus 編碼；完整來源見 [`docs/AUDIO-CREDITS.md`](docs/AUDIO-CREDITS.md)。

## 文件

- [`AGENTS.md`](AGENTS.md) — AI 快速上手與不可破壞規則
- [`docs/HANDOVER.md`](docs/HANDOVER.md) — 完整技術、產品、資料、測試與部署交接
- [`docs/DESIGN-SYSTEM.md`](docs/DESIGN-SYSTEM.md) — 色彩、字體、間距、元件與動效
- [`docs/AUDIO-CREDITS.md`](docs/AUDIO-CREDITS.md) — 音檔來源與 CC0 授權
- [`docs/SONO-TRADITIONAL-CHINESE-STYLE-GUIDE.md`](docs/SONO-TRADITIONAL-CHINESE-STYLE-GUIDE.md) — 繁體中文產品文案規範
- [`CHANGELOG.md`](CHANGELOG.md) — 版本紀錄
