# SONO WORLD 2.1 — Implementation Plan & Maintenance Roadmap

> ## CURRENT STATUS — 2026-12-29 (supersedes historical execution notes below)
> - Release PR #2 is merged into `main`: `8030007aaae76eac6f47694d50b7b95bbdfba81a`; merged feature head `a10330059192f4a9ef12c67f8cb8a966d6c71a31`.
> - Pre-merge exact-head CI passed: Push Run #430 and PR Run #431.
> - Service Worker cache version in release source: `sono-world-v14`.
> - Owner reports the app works on their real device; audio tone is not yet the desired creative direction. Defer sound redesign to a later dedicated audio-content phase. Do not treat this as an app-release blocker and do not replace the six existing CC0 tracks until new tracks' exact rights and terms are checked.
> - Immediate priority is all AI-controllable app quality: code correctness, navigation, accessibility, responsive layout, PWA/offline/cache lifecycle, content integrity/provenance, error handling, privacy/security, performance, documentation and maintainability.
> - Preserve hard product invariants: 6 worlds / 119 wallpapers / 6 existing audio tracks / 5 main sections; static framework-free PWA; no account, backend, CDN, ads or subscription unless owner separately authorizes a scope change.
> - Visual assets are owner-confirmed Grok (xAI) generated. Keep visual `license: null`; do not invent CC0 or other licence status. Keep existing CC0 source-audio provenance unchanged.
> - Any later historical paragraph saying PR is unmerged, SW v13, no production deployment, preview required, or merge/deploy forbidden is superseded by this release status.

---

- Status: owner-authorized implementation plan, 2026-12-29
- Baseline: main `570374a5e5f4bc33d8723aeb92c9b83ca857353d` (SONO WORLD 2.0.1; Service Worker `sono-world-v5`)
- Scope: P0-1 to P0-3, P1-4 to P1-5, P2-6. Real-device testing is the final owner acceptance step.
- This is the authoritative scope contract. Scope changes require explicit owner approval.

> **Current execution status (Round 65, 2026-12-29):** implementation remains on `feat/sono-world-2.1`, PR #2 Draft/Open/unmerged. Latest verified feature HEAD is `a54762aa56221d8bac9e3508264515488bb5b720`; exact-head browser-smoke CI Run `52469219477` (Run #383) passed all steps. PR currently reports 384 commits and 42 changed files; base `main` remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`. Do not merge or deploy without explicit owner approval. Current SW cache is `sono-world-v13`. Data invariants: 6 worlds / 119 wallpapers / 6 audio tracks. Owner confirmed all 125 visual assets were generated with Grok (xAI); visual `license` fields remain null and must not be represented as CC0. The six audio soundscapes retain their six CC0 source-recording, author and source-page records; playable Opus files are processed outputs (trimmed, crossfaded, loudness-normalized and encoded), not untouched source recordings. Read `docs/SONO-TRADITIONAL-CHINESE-STYLE-GUIDE.md`; the current copy script is a colloquial-marker scan only, so manual grammar/meaning/brand review remains necessary. Android/iOS physical acceptance and deployed PWA/offline acceptance remain pending.

## 1. Goals
1. Preserve one audio session across the five existing sections.
2. Prepare six loop-ready ambient soundscapes from provenance-verified source recordings, retaining source, author and licence records.
3. Add lock-screen/media controls with capability detection.
4. Add wallpaper search, recent playback, and deterministic daily recommendation.
5. Standardize content metadata and validation.
6. Persist the sleep timer across internal navigation and fade out over 30 seconds.
7. Keep the site lightweight, calm, accessible, framework-free, and offline-capable.

## 2. Hard constraints
- Preserve exactly six worlds and exactly 119 curated wallpaper records. Do not add, remove, reorder, or recategorize wallpaper items.
- Preserve HOME / WORLDS / AMBIENCE / WALLPAPERS / MY SPACE, current visual identity, serif display typography, light/dark themes, responsive layout, and no-emoji UI.
- No framework, bundler, build step, third-party CDN, account, backend, social feature, AI image generation, mixer, focus presets, AdMob, or subscription.
- Preserve GitHub Pages project subpath `/sono/`; keep paths relative.
- Preserve direct access to all legacy HTML routes. Internal navigation must not reload the document.
- Never invent audio source, author, licence, licence URL, or creation date. No audio asset may ship without verified provenance.
- No autoplay. Playback starts only after explicit user gesture. Never overlap two audio sources.
- Each implementation batch must be reversible and documented.

## 3. Architecture

### 3.1 SPA shell and compatibility routes (P0-1)
The five existing HTML URLs remain valid entry points. Each loads the same shared bootstrap and resolves the view from pathname. Internal navigation uses History API `pushState` and `popstate`, without document reload. Back/Forward, direct URL, reload, title, active navigation, focus, and scroll restoration must work.

Modules:
- `js/router.js`: route table, in-scope link interception, pushState/popstate, route lifecycle.
- `js/app.js`: shared bootstrap, theme, SW registration, shared shell.
- `js/content.js`: sole permanent data loader/validator (introduced as foundation in Batch A).
- `js/audio.js`: one persistent audio controller/state machine.
- `js/player.js`: persistent player UI mounted once outside route content.
- `js/media-session.js`: Media Session integration.
- `js/sleep-timer.js`: absolute-end-time timer and fade/stop lifecycle.

Expose `window.SonoAudio.snapshot()` with states `stopped`, `playing`, `paused`. Preserve scene and volume through route changes. Do not recreate the controller during route rendering. Player must not cover page content or mobile tab bar.

### 3.2 Recorded audio (P0-2)
Six loops, one per existing world:
`ocean-dream`, `forest-sanctuary`, `aurora-night`, `cosmic-silence`, `rainy-retreat`, `dreamscape`.

Use Opus only if verified in actual target-browser playback. Otherwise choose a compatible format based on evidence; `canPlayType()` alone is insufficient. Target approximately 1 MB per loop where quality allows; inspect duration, encoding, file size, audibility, and loop seam.

Create `data/audio.json` with `id`, `worldId`, `title`, `title_zh`, `file`, `format`, `loop`, `license`, `source`, `author`, `addedAt`, `premium:false`.

Create `docs/AUDIO-CREDITS.md` with actual source, creator/author, exact licence, licence URL, acquisition/creation date, and verification note for every track. Use CC0 1.0 or self-recorded/self-created audio only. Do not put placeholders or unverified metadata into production.

On scene change, fade old source out over 400 ms, stop/detach it, then fade new source in over 600 ms. Enforce one active source. Handle rejected play promises visibly. Keep user-gesture requirement.

### 3.3 Media Session (P0-3)
Use native HTMLAudioElement for recorded loops. Feature-detect `navigator.mediaSession` and each action handler. Update metadata to the current world. Support play/pause/stop where available and clear/update stale metadata.

Do not claim universal background playback. Final physical Android Chrome acceptance: start, lock screen, verify continuity, pause/resume from lock screen, and verify at least three minutes. Document iOS Safari separately.

### 3.4 Wallpaper discovery (P1-4)
- Search existing title, category, description, and tags only.
- Recent playback stores wallpaper IDs/timestamps in localStorage, maximum 10, deduplicated and most-recent-first.
- Daily recommendation is deterministic from local date and unchanged 119-item data; stable within a day and changes on a later day where possible. No backend and no refresh reroll.
- Provide accessible empty/no-result states.

### 3.5 Content schema and loader (P1-5)
Add `license`, `source`, `author`, `addedAt` (ISO 8601), `premium` (false) to all records in `worlds.json`, `wallpapers.json`, and `audio.json`. Preserve existing fields and IDs. All premium flags false.

Do not invent provenance. Existing owner-created/generated wallpaper assets may be described as project-created only where supported by existing records; do not claim CC0 without evidence. If provenance cannot be responsibly populated, record it as unresolved and do not represent it as externally licensed.

`js/content.js` is the only permanent loader. Validate JSON shape, unique IDs, required fields, dates, premium boolean, and asset references. Missing/corrupt data must show an explicit recoverable error, never a blank page.

Invariants: exactly 6 worlds, exactly 119 wallpapers, unique IDs, referenced assets exist, audio provenance verified, all premium flags false.

### 3.6 Sleep timer (P2-6)
Persist `{enabled:true,endAt:<unix-ms>,fadeOutDuration:30000}`; use absolute wall-clock end time. Recalculate on route render from `endAt-Date.now()`. At expiry, fade master volume to zero over 30 seconds, stop the source, then restore the user's selected volume for the next manual play. Clear state exactly once; prevent duplicate timers/listeners.

If OS fully terminates the browser, timer execution cannot be guaranteed. On next launch detect expiry and stop playback; do not overclaim.

## 4. Implementation batches and dependencies
Do not create a temporary second content loader. The common loader is a dependency for audio metadata, so establish its stable API with the SPA foundation and complete strict schema validation in the content phase.

