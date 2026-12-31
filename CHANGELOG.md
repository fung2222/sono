# CHANGELOG

## 2.1.17 — Open Graph 標籤（2026-12-31）

- `index.html` 加 `og:title`／`og:description`／`og:image`／`og:url`／`twitter:card`（之前完全冇 OG 標籤，Telegram 等連結預覽沿用舊資料）。
- SW → `sono-world-v35`。

## 2.1.16 — 資料清理與 AI 交接重整（2026-12-30）

- 刪除舊 `feat/sono-world-2.1` 分支專用、已停止自動部署流程的音效 workflow；音效再製腳本與 CC0 來源清單保留作手動維護工具。
- 移除程式未使用的資料欄位：世界／靜景 `accent`、桌布 `orientation` 與 `tags`；媒體、來源與授權資料完全不變。
- 中文文案掃描納入 `data/scenes.json`；清理 CI 非 main 分支觸發。
- 重寫 `README.md`、`docs/HANDOVER.md`，新增根目錄 `AGENTS.md`；清除不可移植的本機路徑記錄。
- SW → `sono-world-v34`；測試 70 項。

## 2.1.15 — 首頁品牌標語（2026-12-30）

- 首頁 Hero 喺「六個世界，一段慢下來的時間。」下面新增「沉浸式放鬆空間」。
- 採用細一級襯線字與寬字距，置中於標題副文與行動按鈕之間；SW → `sono-world-v33`；測試 70 項。

## 2.1.14 — 桌布靜景試做（2026-12-30）

- WORLDS 新增獨立「靜景 · 桌布精選」區：雲霧茶山（w131）、漁港暮色（w005）、星河湖面（w110）。
- 靜景資料獨立於 `data/scenes.json`，首頁六個核心世界不變；每幅靜景透過 `audioId` 配對現有 CC0 環境聲。
- 新增靜景播放映射、首頁數量及離線預載測試；SW → `sono-world-v32`；測試 69 項。

## 2.1.13 — 手機介面與觸控精修（2026-12-30）

- 保留既有深藍／暖米色視覺，統一 44px 最小觸控高度；手機底部導覽文字增至 10px。
- 全螢幕世界：放大控制標籤與選單、音量滑桿保留細線外觀但擴大觸控範圍；新增低高度橫向版面，避免標題與播放控制重疊。
- 世界卡描述統一兩行高度；桌布搜尋標籤保持單行；放大篩選、預覽及主題控制。
- 新增 390／360px 直向、844×390 橫向、搜尋標籤及卡片高度回歸測試；測試改為單一 worker，避免本地測試伺服器並行斷線。
- SW → `sono-world-v31`；測試 68 項。

## 2.1.12 — 主畫面圖示去邊框（2026-12-29）

- maskable 512 改為背景全出血、星球圖案放大到 93%（之前縮到 76% → 主畫面見到一圈深色邊）。
- SW → `sono-world-v30`。

## 2.1.11 — Service Worker 完全即時更新（2026-12-29）

- GitHub Pages 會送 `cache-control: max-age=600`（10 分鐘）：之前 network-first 分支用 `fetch(req)` 仍可能食到瀏覽器 HTTP cache 舊檔。
- 改：navigate／code 分支 `fetch(req, { cache: 'no-cache' })`（每次向伺服器 revalidate，304 好快）；install 預載改逐個 `fetch(url,{cache:'reload'})+put`（唔用 `addAll`，避開 HTTP cache）。
- SW → `sono-world-v29`；測試 64 passed。

## 2.1.10 — 更新即時生效（同其他 apps 一樣）（2026-12-29）

- 原因：SONO 個 SW 舊策略係所有靜態檔 cache-first，而且新 SW 要等所有分頁關閉才生效 → 正常 Chrome 刷新好多次都仲係舊 JS/CSS（無痕冇 cache 所以見到新）。其他 apps（hk-mbti 等）係 skipWaiting + 即時生效。
- 改：
  - `sw.js`：install 完 `skipWaiting()`、activate `clients.claim()`；HTML/CSS/JS/JSON/webmanifest 改 **network-first**（online 一定攞新，offline 用 cache fallback）；桌布／音檔／圖示維持 cache-first。
  - `js/app.js`：`controllerchange` → 自動 reload 一次（如果當時正在播放環境聲就唔打斷，等下次）。
  - SW → `sono-world-v28`。
