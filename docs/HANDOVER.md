# SONO WORLD 2.1 — Handover（2026-12-29）

## 2.1.11 — SW 完全即時更新（2026-12-29）

- navigate/code fetch 加 `cache:'no-cache'`；install 改用 `cache:'reload'` 逐個 put（避開 GitHub Pages max-age=600）。SW v29。

## 2.1.10 — 更新即時生效（2026-12-29）

- SW：skipWaiting + clients.claim；HTML/CSS/JS/JSON network-first、媒體 cache-first；app.js controllerchange 自動 reload（播放中唔打斷）。解「正常 Chrome 刷新都係舊版、無痕才見到新」。
- 測試 +1（network-first 行為）；SW `sono-world-v28`。

## 2.1.9 — 安裝提示重設（2026-12-29）

- 新 key `sono.install.dismiss2`（7 日、只限略過）；安裝/appinstalled 會清除；舊 key 唔再用（刪 app 後再入會再彈）。
- Android 4 秒無 `beforeinstallprompt` → 顯示手動安裝指示（瀏覽器選單）。
- 測試 +1；SW `sono-world-v27`。

## 2.1.8 — 首頁世界卡英文上／中文下（2026-12-29）

- `.wc-title` / `.wc-cn` 加 `display:block`（之前 span inline 黐埋一齊）。
- 新測試量位置＋display；未修 fail；全套 62 passed；SW `sono-world-v26`。

## 2.1.7 — 安裝圖示白邊 / app 名 / 移除更新掣（2026-12-29）

- app 圖示（192 / 512 / apple-touch 180 / maskable 512）改全出血不透明方形，唔再有白底盤（maskable 內容 76% 安全區）。
- `short_name` → `SONO WORLD`。
- 移除 SW 更新提示掣（app.js / css / test）。
- 測試 +1（圖示四角不透明＋manifest 名）；SW `sono-world-v25`。

## 2.1.6 — Hero 字標字距等化＋比例（2026-12-29）

- D 右邊本來已對齊；視覺「突出」源自 space-between 令 L–D 墨跡空隙偏大。改為逐字墨跡量度、等化 4 個 gap（極差 ≤2px 測試守門），左右墨跡貼齊 SONO。
- WORLD 字級 .4em→.5em；`row-gap:.1em`、`line-height:1`。
- SW `sono-world-v23`。

## 2.1.5 — 首次預設黑夜 ＋ 安裝提示（2026-12-29）

- 未儲存偏好時預設 dark（inline script + app.js）；MY SPACE 仍有系統／淺／深。
- `setupInstallPrompt()`：Android `beforeinstallprompt` 自訂安裝 bar（安裝／略過）；iOS 顯示分享→加入主畫面指示；略過或 appinstalled 記 localStorage，14 日內不再彈。
- 測試 +3（60 passed）；SW `sono-world-v22`。

## 2.1.4 — 按鈕文字視覺置中（2026-12-29）

- `.btn` letter-spacing .18em 尾部空白令文字偏左 1.4px → 左右 padding 補償（+ .09em / - .09em，總闊不變）。
- 測試加 padding 差斷言；SW `sono-world-v20`。

## 2.1.3 — Hero 字標墨水對齊修正（2026-12-29）

- 2.1.2 用 `actualBoundingBox` 估算，忽略 `.hero-title-main` 居中偏移 → W 突出約 6px。
- 改用 canvas 像素量度（`getImageData`）＋計入 `textAlign` 居中偏移；CSS 刪走 `margin-right:-.2em`。
- 像素實測 @390：SONO 92→288、WORLD 92→288（左右差 0px）；@1280 同。
- 測試改像素量度（左右差 ≤1.5px），守門驗紅 12.65px。
- SW `sono-world-v19`。

## 2.1.2 — Hero 字標 WORLD 對齊 SONO（2026-12-29）

- `js/home.js` `alignWordmark()` 以 canvas `actualBoundingBox` 量度 SONO 墨水左右邊，動態設定 `.hero-title-sub` 寬度與左邊距，令 WORLD 同 SONO 左右對齊（原本 WORLD 左邊偏 4px／右邊偏 2px @390，桌面 8px／3px）。
- 測試改為量度墨水邊界（左右 ≤1px）；守門已驗紅（未修時 4px fail）。
- SW `sono-world-v17`。

## 2.1.1 — 品牌圖示統一、版面修正、文件同步（2026-12-29）

- 圖示：全部 PNG（icon-192 / icon-512 / apple-touch-icon / favicon-32 / favicon-16）由 `assets/sono-icon.svg` 重新輸出；新增 `icon-maskable-512.png`（全出血、內容 76% 安全區）。`manifest.webmanifest` 加入 192/512 any ＋ 512 maskable；六個 HTML 加 32/16 PNG favicon link。SW `sono-world-v16`。
- 版面：桌面 hero `.hero-title-main{margin-right:-.2em}`（修 `WORLD` 視覺偏左）；桌面 `.site-head` 改 `grid 1fr auto 1fr`（主導覽置中）。
- 行為：worlds stage `close()` 不再 `SonoAudio.stop()` → 關 stage／轉頁音樂繼續（同 2.1 跨頁持續一致）。
- 測試：PWA 圖示斷言擴充（PNG 尺寸）、六頁 favicon link、關 stage 後仍 playing 並跨頁持續。
- GitHub repo description 更新為 2.1 定位、topics 加入 pwa / ambient / relaxation / wallpapers / web-audio / static-site。
- 未改：音訊引擎、內容資料、路由邏輯、SW 策略。

> ## CURRENT RELEASE STATUS — AUTHORITATIVE
> - Production repository: `fung2222/sono`; default branch: `main`.
> - PR #2 is **merged and closed**. Release merge commit: `8030007aaae76eac6f47694d50b7b95bbdfba81a`; merged feature head: `a10330059192f4a9ef12c67f8cb8a966d6c71a31`.
> - Handover, implementation plan, practical device notes and README have been synchronized with the merged release and subsequent maintenance changes; the latest `main` history is the source of truth.
> - Pre-merge exact-head browser CI passed: Push Run #430 and PR Run #431, both on feature head `a10330059192f4a9ef12c67f8cb8a966d6c71a31`.
 > - Browser CI now runs on pushes to both `main` and `feat/sono-world-2.1`, and supports manual `workflow_dispatch`; this closes the gap where production-main maintenance commits were not automatically smoke-tested.
> - Latest post-maintenance exact-main CI: Run #439, SHA `f4c65f9db5dc63bcf0f98aae281855014bb9cab6`, **55 tests passed**; JavaScript syntax and Traditional Chinese copy checks passed. [CI Run #439](https://github.com/fung2222/sono/actions/runs/52483717888).
> - GitHub Pages build/deploy Run #872 for the same SHA completed successfully. [Pages deployment #872](https://github.com/fung2222/sono/actions/runs/52483716494).
> - Post-release content audit: 6 world records, 119 wallpaper records and 6 audio records; IDs unique; all 131 referenced image/audio assets exist in the repository tree; all six primary HTML pages' local href/src references resolve. No missing references found.
> - Production code contains Service Worker cache `sono-world-v16`. GitHub Pages publication and the live Service Worker refresh must be confirmed in the browser; web preview retrieval was unavailable during this documentation pass. Do not claim live deployment verification without observing the live page/cache.
> - Owner reports the real-device app operation is currently satisfactory. The sound character differs from the owner's expectation; this is a **deferred creative/audio-production improvement**, not a reason to block the app release. Keep the six existing CC0 source recordings and their provenance unchanged. Future sound redesign may use owner-produced Suno/other audio, but only after reviewing exact track rights, commercial-use terms, attribution and redistribution conditions before adding any generated audio.
> - Current scope: finish all controllable app/documentation/maintenance work; do not keep expanding audio synthesis. Prioritize correctness, accessibility, responsive UI, offline/PWA, content provenance, security/privacy, maintainability and clear handover. Real-device checks are practical feedback, not a bureaucratic release gate.
> - Core product invariants: 6 worlds, 119 wallpapers, 6 source audio tracks, 5 main sections; static PWA, no backend/account/framework/CDN. Visual assets are owner-confirmed Grok (xAI) generated; visual `license: null` must remain null unless rights are independently established.
> - For current implementation details, read this release status first, then the historical Round log below. Any older statement that PR #2 is open/unmerged, production still serves the old branch, SW v13, or that a preview is required is **historical and superseded**.

---

> **目前狀態摘要（2026-12-29 Round 68；優先於下方早期歷史紀錄）**
>
> - Repo：`fung2222/sono`；工作分支：`feat/sono-world-2.1`；PR #2：Draft / Open / 未合併。
> - Round 68 程式／測試狀態已由 exact-head CI 核實：SHA a69dcaea4dfd204c7229ef84657ebd205793602c，Push Run 52477459638（#427）及 PR Run 52477463009（#428）均成功。後續文件同步提交會再觸發 CI，合併前仍須核對最新 HEAD。
> - PR #2：Draft / Open / 未合併；412 commits、42 changed files；正式版 main 基準仍為 570374a5e5f4bc33d8723aeb92c9b83ca857353d。未合併、未部署。
> - 六個世界、119 張桌布、六條音軌；125 張視覺素材均由擁有人確認使用 Grok（xAI）生成，視覺素材 `license: null` 保持不變。
> - 六條現有音軌繼續保留 CC0 來源錄音、作者及授權紀錄。可播放的 Opus 檔是經裁切、交疊淡化、音量標準化及編碼的製作版本。
> - Round 66：已建立六個 30 秒立體聲電子合成循環預覽（程式化合成、無第三方錄音素材），僅供聲音方向評估；尚未放入 repo、未取代現有音軌、未部署。預覽壓縮包在當前對話附件，不是 repo 檔案。
> - Round 67–68 已在功能分支加入 Web Audio 優先循環引擎：來源錄音解碼為 AudioBuffer 後以 AudioBufferSourceNode.loop=true 循環；另新增可選「電子合成」模式，使用確定性程序化振盪器即時建立 20 秒循環緩衝區，不使用第三方錄音樣本，並非 AI 音樂模型生成。兩者均經 MediaStreamAudioDestinationNode 輸出至原有單一隱藏 HTMLAudioElement；不支援 Web Audio 時來源錄音回退原生媒體播放器，電子合成則顯示提示。仍須真機驗證 Media Session、背景／鎖屏播放及可聽無縫程度。
> - 音效合成不等於自動無縫循環；需同時確保循環波形接縫、編碼延遲及播放引擎循環方式。
> - SW cache：sono-world-v16（2.1.1）。繁體中文規範及人工校對要求不變。
> - Android/iOS 真機鎖屏、背景播放、音訊焦點及正式部署後離線驗收仍未完成。
> - 下一位 AI：先讀本摘要、Round 65–68、docs/SONO-WORLD-2.1-IMPLEMENTATION-PLAN.md、docs/PHYSICAL-DEVICE-ACCEPTANCE.md；先核對最新 exact-head CI，再檢查兩種聲音模式、Web Audio 引擎、fallback 及手機媒體工作階段；保留六條來源錄音及其授權紀錄。
>

## 0. 初始重設計記錄（歷史背景；非目前程式狀態）

- 由舊「Sono 桌布 / 遊戲 / 工具」門戶完整重設計為 **SONO WORLD — 沉浸式放鬆空間**。
- Repo: `fung2222/sono`；Live: https://fung2222.github.io/sono/（GitHub Pages，main 根目錄）
- 舊版備份：`/opt/data/backups/sono-pre-redesign-20261229.tar.gz`（97MB，tar 排除 .git）
- 舊本地工作目錄：`/opt/data/github-repos/sono-pre-redesign-src`（兩個舊檔屬其他 UID，無法刪除，故另存）
- 對應 commit：見 `docs/HANDOVER.md` 所在 commit / 最終報告

## 1. 初始重設計架構（歷史快照；現況以本文件頂部摘要及 Round 12–38 紀錄為準）

```
/ (sono/)
├── index.html            HOME（hero 輪播 + 六世界預覽 + 桌布精選）
├── worlds.html           WORLDS（6 個全螢幕世界）
├── ambience.html         AMBIENCE（先揀世界 → 播放器）
├── wallpapers.html       WALLPAPERS（分類 / 收藏 / 預覽 / 下載）
├── my-space.html         MY SPACE（主題 / 收藏摘要 / 音量 / 重設）
├── 404.html              404 + SW 離線 fallback
├── css/sono.css          唯一樣式表（設計系統）
├── js/app.js             主題、SW 註冊
├── js/audio.js           初版 Web Audio 環境聲引擎（已由原生 HTMLAudioElement 取代）
├── js/home.js            hero 輪播 + 首頁資料渲染
├── js/worlds.js          世界卡 + 全螢幕 stage
├── js/ambience.js        環境聲播放器 UI
├── js/wallpapers.js      桌布庫 UI + lightbox + 收藏
├── js/my-space.js        設定頁
├── data/worlds.json      6 個世界定義
├── data/wallpapers.json  初版 132 筆桌布資料（後續篩選為 119 筆）
├── assets/wallpapers/w001…w132.jpg
├── sw.js                 Service Worker
├── manifest.webmanifest  PWA manifest（start_url "./", scope "./"）
└── icon-192.png  icon-512.png  apple-touch-icon.png  favicon-16x16.png  favicon-32x32.png
```

- 全部路徑相對（`assets/...`, `data/...`），完全支援 `/sono/` 子路徑。
- 無 build step、無框架、無第三方 CDN 依賴（舊站 leaflet/unpkg 全部移除）。
- 舊 `index.html` 內 inline CSS/JS（~360KB）已刪，改為 6 個獨立 JS（合計約 36KB）+ 一個 CSS（~24KB）。

## 2. 桌布：321 → 132 → 119；分類與資產

### 2.1 審核流程

1. 讀齊 321 張圖（`images/wallpapers/**`）與 metadata（`*wallpaper*.json`）。
2. 用 tag / filename 先篩出自然／海洋／森林／山景／沙漠／天空／太空／宇宙／星空／抽象／神秘類 143 張（排除卡通、可愛、動漫、科技、量子、城市、人物、UFO、外星人、飛碟等）。
3. 143 張做 3 張 contact sheet（48 格／張），逐張 vision 審核。
4. 剔除 11 張 → 保留 132 張。

### 2.2 剔除的 11 張（原因）

| # | 內容 | 原因 |
|---|------|------|
| 27 | 白色美術館室內 | 非風景 |
| 32 | 雪街店面 | 城市街景 |
| 35 | 極暗陰森森林 | 太陰暗、恐怖感 |
| 47 | 霓虹宇宙鯨插畫 | 卡通感、非平靜風景 |
| 49 | 太空站艙內 | 科技場景 |
| 58 | 太空船窗景 | 科技場景 |
| 73 | 人造衛星 | 科技場景 |
| 84 | 太空人 | 科技場景 |
| 93 | 黑煙傳送門 | 陰森、glitch 感 |
| 129 | 沙漠機械巨輪 | 科技 / 人為機械 |
| 139 | 雲鯨過城市 | 城市 / 超現實非風景 |

其餘 178 張（無 metadata 或分類不合格：卡通、科技、量子、城市、UFO、人物、量子實驗室…）亦一併移除。

### 2.3 保留分類數量（132）

| category | 數量 | 標籤 |
|----------|------|------|
| ocean | 29 | 海洋 |
| forest | 22 | 森林 |
| mountain | 15 | 山巒 |
| waterfall | 4 | 瀑布 |
| aurora | 4 | 極光 |
| space | 24 | 星空 |
| dreamscape | 4 | 夢境 |
| desert | 13 | 沙漠 |
| nature | 4 | 自然 |
| **合計** | **119** | |

全部：1080×1920（9:16）、JPEG、average 315KB、max 581KB；`data/wallpapers.json` 132 筆，`id` 唯一、`image` 全部存在並可解碼（PIL verify 全 PASS）。
另有修正：`w001 九寨冬季冰湖梯` 由 ocean 改為 nature（舊 tag 誤標「海景」），ocean 由 31 → 30。

### 2.4 六個世界用圖

| 世界 | 圖 |
|------|----|
| OCEAN DREAM | w009 巴拉望秘潟湖 |
| FOREST SANCTUARY | w043 森林光柱晨霧 |
| AURORA NIGHT | w077 北極光松林 |
| COSMIC SILENCE | w084 仙女座星系旋臂 |
| RAINY RETREAT | w053 雨後竹林光柱 |
| DREAMSCAPE | w079 懸浮巨石極光 |

### 2.5 第二次篩選（2026-12-29，站主 Roy 親自 review：重複／唔靚）→ 刪 13 張

由 132 → **119**。刪除檔＋JSON 記錄同步移除；世界 hero 與首頁 hero slide 引用已替換。

| id | 標題 | 分類 | 原因 |
|----|------|------|------|
| w017 | 海底圖書館遺跡 | ocean | 站主覺得唔靚 |
| w040 | 月下竹林 | forest | 站主覺得唔靚 |
| w055 | 雨林竹徑光柱 | forest | 站主覺得唔靚（原 RAINY RETREAT hero → 換 w053） |
| w071 | 挪威峽灣崖瀑 | waterfall | 同 w072 挪威峽灣瀑布重複 |
| w076 | 北極光冰湖 | aurora | 站主覺得唔靚（原 AURORA NIGHT hero → 換 w077） |
| w078 | 小屋上空的極光 | aurora | 站主覺得唔靚 |
| w082 | 水晶峽谷極光 | aurora | 站主覺得唔靚 |
| w083 | 沙丘雪夜極光 | aurora | 站主覺得唔靚 |
| w094 | 太空星雲 | space | 站主覺得唔靚 |
| w096 | 彩色星雲 | space | 站主覺得唔靚 |
| w100 | 木星風暴帶近距 | space | 同 w099 木星風暴帶重複 |
| w106 | 獵戶座星雲深空 | space | 同 w105 獵戶座星雲重複 |
| w127 | 沙漠鏡影 | desert | 站主覺得唔靚 |

世界 hero 替換：AURORA NIGHT → w077 北極光松林；RAINY RETREAT → w053 雨後竹林光柱；首頁 hero slides 同步（`js/home.js` SLIDES 第 3 張改 w077）。SW `VERSION` → `sono-world-v5`。

## 3. 已刪除的舊功能

- 遊戲：`2048/`、`ai-fighter/`、`fighter/`、`memory/`、`rps-battle/`、`snake/`、`stickman-fighter-v1/`、`tictactoe/`、`games/`（含 cyber-ninja-vs-monster、improved/preview）。
- 工具：`tools/currency-converter.html`（以及舊 index.html 內 26 個工具 UI / 邏輯）。
- 舊 `index.html`（三 tab 桌布/遊戲/工具、lightbox、inline CSS/JS、舊 sw 註冊）。
- 舊壁紙 `images/wallpapers/**`（321 張）、`images/mtr-map.jpg`。
- 舊 prompt JSON 14 個、`rebuild_news.py`、`SAFE_PRACTICES.md`、`SONO_ARCHITECTURE.md`、`SONO_AUTOMATION_GUIDE.md`、`WEBSITE_ENVIRONMENT.md`、`manifest.json`、`logo.svg`、`sono-wordmark*.svg`。

