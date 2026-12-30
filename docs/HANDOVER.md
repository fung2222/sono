# SONO WORLD — Handover

> 狀態：已上線、穩定營運（2026-12-29 起）。最新版本見 `CHANGELOG.md`；SW 版本見 `sw.js` `VERSION`。

## 1. 概覽

- Repo：`fung2222/sono`（main）｜Live：https://fung2222.github.io/sono/
- 定位：沉浸式放鬆空間 — 6 個聲景世界、119 張 9:16 桌布、可離線 PWA
- 架構：純靜態（無 build step、無框架、無 CDN）；5 個主頁＋404；SPA router 令播放跨頁唔中斷
- 無後端、無帳戶；全部偏好存 localStorage

## 2. 目前狀態

- 內容：6 核心世界、3 桌布靜景（`data/scenes.json`）、119 桌布、6 條聲景（CC0）；`js/content.js` 開機驗證
- 播放：Web Audio 無縫 loop（AudioBuffer.loop 經 MediaStreamDestination → 單一 `<audio>`），HTMLAudio 回退；400ms 淡出／600ms 淡入；Media Session 鎖屏控制；睡眠計時（絕對時間、30s 淡出）；音量記憶；可選「電子合成」模式
- PWA：SW `sono-world-v33` — network-first + `cache:'no-cache'`、skipWaiting、clients.claim、舊 cache 清理、離線 404 fallback、controllerchange 自動 reload；manifest：SONO WORLD、standalone、start_url `./`、icons（svg＋192＋512＋maskable 512）
- 主題：首次預設 **dark**；可選 system／light／dark，記 localStorage
- 安裝提示：Android `beforeinstallprompt` → 自訂 bar（安裝／略過）；無事件時 4 秒後顯示手動指示；iOS 顯示「加入主畫面」指引；略過記 7 日
- 測試：`tests/sono-world.spec.js` 70 項 Playwright（CI：`SONO WORLD browser smoke tests`）；`scripts/check-chinese-copy.mjs` 文案掃描

## 3. 檔案

見 `README.md`「結構」。重點：
- `js/router.js`（SPA 導覽）、`js/content.js`（資料驗證）、`js/audio.js`（環境聲）
- `data/worlds.json`（6 核心世界）、`data/scenes.json`（3 靜景）、`data/wallpapers.json`（119）、`data/audio.json`（6）
- `assets/audio/*.opus`（6）、`assets/wallpapers/wNNN.jpg`（119）、`assets/sono-icon.svg`（品牌圖示唯一來源）

## 4. 常見改動

| 想改 | 做法 |
|---|---|
| 加／刪桌布 | 圖放入 `assets/wallpapers/`；`data/wallpapers.json` 加／刪一筆（id、title、category、image、description、orientation、tags）→ bump `sw.js` VERSION → push |
| 改世界封面 | `data/worlds.json` `image` + `js/home.js` `SLIDES` |
| 換聲景 | 換 `assets/audio/<id>.opus`（57s loop，Opus）＋更新 `data/audio.json`、`docs/AUDIO-CREDITS.md` → bump SW |
| 改文案 | 記得係書面語（跑 `node scripts/check-chinese-copy.mjs`） |
| 改樣式 | `css/sono.css`（token 見 `docs/DESIGN-SYSTEM.md`）；hero 字標對齊由 `js/home.js` `alignWordmark()` 用 canvas 墨水量度 |
| 出貨 | 改完跑 `npx playwright test` → `git push origin main`（Pages 30 秒–2 分鐘上線）→ 實測 live 刷新一次 |

## 5. 已知限制

- 換頁／重載之後播放會停（SPA 內跨頁唔停，但整頁 reload 會停）
- 環境聲係錄音 loop＋合成選項，唔係即時生成音樂
- 桌布下載係原圖（~300KB）；無縮圖
- 無搜尋世界聲（只有桌布搜尋）；無帳戶／跨裝置同步
- iOS 背景播放行為依 Safari 限制

## 6. 歷史（精簡）

- **2.0.0**（2026-12-29 上午）：由舊「桌布／遊戲／工具」門戶重做成 SONO WORLD：5 頁、6 世界、132 桌布、Web Audio 合成、主題、SW、無障礙
- **2.0.1**：站主篩選刪 13 張 → 119 張；換 AURORA／RAINY 世界封面；首頁 hero slide 更新
- **2.1.0**（同日，另一個 agent 交付）：SPA router（跨頁播放）、6 條 CC0 錄音、Media Session、睡眠計時、搜尋／每日推薦／最近播放、content.js、Playwright 測試＋CI
- **2.1.1–2.1.11**：圖示統一為星球 Icon A（全出血、無白邊）、app 名 SONO WORLD、字標對齊（canvas 墨水量度）、按鈕字置中、世界卡英上中下、首次預設黑夜、安裝提示（Android／iOS）、SW 改即時更新（skipWaiting／claim／network-first／no-cache）
- 詳細逐版紀錄見 `CHANGELOG.md`

## 7. 備份／回復

- 2.0.0 基準：tag `v2.0.0`（→ `31f39cd`）；備份 `/opt/data/backups/sono-world-2.0-20261229/`
- 2.0 前舊站：`/opt/data/backups/sono-pre-redesign-20261229.tar.gz`
- 回復：`git revert <commit>` 或 checkout 舊 tag
