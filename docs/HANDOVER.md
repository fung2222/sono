# SONO WORLD — 完整交接文件

> 最後整理：2026-12-30（2.1.16 資料與文件重整）
> 本文件以「任何 AI 或新開發者由零接手」為目標。版本、測試數與 SW 值如與程式不一致，以 `main` 的程式為準並立即修正文件。

## 1. 一句話現況

SONO WORLD 是已上線的放鬆／助眠靜態 PWA：6 個核心聲景世界、3 幅由現有桌布延伸的靜景、119 張直幅桌布、6 段 CC0 環境錄音，另有 Web Audio 電子合成模式、睡眠計時、離線 app shell 與深／淺主題。

- Live：https://fung2222.github.io/sono/
- Repo：`https://github.com/fung2222/sono`
- 部署：`main` 根目錄 → GitHub Pages `/sono/`；根目錄有 `.nojekyll`
- 目前 SW：`sono-world-v34`（以 `sw.js` `VERSION` 為準）
- 目前自動化測試：**70 項 Playwright**，固定 1 worker；另有中文文案 marker 掃描（21 個檔案）
- 基線標籤：`v2.0.0`；更舊的 tag 也保留在 Git。回復以 `git revert` 為首選，不要依賴任何本機 `/opt` 備份路徑。

## 2. 技術形態與硬性約束

- HTML 5 頁＋404、單一 `css/sono.css`、原生 JS、四個 JSON 資料檔。
- 無 npm build、無框架、無後端、無登入、無外部字體、無 CDN 執行依賴。根目錄也沒有 `package.json`。
- `package-lock.json` 被 `.gitignore` 排除；本地 `npm install --no-save @playwright/test` 只供測試。
- 所有站內 asset 與 fetch 路徑必須維持相對路徑，不可寫成 `/css/...`，因為正式網站位於 `/sono/`。
- 所有路由、HTML、CSS、JS 與 JSON 改動後，若要立即在已安裝 PWA 生效，需提升 SW `VERSION`。
- 遠端仍可能存在歷史分支 `feat/sono-world-2`、`feat/sono-world-2.1`；它們不是正式部署來源。CI 已改為只對 `main` push 觸發。不要從舊分支整批 cherry-pick。

## 3. 五個頁面與互動方式

| 頁面 | route module / `window.SonoRoutes` key | 主要職責 |
|---|---|---|
| `index.html` | `js/home.js` / `home` | Hero 輪播、字標墨水對齊、「沉浸式放鬆空間」標語、6 核心世界、每日桌布、分類精選 |
| `worlds.html` | `js/worlds.js` / `worlds` | 6 核心世界＋3 靜景卡片、全螢幕 stage、模式／音量／計時／上一個／下一個 |
| `ambience.html` | `js/ambience.js` / `ambience` | 6 張場景卡、`#pPlay`、`#pStop`、音量、模式與睡眠計時 |
| `wallpapers.html` | `js/wallpapers.js` / `wallpapers` | 分類 chips、搜尋、收藏、`<dialog>` 預覽、左右切換與下載 |
| `my-space.html` | `js/my-space.js` / `mySpace` | 主題 radio、音量、收藏預覽、最近播放、重設部分設定 |

URL 行為：

- 世界 deep link：`worlds.html#ocean-dream` 或 `worlds.html#misty-terraces`；`worlds.js` 在載入後檢查 hash 並開 stage，改變 stage 時用 `history.replaceState` 更新 hash。
- 環境聲 deep link：`ambience.html?scene=ocean-dream`，由最近播放連結使用。
- 桌布 URL state：`?f=<category>`、`?q=<search>`、`?open=<wallpaperId>`。篩選與搜尋以 `replaceState` 更新，避免每次按鍵製造歷史項目。
- `router.js` 只攔截左鍵、非 modifier、同 origin 且屬五條 route 的普通連結；其他情況交給瀏覽器。

### SPA router 合約（修改 route module 必讀）