- 測試：策略測試改為要求有 skipWaiting/clients.claim；新增「code 請求係 network-first（cache 放 stale 版本都會攞到新）」測試。

## 2.1.9 — 安裝提示重設（刪 app 後再入首頁都會彈）（2026-12-29）

- 原因：上次撳「安裝」時寫咗 `sono.install.dismissed` 並保留 14 日 → 刪 app 後再開唔再彈；而且 Android Chrome 有時唔會再發 `beforeinstallprompt`。
- 改成：
  - 新 key `sono.install.dismiss2`（7 日，只限撳「略過」）；撳「安裝」或 `appinstalled` 會清除，唔再封鎖。
  - Android 若 4 秒內冇 `beforeinstallprompt`，照顯示手動指示：「安裝 SONO WORLD：按瀏覽器右上角選單，選『安裝應用程式』或『加到主畫面』。」＋「略過」。
  - `shown` flag 防重複顯示。
- 測試：更新 Android 測試（安裝後唔再寫 dismissed）＋新增「冇 beforeinstallprompt 都顯示手動指示」測試。
- SW → `sono-world-v27`。

## 2.1.8 — 首頁六大世界卡：英文上／中文下（2026-12-29）

- 首頁「六個沉浸世界」卡嘅 `.wc-title`（英文）同 `.wc-cn`（中文）係 `<span>`，CSS 冇 `display:block` → 黐埋一行。加返 `display:block`。
- 測試守門：量度兩個 span 嘅位置（中文 top ≥ 英文 bottom，左邊對齊），未修時 fail（display:inline）。
- SW → `sono-world-v26`。

## 2.1.7 — 安裝 app 圖示白邊、app 名、移除更新掣（2026-12-29）

- **白邊原因**：`icon-192/512`、`apple-touch-icon`、`icon-maskable-512` 之前沿用圓角透明 PNG，而 maskable 版本外圈更加係透明 → Android 啟動器用白色底盤墊住，睇落就係白邊 + 細方塊。
- 四個 app 圖示全部重出為**全出血方形、不透明**（`rx=0`、無透明像素）；maskable 內容縮到 76% 安全區。favicon 16/32 保留圓角透明（瀏覽器分頁用）。
- `manifest.short_name` `SONO → SONO WORLD`（安裝後 app 名顯示 SONO WORLD）。
- 移除「有新版本 · 按此更新」按鈕（`js/app.js` + CSS + 相關測試）——站主表示唔需要。
- 測試：新增「四個 app 圖示四角不透明 + manifest 名 = SONO WORLD + maskable 512」斷言。
- SW → `sono-world-v25`。

## 2.1.6 — Hero 字標：等距字距＋上下比例校正（2026-12-29）

- 實測 D 右邊同 SONO 嘅 O 右邊原本已對齊（0px），但因為 WORLD 用 flex space-between 分字母，字距按字框分 → L–D 視覺空隙特別大，睇落似 D 向右突出。
- 改為逐字用 canvas 墨水量度，**等化五個字母之間嘅墨跡空隙**（4 個 gap 全等，誤差 ≤1px），最左、最右墨跡貼齊 SONO 墨跡邊界。
- 上下比例：WORLD 字級 `.4em → .5em`（大寫字高約 SONO 一半）；`row-gap:.1em`、`line-height:1`（行距收緊，之前 12.7px→而家 ~9px 視覺間隙）。
- 測試：新增「五個字母墨跡間距極差 ≤2px」斷言；全套 60 passed。
- SW → `sono-world-v23`。

## 2.1.5 — 首次預設黑夜 ＋ 安裝／加入主畫面提示（2026-12-29）

