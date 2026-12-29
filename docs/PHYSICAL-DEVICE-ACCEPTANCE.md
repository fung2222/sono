# SONO WORLD 2.1 — Practical Device Notes & Owner Feedback

## Current status
- SONO WORLD 2.1 has been merged into `main` (release commit `8030007aaae76eac6f47694d50b7b95bbdfba81a`).
- Release source includes Service Worker cache `sono-world-v15`.
- Owner reports real-device use is currently satisfactory. No outstanding device blocker has been reported.
- Sound character differs from the owner's expectation. Defer sound redesign; this is a creative/content decision for a later iteration, not a release blocker. The owner may create replacement soundtracks with Suno or another tool. Before importing any track, verify the exact plan/track terms for commercial use, redistribution, attribution, ownership and generated-content rights. Do not assume all plans grant identical rights.

## Optional practical checks (only if a real issue appears)
- [ ] Confirm the app has refreshed to SW cache `sono-world-v14` after normal browser update/reopen.
- [ ] If audio is used, note the selected mode (來源錄音 / 電子合成), device/browser, whether playback was interrupted, and whether the issue is sound quality, loop seam, background playback or controls.
- [ ] Confirm offline routes/assets only if offline use is part of the owner's normal workflow.
- [ ] Record any actual UI defect with page, action, expected result and actual result. Do not repeat tests that already work without a reason.

## Audio future-work boundary
- Keep current six CC0 source recordings and their attribution/provenance records intact until a replacement is approved.
- Do not spend more rounds polishing procedural synthesis just to approximate the owner's desired sound.
- Future audio refresh should be a separate, track-by-track production task: choose sound direction, create/obtain source tracks, verify rights, prepare loop edits and fades, check loudness and loop seams, update credits and cache version, then test listening quality.
- If using Suno or another generator, check the exact subscription tier and the terms applicable on the date each track is generated. Keep proof of the applicable terms and generation date with the asset record.

## Device context to record if needed
- Device model, OS version, browser version.
- App URL and observed Service Worker cache version.
- Page/feature and reproduction steps.
- Console/network error if available.
- Audio mode and engine diagnostic only when investigating playback.

## Release / maintenance rule
Do not hold routine app maintenance hostage to subjective audio redesign. Fix reproducible functional defects directly, run the relevant automated checks, update `docs/HANDOVER.md` and this file, then push. Avoid unnecessary manual approval gates.


## Brand update acceptance (2026-12-29)
- [x] Favicon and PWA install icon use ringed-planet Icon A (2.1.1: all PNG icons re-rendered from assets/sono-icon.svg; manifest has 192/512 any + 512 maskable).
- [ ] Confirm homepage hero reads SONO on the first line and WORLD beneath, with both lines visually aligned, at mobile and desktop widths.
- [ ] Confirm normal Service Worker update reaches cache `sono-world-v15` without interrupting an active session.
- [x] Apple touch icon (180) and favicons (32/16) re-rendered from Icon A in 2.1.1. A separately packaged Android/Play store raster icon set is still out of scope until a Play release is prepared.