1. **Batch A — SPA shell, router, persistent player, loader foundation.** Retain legacy entry URLs; internal route transitions without reload; one persistent audio controller/player; common loader contract; preserve all current content. Verify direct URLs, Back/Forward, theme, and 6/119 invariants.
2. **Batch B — six verified recorded loops, credits, audio engine, Media Session.** Replace synthetic generation with native audio; crossfade 400/600 ms; add media metadata/controls; update SW precache/version.
3. **Batch C — schema hardening, search/recent/daily, sleep timer, regression.** Finish validation/error states; implement discovery and persistent 30-second fade; run full automated acceptance and screenshot review.

Each batch is a separate commit with test evidence and rollback note. If a batch cannot safely satisfy constraints, document the blocker and do not ship broken partial code.

## 5. Service Worker/offline
Bump from `sono-world-v5`. Precache all route HTML, CSS, shared JS, JSON datasets, six verified audio files, manifest, and required icons. Keep scope/offline fallback correct under `/sono/`. Verify every precache URL returns 200 before deployment; missing items must fail visibly.

## 6. Automated acceptance
Run against actual repository source and report exact tools/versions/results:
- JSON parse/schema checks; six worlds; 119 wallpapers; unique IDs; valid references; premium false.
- Static JS syntax checks for all changed scripts.
- All five route entry URLs direct-load.
- Browser tests at 390×844 and 1280×900, light and dark.
- Zero uncaught page errors, console errors, and failed same-origin requests.
- No horizontal overflow.
- Worlds → wallpapers → my-space internal navigation does not reload and preserves audio state/scene/volume.
- Back/Forward works.
- Play/pause/stop and scene changes enforce one source; crossfade timing verified.
- Search, recent max-10/dedupe, deterministic daily recommendation verified.
- Sleep timer survives route navigation and fades over 30 seconds.
- SW install/activate/cache cleanup/offline fallback verified.
- All six audio files fetched and actually decoded/played; loop seam inspected.
- Representative screenshots reviewed.

Never report tests passed unless actually executed. Mark unsupported browser/device checks as pending physical-device acceptance.

## 7. Final owner real-device acceptance
Only after code and automated tests are complete, provide one consolidated checklist:
1. Android Chrome lock-screen playback continuity, pause/resume, three-minute test.
2. Navigation across all sections while audio continues.
3. Sleep timer fade/stop after navigation.
4. Audio quality, volume, and loop seam for all six worlds.
5. iOS Safari if available, with platform limitations recorded.

Do not ask the owner to test intermediate builds repeatedly.

## 8. Git, handover, and recovery
- Work on `feat/sono-world-2.1`; do not overwrite main during implementation.
- One commit per batch with clear conventional commit message.
- Update `docs/HANDOVER.md` in every implementation commit: date, batch, commit SHA, changed files, decisions, tests and exact results, limitations, rollback, next AI entry point.
- Append a concise dated session log to this plan after every work round.
- Open PR to main only after automated acceptance passes. Do not merge or claim live deployment until GitHub confirms and live URLs are checked.
- Rollback baseline: `570374a5e5f4bc33d8723aeb92c9b83ca857353d`. Never force-push main.

## 9. Explicitly out of scope
No AdMob, subscription, account, social, backend, AI image generation, sound mixer, focus presets, new worlds, more wallpapers, category changes, frameworks, bundler, build step, CDN, or old games/tools.

## 10. Session log
### 2026-12-29 — Round 1: baseline and plan
- Verified repository `fung2222/sono`, default branch `main`, and write permission.
- Verified main HEAD `570374a5e5f4bc33d8723aeb92c9b83ca857353d`, SW `sono-world-v5`, five independent HTML documents, Web Audio synthetic audio engine, and 119 wallpaper records.
- Authored this scope/architecture/acceptance contract. No application source, assets, production data, or live deployment changed in Round 1.
- Next action: Batch A, then Batch B and C; one final consolidated real-device test after automated acceptance.


### 2026-12-29 — Round 2: route lifecycle audit
- Audited the five route HTML documents and their JavaScript initialization patterns.
- Verified 6 world records and exactly 119 wallpaper records on `feat/sono-world-2.1`.
- Identified the critical SPA refactor requirement: route modules must expose idempotent mount/unmount lifecycle and clean up listeners/timers/dialog state. Existing DOMContentLoaded-only IIFEs cannot safely be re-executed after PJAX swaps.
- Identified missing `js/player.js`; the current player controls live inside WORLDS/AMBIENCE route content. A persistent player shell must be designed and mounted outside replaceable route content.
- No application code changed and no tests run. This is intentional: a superficial router would silently break page initialization or reset the audio engine.
- Next: implement the shared shell and route lifecycle as a coherent Batch A, then run browser acceptance before Batch B.


### 2026-12-29 — Round 3: implementation gate
- Revalidated that route HTML files independently own global chrome and load different scripts; the audio engine is not loaded globally.
- Existing route scripts capture DOM nodes at evaluation and install document-level listeners. A generic DOM swap or synthetic DOMContentLoaded approach is unsafe without mount/unmount and cleanup.
- No GitHub Actions workflow exists yet; this environment cannot execute a browser test matrix. Do not claim the required responsive/theme/navigation acceptance without CI evidence.
- No source/data/assets changed and no tests run this round.
- Next: establish browser automation first, then implement the persistent shell, player host, route lifecycle, and legacy direct-entry fallback as one tested Batch A.


### 2026-12-29 — Round 4: browser smoke-test foundation
- Added Playwright Chromium workflow and smoke tests covering five direct routes × 390/1280 widths × light/dark themes, active navigation, page errors, and JSON count invariants (6 worlds / 119 wallpapers).
- Local server uses repository-root URLs; the GitHub Pages `/sono/` prefix is not used in local CI.
- CI run #5 was queued at log time; result pending. Do not treat this smoke suite as SPA/audio acceptance.
- No application runtime, assets, or content records changed.
- Next: resolve CI result and extend tests for same-document navigation and persistent audio state before shipping Batch A.


### 2026-12-29 — Round 5: responsive smoke-test correction
- CI run #5 exposed an invalid test assumption: desktop navigation and mobile tabbar are mutually hidden by responsive CSS at their respective viewport sizes. The single content-invariant test passed.
- Updated the test assertions: 390px expects mobile tabbar visible and desktop nav hidden; 1280px expects desktop nav visible and mobile tabbar hidden. No product code or styles changed.
- Test commit: 74ae83d2e16d25d9da5ee15d1159f333e627f241. Documentation commit: 726e969228c9084cb1682c1c462632ad116183d9. CI rerun status pending.
- Next: verify rerun; then Batch A lifecycle/router implementation. Keep main/live untouched.


### 2026-12-29 — Round 5 CI result
- Responsive smoke-test correction verified: GitHub Actions run #52426032994 completed successfully with 21/21 tests passing.
- Coverage is limited to direct route loads, responsive navigation visibility, theme application, uncaught page errors, and 6/119 data invariants. It is not evidence for SPA or audio requirements.
- No product runtime/data/assets changed. Main and live remain untouched.
- Next: Batch A lifecycle/router/player host, with explicit cleanup and automated continuity/back-forward tests.


### 2026-12-29 — Round 6: browser acceptance hardening
- Expanded the 20 direct-entry viewport/theme checks to wait for network idle and assert zero page errors, console errors, failed requests, same-origin HTTP failures, and horizontal overflow.
- Test-only commit: c363c5f63744d414636aadd23b9d825929168dcd. CI pending.
- No product code/data/assets changed. Next: verify CI then Batch A.


### 2026-12-29 — Rounds 7–9: SPA Batch A implementation
- Converted the five page scripts into route modules with `mount()` and disposer returns using AbortController-bound event listeners. The worlds disposer restores document scroll/fullscreen without stopping audio.
- Added `js/router.js`: History API navigation, `#main` replacement only, route-specific script loading, active nav/title/description updates, query/hash support, Back/Forward, direct `.html` compatibility. Audio engine is loaded only once when required and persists in the same document across navigation.
- Added a browser test that starts at root `/`, plays an ambience scene, navigates through wallpapers and my-space, checks same-document marker and identical audio engine/state/scene, then checks browser Back/Forward.
- Added Actions concurrency cancellation for superseded branch push runs.
- First SPA test run had a test-only regex escaping issue (21 pass, 1 failed at URL matcher); fixed and reran. Final CI #52427418803: **22/22 passed**. https://github.com/fung2222/sono/actions/runs/52427418803
- Latest verified test commit: `72b4fc2a8e0880fceac6f700775d468b61ee0eb5`. No content dataset/assets changed; main and live site remain untouched.
- Next: stress repeated route transitions and dispose behavior, then continue 2.1 Batch B native audio assets/Media Session, followed by content loader/search/recent/daily/sleep timer. Real-device lockscreen and Opus compatibility are still outstanding.


