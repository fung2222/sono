# SONO WORLD

沉浸式放鬆空間 —— 六個世界、可切換來源錄音或即時程序化合成的六個循環聲景，以及 119 張 9:16 直幅桌布。

- Live: https://fung2222.github.io/sono/
- 純靜態網站（無 build step）：HTML + CSS + JS + JSON，部署於 GitHub Pages 專案子路徑 `/sono/`。
- 無後端、無帳戶、無追蹤；所有偏好（主題、收藏、音量）只儲存在瀏覽器的 `localStorage`。

## 頁面

| 檔案 | 內容 |
|------|------|
| `index.html` | HOME — 全螢幕 hero 輪播、六個世界入口、精選桌布 |
| `worlds.html` | WORLDS — 六個沉浸世界，全螢幕場景 + 環境聲控制 |
| `ambience.html` | AMBIENCE — 環境聲播放器（先選擇世界，再控制播放） |
| `wallpapers.html` | WALLPAPERS — 119 張桌布：分類、收藏、放大、下載 |
| `my-space.html` | MY SPACE — 主題偏好、收藏摘要、預設音量、重設本機資料 |
| `404.html` | 找不到頁面；亦作為 Service Worker 離線 fallback |

## 目錄結構

```
index.html  worlds.html  ambience.html  wallpapers.html  my-space.html  404.html
css/sono.css                 設計系統樣式（深色 / 淺色 token）
js/app.js                    共用啟動、主題、Service Worker 註冊
js/router.js                 SPA 路由、頁面生命週期與歷史導覽
js/content.js                六個世界、119 張桌布及六條音軌的資料載入與驗證
js/audio.js                  持續播放控制器；來源錄音與程序化電子合成雙模式
js/home.js  worlds.js  ambience.js  wallpapers.js  my-space.js
data/worlds.json             六個世界定義（名稱、圖片、文案、聲音標籤）
data/wallpapers.json         119 筆桌布資料（id/title/category/image/description/orientation/tags）
data/audio.json              六條 Opus 音檔及 CC0 來源／作者／授權 metadata
assets/wallpapers/w001…w132.jpg（共 119 張；部分編號已移除）
assets/audio/*.opus          六條循環環境聲音檔（由 Service Worker 預載）
sw.js                        Service Worker（versioned cache）
manifest.webmanifest         PWA manifest
icon-192.png  icon-512.png  apple-touch-icon.png  favicon-16x16.png  favicon-32x32.png
docs/DESIGN-SYSTEM.md        設計系統
docs/HANDOVER.md             交接文件（現況摘要、歷史紀錄、測試證據、限制）
docs/SONO-WORLD-2.1-IMPLEMENTATION-PLAN.md  2.1 實施範圍與驗收紀錄
docs/SONO-TRADITIONAL-CHINESE-STYLE-GUIDE.md 繁體中文書面語及品牌文案規範
```

## 環境聲

目前提供兩種環境聲模式，可在 AMBIENCE 與 WORLDS 切換：

- **來源錄音**：六條本地 Ogg Opus 音檔，以 `scripts/audio-sources.json` 所列來源錄音製作，經裁切、循環交疊淡化、音量標準化及 Opus 編碼；並非未經處理的原始錄音。音檔存放於 `assets/audio/`，來源與授權資料存放於 `data/audio.json`。
- **電子合成**：由瀏覽器 Web Audio API 程式化產生場景聲音，不使用第三方錄音樣本；不是 AI 音樂模型生成，也不是六條 CC0 錄音。它是目前的實驗性聲音選項，聲音風格可在日後另行製作及替換。

兩種模式均使用同一播放控制介面及媒體工作階段整合。Web Audio 可用時優先使用 AudioBuffer 循環，再經媒體元素輸出；來源錄音在不支援時可回退原生媒體播放。不同瀏覽器的背景播放與循環接縫表現仍可能不同。

- 六條來源錄音均以 CC0 1.0 Universal 標示；每筆 metadata 記錄來源頁、作者、授權連結、編碼及長度。電子合成模式不使用這些錄音，也不共用其 CC0 授權聲明。
- `js/content.js` 會檢查六個世界、119 張桌布、六條音訊的數量、ID、必要 metadata、Opus codec、CC0 授權及世界／音軌配對。
- `sw.js` 的 precache 清單包括 `data/audio.json` 及六條 `.opus` 音檔，供離線播放。
- 切換場景會淡出上一個聲源，避免聲音疊加；使用者手勢觸發播放，不會自動播放。
- 音量 0–100 記憶；睡眠計時提供 5／15／30／60 分鐘，到期後以 30 秒慢慢淡出並停止。
- 背景計時器被瀏覽器節流後，頁面返回前景會按絕對截止時間重新檢查睡眠計時。若作業系統完全暫停頁面 JavaScript，無法保證鎖屏期間準時執行淡出；恢復頁面後會補做處理。


## 開發

目前版本採用單一文件的 SPA 導覽：五個既有 HTML 網址仍可直接進入，內部切換由 `js/router.js` 管理；音訊控制器只建立一次，跨頁保留播放狀態。本專案沒有建置步驟。經測試及審核後，將變更推送至 `main`，GitHub Pages 便會部署更新。改動檢查清單：

1. 改 CSS / JS / 圖片後 **bump `sw.js` 的 `VERSION`**（否則舊快取不會更新）。
2. 加桌布：圖放入 `assets/wallpapers/`，`data/wallpapers.json` 加一筆（`id/title/category/image/description/orientation`），再 bump SW。
3. 驗證：執行 `node scripts/check-chinese-copy.mjs`、JavaScript 語法檢查及 Playwright browser-smoke workflow；目前 GitHub Actions 已設定在 `main` 與 `feat/sono-world-2.1` Push 時執行，亦支援手動觸發。
4. 經檢查後將變更推送至 `main`；GitHub Pages 會按其發布設定建置正式網站。

## 素材

- 桌布：原為 Sono 舊站素材（Grok 生成，1080×1920），經逐張審核保留 119 張（132 張經第二次篩選刪 13）；見 `docs/HANDOVER.md` 清單與剔除原因。
- 環境聲：六段以 CC0 1.0 Universal 來源錄音素材製作的本地 Ogg Opus 聲景；來源、作者、授權及後製方式見 `docs/AUDIO-CREDITS.md`。
- 圖示：原 Sono 品牌 "S" 圖示。