## 4. 初版 Web Audio 環境聲（已淘汰；僅供歷史追溯）

- `js/audio.js`：單一 `AudioContext`；`master gain → DynamicsCompressor → destination`。
- 噪音 buffer（brown / pink / white）一次性生成並 cache（`AudioBufferSourceNode.loop`）。
- 每個場景 = 一組 nodes（噪音 + filter + LFO + oscillator）；`window.SonoAudio.play(sceneId)` 會先 `killCurrent()`（停止並 disconnect 舊 nodes / 清 timers）再建立新場景 —— **同一時間只有一個場景**。
- API：`play(id)`、`pause()`（`ctx.suspend()`）、`stop()`、`toggle()`、`setVolume(0–1)`、`setSleep(minutes)`、`snapshot()`；事件 `sono:audio`（detail = `{state, scene, volume, sleepRemaining, sleepMs}`）。
- 音量與最後場景寫入 `localStorage`（`sono.volume`、`sono.scene`）；睡眠計時 `setTimeout` 到時 `stop()`。
- 冇任何音檔；`AudioContext` 只會喺用戶手勢（撳 Play/卡片）之後建立或 resume —— **不會 autoplay**。
- 限制：
  - 合成聲音屬模擬（唔係真實錄音）。
  - 換頁（多頁架構）會停止播放，冇跨頁 persistent player。
  - 瀏覽器背景分頁會 suspend timers（計時會跟 wall-clock `Date.now()` 計算，回到前景會即時更新）。

## 5. 初版 PWA / Service Worker（歷史快照；現行版本見頂部摘要及 sw.js）

- `sw.js`：`VERSION = 'sono-world-v5'`；`install` 時 `cache.addAll(PRECACHE)`（7 個 HTML、CSS、7 個 JS、2 個 JSON、manifest、3 個 icons）→ `skipWaiting()`；`activate` 刪除其他版本 cache → `clients.claim()`。
- fetch：
  - `mode === 'navigate'` → network-first，成功寫入 cache；失敗時 `caches.match(req)` → 最後 `404.html`。
  - 其他同源 GET → stale-while-revalidate（有 cache 即回，背景更新）。
  - 只處理 scope 內 URL（`self.registration.scope`），跨源請求不攔截。
- 更新流程：每次改完 CSS/JS/HTML/資料 **bump `VERSION`**（舊 cache 會喺 activate 清走）。
- `manifest.webmanifest`：`name: SONO WORLD`、`display: standalone`、`start_url: "./"`、`scope: "./"`、`theme_color: #060b18`、icons 192/512。

## 6. 初版重設計測試證據（歷史紀錄；不可代替 2.1 最新 CI）

方法：Playwright Chromium headless；`page.route()` 將 `https://fung2222.github.io/sono/**` 映射去本地 repo（無 local server）；`service_workers="block"`（本地測試 SW 除外，live 再驗）；viewport 390×844 及 1280×900；`--autoplay-policy=no-user-gesture-required`。

- 5 頁 load：**0 pageerror、0 console error、0 failed request**；390 無橫向溢出。
- HOME：6 個世界卡、8 張精選桌布、5 個 hero slide。
- WORLDS：6 卡；click → stage 開啟（`!hidden`），標題 `OCEAN DREAM`；Play → `state: playing`；Next → `state: stopped`（scene null）；再 Play → `scene: forest-sanctuary`（證明播當前世界，不是上一個）；睡眠計時 5 → 顯示「睡眠計時 · 05:00」；返回 → stage 關閉。
- AMBIENCE：6 張卡；click rainy-retreat → `state: playing, scene: rainy-retreat`；status「播放中 · 雨夜靜居」。
- WALLPAPERS：132 卡；filter ocean → 30；收藏 → `localStorage['sono.favs'] = ["w001"]`；fav filter → 1；lightbox `open=true`、圖 `naturalWidth = 1080`、下載檔名 `sono-wallpaper-w002.jpg`。
- MY SPACE：預設跟系統（headless light）；按主題鍵 → dark；`sono.theme = dark`；reload 後仍 dark；radio 同步 `dark`。
- 資料驗證（`scratch/sono_validate.py`）：132 筆 JSON、無重複 id、132 檔全部存在且 PIL 可解碼、尺寸全 1080×1920、無未被引用檔案、無缺引用、無舊詞（games/ tools/ 2048 等）殘留。
- 截圖：5 頁 × 深/淺 × 手機/桌機 = 20 張 + stage / lightbox / home scroll 等（全部經 `vision_analyze` 逐張檢查並修正 5 輪：hero scrim、tab 指示線、chip 對比、心形 44px、ambience 頁序、stop 停用、孤行文字、hero 底部與 tabbar 重疊）。

## 7. SONO WORLD 2.0 初次 Live 驗收（歷史紀錄；不是 2.1 部署驗收）

Live: https://fung2222.github.io/sono/（GitHub Pages legacy build，main 根目錄，`/sono/` 子路徑）

- 部署：PR #1（head `51e5470`）merge → main `63babca`；`pages/builds/latest` → **built**。
- curl HTTP：`/`、`worlds.html`、`ambience.html`、`wallpapers.html`、`my-space.html`、`data/wallpapers.json`、`css/sono.css`、`js/audio.js`、`sw.js`、`manifest.webmanifest`、`404.html`、`assets/wallpapers/w001.jpg`、`w132.jpg` → **全部 200**。
- 五頁 live 載入（390）：0 console error、0 pageerror、0 failed request；`scrollWidth = 390`（無溢出）。
- 視窗 **360 / 768 / 1280** × 深/淺 = 12 組合：`scrollWidth == viewport`、0 error、0 failed request。
- 桌布：132 卡；filter forest = 24；收藏寫入 `sono.favs` 並 reload 後保留；lightbox 開到、圖 `naturalWidth 1080`、下載 `sono-wallpaper-w032.jpg`。
- 主題：預設跟系統（headless = light）→ 按 `#themeBtn` → dark、`sono.theme = dark`、reload 後仍 dark。
- Service Worker：`navigator.serviceWorker.ready` → scope `https://fung2222.github.io/sono/`、active、script `…/sono/sw.js`；`caches.keys()` = `['sono-world-v5']`（刪 13 張前係 v4）；precache **21** 個；人工加入 `sono-world-old-test` cache → unregister + reload → 舊 cache 已刪。
- Offline：`context.set_offline(True)` → 導航去不存在 URL → SW 回 **HTTP 404** + 「行到盡頭喇」fallback 頁。
- Android 真機（Mi A2，Chrome 159，觸控經 CDP `Input.dispatchTouchEvent`）：worlds 6 卡 → 點卡開 stage（FOREST SANCTUARY）→ Play → `state playing / forest-sanctuary` → Stop → `stopped` → Next → `AURORA NIGHT` → Play → `playing / aurora-night` → 返回關閉。
- Live 截圖 20 張（5 頁 × 深/淺 × 390 / 1280）已 vision 檢查；期間修正 2 項 live 發現問題：
  1. 離線 fallback 原本回 200 → 改為 404（`2f18d29`，sw v2）
  2. light theme header/tabbar 半透明令下層文字透出 → 提高 `--panel` 不透明度（`0f94fee`，sw v3）
- Commit 序列：`51e5470`（PR head）→ `63babca`（merge）→ `2f18d29`（sw 404）→ `0f94fee`（panel 不透明度, v3）→ `3fb4d05`（HANDOVER live 驗收）→ 最後一個 commit 修 hero-meta 窄屏間距 + sw v4。
- 限制：未量度實際音量輸出（只驗證 AudioContext 狀態機、UI 狀態與真實觸控啟動）。
- **sw v4 上線後複測**：`sw.js` VERSION `sono-world-v4`；`navigator.serviceWorker.ready` scope 正確、active；`caches.keys()` = `['sono-world-v5']`（刪 13 張前係 v4）；offline 導航 → HTTP 404 fallback；hero 世界標籤列 390 寬（x 47→343，唔再貼邊）。

## 8. 初版限制（部分已解決；目前限制見 Round 32、37 及 2.1 最新紀錄）

- 環境聲合成、換頁即停。
- 冇搜尋；冇「最近播放」清單。
- 下載為原圖 JPEG（~315KB/張）；未做縮圖／WebP。
- Service Worker cache 用 `cache.put` 存導航 HTML（每次 network 成功都寫）；離線時可能顯示舊頁面。
- `404.html` 同時作為 offline fallback；離線導航失敗時會以 HTTP 404 回傳。
- 舊 PWA 安裝（舊 `manifest.json` + 舊 `sw` 從未存在）會被新 manifest 取代；舊主畫面圖示可能需要重新加入。

## 9. 備份及回復

- 完整舊版：`tar -xzf /opt/data/backups/sono-pre-redesign-20261229.tar.gz -C /tmp/sono-restore`
- 另一份舊本地目錄：`/opt/data/github-repos/sono-pre-redesign-src`
- 回復網站：`git revert <merge commit>` 或 check out 舊 tag `sono-stable-v5.1-20260722-223000`（舊版）。


## 10. SONO WORLD 2.1 — implementation handover（初始計劃；後續紀錄持續更新）

- Owner authorized implementation, GitHub push, and automated testing; real-device testing is reserved for one final consolidated owner acceptance.
- Authoritative plan: [SONO WORLD 2.1 implementation plan](SONO-WORLD-2.1-IMPLEMENTATION-PLAN.md).
- Baseline verified: `570374a5e5f4bc33d8723aeb92c9b83ca857353d`; work branch: `feat/sono-world-2.1`; current SW: `sono-world-v5`.
- Locked scope: SPA shell/persistent player, six provenance-verified recorded loops, Media Session, wallpaper search/recent/daily recommendation, common content schema/loader, persistent 30-second sleep fade.
- Hard invariants: six worlds, exactly 119 wallpapers, five primary tabs, no framework/build/CDN/backend/account/social/ads/subscription or new content categories.
- Round 1: repository/baseline verification and implementation plan. No app source, assets, production data, or live deployment changed.
- Critical dependency: audio source files and provenance must be verified. Never invent licence/source/author data or ship placeholder audio. Validate actual playback format in target browsers.
- Next AI/maintainer: read the 2.1 plan first; implement Batch A, then B and C on this branch. Update this handover and plan with a dated log in every work round. Run automated acceptance before requesting one consolidated real-device test.
- Rollback: baseline `570374a5e5f4bc33d8723aeb92c9b83ca857353d`; revert individual batch commits; do not force-push main.


### 2026-12-29 — Round 2: Batch A lifecycle and data audit
- Re-fetched the implementation branch and inspected all five HTML entry pages, shared app/audio code, and the HOME/WORLDS/AMBIENCE/WALLPAPERS/MY SPACE route scripts.
- Confirmed the branch data invariants directly: `data/worlds.json` contains 6 records and `data/wallpapers.json` contains exactly 119 records. No data records were changed.
- Confirmed the existing page modules are IIFEs that bind page-specific elements immediately and defer most setup to `DOMContentLoaded`. They are not safe to re-run after replacing `#main`; several attach document/window listeners, so naïvely re-injecting scripts would duplicate listeners and state.
- Confirmed `js/audio.js` currently creates a new Web Audio engine at script evaluation and owns the current audio state. It must be loaded exactly once for the lifetime of the SPA shell; re-evaluation would reset playback state.
- Confirmed `js/player.js` is not present on this branch. There is no existing shared player component to preserve across route transitions.
- Confirmed the current audio UI is embedded in route-specific markup: WORLDS stage controls and AMBIENCE player. A persistent global player requires a deliberate shared-shell UI contract, not merely route interception.
- No source, asset, production data, or live deployment changes were made in this round. No tests were run; therefore no implementation acceptance is claimed.
- Decision / next entry point: Batch A must first introduce explicit idempotent route mount/unmount lifecycle functions and a single persistent audio/player shell. Do not use synthetic `DOMContentLoaded` dispatch or repeatedly inject existing route scripts as a shortcut. Before coding, map each page module's event listeners and route-owned state, then refactor to explicit `mount(container)` lifecycle with cleanup. Keep legacy direct-entry URLs working.
- Rollback remains baseline `570374a5e5f4bc33d8723aeb92c9b83ca857353d`; this round is documentation-only.


### 2026-12-29 — Round 3: SPA implementation gate and testability
- Rechecked the actual entry-page contract. Each HTML file independently owns its header, footer, mobile tabbar, and `#main`; HOME/WORLDS/AMBIENCE/WALLPAPERS/MY SPACE load different page scripts. Only some pages load `js/audio.js`, so the existing live app is not yet a shared-shell SPA.
- Confirmed `js/audio.js` is a page-lifetime Web Audio singleton only by virtue of being evaluated once. It currently synthesizes all six soundscapes and has no media element / Media Session integration. Re-evaluating it during route navigation would reset playback.
- Confirmed current route modules capture route DOM elements at script evaluation and install document-level listeners. A generic fetch-and-replace router without explicit module teardown would leak listeners and stale closures on revisits. Re-dispatching DOMContentLoaded is explicitly rejected.
- Confirmed there is no existing `.github/workflows` directory on the implementation branch (GitHub contents API returned 404). The available GitHub integration can read/write repository text but does not provide a browser runtime to execute 5-page × 2-theme × 2-viewport navigation acceptance in this session.
- Implementation decision: do not ship a speculative router or label it tested. The next safe code unit must include (a) a shared persistent shell and player host, (b) route modules with explicit mount/unmount and listener cleanup, (c) direct-entry fallback, and (d) a repeatable browser acceptance workflow (Playwright or equivalent) that runs on the branch before considering merge/deploy.
- This round made no application source, asset, or content-data changes; no automated or browser tests were run. The existing branch remains documentation-only beyond the initial plan.
- Next execution step: create the browser-test workflow/harness first, then implement Batch A against its checks. If the environment cannot run that harness, keep the branch unmerged and request the user's consolidated physical-device acceptance only after a verifiable CI run.
- Rollback baseline remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`; no main-branch changes.


### 2026-12-29 — Round 4: browser smoke-test foundation
- Added `.github/workflows/sono-world-browser.yml` to run Chromium tests on every push to `feat/sono-world-2.1` and on pull requests targeting main.
- Added `playwright.config.js` using a local Python static server; corrected its base URL to the repository root (GitHub Pages' `/sono/` prefix does not apply to the local test server).
- Added `tests/sono-world.spec.js`: 5 direct-entry routes × 2 viewport widths (390/1280) × 2 themes (light/dark), checking shared navigation, page main region, active route, theme application, and uncaught page errors. Added data invariants for 6 worlds and 119 wallpapers.
- GitHub Actions run #5 was created for head commit `e4e6ca481f5e4c1f8d2b1b28605be8e493750150` and was still queued when this log was written. No pass/fail claim is made until the run completes.
- This is a smoke-test foundation only. It does not yet test SPA navigation continuity, AudioContext/audio-element persistence, lockscreen playback, sleep timer, or offline precache. Those tests must be added with their implementation.
- No application runtime code, media assets, or production content data changed. Branch only; main and live deployment untouched.
- Next: inspect and resolve the first CI result, then extend the browser harness to cover in-app route navigation and persistent playback before implementing the SPA shell.


### 2026-12-29 — Round 5: correct responsive smoke assertions
- Inspected failed GitHub Actions run #5 (52425789003). The 20 route/theme/viewport tests failed because the test incorrectly required both desktop .top-nav and mobile .tabbar to be visible at every viewport. The responsive CSS intentionally hides .top-nav below the desktop breakpoint and hides .tabbar on desktop; the JSON invariant test passed.
- Corrected the test to assert mobile navigation at 390px and desktop navigation at 1280px, without changing site CSS or runtime behavior.
- Test-only commit: 74ae83d2e16d25d9da5ee15d1159f333e627f241. New CI run is triggered by push; result must be checked before claiming the matrix passes.
- No application source, media assets, production data, main branch, or live deployment changed.
- Next: confirm CI result, then continue Batch A with explicit route lifecycle and persistent shared shell.


### 2026-12-29 — Round 5 verification result
- Corrected responsive assertions passed in GitHub Actions run #52426032994: **21 passed**, including all 20 route × viewport × theme combinations and the 6-world / 119-wallpaper invariant test.
- Run URL: https://github.com/fung2222/sono/actions/runs/52426032994 (completed, success).
- This is direct-entry/responsive smoke coverage only. SPA navigation, playback continuity, audio decoding, sleep timer, Media Session, and offline media precache remain untested/unimplemented.
- No application source/assets/data or main/live deployment changed in this round.
- Next: implement Batch A with explicit mount/dispose route modules and persistent app shell; add same-document/back-forward/audio-state acceptance before considering Batch A complete.


### 2026-12-29 — Round 6: strengthen browser smoke assertions
- Extended each of the 20 direct-route combinations to wait for network idle and assert no uncaught page errors, browser console errors, failed requests, same-origin HTTP errors, or horizontal overflow.
- Test commit: c363c5f63744d414636aadd23b9d825929168dcd. CI result pending; do not claim this expanded matrix passes until run completion.
- No product runtime, assets, or data changed. Main/live untouched.
- Next: resolve this CI run; then begin Batch A route lifecycle and persistent shell work.


### 2026-12-29 — Rounds 7–9: route lifecycle, SPA shell, and continuity acceptance
- Refactored all five page scripts (`home`, `worlds`, `ambience`, `wallpapers`, `my-space`) to expose `window.SonoRoutes[route].mount()` and return an `AbortController`-backed disposer. Route-scoped document/window listeners are aborted on unmount; home carousel interval is cleared; worlds stage overflow/fullscreen is restored without stopping the shared audio engine.
- Added `js/router.js` as a persistent History API shell. It fetches target HTML, swaps only `#main`, updates title/description and active nav, dynamically loads the route module, supports legacy `.html` direct entry, query/hash navigation, and Back/Forward. It loads `js/audio.js` once on first in-app navigation so the same `SonoAudio` engine remains alive across all five pages.
- Added SPA acceptance test: enter from root `/`, navigate HOME → AMBIENCE, start a world, navigate WALLPAPERS → MY SPACE, verify same `window` marker and identical `SonoAudio` object/state/scene, then exercise Back and Forward.
- Added workflow concurrency to cancel superseded push runs and reduce redundant CI work.
- A first SPA test attempt had an over-escaped URL regex (21 passed, SPA assertion failed at the URL matcher); corrected the test expression. Final CI run #52427418803 completed successfully: **22 passed**. Run URL: https://github.com/fung2222/sono/actions/runs/52427418803.
- Latest verified test commit at time of this log: `72b4fc2a8e0880fceac6f700775d468b61ee0eb5`. No wallpaper/world records, audio assets, main branch, or live deployment changed.
- Remaining: repeated route-mount/dispose stress checks; implement recorded CC0/self-created loops, native HTMLAudio + Media Session, schema/content loader, search/recent/daily recommendation, and cross-page sleep timer. Physical Android lockscreen and iOS codec checks remain mandatory later.