### 2026-12-29 — Rounds 10–11: lifecycle stress and offline router cache
- Added repeated SPA route cycling test across all five route modules; confirms disposer presence, same JS document identity, and no page errors or failed requests.
- Added `js/router.js` to SW precache; bumped SW cache to `sono-world-v7`. Query-string pages now fall back to their cached base HTML using `ignoreSearch: true`, supporting offline filter routes.
- Added static SW checks and `node --check` for all JavaScript modules and the browser test file.
- GitHub Actions #52428340539 succeeded: **23/23 passed**. https://github.com/fung2222/sono/actions/runs/52428340539
- Main/live untouched; no wallpaper/world data or audio assets changed. Live HTTPS/offline acceptance remains pending deployment.
- Next: Batch B audio assets and engine. Verify CC0/public-domain source metadata, create six looped Opus files, then implement persistent native HTMLAudio + Media Session; physical iOS codec check remains a release gate.


### 2026-12-29 — Rounds 12–15: CC0 audio and common content layer
- Added a reproducible audio source manifest, FFmpeg loop-preparation script and dedicated GitHub Actions workflow. Handled Wikimedia 429 rate limiting with pacing/retries and rebased generated commits onto the latest branch.
- Final six audio sources are all CC0 1.0 (initial two Public Domain candidates were replaced to honor the stricter project rule). `docs/AUDIO-CREDITS.md` records source, author, license URL and source date; unknown dates remain explicitly unknown.
- Generated six crossfaded Ogg Opus loops, all below 1 MB: 474,283 / 406,805 / 605,216 / 671,853 / 399,942 / 545,599 bytes; 47–57s, 64 kbps stereo, 48 kHz. Generated asset commit `9b2879a`.
- Replaced synthetic Web Audio with one persistent native HTMLAudio element, no overlapping sources, 400ms fade-out / 600ms fade-in, Media Session metadata and play/pause/stop handlers, local volume, absolute sleep deadline and 30-second expiry fade.
- Added `js/content.js` shared loader/validation for 6 worlds, 119 wallpapers, 6 audio tracks. Added metadata keys to all three datasets; unknown existing wallpaper/world provenance is null rather than invented. All `premium` values remain false; audio validation enforces CC0 1.0.
- Service Worker bumped to `sono-world-v8`, precaching content loader, audio manifest and six local Opus tracks; query routes use ignoreSearch fallback.
- Browser run #52430531964 failed because it checked out the older audio manifest with two pre-replacement Public Domain candidates. The new CC0-only generation then succeeded and pushed `9b2879a`; rerun browser acceptance on current branch before accepting this batch.
- Main/live untouched. Next: fresh browser validation, fix any playback or Media Session issue, then P1 wallpaper search/recent/daily recommendation. Real Android lockscreen and iOS Safari codec tests remain outstanding.


### 2026-12-29 — Rounds 12–13: Batch B progress and verification gate
- Current branch includes Batch A SPA router/lifecycle and Batch B native HTMLAudio/Media Session/sleep timer implementation. Six looped Opus assets and `docs/AUDIO-CREDITS.md` were generated through the dedicated FFmpeg workflow; workflow #52430531950 passed its CC0/provenance/codec/size validations. Latest generated asset commit: `9b2879a2e5a2fdc5e3ab11d40e4b4efb60b72a22`.
- Browser run #52430531964 failed on earlier commit `7acb3bd`, because that intermediate audio manifest had one non-CC0 license label; strict content validation rejected it, which also prevented route modules from rendering their cards. The asset workflow then regenerated the six-track manifest and assets with CC0 labels and passed. Rerun browser tests against the final head before drawing conclusions; do not loosen license validation.
- Current SW version: `sono-world-v8`. Main/live untouched. Real Android lockscreen and iOS Safari Opus decode checks still require physical devices.


### 2026-12-29 — Round 16: final native audio verification
- Current CC0-only manifest and six generated Opus tracks passed the fresh browser suite: GitHub Actions #52430874057, **23/23 passed**. https://github.com/fung2222/sono/actions/runs/52430874057
- Chromium actually played `ocean-dream.opus`; tests confirmed one persistent HTMLAudio element, volume default 0.7, Media Session metadata/playback state when available, audio object/state continuity across SPA routes and Back/Forward, and sleep deadline persistence. All six audio files returned HTTP 200 and were under 1 MB; CC0 metadata validation passed.
- The earlier failed run #52430531964 used the stale pre-generation manifest with Public Domain labels; it is superseded by the successful current-head run. Do not weaken CC0 validation.
- SW v8, syntax checks and repeated route lifecycle tests pass. Main/live untouched.
- Remaining physical gates: Android lockscreen playback and pause/resume after 3 minutes, iOS Safari Ogg Opus decode (Safari/iOS 18.4+), and deployed HTTPS offline behavior. Next: P1 wallpaper search, recent list max 10, deterministic daily pick.


### 2026-12-29 — Round 14: Batch B browser verification
- Final generated audio manifest/assets passed browser workflow #52430874057: 23/23 tests. Coverage includes SPA continuity/history, route lifecycle stress, responsive/theme matrix, content metadata, six Opus asset existence/size/codec metadata, and SW v8 precache assertions.
- Previous failure was on pre-generation manifest commit `7acb3bd`; final generated commit `9b2879a` has all six CC0 labels and passed the asset workflow.
- Remaining P1-4 features: wallpaper title/category search, recent playback history capped at 10, date-deterministic daily wallpaper recommendation. Add browser checks for these and real Opus playback. Physical Android/iOS validation remains outstanding.


### 2026-12-29 — Round 17: P1 discovery and 27/27 browser acceptance
- Wallpaper search now filters title/category/localized category text and preserves `q` alongside category filters. The full 119-item dataset remains unchanged.
- Recent playback now stores the last ambience scenes in localStorage, deduplicated and capped at 10; MY SPACE can replay a recent scene. Local reset clears this history.
- HOME daily pick uses a deterministic local-date hash; stable within the day and guaranteed to change on the following day. It opens the selected wallpaper directly. No backend or wallpaper data changes.
- Corrected wallpaper metadata copy to 119 and bumped SW cache to `sono-world-v9`.
- GitHub Actions #52431755550: **27/27 passed**. Tests cover all six actual Opus playback paths, CC0/size/provenance, SPA audio continuity, repeated route lifecycle, search, recent playback, daily pick, sleep timer fade, and 20 responsive/theme direct-route cases. https://github.com/fung2222/sono/actions/runs/52431755550
- Main/live untouched. Physical Android lockscreen, iOS Safari Ogg Opus, and deployed HTTPS offline acceptance remain mandatory release gates.


### 2026-12-29 — Rounds 17–18: P1-4 and sleep-timer verification
- P1-4 implemented: wallpaper search by title/category; deterministic date-hash daily recommendation; recent *audio playback* history stored locally in `sono.recentPlayback`, deduplicated and capped at 10, surfaced in MY SPACE and selectable again through AMBIENCE. Removed the out-of-scope recent-wallpaper-history tracking. Wallpaper collection remains exactly 119 items.
- Added automated tests for title/category search, stable daily pick and next-day change, actual Chromium decoding/playback of all six Opus files, recent-scene persistence/reselection, and sleep timer deadline persistence plus 30-second fade-to-stop.
- Browser CI #52431755550 passed **27/27**: https://github.com/fung2222/sono/actions/runs/52431755550. The only later change was wording clarification in commit `b4bd35fc83df2e1344a8feecf0e9edd84a64a228`; current-head rerun pending.
- Reviewed all six Wikimedia Commons source pages: each identifies CC0 1.0. Credits and provenance remain in `docs/AUDIO-CREDITS.md`.
- SW cache v9. Main/live unchanged. Physical Android lockscreen, iOS Safari Opus, and deployed HTTPS offline checks remain mandatory before merge/deploy.



### 2026-12-29 — Rounds 19–20: offline PWA acceptance
- Offline PWA test now runs with Service Worker enabled in a dedicated Playwright group; all other tests keep it blocked. CI origin uses trusted loopback HTTP (`127.0.0.1`) instead of a self-signed HTTPS server. Removed unused HTTPS test server/certificate flow.
- App registers SW on HTTPS and trusted loopback origins. Cache version is `sono-world-v10`, precaching the app routes, shared assets/data, and all six Opus files.
- Fixed the offline test sequence by closing the wallpaper lightbox before clicking the AMBIENCE nav link. This was a test pointer-interception issue, not an app defect.
- GitHub Actions run #52433540719 passed **28/28** in 17.7s: https://github.com/fung2222/sono/actions/runs/52433540719. Covers 20 responsive/theme/direct-route cases, route lifecycle/audio continuity, all six real Opus playback paths, content/search/recent/daily/sleep acceptance, and offline cached route/audio navigation.
- Main/live untouched. Physical Android lockscreen playback and iOS Safari Opus decode, plus deployed HTTPS/offline verification, remain mandatory before release.

