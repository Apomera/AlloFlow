'use strict';

// Fail-closed replacement for Puppeteer inside the AlloFlow MCP runtime.
// EPUB accessibility checks via Ace run through remediation_ace_playwright_runner.cjs
// on the already-bundled Playwright runtime, eliminating Puppeteer (~25.9 MB).
// Any accidental fallback into upstream Puppeteer must fail before browser/network I/O.
function disabledPuppeteer() {
  const error = new Error('Puppeteer is disabled in the AlloFlow MCP runtime. Use remediation_ace_playwright_runner.cjs (Playwright).');
  error.code = 'ALLOFLOW_PUPPETEER_DISABLED';
  throw error;
}

module.exports = {
  launch: async function launch() { disabledPuppeteer(); },
  connect: async function connect() { disabledPuppeteer(); },
  executablePath: function executablePath() { disabledPuppeteer(); },
  defaultArgs: function defaultArgs() { disabledPuppeteer(); },
  __alloflowDisabled: true,
};