### 2026-12-29 — Rounds 10–11: repeated lifecycle stress + offline router precache
- Added a repeated route-mount/dispose test cycling WORLDS → WALLPAPERS → AMBIENCE → MY SPACE → HOME and repeating routes. It checks the route disposer exists after each mount, a same-document marker survives all transitions, and no page errors/failed requests occur.
- Added SPA router to Service Worker precache and bumped cache version. Follow-up audit found query-string routes also need base-document cache fallback; `sw.js` now uses `ignoreSearch: true` for cache lookup and version is `sono-world-v7`.
- Added static acceptance checks for `js/router.js` precache, SW version and query-safe offline lookup. Added `node --check` validation for SW, router, all page route modules, audio engine and tests.
- Final GitHub Actions run #52428340539 completed successfully: **23 passed**, including the 20 route/theme/viewport checks, content + SW invariants, same-document/audio continuity, and repeated lifecycle stress. URL: https://github.com/fung2222/sono/actions/runs/52428340539.
- Verified syntax check and full Chromium browser matrix. This is CI/local-server evidence; actual offline PWA behavior still needs HTTPS live acceptance after deployment.
- No production content data, wallpaper/world records, media assets, main branch or live deployment changed.
- Next: begin Batch B. Secure six audio sources and verify each source/license/author; prepare looped Opus assets, then replace Web Audio synthesis with one persistent native HTMLAudio element and Media Session. Keep iOS Safari codec validation as a physical-device gate.


### 2026-12-29 — Rounds 12–15: CC0 audio assets, shared content schema, native player
- Added reproducible `scripts/audio-sources.json` + `scripts/prepare-audio-assets.py` and a dedicated GitHub Actions asset-preparation workflow. The first attempt hit Wikimedia HTTP 429 and a non-fast-forward push; added paced downloads/retries and fetch+rebase before pushing generated files.
- Enforced the project rule strictly: all six final audio sources are CC0 1.0. Two initial Public Domain candidates were replaced with CC0 sources before final asset generation. Credits are generated in `docs/AUDIO-CREDITS.md` with source, author, license URL and source date; unknown source dates are explicitly marked unknown.
- Generated six loop-ready Ogg Opus tracks, each under 1 MB: ocean 474,283 B; forest 406,805 B; aurora 605,216 B; cosmic 671,853 B; rain 399,942 B; dreamscape 545,599 B. Each is 47–57 seconds, crossfaded at the wrap boundary, 64 kbps stereo / 48 kHz. Generated asset commit: `9b2879a`.
- Replaced the Web Audio synthetic engine with one persistent native HTMLAudio element. It uses local Opus tracks, `loop=true`, 400 ms old-track fade-out, 600 ms new-track fade-in, Media Session metadata/play/pause/stop handlers, persistent volume, and an absolute `sleepEndAt` timer with 30-second fade-out on expiry. No multiple audio elements or overlapping sources are created.
- Added `js/content.js` shared loader/validator for 6 worlds, 119 wallpapers and 6 audio records. Added required metadata keys (`license`, `source`, `author`, `addedAt`, `premium`) to all three JSON datasets. Existing wallpaper/world provenance that could not be verified is `null`, not fabricated; all existing and new records remain `premium:false`. Audio records must be CC0 1.0.
- Bumped Service Worker to `sono-world-v8`; precaches router, content loader, audio manifest and all six Opus files. Query-string offline requests fall back to the base cached route.
- Browser run #52430531964 failed because it checked out the pre-regeneration manifest containing two earlier Public Domain candidates; the failure confirmed the strict CC0 assertion and blocked route data rendering. The CC0-only asset workflow subsequently completed and pushed `9b2879a`. A fresh browser run on the generated CC0 manifest is still required before calling this batch accepted.
- Main and live site remain untouched. Next: rerun the 23-test browser suite on current branch, fix any runtime/audio/Media Session issues, then implement wallpaper search, max-10 recent views and deterministic daily pick. Android lockscreen/3-minute playback and iOS Safari Opus compatibility remain physical-device gates.


### 2026-12-29 — Rounds 12–13: Batch B audio engine and recorded assets audit
- Verified the branch now contains a persistent History API router, explicit route mount/dispose modules, common validated content loader, one native HTMLAudio element, Media Session action handlers, cross-page sleep deadline persistence, and six local looped Ogg Opus assets. Service Worker is `sono-world-v8` and precaches the router, content manifest, audio manifest and all six audio files.
- Audio asset preparation workflow #52430531950 completed successfully. It validates exactly six unique CC0 1.0 tracks, Opus codec, loop metadata, premium=false, source/license/author metadata and each file under 1 MB; generated asset commit is `9b2879a2e5a2fdc5e3ab11d40e4b4efb60b72a22`.
- Browser workflow #52430531964 failed on the immediately preceding manifest commit `7acb3bd`. The failing manifest contained a Public Domain license label for one source while `content.js` and tests intentionally require CC0 1.0; this caused the common content loader to reject, so the dependent SPA render tests could not find their route cards. The subsequent successful asset-generation commit regenerated the manifest with CC0 labels and the asset workflow validated it. This browser run therefore tested an intermediate pre-generation state, not the current head.
- Next: rerun browser matrix against the final generated asset commit before modifying code. Do not weaken the CC0-only gate to make tests pass. Physical Android lockscreen and iOS Opus compatibility remain unverified.
- Main and live deployment remain untouched.


### 2026-12-29 — Round 16: final CC0/native-audio browser acceptance
- Fresh browser run on the generated CC0-only audio manifest completed successfully: GitHub Actions #52430874057, **23/23 passed**. https://github.com/fung2222/sono/actions/runs/52430874057
- Verified all six CC0 audio records and local Opus files, each under 1 MB; the common loader accepted all 6 worlds / 119 wallpapers / 6 audio tracks and metadata. The previous run #52430531964 was an expected intermediate failure against the pre-regeneration manifest; it is superseded by the successful current-head run.
- The SPA browser test now actually plays `ocean-dream.opus` in Chromium, checks one persistent HTMLAudio element, default volume 0.7, Media Session title/playback state where supported, same audio object/state across route navigation and Back/Forward, and sleep deadline persistence across routes. Repeated mount/dispose test also passes.
- Node syntax checks for SW/router/content/audio/page modules pass. Service Worker remains `sono-world-v8` with all six audio files and content manifest precached.
- This confirms desktop Chromium behavior only. Android Chrome physical lockscreen playback for 3 minutes, lockscreen pause/resume, iOS Safari Ogg Opus decode (Safari/iOS 18.4+ support required), and HTTPS live offline behavior remain pending. No main merge or deployment.
- Next: implement P1 wallpaper title/category search, recent viewed wallpapers (max 10 in localStorage), and date-hash daily recommendation without changing the 119-record dataset.


### 2026-12-29 — Round 14: final audio-manifest browser rerun
- Browser workflow #52430874057 completed successfully against the generated audio assets and updated documentation: **23/23 passed**. This includes 20 responsive/theme/direct-route checks, the content/audio/SW invariants, SPA same-document playback continuity and Back/Forward, and repeated route mount/dispose stress.
- The prior browser failure #52430531964 was against the intermediate `7acb3bd` manifest before the successful generated-asset commit `9b2879a`; strict CC0 validation correctly rejected that intermediate manifest. The final generated manifest passed the asset workflow and the browser rerun.
- Run URL: https://github.com/fung2222/sono/actions/runs/52430874057. Main/live untouched.
- Remaining 2.1 scope: wallpaper title/category search, recent audio playback (max 10), deterministic daily wallpaper recommendation. Then add six-track actual browser decode tests and final sleep timer behavior checks. Physical Android lockscreen and iOS Safari codec checks remain mandatory.


### 2026-12-29 — Round 17: P1 discovery features and 27-test acceptance
- Added wallpaper search by title, category ID and localized category label. Search state is reflected in `?q=` and composes with the existing category filter; clearing search restores all 119 records.
- Added recent ambience playback history in `localStorage` (`sono.recentPlayback`), deduplicated, newest-first, capped at 10. MY SPACE shows recent scenes and links back to the selected scene. Local reset now clears recent playback history as well.
- Added a daily wallpaper recommendation to HOME. It is derived from the local calendar date and a deterministic date hash; the same date yields the same wallpaper, and adjacent days always differ (step 37 modulo 119). It links directly to the selected wallpaper viewer. No backend or dataset changes.
- Updated wallpaper metadata count from 132 to the correct 119 and added the search/daily/recent UI styling. Service Worker bumped to `sono-world-v9` so updated UI assets are refreshed.
- GitHub Actions run #52431755550 completed successfully: **27/27 passed**. Coverage includes 20 route/theme/viewport checks, 6/119/6 content + CC0 + audio asset checks, actual playback of all six Opus tracks in Chromium, SPA continuity/history, repeated route lifecycle, search, recent playback, daily recommendation, and sleep timer expiry/fade. URL: https://github.com/fung2222/sono/actions/runs/52431755550.
- Main and live deployment remain untouched. Remaining gates: physical Android Chrome lockscreen playback/pause after 3 minutes, physical iOS Safari Opus playback (Safari/iOS 18.4+), and deployed HTTPS offline/PWA acceptance.


### 2026-12-29 — Rounds 17–18: P1 search/daily/recent playback and sleep acceptance
- Implemented title/category wallpaper search with combined category filtering and query-string persistence; daily recommendation uses a local-date deterministic index and links directly to the selected wallpaper preview. Existing 119 wallpaper records, order and categories remain unchanged.
- Completed the authoritative P1-4 recent-playback requirement as audio history (not wallpaper browsing): `js/audio.js` records successful scene playback in `sono.recentPlayback`, deduplicates, keeps at most 10 IDs and emits `sono:recent`; MY SPACE renders recent scenes and links to AMBIENCE with the scene preselected. Reset clears the history. The temporary recent-wallpaper-history implementation was removed to stay within the locked scope.
- Added browser tests for wallpaper title/category search, daily recommendation stability/next-day change, actual playback/decode of all six Opus tracks, recent playback persistence/reselection, and sleep timer absolute deadline + 30-second fade-to-stop.
- GitHub Actions browser run #52431755550 completed successfully: **27/27 passed**. URL: https://github.com/fung2222/sono/actions/runs/52431755550. This run tested the functional code before the final copy-only wording adjustment in commit `b4bd35fc83df2e1344a8feecf0e9edd84a64a228`; rerun for the current head is pending.
- Independently reviewed the six Wikimedia Commons source pages; all six show CC0 1.0. Detailed source/author/license/date and output details remain in `docs/AUDIO-CREDITS.md`.
- Service Worker cache is `sono-world-v9`, covering changed HTML/JS/CSS and six local Opus tracks. Main/live remain untouched.
- Remaining release gates: current-head CI after copy adjustment, real Android lockscreen playback/pause after 3 minutes, iOS Safari Opus decode, and HTTPS live offline behavior. Do not merge/deploy before owner device acceptance.



### 2026-12-29 — Rounds 19–20: offline PWA acceptance and CI stabilization
- Added dedicated offline PWA browser acceptance with Service Worker enabled only in that test group; other tests keep Service Workers blocked to avoid test-context interference.
- Test origin now uses `http://127.0.0.1:4173` (Chromium treats loopback as a secure context for Service Workers). Removed the failed self-signed HTTPS test-server approach and obsolete certificate tooling. App registers the Service Worker on HTTPS and trusted loopback only.
- Updated Service Worker cache to `sono-world-v10`; precache includes all five HTML routes, shared JS/CSS, JSON data, and six local Opus assets.
- First offline acceptance attempt exposed a real test interaction: HOME's daily wallpaper link opened the preview dialog, which correctly intercepted the next navigation click. The test now explicitly closes the preview before navigating; no production UI workaround was added.
- Current GitHub Actions run #52433540719 passed **28/28** (17.7s): https://github.com/github/actions/runs/52433540719 (repository run: https://github.com/fung2222/sono/actions/runs/52433540719). This includes all 20 direct route/theme/viewport cases, SPA/audio, all six Opus decode/playback checks, content invariants, search/recent/daily/sleep tests, and offline route + cached audio.
- Main and production Pages remain untouched. Branch remains `feat/sono-world-2.1`. Physical Android lockscreen playback/pause for 3 minutes, iOS Safari Opus decode, and actual deployed HTTPS/offline acceptance remain the release gates. Do not merge/deploy until those device checks are recorded.

- Follow-up rerun #52433720865 (attempt 2) also passed **28/28** in 20.1s after the docs update; confirms the same offline PWA acceptance remains stable. https://github.com/fung2222/sono/actions/runs/52433720865


### 2026-12-29 — Round 21: current-head release-gate audit
- Current-head rerun #52433720865 completed successfully: **28/28 passed**. https://github.com/fung2222/sono/actions/runs/52433720865. This confirms the offline-test lightbox close fix and latest documentation state; offline PWA test passed.
- Confirmed GitHub `main` remains exactly at baseline `570374a5e5f4bc33d8723aeb92c9b83ca857353d`; work remains isolated on `feat/sono-world-2.1` (head at audit: `814ed2665b6ac6615a3712c46fd6a6025174e10b`). No merge, Pages deployment, or production change was performed.
- Added `docs/PHYSICAL-DEVICE-ACCEPTANCE.md` with Android Chrome lockscreen/3-minute playback, pause/resume, scene switch, sleep timer, offline checks and iOS Safari codec checks. Safari Ogg Opus requires iOS/Safari 18.4+; older versions must be reported before selecting another codec.
- Remaining release gates are real-device Android lockscreen playback and iOS Safari decode (if iOS is a target), plus verification on the deployed HTTPS Pages origin. Keep main/live unchanged until those are recorded.


### 2026-12-29 — Round 22: physical-test preview prerequisite
- Clarified `docs/PHYSICAL-DEVICE-ACCEPTANCE.md`: current production Pages URL still serves `main` and must not be used to claim 2.1 physical acceptance. A separate HTTPS preview origin for `feat/sono-world-2.1` is required first.
- No Pages source setting, production URL, main branch, or deployment was changed. Do not change the Pages source branch or overwrite production merely to obtain a test URL. The isolated preview mechanism needs an explicit, controlled setup before Android/iOS testing.


### 2026-12-29 — Round 23: final current-head CI confirmation
- Latest branch-head run #52434222975 completed successfully: **28/28 passed** after the preview-prerequisite documentation update. https://github.com/fung2222/sono/actions/runs/52434222975
- No application code changed after the prior 28/28 run; this confirms the committed handover/checklist state is consistent with the passing suite.
- Branch remains `feat/sono-world-2.1`; `main` remains at baseline SHA `570374a5e5f4bc33d8723aeb92c9b83ca857353d`. No merge or deployment.

### 2026-12-29 — Round 24: audio request race hardening
- Revalidated branch HEAD before work: `5feddc8b2d6da8485c23d3380e42a406be42ca71`; `main` remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`.
- Code audit found a race in `js/audio.js`: rapid scene changes or pressing Stop while a previous `play()` request was awaiting its manifest/fade/play promise could allow a stale asynchronous continuation to start or overwrite playback after a newer user action.
- Added a monotonically increasing play-request token. New play requests supersede earlier ones; pause/stop invalidate pending starts; stale promise completions and stale errors no longer mutate the current player state.
- Added Playwright regression test `rapid scene changes and stop cannot resurrect stale audio requests` to verify rapid Ocean → Forest → Rain requests settle on Rain, and Stop cannot be undone by a pending Cosmic request.
- Changed files: `js/audio.js`, `tests/sono-world.spec.js`. Code commits: `1bed6bc2638fe6017569c75b68aedca8f12a1e04` and `d170f925f8cfbd49898b8bd78d9a25e887aaa703`.
- Automated test result: pending GitHub Actions run for the test commit; do not claim this regression test passed until the run is green.
- No wallpaper/world records, visual design, audio source files, licence metadata, production `main`, or live deployment changed. Physical-device testing remains reserved for one final consolidated acceptance.
- Rollback: revert the two commits above in reverse order, or restore `js/audio.js` and `tests/sono-world.spec.js` from parent commit `5feddc8`.
- Next AI entry point: check Actions for the current branch head, inspect any failure logs, fix and rerun. If green, continue a read-only quality audit of player lifecycle, route failure/recovery, and offline update behavior. Keep all Android/iOS physical checks until the final consolidated stage; do not merge or deploy yet.


### 2026-12-29 — Round 25: rapid navigation and playback-stop race hardening
- Continued from Round 24 on `feat/sono-world-2.1`; production `main` and GitHub Pages remain untouched.
- Router audit found that clicks arriving while an SPA navigation was in progress were not intercepted by the router. Updated `js/router.js` to capture the latest requested route and process it after the current navigation completes. Added a Playwright test that deliberately delays the first route response, clicks a second route, and verifies the final destination loads without a full document navigation.
- Audio audit found a second race: a manual Stop fade could be cancelled by a newer Play request, but the old Stop continuation still called `stopSourceNow()`, potentially stopping the newer scene. Updated `stopWithFade()` to capture/invalidate with the play-request token and only stop if that request is still current. Added a deterministic regression test proving a new Forest playback supersedes an in-progress Stop fade.
- Hardened the earlier stale-play test: CI run #52435614966 showed 28 passed / 1 timed out because the test awaited a browser `audio.play()` promise that can remain pending after the media element is stopped. Replaced that nondeterministic wait with a controlled deferred `play()` promise, then asserted the stale continuation resolves false and cannot restore playback. This was a test synchronization issue; the prior run did not demonstrate an app assertion failure.
- Code/test commits: `63f461615685e3cd7c1c6942b1992787dbd0c870` (router queue), `5dbb720d7f2164c251134aa792e9d2cabfa14dbf` (rapid navigation test), `e2b65eb40cd56e39e75bc3cc2aff0781ce0201ca` (URL assertion correction), `76271774702e7b90d1de6ed58734e5fbb856caca` (deterministic stale-play test), `e1d48379baaaeb4a3d1c053bdf5401c903d944c5` (Stop fade token guard), `00cdba67972c29ca0b8d072f380885ea980bddb4` (Stop/play race regression test).
- CI run #52435614966 failed only because the stale-play test timed out; run #52435887797 and #52435940861 were cancelled by newer pushes. Latest code-head run #52436101362 is pending/in progress; no pass claim until it completes. The suite now includes the existing 29 tests plus rapid navigation and Stop/play race checks (31 total expected; verify the actual report).
- No wallpaper/world records, image assets, audio files, license metadata, design system, or production deployment changed. Six worlds, 119 wallpapers, six CC0 Opus tracks, five main pages and offline PWA behavior remain in scope for regression verification.
- Rollback: revert the six code/test commits above in reverse order. Keep `main` at its original baseline `570374a5e5f4bc33d8723aeb92c9b83ca857353d`; do not merge or deploy.
- Next: verify the latest-head Actions run; inspect and fix any failing assertion. Then continue read-only review of sleep timer expiry vs manual scene changes, route failure recovery and Service Worker update behavior. Keep Android/iOS physical checks for one final consolidated acceptance.

### 2026-12-29 — Round 26: sleep-expiry, route recovery and cache isolation
- Continued on `feat/sono-world-2.1`; `main` and production Pages remain unchanged.
- Sleep timer audit found that its 30-second expiry fade lacked a play-request token. A user selecting a new scene during that fade could have the old timer continuation stop the new playback. Added a token guard to the expiry continuation and `clearExpiredSleep()` so a new Play or Pause action after the deadline cancels the expired timer state. Added Playwright coverage for selecting Forest during the expiry fade and verifying Forest remains playing with the expired deadline removed.
- SPA router failure audit found that the catch path forced a full-page navigation even when a newer route was queued. Updated it to preserve the queued destination; the `finally` block then processes the newest request. Added a regression test where the first route request is deliberately aborted while a second route is queued.
- Service Worker audit found an origin-wide cache deletion hazard: activation deleted every CacheStorage entry except the current SONO cache. Since CacheStorage is shared by all apps on the same origin, this could remove unrelated apps' caches. Cleanup now deletes only cache names beginning `sono-world-`; added a source regression assertion.
- Changed files this round: `js/audio.js`, `js/router.js`, `sw.js`, `tests/sono-world.spec.js`. Commits: `5eef469ba93aebe7123aa9b78a1e68e5feedeb6d` (sleep timer guard), `e47ad8afe06ac748963b2efa76708457d7eb4ec2` (sleep expiry test), `d291300bc16b8ffdee4b5dc2bd251fd5e4865a30` (router failure recovery), `db836c19c1fecaef04596e90a245bf3b03d544ef` (route failure test), `40229ef43979e20fcd5cb62d89a253a7cc4184e7` (cache isolation), `1fe13674d75b05ae8d7b54a554a8270cfc4bb945` (cache regression assertion).
- Prior run #52436221359 was cancelled when newer commits were pushed. Run #52436483016 was still in progress during this round, but it targets an earlier code head and may be cancelled by the latest pushes. No current-head green result is available yet; verify the new run for HEAD `1fe13674d75b05ae8d7b54a554a8270cfc4bb945` before claiming tests passed. Expected suite count must be read from the actual Playwright output, not inferred.
- No content records, wallpapers, audio assets, license metadata or visual design changed. No merge or deployment. Main baseline remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`.
- Rollback: revert the six code/test commits above in reverse order. Do not revert the documentation commits independently without preserving this record.
- Next AI: check the latest-head Actions run; fix any failures. Continue audit of media element error events and Service Worker update lifecycle; keep Android/iOS physical acceptance for the final consolidated gate. Do not merge or deploy.


