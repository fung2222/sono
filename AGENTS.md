# AGENTS.md — SONO WORLD AI 接手規則

任何 AI 接手本 repo 前，依序閱讀：

1. `docs/HANDOVER.md`（完整現況、資料關聯、音效、路由、PWA、限制）
2. `README.md`（快速目錄與命令）
3. 視乎任務再讀 `docs/DESIGN-SYSTEM.md`、`docs/AUDIO-CREDITS.md` 或 `docs/SONO-TRADITIONAL-CHINESE-STYLE-GUIDE.md`

## 不可破壞的架構約束

- 保持純靜態、無 build step、無框架、無外部 CDN；所有站內路徑相對，讓 `/sono/` 子路徑運作。
- 不要從舊遠端分支 `feat/sono-world-2` 或 `feat/sono-world-2.1` 覆寫 `main`。正式部署只來自 `main`。
- 核心世界（`data/worlds.json`）與靜景（`data/scenes.json`）是兩組資料：首頁只顯示核心 6 個，WORLDS 顯示 6＋3。靜景透過 `audioId` 播放現有聲音，不要把靜景 `id` 當成音檔 id。
- `js/content.js` 會嚴格檢查數量、必填 metadata、音訊關聯、靜景來源圖與音檔關聯。改數量或結構時同步更新 `EXPECTED`、測試、README、HANDOVER 與 Service Worker precache。
- 永不自動播放聲音。所有播放必須由使用者操作觸發；SPA 跨頁播放不可中斷，離開頁面要呼叫該 route module 的 dispose。
- 使用者介面文案使用書面繁體中文，避免粵語口語標記；修改後必須執行 `node scripts/check-chinese-copy.mjs`。
- 保留圖片授權真實狀態：來源可確認為擁有人用 Grok 生成，但 `license` 維持 `null`，不要捏造授權。音訊必須保持已驗證 CC0 來源。

## 交付前必做

- 修改任何 precache 內容或離線行為：提升 `sw.js` 的 `VERSION`。
- 更新相關測試與文件數字；不要留下不可移植的本機路徑（例如某部機的 `/opt/...`）。
- 執行：

```bash
node --check sw.js
node --check js/content.js
node --check js/router.js
node --check js/audio.js
node scripts/check-chinese-copy.mjs
npm install --no-save @playwright/test   # 尚未安裝時
npx playwright install chromium          # 尚未安裝瀏覽器時
npx playwright test                       # 目前 70 項
```

- 如未安裝依賴，不要把 `node_modules` 或 `package-lock.json` 提交進 repo；它們已被 `.gitignore` 排除。
- 提交、push、刪除使用者資料或改動公開部署前，遵循使用者在該次對話的明確授權。
- Push 後必須檢查 GitHub Pages 已部署新 commit，並核對 live 的 `sw.js` `VERSION` 與相關 HTML／JSON；不能只因 `git push` 成功就宣稱網站已更新。