1. `navigate()` fetch 目標 HTML，解析並替換 `<main>`，保留 document、header、tabbar 與唯一音訊實體。
2. 替換前先呼叫 `window.SonoRouter.currentDispose()`；各 route module 的 dispose 必須中止事件監聽、計時器與該頁 stage。現有 `worlds.js` dispose 也會關 stage 並清理全螢幕。
3. `router.js` 以 `window.SonoRouter.isNavigating = true` 包住動態 script 載入，避免頁面 script 重複自動 mount；最後呼叫 `module.mount()` 並保存回傳 dispose。
4. 快速連點會只保留最新 pending navigation；失敗且沒有更新導覽時回退整頁 `location.href`。
5. 導覽後更新 title、description、`aria-current`、scroll 與焦點（通常到目標 `h1`）。popstate 不額外 push。
6. 音訊不隨 route 重新建立；`ensureAudio()` 只在 `window.SonoAudio` 尚未存在時載入一次。

## 4. 資料模型與驗證

`js/content.js` 的 `SonoContent.load()` 快取一個 Promise，並以 `fetch(..., {cache:'no-cache'})` 同時載入四檔：

- `data/worlds.json` → `data.worlds`，必須 6 筆
- `data/scenes.json` → `data.scenes`，必須 3 筆
- `data/wallpapers.json` → `data.wallpapers`，必須 119 筆
- `data/audio.json` → `data.audio`，必須 6 筆

所有四類項目都必須具備：`id`（同檔內唯一）、`license`、`source`、`author`、`addedAt`、`premium`，且 `premium === false`。前四個 metadata 欄位除 `license` 外目前為字串或 `null` 等驗證；不要刪掉，因為 `validateRows()` 會檢查存在與型別。

### 核心世界 `data/worlds.json`

實際欄位：`id, title, cn, line, image, sound`＋上述通用 metadata。`id` 必須是 `audio.json` 的其中一個 `id`。`line` 用於卡片描述，`sound` 用於 stage 提示文字。

### 靜景 `data/scenes.json`

實際欄位：`id, wallpaperId, audioId, title, cn, line, image, sound`＋通用 metadata。

- `wallpaperId` 與 `image` 必須同時對應到 `wallpapers.json` 的一筆項目，否則 `content.js` 拒絕整體載入。
- `audioId` 必須存在於 `audio.json`。
- `worlds.js` 內部把 `core.concat(scenes)` 合成 9 個項目；核心數量記在 `coreCount`，在第 7 張卡前插入 `.worlds-divider`。
- 播放函式統一走 `audioId()`：核心世界回傳 `w.id`，靜景回傳 `w.audioId`。開關播放、停止與 Space 快捷鍵都要走這個映射。
- 修改靜景名稱、描述或圖片時只改 `scenes.json`，首頁不會受影響；若換成另一張桌布，確認 `wallpaperId` 與 `image` 一起改。

### 桌布 `data/wallpapers.json`

程式使用欄位：`id, title, category, image, description`＋通用 metadata。

- `category` 合法顯示名由 `wallpapers.js` 的 `CATS` 決定：`ocean, forest, mountain, waterfall, aurora, space, dreamscape, desert, nature`，另有 `all` 與 `favs` 篩選。
- 搜尋文字由 `title`、英文 `category`、中文分類名、`description` 組成，不讀 `tags`。
- `tags` 與重複的 `orientation` 已在 2.1.16 移除，因為 runtime 與測試均不讀取。不要從舊文件恢復。
- 所有圖片目前為 1080×1920 JPG，下載的是原圖，沒有縮圖版本。

### 音訊 `data/audio.json`

除通用 metadata 外，還要求非空 `title, cn, file, mimeType, licenseUrl`；`license` 必須是 `CC0 1.0 Universal`，`codec === 'opus'`，`loop === true`，`durationSec` 為數字。每檔在測試中小於 1,000,000 bytes。

## 5. 音訊引擎與音效再製

### Runtime（`js/audio.js`）