### 2026-12-29 — Round 27: Service Worker cache isolation and deterministic sleep test
- Continued on `feat/sono-world-2.1`; production `main` and GitHub Pages remain untouched.
- Service Worker audit found that `caches.match(request)` searches all CacheStorage caches for the origin, not only SONO's own cache. A different app on the same origin could therefore supply a matching URL and cause SONO to load the wrong script or asset. Updated fetch handling to open `sono-world-v11` and perform all navigation fallback, cache-first lookup and cache writes against that cache only. Bumped the cache version from v10 to v11 to force a clean install of the corrected worker.
- Added a real Playwright browser regression test that creates an unrelated origin cache containing a colliding `/js/content.js` entry before installing the SONO worker. The test confirms SONO's own content module is used and the foreign cached script is not executed. The offline SPA/audio acceptance test also passes with v11.
- Updated the existing Service Worker version invariant from v10 to v11.
- One CI run exposed an existing sleep-timer test timing flake: Playwright `fastForward` does not reliably advance all nested timeout/interval callbacks in the 30-second fade. Changed the test to use `page.clock.runFor` so scheduled fade intervals are executed deterministically; no product sleep-timer behavior was changed in this test-only adjustment.
- Code/test commits: `b4d1a7290019d6eae321294c85a02a02bd9d88f6` (scope SW cache reads/writes to SONO cache and bump v11), `45ab59f047bc67201f487e8407ce6dbf15202e2c` (foreign cache collision regression), `52b650fdd1cbae84c1227abb03c0e004f7907cb0` (deterministic collision test setup), `9876e63738c3dca7af1c3d7f179625130500c414` (v11 invariant), `eeabc4eaa3483fc03b38d9e7b58a4769e568c23c` (deterministic sleep fade clock test).
- CI evidence: run `#52441101617`, head `eeabc4eaa3483fc03b38d9e7b58a4769e568c23c`, completed successfully with **34 passed, 0 failed**. Earlier run `#52440930321` had 33 passed / 1 failed because the sleep timer test's fake-clock advancement did not execute the nested fade intervals; the final run passes after the test-only timing correction. Run `#52440732174` also caught and corrected a stale v10 assertion. Do not treat those earlier failures as current-head failures.
- No wallpaper/world records, visual design, audio assets, licence metadata, production `main`, or live deployment changed. Android/iOS physical-device checks remain reserved for one final consolidated acceptance.
- Rollback: revert the five commits above in reverse order: `eeabc4e`, `9876e63`, `52b650f`, `45ab59f`, `b4d1a72`. This restores the previous v10 worker behavior and removes the added regression coverage; keep the earlier cache-cleanup prefix guard from Round 26.
- Current baseline: production `main` remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`. Current feature head before documentation updates: `eeabc4eaa3483fc03b38d9e7b58a4769e568c23c`.
- Next AI entry point: continue a targeted review of media error/pause event handling and the Service Worker update lifecycle (old open tabs, activation, reload, offline update). Preserve cache namespace isolation. Keep physical-device acceptance for the final stage; do not merge or deploy.


### 2026-12-29 — Round 28: non-disruptive Service Worker update lifecycle
- Continued on `feat/sono-world-2.1`; production `main` and GitHub Pages remain untouched.
- Reviewed the Service Worker update lifecycle after Round 27 cache isolation. The worker previously called `skipWaiting()` during install and `clients.claim()` during activation. On an update, this could let a new worker take control of an already-open page whose app shell and JavaScript were loaded from the previous release; later SPA route fetches could then mix old in-memory code with new cached/network resources. This is especially undesirable while ambient audio is playing.
- Changed the worker to use the browser's standard waiting lifecycle: it fully precaches, then waits for existing controlled tabs to close before activation; it no longer forcibly claims open clients. First-time installation still activates normally when there is no previous active worker. This deliberately favors session continuity over immediate update availability; users receive the new worker on a subsequent visit after old tabs have closed.
- Bumped cache namespace from `sono-world-v11` to `sono-world-v12`; retained SONO-only cache reads/writes and cleanup namespace protection.
- Added source-level regression assertions that `skipWaiting` and `clients.claim` remain absent, and updated offline/cache collision browser checks to expect v12.
- Code/test commits: `abba0a28c7593a1675e143006492a8a1a9e123f2` (worker lifecycle + v12), `b0cd5bff5ea102173110925bfd9cf7a7dbf223c3` (regression assertions and cache-version tests).
- CI: GitHub Actions run #52442551971 completed successfully on head `b0cd5bff5ea102173110925bfd9cf7a7dbf223c3`; syntax, Playwright install, Chromium install and browser smoke matrix all passed. https://github.com/fung2222/sono/actions/runs/52442551971
- No content records, wallpapers, audio assets, licences, visual design, production `main`, or live deployment changed. Physical Android/iOS acceptance remains reserved for the final consolidated gate.
- Rollback: revert `b0cd5b5` then `abba0a2` (or restore `tests/sono-world.spec.js` and `sw.js` from parent commit `1cb3e73`). This returns to v11's immediate activation/claim behavior; retain the Round 27 cache isolation unless intentionally rolling back that separate change.
- Current production baseline remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`; no merge or deployment.
- Next AI entry point: inspect the audio element's media-event handling and verify the standard waiting-worker lifecycle against an existing controlled client in a dedicated browser test if feasible. Do not introduce forced reloads or interrupt active playback. Keep physical-device checks for the final stage; do not merge or deploy.


### 2026-12-29 — Round 29: browser-verified waiting Service Worker lifecycle
- Continued on `feat/sono-world-2.1`; production `main` and GitHub Pages remain untouched.
- Added a real Chromium lifecycle test using isolated static worker fixtures under `tests/fixtures/`. The test installs v1 and confirms it controls an existing page; registers v2 for the same scope; verifies v2 remains in `registration.waiting` while the old page is open and that the page is still controlled by v1; closes the old client; opens a new page and verifies v2 becomes the active controller. This tests browser behavior, not merely source-string absence of `skipWaiting` / `clients.claim`.
- Test fixture files: `tests/fixtures/sw-update-v1.js`, `tests/fixtures/sw-update-v2.js`. The fixture scope is isolated from the app's root Service Worker and does not affect product runtime or production assets.
- Final test code commit: `e1aceb3ff14edc285695e6708406a1a7d5f4ab4d`; fixture commits: `388f83fd2abeeebd05d8c1716b588bd24846123a`, `d96e7bc343f753ddc3c768303188fcd2ea13da52`. Earlier test-harness iteration commits `0be8cdd`, `7359759`, and `c822235` are retained in history; the first attempts exposed a malformed generated fixture script and then that Service Worker update checks bypassed Playwright route interception. Replaced the dynamic route with static versioned fixture scripts; no production code change was needed.
- CI: run #52443391749 passed on head `e1aceb3ff14edc285695e6708406a1a7d5f4ab4d`; **35 passed, 0 failed**. https://github.com/fung2222/sono/actions/runs/52443391749
- This round is test-only: no audio playback code, production Service Worker, content records, wallpapers, audio assets, licences, or visual design changed.
- Rollback: revert `e1aceb3`, `d96e7bc`, and `388f83f` to remove the lifecycle test and fixtures. Round 28 production update behavior in `sw.js` remains unchanged; do not revert it unless separately intended.
- Production baseline remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`; no merge or deployment. Physical Android/iOS acceptance remains reserved for the final consolidated gate.
- Next AI entry point: continue targeted audit of audio/media events and PWA lifecycle edge cases, but only make product changes when a reproducible behavior or concrete failure is established. Review all current CI evidence, update both handover files per round, and keep main/live untouched.


### 2026-12-29 — Round 30: media error-event hardening and background lifecycle audit
- Continued on `feat/sono-world-2.1`; production `main` and GitHub Pages remain untouched.
- Media-event audit found that the audio element's `error` listener previously treated any dispatched `error` event as a current playback failure whenever a `src` attribute existed. That is too broad: an event without a current `MediaError` could incorrectly mark a healthy active scene as stopped.
- Hardened the handler to ignore error events unless the current media element exposes `audio.error`; genuine current-resource decode/network failures continue through the existing stopped/error reporting path. Added Playwright regression coverage that dispatches an error event without a current MediaError while Ocean is playing and verifies playback state, scene and error message remain unchanged.
- Code commits: `8308eee984434eba11959b7b4bd7c83963fdeed9` (guard current MediaError) and `39c518d9230eb21a4cbf29dbaefbef670fefc5b1` (regression test).
- CI run #52444692815 passed on exact head `39c518d9230eb21a4cbf29dbaefbef670fefc5b1`: **36 passed, 0 failed**. https://github.com/fung2222/sono/actions/runs/52444692815
- Background/lock-screen audit: the app does not install `visibilitychange`, `pagehide`, or `pageshow` handlers that force audio pause/resume. This is intentional: browsers/OS own background media policy, and automatic resume can be rejected by mobile autoplay restrictions. The media element's native pause event updates the app state, while Media Session play/pause/stop actions route through the existing player API. Sleep expiry is based on an absolute `Date.now()` deadline; background timer throttling may delay the fade callback until the browser schedules it again. Do not claim exact lock-screen sleep timing until verified on physical Android/iOS devices.
- No speculative auto-resume or visibility listener was added. Physical acceptance must still verify Android lock-screen continuity and pause/resume, iOS Safari Opus support, and sleep timer behavior while backgrounded/locked.
- No wallpaper/world records, visual design, audio assets, licence metadata, production Service Worker, `main`, or live deployment changed. No merge/deploy.
- Rollback: revert `39c518d` then `8308eee`; this removes the regression test and restores the previous broad error-event handler. Production baseline remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`.
- Next AI entry point: inspect the current feature head and continue targeted background sleep-timer verification; if a visibility reconciliation change is proposed, add a deterministic test that proves a delayed background timer is reconciled on return. Then continue the consolidated release audit. Keep physical Android/iOS checks for the final gate; do not merge or deploy.


### 2026-12-29 — Round 31: sleep timer deadline reconciliation after background throttling
- Continued on `feat/sono-world-2.1`; production `main` and GitHub Pages remain untouched.
- Audit confirmed the sleep timer already stores an absolute `Date.now()` deadline, but a browser-throttled timer callback might not run promptly while the page is backgrounded. Added reconciliation on `visibilitychange` when the page becomes visible, `pageshow`, and window `focus`; the code rechecks the absolute deadline and schedules expiry immediately if overdue.
- Added a one-shot `sleepExpiryStarted` guard so repeated resume/focus events cannot start multiple 30-second fade operations. The guard resets when the sleep timer is cleared. Repeated resume events must not cancel the already queued zero-delay expiry callback.
- Added a deterministic Playwright regression test that deliberately withholds the initial sleep timeout, advances the fake clock past the deadline, dispatches visibility/pageshow/focus recovery events, verifies exactly one 30-second fade interval starts, and confirms playback stops and the stored deadline is cleared.
- Code/test commits: `5bdaeb0e1e0fa4a001290b98d61df18c4ed94cbd` (resume reconciliation and one-shot guard), `936936dafe7cee940ebb595171b84e81a1219ded` (background-throttle regression test), `f45b97cc3f3b85d8d39c9734bcfaafa8f728e082` (preserve queued expiry callback across repeated resume events).
- Current-head CI run #52445218597 targets `f45b97cc3f3b85d8d39c9734bcfaafa8f728e082`; its result is pending at the time of this documentation update. Do not claim the new test passed until the run completes successfully. https://github.com/fung2222/sono/actions/runs/52445218597
- Important platform limitation: this is a recovery-on-return improvement. If the OS fully suspends the page, JavaScript cannot guarantee the 30-second fade executes at the exact wall-clock deadline while the device remains locked. On resume, the app detects the overdue deadline and starts the fade; Android/iOS physical behavior remains unverified and must be tested on the isolated HTTPS preview before release.
- No wallpaper/world records, visual design, audio assets, licence metadata, Service Worker cache version, production `main`, or live deployment changed. No merge/deploy.
- Rollback: revert `f45b97c`, then `936936d`, then `5bdaeb0`; this removes the regression test and restores the prior sleep timer resume behavior.
- Production baseline remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`. Next AI entry point: verify CI #52445218597, fix any failing deterministic test before further work, then update this entry with final test evidence. Continue final audio/PWA audit without merging or deploying. Physical Android lock-screen, iOS Safari Opus, and sleep-timer behavior remain release gates.


#### Round 31 CI follow-up — deterministic test timing correction
- CI attempt 1 and retry for run #52445218597 both exposed the same test-only timing issue: 36 tests passed, while the new background-throttle test asserted the fade interval before the zero-delay expiry callback had run (`Expected 1, received 0`). The application recovery callback was queued correctly; the test had not flushed that queued task before measuring it.
- Corrected the regression test to advance the Playwright clock by 1 ms after dispatching resume events, allowing the zero-delay expiry callback to execute before asserting the 30-second fade interval. Commit: `c89ed834f180bc89d7401b6d30874b270a3d9a7b`.
- The corrected test is awaiting fresh CI. Do not treat Round 31 as fully green until the new run reports success. Previous failed run: https://github.com/fung2222/sono/actions/runs/52445218597
- No production code changed in this follow-up; no merge/deploy. `main` remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`.

#### Round 31 CI follow-up — asynchronous assertion fix
- The rerun of workflow #52445961846 still reported 36 passed / 1 failed. Further inspection found the test captured the fade-interval counter synchronously inside the same page evaluation that dispatched resume events; the zero-delay expiry callback ran later, so the returned number was a stale snapshot even after the Playwright clock advanced.
- Corrected the test to store the counter on `window`, advance the Playwright clock by 1 ms to flush the queued expiry callback, and then read the counter in a fresh page evaluation. Test-only commit: `52a0573392868acf93d111d62f2d57a0ab8b394c`.
- Fresh CI is required. Do not mark Round 31 green until the run for this code head completes successfully. Failed diagnostic run: https://github.com/fung2222/sono/actions/runs/52445961846
- No production code changed in this correction; no merge/deploy. `main` remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`.

#### Round 31 final CI result and Round 32 lifecycle audit
- Corrected test commit `52a0573392868acf93d111d62f2d57a0ab8b394c` passed the complete browser workflow: **37 passed, 0 failed**, run #52448225310, attempt 2. Exact tested code head: `52a0573392868acf93d111b6d30874b270a3d9a7b`.
- CI evidence: https://github.com/fung2222/sono/actions/runs/52448225310
- Round 32 read-only audit reviewed `js/audio.js`, `tests/sono-world.spec.js`, `js/ambience.js`, and `js/my-space.js`: media-session play/pause/stop handlers route through the player API; play requests are guarded by monotonic tokens; route controls use scoped AbortController listeners; the pause event only changes state when an active player is unexpectedly paused; sleep deadline recovery is one-shot across visible visibilitychange/pageshow/focus events. No additional reproducible product defect was established, so no speculative application-code changes were made.
- Known limitation remains: when the operating system fully suspends page JavaScript, the app cannot guarantee the fade runs exactly at the deadline while locked. It reconciles and starts the fade on return. This remains a physical Android/iOS acceptance item.
- No merge/deploy. Production `main` remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`; production Pages remain untouched.
- Rollback of the Round 31 recovery change: revert `52a0573` (test-only correction), `f45b97c`, `936936d`, then `5bdaeb0`. The documentation commits do not affect runtime behavior.
- Next AI entry point: continue final release audit on `feat/sono-world-2.1`; verify repository consistency, asset/licence references, all five pages and PWA manifest/service-worker references. Keep Android/iOS physical checks consolidated at final acceptance. Do not merge or deploy until explicit approval.