- 首次進入（未儲存偏好）預設 **dark**（之前跟隨系統）；六頁 head inline script 同 `app.js` 同步改；MY SPACE 仍可選「跟隨系統／淺色／深色」。
- 安裝提示（`js/app.js` `setupInstallPrompt()`，只限未安裝 standalone）：
  - Android Chrome：聽 `beforeinstallprompt`，2.5 秒後底部顯示「安裝 SONO WORLD 到主畫面，離線亦可使用。」＋「安裝」掣（觸發原生安裝）＋「略過」。
  - iOS Safari：2.5 秒後顯示「加入主畫面：按瀏覽器的分享圖示，再選『加入主畫面』。」＋「略過」。
  - 略過 / 已安裝記錄喺 localStorage（14 日內不再彈）；`appinstalled` 事件都會收起。
- 測試：新增 3 項（預設 dark、Android 安裝流程、iOS 提示只出一次）→ 全套 60 passed。
- SW → `sono-world-v22`。

## 2.1.4 — 按鈕文字視覺置中（2026-12-29）

- `.btn` 有 `letter-spacing:.18em`，最後一個字後面嘅空位令文字目測偏左（實測「開始聆聽」墨水中心比按鈕中心左 1.4px）。
- 改左右 padding 補償：`padding-left: calc(22px + .09em)`、`padding-right: calc(22px - .09em)`（總闊度不變）。
- 加測試斷言 padding 差 ≈ 0.18em（0.15–0.25em 區間）。
- 新版本提示文案改書面語（「按此更新」）以符合中文文案檢查。
- SW → `sono-world-v21`。

## 2.1.3 — 修正 WORLD「W 突咗出嚟」（2026-12-29）

- 原因：上一版用 canvas `actualBoundingBox` 估算，但 `.hero-title-main` 係 `text-align:center` 且帶負 margin，實際字面位置同估算差 ~6px（W 突出左邊、D 短咗）。
- 改法：`alignWordmark()` 改用 canvas **像素**量度字面墨水（`getImageData`），並計入 main 嘅居中偏移；CSS 移除舊 `margin-right:-.2em`。
- 實測（pixel truth @390）：SONO 墨水 92→288，WORLD 墨水 92→288（兩邊 0px 差）。
- 測試改為像素墨水量度；守門驗紅（未修時差 12.66px）。
- SW → `sono-world-v19`。

## 2.1.2 — Hero 字標 WORLD 對齊 SONO（2026-12-29）

- `js/home.js` 新增 `alignWordmark()`：用 canvas 量度 SONO 字面墨水左右邊，再計出 WORLD 子行所需寬度／左邊距，令兩行左右邊界對齊；載入、字體就緒、resize 時重算。
- 測試改為以 canvas 墨水邊界量度（左右差 ≤ 1px），並確認移除對齊邏輯時會 fail（4px 差）。
- SW → `sono-world-v17`。

## 2.1.1 — 品牌圖示統一、版面修正（2026-12-29）

- **圖示統一**：`icon-192.png`、`icon-512.png`、`apple-touch-icon.png`、`favicon-32x32.png`、`favicon-16x16.png` 全部由 `assets/sono-icon.svg`（星球 Icon A）重新輸出；新增 `icon-maskable-512.png`（全出血、內容留 76% 安全區）。`manifest.webmanifest` icons 加入 192／512（any）＋ 512（maskable）；六個 HTML 加 PNG favicon link。SW → `sono-world-v16`（precache 加新圖示）。
- **桌面 hero 字標**：`WORLD` 因 `letter-spacing` 尾部空白而視覺偏左 → `.hero-title-main` 加 `margin-right:-.2em`，兩行左右對齊。
- **桌面 header**：改 `grid: 1fr auto 1fr` 令中間主導覽真正置中。
- **世界 stage「返回」不再停止環境聲**：與「跨頁唔停」一致（`js/worlds.js` close 不再 call stop）。
- **測試**：新增 PWA PNG 圖示尺寸斷言、六頁 favicon link 斷言、關 stage 後播放持續＋轉頁仍 playing 斷言。
- **文件**：HANDOVER 頂部 SW 版本同步為 v16；PHYSICAL-DEVICE-ACCEPTANCE 品牌驗收更新。

## 2.1.0 — SONO WORLD 2.1（2026-12-29）