- Stability rerun #52433720865, attempt 2, passed **28/28** in 20.1s: https://github.com/fung2222/sono/actions/runs/52433720865. No application changes were made after the first 28/28 pass; this is a second confirmation of the offline/PWA suite.


### 2026-12-29 — Round 21: current-head audit and release gate
- Current-head CI #52433720865 passed **28/28**, including the offline PWA test. https://github.com/fung2222/sono/actions/runs/52433720865
- Verified `main` still equals the original 2.1 baseline SHA `570374a5e5f4bc33d8723aeb92c9b83ca857353d`; all changes remain on `feat/sono-world-2.1` (audit head `814ed2665b6ac6615a3712c46fd6a6025174e10b`). No merge or deployment.
- Added `docs/PHYSICAL-DEVICE-ACCEPTANCE.md`. Android lockscreen playback/pause after 3 minutes, iOS Safari Opus decode (iOS/Safari 18.4+), and deployed HTTPS/offline verification remain release gates.
- Do not merge/deploy before physical-device evidence and owner acceptance.


### 2026-12-29 — Round 22: preview requirement for physical testing
- Physical acceptance checklist now explicitly requires an isolated HTTPS preview of `feat/sono-world-2.1`; the current production Pages URL still serves unchanged `main` and cannot validate 2.1.
- No deployment or Pages setting changed. Do not overwrite production to create a test URL; establish a separate preview origin first.


### 2026-12-29 — Round 23: latest head CI green
- Latest branch-head run #52434222975 passed **28/28** after documentation changes: https://github.com/fung2222/sono/actions/runs/52434222975.
- Main remains baseline SHA `570374a5e5f4bc33d8723aeb92c9b83ca857353d`; no merge/deploy. Physical tests still require a separate HTTPS preview origin.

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


### 2026-12-29 — Round 30: media error handling and background audit
- Media error handler now requires a current `audio.error` object before mutating player state; an error event without a current MediaError is ignored. Added a Playwright regression test while a real Opus scene is playing.
- Background lifecycle review found no app-owned visibility/page lifecycle handlers. No forced pause or auto-resume was introduced because browser/OS background policy and mobile autoplay restrictions must remain authoritative. Media Session actions continue to use the player API.
- Sleep timer uses an absolute wall-clock deadline, but browser background timer throttling can delay the fade callback. This remains a physical-device acceptance item; do not claim exact lock-screen timing from headless Chromium.
- Code commits: `8308eee984434eba11959b7b4bd7c83963fdeed9`, `39c518d9230eb21a4cbf29dbaefbef670fefc5b1`.
- CI #52444692815: **36 passed, 0 failed**, exact code head `39c518d9230eb21a4cbf29dbaefbef670fefc5b1`. https://github.com/fung2222/sono/actions/runs/52444692815
- No merge/deploy; `main` remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`. Production Pages untouched.
- Rollback: revert test commit `39c518d`, then implementation commit `8308eee`.
- Next: deterministically verify/reconcile sleep expiry after background timer throttling; continue final audit. Android lock-screen continuity, iOS Safari Opus, and locked/background sleep timer remain physical release gates.


### 2026-12-29 — Round 31: sleep timer recovery after background throttling
- Added resume-time sleep deadline reconciliation on visible `visibilitychange`, `pageshow`, and `focus`. The absolute persisted deadline remains the source of truth.
- Added one-shot expiry guard to prevent duplicate 30-second fades from repeated resume events and ensure an already queued expiry callback is not cancelled.
- Added deterministic Playwright test: suppress initial sleep timeout, advance beyond deadline, simulate page resume events, assert one fade interval, then assert stopped state and cleared deadline.
- Commits: `5bdaeb0e1e0fa4a001290b98d61df18c4ed94cbd`, `936936dafe7cee940ebb595171b84e81a1219ded`, `f45b97cc3f3b85d8d39c9734bcfaafa8f728e082`.
- CI #52445218597 targets the final code head; result pending at documentation time. https://github.com/fung2222/sono/actions/runs/52445218597
- Limitation: background recovery cannot guarantee execution at the exact deadline while the OS fully suspends JavaScript. The page starts the fade when it resumes. Real Android/iOS verification remains mandatory.
- No merge/deploy; main remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`.
- Rollback: revert `f45b97c`, `936936d`, `5bdaeb0` in reverse order.
- Next: validate CI, update evidence, continue release audit. Keep physical-device checks as release gates.


#### Round 31 CI follow-up — test harness correction
- The first CI attempt and retry reported 36 passed / 1 failed. The sole failure was the new background-throttle test observing the fade interval before its queued zero-delay expiry callback ran; this was a test scheduling race, not a demonstrated application failure.
- Added a 1 ms Playwright clock advance after simulated resume events so the zero-delay callback is flushed before asserting exactly one 30-second fade interval. Test-only commit: `c89ed834f180bc89d7401b6d30874b270a3d9a7b`.
- Fresh CI is required before accepting Round 31. Previous run #52445218597: https://github.com/fung2222/sono/actions/runs/52445218597
- No production behavior, assets, data, cache version, `main`, or deployment changed in this correction.

#### Round 31 CI follow-up — asynchronous assertion fix
- The rerun of CI #52445961846 reported 36 passed / 1 failed. The test captured the fade interval count before the zero-delay expiry callback executed; its local numeric snapshot remained zero even after the callback later ran.
- Fixed the harness by persisting the counter on `window`, advancing the Playwright clock 1 ms, and reading the updated counter in a separate page evaluation. Test-only commit: `52a0573392868acf93d111d62f2d57a0ab8b394c`.
- Await a fresh CI run for this code head before accepting the sleep recovery regression test. Diagnostic run: https://github.com/fung2222/sono/actions/runs/52445961846
- No application behavior, production assets/data, `main`, or deployment changed. No merge/deploy.

#### Round 31 final CI result and Round 32 audit
- Final Round 31 browser workflow passed **37/37**, 0 failed, run #52448225310 attempt 2, tested code head `52a0573392868acf93d111b6d30874b270a3d9a7b`. https://github.com/fung2222/sono/actions/runs/52448225310
- Round 32 read-only audit covered audio/media-session lifecycle, route event listener disposal, pause state synchronization, play-token protection, and sleep-deadline reconciliation. No additional reproducible production defect was found; no speculative code change was introduced.
- The sleep deadline recovery test now verifies a single 30-second fade after delayed background timeout and multiple resume events. This is browser-automated evidence only; exact locked-device timing is not guaranteed while the OS suspends JavaScript.
- No merge/deploy; production main remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`.
- Next: audit repository consistency, asset/licence references, five-page navigation, manifest and Service Worker references. Keep physical Android/iOS checks for final consolidated acceptance.


### Round 33 — README and asset consistency audit
- Corrected stale README architecture claims: ambience is six local Ogg Opus files played via `HTMLAudioElement`, not Web Audio synthesis. Documented `data/audio.json`, CC0 source metadata, Service Worker precache, current sleep timer choices and background suspension limitation.
- Verified GitHub directory counts: 6 Opus audio assets and 119 wallpaper image assets. The six audio filenames correspond to audio metadata and the Service Worker precache list. Content validation enforces 6 worlds / 119 wallpapers / 6 audio tracks, required provenance fields, Opus codec, CC0 1.0 and matching world/audio IDs.
- README-only commit: `4158bf4bb43e37aeb7b0b9303bea11a81ea1aaac`. No runtime changes, no cache version bump required, no merge/deploy.
- Next: check final-head CI and finish static path consistency audit for all page scripts, styles, manifest icons and Service Worker precache paths. Main remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`.