### 2026-12-29 — Round 33: repository documentation and asset consistency
- Reviewed the five primary HTML pages, PWA manifest, Service Worker precache list, `js/content.js`, `data/worlds.json`, `data/wallpapers.json`, `data/audio.json`, and README against the current feature branch.
- Found README drift: it still described the six ambience tracks as Web Audio API synthesis with no downloaded audio files. The live feature implementation actually uses six local Ogg Opus assets through `HTMLAudioElement`, with per-track CC0 1.0 source/author/licence metadata and Service Worker precaching. Updated README architecture description, asset map, and background sleep-timer limitation.
- GitHub directory listing confirms exactly 6 files in `assets/audio/` and 119 files in `assets/wallpapers/`; all six audio filenames match `data/audio.json` and the Service Worker precache entries. `js/content.js` validates 6 worlds, 119 wallpapers, 6 audio tracks, required metadata, Opus codec, CC0 licence and matching world/audio IDs.
- README correction commit: `4158bf4bb43e37aeb7b0b9303bea11a81ea1aaac`.
- No runtime code, asset bytes, content records, PWA cache version, production main, or deployment changed. No merge/deploy.
- Rollback: revert `4158bf4` to restore the previous README wording only.
- Next AI entry point: inspect CI for the final feature head after documentation updates, then continue final audit of the five-page links and manifest/SW asset paths. Keep main at `570374a5e5f4bc33d8723aeb92c9b83ca857353d`; do not merge/deploy. Physical Android/iOS acceptance remains a final gate.


### 2026-12-29 — Round 34: five-page and PWA static reference audit
- Continued on `feat/sono-world-2.1`; production `main` and GitHub Pages remain untouched.
- Audited all five primary HTML pages: `index.html`, `worlds.html`, `ambience.html`, `wallpapers.html`, and `my-space.html`. Every local script, stylesheet, icon and other extracted HTML `src`/`href` reference resolves to a tracked repository file; no broken local page references were found.
- Checked `manifest.webmanifest`: `icon-192.png`, `icon-512.png`, and `apple-touch-icon.png` all exist at the expected repository paths. The manifest's two declared PWA icon files also exist.
- Checked `sw.js` precache entries against the complete recursive Git tree (168 tracked files). Every explicit file path exists. The single `./` entry is the expected root navigation alias for `index.html`, not a missing asset. All six local Opus audio assets, three JSON data files, page scripts, CSS and icons are represented by existing paths.
- CSS scan found no local `url(...)` asset references requiring additional files.
- No broken references or reproducible defect was found; no runtime code, assets, data, cache version, or visual design was changed. No speculative cleanup was made.
- Documentation-only update. The audit baseline was feature head `e570151cf7325bded17fceed578888d7840a4bf4`; production `main` remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`.
- CI run #52449086530, attempt 2, was still queued with no jobs allocated at the time of this audit. It targets `0c9496aee94433602e9b3767a937f1c139dbc9f2`; its runtime code and README match the current branch, while the later changes are documentation-only. Do not describe this run as passed until GitHub reports a completed successful result.
- Rollback: revert the Round 34 handover/plan documentation commits only; no product-code rollback is applicable.
- Next AI entry point: check the latest feature-branch CI status and diagnose why run #52449086530 remains queued. Then continue the release-readiness audit only where evidence supports it. Keep `main` and live Pages unchanged; do not merge/deploy. Android physical lock-screen behavior, iOS Safari Opus support, and real-device sleep-timer behavior remain final acceptance gates.


### 2026-12-29 — Round 35: Traditional Chinese written-language quality gate
- Added `docs/SONO-TRADITIONAL-CHINESE-STYLE-GUIDE.md` as the authoritative editorial standard for all user-visible Traditional Chinese copy.
- Direction: natural modern written Traditional Chinese, appropriate Hong Kong Traditional Chinese vocabulary, no Cantonese colloquial grammar or conversational particles; tone should remain calm, gentle, concise and lightly poetic without becoming ornate or bureaucratic.
- Defined preferred terminology and examples, including 選擇／按下／找不到／尚未／不會／此裝置, and warned against blind word-for-word replacement.
- Defined a repeatable review gate covering HTML, JavaScript, JSON, dynamic errors, empty states, controls, accessibility labels and metadata; review grammar, semantics, punctuation, terminology consistency, brand tone and regression behavior.
- Automation requirement: add a warning-oriented scan for known colloquial markers and terminology drift, with contextual review and documented allowlist for false positives. A keyword scan must not be represented as full grammar or semantic proofreading.
- Initial read-only scan found Cantonese colloquial strings in README and visible copy across `index.html`, `worlds.html`, `ambience.html`, `wallpapers.js`, and `my-space.html` / `my-space.js`. Data descriptions in `data/worlds.json` and `data/audio.json` did not trigger the initial marker scan. This is only a preliminary lexical scan, not a complete grammar verdict.
- No product copy, code, content data, assets, cache version or deployment was changed in this round. The next round should apply the style guide to all user-visible strings in a controlled pass, then add a maintainable automated warning check and regression tests.
- Guide commit: `c186a67b67d0f3bf89aabccbd486b31e0b417aa7`.
- CI for the preceding Round 34 documentation commit `2718f16` passed: run #52449403251, browser-smoke success. The preceding runtime/README code head `e570151cf7325bded17fceed578888d7840a4bf4` also passed run #52449093317: **37 passed, 0 failed**. New guide/docs commits require their own CI completion before being marked green.
- Production baseline remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`; no merge/deploy. Physical Android/iOS acceptance remains reserved for final release gate.
- Next AI entry point: read the style guide first, inventory every user-visible Chinese string, revise into consistent written Traditional Chinese without changing behavior, add a contextual warning-based lint/test with a reviewed allowlist, then run the full browser suite. Keep main/live untouched until explicit approval.


### 2026-12-29 — Round 36: Traditional Chinese copy revision and CI lint
- Continued on `feat/sono-world-2.1`; production `main` remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`. No merge or deployment.
- Revised visible copy across all five main pages, the 404 page, wallpaper empty/search states, My Space empty/recent states and ambience player status labels. Rewrote complete sentences in natural Traditional Chinese written language; removed colloquial Cantonese grammar and particles. Updated skip-link wording and several action labels.
- Reworked README product-facing Chinese and corrected stale ambience descriptions: six local Ogg Opus files played by `HTMLAudioElement`, not Web Audio synthesis. Documented local preferences, deployment caution and CC0 1.0 audio metadata accurately.
- Added `scripts/check-chinese-copy.mjs`, a targeted warning/error scan over the six pages, app JavaScript modules, three data JSON files and README. It checks known colloquial markers and common conversational forms. Exact contextual exceptions require a reason; none are currently approved. The script explicitly states that keyword scanning is not a complete grammar, semantic or brand-tone review.
- Added the copy scan and its syntax check to `.github/workflows/sono-world-browser.yml` before the Playwright browser suite. The workflow has been updated, but a successful CI run on the final branch head is still required; several intermediate pushes were cancelled by the repository's concurrency rule. Do not count cancelled runs as failures or passes.
- Copy commits include `441904b542507e7d0f471d31e4f76a8d9ff8fb56`, `1b9d023ce79e98858148fd2bf0239592994fa3dd`, and `d61f8a5b93b0aa703108621399e96bcf130b32ef`; CI workflow commit `446df6544a4b7b7aac3a11c5398b88c9e5d322ae`. The lint script was added as part of the same copy-quality implementation.
- No runtime behavior, content records, images, audio assets, licences, PWA cache version or production deployment changed. Text-only changes do not require a Service Worker cache bump.
- Rollback: revert the Round 36 copy commits and lint/workflow commits in reverse chronological order. Preserve Round 35 style guide and the earlier application work.
- Next: confirm the latest Actions run targets the final branch head and passes the copy lint plus full Playwright suite; inspect any lint hit as a contextual editorial issue, not by blind replacement. Continue a second semantic/grammar pass over all user-facing copy and dynamic error messages. Keep Android/iOS physical acceptance for the final consolidated gate. Do not merge or deploy.


#### Round 36 CI follow-up — README residual wording
- The first copy-lint run failed on README line 42 because the initial edit left a second colloquial phrase: 播放資料及來源記錄放喺. This was not a Playwright or application runtime failure; the new lint correctly caught remaining colloquial wording.
- Corrected it to 播放資料及來源記錄存放於 in commit 97c213a620bd5a9427041b5069e50c53f5fc51f1. The earlier README correction had already changed 音檔放喺 to 音檔存放於.
- CI run #52450733319 tested the preceding head 20a8402b82e96a14c03e2af9d08e82a769a21a5e and failed on that remaining phrase. It does not test the corrected commit. Require a fresh green run on the exact final head before claiming acceptance.
- No application logic or runtime behavior changed. Continue to keep main and live untouched.


### 2026-12-29 — Round 37: Traditional Chinese semantic and sentence-flow pass
- Reviewed the rewritten visible copy across all five main pages, 404 page, primary JavaScript modules, content JSON and the Traditional Chinese style guide. The lexical scan found no colloquial Cantonese grammar in product UI strings; matches in the style guide are intentional examples and are not in the lint scope.
- Refined five sentences that were grammatically acceptable but mechanically repetitive or less natural in product context: world introduction, ambience introduction, wallpaper instruction, wallpaper empty state, and My Space empty state. Wording now favors concise written Traditional Chinese and avoids repetitive 「即可」 constructions.
- Current copy examples: 「每個世界皆以全螢幕場景呈現。環境聲不會自動播放；按下「播放」後，便可開始聆聽。」; 「選擇桌布後，可放大預覽、收藏或下載。」
- This is a text-only pass. No runtime logic, navigation, audio behavior, content inventory, media, licences, cache version, production main, merge or deployment changed.
- Round 37 commits: `abacebd9cabfb774d48666409e2da42612ad0370`, `b9d6d139ee47b6b8bd940d1ea62773cefcdc6e2a`, `a9f9aff0b40a67b68e5c7faf53fa7d3b8102a663`, `cc6fb1298a156b873ce441136bac3d640c2f2e0a`, `f083a4580f3b93926631c1392a4b09a6f44a2f80`.
- CI must be rechecked against the final branch head after this round's documentation commits. Earlier success on `49c6305` validates Round 36 only; do not use it as evidence for Round 37.
- Rollback: revert the five Round 37 copy commits in reverse order; Round 36 lint and style guide remain intact.
- Next: verify CI on final HEAD, then review the remaining text contextually for tone, clarity and consistency; only after that consider any visual or feature changes. Keep Android/iOS device tests for final consolidated acceptance. No merge/deploy without explicit approval.


### 2026-12-29 — Round 38: handover current-state reconciliation
- Confirmed the current feature-branch HEAD is `73e4bad909d3cf41afb84b650c8587a6af66e139`; GitHub Actions run `52451568210` targets this exact SHA and completed successfully.
- Reconciled the top of this handover so a new maintainer sees the current SPA/native audio architecture, 6/119/6 content invariants, current Service Worker cache `sono-world-v12`, Chinese editorial gate, production baseline and pending physical-device checks before reading older history.
- Explicitly labelled the original redesign sections and initial Web Audio/PWA/test/live evidence as historical snapshots. The old Web Audio engine, 132-wallpaper count, old limitations and v5 cache references must not be interpreted as current behavior.
- No product source, UI, runtime logic, data, assets, cache version, main branch or live deployment changed. Documentation only.
- Round 38 changes: current-state summary and historical labels in this file; corresponding plan status note and README structure corrections.
- Rollback: revert the Round 38 documentation commits only. No application rollback is applicable.
- Next: continue editorial review of visible copy and accessibility text; audit dynamic runtime errors and test coverage for copy-lint scope. Then conduct final consolidated Android/iOS and deployed-PWA acceptance with owner. Keep main and live untouched until explicit approval.


### 2026-12-29 — Round 39: dynamic copy and accessibility review
- Reviewed every Chinese-bearing line in the five main HTML pages, 404, primary JavaScript modules, all three content JSON files, manifest metadata and the copy-lint script. No colloquial Cantonese markers were found in product-facing copy; intentional marker examples remain only inside the lint source and editorial guide.
- Refined MY SPACE terminology: changed 「現時顯示」 to 「目前顯示」; changed the recent-soundscape note to 「最近聆聽的聲景最多保留 10 項，並只儲存在此裝置。」; updated the replay action to 「再次播放」.
- Improved HOME daily-pick wording to 「每天推薦一張，內容按日期更新。」
- Replaced raw internal exception messages in the HOME, WORLDS, AMBIENCE, WALLPAPERS and MY SPACE error states with clear, actionable Traditional Chinese. Audio-loading failures now show user-safe messages instead of leaking low-level exception details. Internal validation errors remain available to the code path for diagnosis.
- Expanded `scripts/check-chinese-copy.mjs` to scan `manifest.webmanifest` and flag the inconsistent device phrase 「這部裝置」. The scan remains a targeted marker/terminology gate, not a full grammar checker.
- Manual source scan confirms no remaining `error.message` interpolation in user-visible page modules; `js/content.js` retains an internal error wrapper consumed by generic UI messages.
- No navigation logic, data records, media assets, audio engine behavior, cache version, main branch or deployment changed. The UI text and error presentation changed only.
- Round 39 commits include the dynamic-copy edits and lint-scope update; exact commit IDs are visible in branch history. Documentation commits for this round follow.
- CI on the final Round 39 head is pending. Round 37 run #52451568210 remains the last confirmed green baseline and must not be presented as validation of Round 39.
- Rollback: revert the Round 39 copy and lint commits in reverse order; preserve Round 38 handover reconciliation and earlier work.
- Next: verify the exact final branch-head CI including copy scan and full Playwright suite; continue reviewing the remaining metadata and accessibility wording. Then consolidate Android/iOS real-device and deployed PWA/offline acceptance. Do not merge/deploy without explicit owner approval.


### 2026-12-29 — Round 40: accessibility labels and safe audio status
- Confirmed Round 39 final HEAD `53d8aec7a0f18334a72bebb71fdddac7ffb5ff70` CI Run `52452062010` completed successfully.
- Found three remaining UI paths that surfaced low-level audio error text: immersive-world hint, ambience player status and MY SPACE audio detail. Replaced these with concise, actionable written Traditional Chinese while retaining the underlying error in the audio controller snapshot for diagnostics.
- Improved ambience player accessible names: play/pause now explicitly identify the ambience audio action; stop control is labelled 「停止環境聲」. Added Playwright coverage for ambience and immersive-world control labels and dynamic play/pause state.
- Added `js/router.js` to the Traditional Chinese copy marker scan so route-level strings cannot silently escape future review.
- No audio engine logic, playback timing, route behavior, data, assets, cache version, main branch or deployment changed. UI text, accessibility labels, lint scope and tests only.
- Round 40 source/test commits: `dbecfca`, `53b0deb`, `9c98493`, `528f678`, `976a17b`, `4b1564f`; documentation updates follow.
- Round 40 exact-head CI remains pending. Round 39 success must not be presented as validation of Round 40.
- Rollback: revert Round 40 commits in reverse order; keep Round 38/39 changes.
- Next: validate exact final HEAD CI and review any failures. Then continue checking dialog focus behavior, dynamic aria state and reduced-motion/keyboard operation before final consolidated Android/iOS and deployed PWA acceptance. Do not merge/deploy without explicit owner approval.


### 2026-12-29 — Round 41: immersive dialog keyboard accessibility
- Round 40 final source HEAD `76af37f5dc20224bc425f1cd73f447f23369dad3` CI Run `52452717346` completed successfully. Round 40 added safer audio error/status copy, explicit play/pause/stop accessible names, Playwright assertions and router copy-lint coverage.
- A focused keyboard audit found that the immersive-world overlay had `role="dialog"` and initial focus placement, but did not contain Tab / Shift+Tab navigation. Keyboard focus could leave the modal while it remained open.
- Added a focus trap around enabled buttons, inputs, selects, links and explicit tabindex targets inside the immersive stage. Tab from the last control wraps to the first; Shift+Tab from the first wraps to the last. Escape still closes the stage, and close restores focus to the world card that opened it.
- Added `aria-describedby="stageHint"` so assistive technology receives the current scene instruction / playback status with the dialog. Existing dynamic `aria-label` continues to identify the selected world.
- Added Playwright regression coverage for initial focus, reverse/forward wrap, Escape close, hidden dialog state and focus restoration.
- Commits: `7dfb493382973ad9c10244386af0674be2b4e73d` (focus trap), `0fe7308afa952349f48b1e29bf03e6f416a15ac3` (keyboard test), `7c86946c3ee659579b97e2fe9c2c538652b502af` (dialog description).
- Automated CI for the final Round 41 source/test/docs head is pending; require a green run on the exact latest SHA. The intermediate focus-trap-only run was cancelled by the subsequent test commit and is not a failure or pass.
- No audio engine, routing, data records, media, Service Worker cache, production main or live deployment changed. Main remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`; no merge/deploy.
- Rollback: revert `7c86946`, then `0fe7308`, then `7dfb493` in reverse chronological order. This removes only the Round 41 accessibility changes and test.
- Next: verify exact-head CI; if green, continue checking focus restoration on route changes, accessible live status announcements, and reduced-motion behavior. Keep Android/iOS and deployed-PWA/offline checks for the final consolidated acceptance. Do not merge/deploy without explicit owner approval.