- 全頁只有一個動態插入的 `<audio>`，設定 `loop`、`playsinline`、`preload='none'`，隱藏並作為 MediaStream 輸出 sink。
- 預設錄音模式：fetch 音檔成 `ArrayBuffer`，以 Web Audio 解碼成 `AudioBuffer`，用無縫 loop source 經 gain 與 `MediaStreamDestination` 輸出；不支援或失敗時回退到 `HTMLAudioElement`。
- 電子合成模式：以 Web Audio 產生程序性 loop buffer，snapshot 的 `engine` 仍是 `web-audio-loop`，`track` 會是 `procedural-synth:<scene>`。
- 切換場景先淡出舊聲源再淡入新聲源；具有 `playToken` 防止舊 async play 請求復活已停止播放。
- 睡眠計時以絕對 deadline（`endAt`）保存，並定期 reconcile，避免背景 timer throttle；到期會淡出停止。`setSleep` 與場景切換會清理舊 timer／fade。
- Media Session 會同步標題、播放狀態與操作；實際音訊 `scene` 是音檔 id，靜景場景本身不會成為音檔 id。
- 禁止 autoplay。自動化測試中的 `click` 是使用者手勢，可以觸發播放；頁面載入時只恢復選擇狀態與音量，不自動開聲。

### 手動再製 CC0 音檔（保留工具，已移除舊 workflow）

以下檔案**不是無用檔案，不要刪**：

- `scripts/audio-sources.json`：六個 CC0 來源 URL、作者、授權與裁切參數
- `scripts/prepare-audio-assets.py`：下載、交叉淡化、音量標準化、Opus 編碼及產生 credits
- `docs/AUDIO-CREDITS.md`：目前六個音檔的來源與授權證明

2.1.16 刪除了只在舊 `feat/sono-world-2.1` 分支觸發、並會自動 commit 回該分支的 `prepare-audio-assets.yml`。現在只能手動、有審查地執行：

```bash
# 需要 Python 3、ffmpeg、ffprobe 與可連線來源網站的網絡環境
python3 scripts/prepare-audio-assets.py
```

注意：腳本內含固定 `ADDED_AT` 常數，會改寫 `data/audio.json` 與 `AUDIO-CREDITS.md` 並產生六個音檔。執行前檢查這些常數；執行後必須看 git diff、確認來源授權、檔案大小與音質，再 bump SW。沒有授權文件的需求時不要無故重製，因為來源下載有速率限制。

## 6. 桌布、收藏與本機儲存

- 收藏 id 存在 `localStorage` 的 JSON array；多 tab 透過 `storage` event 同步，My Space 也會更新。
- 最近播放最多 10 筆，以 `scene` 音檔 id 去重，只記錄真正開始播放的項目；My Space 以音檔 id 連到 Ambience。
- 主題預設 dark；inline head script 在首屏前設定 `data-theme` 避免閃色。`app.js` 的 theme API 為 `window.SonoTheme`，支援 `system | light | dark`。
- 主要 localStorage keys：
  - `sono.theme`：`dark`／`light`／`system`
  - `sono.favs`：桌布 id array
  - `sono.recentPlayback`：音檔 id array
  - `sono.volume`：音量字串
  - `sono.scene`：最近選擇音檔 id
  - `sono.audio.mode`：`recording` 或 `synth`
  - `sono.sleep.endAt`、`sono.sleep.durationMs`：絕對睡眠計時狀態
  - `sono.install.dismiss2`：安裝提示「略過」時間戳；7 天內不再提示，成功安裝或按安裝會清除
- 安裝提示：`beforeinstallprompt` 後約 2.5 秒顯示 Android 自訂按鈕；4 秒仍無事件則顯示手動安裝說明；iOS 約 2.5 秒顯示「加入主畫面」教學。
- My Space 的「重設」目前明確移除 `theme/favs/recentPlayback/volume/scene`、停止播放（會清睡眠 deadline）並重載；它**不會**清掉所有同 origin localStorage（例如 `audio.mode` 或 install dismiss）。如未來修改，需加測試與更新本段。

## 7. 設計系統與無障礙規則