### Round 34 — five-page and PWA reference audit
- Verified all local HTML `src`/`href` references on the five main pages resolve to tracked files; no broken local references found.
- Verified manifest PWA icons (`icon-192.png`, `icon-512.png`) and Apple Touch Icon exist.
- Compared Service Worker precache entries against the complete recursive Git tree (168 tracked files). All explicit file entries exist; `./` is the expected root navigation alias for `index.html`. Six Opus files, JSON data, page scripts, stylesheet and icons all have matching paths.
- No CSS local `url(...)` references or concrete broken assets found. No runtime change, asset/data change, cache version bump, merge or deployment.
- Audit baseline: `e570151cf7325bded17fceed578888d7840a4bf4`. Main remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`.
- CI #52449086530 attempt 2 was still queued with no jobs allocated; it targets `0c9496aee94433602e9b3767a937f1c139dbc9f2` (runtime code unchanged by subsequent docs-only commits). Check/diagnose before claiming green.
- Next: diagnose queued CI, continue evidence-based release audit, and preserve final physical Android/iOS acceptance gates. Do not merge/deploy without explicit approval.


### Round 35 — Traditional Chinese written-language quality gate
- Added `docs/SONO-TRADITIONAL-CHINESE-STYLE-GUIDE.md` as the source of truth for user-visible Chinese copy.
- Language standard: natural, modern written Traditional Chinese with Hong Kong-appropriate vocabulary; exclude Cantonese colloquial grammar and conversational particles. Preserve SONO's calm, gentle, concise and lightly poetic voice.
- Standardized product terminology and examples; do not use blind word replacement. Rewrite by meaning and context.
- Future implementation work: inventory every visible/dynamic Chinese string in HTML, JavaScript and JSON; revise all copy; add a warning-based colloquial-marker/terminology scan with documented contextual exceptions; include tests and run the full browser suite.
- Automated marker scans are triage only, not complete grammar or semantic review. Review grammar, meaning, tone, punctuation and consistency manually.
- Preliminary lexical scan identified colloquial copy in README and several user-facing pages/modules; worlds/audio data descriptions had no matches in this first marker set. Full editorial review remains outstanding.
- No runtime, visible copy, content data, assets, cache version or deployment changed in Round 35. Guide commit `c186a67b67d0f3bf89aabccbd486b31e0b417aa7`; handover commit `71f9bb01eec691b3353324dff28d142adeb55bb0`.
- Round 34 docs CI #52449403251 passed (browser-smoke success); current new documentation commits still require fresh CI.
- Main remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`; no merge/deploy. Next AI must read the style guide first and complete a controlled full-site copy edit plus automated warning lint. Physical Android/iOS checks remain final acceptance gates.


## Round 36 — Traditional Chinese product copy revision

**Completed on feature branch:**
- Rewrote colloquial Cantonese UI copy in all five main pages, the 404 page, wallpaper search/empty states, My Space empty/recent states, and ambience player labels/status.
- Updated README to natural Traditional Chinese written language and corrected its audio architecture claims to match six local Ogg Opus tracks played through HTMLAudioElement, with CC0 1.0 metadata.
- Added `scripts/check-chinese-copy.mjs` and wired syntax + copy scan into the browser workflow. It is a targeted marker gate only; human review remains mandatory for grammar, meaning, punctuation and SONO tone.

**Acceptance status:**
- Copy edits committed to `feat/sono-world-2.1`; main remains unchanged at `570374a5e5f4bc33d8723aeb92c9b83ca857353d`.
- CI on final head: pending verification. Intermediate cancelled runs are not test failures and cannot be used as acceptance evidence.
- No runtime logic, content inventory, media assets, licence metadata, PWA cache version, merge or deployment changed.

**Next actions:**
1. Check Actions for the run targeting the exact current feature-branch HEAD; require copy-lint success and the complete Playwright matrix.
2. Fix any false positives with a narrowly documented exception only when the phrase is genuinely required; otherwise rewrite the sentence.
3. Perform another manual semantic and brand-tone review of all dynamic strings and accessibility labels.
4. Keep Android lock-screen continuity, iOS Safari Opus and background sleep-timer behavior for final real-device acceptance.
5. Do not merge or deploy until the user explicitly approves.

**Rollback:** revert the Round 36 copy, lint and workflow commits in reverse chronological order. Retain the Round 35 style guide.


### Round 36 CI follow-up — lint finding corrected
- Copy lint correctly caught a second colloquial phrase in README (播放資料及來源記錄放喺) after the first README correction. Fixed to 播放資料及來源記錄存放於 in 97c213a620bd5a9427041b5069e50c53f5fc51f1.
- Run #52450733319 failed on the previous head 20a8402b82e96a14c03e2af9d08e82a769a21a5e; this is a confirmed lint finding, not a browser test failure. A new run on the corrected head is required.
- No runtime changes, no cache bump, no merge/deploy. Main remains 570374a5e5f4bc33d8723aeb92c9b83ca857353d.


## Round 37 — Traditional Chinese semantic and sentence-flow pass

- Re-reviewed visible copy across the five main pages, 404, JavaScript UI strings, content JSON and language guide.
- Refined five sentences for natural written Chinese, clarity and reduced repetitive 「即可」 phrasing (world intro, ambience intro, wallpaper instruction, wallpaper empty state, My Space empty state).
- The scan found no colloquial Cantonese grammar in product-facing copy; examples in the editorial style guide are intentional and excluded from lint scope.
- Text-only change. No runtime behavior, audio, content records, assets, licences, PWA cache, production main, merge or deployment changed.
- Round 37 commits: `abacebd9cabfb774d48666409e2da42612ad0370`, `b9d6d139ee47b6b8bd940d1ea62773cefcdc6e2a`, `a9f9aff0b40a67b68e5c7faf53fa7d3b8102a663`, `cc6fb1298a156b873ce441136bac3d640c2f2e0a`, `f083a4580f3b93926631c1392a4b09a6f44a2f80`.
- CI on final HEAD: pending; the previous passing run was for Round 36 head `49c6305`, not this round.
- Next: validate exact final HEAD through CI; continue editorial consistency review. Final Android/iOS physical acceptance remains pending. No merge/deploy until explicit approval.
- Rollback: revert the five Round 37 copy commits in reverse chronological order.


## Round 38 — Handover and implementation-plan reconciliation
- Updated the handover's opening status summary to reflect the current SPA, persistent native audio, 6/119/6 data invariants, SW v12, Chinese copy gate, exact CI evidence and no-merge/no-deploy rule.
- Marked initial redesign architecture, Web Audio, early PWA behavior, first browser/live tests and obsolete limitations as historical snapshots. Their historical details are retained for traceability, but must not be used as current-state instructions.
- Added the same current-state warning to this implementation plan. The original main baseline and original plan scope remain unchanged.
- Documentation-only; no runtime, asset, data or production change. Current CI evidence is Round 37 run #52451568210; a new CI run will be triggered by these documentation commits.
- Next: review dynamic error/accessibility strings and copy-lint coverage; then consolidate final physical Android/iOS and deployed PWA/offline acceptance. Do not merge/deploy without explicit approval.


## Round 39 — Dynamic messages and accessibility copy
- Reviewed Chinese strings in all five primary pages, 404, app JavaScript, three data JSON files, PWA manifest and copy lint.
- Improved MY SPACE device wording and recent playback action; refined HOME daily recommendation sentence.
- Replaced raw internal errors in user-visible loading/playback states with clear written Traditional Chinese and next-step guidance. No raw `error.message` interpolation remains in user-facing page modules.
- Extended copy lint to include `manifest.webmanifest` and the reviewed device-term inconsistency. Automated markers remain a guardrail, not complete grammar certification.
- Text/presentation-only changes. No route, data, audio behavior, asset, SW cache, main or deployment changes.
- Round 37 baseline CI #52451568210 passed at `73e4bad`; CI for final Round 39 head remains pending.
- Next: require green exact-head CI; then perform final Android/iOS and deployed PWA/offline acceptance. Do not merge/deploy without explicit approval.


## Round 40 — Accessibility labels and safe playback errors
- Confirmed Round 39 final HEAD `53d8aec` CI Run #52452062010 passed.
- Removed remaining raw audio exception details from the immersive-world hint, ambience player status and MY SPACE audio detail. Technical error details remain in the audio controller for diagnostics.
- Made play/pause/stop accessible names explicit and added Playwright coverage for labels and state changes.
- Included `js/router.js` in the Traditional Chinese copy marker scan.
- No playback engine, navigation, data, assets, cache, main or deployment changes. UI/accessibility text, lint scope and tests only.
- Round 40 exact-head CI pending; previous Round 39 success is not evidence for this round.
- Next: confirm exact-head CI; inspect modal focus management, dynamic aria state, keyboard and reduced-motion behavior. Consolidate physical Android/iOS and deployed PWA acceptance at the end. No merge/deploy without explicit approval.


## Round 41 — Immersive dialog keyboard accessibility

