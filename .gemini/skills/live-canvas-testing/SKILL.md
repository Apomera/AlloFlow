---
name: live-canvas-testing
description: Live-test AlloFlow in Gemini Canvas (share.gemini.google / gemini.google.com) and other authenticated Google pages using the built-in browser subagent with user-driven Google sign-in handoff. Use when verifying a Gemini Canvas release link, reproducing Canvas-only boot or runtime errors, or testing authenticated browser flows.
---

# Live Gemini Canvas Testing

Use this workflow whenever you need to test a live Gemini Canvas link (`https://share.gemini.google/...`) or another Google-authenticated page in the built-in browser pane.

## 1. Safe Auth Handoff (Zero Credential Access)

The agent **never** sees, handles, or stores the user's Google password or credentials. Instead, the built-in browser pane holds the user's own session:

1. Invoke the `browser` subagent (`Model: "flash"`) to open the target Canvas URL (e.g., `https://share.gemini.google/<id>`).
2. If the browser pane is not signed in yet, `share.gemini.google` redirects to `accounts.google.com` and the browser subagent pauses with `BLOCKED / AUTH_REQUIRED`.
3. Ask the user to complete Google sign-in directly in the visible browser pane and reply once signed in.
4. Resume the **same** browser subagent via `send_message` using its existing `conversationId` — do **not** spawn a new subagent, so it keeps the authenticated tab open.

## 2. Gemini Canvas Timing & Cross-Origin Iframe Caveats

- **Wait long enough for first paint (15–25 seconds):** Gemini Canvas transpiles the single-file `AlloFlowANTI.txt` into a large `blob:` bundle and loads CDN modules from `alloflow-cdn.pages.dev`. The preview iframe may appear blank dark-navy for several seconds before rendering.
- **Cross-origin iframe boundary (`*.scf.usercontent.goog`):**
  - Gemini Canvas renders the app inside a cross-origin `<iframe src="https://...scf.usercontent.goog/gemini-code-immersive/shim.html">`.
  - The browser subagent **can** open the share link, verify visually via screenshots, and inspect top-level `gemini.google.com` network/console activity.
  - The browser subagent **cannot** pierce the cross-origin `scf.usercontent.goog` iframe to read its internal console or fetch its internal `blob:` scripts.
  - If an error happens only inside a Canvas `blob:https://...scf.usercontent.goog/...` script:
    - First run an AST free-variable scan locally (`node dev-tools/check_free_vars.cjs` or `acorn` + `eslint-scope` on `AlloFlowANTI.txt` and `*_module.js`).
    - Compare against a fresh load of the live share link vs. an edited Canvas draft tab (a stray keystroke or stale Canvas draft in one tab can cause a `ReferenceError` that doesn't exist in the repo).
    - If it still reproduces on a clean paste, ask the user to click the `blob:...:<line>:<col>` link in DevTools Console and paste 5–10 lines around that line.
- **For full DOM + Console inspection:** Test the same view on `https://alloflow.dev/app/` or a local dev server (`localhost`), where there is no cross-origin `scf.usercontent.goog` wrapper and the browser subagent has full DOM/console visibility.

## 3. Cleanliness & Safety Rules

- Leave the browser subagent idle when done (do not kill it mid-flow if follow-up checks on the same Canvas tab are likely).
- Never bypass sign-in, CAPTCHAs, or origin protections.
- Never commit, push, or deploy changes discovered during testing without explicit user authorization.
