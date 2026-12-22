#!/usr/bin/env node
'use strict';

/**
 * AlloFlow Wave 34/38 CLI — Interactive Screen-Reader Speech-Walkthrough Harness.
 *
 * Usage:
 *   node dev-tools/screen_reader_walkthrough.cjs --html <file>
 *     [--out-html <file>] [--out-json <file>]
 *     [--live-axtree] [--at-probe | --nvda-probe] [--json] [--help]
 *
 * Default mode is 100% static/offline (zero Chromium launches). Pass --live-axtree
 * explicitly to run Chromium CDP AXTree dry-run via desktop/mcp/accessibility_tree_speech_dryrun.cjs.
 */

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const Analyzer = require('../desktop/mcp/review_hotspot_analyzer.cjs');

function parseArgs(argv) {
  const out = {
    html: '',
    outHtml: '',
    outJson: '',
    liveAxtree: false,
    atProbe: false,
    nvdaProbe: false,
    asJson: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--html' && argv[i + 1]) out.html = argv[++i];
    else if (a === '--out-html' && argv[i + 1]) out.outHtml = argv[++i];
    else if (a === '--out-json' && argv[i + 1]) out.outJson = argv[++i];
    else if (a === '--live-axtree') out.liveAxtree = true;
    else if (a === '--at-probe') out.atProbe = true;
    else if (a === '--nvda-probe') { out.nvdaProbe = true; out.atProbe = true; }
    else if (a === '--json') out.asJson = true;
    else if (a === '--help' || a === '-h') out.help = true;
    else throw new Error(`Unknown or incomplete argument: ${a}`);
  }
  return out;
}

function assertSafeLocalPath(rawPath, flagName) {
  const s = String(rawPath || '').trim();
  if (!s || s.includes('\0')) throw new Error(`Invalid ${flagName} path.`);
  if (/^(?:file|https?|javascript|data):/i.test(s)) {
    throw new Error(`${flagName} must be a local filesystem path, not a URL.`);
  }
  return path.resolve(s);
}

function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function probeAssistiveTechReadOnly(deps = {}) {
  const platform = deps.platform || process.platform;
  const existsSync = deps.existsSync || fs.existsSync;
  const readdirSync = deps.readdirSync || fs.readdirSync;
  const execFn = deps.execFileSync || execFileSync;

  const detected = [];
  const tryWhich = (binName) => {
    try {
      const cmd = platform === 'win32' ? 'where' : 'which';
      const res = execFn(cmd, [binName], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
        shell: false,
      }).trim();
      if (res) return res.split(/\r?\n/)[0].trim();
    } catch (_) {
      // Expected when binary is not installed
    }
    return '';
  };

  if (platform === 'win32') {
    const nvdaCands = [
      'C:\\Program Files (x86)\\NVDA\\nvda.exe',
      'C:\\Program Files\\NVDA\\nvda.exe',
    ];
    let nvdaPath = nvdaCands.find((c) => existsSync(c)) || '';
    let nvdaSource = nvdaPath ? 'filesystem' : '';
    if (!nvdaPath) {
      const w = tryWhich('nvda');
      if (w) { nvdaPath = w; nvdaSource = 'PATH'; }
    }
    if (nvdaPath) {
      detected.push({ name: 'NVDA', available: true, source: nvdaSource, path: nvdaPath });
    }

    const jawsBase = 'C:\\Program Files\\Freedom Scientific\\JAWS';
    let jawsPath = '';
    if (existsSync(jawsBase)) {
      try {
        const versions = readdirSync(jawsBase).sort().reverse();
        for (const v of versions) {
          const exe = path.win32.join(jawsBase, v, 'jfw.exe');
          if (existsSync(exe)) { jawsPath = exe; break; }
        }
      } catch (_) {}
    }
    let jawsSource = jawsPath ? 'filesystem' : '';
    if (!jawsPath) {
      const w = tryWhich('jfw');
      if (w) { jawsPath = w; jawsSource = 'PATH'; }
    }
    if (jawsPath) {
      detected.push({ name: 'JAWS', available: true, source: jawsSource, path: jawsPath });
    }
  } else if (platform === 'darwin') {
    const voApp = '/System/Library/CoreServices/VoiceOver.app';
    if (existsSync(voApp)) {
      detected.push({ name: 'VoiceOver', available: true, source: 'filesystem', path: voApp });
    } else {
      const w = tryWhich('voiceover');
      if (w) detected.push({ name: 'VoiceOver', available: true, source: 'PATH', path: w });
    }
  } else {
    const orcaPath = existsSync('/usr/bin/orca') ? '/usr/bin/orca' : tryWhich('orca');
    if (orcaPath) {
      detected.push({
        name: 'Orca',
        available: true,
        source: existsSync('/usr/bin/orca') ? 'filesystem' : 'PATH',
        path: orcaPath,
      });
    }
  }

  const nvdaHit = detected.find((d) => d.name === 'NVDA') || null;
  if (detected.length > 0) {
    const primary = nvdaHit || detected[0];
    return {
      platform,
      nvdaAvailable: Boolean(nvdaHit),
      availableAssistiveTech: detected.map((d) => d.name),
      detected,
      source: primary.source,
      path: primary.path,
      note: `${detected.map((d) => d.name).join(', ')} detected read-only (not launched automatically).`,
    };
  }

  return {
    platform,
    nvdaAvailable: false,
    availableAssistiveTech: [],
    detected: [],
    fallbackUsed: 'at_unavailable_used_axtree_or_dom',
    note: `No supported screen reader detected on ${platform}; falling back cleanly to AXTree or static DOM walkthrough.`,
  };
}

