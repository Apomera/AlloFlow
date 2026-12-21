# Disabled Puppeteer stub

This private first-party package replaces `puppeteer` inside the AlloFlow MCP runtime so `@daisy/ace-axe-runner-puppeteer` does not install `puppeteer-core`, `chromium-bidi`, `devtools-protocol`, `@puppeteer/browsers`, or `zod` (~25.9 MB uncompressed).

Supported EPUB accessibility checks run through `remediation_ace_playwright_runner.cjs`, which implements Ace's runner contract (`{ setTimeout, concurrency, launch, close, run }`) directly on top of the existing bundled `playwright` runtime while enforcing `DOCUMENT_CSP`, `offline: true`, `serviceWorkers: 'block'`, `O_NOFOLLOW`, `containedFile`, and bounded document/script byte caps.

Any accidental attempt to invoke upstream `puppeteer` fails closed with `ALLOFLOW_PUPPETEER_DISABLED`.