- SPA 導覽（`js/router.js`）：五個既有 URL 直接可入，內部切頁唔 reload，環境聲跨頁持續。
- 六條 CC0 錄音聲景（`assets/audio/*.opus`，Opus 64kbps，57s loop）＋ 可選電子合成模式；`data/audio.json` 記錄來源／作者／授權；`docs/AUDIO-CREDITS.md`。
- 播放：Web Audio AudioBuffer 無縫 loop（優先）／HTMLAudio 回退、400ms 淡出／600ms 淡入、Media Session 鎖屏控制、睡眠計時（絕對時間、30 秒淡出）、音量記憶。
- 桌布：搜尋、每日推薦、最近播放（最多 10 條）。
- `js/content.js` 開機驗證 6 世界 / 119 桌布 / 6 音軌同 metadata；SW `sono-world-v15`。
- 測試：`tests/sono-world.spec.js`（Playwright，55 項）＋ GitHub Actions `SONO WORLD browser smoke tests`。

## 2.0.1 — 站主篩選（2026-12-29）

- 依站主 Roy 親自 review（覺得重複／唔靚）刪 13 張桌布：w017 海底圖書館遺跡、w040 月下竹林、w055 雨林竹徑光柱、w071 挪威峽灣崖瀑、w076 北極光冰湖、w078 小屋上空的極光、w082 水晶峽谷極光、w083 沙丘雪夜極光、w094 太空星雲、w096 彩色星雲、w100 木星風暴帶近距、w106 獵戶座星雲深空、w127 沙漠鏡影。132 → **119**。
- 世界 hero 替換：AURORA NIGHT → w077 北極光松林、RAINY RETREAT → w053 雨後竹林光柱；首頁 hero slide 同步。
- SW `VERSION` → `sono-world-v5`。

## 2.0.0 — SONO WORLD（2026-12-29）

完整重新設計，由「桌布 / 遊戲 / 工具」門戶改為 **沉浸式放鬆空間**。

### 新增
- 五個主頁面：HOME / WORLDS / AMBIENCE / WALLPAPERS / MY SPACE（+ 404 頁）。
- 六個沉浸世界：OCEAN DREAM、FOREST SANCTUARY、AURORA NIGHT、COSMIC SILENCE、RAINY RETREAT、DREAMSCAPE；全螢幕場景、上/下一個世界、播放/暫停/停止、音量、睡眠計時、全螢幕 API。
- Web Audio 即時合成環境聲（無音檔）；唔會自動播放；切場景先停舊聲源。
- 桌布庫：132 張 9:16 1080×1920，分類（海洋／森林／山巒／瀑布／極光／星空／夢境／沙漠／自然）、lazy loading、全螢幕預覽、下載、收藏（localStorage）。
- 混合深色／淺色主題：跟隨系統、手動切換、記住偏好、無 flash（head inline script）。
- PWA：`manifest.webmanifest` + 版本化 Service Worker（network-first 導航、stale-while-revalidate 靜態資源、舊 cache 清除、404 離線 fallback）。
- 無障礙：skip link、aria-label / aria-pressed / aria-live、鍵盤操作（Esc、←→、Space）、44px 觸控目標、reduced-motion 支援。

### 移除
- 全部舊遊戲（2048、ai-fighter、fighter、memory、rps-battle、snake、stickman-fighter-v1、tictactoe、games/）。
- 全部舊工具（tools/currency-converter 等）。
- 舊單頁 `index.html`（桌布／遊戲／工具三 tab 實作）及 inline JS/CSS。
- 舊壁紙目錄 `images/wallpapers/**`（321 張 → 保留 132 張）。
- 舊 prompt JSON（14 個 wallpaper-prompts-*.json）、舊文件（SAFE_PRACTICES.md、SONO_ARCHITECTURE.md、SONO_AUTOMATION_GUIDE.md、WEBSITE_ENVIRONMENT.md）、`rebuild_news.py`、`manifest.json`、wordmark SVG、`images/mtr-map.jpg`。

### 資料
- `data/wallpapers.json`：132 筆，全部 1080×1920 portrait，平均 315KB。
- `data/worlds.json`：6 個世界定義。

### 已知限制
- 環境聲為合成模擬，同真實錄音有分別；瀏覽器需要用戶手勢才可啟動 AudioContext。
- 導航到另一頁會停止播放（冇跨頁 persistent player）。
- 冇搜尋功能。
- 下載以原圖檔直接下載（~315KB），未提供縮圖。
