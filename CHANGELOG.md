# CHANGELOG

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
