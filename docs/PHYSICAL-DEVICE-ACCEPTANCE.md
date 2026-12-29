# SONO WORLD 2.1 — Physical Device Acceptance

Status: implementation branch only. The current production Pages URL still serves `main` and does **not** contain this 2.1 branch. A separate HTTPS preview origin must be prepared before physical testing; do not use the production URL as evidence for 2.1. Do not merge to `main` or replace the production deployment just to obtain a test URL.

## Android Chrome

- [ ] Open the live HTTPS site and wait for the Service Worker to become ready.
- [ ] Open AMBIENCE, play OCEAN DREAM, then navigate to WALLPAPERS and MY SPACE. Audio must continue without restarting.
- [ ] Lock the screen and leave playback running for at least 3 minutes.
- [ ] Use the lock-screen pause control; confirm audio pauses.
- [ ] Use the lock-screen play control; confirm the same scene resumes.
- [ ] Switch to another ambience scene. Confirm the old source fades out before the new source fades in; no overlapping tracks.
- [ ] Set a short sleep timer. Confirm the track fades out over approximately 30 seconds and stops.
- [ ] Confirm volume, selected scene, and sleep countdown remain consistent while navigating the five tabs.
- [ ] Load the site once while online, then enable airplane mode. Confirm cached routes, the audio manifest, and all six audio files remain available.

## iOS Safari

- [ ] Record the exact iOS version and Safari version.
- [ ] Test on iOS 18.4 or later for Ogg Opus playback. WebKit added Ogg Opus support in Safari 18.4 ([official WebKit release notes](https://webkit.org/blog/16574/webkit-features-in-safari-18-4/)); older iOS versions may not decode these files.
- [ ] Repeat play, scene switch, lock-screen pause/resume, 3-minute background playback, and sleep-timer checks.
- [ ] If the device cannot decode Ogg Opus, stop and report the exact iOS/Safari version. Do not silently substitute another codec or container; agree on the compatibility format first.

## Evidence to record

- Device model, OS version, browser version, date/time.
- Pass/fail for each checkbox.
- Any playback interruptions, lock-screen control failures, failed network requests, console errors, or offline cache misses.
- Do not mark unsupported browser behavior as passed merely because `canPlayType()` returns a value. The test must actually play a local Opus asset.

## Release rule

Automated Chromium tests are not a substitute for real Android lock-screen testing or iOS Safari codec testing. First provide an isolated HTTPS preview origin for this branch; then record the device evidence. Keep the branch unmerged and the production site unchanged until the relevant physical-device checks have been completed and reviewed.