- 主題 token：深藍 `#060b18`／面板 `#0a1226`，暖米色 `#f7f3ea`／面板 `#efe8db`；展示字為系統 serif stack，介面字為系統 sans stack，不載入 web font。
- Header 62px，手機 tabbar 64px＋safe area；tabbar 文字 10px；桌面 ≥880px 顯示頂部 nav。
- `--control-h:44px`；按鈕、選單、輸入框、chips、主題選項與圖示鍵至少 44px。音量 range 以 44px 高元素承載 2px 視覺軌道與 16px thumb。
- 世界卡描述 `.wc-line` 固定 `min-height:3em`，令一／兩行描述不造成卡高跳動。`.wp-search` 標籤 `white-space:nowrap`。
- 全螢幕 stage 直向保留置中構圖；`max-height:520px` 橫向使用 compact 規則，防止標題與底部控制重疊。
- 所有互動頁有 skip link、`aria-current`、`aria-label`；收藏與場景選擇使用 `aria-pressed`；狀態與計時用 `aria-live`。
- Stage 是 `role="dialog" aria-modal="true"`，會 trap Tab、Esc 關閉並還原開啟者焦點。方向鍵在 INPUT／SELECT／BUTTON 聚焦時不切換世界。桌布 dialog 也處理焦點與快捷鍵隔離。
- `prefers-reduced-motion` 會關閉平滑滾動與縮短 transition，Hero 不輪播。
- 字標「SONO／WORLD」對齊由 `home.js` canvas 實際 glyph ink 量度；不要只靠 CSS 字距猜測。

## 8. Service Worker 與離線邊界

`sw.js` 目前 precache：首頁與 5 個 HTML 頁、404、CSS、所有 route JS／core JS、四個 JSON、6 個 Opus 音檔、manifest 與 PNG／SVG icons。

- Navigation 與 code/data 都是 `fetch(..., {cache:'no-cache'})` network-first，成功時更新 runtime cache，失敗時找 precache／runtime cache；未知離線頁回 404 並顯示「這裡沒有可顯示的頁面」。
- `cacheMatch` 使用 `ignoreSearch:true` fallback，方便 query URL 離線命中。
- 媒體（桌布圖、音檔、icons）是 cache-first 加背景更新。雖然 6 個音檔已 precache，**桌布大圖不會全部 precache**；未曾載入的圖片首次離線開啟可能沒有背景圖，但 app shell、資料與音訊仍可用。
- `app.js` 在 `load` 註冊 `sw.js`；若頁面原已有 controller，新 worker 接管時在非播放狀態自動 reload 一次，播放中則延後。
- 每次改 precache 內容（含 `scenes.json`、核心 JS、CSS、HTML）要 bump `VERSION`，並保留測試中的 `skipWaiting`、`clients.claim`、`ignoreSearch` 與 cache 清理檢查。

## 9. 檔案是否可刪（維護清單）

截至 2.1.16 已做審計：

- 119 個 `assets/wallpapers/*.jpg` 全部對應 `wallpapers.json`；沒有未引用的 JPG，也沒有缺檔。
- 6 個 `assets/audio/*.opus` 全部對應 `audio.json`；沒有未引用的 Opus。
- `tests/fixtures/` 三個檔案由 Service Worker 離線／更新測試使用，不可當舊頁面刪除。
- PNG icons 分別被 manifest、HTML icon link 與 SW precache 使用；`assets/sono-icon.svg` 同時被 favicon、header 與測試使用。
- 音效來源 JSON、Python 腳本與 AUDIO-CREDITS 是手動重建音訊所需工具，不是 runtime asset，但屬維護資產，保留。
- `.github/workflows/` 目前只剩 `sono-world-browser.yml`。沒有舊頁面 HTML、舊 CSS 或備份壓縮檔存在於版本控制。
- `node_modules`、`test-results` 只是本機測試產物且已 gitignore；不要提交，也不要因它們存在而誤以為線上需要 Node server。

## 10. 常見修改程序