- Round 40 final source head `76af37f` passed CI Run `52452717346`.
- Closed a keyboard accessibility gap in the immersive-world overlay: focus now remains inside the modal while open, wrapping from last to first on Tab and first to last on Shift+Tab. Escape closes the overlay and restores focus to its opener.
- Added `aria-describedby="stageHint"` to associate the dynamic scene instruction / playback status with the dialog.
- Added a Playwright test for initial focus, both wrap directions, Escape close and focus restoration.
- Commits: `7dfb493` (focus trap), `0fe7308` (test), `7c86946` (dialog description). Handover commit: `b8a0bf6`.
- Exact latest-head CI is pending; no pass claim until the run targets the final SHA and succeeds.
- No playback logic, navigation, data, assets, Service Worker cache, production main or deployment changed. Main remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`.
- Rollback: revert `7c86946`, `0fe7308`, `7dfb493` in reverse order.
- Next: validate exact-head CI, then audit route-change focus, live status announcements and reduced-motion behavior. Android/iOS and deployed PWA/offline checks remain final acceptance gates. Do not merge/deploy without explicit owner approval.


## Round 42 — Reduced motion and SPA navigation focus

- Round 41 final head `ce18d6a` passed CI Run `52453145670`, including full browser-smoke.
- Added global reduced-motion CSS: smooth scrolling disabled and CSS transitions/animations reduced to 0.01ms, including hero and card effects.
- SPA navigation now focuses the destination page's `h1`, including browser back/forward. Hash navigation focuses its target after scrolling. Uses `tabindex=-1` only when necessary and `focus({preventScroll:true})` with fallback.
- Added Playwright regression coverage for internal route focus, browser history focus, and computed reduced-motion behavior.
- Commits: `5511aa6` (CSS), `d05d2d2` (router), `a0b563f` (tests), `8fdd9d1` (handover). Exact final-head CI pending.
- No audio/data/assets/licences/SW/cache/main/deployment change. Main remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`.
- Rollback: revert test, router, CSS commits in reverse chronological order.
- Next: verify exact-head CI; then review hash-link and modal route focus, live status verbosity, focus visibility/contrast. Final Android/iOS, lock-screen, background timer, PWA install/offline checks remain mandatory. No merge/deploy without explicit owner approval.


## Five-round accessibility continuation — Rounds 43–47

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
- No production merge/deploy, audio/data/assets/licence/SW changes. Exact final-head CI is required; do not infer success from older runs.
- Rollback in reverse order: R47 tests, R46 immersive dialog semantics, R45 wallpaper dialog semantics, R44 main landmark tabindex, R43 atomic live announcements.
- Next: validate exact-head Actions. Final physical-device, lock-screen, background timer, PWA install/offline acceptance remains outstanding.


#### CI correction — ambience playback test flow
- Exact-head CI for the previous branch head `7b530fd429ea321181f09d533d054f8b898d4c46` failed: 42 passed, 1 failed. The failure was in the accessibility test sequence, not a runtime regression: selecting an ambience card already starts playback, so clicking the play button immediately afterwards paused it and contradicted the expected label.
- Corrected the Playwright test to assert auto-play after scene selection, then click the player control and assert the paused state and updated accessible label.
- Test correction commit: `80f8e44175bdc0f7284a5a24093eab48d7edd138`.
- A fresh workflow on the corrected exact HEAD is required. Do not claim acceptance until all browser tests pass.
- No production code, audio assets, content data, licence metadata, Service Worker cache, main branch or deployment changed. No merge/deploy.
- Next: verify exact-head CI; then resume the five-round audit only after green CI. Keep Android/iOS, lock-screen, background timer and installed/offline PWA checks for consolidated final acceptance.

## Accessibility continuation — Rounds 48–51 (2026-12-29)

### Round 48: Ambience scene selection regression
- Added a browser test for initial selection, scene switching, playback state and Stop behavior.
- CI exposed an incorrect test assumption: the first available scene is selected on initial load, even while playback is stopped. This was a test expectation issue, not an application defect.

### Round 49: Initial player control label
- Updated the initial player button accessible label to「播放環境聲」so the control is descriptive before the first audio state update.

### Round 50: Primary-page accessibility structure audit
- Audited all five primary HTML pages: document language, viewport metadata, skip link, main landmark and single H1.
- No structural defect found; no production markup change was necessary.

### Round 51: Corrected initial-state assertion and expanded keyboard coverage
- Corrected the ambience test to expect Ocean selected and playback stopped on initial load, then verify Ocean playback, Forest selection and Stop state.
- Expanded skip-link keyboard regression coverage from the home page to all five primary pages.

- Commits: R48 test 59f06fc; R49 label 6e6c274; R51 tests 83cb39f. R50 was audit-only.
- Exact-head CI Run 52460714188 passed on 83cb39f960ca7196ec03fdb765fc14e5e45425d7: 44 browser tests passed; JavaScript syntax and Traditional Chinese copy marker scan passed (20 files).
- No audio engine, data, media assets, licences, Service Worker cache, production main or deployment changed. Main remains 570374a5e5f4bc33d8723aeb92c9b83ca857353d.
- Rollback in reverse order: revert 83cb39f (tests), 6e6c274 (initial accessible label), then 59f06fc (scene-state test). R50 has no code change to roll back.
- Next: review remaining keyboard interaction and accessible status behavior only where a concrete defect or test gap exists. Consolidate installed PWA, offline, background audio, lock-screen and sleep-timer checks for final physical-device acceptance. No merge/deploy without explicit owner approval.

## Round 52 — Wallpaper filter keyboard focus (2026-12-29)

- Found a keyboard usability gap: selecting a wallpaper category rebuilt the category-chip buttons and discarded focus from the activated chip.
- Updated `setFilter()` to restore focus to the newly rendered selected category button.
- Added Playwright coverage: keyboard-activate Ocean, assert `aria-pressed=true`, assert focus remains on Ocean, then Tab to Forest.
- Code commit `c1bf2f7`; regression test commit `7f9297d`.
- Exact-head CI Run 52461277351 passed on `7f9297d96a9942420fc03084376630d46d7aa49b`: 45 browser tests passed; JavaScript syntax and Traditional Chinese copy marker scan (20 files) passed.
- Rollback in reverse order: revert `7f9297d` (test), then `c1bf2f7` (focus restoration). No data, assets, audio engine, licence or Service Worker/cache changes.
- Next: inspect remaining controls for specific keyboard focus or state-sync defects; avoid broad cosmetic rewrites. Final physical-device acceptance remains consolidated and pending. Do not merge/deploy without explicit owner approval.



## Round 53 — Immersive keyboard control boundaries

The immersive-world overlay's Left/Right scene shortcuts now ignore events originating from focused buttons, inputs, selects, textareas and editable content. Space-key playback handling also excludes textareas. This protects native sleep-timer selection and other focused controls from unintended scene changes.

- Runtime: `d4d3688377d83b57d08f9239bf7fea152496496e`
- Playwright regression test: `f5b8ab4bea56841f860caf645644fe25fb0c088f`
- Previous exact-head baseline `9770ad8` passed CI Run `52461543197`; the new final HEAD still requires its own green CI.
- Rollback: revert test commit first, then runtime commit. No cache version bump is needed because no precached file list or asset changed; however, if the runtime script is precached and deployed in a later release, use the normal release cache-version review.
- Acceptance remains: exact-head CI; then consolidated Android/iOS, lock-screen/background audio, sleep timer and installed/offline PWA checks. No merge or deployment without explicit approval.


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


## Round 57 — PWA cache version migration (2026-12-29)

- PWA release audit found that precached runtime scripts had changed in recent rounds while the Service Worker cache name remained `sono-world-v12`. Reusing the same cache namespace weakens version isolation during worker installation and activation.
- Bumped the application cache namespace to `sono-world-v13`. The existing activation cleanup removes older `sono-world-*` caches after the new worker activates.
- Updated offline PWA tests to expect v13 and seed a v12 legacy cache before first navigation; the test now verifies v12 is removed while v13 contains the app routes, runtime content and all six Opus tracks, then verifies offline navigation and playback.
- Runtime commit: `ab898b1ad7903adb9109fdc52e971771aa31978d`; regression test commit: `1e8722b6a73fb22bc466052de98c709ff494c1fc`.
- Exact final-head CI is pending. Require syntax, Traditional Chinese copy scan and complete browser smoke/offline matrix to pass on the final docs HEAD.
- No content data, media assets, audio engine, licences, main branch or production deployment changed. Main baseline remains `570374a5e5f4bc33d8723aeb92c9b83ca857353d`. No merge/deploy.
- Rollback in reverse order: revert the test commit, then the Service Worker cache-version commit. If this branch is eventually released, keep v13; do not roll the deployed cache namespace backward without a deliberate migration plan.
- Next: inspect update/offline edge cases and release metadata; consolidate Android/iOS installed-PWA, offline, background audio, lock-screen and sleep-timer checks for final acceptance. Do not merge or deploy without explicit owner approval.


### Round 57 follow-up — deterministic legacy-cache fixture

- The initial final-head browser matrix failed although syntax and Traditional Chinese copy checks passed. The job summary did not identify the assertion, so the exact cause remains unconfirmed.
- Updated the offline PWA test to seed the v12 cache on a same-origin fixture page and await completion before loading the app and registering its Service Worker. This avoids relying on an unawaited asynchronous `addInitScript` task.
- Test-only commit: `42e805d55096d85401f4e91604191ec79cf6ff59`. No runtime changes.
- Acceptance gate: require a green run for the exact latest branch HEAD; if it fails again, inspect detailed Playwright output rather than guessing.