### 2026-12-29 — Round 42: reduced motion and SPA focus management
- Round 41 final head `ce18d6ad56533f036211cfe2b14058b882853392` passed CI Run `52453145670`: syntax, Traditional Chinese copy lint, Chromium install and full Playwright browser-smoke all succeeded.
- Added a global `prefers-reduced-motion: reduce` rule: disables smooth scrolling and reduces CSS animation/transition durations to 0.01ms with no repeated animation. This covers the home hero fade, image hover transforms, controls and other CSS transitions without changing the normal-motion design.
- Updated SPA navigation to move keyboard focus to the destination page's `h1` after navigation, including browser back/forward. For non-world hash navigation, the destination anchor is focused after scrolling. Temporary `tabindex=-1` is added only when needed, and focus uses `preventScroll` where supported.
- Added Playwright tests for destination heading focus on internal navigation and browser history, and for reduced-motion computed styles on smooth scrolling, hero transition and world image transition.
- Commits: CSS `5511aa610068fa93784e4319c47e641f3c5645c7`; router `d05d2d2c11f2029e040917eaaea79d28ddc5a2fd`; tests `a0b563f455d6dd27182f6fe893a03814394a4e63`. Handover and plan updates follow.
- No audio engine, data records, media assets, licences, Service Worker, cache version, production main or deployment changed. Main remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`.
- CI must be checked against the exact final Round 42 HEAD after documentation commits. Intermediate cancelled runs are not evidence of pass/failure.
- Rollback: revert the test commit, then router commit, then CSS commit in reverse chronological order. Documentation updates should be reverted separately only if rolling back the round record.
- Next: validate exact-head CI. If green, continue reviewing focus behavior for hash links and modal-to-route interactions, live status announcement verbosity, and contrast/focus visibility. Consolidate Android/iOS lock-screen, background sleep timer, PWA install/offline checks for final acceptance. Do not merge/deploy without explicit owner approval.


## 2026-12-29 — Five-round accessibility continuation (Rounds 43–47)

### Round 43: Atomic live announcements
- Added aria-atomic=true to the daily recommendation, immersive sleep countdown, ambience playback status/countdown and wallpaper result count.

### Round 44: Skip-link focus target
- Added tabindex=-1 to the main landmark on all five primary pages, allowing the existing skip link to move keyboard focus to main content.

### Round 45: Wallpaper preview dialog semantics
- Changed the wallpaper preview dialog to use lbTitle as its accessible name and lbDesc as its description.

### Round 46: Immersive dialog semantics
- Changed the immersive dialog to use the active world heading stageTitle as its accessible name; removed the redundant dynamic aria-label.

### Round 47: Accessibility regression tests
- Added Playwright tests for skip-link focus and wallpaper preview dialog naming, description, Escape close and focus restoration.

- Commits: R43 `0ea129c`–`78c84d5`; R44 `4548e52`–`ee375c7`; R45 `6e9b030`; R46 `d216135` and `937a40e`; R47 `c1e7490`.
- All changes remain on `feat/sono-world-2.1`; no changes to main, deployment, audio engine, data records, media assets, licences or Service Worker cache.
- The Round 42 exact-head CI was still queued/pending during this continuation. A fresh exact-head CI result for the final commit is required; earlier queued/in-progress runs are not a pass.
- Rollback in reverse order: R47 test commit, R46 immersive dialog semantics, R45 wallpaper dialog semantics, R44 main landmark focusability, R43 atomic announcements.
- Next AI: inspect the exact branch HEAD and Actions; fix any test regressions before further changes. Production main remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`; do not merge/deploy without explicit owner approval.


#### CI correction — ambience playback test flow
- Exact-head CI for the previous branch head `7b530fd429ea321181f09d533d054f8b898d4c46` failed: 42 passed, 1 failed. The failure was in the accessibility test sequence, not a runtime regression: selecting an ambience card already starts playback, so clicking the play button immediately afterwards paused it and contradicted the expected label.
- Corrected the Playwright test to assert auto-play after scene selection, then click the player control and assert the paused state and updated accessible label.
- Test correction commit: `80f8e44175bdc0f7284a5a24093eab48d7edd138`.
- A fresh workflow on the corrected exact HEAD is required. Do not claim acceptance until all browser tests pass.
- No production code, audio assets, content data, licence metadata, Service Worker cache, main branch or deployment changed. No merge/deploy.
- Next: verify exact-head CI; then resume the five-round audit only after green CI. Keep Android/iOS, lock-screen, background timer and installed/offline PWA checks for consolidated final acceptance.

## 2026-12-29 — Accessibility continuation (Rounds 48–51)

- R48: Added ambience scene-selection/playback/stop regression coverage. CI showed the test incorrectly expected no initial selection; the first scene is selected by default while playback is stopped.
- R49: Improved the initial player button accessible name to「播放環境聲」.
- R50: Audited all five primary HTML pages for zh-HK document language, viewport metadata, skip link, main landmark and one H1. No structural defect or code change was needed.
- R51: Corrected the ambience initial-state assertion and expanded skip-link keyboard testing to all five primary pages.
- Commits: R48 test 59f06fce1f167f33faf12597c44077ef828a4cf8; R49 6e6c274f87a448916d1a6e7ebdb6b23275594e44; R51 83cb39f960ca7196ec03fdb765fc14e5e45425d7.
- Exact-head CI Run 52460714188 passed for 83cb39f960ca7196ec03fdb765fc14e5e45425d7: 44 browser tests passed; JavaScript syntax checks passed; Traditional Chinese copy marker scan passed for 20 files.
- The failed run 52460356618 was caused by the incorrect initial-selection expectation in the new test, not an app regression. The corrected exact-head run is green.
- No production main changes, merge, deployment, audio engine/data/assets/licence or Service Worker/cache changes. Main remains 570374a5e5f4bc33d8723aeb92c9b83ca857353d.
- Rollback in reverse order: 83cb39f (test corrections and expanded skip-link coverage), 6e6c274 (player accessible label), 59f06fc (ambience scene test). Round 50 was audit-only.
- Next AI entry point: check current branch HEAD and Actions before touching files. Continue only with a specific accessibility defect or useful regression gap; avoid duplicating existing coverage. Final acceptance still requires consolidated Android/iOS installed-PWA, offline navigation, background audio, lock-screen controls and sleep-timer checks. Do not merge or deploy without explicit owner approval.

## 2026-12-29 — Round 52: Wallpaper filter keyboard focus

- Found and fixed a keyboard usability issue: changing wallpaper category re-rendered the filter chips and removed focus from the activated button.
- `js/wallpapers.js` now restores focus to the selected category chip after rendering.
- Added a Playwright regression test covering Enter activation, selected `aria-pressed` state, retained focus and Tab navigation to the next category.
- Commits: code `c1bf2f717ef8e602fdbb714bd62e097a83a47fa5`; test `7f9297d96a9942420fc03084376630d46d7aa49b`.
- Exact-head CI Run 52461277351 passed: 45 browser tests passed; JavaScript syntax check and Traditional Chinese copy marker scan (20 files) passed.
- Rollback in reverse order: revert test commit `7f9297d`, then code commit `c1bf2f7`.
- No production main changes, merge or deployment. No changes to audio, data, media assets, licences or Service Worker/cache. Main baseline remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`.
- Next AI: continue from branch `feat/sono-world-2.1` at the latest HEAD. Look for concrete keyboard/accessibility regressions, not duplicate audits. Android/iOS installed-PWA, offline, background audio, lock-screen and sleep-timer checks remain final acceptance items. Do not merge/deploy without explicit owner approval.



## Round 53 — Immersive keyboard shortcuts respect focused controls (2026-12-29)

- Confirmed the exact previous HEAD `9770ad87f58743d0860a10e8ad1f12eec4217b6a` passed CI Run `52461543197` (browser-smoke success).
- Fixed a keyboard interaction conflict in the immersive-world dialog: Left/Right arrow shortcuts now change scenes only when focus is outside buttons, inputs, selects, textareas and editable content. This prevents scene navigation from hijacking native select controls such as the sleep timer.
- Space-key handling now also explicitly excludes textareas.
- Added Playwright regression coverage proving ArrowRight on the sleep selector and ArrowLeft on the play button preserve focus and do not change the active scene.
- Runtime commit: `d4d3688377d83b57d08f9239bf7fea152496496e`; regression test commit: `f5b8ab4bea56841f860caf645644fe25fb0c088f`.
- Exact-head CI is required for these commits and the documentation update; do not infer success from the previous green run.
- Rollback in reverse order: revert `f5b8ab4` (test), then `d4d3688` (keyboard guard). No content data, assets, audio files, licence metadata, Service Worker cache, production main or deployment changed.
- Next: verify final-head CI, then continue only with reproducible keyboard/focus/state defects. Physical Android/iOS, lock-screen, background timer and installed/offline PWA checks remain consolidated final acceptance gates. Do not merge/deploy without explicit owner approval.


### Round 53 CI scheduling note
- The workflow run triggered by the first documentation commit was cancelled when the implementation-plan documentation commit advanced the branch. The second commit did not produce a separate visible run in the branch run list.
- Added this note as the final branch commit to ensure a workflow run is associated with the exact final HEAD. Wait for that run to complete before treating Round 53 as accepted.


## Round 54 — Wallpaper preview keyboard boundaries (2026-12-29)

- Found a concrete keyboard issue in the wallpaper preview dialog: Left/Right shortcuts navigated between wallpapers even when focus was on the Favorite or Previous/Next buttons. This could interfere with native keyboard interaction on focused controls.
- Updated the preview key handler to leave arrow-key behavior untouched when focus is on a button, input, select, textarea or editable content. Arrow navigation remains available from the dialog's non-interactive surface.
- Added Playwright regression coverage for the Favorite and Next controls, unchanged preview title, favorite state update and Escape close.
- Runtime commit: `b812c852c484939d9d7390adbe43c5496c21c126`; test commit: `2afbcc3f22d71217c487cc3c3a18f301f2ec5c10`.
- Previous exact-head CI for Round 53 passed: Run `52463349100`, SHA `043f1cd07f7817130d5306d7d9fedaf302a58d7d`. Round 54 exact-head CI is pending and must pass before this round is accepted.
- No data, media, licences, audio engine, Service Worker cache, main branch or production deployment changed. No merge/deploy.
- Rollback: revert the test commit first, then the runtime commit.
- Next: verify the exact final-head CI; then continue targeted keyboard/focus and dynamic accessibility-state audits. Consolidate Android/iOS, lock-screen/background audio, sleep timer and installed/offline PWA checks for final acceptance. Do not merge or deploy without explicit approval.


## Round 55 — Favorite-filter consistency after preview changes (2026-12-29)

- Found a state consistency defect: when the user removed a wallpaper from Favorites inside the preview while viewing the Favorites filter, the dialog correctly updated its button state but the underlying grid retained the now-unfavorited item after closing.
- The preview now remains open after un-favoriting. On dialog close, the Favorites result list is recalculated, the empty state is shown when appropriate, and keyboard focus is restored to the Favorites filter chip.
- Added Playwright regression coverage for adding a favorite, entering the Favorites filter, removing it inside the preview, keeping the preview open, closing it, verifying the empty state and checking focus restoration.
- Runtime commit: `1b676a390673bc127daa3f1a450c1bccfb755a3b`; test commit: `6a0d013b55fe4c7889545a9897175c63efc8e649`.
- Previous Round 54 exact-head CI passed: Run `52463627447`, SHA `b4654a56f3e0452ddf9f142d4bd6b6b22e1cba10`. Round 55 requires a fresh green CI on its final documentation HEAD.
- No data, assets, audio, licences, Service Worker cache, main branch or production deployment changed. No merge/deploy.
- Rollback: revert test commit first, then runtime commit.
- Next: validate exact-head CI; continue focused state consistency and PWA/offline release checks. Final physical-device acceptance remains a separate gate. Do not merge/deploy without explicit approval.


## Round 56 — Cross-tab favorite synchronization (2026-12-29)

- Found a reproducible state-consistency gap: open tabs did not refresh favorite state when another tab changed `sono.favs`. The same issue affected the My Space count and preview list.
- Wallpaper pages now listen for the browser `storage` event and refresh favorite button states/results. If the preview dialog is open while the Favorites filter is active, the result list refreshes safely after the dialog closes.
- My Space now refreshes its favorite count and preview when another tab changes or clears the favorite storage key.
- Added Playwright coverage for two-way favorite-button synchronization between two wallpaper tabs, and for My Space count/preview updates after another tab adds and removes a favorite.
- Runtime commits: `56b4854ae419322a87ebdd2acd221a3f5afe4505` (wallpapers), `8aea0c2b485df230780408fc54251705998361fe` (My Space). Test commit: `fa886735f0313b43ef149a76c1db119fdc8577ad`.
- Exact final-head CI is pending. Require the workflow run to target the final documentation HEAD and pass the full browser suite, syntax checks and Traditional Chinese copy scan.
- No data, assets, audio engine, licences, Service Worker cache, production main or deployment changed. Main remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`. No merge/deploy.
- Rollback in reverse order: revert the test commit, then the My Space storage listener, then the wallpaper storage listener.
- Next: validate exact-head CI; continue the PWA/offline and release-readiness audit. Consolidate real Android/iOS installed-PWA, offline, background audio, lock-screen and sleep-timer checks for final acceptance. Do not merge or deploy without explicit owner approval.


### Round 56 CI scheduling note
- The workflow triggered by the first documentation update may target the preceding docs commit rather than the final implementation-plan commit. A fresh exact-HEAD run is required; do not treat cancelled intermediate runs or a run for an earlier SHA as acceptance evidence.


## Round 57 — PWA cache version migration (2026-12-29)

- PWA release audit found that precached runtime scripts had changed in recent rounds while the Service Worker cache name remained `sono-world-v12`. Reusing the same cache namespace weakens version isolation during worker installation and activation.
- Bumped the application cache namespace to `sono-world-v13`. The existing activation cleanup removes older `sono-world-*` caches after the new worker activates.
- Updated offline PWA tests to expect v13 and seed a v12 legacy cache before first navigation; the test now verifies v12 is removed while v13 contains the app routes, runtime content and all six Opus tracks, then verifies offline navigation and playback.
- Runtime commit: `ab898b1ad7903adb9109fdc52e971771aa31978d`; regression test commit: `1e8722b6a73fb22bc466052de98c709ff494c1fc`.
- Exact final-head CI is pending. Require syntax, Traditional Chinese copy scan and complete browser smoke/offline matrix to pass on the final docs HEAD.
- No content data, media assets, audio engine, licences, main branch or production deployment changed. Main baseline remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`. No merge/deploy.
- Rollback in reverse order: revert the test commit, then the Service Worker cache-version commit. If this branch is eventually released, keep v13; do not roll the deployed cache namespace backward without a deliberate migration plan.
- Next: inspect update/offline edge cases and release metadata; consolidate Android/iOS installed-PWA, offline, background audio, lock-screen and sleep-timer checks for final acceptance. Do not merge or deploy without explicit owner approval.


### Round 57 CI scheduling note
- The first documentation-triggered run targets the HANDOVER commit preceding the implementation-plan update. A fresh run on the final branch HEAD is required; cancelled intermediate runs do not count as test failures or acceptance.

- Follow-up: the run created by the implementation-plan commit also targets the preceding SHA. This final handover-only commit is intended to trigger the required exact-HEAD CI; wait for that run before marking Round 57 accepted.

- Exact-HEAD trigger confirmation: the previous workflow was associated with the prior handover SHA, not the current branch tip. Keep the final validation gate tied to the actual latest SHA reported by the branch API.

- CI trigger sequencing note: this workflow integration has consistently reported the preceding commit SHA for rapid sequential documentation pushes. The next check must compare both branch tip and run SHA; if they differ, wait for the workflow triggered by the final push rather than accepting an older green run.


### Round 57 test-fixture correction
- The first exact-head run (`52465239376`, SHA `4eb236f315e48401c131bfddf427ee9dad98598b`) failed in the browser smoke matrix; JavaScript syntax and Traditional Chinese copy checks passed. The workflow step summary did not expose the failing assertion, so the root cause is not claimed as proven.
- Hardened the legacy-cache setup: the test now opens a same-origin fixture page and awaits creation of `sono-world-v12` before navigating to the app page that registers the production Service Worker. This removes the known async `addInitScript` race from the test setup.
- Test-only correction commit: `42e805d55096d85401f4e91604191ec79cf6ff59`. No runtime code or production behavior changed.
- Require a fresh green CI on the exact final documentation HEAD before accepting Round 57. If it still fails, inspect the detailed Playwright failure output before making another change.

- Added the minimal same-origin fixture page required by the deterministic setup: `tests/fixtures/client.html` (commit `633b1b58708bffe619a6823615b980a4b3cccb50`). It intentionally does not register the production worker.


### Round 57 — accepted after deterministic fixture correction
- Final branch HEAD tested: `86b6cdd0c4be3225245bacbbba042260ebce389f`.
- Exact GitHub Actions run: [#52465825223](https://github.com/fung2222/sono/actions/runs/52465825223), conclusion `success`.
- Playwright browser matrix: **50 passed**. JS syntax and Traditional Chinese product-copy checks also passed.
- Offline PWA acceptance passed: v12 legacy cache was removed, v13 precache included all app routes/core data/six Opus tracks, offline wallpaper and SPA navigation worked, and ocean ambience played offline.
- Worker update lifecycle test passed: a waiting update did not replace the active worker until the old controlled client closed.
- Test fixture setup was made deterministic using `tests/fixtures/client.html`; see test correction commits `42e805d` and `633b1b5`.
- No production main changes and no merge/deploy.

### Round 58 — PWA lifecycle and manifest audit (read-only)
- Reviewed `sw.js`, `manifest.webmanifest`, `js/app.js`, `js/router.js`, all five primary HTML pages, and `404.html`.
- Service Worker uses a versioned v13 cache; install precaches the five primary routes, 404 fallback, CSS, core runtime scripts, JSON data, six local Opus tracks, manifest and app icons. Activate removes only obsolete caches with the `sono-world-` prefix.
- Navigation requests use network-first with cached route/404 fallback; same-origin static GET requests use cache-first and network fallback. Non-GET and cross-origin requests are not intercepted.
- Update lifecycle intentionally avoids `skipWaiting` and `clients.claim`; the dedicated Playwright test confirms the old controlled client remains on v1 until it closes. Preserve this non-disruptive behavior unless a future product requirement explicitly changes it.
- Manifest fields (`lang=zh-HK`, `start_url`, `scope`, `id`, standalone display, portrait orientation, theme/background colours, 192/512 icons) are internally consistent with root deployment under the repository path.
- All five main pages and 404 include viewport, manifest, theme-color, 192px icon, Apple touch icon, stylesheet, and zh-HK document language. No code changes were justified in this audit-only round.
- Follow-up: run final release checks for asset/icon dimensions and verify GitHub Pages subpath install/update behavior against the production deployment only after owner approval. Real-device checks remain consolidated at final acceptance.


### Round 59 — PWA release-readiness regression coverage (2026-12-29)
- Added automated checks for Web App Manifest semantics: zh-HK, standalone display, portrait orientation, relative id / start_url / scope, theme/background colours, and the expected 192px / 512px PNG icon declarations.
- Added checks across all five primary HTML pages for document language, viewport, manifest, theme-colour metadata, 192px favicon, Apple touch icon and stylesheet references.
- Added binary PNG signature and IHDR dimension checks: icon-192.png must be 192×192; icon-512.png must be 512×512. The Apple touch icon must also be a valid PNG with positive dimensions.
- Added GitHub Pages subpath URL-resolution assertions from /sono/my-space.html: relative manifest start/scope resolve to /sono/, Service Worker registration resolves to /sono/sw.js, and manifest icon paths remain under /sono/.
- Added offline navigation coverage for an unknown route: after the production-scope worker controls the page and network is disabled, the navigation must return HTTP 404, render the cached Traditional Chinese 404 page, and expose the home link.
- Test commit: 5ee903e714dd6b399940389176595eb1bed91495. No runtime, manifest, icon, media, data, licence, Service Worker cache, production main or deployment changes.
- CI must pass on the final documentation HEAD; test assertions are not accepted until the full browser suite and existing syntax / Traditional Chinese checks pass.
- Rollback: revert the Round 59 test commit; no runtime rollback is needed because this round adds regression coverage only.
- Next: inspect the exact-head CI result and fix only any proven failure. Then complete Round 60 release audit and document final Android/iOS installed-PWA, update, offline, background audio, lock-screen and sleep-timer acceptance. No merge/deploy without explicit owner approval.


### Round 60 — final release-readiness audit (2026-12-29)
- Round 59 exact-head CI accepted: run 52467746830, commit 2a798932220cb023a89730333b54a25301457c46; all workflow steps succeeded and Playwright reported 52 passed (36.9s). Includes the new Manifest/page metadata/icon/subpath checks and offline unknown-route 404 check.
- Final read-only review covered manifest.webmanifest, sw.js, 404.html, all five primary pages, and the Traditional Chinese style guide.
- Manifest and app metadata remain internally consistent for repository-root GitHub Pages deployment under /sono/: relative start_url/scope/id, relative icon paths, and document-relative Service Worker registration resolve within the repository deployment path.
- Service Worker remains v13. It precaches the five app routes, 404 fallback, CSS/runtime scripts, JSON data, six Opus tracks, manifest and icons. Navigation remains network-first with cached route/404 fallback; same-origin static GET remains cache-first with network fallback. No skipWaiting/clients.claim was introduced; the existing safe update lifecycle test remains green.
- 404 page has zh-HK document language, accessible skip link, main heading and home navigation; the new offline browser test confirms an unknown path returns HTTP 404 with the cached page.
- Icon files passed PNG signature and dimension assertions in CI: 192×192 and 512×512; Apple touch icon passed valid-PNG/positive-dimensions checks.
- Traditional Chinese marker scan passed on 20 files. This is only a marker scan, not a complete grammar or brand-tone certification; the style guide explicitly retains manual editorial review.
- No release-blocking issue found in this source/configuration audit. No runtime, asset, data, licence, manifest, Service Worker or production changes were made in Round 60.
- Branch safety: feature branch HEAD before this Round 60 documentation update was 2a798932220cb023a89730333b54a25301457c46; production main remains 570374a5e5f4bc33d8723aeb92c9b83ca857353d. No merge, deployment or production mutation.
- Final owner/device acceptance remains outstanding and must be completed after an approved merge/deploy: (1) Android Chrome install and launch from home screen; (2) app icon/name/standalone display and status/navigation bars; (3) fresh install, update from v12/v13 and preservation of local favorites/theme; (4) offline launch and navigation across all five pages, wallpaper preview and all six Opus tracks; (5) playback pause/resume, scene switching, volume, sleep timer expiry/cancel, and no stale stop when changing scenes during fade; (6) background playback, screen lock, notification/media controls and headset controls; (7) incoming call/audio focus interruption and recovery; (8) memory/storage pressure and browser restart recovery; (9) iOS Safari Add to Home Screen and audio behavior if iOS support is in scope. Record device model, OS/browser version, test date and pass/fail for each item. Automated Chromium tests do not substitute for these physical-device checks.
- Rollback: documentation-only commit(s) can be reverted independently; no application rollback is needed. Preserve current feature branch for review.
- Handover entry point: read this section and docs/SONO-WORLD-2.1-IMPLEMENTATION-PLAN.md Round 60, then inspect the feature branch HEAD and exact-head CI. Do not merge or deploy until explicit owner approval. Once approved, merge/deploy and complete the owner device checklist above before declaring final release acceptance.


### Round 61 — Draft PR integrity and asset provenance audit (2026-12-29)
- Reviewed Draft PR #2 (base `main`, head `feat/sono-world-2.1`), its 42 changed paths, available patches, core runtime modules, data manifests, audio source manifest, audio credits, and browser test coverage. PR currently reports 372 commits, 42 changed files, +4,877/-541, and mergeable=true; it remains Draft and unmerged.
- Commit-history limitation: GitHub's PR commits endpoint exposed 250 commits across the available paginated results, while PR metadata reports 372. The endpoint returned no fourth page. The complete 372-commit sequence therefore could not be independently enumerated in this audit. Do not treat the 250 returned entries as a complete history; resolve this discrepancy or document the platform/API cap before merge approval.
- Base/production safety rechecked: `main` remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`; feature head at audit start was `4e3ca8c45666ed8e8e14873b1d7f039956c005c9`. No merge, deploy or production mutation.
- File inventory matches the stated product scope: five HTML app routes plus 404, shared CSS/runtime, three JSON data files, six local Opus assets, PWA manifest/service worker, tests, workflows and documentation. JSON counts validated directly: 6 worlds, 119 wallpapers, 6 audio tracks.
- Audio provenance: all six source pages listed in `scripts/audio-sources.json` were checked against their Wikimedia Commons file descriptions; each page explicitly identifies CC0 1.0. Sources/authors verified: Srimech (Wave Organ), dbspin (Grunewald nature recording), Tvabutzku1234 (howling wind), NOAA (blue whale recording), kvgarlic (rain and distant thunder), and Membeth (wind chime). The audio credits document correctly preserves source and author records. This confirms the stated source-page licence metadata at audit time; it is not a legal opinion or independent chain-of-title guarantee.
- Data provenance caveat: all 119 wallpaper records and all 6 world records contain `license`, `source`, and `author` fields set to null. The content validator explicitly permits null for these fields. This is not evidence of a licensing breach, but it means the repository currently does not provide per-image provenance/licence metadata for those visual assets. Keep that limitation explicit; do not imply all wallpaper imagery is CC0 or independently rights-cleared based on these null placeholders.
- Content curation note: some ambient tracks are interpretive pairings rather than literal scene recordings (for example, the “COSMIC SILENCE” track is a blue-whale recording and “AURORA NIGHT” uses a howling-wind recording). This is a product/label review item, not a licence or playback defect; owner may retain the artistic pairing.
- Runtime spot review: persistent native HTMLAudioElement, local Opus paths, Media Session handlers, sleep timer deadline reconciliation, crossfade cancellation token, recent-playback storage, SPA route lifecycle and Service Worker v13 scope/cache behavior were inspected. No new reproducible release-blocking runtime defect was established from this read-only pass. Existing automated CI evidence remains the acceptance basis for tested browser paths; background/lock-screen behavior still requires physical devices.
- Audit outcome: no code changes made. Two review notes remain visible before final approval: (1) reconcile PR's 372 metadata commit count with the 250-entry API enumeration limit; (2) decide whether to add reliable source/licence provenance for the 125 visual records (119 wallpapers + 6 worlds) in a separate scoped task. These are not silently represented as completed.
- Rollback: documentation-only audit entry can be reverted independently; no application rollback required.
- Next entry point: inspect this Round 61 record, PR #2, `docs/PHYSICAL-DEVICE-ACCEPTANCE.md`, and the two outstanding review notes. Keep PR Draft; no merge/deploy until the owner explicitly approves. After approval, run the documented real-device checklist and record model/OS/browser/date/results.