| 任務 | 必做步驟 |
|---|---|
| 新增／刪除桌布 | 放 JPG、改 `wallpapers.json`（保持通用 metadata）→ 更新測試固定數量與 `content.js` `EXPECTED.wallpapers` → 更新 README／HANDOVER 數量與分類數 → 檢查圖片存在與授權 → bump SW（若涉及 precache 資料必須 bump） |
| 新增靜景 | 用現有桌布圖加一筆 `scenes.json`，`audioId` 指向現有音訊，`wallpaperId` 對應正確 → `EXPECTED.scenes`、測試數量與文件同步 → bump SW（`scenes.json` 在 precache） |
| 換核心世界封面 | 改 `data/worlds.json` `image`；若首頁 Hero 也要換，另改 `home.js` `SLIDES`（兩者不是同一來源） |
| 改靜景聲音 | 改 `audioId`，聽感合理且為 `audio.json` 的 id；卡片 `sound` 提示文字也要一起改 |
| 改音效檔 | 見第 5 節手動再製；保留 CC0 來源、測試與 AUDIO-CREDITS，同步 SW |
| 改樣式／標語 | 改 `css/sono.css` 或對應 HTML；維持 44px 觸控與手機直橫向 → bump SW → 手機與桌面測試 |
| 改文案 | 使用書面繁體中文，參考文案規範；`scenes.json` 與 `worlds.json` 均在 copy scan 範圍 |

## 11. 測試、CI、部署與驗收

```bash
npm install --no-save @playwright/test
npx playwright install chromium      # CI 使用 --with-deps chromium
npx playwright test
node scripts/check-chinese-copy.mjs
```

- `playwright.config.js` 自動啟動 `python3 -m http.server 4173 --bind 127.0.0.1`，`baseURL` 為 `http://127.0.0.1:4173/`，一般測試 block Service Worker；離線群組個別設 `serviceWorkers:'allow'`。
- 曾測得本機多 worker 同時打 Python server 會出現連線中止／拒絕，並非產品 bug；因此 config 固定 `workers:1`。請不要為加速而改回並行，除非先更換穩定的 HTTP server 並驗證。
- CI workflow 名稱 `SONO WORLD browser smoke tests`：先 `node --check` 所有 JS／測試／SW，再跑文案掃描與 Chromium 測試。`main` push 與 PR 都會執行。
- 標準交付順序：改動 → copy scan／語法檢查 → 70 項測試 → 審視 `git diff --check` 與 `git status` → 在使用者授權下 commit & push `main`。
- Push 後要查 GitHub Pages deployment／直接 fetch live `sw.js` 與相關 HTML／JSON（可加 cache-busting query）。Pages 通常數十秒至數分鐘更新；未確認前不要說「線上已完成」。
- 手機驗收重點：390×844、360×800 直向、844×390 橫向；深淺主題；首頁新增標語、WORLDS 9 卡、三個靜景各自播放對應聲音、音量滑桿觸控、收藏跨 tab、離線 app shell。

## 12. 已知限制與後續產品方向（非目前 bug）

- SPA 內換頁播放不中斷；整頁 reload、關閉分頁或瀏覽器回收後播放會停止。
- 聲音是錄音 loop 加程序性合成選項；尚未有使用者自由混音（白噪音、鳥聲、風聲、海浪、樹葉分軌調音）功能。
- 桌布提供靜態圖；動態影片、AI 動態圖片、投射到 Google TV／電視尚未實作。現有全螢幕按鈕使用瀏覽器 Fullscreen API，不等同電視 cast。
- 沒有世界搜尋（只有桌布搜尋）、沒有帳戶或跨裝置同步。
- 9:16 直幅桌布在寬桌面全螢幕以 `cover` 顯示會裁切上下或取中央部分；手機直向效果最完整。
- 首次離線開啟未看過的桌布圖可能無圖，因為圖片採按需 cache，並非全部 precache。
- iOS 背景播放、Fullscreen API 與安裝體驗受 Safari／iOS 版本限制。
- Google Play／Android TWA 上架尚未完成；目前 PWA 具備 manifest、icon、SW 與安裝提示，這是良好基礎但不是商店包本身。