- Added `tests/fixtures/client.html`, a minimal same-origin page with no application script or worker registration, so the test can await legacy-cache seeding before loading the app. Fixture commit: `633b1b58708bffe619a6823615b980a4b3cccb50`.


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


### Round 65 — Audio provenance language and implementation status (2026-12-29)
- Owner confirmed that audio should continue to follow its source records. Keep all six source pages, authors, CC0 1.0 records and source-manifest entries unchanged.
- Reviewed the README, audio credits, playback manifest and source manifest. The playable Opus assets are prepared outputs based on the listed source recordings; processing includes trimming, wraparound crossfade, loudness normalization and Opus encoding.
- Updated README and audio-credit wording to distinguish prepared soundscapes from untouched source recordings. No audio binary, source URL, author, licence or playback behavior was changed.
- Updated the plan's goal wording from “replace synthetic audio with recorded loops” to preparing loop-ready soundscapes from provenance-verified source recordings. This describes the existing implementation without claiming the browser synthesizes the sound or that the output files are raw recordings.
- Replaced the stale Round 47 current-status block with the Round 65 verified snapshot: feature HEAD `a54762aa56221d8bac9e3508264515488bb5b720`, exact-head CI Run `52469219477` success, PR #2 Draft/Open/unmerged, 384 commits, 42 changed files, unchanged main baseline, SW v13, 125 Grok-generated visual assets and outstanding physical-device acceptance.
- Confirmed the Chinese-copy script is a targeted colloquial-marker scan, not a complete grammar checker; manual proofreading remains part of acceptance.
- No app code, data values, audio/image binaries, SW cache version, main branch or production deployment changed.
- Next: continue aggregate PR release review; maintain the physical-device gate; merge/deploy only after explicit owner approval.


### Round 66 — Electronic ambience preview and gapless-loop workstream (2026-12-29)
- Six 30-second procedural stereo Opus previews were generated outside the repository for all six worlds. They are review assets only; no existing track was replaced and no preview has been committed or deployed.
- The synth previews are deterministic procedural electronic ambience, not model-generated music. They use no third-party samples. Do not label them as AI-model generated; if integrated, describe them accurately as project-generated procedural synthesis.
- Preserve the six existing CC0 source-recording tracks and their provenance. Preferred direction is to add the electronic tracks as optional alternatives rather than overwrite the recordings.
- The current playback engine uses a single hidden HTMLAudioElement with native loop. The source assets have wraparound crossfades, but a media-element seek/decoder boundary can still be audible on some devices. A seamless waveform does not by itself guarantee gapless playback.
- Next technical POC: decode an audio asset to an AudioBuffer and loop it using AudioBufferSourceNode.loop, while preserving pause/resume, fade cancellation, scene switching, sleep timer, Media Session metadata/actions, lock-screen/background playback, offline caching and low-memory recovery. Retain HTMLMediaElement playback as a fallback if Web Audio is unavailable or fails.
- Add automated coverage for loop continuity, scene-switch race conditions, pause/resume position, stop/fade cancellation, sleep expiry, decode failure fallback and Media Session state. Existing Playwright tests rely on HTMLMediaElement source properties and play() monkeypatches; update them intentionally rather than weakening assertions.
- Do not change the default audio mode until owner reviews the previews and Android/iOS physical tests pass. No app code, data manifest, existing audio assets, service-worker version, main branch or production deployment changed in Round 66.


### Round 67 — Web Audio buffer-loop implementation (2026-12-29)
**Status: pushed to feature branch; exact-head CI pending; no merge/deploy.**

#### Implemented
- Web Audio is now the preferred runtime path where supported. The selected local Opus asset is fetched and decoded into an AudioBuffer, then looped using AudioBufferSourceNode.loop=true.
- AudioBufferSourceNode is connected to a GainNode and MediaStreamAudioDestinationNode. The resulting stream is played by the existing hidden HTMLAudioElement, retaining the existing media-element output surface for volume, fades and Media Session integration.
- When Web Audio, MediaStream destination output, decoding or stream playback is unavailable, playback falls back to the original HTMLAudioElement + Ogg Opus source path.
- Pause suspends the AudioContext when the buffer engine is active; resume attempts AudioContext.resume() before resuming the media element.
- Existing single-player lifecycle, play tokens, scene switching, crossfades, volume, recent playback, sleep timer and deadline recovery remain in place.
- Added snapshot diagnostics: engine identifies `web-audio-loop` or `html-audio-fallback`; gaplessLoop indicates whether an active AudioBufferSourceNode is looping; audio.dataset.trackSrc records the selected asset URL for diagnostics.