function probeNvdaReadOnly(deps = {}) {
  const res = probeAssistiveTechReadOnly(deps);
  if (!res.nvdaAvailable && !res.fallbackUsed) {
    return { ...res, fallbackUsed: 'nvda_unavailable_used_axtree_or_dom' };
  }
  return res;
}

function parseTagAttrs(attrStr) {
  const attrs = {};
  const re = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let m;
  while ((m = re.exec(attrStr || '')) !== null) {
    attrs[m[1].toLowerCase()] = m[2] !== undefined ? m[2] : (m[3] !== undefined ? m[3] : (m[4] !== undefined ? m[4] : ''));
  }
  return attrs;
}

function stripTagsText(s) {
  return String(s || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim();
}

function collectDomAuditCounts(html) {
  let clean = String(html || '');
  const bodyM = /<body\b[^>]*>([\s\S]*?)<\/body>/i.exec(clean);
  if (bodyM) clean = bodyM[1];
  clean = clean
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<template\b[\s\S]*?<\/template>/gi, ' ')
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');

  const ariaHiddenFocusable = [];
  const hiddenRe = /<([a-z][a-z0-9-]*)\b([^>]*\baria-hidden\s*=\s*(?:"true"|'true'|true)[^>]*)>([\s\S]*?)<\/\1>/gi;
  let hm;
  while ((hm = hiddenRe.exec(clean)) !== null) {
    const inner = hm[3] || '';
    const focusM = /<(a\b[^>]*\bhref\s*=|button\b|input\b(?!\s+[^>]*\btype\s*=\s*["']?hidden)|select\b|textarea\b|[a-z]+\b[^>]*\btabindex\s*=\s*["']?0)/i.exec(inner);
    if (focusM) {
      ariaHiddenFocusable.push({
        containerTag: hm[1].toLowerCase(),
        snippet: stripTagsText(hm[0]).slice(0, 80) || focusM[0].slice(0, 60),
      });
    }
  }

  // Exclude aria-hidden="true" blocks when comparing expected visible AXTree counts
  const visible = clean.replace(/<([a-z][a-z0-9-]*)\b[^>]*\baria-hidden\s*=\s*(?:"true"|'true'|true)[^>]*>[\s\S]*?<\/\1>/gi, ' ');

  const headingMatches = [...visible.matchAll(/<h([1-6])\b([^>]*)>([\s\S]*?)<\/h\1>/gi)];
  const emptyHeadings = headingMatches.filter((m) => !stripTagsText(m[3]) && !parseTagAttrs(m[2])['aria-label']).length;

  const linkMatches = [...visible.matchAll(/<a\b([^>]*\bhref\s*=[^>]*)>([\s\S]*?)<\/a>/gi)];
  const unnamedLinks = linkMatches.filter((m) => {
    const attrs = parseTagAttrs(m[1]);
    return !stripTagsText(m[2]) && !attrs['aria-label'] && !attrs['aria-labelledby'] && !/<img\b[^>]*\balt\s*=\s*["'][^"']+["']/i.test(m[2]);
  }).length;

  const btnMatches = [...visible.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)];
  const unnamedButtons = btnMatches.filter((m) => {
    const attrs = parseTagAttrs(m[1]);
    return !stripTagsText(m[2]) && !attrs['aria-label'] && !attrs['aria-labelledby'] && !attrs.title;
  }).length;

  const labelForIds = new Set();
  for (const lm of visible.matchAll(/<label\b([^>]*)>/gi)) {
    const attrs = parseTagAttrs(lm[1]);
    if (attrs.for) labelForIds.add(attrs.for);
  }
  const ctrlMatches = [...visible.matchAll(/<(input|select|textarea)\b([^>]*)>/gi)].filter((m) => {
    const attrs = parseTagAttrs(m[2]);
    return !(m[1].toLowerCase() === 'input' && String(attrs.type || '').toLowerCase() === 'hidden');
  });
  const unnamedControls = ctrlMatches.filter((m) => {
    const attrs = parseTagAttrs(m[2]);
    if (attrs['aria-label'] || attrs['aria-labelledby'] || attrs.title) return false;
    if (attrs.id && labelForIds.has(attrs.id)) return false;
    return true;
  }).length;

  const imgMatches = [...visible.matchAll(/<img\b([^>]*)>/gi)];
  const missingAltImages = imgMatches.filter((m) => !Object.prototype.hasOwnProperty.call(parseTagAttrs(m[1]), 'alt')).length;
  const nonDecorativeImages = imgMatches.filter((m) => {
    const attrs = parseTagAttrs(m[1]);
    return !Object.prototype.hasOwnProperty.call(attrs, 'alt') || String(attrs.alt || '').trim().length > 0;
  }).length;

  const tableMatches = [...visible.matchAll(/<table\b([^>]*)>/gi)];
  const mathMatches = [...visible.matchAll(/<math\b([^>]*)>/gi)];

  return {
    domCounts: {
      heading: headingMatches.length,
      link: linkMatches.length,
      button: btnMatches.length,
      control: ctrlMatches.length,
      image: nonDecorativeImages,
      table: tableMatches.length,
      math: mathMatches.length,
    },
    staticFindings: {
      emptyHeadings,
      unnamedLinks,
      unnamedButtons,
      unnamedControls,
      missingAltImages,
      ariaHiddenFocusable,
    },
  };
}

function computeDomAxDiff(html, axNodes = null) {
  const { domCounts, staticFindings } = collectDomAuditCounts(html);
  const issues = [];

  if (staticFindings.ariaHiddenFocusable.length > 0) {
    issues.push({
      severity: 'high',
      code: 'ARIA_HIDDEN_FOCUSABLE',
      count: staticFindings.ariaHiddenFocusable.length,
      message: `${staticFindings.ariaHiddenFocusable.length} focusable/interactive control(s) inside aria-hidden="true".`,
      examples: staticFindings.ariaHiddenFocusable.slice(0, 5),
    });
  }
  if (staticFindings.emptyHeadings > 0) {
    issues.push({ severity: 'medium', code: 'EMPTY_HEADING', count: staticFindings.emptyHeadings, message: `${staticFindings.emptyHeadings} empty heading(s) in DOM.` });
  }
  if (staticFindings.unnamedLinks > 0) {
    issues.push({ severity: 'high', code: 'UNNAMED_LINK', count: staticFindings.unnamedLinks, message: `${staticFindings.unnamedLinks} link(s) lack visible text or accessible name.` });
  }
  if (staticFindings.unnamedButtons > 0) {
    issues.push({ severity: 'high', code: 'UNNAMED_BUTTON', count: staticFindings.unnamedButtons, message: `${staticFindings.unnamedButtons} button(s) lack accessible name.` });
  }
  if (staticFindings.unnamedControls > 0) {
    issues.push({ severity: 'high', code: 'UNNAMED_FORM_CONTROL', count: staticFindings.unnamedControls, message: `${staticFindings.unnamedControls} form control(s) lack label/aria-label/title.` });
  }
  if (staticFindings.missingAltImages > 0) {
    issues.push({ severity: 'high', code: 'MISSING_ALT', count: staticFindings.missingAltImages, message: `${staticFindings.missingAltImages} <img> element(s) missing alt attribute.` });
  }

  if (!Array.isArray(axNodes)) {
    return {
      schema: 'alloflow.dom_ax_diff.v1',
      mode: 'static_dom_audit',
      domCounts,
      axCounts: null,
      delta: null,
      unnamedAxNodes: [],
      ariaHiddenFocusable: staticFindings.ariaHiddenFocusable,
      totalIssues: issues.length,
      issues,
    };
  }

  const CONTROL_ROLES = new Set(['textbox', 'searchbox', 'spinbutton', 'checkbox', 'radio', 'combobox', 'listbox']);
  const axCounts = { heading: 0, link: 0, button: 0, control: 0, image: 0, table: 0, math: 0 };
  const unnamedAxNodes = [];

  for (const n of axNodes) {
    if (!n || n.ignored) continue;
    const role = String((n.role && n.role.value) || '').trim();
    const name = String((n.name && n.name.value) || '').trim();
    if (role === 'heading') {
      axCounts.heading += 1;
      if (!name) unnamedAxNodes.push({ role, nodeId: n.nodeId || '' });
    } else if (role === 'link') {
      axCounts.link += 1;
      if (!name) unnamedAxNodes.push({ role, nodeId: n.nodeId || '' });
    } else if (role === 'button') {
      axCounts.button += 1;
      if (!name) unnamedAxNodes.push({ role, nodeId: n.nodeId || '' });
    } else if (CONTROL_ROLES.has(role)) {
      axCounts.control += 1;
      if (!name) unnamedAxNodes.push({ role, nodeId: n.nodeId || '' });
    } else if (role === 'image' || role === 'img') {
      axCounts.image += 1;
      if (!name) unnamedAxNodes.push({ role, nodeId: n.nodeId || '' });
    } else if (role === 'table') {
      axCounts.table += 1;
    } else if (role === 'math' || role === 'Math' || role === 'MathMLMath') {
      axCounts.math += 1;
    }
  }

  const delta = {};
  const missingInAxRoles = [];
  for (const k of Object.keys(domCounts)) {
    delta[k] = axCounts[k] - domCounts[k];
    if (axCounts[k] < domCounts[k]) {
      missingInAxRoles.push({ role: k, dom: domCounts[k], ax: axCounts[k], missing: domCounts[k] - axCounts[k] });
      issues.push({
        severity: 'high',
        code: 'MISSING_IN_AXTREE',
        role: k,
        count: domCounts[k] - axCounts[k],
        message: `${domCounts[k] - axCounts[k]} ${k} element(s) visible in DOM missing from live AXTree (${axCounts[k]}/${domCounts[k]}).`,
      });
    }
  }

  if (unnamedAxNodes.length > 0) {
    issues.push({
      severity: 'high',
      code: 'UNNAMED_AX_NODE',
      count: unnamedAxNodes.length,
      message: `${unnamedAxNodes.length} live AXTree interactive/semantic node(s) have empty accessible name.`,
      examples: unnamedAxNodes.slice(0, 8),
    });
  }

  return {
    schema: 'alloflow.dom_ax_diff.v1',
    mode: 'dom_vs_axtree',
    domCounts,
    axCounts,
    delta,
    missingInAxRoles,
    unnamedAxNodes: unnamedAxNodes.slice(0, 25),
    ariaHiddenFocusable: staticFindings.ariaHiddenFocusable,
    totalIssues: issues.length,
    issues,
  };
}

function renderDomAxDiffHtmlSection(diff) {
  const modeLabel = diff.mode === 'dom_vs_axtree'
    ? 'Live DOM vs. Chromium AXTree Diff'
    : 'Static DOM Accessibility Audit (run with --live-axtree for live CDP comparison)';
  const rows = Object.keys(diff.domCounts || {}).map((role) => {
    const d = diff.domCounts[role];
    const ax = diff.axCounts ? diff.axCounts[role] : '—';
    const dl = diff.delta ? (diff.delta[role] > 0 ? `+${diff.delta[role]}` : String(diff.delta[role])) : '—';
    return `<tr><th scope="row">${escapeHtml(role)}</th><td>${d}</td><td>${ax}</td><td>${dl}</td></tr>`;
  }).join('');
  const issueItems = (diff.issues || []).length
    ? diff.issues.map((i) => `<li><strong>[${escapeHtml(i.severity.toUpperCase())}] ${escapeHtml(i.code)}:</strong> ${escapeHtml(i.message)}</li>`).join('')
    : '<li>No DOM/AXTree discrepancies detected.</li>';
  return [
    '<section id="dom-ax-diff" aria-labelledby="dom-ax-diff-h" style="margin:1.25rem auto;max-width:960px;padding:1rem 1.2rem;border:1px solid #cbd5e1;border-inline-start:5px solid #0f2942;border-radius:10px;background:#f8fafc;color:#0f172a">',
    `<h2 id="dom-ax-diff-h" style="margin:0 0 0.4rem;font-size:1.1rem;color:#0f2942">${escapeHtml(modeLabel)}</h2>`,
    `<p style="margin:0 0 0.65rem;font-size:0.86rem;color:#334155">Issues flagged: <strong>${diff.totalIssues}</strong></p>`,
    '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:0.86rem;margin-bottom:0.65rem"><thead><tr><th scope="col" style="text-align:left;padding:0.35rem;border-bottom:2px solid #94a3b8">Role</th><th scope="col" style="text-align:left;padding:0.35rem;border-bottom:2px solid #94a3b8">DOM Count</th><th scope="col" style="text-align:left;padding:0.35rem;border-bottom:2px solid #94a3b8">AXTree Count</th><th scope="col" style="text-align:left;padding:0.35rem;border-bottom:2px solid #94a3b8">Delta</th></tr></thead>',
    `<tbody>${rows}</tbody></table></div>`,
    `<ul style="margin:0;padding-left:1.25rem;font-size:0.85rem">${issueItems}</ul>`,
    '</section>',
  ].join('\n');
}

function writeFileClean(targetPath, content) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, content, 'utf8');
}

