#!/usr/bin/env node
'use strict';
// Pure-Node consistency gate & static fallback menu synchronizer for AlloFlow Packets (2026-12-18).
// Reads TOP_MENU_GROUPS directly from packets-page.js (single source of truth).
// Usage:
//   node dev-tools/check_packets_consistency.cjs --check
//   node dev-tools/check_packets_consistency.cjs --sync-menus
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');

function escHtml(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function unescHtml(v) {
  return String(v == null ? '' : v)
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function loadTopMenuGroups(rootDir) {
  const src = fs.readFileSync(path.join(rootDir || ROOT, 'packets-page.js'), 'utf8');
  const start = src.indexOf('var TOP_MENU_GROUPS = [');
  if (start < 0) throw new Error('TOP_MENU_GROUPS not found in packets-page.js');
  const end = src.indexOf('\n  ];', start);
  if (end < 0) throw new Error('TOP_MENU_GROUPS closing delimiter not found in packets-page.js');
  const snippet = src.slice(start, end + '\n  ];'.length) + '\nTOP_MENU_GROUPS;';
  const groups = vm.runInNewContext(snippet, Object.create(null), { filename: 'packets-page.js' });
  if (!Array.isArray(groups) || !groups.length) throw new Error('TOP_MENU_GROUPS is empty or invalid');
  return groups;
}

function renderCanonicalMenuInner(groups, pageName, indent, navIndex) {
  const pad = indent || '      ';
  const groupPad = pad + '  ';
  const itemPad = groupPad + '  ';
  const active = String(pageName || '').toLowerCase();
  const lines = [];
  groups.forEach((grp, groupIndex) => {
    const id = 'top-menu-g' + (navIndex ? navIndex + '-' : '') + (groupIndex + 1);
    lines.push(`${groupPad}<div class="top-menu-group" role="group" aria-labelledby="${id}">`);
    lines.push(`${itemPad}<span class="top-menu-label" id="${id}">${escHtml(grp.label)}</span>`);
    grp.links.forEach(([href, label]) => {
      const cur = href.toLowerCase() === active ? ' aria-current="page"' : '';
      lines.push(`${itemPad}<a href="${escHtml(href)}"${cur}>${escHtml(label)}</a>`);
    });
    lines.push(`${groupPad}</div>`);
  });
  return '\n' + lines.join('\n') + '\n' + pad;
}

function expectedMenuPairs(groups) {
  const pairs = [];
  groups.forEach((grp) => {
    grp.links.forEach(([href, label]) => pairs.push({ group: grp.label, href, label }));
  });
  return pairs;
}

function extractNavPairs(navInner) {
  const out = [];
  const groupRe = /<div\b[^>]*class="[^"]*\btop-menu-group\b[^"]*"[^>]*>([\s\S]*?)<\/div>/gi;
  let gm;
  while ((gm = groupRe.exec(navInner)) !== null) {
    const body = gm[1];
    const lblMatch = body.match(/<span\b[^>]*class="[^"]*\btop-menu-label\b[^"]*"[^>]*>([\s\S]*?)<\/span>/i);
    const group = lblMatch ? unescHtml(lblMatch[1].replace(/<[^>]+>/g, '').trim()) : '';
    const aRe = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
    let am;
    while ((am = aRe.exec(body)) !== null) {
      const attrs = am[1];
      const hrefM = attrs.match(/\bhref\s*=\s*["']([^"']*)["']/i);
      const isCurrent = /\baria-current\s*=\s*["']page["']/i.test(attrs);
      const label = unescHtml(am[2].replace(/<[^>]+>/g, '').trim());
      out.push({ group, href: hrefM ? unescHtml(hrefM[1]) : '', label, isCurrent });
    }
  }
  return out;
}

function auditHtml(html, pageName, opts) {
  const options = opts || {};
  const rootDir = options.rootDir || ROOT;
  const groups = options.groups || loadTopMenuGroups(rootDir);
  const errors = [];

  // 1. Meta CSP required
  const hasCsp =
    /<meta[^>]*http-equiv\s*=\s*["']Content-Security-Policy["'][^>]*content\s*=\s*["'][^"']+["'][^>]*>/i.test(html) ||
    /<meta[^>]*content\s*=\s*["'][^"']+["'][^>]*http-equiv\s*=\s*["']Content-Security-Policy["'][^>]*>/i.test(html);
  if (!hasCsp) errors.push(`${pageName}: missing <meta http-equiv="Content-Security-Policy">`);

  // Strip comments while preserving line numbers
  const noComments = html.replace(/<!--[\s\S]*?-->/g, (s) => s.replace(/[^\r\n]/g, ' '));

  // 2. Zero inline non-JSON <script> tags
  const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let sm;
  while ((sm = scriptRe.exec(noComments)) !== null) {
    const attrs = sm[1];
    const body = sm[2].trim();
    const ln = noComments.slice(0, sm.index).split(/\r?\n/).length;
    if (!/\bsrc\s*=/i.test(attrs) && body.length > 0) {
      const typeM = attrs.match(/\btype\s*=\s*["']([^"']+)["']/i);
      const t = typeM ? typeM[1].toLowerCase() : 'js';
      if (t !== 'application/json' && t !== 'application/ld+json') {
        errors.push(`${pageName}:${ln}: inline <script> tag not allowed`);
      }
    }
  }

  // 3. Zero inline on*= attributes
  noComments.split(/\r?\n/).forEach((line, idx) => {
    if (/<[a-z][a-z0-9-]*\b[^>]*\son[a-z]+\s*=/i.test(line)) {
      errors.push(`${pageName}:${idx + 1}: inline event handler attribute not allowed`);
    }
  });

  // 4. Zero broken local <script src>, <link href>, <img src>, <a href>
  noComments.split(/\r?\n/).forEach((line, idx) => {
    const refRe = /<(script|link|img|a)\b[^>]*?\s(src|href)\s*=\s*["']([^"']*)["']/gi;
    let rm;
    while ((rm = refRe.exec(line)) !== null) {
      const raw = rm[3].trim();
      if (!raw || raw.startsWith('#') || raw === './' || /^(?:https?:|mailto:|tel:|data:|blob:)/i.test(raw)) continue;
      if (/^javascript:/i.test(raw)) {
        errors.push(`${pageName}:${idx + 1}: javascript: URL not allowed (${raw})`);
        continue;
      }
      if (raw.includes('${') || raw.includes('{{')) continue;
      const clean = raw.split('#')[0].split('?')[0].replace(/^\.\//, '');
      if (!clean || clean.startsWith('math-studio/')) continue;
      const target = path.resolve(rootDir, clean);
      if (!fs.existsSync(target)) {
        errors.push(`${pageName}:${idx + 1}: missing local target "${raw}"`);
      }
    }
  });

  // 5. Zero eager packets_di_audio_bank.js loads on packets-*-teach.html
  if (/^packets-.*-teach\.html$/i.test(pageName)) {
    if (/<script\b[^>]*\bsrc\s*=\s*["'](?:\.\/)?packets_di_audio_bank\.js(?:\?[^"']*)?["']/i.test(noComments)) {
      errors.push(`${pageName}: eager <script src="packets_di_audio_bank.js"> is forbidden (use lazy shards)`);
    }
  }

  // 6. Static <details class="top-menu"><nav aria-label="Other Packets tools"> matches TOP_MENU_GROUPS
  const expected = expectedMenuPairs(groups);
  const menuRe = /<details\b[^>]*\bclass\s*=\s*["'][^"']*\btop-menu\b[^"']*["'][^>]*>[\s\S]*?<nav\b([^>]*)>([\s\S]*?)<\/nav>[\s\S]*?<\/details>/gi;
  let mm;
  while ((mm = menuRe.exec(noComments)) !== null) {
    const navAttrs = mm[1];
    if (/\bdata-static-menu\b/i.test(navAttrs)) continue;
    if (!/aria-label\s*=\s*["']Other Packets tools["']/i.test(navAttrs)) continue;
    const actual = extractNavPairs(mm[2]);
    if (actual.length !== expected.length) {
      errors.push(`${pageName}: static top-menu has ${actual.length} links, expected ${expected.length}`);
      continue;
    }
    const ownInMenu = expected.some((p) => p.href.toLowerCase() === pageName.toLowerCase());
    let mismatch = '';
    for (let i = 0; i < expected.length; i++) {
      const e = expected[i];
      const a = actual[i];
      const wantCur = ownInMenu && e.href.toLowerCase() === pageName.toLowerCase();
      if (a.group !== e.group || a.href !== e.href || a.label !== e.label || a.isCurrent !== wantCur) {
        mismatch = `index ${i}: got (${a.group} | ${a.href} | ${a.label} | current=${a.isCurrent}), expected (${e.group} | ${e.href} | ${e.label} | current=${wantCur})`;
        break;
      }
    }
    if (mismatch) errors.push(`${pageName}: static top-menu out of sync (${mismatch})`);
  }

  return errors;
}

function listPacketsHtml(rootDir) {
  return fs.readdirSync(rootDir || ROOT)
    .filter((f) => /^packets.*\.html$/i.test(f) && fs.statSync(path.join(rootDir || ROOT, f)).isFile())
    .sort();
}

function auditRepo(rootDir) {
  const dir = rootDir || ROOT;
  const groups = loadTopMenuGroups(dir);
  const pages = listPacketsHtml(dir);
  const errors = [];
  for (const page of pages) {
    const html = fs.readFileSync(path.join(dir, page), 'utf8');
    errors.push(...auditHtml(html, page, { rootDir: dir, groups }));
  }
  return { pages: pages.length, errors };
}

function syncMenus(rootDir) {
  const dir = rootDir || ROOT;
  const groups = loadTopMenuGroups(dir);
  const pages = listPacketsHtml(dir);
  const updated = [];
  const menuRe = /(<details\b[^>]*\bclass\s*=\s*["'][^"']*\btop-menu\b[^"']*["'][^>]*>[\s\S]*?<nav\b[^>]*aria-label\s*=\s*["']Other Packets tools["'][^>]*>)([\s\S]*?)([ \t]*<\/nav>)/gi;

  for (const page of pages) {
    const full = path.join(dir, page);
    const html = fs.readFileSync(full, 'utf8');
    let navIndex = 0;
    const next = html.replace(menuRe, (match, openTag, _inner, closeTag) => {
      if (/\bdata-static-menu\b/i.test(openTag)) return match;
      // The renderer supplies the closing indent. Derive it from the opening tag so a second sync is a no-op.
      const nav = openTag.match(/\n([ \t]*)<nav\b/i);
      const inner = renderCanonicalMenuInner(groups, page, nav && nav[1], navIndex++);
      return openTag + inner + closeTag.trimStart();
    });
    if (next !== html) {
      fs.writeFileSync(full, next, 'utf8');
      updated.push(page);
    }
  }
  return { scanned: pages.length, updated };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--sync-menus')) {
    const res = syncMenus(ROOT);
    console.log(`Synced static top-menus: ${res.updated.length} updated out of ${res.scanned} packets*.html pages.`);
    if (res.updated.length) console.log(res.updated.join('\n'));
  }
  if (args.includes('--check') || !args.length) {
    const res = auditRepo(ROOT);
    if (res.errors.length) {
      console.error(`Packets consistency check FAILED (${res.errors.length} issue(s) across ${res.pages} pages):`);
      res.errors.forEach((e) => console.error('  - ' + e));
      process.exit(1);
    }
    console.log(`Packets consistency check OK (${res.pages} pages, 0 errors).`);
  }
}

module.exports = {
  loadTopMenuGroups,
  renderCanonicalMenuInner,
  auditHtml,
  auditRepo,
  syncMenus,
};
