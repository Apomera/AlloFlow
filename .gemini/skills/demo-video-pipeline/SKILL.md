---
name: demo-video-pipeline
description: Record crisp 1080p full-screen AlloFlow product demo videos with Playwright, generate matched Gemini TTS (Aoede) voiceover in Gemini Canvas (zero API key), auto-sync scene durations, loudness-normalize to -16 LUFS, generate WebVTT captions & poster JPEGs, and publish to media/demos/ without violating Cloudflare Pages' 25 MiB cap or desktop mirror rules.
---

# AlloFlow 1080p Demo Video Pipeline (Playwright + Gemini Canvas TTS)

Use this workflow whenever recording new narrated product walkthroughs for `index.html`, `manuals.html`, `students.html`, or other marketing/documentation pages.

## Core Architecture & Constraints
- **Capture engine:** Headless Playwright (`node_modules/playwright`) at `1920×1080` (`recordVideo: { size: { width: 1920, height: 1080 } }`), injecting a smooth eased cursor + click-ripple overlay. Works completely in the background regardless of the user's window size.
- **Zero-API-key narration:** Generate per-scene 24 kHz mono PCM16 voiceover clips (`voiceName: "Aoede"`) via a compact React Canvas app inside the user's signed-in Gemini Canvas tab (`gemini-2.5-flash-preview-tts`, same workflow as `Phoneme app.txt`). Because Gemini renders Canvas previews in a cross-origin `scf.usercontent.goog` iframe, the user clicks **Generate** and **Download JSON** in the browser pane.
- **Self-hosted location:** Always save published videos in `media/demos/` at the repo root (covered by `!media/demos/*.mp4` in `.gitignore`). **NEVER** mirror `.mp4` files into `desktop/web-app/public/` or `desktop/app-build/` (violates `tests/qr_student_shell.test.js` and bloats Electron builds).
- **Cloudflare Pages cap:** Every `.mp4` MUST stay well under `25 MiB` (target `3–16 MB` via `libx264 -crf 21..22 -pix_fmt yuv420p -r 30 -movflags +faststart` + `aac 128k`). Verify with `node dev-tools/check_pages_publish.cjs`.

## Step-by-Step Procedure

### 1. Probe UI Selectors First
Before recording, run a quick 10-second Playwright probe against `https://alloflow-cdn.pages.dev/app/` (or the target `packets-*.html` page) to verify exact button labels/selectors and dismiss any first-run overlays (`localStorage.setItem('allo_help_onboarded', 'true')`, `localStorage.setItem('allo_tour_dismissed', 'true')`).
- For pre-loaded full lessons, use `https://alloflow-cdn.pages.dev/app/?lesson=water_cycle_grade6` and click `Load in AlloFlow`.
- For standalone offline Packet student gameplay, click `#quick-make` (or `#next-1` / `#next-2`) → wait for `#save` → capture the downloaded `.html` → open `file:///...` directly in Playwright for zero-chrome full-screen gameplay!

### 2. Record Silent 1080p Master + Keyframes + Timestamps
- Record `trimStartSec` right after initial boot completes so `ffmpeg -ss <trimStartSec>` removes the loading spinner.
- Record `rawStartSec` / `rawEndSec` for every scene into `narration_segments.json`, along with `narration` text and keyframe PNGs in `keyframes/`.
- **Always visually inspect keyframes** with `read_file` before narrating to catch missed clicks, closed dropdowns (e.g., `<summary>` Switch maker), or stray modals!

### 3. Generate Matched Gemini TTS Narration (Zero API Key)
- Stage a compact React Canvas app in `<Artifact Directory Path>/browser_sandbox/references/` that loops over the scene list calling:
  `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=`
  with `voiceName: 'Aoede'`, wraps PCM16 to WAV (or exports raw PCM16 base64), and downloads one JSON file.
- Have the browser subagent open `https://gemini.google.com/app` (`Gemini · Hydrogen` + **Canvas** mode), paste the staged code, wait for Preview, and hand off to the user for the 2 clicks (**Generate** → **Download JSON**).

### 4. Auto-Sync Scene Durations, Normalize (`-16 LUFS`), & QC
For each scene `i`:
1. Measure exact WAV duration via `ffprobe`.
2. Target segment duration = `0.25s` lead-in + `audioDur` + `0.55s` tail pause.
3. If `targetAudioDur > vDur`, hold the last frame cleanly with `tpad=stop_mode=clone:stop_duration=<pad>` so narration NEVER overlaps the next scene.
4. If `vDur - targetAudioDur > 3.5s`, gently speed up silent visual transitions (`setpts`, max `1.35×`).
5. Concatenate all segments, apply `-af loudnorm=I=-16:TP=-1.5:LRA=11` with `-c:v copy -c:a aac -b:a 128k -ar 48000 -ac 2 -movflags +faststart`.
6. Generate matching `.vtt` closed captions (`WEBVTT`) and a 1280×720 `.jpg` poster thumbnail (`ffmpeg -i keyframe.png -vf scale=1280:720 -q:v 4`).
7. Run `ffprobe` + `ffmpeg -af volumedetect` on every clip and final MP4 to verify zero clipping (`max < -0.5 dB`), consistent loudness (`-18` to `-21 dB` mean), `1920x1080 yuv420p`, and `48 kHz stereo AAC`.

### 5. Wire Into Site & Verify
- Embed in `index.html`, `manuals.html`, or `students.html` using native `<video controls playsinline preload="none" poster="media/demos/<slug>.jpg">` + `<track kind="captions" src="media/demos/<slug>.vtt" srclang="en" label="English" default>`. (CSP already allows `media-src 'self' data: blob:;`.)
- Verify in Playwright: zero console/CSP errors, `readyState >= 1`, `videoWidth === 1920`, `textTracks.length === 1`.
- Verify `node dev-tools/check_pages_publish.cjs` returns `errors: []`.

## Backlog of Manual-Focused Videos to Record Next
- **Already captured as silent 1080p masters (ready for narration when TTS quota resets):**
  - Visual Math Manipulatives & Mini-STEM Labs (`demo_video_stem/`)
  - Offline AAC Boards & Executive Function / UDL Toolkits (`demo_video_aac/`)
  - Main App Reading Library (2,914 books) & 147 STEAM Labs (`demo_video_learn_tools/`)
  - Professional & Specialist Tools (BehaviorLens, Document Accessibility) + Teach Live (`demo_video_professional/`)
- **Good future manual-specific walkthroughs:**
  - *IT & Privacy Verification Walkthrough* (`for-districts.html#allowlist` + `packets-it.html`)
  - *Document Accessibility Remediation End-to-End* (PDF audit → fix → accessible export)
  - *Family Home Carryover & Bilingual Reading* (`Family` launch path + bilingual glossary/read-along)
