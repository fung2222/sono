# SONO WORLD

沉浸式放鬆空間 —— 六個世界、現場合成環境聲、119 張 9:16 直幅桌布。

- Live: https://fung2222.github.io/sono/
- 純靜態網站（無 build step）：HTML + CSS + JS + JSON，部署於 GitHub Pages 專案子路徑 `/sono/`。
- 無後端、無帳戶、無追蹤；所有偏好（主題、收藏、音量）只存喺瀏覽器 `localStorage`。

## 頁面

| 檔案 | 內容 |
|------|------|
| `index.html` | HOME — 全螢幕 hero 輪播、六個世界入口、精選桌布 |
| `worlds.html` | WORLDS — 六個沉浸世界，全螢幕場景 + 環境聲控制 |
| `ambience.html` | AMBIENCE — 環境聲播放器（先揀世界，再控制播放） |
| `wallpapers.html` | WALLPAPERS — 119 張桌布：分類、收藏、放大、下載 |
| `my-space.html` | MY SPACE — 主題偏好、收藏摘要、預設音量、重設本機資料 |
| `404.html` | 找不到頁面；亦作為 Service Worker 離線 fallback |

## 目錄結構

```
index.html  worlds.html  ambience.html  wallpapers.html  my-space.html  404.html
css/sono.css                 設計系統樣式（深色 / 淺色 token）
js/app.js                    主題、service worker 註冊
js/audio.js                  Web Audio 環境聲引擎（6 場景）
js/home.js  worlds.js  ambience.js  wallpapers.js  my-space.js
data/worlds.json             六個世界定義（名稱、圖片、文案、聲音標籤）
data/wallpapers.json         119 筆桌布資料（id/title/category/image/description/orientation/tags）
assets/wallpapers/w001…w132.jpg（部分號碼已由站主篩走）
sw.js                        Service Worker（versioned cache）
manifest.webmanifest         PWA manifest
icon-192.png  icon-512.png  apple-touch-icon.png  favicon-16x16.png  favicon-32x32.png
docs/DESIGN-SYSTEM.md        設計系統
docs/HANDOVER.md             交接文件（架構、資產清單、測試證據、限制）
```

## 環境聲

全部由 **Web Audio API 即時合成**，冇任何音檔下載：

| 世界 | 合成方式 |
|------|----------|
| OCEAN DREAM | 棕噪音 → lowpass 520Hz + 慢 LFO 潮汐起伏 + 高頻浪花層 |
| FOREST SANCTUARY | 粉紅噪音 → bandpass 樹風 + 週期性合成鳥鳴 |
| AURORA NIGHT | 低頻 pad（110/164.81/220/329.63Hz）+ 濾波器 LFO + 微弱高頻閃爍 |
| COSMIC SILENCE | 55/82.41/110Hz 正弦 drone + 極低頻噪音 + 隨機鐘聲 |
| RAINY RETREAT | 白噪音 highpass 雨聲 + 棕噪音低頻雨幕 |
| DREAMSCAPE | 三角波和弦 pad + 五聲音階隨機音符 |

規則：唔會自動播放（一定要用戶手勢）；切換場景先停舊聲源（唔會疊聲）；音量 0–100 記憶；睡眠計時 5/15/30/60 分鐘，到時自動停播。

## 開發

冇 build step，改完直接 push 上 `main` 就會由 GitHub Pages 部署。改動檢查清單：

1. 改 CSS / JS / 圖片後 **bump `sw.js` 的 `VERSION`**（否則舊 cache 唔會更新）。
2. 加桌布：圖放入 `assets/wallpapers/`，`data/wallpapers.json` 加一筆（`id/title/category/image/description/orientation`），再 bump SW。
3. 驗證：`curl -s -o /dev/null -w '%{http_code}' https://fung2222.github.io/sono/`。

## 素材

- 桌布：原為 Sono 舊站素材（Grok 生成，1080×1920），經逐張審核保留 119 張（132 張經第二次篩選刪 13）；見 `docs/HANDOVER.md` 清單與剔除原因。
- 環境聲：Web Audio 合成，無外部版權音檔。
- 圖示：原 Sono 品牌 "S" 圖示。