### Round 62 — Owner clarification: wallpaper provenance (2026-12-29)
- Owner explicitly confirmed that all 119 wallpaper assets were generated by the owner using Grok (xAI). This supersedes the Round 61 wording that grouped all 125 visual records as having unknown provenance.
- Updated all 119 records in `data/wallpapers.json`: `source` = `由專案擁有人使用 Grok（xAI）生成`; `author` = `專案擁有人`. All 119 records were checked after update.
- Deliberately retained `license: null` for all 119 wallpapers. The owner's generation statement establishes provenance as supplied by the owner, but does not by itself establish the applicable Grok terms, downstream usage rights, or a specific open licence. Do not label these assets CC0 or otherwise claim a licence without a separate terms review and owner decision.
- Remaining visual provenance question is limited to the 6 world/scene images; the owner has not yet confirmed whether they were also generated with Grok or came from another source. Keep those records unchanged until clarified.
- Data validation contract permits nullable `license`, `source`, and `author` strings; the update preserves the expected 119 records, unique IDs, all display fields, and `premium: false`. No runtime code or image binaries were changed.
- Wallpaper metadata commit: `646a54699d3a78d776929e65873c97d8c4aca655`.
- Round 61 PR history enumeration discrepancy (372 PR metadata commits vs. 250 retrievable through the paginated commits endpoint) remains an audit limitation and is not resolved by this metadata correction.
- Keep PR #2 Draft; no merge/deploy. Run exact-head CI for this data + documentation update. Next: confirm provenance of the 6 world images; continue investigating PR commit ancestry/count; then owner device acceptance after explicit merge/deploy approval.


### Round 63 — Owner confirmation: all six world backgrounds are Grok-generated (2026-12-29)
- Owner explicitly confirmed that, in addition to all 119 wallpapers, all 6 world/scene background images were generated by the owner using Grok AI (xAI). This resolves the Round 61 / Round 62 open question about the six world backgrounds.
- Updated all 6 records in `data/worlds.json`: `source` = `由專案擁有人使用 Grok（xAI）生成`; `author` = `專案擁有人`; `license` remains `null`. Existing image paths, IDs, display copy, scene/audio IDs, accent values and premium flags are unchanged.
- Added regression assertions to `tests/sono-world.spec.js` for all six world records, matching the existing 119-wallpaper provenance assertions. The tests explicitly prevent an unsupported CC0 claim and preserve nullable licence metadata.
- Combined visual provenance is now owner-confirmed for 125 records: 119 wallpapers + 6 world backgrounds, all generated with Grok (xAI). This is a provenance record supplied by the owner, not a legal determination of Grok output rights or a claim that the images carry an open licence.
- Audio clarification: owner described the sound effects as synthetic. However, the current repository's `data/audio.json`, `scripts/audio-sources.json` and `docs/AUDIO-CREDITS.md` identify six CC0 source recordings from Wikimedia Commons, subsequently trimmed/crossfaded/normalized and encoded as local Opus assets. Do not rewrite or discard these source records based on ambiguous wording. Before changing the audio provenance model, clarify whether “synthetic” means electronically processed/ambient presentation, or whether the owner intends to replace these six sourced recordings with newly synthesized audio.
- Data validation: 6 worlds and 119 wallpapers remain the expected counts; IDs and all display data remain unchanged. Runtime playback logic, image binaries, audio binaries, PWA cache and production were not changed.
- Commits: world metadata `ea21a7b2aab02436e5be6777855056572a2a580e`; regression test `b7374ab17025dcc59dd976d4f1e587480e48d61f`.
- Keep PR #2 Draft; no merge/deploy. Run exact-head CI for this metadata/test/documentation update. Next: confirm audio meaning/provenance only if audio metadata needs changing; continue the PR ancestry/count audit; then await owner physical-device acceptance and explicit merge/deploy approval.


### Round 64 — PR commit ancestry discrepancy resolved (2026-12-29)
- Rechecked PR #2 after the Round 63 documentation commits. Current PR metadata reports 382 commits, 42 changed files, +6,268/-1,848, base `570374a5e5f4bc33d8723aeb92c9b83ca857353d`, head `47898fea8c382212d1be5babb5efd478c61d94c3`.
- GitHub compare API independently reports `ahead_by=382`, `behind_by=0`, and merge base exactly equal to the intended production baseline. The branch commit history was paged through the base and contains 382 commits ahead of it. The 10-commit difference from the Round 61 snapshot (372) is accounted for by the 10 commits added during Rounds 61–63; it is not a hidden unrelated-history discrepancy.
- The Pull Request “list commits” endpoint returns at most 250 commits by GitHub API design; the 250-entry result is therefore a documented endpoint cap, not a missing fourth page or repository corruption. The compare endpoint also returned the total count (382) while its commit array was capped at 250. GitHub documentation: https://docs.github.com/en/rest/pulls/pulls#list-commits-on-a-pull-request.
- Sampled the complete 382-commit branch range through the repository commits endpoint. Commit subjects are SONO implementation, content, tests, CI, accessibility, PWA, audio, Traditional Chinese copy, and handover/documentation work. No separate unrelated project work was identified. Commit-type distribution: docs 131, test 89, fix 40, copy 28, feat 25, refactor 19, ci 12, chore 7, data 4, style 2, assets 2, build 1, other 22. PR remains a large cumulative feature branch; review the 42-file aggregate diff and exact-head CI rather than treating commit count alone as risk.
- This resolves the Round 61 commit enumeration concern. No merge-base divergence was found. Keep PR #2 Draft until owner acceptance; no merge/deploy.
- Exact-head CI for the Round 63 world provenance update was still in progress at the time of this entry: run `52469091719`, SHA `47898fea8c382212d1be5babb5efd478c61d94c3`. Recheck completion before any release decision.
- Audio provenance remains as recorded in Round 63: repository manifests document six Wikimedia CC0 source recordings prepared as Opus assets. Owner's phrase that the sound effects are “synthetic” has not yet been reconciled with those source records; do not modify audio credits until the intended meaning is clarified.
- Next: verify Round 63 CI completion; review remaining aggregate PR diff and maintain the physical-device acceptance gate. No merge/deploy without explicit owner approval.


### Round 65 — Audio provenance wording and current handover synchronization (2026-12-29)
- Owner clarified that audio should continue to follow its recorded sources; no source credits, author records, CC0 metadata, source files or audio binaries were replaced or removed.
- Reviewed `README.md`, `docs/AUDIO-CREDITS.md`, `data/audio.json` and `scripts/audio-sources.json`. The six playable Opus assets are prepared outputs based on the six listed source recordings; the documented processing includes trimming, wraparound crossfade, loudness normalization and Opus encoding.
- Corrected README wording so it no longer calls the playable assets simply “field-recorded sounds” or implies they are untouched recordings. It now describes them as six loop-ready soundscapes prepared from CC0 source recordings and points to the credits document for provenance and processing.
- Clarified `docs/AUDIO-CREDITS.md`: the local Opus tracks are project-prepared outputs, not untouched source recordings; source, author and CC0 1.0 records remain attached to each track. This reconciles the owner's description of the sound effects as synthesized/processed with the existing source manifest without inventing new sources or changing the assets.
- Replaced the stale Round 47 status block at the top of this handover with the currently verified Round 65 snapshot: branch HEAD `a54762aa56221d8bac9e3508264515488bb5b720`, CI Run `52469219477` success, PR #2 Draft/Open/unmerged, 384 commits, 42 changed files, baseline `570374a5e5f4bc33d8723aeb92c9b83ca857353d`, SW cache v13, and all 125 Grok-generated visual assets.
- Reconfirmed that visual asset provenance is owner-supplied; `license: null` remains intentional. No Grok licence or CC0 status is inferred.
- Reviewed the Traditional Chinese style guide and `scripts/check-chinese-copy.mjs`: the script is a targeted colloquial-marker scan, not a grammar engine. Manual semantic, grammar and brand-tone review remains required; no claim of full automated grammar validation is made.
- No application code, data values, audio/image binaries, PWA cache version, `main`, or production deployment were changed in this round.
- Validation before docs synchronization: exact-head CI Run `52469219477` passed all browser-smoke steps, including JS syntax, Traditional Chinese marker scan and Playwright browser matrix.
- Keep PR #2 Draft; do not merge or deploy without explicit owner approval. Physical-device acceptance remains outstanding.
- Next: continue reviewing remaining aggregate PR changes for release blockers; keep source and licence traceability intact; update both handover and implementation plan for every subsequent round; require owner approval before merge/deploy and then complete the physical-device checklist.


