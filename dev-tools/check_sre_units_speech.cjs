#!/usr/bin/env node
'use strict';

// Real-browser check of how AlloFlow speaks units and upright letters (Speech Rule Engine, local assets only).

const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
};

function serveFile(req, res) {
  const pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
  if (pathname === '/sre-smoke.html') {
    res.writeHead(200, { 'content-type': MIME['.html'] });
    res.end('<!doctype html><meta charset="utf-8"><script src="/sre_loader.js"></script>');
    return;
  }
  // ALLO_SRE_LOADER serves another copy of the loader (a before/after run).
  const candidate = pathname === '/sre_loader.js' && process.env.ALLO_SRE_LOADER ? path.resolve(process.env.ALLO_SRE_LOADER) : path.resolve(ROOT, '.' + pathname);
  const relative = path.relative(ROOT, candidate);
  if (candidate !== path.resolve(process.env.ALLO_SRE_LOADER || ROOT) && (relative.startsWith('..') || path.isAbsolute(relative))) {
    res.writeHead(403);
    res.end('forbidden');
    return;
  }
  fs.readFile(candidate, (error, bytes) => {
    if (error) {
      res.writeHead(error.code === 'ENOENT' ? 404 : 500);
      res.end(error.message);
      return;
    }
    res.writeHead(200, {
      'content-type': MIME[path.extname(candidate)] || 'application/octet-stream',
      'cache-control': 'no-store',
    });
    res.end(bytes);
  });
}

async function launchBrowser() {
  try {
    return await chromium.launch({ headless: true });
  } catch (bundledError) {
    const candidates = [
      'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
      'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    ];
    for (const executablePath of candidates) {
      if (!fs.existsSync(executablePath)) continue;
      try { return await chromium.launch({ headless: true, executablePath }); }
      catch (_) {}
    }
    throw bundledError;
  }
}


// (2026-12-16, Aaron; Roux physics papers) Upright tokens must not be spoken as "normal": units after a number speak as
// units, upright Greek capitals and \\mathrm words speak plainly, a leading ~ is "approximately". Run: node dev-tools/check_sre_units_speech.cjs
const CASES = [
  ['< 0.1\\,\\mathrm{V}', 'is less than 0.1 volts'],
  ['\\sim 10^{-2}\\,\\mathrm{s}', /^approximately 10 to the negative 2 power times seconds$/],
  ['0.1\\,\\mathrm{V/cm}', '0.1 volts divided by centimeters'],
  ['5\\,\\mathrm{\\mu s}', /microseconds/],
  ['780\\,\\mathrm{nm}', '780 nanometers'],
  ['\\Delta_p = \\omega_p - \\omega_{21}', 'Delta sub p equals omega sub p minus omega sub 21'],
  ['\\Omega_c/(2\\pi) = 5\\,\\mathrm{MHz}', /^Omega sub c divided by 2 pi equals 5 MHz$/],
  ['\\alpha = 71.1\\hbar\\,\\mathrm{MHz/(V/cm)}^2', /h-bar .*MHz divided by .*volts divided by centimeters/],
  ['p_{\\mathrm{T}} > 0.1\\,\\mathrm{GeV}/c', /^p sub T is greater than 0\.1 GeV divided by c$/],
  ['(1 - f_{\\mathrm{LO\\,FSR}})', /f sub LO FSR/],
  ['\\int f(x)\\,\\mathrm{d}x', /d x/],
  ['\\Lambda + \\lambda', /Lambda plus lambda/],
  ['V = IR', /^V equals I R$/],
  ['x \\sim y', /tilde|similar|y/],
  ['\\hat H = 2\\,\\Omega_p\\,|1\\rangle', /Omega sub p/],
  ['5\\,\\Omega', /^5 ohms?$/],
  ['3\\,\\mathrm{m/s}', /^3 meters? per second|^3 meters divided by seconds?$/],
  ['1\\,\\mathrm{V} + 2 + \\mathrm{V}_{dc}', /^1 volts? plus 2 plus V sub d c$/],
  ['|1\\rangle', /^ket 1$/],
  ['|1\\rangle \\leftrightarrow |2\\rangle', /^ket 1 left right arrow ket 2$/],
  ['\\omega_1 |1\\rangle\\langle 1| + \\omega_2 |2\\rangle\\langle 2|', /^omega sub 1 ket 1 bra 1 plus omega sub 2 ket 2 bra 2$/],
  ['\\langle a|b\\rangle', /^bra a ket b$/],
  ['|\\Omega_n|^2', /absolute value of Omega sub n/],
  ['t_r = 8\\%\\tau', /8 percent/],
  ['^{133}\\mathrm{Cs}', /^Cs 133$/],
  ['e^+e^- \\to \\pi^+\\pi^-(\\gamma)', /^e plus e minus right arrow pi plus pi minus open paren gamma close paren$/],
  ['x^2 + y^{-1}', /x squared plus y to the negative 1 power/],
  ['|\\cos\\theta^*|', /cosine of theta star/],
  ['|\\cos\\theta_\\pi^*|', /cosine of theta sub pi star/],
  ['460\\,\\mathrm{fb}^{-1}', /^460 inverse femtobarns$/],
  ['a^* + b', /a star plus b/],
];

async function main() {
  const server = http.createServer(serveFile);
  await new Promise((resolveServer) => server.listen(0, '127.0.0.1', resolveServer));
  const origin = 'http://127.0.0.1:' + server.address().port;
  let browser;
  try {
    browser = await launchBrowser();
    const page = await browser.newPage();
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    await page.goto(origin + '/sre-smoke.html');
    await page.waitForFunction(() => window.AlloMathSpeech && window.AlloMathSpeech.toSpeech);
    const said = await page.evaluate(async (cases) => {
      const out = {};
      for (const tex of cases) out[tex] = await window.AlloMathSpeech.toSpeech(tex, { allowRemoteFallback: false, timeoutMs: 20000, lang: 'English' });
      return out;
    }, CASES.map((c) => c[0]));
    let failed = 0;
    for (const [tex, expected] of CASES) {
      const got = said[tex] || '';
      const ok = expected instanceof RegExp ? expected.test(got) : got === expected;
      if (!ok || /\bnormal\b/.test(got)) { failed++; console.error('FAIL ' + tex + '\n  got      ' + got + '\n  expected ' + expected); }
    }
    assert.equal(pageErrors.length, 0, pageErrors.join('\n'));
    assert.equal(failed, 0, failed + ' case(s) failed');
    console.log('[SRE units] PASS ' + CASES.length + ' cases');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

main().catch((error) => { console.error(error && error.stack || error); process.exit(1); });
