# SONO WORLD — Design System

## 概念

Premium editorial relaxation space。兩個主題（Deep Navy / Warm Ivory），一個視覺語言：大量留白、細線、襯線大標、無 emoji、無卡片堆疊。

## Color tokens（`css/sono.css`）

深色 `html[data-theme="dark"]`

| Token | Value | 用途 |
|-------|-------|------|
| `--bg` | `#060b18` | 頁面底色（deep navy） |
| `--bg-2` | `#0a1226` | 卡片／面板底 |
| `--bg-3` | `#0f1a33` | 第三層底 |
| `--fg` | `#eef2fa` | 主文字 |
| `--mut` | `#9fadc6` | 次文字（對比 ≥ 7:1） |
| `--line` | `rgba(238,242,250,.14)` | 分隔線 |
| `--line-2` | `rgba(238,242,250,.28)` | 控制邊框（chip / 按鈕） |
| `--accent` | `#c9d9f0` | 選中態（淡霧藍） |
| `--on-accent` | `#0a1226` | 選中態文字 |
| `--panel` | `rgba(8,14,30,.88)` | header / tabbar（blur 18px） |
| `--panel-2` | `rgba(16,28,54,.6)` | 次級表面 |

淺色 `html[data-theme="light"]`

| Token | Value |
|-------|-------|
| `--bg` | `#f7f3ea`（warm ivory） |
| `--bg-2` | `#efe8db` |
| `--bg-3` | `#e6ddcd` |
| `--fg` | `#1d2735` |
| `--mut` | `#57626f` |
| `--line` | `rgba(29,39,53,.16)` |
| `--line-2` | `rgba(29,39,53,.28)` |
| `--accent` | `#2c4359` |
| `--on-accent` | `#f7f3ea` |
| `--panel` | `rgba(247,243,234,.95)` |

主題機制：`localStorage['sono.theme']` = `system` | `light` | `dark`（**首次未儲存時預設 dark**）；`<head>` inline script 在首屏前設定 `data-theme` 防 flash；`prefers-color-scheme` 變更時（system 模式）自動跟隨。

## Typography

- 介面字：`-apple-system, BlinkMacSystemFont, "PingFang HK", "Noto Sans HK", "Helvetica Neue", Arial, sans-serif`
- 展示字（serif）：`"Iowan Old Style", "Palatino Linotype", "Noto Serif TC", "Songti TC", Georgia, serif`
- Hero 字標：兩行（`SONO` 大字＋`WORLD` 子行 `.5em`、letter-spacing 0，用 flex justify-between；`js/home.js` `alignWordmark()` 用 canvas 墨水量度令兩行左右邊對齊、字距等化）；主字 `clamp(54px,12vw,100px)`、letter-spacing .2em、line-height .98、row-gap .1em
- 尺度：section title `clamp(26px,4.6vw,42px)`；page h1 `clamp(32px,6vw,58px)`；body 16px；eyebrow 10.5–11px（letter-spacing .3–.34em，全大寫）
- 中文標題 letter-spacing 0.04–0.08em；行高 1.15–1.55
- 冇 `font-weight:800/900`；標題用 `font-weight:400`（serif）

## Spacing / layout

- Max width `--max: 1180px`；section padding `clamp(46px,8vw,100px) clamp(18px,5vw,36px)`，桌面上限 36px、手機下限 18px
- Header 高 62px（fixed，backdrop blur）；手機底部 tabbar 64px + safe-area、文字 10px；桌面（≥880px）顯示頂部文字 nav、隱藏 tabbar
- `--control-h: 44px`：按鈕、選單、輸入框與觸控滑桿的最小高度；圖示鍵同時維持至少 44px 寬
- 卡片圓角 14px（`--r`）、桌布格 12px；格線 gap 8–12px
- Hero 手機高度 `100svh − header − tabbar`，防止 hero 底被 tabbar 蓋住

## Components

- `.btn`：pill、邊框、letter-spacing .18em、min-height 44px、左右 padding 補償 `±.09em`（視覺置中）；`.btn.primary` 用 `--fg` 填滿
- `.chip`：filter chips，`aria-pressed` 控制選中，邊框 `--line-2`，最小高度 44px
- `.world-card` / `.wcard`：圖片卡 + 底部漸層文字（`.wc-title` 英文上、`.wc-cn` 中文下，兩者 `display:block`）；世界列表描述保留兩行高度，避免卡片內容跳動；核心世界之後以 `.worlds-divider` 分隔三幅桌布靜景
- `.cbtn` / `.pbtn`：圓形 transport 控制；主播放鍵為填色圓形
- `.stage`：標籤及選單 12px；音量滑桿以 44px 元素承載 2px 視覺軌道及 16px 圓點；低高度橫向使用 compact 排版，標題與底部控制保持分離
- `.wp-search`：搜尋標籤禁止換行；輸入框佔用剩餘寬度並維持至少 44px 高
- `.wp`：桌布卡；心形收藏鍵 44×44px，overlay 於右下漸層
- `.install-bar`：Android／iOS 安裝提示（底部 fixed，`--panel` 背景）
- `[hidden]{display:none!important}` 確保 hidden 屬性不被 flex/grid 蓋過

## Motion

- 過場 `cubic-bezier(.22,.61,.36,1)`；hero 輪播每 7 秒，crossfade 2.2 秒
- `prefers-reduced-motion: reduce` → 所有 transition/animation 縮到 0.001ms，hero 不輪播

## 無障礙

- 所有頁面有 skip link「跳去主要內容」、`aria-current="page"`（nav）、`aria-label`（icon 按鈕）
- `aria-pressed`（收藏、播放）、`aria-live="polite"`（狀態、計時）
- 鍵盤：Esc 關閉 stage/dialog；← → 切換世界/桌布；Space 播放（stage 非按鍵聚焦時）
- Focus ring `:focus-visible` 2px accent
- 顏色對比：mut 在 bg 上 ≥ 4.5:1；hero 文字加 radial scrim + text-shadow

## 檔案對應

- `css/sono.css`（全部樣式，無外部字型/框架）
- 頁面：`index.html` `worlds.html` `ambience.html` `wallpapers.html` `my-space.html` `404.html`
- 資料：`data/worlds.json` `data/wallpapers.json` `data/audio.json`
- 品牌圖示：全部 PNG 由 `assets/sono-icon.svg` 輸出（全出血不透明方形；maskable 512 內容留 76% 安全區）