### Round 66 — Procedural electronic ambience preview and gapless-loop investigation (2026-12-29)
- Owner asked whether SONO WORLD can use synthesized electronic/AI-style audio in addition to real recordings, and reported audible breaks during infinite looping.
- Confirmed that procedural audio synthesis is feasible. Clarified the distinction: synthetic content alone does not guarantee gapless playback; the audio loop engine must also avoid decoder/seek gaps.
- Reviewed `js/audio.js`, `data/audio.json`, `scripts/prepare-audio-assets.py`, `scripts/audio-sources.json`, `js/content.js`, `sw.js`, and the existing Playwright audio tests.
- Current playback uses one hidden `HTMLAudioElement` with native `loop=true` and Ogg Opus assets. The source-preparation script performs a wraparound crossfade, but native media-element looping can still expose a platform/decoder boundary interruption. Existing tests assert current media-element source and lifecycle behavior, so replacing the engine requires careful regression coverage.
- Created six 30-second stereo electronic ambience previews for Ocean Dream, Forest Sanctuary, Aurora Night, Cosmic Silence, Rainy Retreat and Dreamscape. They use deterministic procedural synthesis (oscillator layers, periodic spectral-noise beds and slow modulation), contain no third-party recordings, and were encoded as Ogg Opus. All are under 300 KB. These are review-only preview assets, not committed to the repository and not yet wired into the app.
- Decoded-loop boundary checks were performed on each preview; measured first/last sample deltas were below the adjacent edge-step maxima. This is a useful offline signal check, not a substitute for listening tests or Android/iOS playback validation.
- Recommended implementation sequence: (1) owner reviews the six sound directions; (2) retain existing CC0 recording tracks as an optional/original set; (3) add synthesized tracks as an alternate set with provenance clearly marked as procedural project-generated audio and licence left unasserted until owner decides; (4) prototype a Web Audio `AudioBufferSourceNode.loop` engine with the existing HTMLMediaElement/Media Session/background-playback requirements preserved; (5) add automated loop-boundary and lifecycle tests; (6) complete Android/iOS physical acceptance before switching defaults.
- No source recording, source URL, author, CC0 field, existing audio binary, application code, data manifest, SW cache, main branch or production deployment was changed in this round.
- Exact-head CI for Round 65 documentation changes passed: push Run `52473932237` (#389) and PR Run `52473934970` (#390), both on `80926470d23a1be09efc55bad5a3fe08b01d16a5`.
- PR #2 remains Draft/Open/unmerged. Do not merge or deploy without explicit owner approval.


### Round 67 — Web Audio buffer looping prototype and regression coverage (2026-12-29)
- Owner authorized continuing implementation through a feature-branch push, with physical-device testing deferred until the work is ready. Keep PR #2 Draft; do not merge or deploy.
- Rechecked Round 66 exact-head CI: Run 52475471772 (#392) completed successfully on SHA f4063e1e6971b6849865d6aba766d6f60e61325e. JavaScript syntax, Traditional Chinese copy scan, Playwright installation/Chromium and browser smoke all passed.
- Updated `js/audio.js` to prefer a Web Audio playback path when supported: fetch the selected local Opus file, decode it to an AudioBuffer, loop it using AudioBufferSourceNode.loop=true, route it through a MediaStreamAudioDestinationNode, and use the existing single hidden HTMLAudioElement as the stream sink. The media element remains the output surface for volume/fades and Media Session integration.
- Added a compatibility fallback to the original HTMLAudioElement file playback when Web Audio, MediaStream destination output, buffer decoding or stream playback is unavailable. This fallback preserves broad compatibility but retains the possibility of native media-element loop boundary gaps.
- Preserved existing public controls and state behavior: play/pause/resume, one active scene, scene-switch fade, stop/fade cancellation tokens, volume persistence, recent playback, sleep timer and deadline reconciliation, Media Session metadata/actions, and single audio element. Pausing suspends the AudioContext; resuming attempts to resume it before playing the stream.
- Exposed engine and loop diagnostics in the audio snapshot (`engine`, `gaplessLoop`) and the active track URL in `audio.dataset.trackSrc`, because stream-backed media elements do not expose the decoded file through `currentSrc`.
- Updated Playwright assertions to use the explicit track metadata and added a test for Web Audio loop mode versus HTML media fallback. Existing stale-request, stop/fade, sleep timer, SPA persistence, offline playback and Media Session tests remain in the suite.
- Commits: audio engine `f3d5d3e55addb35c9388428fbedef50222e453c0`; initial loop/fallback regression test `b41c557673f1d9610cd4a42c757006a266f932cb`; track-metadata assertion updates `9b089766d3e073a3ba49a33488908c4d5ee5dc6c`.
- Exact-head CI for SHA `9b089766d3e073a3ba49a33488908c4d5ee5dc6c` started as Run `52476222756` (#398); it was still in progress when this record was prepared. Recheck the final docs commit's exact-head run before declaring automated acceptance.
- No audio binary, audio manifest, source attribution, CC0 metadata, world/wallpaper data, visual assets, Service Worker cache version, `main`, or production deployment was changed in this round.
- Known acceptance limitation: Chromium automation cannot establish Android/iOS lock-screen playback, media notification behavior, headset controls, audio focus recovery, background suspension, or audible gaplessness on physical hardware. The Web Audio path is only used when runtime support and decode succeed; the HTMLMediaElement fallback is not guaranteed gapless. Owner must test both modes/engines as reported by `SonoAudio.snapshot().engine`.
- Next: wait for exact-head CI; review any failures without weakening existing assertions; consider procedural electronic alternatives only as a clearly labelled optional mode after owner sound review; then push the completed branch for the owner's consolidated physical-device checklist. No merge/deploy.


### Round 68 — Optional procedural electronic mode and cache migration (2026-12-29)
- Owner requested implementation through a feature-branch push, with real-device checks deferred until the branch is ready. No merge or production deployment was authorized.
- Added a second sound mode, 電子合成, to AMBIENCE and WORLDS. 來源錄音 remains the default and retains all six existing CC0 source-recording tracks and their original provenance. The selected mode is shared across both pages and persisted in localStorage.
- The in-app electronic mode is generated at runtime by deterministic procedural synthesis: scene-specific periodic oscillator layers, tonal pads, slow modulation and optional soft chime accents are rendered into a 20-second AudioBuffer and looped with AudioBufferSourceNode.loop. It uses no third-party recordings or samples and is not generated by an AI music model. Do not call it AI-generated music. No separate open licence is asserted.
- The six 30-second preview Opus files from Round 66 remain external review samples; they are not committed or used by the app. The integrated electronic mode is generated locally by browser code and is intentionally a separate implementation.
- Optimized the procedural buffer to 16 kHz and reduced partial counts to reduce main-thread synthesis cost. It is generated only when the user selects electronic mode; the cache retains only the most recently generated scene buffer.
- Added mode selectors to AMBIENCE and the WORLDS scene stage. Mode changes while playing restart the selected scene using the new mode; paused mode changes resume then restore paused state. The preference survives route navigation and reload.
- Updated Media Session metadata to identify the electronic mode. Audio snapshot exposes selected/current mode and engine diagnostics.
- Updated README and AUDIO-CREDITS to document the distinction between CC0-derived source recordings and the optional procedural mode. Existing audio source records, authors, CC0 metadata and binaries remain unchanged.
- Bumped Service Worker cache from v13 to v14 so installed clients can receive the updated audio engine, selectors and app scripts after an approved deployment. Updated offline cache tests to assert v14.
- Added Playwright coverage for procedural synthesis loop selection, switching back to source recordings, mode synchronization between AMBIENCE/WORLDS and persistence after reload. Existing playback lifecycle, fallback, SPA, sleep timer, offline and Media Session tests remain.
- Round 67 Web Audio loop CI passed on SHA 90d52359439f74042522065b771852bd1f8b33f1: push Run 52476479683 (#402) and PR Run 52476487331 (#403) both succeeded.
- Round 68 final integrated mode/cache and test exact-head CI passed on SHA a69dcaea4dfd204c7229ef84657ebd205793602c: push Run 52477459638 (#427) and PR Run 52477463009 (#428) both succeeded. This exact-head run included the final mode-persistence tests and the Round 68 documentation/checklist updates. Any later docs-only sync commit triggers a new CI run; verify the latest branch head before merge approval.
- Commits include: 192dce7dd7a96705045c8e53745211fad40adb27 (procedural mode); 25bebd1f58fe3ba19830dcd8210a26e5d5834c0a / 06567885b282bb58fa084dca0f6726f006535327 (selectors); d10f201afb99d616f751578fac4c9533ae64fce0 / 1c4c70ddd23da22a6332a4acfd6a13a9d3cbeb80 (UI wiring); 87ee862e1c07ce86c2111a3d952d19667b42c534 (SW v14); 4a5076b5647c1a29824e9fc30ccbb7c919d82250 and a2f42dafe7d23180ec8774dd1eb5508658838905 (provenance docs); 617e949fc5ee7ad57070fd741414db1612900968 (copy/cache tests); 9e304c13cac5b1c430fad16df92d1114ced20515, 1d443230ee1be13d3b9f2dc72b3327a61aafbd24, and c9d7b64826e412a815327289127d00f3e5b3513d (mode switching/persistence tests).
- Physical-device checklist updated to test both modes and record engine diagnostics. Production URL still serves main; no preview deployment has been performed. Before owner phone testing, arrange a separate isolated HTTPS preview without replacing production.
- No merge, deployment, production main mutation, or change to the six existing CC0 audio files occurred.


### Release deployment — SONO WORLD 2.1 (2026-12-29)
- Owner explicitly authorized merging and publishing the completed release candidate so that physical-device acceptance can happen on the live site, without a separate preview gate.
- PR #2 was changed from Draft to Ready for review and squash-merged into `main`.
- Merged release commit: `8030007aaae76eac6f47694d50b7b95bbdfba81a`.
- Merged source head: `a10330059192f4a9ef12c67f8cb8a966d6c71a31`.
- Exact-head pre-merge CI passed: Push Run #430 and PR Run #431.
- This repository's changed-file list contains no Pages deployment workflow; deployment is expected to follow the repository's GitHub Pages publishing configuration after the `main` update. Verify the public URL and Service Worker cache version before treating publication as complete.
- Owner will perform the practical phone/browser checks after the release is live. Keep the test process focused on real usability, sound quality, and playback behavior; do not add unnecessary manual approval gates.


### Post-release maintenance pass — 2026-12-29
- Corrected README audio documentation to distinguish the six CC0 source-recording tracks from the optional browser-generated procedural synth mode; documented that synth output is not an AI music model and does not inherit the recordings' CC0 licence statement.
- Corrected HOME copy that described all ambience as field-recorded; it now describes the immersive scene and corresponding soundscape without making an inaccurate recording-origin claim.
- Corrected MY SPACE local-data copy from “recent browsing history” to “recent playback history”, matching the actual feature.
- Audited repository data: 6 worlds / 119 wallpapers / 6 audio tracks; all IDs unique; all 131 referenced image/audio assets exist; six primary HTML pages have no missing local href/src references.
- Reviewed existing Playwright coverage: route/theme/viewport matrix, navigation/history, keyboard focus and skip link, dialogs, favorites/storage sync, audio mode switching and stale requests, sleep timer, manifest, Service Worker update and offline navigation. The suite contains 36 test declarations plus the responsive route/theme matrix.
- No new sound files, third-party trackers, external runtime CDN dependencies, account system or backend were added. Sound redesign remains deferred by owner preference.
- Main-branch browser CI was enabled and the current main push is being checked; Pages deployment is handled by the repository's GitHub Pages workflow.


### Verification result — 2026-12-29
- Main SHA tested: `f4c65f9db5dc63bcf0f98aae281855014bb9cab6`.
- Browser workflow Run #439: 55 passed; JavaScript syntax check passed; Traditional Chinese copy guard passed.
- The content-invariant test now checks every unique curated wallpaper image path using HTTP HEAD, in addition to checking all six Opus audio files and metadata.
- GitHub Pages build and deploy Run #872 for the same SHA succeeded.
- The only observed workflow warning was the upstream Node.js 20 deprecation notice for GitHub-hosted actions; it did not fail the workflow. Review action runtime upgrades in a future maintenance pass rather than mixing them into the current product release.


### 2026-12-29 — GitHub Actions runtime maintenance
- Verified the previous main browser workflow and Pages deployment had both completed successfully on SHA `af10b4fc522fb16c3b1366ae6a1b108d3a0a8854`: browser smoke Run #441 and Pages Run #874.
- Investigated the previously observed Node.js 20 deprecation warning. The workflow used `actions/checkout@v4` and `actions/setup-node@v4`, whose action runtimes were responsible for the warning; the project test runtime remains explicitly Node.js 20.
- Checked the official action release metadata and tagged `action.yml` files: `actions/checkout@v7.0.1` and `actions/setup-node@v7.2.0` both declare `runs.using: node24`.
- Updated only `.github/workflows/sono-world-browser.yml` to use those exact stable action versions. Kept the project test runtime at Node.js 20 to avoid changing application/test compatibility assumptions.
- Workflow-only commit: `4d3d313f5bf3ad5bf7d62a3b9b10e73ebe56e45d`.
- Exact-head browser CI Run #? and Pages deployment Run #? were queued at the time of this entry; check both against the final documentation-updated main SHA before declaring this maintenance round complete.
- No application source, data, visual/audio assets, audio metadata, Service Worker cache version, or product behavior changed.
- Next: verify browser CI and Pages deployment for the final main SHA; if successful, retain this Node 24 action-runtime setup and continue only with concrete defects or maintenance findings. Real-device sound acceptance remains the owner's task; sound redesign remains deferred.


### 2026-12-29 — Complete GitHub Actions runtime cleanup
- Verified the first Node 24 action-runtime upgrade on SHA `1fcf2161abb74fb8d8cca238de69f47e6ab10094`: browser CI Run #? (ID `52485015936`) succeeded, including all 55 Playwright tests; JavaScript syntax, Traditional Chinese copy checks, Playwright/Chromium installation and action post-steps all passed. Pages deployment Run #? (ID `52485014243`) also succeeded.
- A repository-wide workflow inventory found a second workflow, `.github/workflows/prepare-audio-assets.yml`, still using `actions/checkout@v4`. Although it is limited to audio-preparation pushes on the feature branch, it could still emit the legacy Node 20 action-runtime warning when used.
- Upgraded that workflow to `actions/checkout@v7.0.1` as well. Both active workflows now use the verified Node 24 action runtime: browser workflow uses checkout v7.0.1 and setup-node v7.2.0; audio-preparation workflow uses checkout v7.0.1.
- The project test/runtime selection remains Node.js 20 in the browser workflow; only the GitHub Action JavaScript runtime moved to Node.js 24.
- Audio-preparation workflow update commit: `25b1e63818ef363acd5b3ecf6f196a7fbe22ab91`.
- Exact-head browser CI Run ID `52485263422` and Pages deployment Run ID `52485260647` were triggered for this final workflow-only commit; check their completion before final acceptance. No application source, media, data, licensing, playback behavior or Service Worker cache changed.
- Next: verify the latest main CI and Pages deployment; keep sound redesign deferred pending owner preference and physical-device feedback.


### 2026-12-29 — Final CI confirmation and PWA maintenance audit
- Confirmed the final documentation-synchronized main SHA `88d42c2d194184eb4879e8d3a452c6797b29fda7`: browser CI Run #447 (ID `52485345312`) completed successfully; logs explicitly report **55 passed (42.0s)**. JavaScript syntax, Traditional Chinese copy marker scan (20 files), Playwright/Chromium setup and all action post-steps also passed.
- GitHub Pages deployment Run (ID `52485343830`) for the exact same SHA completed successfully.
- Repository-wide workflow inventory contains two active workflow files only. Both use Node 24-compatible actions: checkout v7.0.1; browser workflow also uses setup-node v7.2.0. The application's test runtime remains Node.js 20 by design.
- Read-only PWA audit: `manifest.webmanifest` has consistent `./` start URL, scope and ID, standalone display, portrait orientation, and existing 192/512 icons. `sw.js` currently uses cache `sono-world-v14` and precaches the primary pages, CSS/JS, JSON data, six Opus tracks, manifest and app icons.
- Content audit reconfirmed 6 audio records with unique IDs and complete CC0 1.0/license URL/Opus/loop metadata; 119 wallpaper records have unique IDs. Existing asset-reference and local-link checks from the prior pass remain the recorded basis for path integrity.
- No concrete product defect was found in this read-only pass. No app code, content, images, audio, licence metadata, playback logic or cache version was changed.
- Live-site HTML retrieval through the available web preview was unavailable; deployment success is confirmed by the exact-head GitHub Pages workflow, not by claiming an independent browser inspection.
- Next: avoid speculative changes. Continue with a targeted defect/maintenance review only when there is a concrete reason; physical-device playback and sound-quality acceptance remain with the owner. Sound redesign remains deferred.


### 2026-12-29 — Mobile/PWA lifecycle review
- Confirmed the previous documentation commit `856d1b9a44b9f34f01ca6ab523f66b33e78f2551` passed its exact-head browser CI (55/55) and Pages deployment.
- Reviewed the existing 55-test browser suite in detail. Its responsive matrix covers all five primary routes at 390×844 and 1280×900 in both light and dark themes, and checks horizontal overflow, uncaught page errors, console errors, failed requests and same-origin HTTP errors.
- Existing PWA acceptance tests cover manifest/start URL/scope and icon dimensions; Service Worker registration/control; cache isolation from unrelated same-origin caches; legacy Sono cache cleanup; offline route, image and Opus playback; offline 404; and the safe update lifecycle.
- Verified the update policy is intentionally conservative: a waiting worker does not replace the active worker while an existing controlled page remains open; the new worker activates after the old client closes. This avoids forcing a reload during an active session/audio playback. Do not add `skipWaiting()` or `clients.claim()` without a separately designed user-facing update flow and regression tests.
- No actionable defect found in this source/test review. No product code, manifest, Service Worker, cache version, content or media changed.
- Next: no speculative PWA changes. Await owner real-device acceptance; if a concrete install/update/offline issue is reported, reproduce it first and add a focused regression test before changing implementation.


### 2026-12-29 — Brand identity alignment (Icon A + hero title layout 1)
- Owner selected App Icon concept A (minimal ringed planet) and homepage title layout 1 (larger SONO; WORLD on a second line aligned to the same visual width).
- Added a shared vector brand mark at `assets/sono-icon.svg`; updated favicon and header mark across all six HTML routes, and switched the PWA manifest to the same SVG icon.
- Updated the homepage hero title to two semantic text lines (SONO / WORLD), with WORLD sized and spaced as a subtitle aligned to the SONO title block.
- Bumped Service Worker cache to `sono-world-v15` and precached the new SVG asset.
- Legacy PNG icon files and Apple touch icon remain for compatibility; iOS home-screen artwork still needs a matching raster export. The separately packaged Android Play/TWA launcher icon is not stored in this website repository and is not changed by this commit.
- Pending exact-head browser CI and Pages deployment, plus physical-device review. No audio, content, data or playback logic changed.


### 2026-12-29 — Hero title alignment correction
- Follow-up inspection found the prior hero-title CSS had literal escaped newline characters between child selectors, preventing the SONO/WORLD-specific rules from being parsed as intended.
- Corrected the stylesheet with real rule boundaries and changed WORLD to five individual decorative glyph spans distributed with flex spacing across the SONO title width. This makes the two visible lines align by their left and right edges rather than relying on fragile text justification.
- Kept the accessible heading name “SONO WORLD”; no other page content or audio behavior changed.
- Pending exact-head browser CI and Pages deployment, followed by visual review on narrow and wide screens.

- CI follow-up: the first icon assertion update contained one literal escaped newline in the test file, caught by the JavaScript syntax gate before browser tests ran. Replaced it with a real line break; rerun is pending on the latest commit.


## 2026-12-29 — SONO WORLD wordmark responsive verification follow-up

- Current production HEAD: `2a2f03efeac8fd57abd61f5332912ec00230a21a`; Pages deployment #886 succeeded for this SHA.
- HOME wordmark markup uses SONO as the main line and WORLD as five distributed glyphs. CSS sets WORLD to 0.55 of SONO's font size and stretches both line boxes to the same width.
- Responsive CSS review: title uses `clamp(54px,12vw,100px)`, centered intrinsic width with a 20px viewport-side safety margin; mobile hero reserves bottom-tab space and desktop uses the same centered wordmark geometry.
- Browser CI #453 on this HEAD: syntax and Traditional Chinese checks passed; Playwright reported 51 passed / 4 failed. The four failures are stale PWA assertions after the cache version was intentionally bumped from v14 to v15, plus the SVG response assertion forgot to await Playwright's async `text()` method. They are test maintenance defects, not evidence of a wordmark layout failure.
- Follow-up commit updates those assertions and adds explicit 390×844 mobile and 1280×900 desktop wordmark geometry checks (left/right edges within 1 CSS px; WORLD font size 0.55× SONO). Re-run exact-HEAD CI and Pages deployment before claiming automated acceptance.
- Remaining icon scope: the header brand mark and favicon use `assets/sono-icon.svg`; Apple touch icon remains the existing PNG and the manifest currently advertises SVG only. Do not claim all install surfaces use one identical raster asset yet.


### 2026-12-29 — Central HOME wordmark sizing and icon handoff
- Owner confirmed that the top navigation/header `SONO WORLD` text is already acceptable and must remain unchanged. The adjustment applies only to the large centered HOME hero wordmark.
- Current production CSS sets `.hero-title-sub` (WORLD) to `font-size: .4em`, relative to the SONO main line; the browser regression assertion in `tests/sono-world.spec.js` expects a ratio of 0.4. This is the intended smaller mobile and desktop treatment. Do not change the header wordmark as part of this task.
- Change is in commit `7a2fe4703ad84850449dfb23a1857fd7f4b3a3d0`. Exact-commit browser CI Run #455 completed successfully. Pages deployment has not been independently confirmed in this entry; do not claim live visual acceptance until deployment is confirmed and the owner checks the page.
- Icon work is explicitly handed to another AI by the owner. Existing vector design remains `assets/sono-icon.svg` (concept A: purple/blue space background, softly glowing pink-purple ringed planet). The legacy raster files `icon-192.png`, `icon-512.png`, and `apple-touch-icon.png` have not been replaced by this task. Do not regenerate or alter the icon here; the other AI should export the existing approved SVG design to the required PNG sizes and overwrite the existing paths, preserving filenames and references.
- Scope separation: finish/verify the centered HOME wordmark sizing independently; leave all icon raster conversion/replacement to the other AI.
