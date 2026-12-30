'use strict';

/**
 * Hardened Playwright-backed Axe runner for Ace by DAISY (@daisy/ace-cli).
 * Replaces @daisy/ace-axe-runner-puppeteer inside remediation_ace_worker.cjs so
 * the MCPB runtime ships Playwright only (dropping ~25.9 MB of Puppeteer deps)
 * while preserving sandboxed Chromium, strict offline routing, DOCUMENT_CSP,
 * realpath containment, O_NOFOLLOW reads, and bounded file/script sizes.
 */

const fs = require('node:fs');
const path = require('node:path');
const { fileURLToPath } = require('node:url');
const { containedFile, DOCUMENT_CSP } = require('./remediation_ace_browser.cjs');

const ALLOWED_FILE_TYPES = new Set(['document', 'stylesheet', 'image', 'font']);
const MAX_DOC_BYTES = 32 * 1024 * 1024;
const MAX_SCRIPT_BYTES = 16 * 1024 * 1024;
const UNSAFE_ARG_RE = /^(?:--no-sandbox|--disable-.*sandbox|--single-process|--no-zygote|--disable-web-security|--allow-file-access-from-files|--allow-running-insecure-content|--disable-site-isolation-trials|--disable-features|--proxy-server|--proxy-pac-url|--host-resolver-rules|--remote-debugging-port|--remote-debugging-pipe|--load-extension|--disable-extensions-except|--user-data-dir|--js-flags)(?:=|$)/i;

function sanitizeArgs(rawArgs) {
  return (Array.isArray(rawArgs) ? rawArgs : []).filter((arg) => typeof arg === 'string' && !UNSAFE_ARG_RE.test(arg));
}

function contentTypeForFile(filePath, resourceType) {
  const lower = String(filePath || '').toLowerCase();
  if (/\.html?$/.test(lower)) return 'text/html';
  if (/\.xhtml$/.test(lower)) return 'application/xhtml+xml';
  if (/\.svg$/.test(lower)) return 'image/svg+xml';
  if (/\.css$/.test(lower)) return 'text/css';
  if (/\.png$/.test(lower)) return 'image/png';
  if (/\.jpe?g$/.test(lower)) return 'image/jpeg';
  if (/\.gif$/.test(lower)) return 'image/gif';
  if (/\.webp$/.test(lower)) return 'image/webp';
  if (/\.avif$/.test(lower)) return 'image/avif';
  if (/\.woff2$/.test(lower)) return 'font/woff2';
  if (/\.woff$/.test(lower)) return 'font/woff';
  if (/\.(?:ttf|otf)$/.test(lower)) return 'font/sfnt';
  if (resourceType === 'stylesheet') return 'text/css';
  if (resourceType === 'document') return 'application/xhtml+xml';
  return 'application/octet-stream';
}

function makeAllowedChecker(epubRoot) {
  const realRoot = fs.realpathSync(epubRoot);
  return function allowed(value, type) {
    try {
      const url = new URL(value);
      if (url.protocol === 'file:') {
        if (!ALLOWED_FILE_TYPES.has(String(type || '').toLowerCase())) return false;
        return !url.hostname && !!containedFile(realRoot, fileURLToPath(url));
      }
      if (value === 'about:blank') return true;
      // Only passive raster data images are needed by supported EPUB content.
      return type === 'image' && /^data:image\/(?:png|jpeg|jpg|gif|webp|avif);base64,[A-Za-z0-9+/=]+$/i.test(value);
    } catch (_) {
      return false;
    }
  };
}

function readContainedFileBounded(root, candidate, maxBytes, label) {
  const file = containedFile(root, candidate);
  if (!file) throw new Error(label + ' escaped its allowed root.');
  const fd = fs.openSync(file, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const stat = fs.fstatSync(fd);
    if (!stat.isFile() || stat.size > maxBytes) {
      throw new Error(label + ' is not a valid bounded regular file.');
    }
    return { file, buffer: fs.readFileSync(fd) };
  } finally {
    fs.closeSync(fd);
  }
}

function parsePositiveInt(val, fallback) {
  const n = parseInt(val, 10);
  return Number.isSafeInteger(n) && n > 0 ? n : fallback;
}

function resolvePlaywright(config) {
  if (config && config.playwright && config.playwright.chromium) return config.playwright;
  const searchPaths = [];
  if (config && config.trustedScriptRoot) searchPaths.push(config.trustedScriptRoot, path.dirname(config.trustedScriptRoot));
  searchPaths.push(__dirname, path.join(__dirname, '..'), path.join(__dirname, 'runtime'));
  for (const pkg of ['playwright-core', 'playwright', '@playwright/test']) {
    try {
      const resolved = require.resolve(pkg, { paths: searchPaths });
      const mod = require(resolved);
      if (mod && mod.chromium) return mod;
    } catch (_) {}
  }
  throw new Error('Playwright runtime (playwright-core or playwright) could not be resolved for Ace runner.');
}