#### Regression tests
- Updated active-source assertions to use dataset.trackSrc because a stream-backed HTMLMediaElement does not report the decoded file through currentSrc.
- Added a browser test covering the selected track, loop flag, engine identification and stream sink when the Web Audio path is active.
- Existing tests for stale play requests, stop/fade cancellation, sleep expiry, scene switching, SPA persistence, offline precache and Media Session remain enabled.
- Round 66 baseline CI passed: Run 52475471772 (#392), SHA f4063e1e6971b6849865d6aba766d6f60e61325e.
- Round 67 code/test exact-head CI: Run 52476222756 (#398), SHA 9b089766d3e073a3ba49a33488908c4d5ee5dc6c; pending at time of writing. A new CI run is triggered by this documentation update; verify the latest exact HEAD, not only the code-only commit.

#### Not changed
- Six CC0 source recordings, their authors, source URLs and license fields.
- Six generated electronic preview files remain outside the repository and are not yet selectable in the app.
- Audio data manifest, source manifest, audio credits, world/wallpaper records, images and Service Worker cache version v13.
- Production main and GitHub Pages deployment.

#### Risks and physical acceptance
- The Web Audio loop removes repeated file seeking/decoding from the active loop path, but audible gaplessness still depends on source buffer boundaries and device audio output. Do not claim universal gapless playback before listening tests.
- MediaStream-to-HTMLAudioElement behavior, background playback, lock-screen controls, Media Session, headset controls, audio focus and iOS Safari support require real-device validation.
- If runtime falls back to `html-audio-fallback`, native media-element looping remains in use and may still exhibit the reported interruption.
- Do not remove the fallback or change default audio assets before physical acceptance.

#### Commits
- `f3d5d3e55addb35c9388428fbedef50222e453c0` — Web Audio buffer loop with media fallback.
- `b41c557673f1d9610cd4a42c757006a266f932cb` — loop engine/fallback regression test.
- `9b089766d3e073a3ba49a33488908c4d5ee5dc6c` — track URL diagnostics in browser assertions.

#### Next actions
1. Verify the latest exact-head CI after this docs commit.
2. Fix any real regression in the audio engine or tests; do not weaken tests merely to obtain a green run.
3. Decide whether the six procedural synth previews should become an optional in-app sound mode after listening review; never overwrite the six source-recording tracks.
4. Once code and automated checks are complete, push the final feature branch and leave PR #2 Draft for owner physical-device testing.
5. No merge or deployment without explicit owner approval.


### Round 68 — Optional procedural electronic sound mode (2026-12-29)
**Status: feature branch pushed; Round 68 exact-head CI passed on SHA a69dcaea4dfd204c7229ef84657ebd205793602c (Push #427 and PR #428); no merge/deploy.**

#### Product behavior
- Added a shared sound-mode preference: recording (default) or synth.
- AMBIENCE and WORLDS expose selectors for 來源錄音 / 電子合成.
- The preference persists in localStorage and is synchronized across both pages.
- Changing mode during playback switches the current scene. Changing mode while paused restores the paused state after the replacement sound is prepared.
- Media Session metadata identifies electronic mode.

#### Procedural synthesis
- The in-app electronic mode is generated locally by deterministic Web Audio synthesis; it is not AI-model generated.
- Scene recipes combine periodic oscillator partials, soft tonal pads, slow amplitude modulation and optional chime accents.
- Each selected scene is rendered into a 20-second, 16 kHz AudioBuffer and looped with AudioBufferSourceNode.loop=true. Frequencies and modulation cycles are quantized to the buffer period to support a periodic loop.
- No third-party samples or recordings are used. The six CC0 source-recording assets remain untouched and are still the default mode.
- The six Round 66 external preview Opus files remain review-only and are not part of the app asset manifest.
- No independent open licence is asserted for the generated procedural output or implementation.

#### Playback and cache
- Web Audio routes the buffer through MediaStreamAudioDestinationNode into the existing single HTMLAudioElement, retaining the media-element surface for volume/fades and Media Session.
- Source recordings use decoded AudioBuffer looping when Web Audio is supported; otherwise they fall back to native HTMLAudioElement file playback.
- Electronic mode requires Web Audio; unsupported browsers show an explanatory message rather than silently playing the recording under a synth label.
- Service Worker cache version is v14 so installed clients can receive the changed runtime scripts and HTML after approved deployment.

#### Tests
- Added tests for electronic-mode playback/loop diagnostics, switching back to source recordings, mode synchronization between AMBIENCE and WORLDS, and persistence after reload.
- Existing stale requests, scene-switch cancellation, pause/resume, sleep timer, SPA lifecycle, offline cache and Media Session tests remain enabled.
- Round 67 exact-head CI passed on SHA 90d52359439f74042522065b771852bd1f8b33f1: push #402 and PR #403.
- Round 68 integrated mode/cache exact-head CI passed on SHA 617e949fc5ee7ad57070fd741414db1612900968: push #419 and PR #420.
- Final Round 68 exact-head CI passed on SHA a69dcaea4dfd204c7229ef84657ebd205793602c: push Run 52477459638 (#427) and PR Run 52477463009 (#428), including the final mode-persistence tests and docs/checklist updates. Any subsequent docs-only sync commit triggers a fresh CI run; verify the latest branch head before merge approval.

#### Physical acceptance
- Test both sound modes and record reported engine (web-audio-loop or html-audio-fallback), gaplessLoop state, device model, OS/browser version and audible result.
- Verify mode switching while playing and paused; verify preference across AMBIENCE/WORLDS and after reload.
- Test background/lock-screen playback, Media Session metadata/controls, headset controls, audio-focus interruption, offline startup and audible loop boundaries.
- If html-audio-fallback is active, native media-element looping remains and may still produce a gap. Do not claim gapless merely because the UI says electronic mode.
- Production URL still serves main and does not contain this feature branch. An isolated HTTPS preview is required for owner phone testing; do not deploy this branch to production without explicit approval.

#### Next
1. Verify exact-head CI for the final Round 68 documentation commit.
2. Recheck PR #2 is Draft/Open/unmerged and production main unchanged.
3. Prepare an isolated HTTPS preview only with separate explicit deployment approval.
4. Then hand over the device checklist. No merge/deploy without explicit owner approval.


### Release publication — 2026-12-29
- Owner authorized merge and production publication before physical-device testing.
- PR #2 squash-merged into `main`: merge commit `8030007aaae76eac6f47694d50b7b95bbdfba81a`; merged head `a10330059192f4a9ef12c67f8cb8a966d6c71a31`.
- Exact-head browser CI passed before merge (Push #430 and PR #431).
- GitHub Pages publication must be confirmed from the live site and updated SW cache v14. Do not assume the production browser has refreshed its cached assets until the deployed page and service worker are observed.
- Next: owner tests the live app on their phone, focusing on both sound modes, mode persistence, lock-screen/background playback, audio interruption/recovery, sleep timer and audible loop transitions. Record practical defects and fix them directly; avoid expanding the process into redundant manual gates.


## 2026-12-29 — Post-release maintenance pass
- Corrected stale release-state descriptions and aligned the README with the two-mode audio architecture.
- Corrected two user-facing copy mismatches: HOME no longer implies every soundscape was field-recorded; MY SPACE now accurately says recent playback history.
- Audited content counts, unique IDs, all referenced media paths and local HTML links: no missing references found (6 worlds, 119 wallpapers, 6 audio tracks, 131 referenced media files).
- Enabled browser smoke workflow on `main` pushes and manual dispatch, in addition to the feature branch and PR triggers.
- Sound redesign is deferred; preserve the six current CC0 source tracks and their provenance until a future owner-approved replacement has its rights verified.


### 2026-12-29 — Final post-maintenance verification
- Added automated existence checks for every unique curated wallpaper image reference.
- Main SHA `f4c65f9db5dc63bcf0f98aae281855014bb9cab6`: browser smoke Run #439 passed **55 tests**; syntax and Traditional Chinese copy checks passed.
- GitHub Pages build/deploy Run #872 succeeded for the same SHA.
- A Node.js 20 deprecation notice was emitted by upstream GitHub Actions; no test failure resulted.


### 2026-12-29 — CI runtime maintenance follow-up
- Rechecked the outstanding main verification from the previous pass: browser workflow Run #441 and GitHub Pages deployment Run #874 both completed successfully on SHA `af10b4fc522fb16c3b1366ae6a1b108d3a0a8854`.
- The prior Node.js 20 deprecation notice came from the JavaScript runtime used by older GitHub Actions, not from the application's explicit Node.js 20 test environment.
- Upgraded the browser workflow actions to `actions/checkout@v7.0.1` and `actions/setup-node@v7.2.0`. Their official tagged action manifests both declare Node.js 24 runtimes. Kept `node-version: 20` unchanged for project syntax checks and Playwright installation.
- Workflow change commit: `4d3d313f5bf3ad5bf7d62a3b9b10e73ebe56e45d`; handover synchronization commit: `0285246230314976d2da4d06c509ea9f493bff59`.
- Exact-head browser CI and Pages deployment for the final documentation-synchronized SHA must be checked before this pass is marked fully verified. Do not infer success from the earlier workflow-only run.
- Scope remains maintenance-only: no app code, content, media, licensing, playback logic or Service Worker cache change. The sound redesign is still deferred.


### 2026-12-29 — Repository-wide Actions runtime cleanup
- The browser workflow action upgrade was verified on SHA `1fcf2161abb74fb8d8cca238de69f47e6ab10094`: all 55 Playwright tests passed and the matching Pages deployment succeeded.
- Repository workflow inventory found the separate feature-branch audio-preparation workflow still pinned to `actions/checkout@v4`; upgraded it to `actions/checkout@v7.0.1`.
- Both active workflows now use Node 24 for GitHub Action execution. The browser workflow retains Node.js 20 as its explicit project test runtime; this is intentional and independent from the action runtime.
- Audio workflow code update: `25b1e63818ef363acd5b3ecf6f196a7fbe22ab91`; handover sync: `184f516594df5ee69ab30a95738e23e9ee59353b`.
- Exact final-head CI and Pages checks must be confirmed after this plan update. No product code, content, audio assets, licensing metadata or cache version was changed.
- Next: verify the final documentation-synchronized main SHA's browser CI and Pages deployment, then continue only when a concrete issue is identified. Owner remains responsible for real-device playback acceptance; sound design remains deferred.


### 2026-12-29 — Final CI confirmation and PWA audit
- Final main SHA `88d42c2d194184eb4879e8d3a452c6797b29fda7`: browser CI Run #447 passed **55/55**; matching Pages deployment succeeded (run IDs recorded in HANDOVER).
- Both active workflows now use Node 24-compatible GitHub Actions; project test runtime remains Node 20.
- Read-only manifest/SW audit passed: consistent `./` PWA scope/start URL/ID, standalone portrait display, icon references, and cache `sono-world-v14` precache coverage.
- Reconfirmed 6 unique CC0 Opus audio records with complete licensing metadata and 119 wallpaper records with unique IDs.
- No actionable defect found. No application or media changes made; do not modify sound design or add features without a concrete requirement.
- Next: pause speculative optimization and resume only for a specific defect, requested improvement, or owner-provided real-device feedback.


### 2026-12-29 — Mobile/PWA lifecycle review
- Rechecked the existing responsive and PWA tests after the final 55/55 CI pass. Responsive coverage: five primary routes × 390×844 and 1280×900 × light/dark themes, including horizontal overflow and browser/network error checks.
- PWA coverage includes manifest and icon integrity, SW control, cache isolation/cleanup, offline SPA navigation and Opus playback, offline 404, and waiting-worker activation only after the old controlled client closes.
- The delayed activation policy is intentional; do not force immediate activation with `skipWaiting()`/ `clients.claim()` without a designed update UX and regression coverage.
- No concrete issue found; no app code or assets changed.
- Next: wait for real-device acceptance or a reproducible defect; add a regression test before any targeted fix.


### 2026-12-29 — Brand identity alignment
- Owner-approved direction: Icon A (minimal ringed planet) and homepage title layout 1 (larger SONO with WORLD beneath and visually aligned).
- Implemented a shared SVG brand mark for favicon, page-header mark and PWA manifest; changed homepage hero title to two lines and bumped SW cache to `sono-world-v15` with the SVG in precache.
- Updated PWA automated assertions for the vector manifest icon. Legacy PNG assets remain for compatibility; matching Apple touch PNG and separately packaged Android TWA/Play listing icon remain outside this change and must not be reported as updated.
- Next: verify exact-head CI and Pages deployment, then owner checks title proportions and installed icon on a physical device.


### 2026-12-29 — Hero title alignment correction
- Corrected malformed escaped-newline CSS from the previous title implementation.
- WORLD is now rendered as five decorative glyph spans in a full-width flex row, so its first and last letters align with the SONO line edges. Accessible heading label remains “SONO WORLD”.
- Verify CI/Pages and visual proportions at mobile and desktop widths before closing the item.