function printHelp() {
  console.log([
    'Usage: node dev-tools/screen_reader_walkthrough.cjs --html <file> [options]',
    '',
    'Options:',
    '  --html <file>      Input HTML file (required)',
    '  --out-html <file>  Write searchable speech walkthrough HTML report',
    '  --out-json <file>  Write structured hotspots + walkthrough JSON report',
    '  --live-axtree      Run live Chromium CDP AXTree dry-run (opt-in)',
    '  --at-probe         Read-only cross-platform AT probe (NVDA/JAWS/VoiceOver/Orca)',
    '  --nvda-probe       Alias for --at-probe (backward compatible)',
    '  --json             Print full JSON payload to stdout',
    '  --help             Show this help message',
  ].join('\n'));
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    return;
  }
  if (!args.html) {
    printHelp();
    process.exitCode = 1;
    return;
  }

  const htmlPath = assertSafeLocalPath(args.html, '--html');
  if (!fs.existsSync(htmlPath)) {
    throw new Error(`Input HTML not found: ${htmlPath}`);
  }
  const html = fs.readFileSync(htmlPath, 'utf8');
  const hotspots = Analyzer.analyzeReviewHotspots(html);
  const walkthrough = Analyzer.buildSpeechWalkthrough(html, { hotspots });

  const atProbe = args.atProbe ? probeAssistiveTechReadOnly() : null;
  let liveAxtree = null;
  let axNodes = null;
  if (args.liveAxtree) {
    const axMod = require('../desktop/mcp/accessibility_tree_speech_dryrun.cjs');
    if (typeof axMod.runAccessibilityTreeSpeechDryRun !== 'function') {
      throw new Error('runAccessibilityTreeSpeechDryRun export unavailable.');
    }
    liveAxtree = await axMod.runAccessibilityTreeSpeechDryRun({ html, htmlPath });
    if (liveAxtree && Array.isArray(liveAxtree.nodes)) axNodes = liveAxtree.nodes;
  }

  const domAxDiff = computeDomAxDiff(html, axNodes);

  const payload = {
    schema: 'alloflow.screen_reader_walkthrough_cli.v2',
    inputPath: htmlPath,
    hotspots,
    walkthrough,
    domAxDiff,
    ...(atProbe ? { atProbe, nvdaProbe: atProbe } : {}),
    ...(liveAxtree ? { liveAxtree } : {}),
  };

  if (args.outHtml) {
    const dest = assertSafeLocalPath(args.outHtml, '--out-html');
    const baseHtml = Analyzer.renderSpeechWalkthroughHtml(walkthrough);
    const diffSection = renderDomAxDiffHtmlSection(domAxDiff);
    const injected = /<\/body>/i.test(baseHtml)
      ? baseHtml.replace(/<\/body>/i, `${diffSection}\n</body>`)
      : `${baseHtml}\n${diffSection}`;
    writeFileClean(dest, injected);
  }
  if (args.outJson) {
    const dest = assertSafeLocalPath(args.outJson, '--out-json');
    writeFileClean(dest, JSON.stringify(payload, null, 2));
  }

  if (args.asJson) {
    console.log(JSON.stringify(payload, null, 2));
  } else {
    console.log(`Title: ${walkthrough.title} (lang="${walkthrough.lang}")`);
    console.log(`Words: ${walkthrough.wordCount} | Listen: ${walkthrough.readingTime.wpm150Minutes}m @ 150 WPM, ${walkthrough.readingTime.wpm325Minutes}m @ 325 WPM`);
    console.log(`Hotspots: ${hotspots.totalHotspots} | Tier: ${hotspots.reviewTier} (~${hotspots.estimatedReviewMinutes} min)`);
    console.log(`DOM/AX diff (${domAxDiff.mode}): ${domAxDiff.totalIssues} issue(s)`);
    for (const ch of walkthrough.chapters) {
      console.log(`  - ${ch.label}: ${ch.itemCount} item(s), ${ch.flaggedCount} flagged`);
    }
    if (atProbe) {
      console.log(`AT probe (${atProbe.platform}): ${atProbe.availableAssistiveTech.length ? atProbe.availableAssistiveTech.join(', ') : atProbe.fallbackUsed}`);
    }
    if (liveAxtree) {
      console.log(`Live AXTree: status=${liveAxtree.status || 'completed'}`);
    }
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err && err.message ? err.message : String(err));
    process.exit(1);
  });
}

module.exports = {
  parseArgs,
  probeNvdaReadOnly,
  probeAssistiveTechReadOnly,
  collectDomAuditCounts,
  computeDomAxDiff,
  renderDomAxDiffHtmlSection,
  assertSafeLocalPath,
};