function createRunner(initialConfig = {}) {
  let config = { ...initialConfig };
  let browser = null;
  let cliTimeoutExtension = undefined;
  const defaultInitialTimeout = parsePositiveInt(process.env.ACE_TIMEOUT_INITIAL, 30000);
  const defaultExtensionTimeout = parsePositiveInt(process.env.ACE_TIMEOUT_EXTENSION, 240000);

  const runner = {
    concurrency: 1,

    configure(nextConfig = {}) {
      config = { ...config, ...nextConfig };
    },

    setTimeout(ms) {
      const n = parseInt(ms, 10);
      if (Number.isSafeInteger(n) && n > 0) cliTimeoutExtension = n;
    },

    async launch(launchOptions = {}) {
      if (!config.epubRoot || !config.trustedScriptRoot) {
        throw new Error('Ace Playwright runner requires epubRoot and trustedScriptRoot before launch.');
      }
      if (browser) {
        try { await browser.close(); } catch (_) {}
        browser = null;
      }
      const playwright = resolvePlaywright(config);
      const args = sanitizeArgs(launchOptions.args || config.args || []);
      const execPath = launchOptions.executablePath
        || config.executablePath
        || process.env.ALLOFLOW_MCP_CHROMIUM_PATH
        || process.env.PUPPETEER_EXECUTABLE_PATH
        || undefined;
      const timeout = parsePositiveInt(launchOptions.timeout, defaultInitialTimeout);
      const opts = { headless: true, args, timeout };
      if (execPath) opts.executablePath = execPath;
      browser = await playwright.chromium.launch(opts);
      return browser;
    },

    async close() {
      const active = browser;
      browser = null;
      if (active) await active.close();
    },

    async run(url, scripts = [], scriptContents = []) {
      if (!browser) throw new Error('Ace Playwright runner has not been launched.');
      const realEpubRoot = fs.realpathSync(config.epubRoot);
      const realScriptRoot = fs.realpathSync(config.trustedScriptRoot);
      const allowed = makeAllowedChecker(realEpubRoot);
      if (!allowed(url, 'document')) {
        throw new Error('Ace target URL denied by containment policy.');
      }
      const execTimeout = cliTimeoutExtension || defaultExtensionTimeout;
      const navTimeout = defaultInitialTimeout;

      const context = await browser.newContext({
        offline: true,
        serviceWorkers: 'block',
        javaScriptEnabled: true,
        bypassCSP: false,
        acceptDownloads: false,
      });
      await context.route('**/*', async (route) => {
        const req = route.request();
        const reqUrl = req.url();
        const resourceType = req.resourceType();
        if (!allowed(reqUrl, resourceType)) {
          await route.abort('blockedbyclient').catch(() => {});
          return;
        }
        if (/^file:/i.test(reqUrl)) {
          try {
            const { file, buffer } = readContainedFileBounded(realEpubRoot, fileURLToPath(reqUrl), MAX_DOC_BYTES, 'Ace resource');
            const headers = { 'X-Content-Type-Options': 'nosniff' };
            if (resourceType === 'document' || resourceType === 'subdocument' || /\.svg$/i.test(file)) {
              headers['Content-Security-Policy'] = DOCUMENT_CSP;
            }
            await route.fulfill({
              status: 200,
              contentType: contentTypeForFile(file, resourceType),
              headers,
              body: buffer,
            });
          } catch (_) {
            await route.abort('blockedbyclient').catch(() => {});
          }
          return;
        }
        await route.continue().catch(() => {});
      });

      const page = await context.newPage();
      let timeoutHandle = null;
      try {
        await page.goto(url, { waitUntil: 'load', timeout: navTimeout });

        // Inject trusted Ace scripts through CDP page.evaluate so document CSP remains enforced
        // against EPUB scripts while Ace/Axe code and timers execute cleanly.
        const injectSource = async (source) => {
          if (typeof source !== 'string' || source.length > MAX_SCRIPT_BYTES) {
            throw new Error('Ace audit script exceeds size limit or is invalid.');
          }
          await page.evaluate(source);
          await page.evaluate(() => {
            const element = document.createElement('script');
            element.setAttribute('data-ace', '');
            (document.head || document.documentElement).appendChild(element);
          });
        };

        for (const content of Array.isArray(scriptContents) ? scriptContents : []) {
          await injectSource(content);
        }
        for (const scriptPath of Array.isArray(scripts) ? scripts : []) {
          const { buffer } = readContainedFileBounded(realScriptRoot, scriptPath, MAX_SCRIPT_BYTES, 'Ace audit script');
          await injectSource(buffer.toString('utf8'));
        }

        const runPromise = page.evaluate(() => new Promise((resolve, reject) => {
          try {
            window.tryAceAxe = () => {
              if (!window.daisy || !window.daisy.ace || !window.daisy.ace.run || !window.daisy.ace.createReport || !window.axe) {
                window.tryAceAxeN += 1;
                if (window.tryAceAxeN < 15) {
                  setTimeout(window.tryAceAxe, 400);
                  return;
                }
                reject(new Error('window.tryAceAxe ' + window.tryAceAxeN));
                return;
              }
              window.daisy.ace.run((err, res) => {
                if (err) { reject(err); return; }
                resolve(res);
              });
            };
            window.tryAceAxeN = 0;
            window.tryAceAxe();
          } catch (exc) {
            reject(exc);
          }
        }));
        // Attach a passive handler so if timeoutPromise wins and finally closes the page,
        // the abandoned page.evaluate rejection never surfaces as an UnhandledPromiseRejection.
        runPromise.catch(() => {});
        const timeoutPromise = new Promise((_resolve, reject) => {
          timeoutHandle = setTimeout(() => reject(new Error(`Timeout :( ${execTimeout}ms`)), execTimeout);
          if (typeof timeoutHandle.unref === 'function') timeoutHandle.unref();
        });
        return await Promise.race([runPromise, timeoutPromise]);
      } finally {
        if (timeoutHandle) clearTimeout(timeoutHandle);
        await page.close().catch(() => {});
        await context.close().catch(() => {});
      }
    },
  };

  return runner;
}

const defaultRunner = createRunner();

module.exports = Object.assign(defaultRunner, {
  createRunner,
  _internals: {
    sanitizeArgs,
    makeAllowedChecker,
    readContainedFileBounded,
    contentTypeForFile,
    DOCUMENT_CSP,
    MAX_DOC_BYTES,
    MAX_SCRIPT_BYTES,
  },
});
