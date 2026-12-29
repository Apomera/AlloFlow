// 5-Minute Browser District Setup Wizard for AlloFlow Packets (packets-district-setup.html).
// Zero AI, zero network (connect-src 'none'), generates schema-checked alloflow-district-config/1 JSON,
// optional in-browser RTI recovery X25519 keypair (keeping AFSK1 strictly out of district-config.json),
// Classroom OAuth loader JSON, tailored IT allowlist checklist, and 1-command release command.
(function (root) {
  'use strict';

  var DOMAIN_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;
  var CLIENT_ID_RE = /^[A-Za-z0-9._-]+\.apps\.googleusercontent\.com$/;
  var ACCOUNT_ID_RE = /^[A-Za-z0-9_-]{1,160}$/;
  var PUBKEY_RE = /^AFPK[12][.:][A-Za-z0-9_-]{20,220}$/;
  var SECRET_LEAK_RE = /(?:AFSK1\.[A-Za-z0-9_-]{10,}|GOCSPX-[A-Za-z0-9_-]{8,}|"client_secret"\s*:|"adminToken"\s*:|BEGIN\s+PRIVATE\s+KEY)/i;

  function studioHelpers() {
    return (root && root.AlloPacketStudioHelpers) ? root.AlloPacketStudioHelpers : null;
  }
  function parseJsonStrict(raw) {
    var sh = studioHelpers();
    if (sh && typeof sh.safeJsonParse === 'function') return sh.safeJsonParse(raw, { throwOnError: true });
    return JSON.parse(String(raw || '').replace(/^\uFEFF/, ''), function (k, v) {
      return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
    });
  }
  function fileWithinLimit(file, maxBytes) {
    var sh = studioHelpers();
    if (sh && typeof sh.isFileWithinLimit === 'function') return sh.isFileWithinLimit(file, maxBytes);
    return !!(file && typeof file.size === 'number' && Number.isFinite(file.size) && file.size >= 0 && file.size <= maxBytes);
  }

  function slugify(name) {
    var clean = String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
    return clean || 'district';
  }

  function splitLines(raw) {
    return String(raw || '').split(/[\r\n,]+/).map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function validateOrigin(raw) {
    try {
      var u = new URL(String(raw || '').trim());
      var isLocal = u.protocol === 'http:' && (u.hostname === 'localhost' || u.hostname === '127.0.0.1' || u.hostname === '[::1]');
      if (u.protocol !== 'https:' && !isLocal) return '';
      if (u.pathname !== '/' && u.pathname !== '') return '';
      if (u.search || u.hash) return '';
      return u.origin;
    } catch (_) {
      return '';
    }
  }

  // URLs are distributed to an entire organizational unit. Never accept a private
  // badge, an OAuth link, or an admin token where a public base URL is expected.
  function deploymentBase(raw) {
    var s = String(raw || '').trim(), u;
    if (!/^https:\/\/[^/]/i.test(s) || s.length > 512 || /[\s\\?#@%]/.test(s) ||
        /(?:^|\/)\.{1,2}(?:\/|$)|(?:^|[/.])(?:st_|(?:sync|access[_-]?)?token|secret|api[_-]?key|password|bearer|AFSK)/i.test(s) ||
        SECRET_LEAK_RE.test(s)) return null;
    try { u = new URL(s); } catch (_) { return null; }
    if (!u.hostname || u.username || u.password || !/^\/[a-z0-9._~/-]*$/i.test(u.pathname) ||
        /^(?:localhost|127\.0\.0\.1|\[::1\])$/i.test(u.hostname)) return null;
    return u.origin + u.pathname.replace(/\/+$/, '');
  }

  function validateProgressHub(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input) ||
        Object.keys(input).some(function (k) { return ['mode', 'endpointUrl', 'pseudonymousOnly'].indexOf(k) === -1; }) ||
        (input.pseudonymousOnly != null && typeof input.pseudonymousOnly !== 'boolean')) return null;
    var url = deploymentBase(input.endpointUrl);
    if (!url) return null;
    var u = new URL(url), gas = u.hostname === 'script.google.com';
    if (input.mode === 'apps_script') {
      if (!gas || u.port || !/^\/(?:a\/macros\/[a-z0-9.-]+|macros)\/s\/[a-zA-Z0-9_-]+\/exec$/.test(u.pathname)) return null;
    } else if (input.mode !== 'self_hosted' || gas || /(^|\.)googleusercontent\.com$/.test(u.hostname) ||
        /\/api\/v1(?:\/|$)/i.test(u.pathname)) return null;
    return { mode: input.mode, endpointUrl: url, pseudonymousOnly: input.pseudonymousOnly !== false };
  }

  function buildChromebookFleetPolicy(opts) {
    var o = opts || {}, site = deploymentBase(o.origin);
    if (!site) return { ok: false, error: 'Enter the hosted Packets HTTPS folder, without a file name, login, query, badge or fragment.' };
    var app = deploymentBase(o.appBase || (site + '/app'));
    if (!app || /\.html?$/i.test(site) || /\.html?$/i.test(app)) return { ok: false, error: 'Use an HTTPS folder for Packets and the full app. Leave off file names and private parameters.' };
    var label = String(o.districtName || 'District').replace(/\s+/g, ' ').trim().slice(0, 100);
    if (SECRET_LEAK_RE.test(label) || /(?:^|\s)(?:st_|bearer |token[=:])/i.test(label)) return { ok: false, error: 'Use a district label without keys or tokens.' };
    var hub = o.progressHub && validateProgressHub(o.progressHub);
    if (o.progressHub && (!hub || o.hostingPath === 'offline')) return { ok: false, error: 'Use a valid public Hub endpoint in a connected deployment only.' };
    if (o.hostingPath === 'offline' && new URL(app).origin !== new URL(site).origin) {
      return { ok: false, error: 'Use an app on the same internal origin for an offline deployment.' };
    }
    var paired = hub ? '#hub=' + encodeURIComponent(hub.endpointUrl) + '&hubMode=' + hub.mode : '';
    var links = [
      { toplevel_name: 'AlloFlow · ' + label },
      { name: 'Typing Practice', url: app + '/?tool=typingPractice' + paired },
      { name: 'Guided Reading', url: site + '/packets-pathway.html' },
      { name: 'Guided Math', url: site + '/packets-math-pathway.html' },
      { name: 'AlloPedia K–3', url: site + '/allopedia-k3.html' },
      { name: 'Focus & Calm-Down Tools', url: site + '/packets-sel.html' },
      { name: 'My Reading & Math Progress', url: site + '/packets-my-progress.html' }
    ];
    var origins = [new URL(site).origin, new URL(app).origin];
    if (hub) origins.push(new URL(hub.endpointUrl).origin);
    if (hub && hub.mode === 'apps_script') origins.push('https://script.googleusercontent.com');
    var unique = origins.filter(function (v, i, list) { return list.indexOf(v) === i; });
    var settings = [
      'AlloFlow · Chromebook deployment for ' + label, '',
      '1. Confirm the district hosts the full app at ' + app + '/ and the Packets site at ' + site + '/.',
      '   A Packets-only build does not include the full Typing app. Test both sites in a managed student profile.',
      '2. Start with a pilot organizational unit. Review any existing managed bookmarks before merging this folder.',
      '3. Use ManagedBookmarks.json as the policy value where JSON is supported. In the Google Admin list editor,',
      '   open Devices > Chrome > Settings > Users & browsers > Managed bookmarks. Use the names and URLs below.',
      '4. Save, refresh policy on a test device and check ManagedBookmarks at chrome://policy. Open each bookmark.',
      '5. To roll back, restore the previous value or inherited policy for that unit.', '',
      'Review these origins with IT along with the separate app and sign-in requirements.', unique.join('\n'), '',
      hub && hub.mode === 'self_hosted' ? 'Allow the app origin ' + new URL(app).origin + ' in the district Hub origin list. Test a private, student-scoped link before rollout.' : '',
      hub && hub.mode === 'apps_script' ? 'Confirm the Apps Script deployment accepts private student-scoped links and returns a session ID. Check the Sessions sheet for the drill. Never pair with a staff credential.' : '',
      hub ? 'Typing receives the public endpoint only. Pair each learner privately with their own short-lived Hub link. Never distribute learner or staff tokens as policy.' :
        'No Hub endpoint was added. These bookmarks do not pair learners or authorize uploads.',
      'Keep staff-only pages and credentials out of the student organizational unit.', '',
      links.slice(1).map(function (l) { return l.name + '\n' + l.url; }).join('\n\n'), '',
      'https://chromeenterprise.google/policies/managed-bookmarks/',
      'https://support.google.com/chrome/a/answer/10265060'
    ].join('\n');
    return { ok: true, baseUrl: site + '/', appBase: app + '/', districtName: label,
      hub: hub || null, managedBookmarks: links, bookmarksJson: JSON.stringify(links, null, 2) + '\n',
      firewallAllowlist: unique, instructions: settings };
  }

  function prefersReducedMotion(win) {
    var w = win || (typeof window !== 'undefined' ? window : null);
    try {
      return !!(w && typeof w.matchMedia === 'function' && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function printableA11yCss(cvdOn) {
    var cvd = cvdOn
      ? ':root{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-green:#009E73;--cvd-vermillion:#D55E00;--cvd-sky:#56B4E9}' +
        'h2,strong{color:var(--cvd-blue)}header,.banner,.box,.keys{border-color:var(--cvd-blue)}aside{border-left-color:var(--cvd-vermillion);background:#E6F2FA}'
      : '';
    return cvd +
      ':focus-visible{outline:3px solid #0072B2;outline-offset:2px}' +
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:0.001ms!important;transition-duration:0.001ms!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors:active){header,aside,.box,.banner,.card,.keys,th,td{border-color:CanvasText}}';
  }

  function principalSheet(policy, opts) {
    if (!policy || !policy.ok) throw new Error('Review the bookmark settings first.');
    var cvdOn = !!(opts && opts.cvdPalette);
    var rows = ['Open a short drill. Check that the keyboard works and choose a comfortable pace.',
      'Start a reading step. Try the sound button and check headphone volume.',
      'Open a math step. Show how to use the visual model and try again.',
      'Pick a topic and language. Try the sentence controls with or without a local voice.',
      'Model a reset with a fictional character. Invite students to listen or pass.',
      'Show where to find progress. Check that a shared device opens the right profile.'];
    return '<!doctype html><html lang="en"' + (cvdOn ? ' data-cvd-palette="okabe-ito"' : '') + '><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; object-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; connect-src \'none\'; base-uri \'none\'; form-action \'none\'">' +
      '<title>Chromebook+ · Principal onboarding</title><style>:root{color-scheme:light}@page{size:letter;margin:14mm}body{font:1rem/1.42 system-ui,sans-serif;color:#183342;background:#fff;max-width:46rem;margin:2rem auto;padding:0 1rem;overflow-wrap:anywhere}h1{font-size:1.65em;margin:.1em 0}h2{font-size:1.14em;color:#115e59;margin:1em 0 .3em}p{margin:.45em 0}ol{padding-left:1.45em}li{padding:.35em 0}strong{color:#134e4a}header{border-bottom:3px solid #0f766e}aside{border-left:4px solid #0f766e;padding:.35em 1em;background:#effaf8}' +
      printableA11yCss(cvdOn) +
      '@media print{body{font-size:11pt;margin:0;padding:0;color:#000;background:#fff}h2,strong{color:#000}header,aside{border-color:#000;background:transparent}li{break-inside:avoid}}</style></head><body>' +
      '<header><strong>' + escHtml(policy.districtName) + ' · Principal quick start</strong><h1>Chromebook+ zero-touch onboarding</h1>' +
      '<p>One classroom · One test Chromebook · About 10 minutes</p></header>' +
      '<h2>Before students arrive</h2><p>Ask IT to apply the bookmarks to a pilot group. Sign in with a managed test profile. Look for <strong>' +
      escHtml(policy.managedBookmarks[0].toplevel_name) + '</strong> on the bookmarks bar. No extension or student installation is needed.</p>' +
      '<h2>Check the six shortcuts</h2><ol>' + rows.map(function (row, i) {
        return '<li><strong>' + escHtml(policy.managedBookmarks[i + 1].name) + '</strong> · ' + row + '</li>';
      }).join('') + '</ol><aside><strong>Keep learner work private</strong><p>' +
      (policy.hub ? 'Typing has the Hub address only. Use a private student link to pair. Verify a sample return with a test code before assigning practice.' :
        'The bookmarks have no Hub connection. Follow your teacher’s local save and return routine.') +
      ' Never project private cards or use a name in place of a code. Sign out between learners.</p></aside>' +
      '<h2>If a shortcut is missing</h2><p>Check the school profile and bookmarks bar, then reopen Chrome. Send IT the shortcut name, building and error message without student details.</p>' +
      '<p>Building __________________ &nbsp; IT contact __________________ &nbsp; Date __________</p></body></html>';
  }

  function buildDistrictConfig(fields) {
    var f = fields && typeof fields === 'object' ? fields : {};
    var mode = f.mode === 'offline' || f.mode === 'oauth' ? f.mode : 'apps-script';
    var errors = [];
    var config = { kind: 'alloflow-district-config/1', version: 1 };

    var name = String(f.name || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 120);
    if (name) config.districtName = name;

    var domainRaw = String(f.domain || '').trim().toLowerCase();
    if (mode !== 'offline' && domainRaw) {
      if (!DOMAIN_RE.test(domainRaw)) {
        errors.push('Enter a valid school Google Workspace domain (for example: school.k12.us).');
      } else {
        config.allowedMailboxDomain = domainRaw;
      }
    }

    var rtiPub = String(f.rtiPublicKey || '').trim();
    if (rtiPub) {
      if (SECRET_LEAK_RE.test(rtiPub)) {
        errors.push('Never paste a private recovery key (AFSK1...) here. Use only the public key starting with AFPK1.');
      } else if (!PUBKEY_RE.test(rtiPub)) {
        errors.push('District RTI public key must start with AFPK1. (or press Generate RTI recovery keypair).');
      } else {
        config.rtiDistrictPublicKey = rtiPub;
      }
    }

    var oauthLoader = null;
    if (mode === 'oauth') {
      var clientId = String(f.clientId || '').trim();
      var rawOrigins = splitLines(f.origins);
      var rawAccounts = splitLines(f.allowedAccountIds);
      if (SECRET_LEAK_RE.test(clientId)) {
        errors.push('Never enter a Google OAuth client secret here. Use only the public Web Client ID ending in .apps.googleusercontent.com.');
      } else if (!CLIENT_ID_RE.test(clientId)) {
        errors.push('Mode C requires a valid Internal OAuth Web Client ID ending in .apps.googleusercontent.com.');
      }
      var validOrigins = [];
      for (var i = 0; i < rawOrigins.length; i++) {
        var o = validateOrigin(rawOrigins[i]);
        if (!o) errors.push('Invalid origin "' + rawOrigins[i] + '" — use an exact https:// origin with no path.');
        else if (validOrigins.indexOf(o) < 0) validOrigins.push(o);
      }
      if (!validOrigins.length) {
        errors.push('Mode C requires at least one authorized HTTPS origin (for example: https://packets.school.k12.us).');
      }
      var validAccounts = [];
      for (var j = 0; j < rawAccounts.length && validAccounts.length < 250; j++) {
        if (!ACCOUNT_ID_RE.test(rawAccounts[j])) {
          errors.push('Invalid teacher account ID: ' + rawAccounts[j]);
        } else if (validAccounts.indexOf(rawAccounts[j]) < 0) {
          validAccounts.push(rawAccounts[j]);
        }
      }
      if (!errors.length) {
        oauthLoader = {
          enabled: true,
          reviewedDeployment: true,
          clientId: clientId,
          allowedOrigins: validOrigins,
          allowedAccountIds: validAccounts
        };
        config.classroomOAuth = oauthLoader;
      }
    }

    var hubMode = f.progressHubMode === 'apps_script' || f.progressHubMode === 'self_hosted' ? f.progressHubMode : 'none';
    var hubUrlRaw = String(f.progressHubUrl || '').trim();
    if (hubMode !== 'none' && mode !== 'offline') {
      var checked = validateProgressHub({ mode: hubMode, endpointUrl: hubUrlRaw, pseudonymousOnly: f.progressHubPseudonymous !== false });
      if (!checked) errors.push('Enter the public HTTPS Hub base or Apps Script /exec URL without credentials, tokens, queries or fragments.');
      else config.progressHub = checked;
    }

    var serialized = JSON.stringify(config, null, 2) + '\n';
    if (SECRET_LEAK_RE.test(serialized)) {
      errors.push('Refusing to emit config: detected secret key material.');
    }

    var slug = slugify(name || domainRaw || 'district');
    var configFileName = slug + '-district-config.json';
    var command = mode === 'offline'
      ? ('node dev-tools/build_district_release.cjs --out=../' + slug + '-release --offline-only' + (config.rtiDistrictPublicKey ? (' --district-config=../' + configFileName) : ''))
      : ('node dev-tools/build_district_release.cjs --out=../' + slug + '-release --district-config=../' + configFileName);

    return {
      ok: errors.length === 0,
      mode: mode,
      slug: slug,
      configFileName: configFileName,
      errors: errors,
      config: config,
      oauthLoader: oauthLoader,
      serialized: serialized,
      command: command
    };
  }

  function formatRecoveryKeyTxt(pair) {
    return [
      'AlloFlow Packets — District RTI Recovery PRIVATE Key',
      '====================================================',
      'Label:       ' + String(pair.label || 'District RTI recovery'),
      'Created:     ' + String(pair.createdAt || new Date().toISOString()),
      'Fingerprint: ' + String(pair.fingerprint || ''),
      '',
      'PUBLIC KEY (placed in district-config.json; safe for static hosting):',
      String(pair.publicKey || ''),
      '',
      'SECRET RECOVERY KEY (KEEP IN DISTRICT PASSWORD VAULT — NEVER COMMIT OR HOST):',
      String(pair.secretKey || ''),
      ''
    ].join('\n');
  }

  function formatItChecklist(result) {
    var modeLabel = result.mode === 'offline'
      ? 'Mode A: Zero-Google Offline (--offline-only)'
      : (result.mode === 'oauth' ? 'Mode C: District-Hosted Site + Internal Google Classroom OAuth' : 'Mode B: School Google Apps Script (DOMAIN Portal / Class Mailbox)');
    var cfg = result.config || {};
    var allowlist = result.mode === 'offline'
      ? ['None (100% air-gapped offline static site; connect-src none everywhere)']
      : (result.mode === 'oauth'
        ? ['script.google.com', 'script.googleusercontent.com', 'accounts.google.com', 'classroom.googleapis.com', 'oauth2.googleapis.com']
        : ['script.google.com', 'script.googleusercontent.com']);

    var lines = [
      'AlloFlow Packets — District IT Setup & Allowlist Checklist',
      '==========================================================',
      'Generated:       ' + new Date().toISOString(),
      'District:        ' + (cfg.districtName || '(not set)'),
      'Deployment mode: ' + modeLabel,
      'Domain lock:     ' + (cfg.allowedMailboxDomain || '(open — accepts personal and Workspace /exec URLs)'),
      'RTI pubkey:      ' + (cfg.rtiDistrictPublicKey ? 'Configured (public key only; private key kept in vault)' : '(not set)'),
      '',
      '1. Network Allowlist (External Domains Needed):'
    ];
    allowlist.forEach(function (d) { lines.push('   - ' + d); });
    lines.push(
      '',
      '2. One-Command Verified Release Build:',
      '   ' + result.command,
      '   Upload ONLY the resulting <out>/site/ folder to Cloudflare Pages, Netlify, or your internal web server.'
    );
    if (result.mode === 'apps-script' || result.mode === 'oauth') {
      lines.push(
        '',
        '3. Google Workspace Apps Script Options (Mode B0 / B1 / B2):',
        '   - Mode B0 · Mailbox Lite (zero OAuth scopes, E2EE live sessions only): deploy <out>/apps-script/mailbox_lite/ (oauthScopes: []; zero Drive/email/external access).',
        '   - Mode B1 · Full Class Mailbox (Drive delivery, Forms, practice links): allow /a/macros/' + (cfg.allowedMailboxDomain || '<your-domain>') + '/s/.../exec.',
        '   - Mode B2 · Strict DOMAIN-only Student Portal (no public Anyone web apps): deploy <out>/apps-script/packets_domain_portal/ with Execute as: Me and Access: Anyone within your domain.'
      );
    }
    if (result.mode === 'oauth' && cfg.classroomOAuth) {
      lines.push(
        '',
        '4. Google Cloud & Admin Console (Teacher-Only Read-Only Classroom Import):',
        '   - Google Cloud Console -> User Type: Internal (no Google public verification required).',
        '   - Enable Google Classroom API with read-only scopes ONLY:',
        '       * https://www.googleapis.com/auth/classroom.courses.readonly',
        '       * https://www.googleapis.com/auth/classroom.rosters.readonly',
        '   - OAuth Web Client ID: ' + cfg.classroomOAuth.clientId,
        '   - Authorized JavaScript origins: ' + cfg.classroomOAuth.allowedOrigins.join(', '),
        '   - Google Admin Console -> Security -> API controls -> App access control: mark Client ID as Trusted for Teachers OU.'
      );
    }
    lines.push(
      '',
      'Privacy Guarantees:',
      '  - Zero AI at student use time; zero AlloFlow vendor backend; zero student accounts for offline files.',
      '  - Student code names only; real names stay on the teacher device.',
      '  - No client secret or private recovery key is ever stored in built files.'
    );
    return lines.join('\n') + '\n';
  }

  function escHtml(v) {
    var sh = studioHelpers();
    if (sh && typeof sh.escHtml === 'function') return sh.escHtml(v);
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function parseExistingDistrictConfig(rawText) {
    var txt = String(rawText || '');
    if (SECRET_LEAK_RE.test(txt)) {
      return { ok: false, error: 'Refused file: detected secret key or client secret material inside the JSON.' };
    }
    var parsed = null;
    try {
      parsed = parseJsonStrict(txt);
    } catch (_) {
      return { ok: false, error: 'Could not parse that file as valid JSON.' };
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || parsed.kind !== 'alloflow-district-config/1') {
      return { ok: false, error: 'Choose a valid alloflow-district-config/1 JSON file.' };
    }
    var oauth = parsed.classroomOAuth && typeof parsed.classroomOAuth === 'object' ? parsed.classroomOAuth : null;
    var hub = parsed.progressHub && validateProgressHub(parsed.progressHub);
    if (parsed.progressHub != null && !hub) return { ok: false, error: 'Invalid Hub configuration. Use a public endpoint with no secret fields.' };
    var hubMode = hub ? hub.mode : 'none';
    var hubUrl = hub ? hub.endpointUrl : '';
    var hubPseudo = !hub || hub.pseudonymousOnly !== false;
    var mode = (oauth && oauth.enabled) ? 'oauth' : ((parsed.allowedMailboxDomain || hubMode !== 'none') ? 'apps-script' : 'offline');
    return {
      ok: true,
      fields: {
        mode: mode,
        name: typeof parsed.districtName === 'string' ? parsed.districtName : '',
        domain: typeof parsed.allowedMailboxDomain === 'string' ? parsed.allowedMailboxDomain : '',
        rtiPublicKey: typeof parsed.rtiDistrictPublicKey === 'string' ? parsed.rtiDistrictPublicKey : '',
        clientId: oauth && typeof oauth.clientId === 'string' ? oauth.clientId : '',
        origins: oauth && Array.isArray(oauth.allowedOrigins) ? oauth.allowedOrigins.join('\n') : '',
        allowedAccountIds: oauth && Array.isArray(oauth.allowedAccountIds) ? oauth.allowedAccountIds.join('\n') : '',
        progressHubMode: hubMode,
        progressHubUrl: hubUrl,
        progressHubPseudonymous: hubPseudo
      }
    };
  }

  function formatItSecurityBriefHtml(result, opts) {
    var cvdOn = !!(opts && opts.cvdPalette);
    var cfg = (result && result.config) || {};
    var district = cfg.districtName || cfg.allowedMailboxDomain || 'Your School District';
    var modeLabel = result.mode === 'offline'
      ? 'Mode A · Zero-Google Air-Gapped Offline (--offline-only)'
      : (result.mode === 'oauth' ? 'Mode C · District-Hosted Site + Teacher-Only Internal Google Classroom OAuth' : 'Mode B · School Google Apps Script (DOMAIN Portal / Class Mailbox)');
    var domains = result.mode === 'offline'
      ? ['None — 100% air-gapped static HTML/JS (connect-src \'none\' everywhere)']
      : (result.mode === 'oauth'
        ? ['script.google.com', 'script.googleusercontent.com', 'accounts.google.com', 'classroom.googleapis.com', 'oauth2.googleapis.com']
        : ['script.google.com', 'script.googleusercontent.com']);
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var css = [
      '@page{size:letter;margin:12mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:12mm;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.45;color:#111;background:#fff}',
      'h1{margin:0 0 4px;font-size:1.45em}',
      'h2{margin:12px 0 5px;font-size:1.08em;border-bottom:1.5px solid #222;padding-bottom:2px}',
      '.meta{margin:0 0 10px;color:#333}',
      'table{width:100%;border-collapse:collapse;margin:6px 0 10px}',
      'th,td{border:1px solid #333;padding:6px 8px;text-align:left;vertical-align:top}',
      'th{width:30%;background:#f2f2f2}',
      'ul{margin:4px 0 8px;padding-left:20px}',
      '.cmd{padding:7px 9px;border:1px solid #333;background:#fafafa;font-family:monospace;font-size:.92em;word-break:break-all}',
      '.foot{margin-top:12px;padding-top:6px;border-top:1px solid #666;font-size:.88em;color:#333}',
      printableA11yCss(cvdOn),
      '@media print{body{padding:0;color:#000;background:#fff}h2,strong{color:#000}th{background:#fff;color:#000}th,td{border-color:#000}}'
    ].join('\n');
    return [
      '<!doctype html>',
      '<html lang="en"' + (cvdOn ? ' data-cvd-palette="okabe-ito"' : '') + '>',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>IT Security &amp; Privacy Review Brief — ' + escHtml(district) + '</title>',
      '<style>\n' + css + '\n</style>',
      '</head>',
      '<body>',
      '<main>',
      '<h1>AlloFlow Packets — District IT &amp; Privacy Review Brief</h1>',
      '<p class="meta">Prepared for: <strong>' + escHtml(district) + '</strong> · ' + escHtml(new Date().toISOString().slice(0, 10)) + ' · Open-source AGPL-3.0</p>',
      '<h2>1. Architecture &amp; Student Privacy Summary</h2>',
      '<table><tbody>',
      '<tr><th>Deployment posture</th><td>' + escHtml(modeLabel) + '</td></tr>',
      '<tr><th>Vendor server / cloud</th><td><strong>None.</strong> Static files hosted by the district; zero data passes through AlloFlow servers.</td></tr>',
      '<tr><th>AI at student use time</th><td><strong>None.</strong> Zero generative AI calls, zero student profiling, zero behavioral telemetry.</td></tr>',
      '<tr><th>Student identity</th><td><strong>Code names only</strong> (real names remain strictly on the teacher device). Offline student files require zero accounts and enforce <code>connect-src \'none\'</code>.</td></tr>',
      '<tr><th>Mailbox domain lock</th><td>' + escHtml(cfg.allowedMailboxDomain ? ('Locked strictly to ' + cfg.allowedMailboxDomain + ' (/a/macros/' + cfg.allowedMailboxDomain + '/s/.../exec)') : 'Not locked (personal or Workspace /exec URLs allowed)') + '</td></tr>',
      (result.mode !== 'offline' ? '<tr><th>Zero-scope live option</th><td><strong>Mailbox Lite</strong> (<code>apps-script/mailbox_lite/</code>) runs with <code>"oauthScopes": []</code> (zero Drive, email, or external request scopes) and end-to-end encrypts live session content in the browser.</td></tr>' : ''),
      '<tr><th>RTI recovery key</th><td>' + escHtml(cfg.rtiDistrictPublicKey ? 'District X25519 public key (AFPK1) embedded; private recovery key held solely in district vault.' : 'Optional (not enabled in this config)') + '</td></tr>',
      '</tbody></table>',
      '<h2>2. External Network Allowlist</h2>',
      '<ul>' + domains.map(function (d) { return '<li><code>' + escHtml(d) + '</code></li>'; }).join('') + '</ul>',
      (result.mode === 'oauth' && cfg.classroomOAuth ? (
        '<h2>3. Teacher-Only Internal Google OAuth Scope Summary</h2>' +
        '<ul>' +
        '<li><strong>OAuth User Type:</strong> Internal (organization-private; no third-party vendor approval).</li>' +
        '<li><strong>Web Client ID:</strong> <code>' + escHtml(cfg.classroomOAuth.clientId) + '</code> (public ID only; zero client secret).</li>' +
        '<li><strong>Authorized origins:</strong> ' + escHtml((cfg.classroomOAuth.allowedOrigins || []).join(', ')) + '</li>' +
        '<li><strong>Scopes (read-only, Teachers OU only):</strong> <code>classroom.courses.readonly</code>, <code>classroom.rosters.readonly</code>.</li>' +
        '</ul>'
      ) : ''),
      '<h2>Reproducible Verified Build Command</h2>',
      '<p class="cmd">' + escHtml(result.command || '') + '</p>',
      '<p class="foot">Every built file is SHA-256 verified against <code>packets-site-manifest.json</code>, scanned for secret leaks, and served with <code>X-Frame-Options: DENY</code>, <code>frame-ancestors \'none\'</code>, <code>X-Content-Type-Options: nosniff</code>, and <code>Referrer-Policy: no-referrer</code>.</p>',
      '</main>',
      '</body>',
      '</html>'
    ].join('\n');
  }

  function formatAdminEmailSnippet(result) {
    var cfg = (result && result.config) || {};
    var district = cfg.districtName || 'Our District';
    var mode = (result && result.mode) || 'apps-script';
    var modeSummary = mode === 'offline'
      ? 'Mode A — Strict Zero-Cloud Offline (zero external connections, zero Google setup)'
      : (mode === 'oauth'
        ? 'Mode C — District-Owned Internal Google Cloud OAuth App (Teachers OU read-only roster import; zero student login)'
        : 'Mode B — District-Owned Google Apps Script Portal (DOMAIN-locked to ' + (cfg.allowedMailboxDomain || 'our school domain') + '; zero Google Cloud Console project)');
    var allowlistLine = mode === 'offline'
      ? 'External network allowlist needed: NONE (strict connect-src \'none\' across every page).'
      : (mode === 'oauth'
        ? 'External hosts (teacher devices only): accounts.google.com, oauth2.googleapis.com, classroom.googleapis.com, script.google.com, script.googleusercontent.com.'
        : 'External hosts (teacher/portal delivery only): script.google.com, script.googleusercontent.com' + (cfg.allowedMailboxDomain ? ' (locked to /a/macros/' + cfg.allowedMailboxDomain + '/s/.../exec)' : '') + '.');
    var slug = (result && result.slug) || 'district';
    var lines = [
      'Subject: Quick IT & Privacy Review Request — AlloFlow Packets (' + district + ')',
      '',
      'Hello IT & Privacy Team,',
      '',
      'We would like to approve AlloFlow Packets (free, open-source AGPL-3.0 offline practice & quick-check tools) for classroom use under our own district configuration.',
      '',
      'Key privacy & architecture facts:',
      '- Deployment posture: ' + modeSummary,
      '- Vendor backend or cloud storage: NONE. Static files hosted by our district; zero student data ever reaches AlloFlow servers.',
      '- Generative AI at student use time: NONE. Zero AI calls, zero student tracking, zero cookies.',
      '- Student accounts & PII: NONE. Student files run offline with code names only (real names never leave the teacher device).',
      '- ' + allowlistLine
    ];
    if (mode === 'oauth' && cfg.classroomOAuth && cfg.classroomOAuth.clientId) {
      lines.push('- Internal OAuth Web Client ID (public ID, zero secret): ' + cfg.classroomOAuth.clientId + ' (scopes: classroom.courses.readonly, classroom.rosters.readonly).');
    }
    if (cfg.rtiDistrictPublicKey) {
      lines.push('- District RTI key recovery: Public X25519 key embedded; private recovery key stays solely in our district vault.');
    }
    lines.push(
      '',
      'Attached for your 2-minute review:',
      '1. ' + slug + '-IT-Security-Review-Brief.html (1-page printable privacy & CSP brief)',
      '2. ' + slug + '-IT-Allowlist-Checklist.txt (exact domains & verification steps)',
      '3. ' + slug + '-district-config.json (zero-secret build configuration)',
      '',
      'Reproducible verified build command:',
      (result && result.command) || '',
      '',
      'Thank you!'
    );
    return lines.join('\n') + '\n';
  }

  function formatServerHeadersConfig(hostType, result) {
    var kind = String(hostType || 'nginx').toLowerCase();
    var cfg = (result && result.config) || {};
    var district = String(cfg.districtName || 'District').replace(/[\r\n\u2028\u2029]/g, ' ');
    var isOffline = !!(result && result.mode === 'offline');
    var offlineNote = isOffline ? ' (Offline-Only Mode A)' : '';
    var noDevices = 'camera=(), microphone=(), geolocation=()';
    var camera = 'camera=(self), microphone=(), geolocation=()';
    var microphone = 'camera=(), microphone=(self), geolocation=()';
    // Match build_packets_site.cjs ALLOW for local recording and QR scanning.
    // Static hosts may serve either the .html file or its extensionless route.
    var devices = {
      'packets-qr': camera, 'packets-make': microphone, 'packets-read-along': microphone,
      'packets-pathway': microphone, 'packets-literacy-cbm': microphone,
      'packets-story-trail': microphone, 'pae-study': microphone
    };
    function pageRules(format) {
      var lines = [];
      Object.keys(devices).forEach(function (name) {
        [name + '.html', name].forEach(function (route) {
          lines = lines.concat(format(route, devices[name]));
        });
      });
      return lines;
    }
    if (kind === 'apache') {
      var micPages = Object.keys(devices).filter(function (name) { return devices[name] === microphone; });
      return {
        filename: 'alloflow-packets.htaccess',
        content: [
          '# AlloFlow Packets — Apache security headers for ' + district + offlineNote,
          '# Requires mod_headers. Place inside the deployed site/ web root as .htaccess.',
          '<IfModule mod_headers.c>',
          '  Header always set X-Frame-Options "DENY"',
          '  Header always set Content-Security-Policy "frame-ancestors \'none\'"',
          '  Header always set X-Content-Type-Options "nosniff"',
          '  Header always set Referrer-Policy "no-referrer"',
          '  Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"',
          '  Header always set Permissions-Policy "' + noDevices + '"',
          '  <FilesMatch "^packets-qr(\\.html)?$">',
          '    Header always set Permissions-Policy "' + camera + '"',
          '  </FilesMatch>',
          '  <FilesMatch "^(' + micPages.join('|') + ')(\\.html)?$">',
          '    Header always set Permissions-Policy "' + microphone + '"',
          '  </FilesMatch>',
          '</IfModule>'
        ].join('\n') + '\n'
      };
    }
    if (kind === 'iis') {
      return {
        filename: 'web.config',
        content: [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<!-- AlloFlow Packets — Windows IIS security headers for ' + district.replace(/-{2,}/g, '-') + offlineNote + ' -->',
          '<configuration>',
          '  <system.webServer>',
          '    <httpProtocol>',
          '      <customHeaders>',
          '        <add name="X-Frame-Options" value="DENY" />',
          '        <add name="Content-Security-Policy" value="frame-ancestors \'none\'" />',
          '        <add name="X-Content-Type-Options" value="nosniff" />',
          '        <add name="Referrer-Policy" value="no-referrer" />',
          '        <add name="Strict-Transport-Security" value="max-age=31536000; includeSubDomains" />',
          '        <add name="Permissions-Policy" value="' + noDevices + '" />',
          '      </customHeaders>',
          '    </httpProtocol>',
          '  </system.webServer>'
        ].concat(pageRules(function (route, policy) {
          return [
            '  <location path="' + route + '">',
            '    <system.webServer><httpProtocol><customHeaders>',
            '      <remove name="Permissions-Policy" />',
            '      <add name="Permissions-Policy" value="' + policy + '" />',
            '    </customHeaders></httpProtocol></system.webServer>',
            '  </location>'
          ];
        }), ['</configuration>']).join('\n') + '\n'
      };
    }
    if (kind === 'cloudflare') {
      return {
        filename: '_headers',
        content: [
          '# AlloFlow Packets — Cloudflare Pages _headers for ' + district + offlineNote,
          '# Use the complete per-route site/_headers from the district build on Netlify.',
          '/*',
          '  X-Frame-Options: DENY',
          "  Content-Security-Policy: frame-ancestors 'none'",
          '  X-Content-Type-Options: nosniff',
          '  Referrer-Policy: no-referrer',
          '  Strict-Transport-Security: max-age=31536000; includeSubDomains',
          '  Permissions-Policy: ' + noDevices
        ].concat(pageRules(function (route, policy) {
          return ['/' + route, '  ! Permissions-Policy', '  Permissions-Policy: ' + policy];
        })).join('\n') + '\n'
      };
    }
    function nginxHeaders(policy) {
      return [
        'add_header X-Frame-Options "DENY" always;',
        'add_header Content-Security-Policy "frame-ancestors \'none\'" always;',
        'add_header X-Content-Type-Options "nosniff" always;',
        'add_header Referrer-Policy "no-referrer" always;',
        'add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;',
        'add_header Permissions-Policy "' + policy + '" always;'
      ];
    }
    return {
      filename: 'alloflow-packets-nginx.conf',
      content: [
        '# AlloFlow Packets — Nginx security headers for ' + district + offlineNote,
        '# Include inside your static HTTPS server {} block serving the built site/ folder.'
      ].concat(nginxHeaders(noDevices), pageRules(function (route, policy) {
        var section = ['', 'location = /' + route + ' {'];
        if (!/\.html$/.test(route)) section.push('  try_files $uri $uri.html =404;');
        return section.concat(nginxHeaders(policy).map(function (line) { return '  ' + line; }), ['}']);
      })).join('\n') + '\n'
    };
  }

  function formatGoogleAdminGuide(result) {
    var r = result || {};
    var cfg = r.config || {};
    var district = cfg.districtName || 'Your District';
    var domain = cfg.allowedMailboxDomain || 'yourschool.edu';
    if (r.mode === 'offline') {
      return [
        'AlloFlow Packets — Google Workspace Admin Console Guide (' + district + ')',
        'Selected Mode: Mode A — Air-Gapped Offline-Only (--offline-only)',
        '',
        'Google Cloud Console changes needed: NONE.',
        'Google Workspace Admin Console changes needed: NONE.',
        'Apps Script deployments needed: NONE.',
        '',
        'Host ONLY the built site/ folder on your internal server or static host (with strict security headers).'
      ].join('\n') + '\n';
    }
    if (r.mode === 'oauth') {
      var cid = (cfg.classroomOAuth && cfg.classroomOAuth.clientId) || '<YOUR_INTERNAL_CLIENT_ID>.apps.googleusercontent.com';
      var origins = (cfg.classroomOAuth && Array.isArray(cfg.classroomOAuth.allowedOrigins) && cfg.classroomOAuth.allowedOrigins.length)
        ? cfg.classroomOAuth.allowedOrigins.join(', ')
        : 'https://packets.' + domain;
      return [
        'AlloFlow Packets — Google Workspace & Cloud Console Guide (' + district + ')',
        'Selected Mode: Mode C — District-Owned Internal Google Cloud OAuth (Teachers OU Read-Only)',
        '',
        '1. Google Cloud Console (signed in under ' + domain + '):',
        '   - Create project (e.g., alloflow-packets-classroom).',
        '   - APIs & Services -> Library -> Enable "Google Classroom API".',
        '   - Google Auth Platform -> Branding / Audience -> User Type: INTERNAL (no public Google review needed).',
        '   - Data Access -> Add ONLY these 2 read-only scopes:',
        '       https://www.googleapis.com/auth/classroom.courses.readonly',
        '       https://www.googleapis.com/auth/classroom.rosters.readonly',
        '   - Clients -> Create OAuth Client ID -> Web application:',
        '       Authorized JavaScript origins: ' + origins,
        '       Client ID (public only; zero client secret stored): ' + cid,
        '',
        '2. Google Workspace Admin Console (admin.google.com):',
        '   - Security -> Access and data control -> API controls -> App access control -> Manage Third-Party App Access.',
        '   - Configure OAuth App Name or Client ID: ' + cid,
        '   - Scope access to Teachers Organizational Unit ONLY (never Students OU) -> Trusted.',
        '',
        '3. Optional School Apps Script Bundles (Mode B0 / B2):',
        '   - Zero-scope E2EE Live Sessions (Mailbox Lite): deploy apps-script/mailbox_lite/ (oauthScopes: []; zero Drive/email/external permissions).',
        '   - Strict DOMAIN-locked Student Portal: deploy apps-script/packets_domain_portal/ with Execute as: Me, Access: Anyone within ' + domain + '.',
        '   - Set Script Property ALLOWED_DOMAIN = ' + domain + ' on the Domain Portal.'
      ].join('\n') + '\n';
    }
    return [
      'AlloFlow Packets — Google Workspace Admin Console Guide (' + district + ')',
      'Selected Mode: Mode B — District-Owned Google Apps Script Portal (DOMAIN-Locked)',
      '',
      'Google Cloud Console project needed: NONE.',
      'Google Classroom OAuth scopes needed: NONE.',
      '',
      '1. Google Workspace Admin Console (admin.google.com):',
      '   - Apps -> Additional Google services -> Google Apps Script: ON for Teachers OU.',
      '   - Firewall / Chromebook allowlist: script.google.com and script.googleusercontent.com.',
      '',
      '2. Deploy DOMAIN-Locked School Portal (apps-script/packets_domain_portal/ v5):',
      '   - Open script.google.com under a ' + domain + ' teacher account -> paste Code.gs, Index.html, appsscript.json.',
      '   - Project Settings -> Script Properties -> Add ALLOWED_DOMAIN = ' + domain + '.',
      '   - Deploy -> New deployment -> Web app:',
      '       Execute as: Me (USER_DEPLOYING)',
      '       Who has access: Anyone within ' + domain + ' (DOMAIN)',
      '   - Built-in Teacher Console supports copyable links, +7d extend/reopen, and code-name-only turn-in checks.',
      '   - Mailbox lock in built site enforces: https://script.google.com/a/macros/' + domain + '/s/.../exec',
      '',
      '3. Optional Zero-Scope Live Sessions (Mode B0 · apps-script/mailbox_lite/):',
      '   - For live classroom sessions in AlloFlow with zero Google Drive or email permissions, deploy apps-script/mailbox_lite/ ("oauthScopes": []).',
      '   - Live payloads are end-to-end encrypted in the browser (room key stays in the URL #fragment, never sent to Google).'
    ].join('\n') + '\n';
  }

  function evaluateDistrictPreflight(result) {
    var r = result || {};
    var cfg = r.config || {};
    var checks = [];
    checks.push({
      id: 'schema',
      status: r.ok ? 'pass' : 'fail',
      label: 'Schema & field validation',
      detail: r.ok ? 'Matches alloflow-district-config/1 with zero unrecognized keys.' : (Array.isArray(r.errors) ? r.errors.join(' ') : 'Fix configuration fields above.')
    });
    var hasSecretLeak = /AFSK1[.:]|GOCSPX-|BEGIN [A-Z ]*PRIVATE KEY/i.test(String(r.serialized || ''));
    checks.push({
      id: 'secrets',
      status: hasSecretLeak ? 'fail' : 'pass',
      label: 'Zero-secret config guard',
      detail: hasSecretLeak ? 'Secret material detected! Remove private keys or client secrets.' : 'Zero private keys, zero client secrets, and zero admin tokens in config JSON.'
    });
    checks.push({
      id: 'privacy',
      status: 'pass',
      label: 'Student privacy & zero-AI posture',
      detail: 'Zero vendor backend, zero AI at student use time, code names only.'
    });
    if (r.mode === 'offline') {
      checks.push({
        id: 'network',
        status: 'pass',
        label: 'Air-gapped Mode A posture',
        detail: 'Zero external hosts required (--offline-only strips Google Drive & Classroom helpers).'
      });
    } else if (r.mode === 'oauth') {
      var hasOAuth = !!(cfg.classroomOAuth && cfg.classroomOAuth.clientId && Array.isArray(cfg.classroomOAuth.allowedOrigins) && cfg.classroomOAuth.allowedOrigins.length);
      checks.push({
        id: 'network',
        status: hasOAuth ? 'pass' : 'fail',
        label: 'Mode C Internal Google OAuth posture',
        detail: hasOAuth
          ? ('Teachers-OU read-only OAuth pinned to ' + cfg.classroomOAuth.allowedOrigins.join(', ') + (cfg.allowedMailboxDomain ? (' + mailbox locked to ' + cfg.allowedMailboxDomain) : '') + '.')
          : 'Enter your Internal Google OAuth Web Client ID and exact HTTPS origin(s).'
      });
    } else {
      checks.push({
        id: 'network',
        status: cfg.allowedMailboxDomain ? 'pass' : 'warn',
        label: 'Mode B school mailbox domain lock',
        detail: cfg.allowedMailboxDomain
          ? ('Locked strictly to /a/macros/' + cfg.allowedMailboxDomain + '/s/.../exec.')
          : 'Optional advisory: enter your school domain (e.g. school.edu) to lock mailbox URLs to your Workspace.'
      });
    }
    checks.push({
      id: 'rti',
      status: cfg.rtiDistrictPublicKey ? 'pass' : 'warn',
      label: 'District RTI recovery public key',
      detail: cfg.rtiDistrictPublicKey
        ? 'Public X25519 key (AFPK1) embedded; keep the separate PRIVATE-RECOVERY-KEY.txt offline in IT vault.'
        : 'Optional: generate an X25519 keypair above if IT wants district-level RTI vault recovery.'
    });
    return checks;
  }

  function inspectBuiltSiteManifest(rawText) {
    var parsed = null;
    try {
      parsed = parseJsonStrict(String(rawText || ''));
    } catch (_) {
      return { ok: false, error: 'Could not parse JSON. Choose packets-site-manifest.json from a built site/ folder.' };
    }
    if (!parsed || typeof parsed !== 'object' || parsed.kind !== 'alloflow-packets-site/1' || !Array.isArray(parsed.entries)) {
      return { ok: false, error: 'That JSON is not a Packets site manifest (expected kind "alloflow-packets-site/1").' };
    }
    var badHashes = 0;
    var secretFiles = [];
    var pages = [];
    var hasHeaders = false;
    var hasDrive = false;
    var hasClassroom = false;
    parsed.entries.forEach(function (e) {
      if (!e || typeof e.path !== 'string') return;
      if (!/^[a-f0-9]{64}$/i.test(String(e.sha256 || ''))) badHashes++;
      if (/\.(?:pem|key|p12)$/i.test(e.path) || /private-recovery-key|district-config\.json/i.test(e.path)) {
        secretFiles.push(e.path);
      }
      if (/^packets(?:-[a-z0-9-]+)?\.html$/i.test(e.path)) pages.push(e.path);
      if (e.path === '_headers') hasHeaders = true;
      if (e.path === 'packets-drive.html') hasDrive = true;
      if (e.path === 'classroom-import.html') hasClassroom = true;
    });
    var totalMiB = ((Number(parsed.bytes) || 0) / 1048576).toFixed(1);
    var offlineFlag = parsed.offlineOnly === true;
    var activeExternalSites = Array.isArray(parsed.otherSites)
      ? parsed.otherSites.filter(function (s) { return s && !/plain links/i.test(String(s.when || '')); })
      : [];
    var posture = (offlineFlag || (!hasDrive && !hasClassroom))
      ? (offlineFlag
        ? 'Air-Gapped Offline-Only (--offline-only; browser-enforced zero-egress CSP)'
        : 'Air-Gapped Offline-Only (no Drive or Classroom OAuth pages)')
      : (hasClassroom ? 'Mode C (includes Teacher Google Classroom OAuth helper + Drive)' : 'Mode B (includes Google Drive / Apps Script helper)');
    var offlineEgressClean = !offlineFlag || (activeExternalSites.length === 0 && !hasDrive && !hasClassroom);
    var ok = badHashes === 0 && secretFiles.length === 0 && hasHeaders && offlineEgressClean;
    var lines = [
      'Packets Site Manifest Audit: ' + (ok ? 'PASS' : 'CHECK ISSUES'),
      'Built at:       ' + String(parsed.built || '(unknown)'),
      'Posture:        ' + posture,
      'Pages:          ' + pages.length,
      'Total files:    ' + parsed.entries.length + ' (' + totalMiB + ' MiB)',
      'SHA-256 check:  ' + (badHashes === 0 ? 'All ' + parsed.entries.length + ' entries have valid 64-hex SHA-256 digests' : badHashes + ' entry(ies) missing valid SHA-256'),
      'Security _headers: ' + (hasHeaders ? 'Present' : 'MISSING'),
      'Secret-file scan:  ' + (secretFiles.length === 0 ? 'Clean (0 secret/config files inside site/)' : 'FLAGGED: ' + secretFiles.join(', '))
    ];
    if (offlineFlag) {
      lines.push('Air-gap egress:    ' + (offlineEgressClean
        ? 'Verified clean (0 active external fetch endpoints; external CSP hosts stripped)'
        : 'CHECK: unexpected external endpoint(s) listed in offline-only manifest'));
    }
    return {
      ok: ok,
      offlineOnly: offlineFlag,
      offlineEgressClean: offlineEgressClean,
      activeExternalSitesCount: activeExternalSites.length,
      pagesCount: pages.length,
      entriesCount: parsed.entries.length,
      badHashes: badHashes,
      secretFiles: secretFiles,
      hasHeaders: hasHeaders,
      hasDrive: hasDrive,
      hasClassroom: hasClassroom,
      posture: posture,
      reportText: lines.join('\n')
    };
  }

  function inspectSha256Sums(rawText) {
    var txt = String(rawText || '').replace(/^\uFEFF/, '');
    if (SECRET_LEAK_RE.test(txt)) {
      return { ok: false, error: 'Refused file: detected secret key or private credential material inside checksum text.' };
    }
    var rawLines = txt.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    if (!rawLines.length) {
      return { ok: false, error: 'That checksum file is empty. Choose SHA256SUMS.txt or DISTRICT-SHA256SUMS.txt from a built release folder.' };
    }
    var entriesCount = 0;
    var malformedLines = [];
    var duplicatePaths = [];
    var secretPaths = [];
    var seenPaths = Object.create(null);
    var schoolsMap = Object.create(null);
    var hasManifest = false;
    var hasIndexCsv = false;

    for (var i = 0; i < rawLines.length; i++) {
      var line = rawLines[i];
      var m = /^([a-f0-9]{64}) [ *](.+)$/i.exec(line);
      if (!m) {
        malformedLines.push(i + 1);
        continue;
      }
      var relPath = m[2].trim();
      if (!relPath || relPath.charAt(0) === '/' || /^[A-Za-z]:[\\/]/.test(relPath) || /(?:^|[\\/])\.\.(?:[\\/]|$)/.test(relPath)) {
        malformedLines.push(i + 1);
        continue;
      }
      entriesCount += 1;
      if (seenPaths[relPath]) duplicatePaths.push(relPath);
      seenPaths[relPath] = true;
      if (/\.(?:pem|key|p12)$/i.test(relPath) || /private-recovery-key|district-config\.json/i.test(relPath)) {
        secretPaths.push(relPath);
      }
      var sm = /^schools\/([^/]+)\/site\//.exec(relPath);
      if (sm && sm[1]) schoolsMap[sm[1]] = true;
      if (/(?:^|\/)site\/packets-site-manifest\.json$/i.test(relPath)) hasManifest = true;
      if (relPath === 'DISTRICT-ROLLOUT-INDEX.csv') hasIndexCsv = true;
    }

    var schools = Object.keys(schoolsMap).sort();
    var scope = schools.length > 0 || hasIndexCsv ? 'multi-school' : 'single-school';
    var ok = entriesCount > 0 && malformedLines.length === 0 && duplicatePaths.length === 0 && secretPaths.length === 0 && hasManifest;
    var lines = [
      'POSIX SHA256SUMS Audit: ' + (ok ? 'PASS' : 'CHECK ISSUES'),
      'Scope:           ' + (scope === 'multi-school' ? ('Multi-School District Rollout (' + schools.length + ' school' + (schools.length === 1 ? '' : 's') + ')') : 'Single-School Release'),
      'Valid entries:   ' + entriesCount + ' of ' + rawLines.length + ' line(s)',
      'Manifest listed: ' + (hasManifest ? 'Yes (packets-site-manifest.json covered)' : 'MISSING (site/packets-site-manifest.json not covered)'),
      'Malformed lines: ' + (malformedLines.length === 0 ? 'None (all 64-hex POSIX sha256sum entries)' : ('Line(s): ' + malformedLines.slice(0, 10).join(', '))),
      'Duplicate paths: ' + (duplicatePaths.length === 0 ? 'None' : duplicatePaths.slice(0, 5).join(', ')),
      'Secret-path scan: ' + (secretPaths.length === 0 ? 'Clean (0 secret/config paths listed)' : ('FLAGGED: ' + secretPaths.join(', ')))
    ];
    if (scope === 'multi-school') {
      lines.push('Rollout index:   ' + (hasIndexCsv ? 'Covered (DISTRICT-ROLLOUT-INDEX.csv)' : 'Not listed'));
      if (schools.length) lines.push('Schools covered: ' + schools.join(', '));
    }
    lines.push('CLI verify:      sha256sum -c ' + (scope === 'multi-school' ? 'DISTRICT-SHA256SUMS.txt' : 'SHA256SUMS.txt'));

    return {
      ok: ok,
      scope: scope,
      entriesCount: entriesCount,
      schoolCount: schools.length,
      schools: schools,
      malformedLines: malformedLines,
      duplicatePaths: duplicatePaths,
      secretPaths: secretPaths,
      hasManifest: hasManifest,
      hasIndexCsv: hasIndexCsv,
      reportText: lines.join('\n')
    };
  }

  function buildVerifyCommands(result) {
    var r = result || {};
    var cfg = r.config || {};
    var mode = r.mode || 'apps-script';
    var slug = r.slug || slugify(cfg.districtName || cfg.allowedMailboxDomain || 'district');
    var domain = cfg.allowedMailboxDomain || '';
    var origins = (cfg.classroomOAuth && Array.isArray(cfg.classroomOAuth.allowedOrigins)) ? cfg.classroomOAuth.allowedOrigins : [];
    var hostOrigin = origins[0] || (domain ? ('https://packets.' + domain) : 'https://packets.your-school.edu');
    var checksumsCommand = 'node dev-tools/verify_district_build.cjs --checksums=./' + slug + '-release/SHA256SUMS.txt';
    var smokeParts = ['node dev-tools/smoke_test_district_host.cjs', '--url=' + hostOrigin];
    if (mode === 'offline') smokeParts.push('--offline-only');
    else if (domain) smokeParts.push('--domain=' + domain);
    return {
      hostOrigin: hostOrigin,
      checksumsCommand: checksumsCommand,
      smokeTestCommand: smokeParts.join(' ')
    };
  }

  function formatDistrictRunbookHtml(result, opts) {
    var cvdOn = !!(opts && opts.cvdPalette);
    var cfg = (result && result.config) || {};
    var mode = (result && result.mode) || 'apps-script';
    var name = cfg.districtName || 'School District';
    var domain = cfg.allowedMailboxDomain || '';
    var verifyCmds = buildVerifyCommands(result);
    var hostOrigin = verifyCmds.hostOrigin;
    var modeTitle = mode === 'offline'
      ? 'Mode A — Air-Gapped Offline Static Build (--offline-only)'
      : (mode === 'oauth' ? 'Mode C — Internal Teacher Classroom OAuth + Domain Lock' : 'Mode B — School Google Workspace Apps Script Mailbox & DOMAIN Portal');

    var smokeSteps = mode === 'offline'
      ? [
          'Open <code>packets.html</code> and <code>packets-verify.html</code> in Chrome DevTools → Network tab.',
          'Confirm <strong>0 external requests</strong> occur during lesson building, teaching studios, and CSV Results inspection.',
          'Confirm Google-connected pages (<code>packets-drive.html</code>, <code>classroom-import.html</code>) are absent from <code>site/</code>.'
        ]
      : (mode === 'oauth'
        ? [
            'Sign in as a test <strong>Teacher</strong> in <code>' + escHtml(domain || 'your-district.edu') + '</code> on <code>classroom-import.html</code> and verify OAuth consent shows ONLY 2 read-only Classroom scopes.',
            'Sign in as a test <strong>Student</strong> account and confirm Classroom Roster Import is blocked (Teachers OU only in Workspace Admin Console).',
            'Verify Class Mailbox &amp; <code>DOMAIN</code>-locked Portal refuse external Gmail accounts and any URL outside <code>/a/macros/' + escHtml(domain || 'your-district.edu') + '/</code>.'
          ]
        : [
            'Deploy <code>apps-script/packets_domain_portal/</code> under a district Google Workspace account (Execute as: Me; Who has access: Anyone within <code>' + escHtml(domain || 'your-district.edu') + '</code>) and set Script Property <code>ALLOWED_DOMAIN</code>.',
            'Test opening a published student link from a test <strong>Student</strong> account in <code>' + escHtml(domain || 'your-district.edu') + '</code> and verify submission saves to Drive without storing student email.',
            'Confirm personal <code>@gmail.com</code> accounts are denied by Google before the portal runs.'
          ]);

    return '<!doctype html>\n<html lang="en"' + (cvdOn ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>AlloFlow Packets — IT Go-Live &amp; Cutover Runbook (' + escHtml(name) + ')</title>\n' +
      '<style>body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;margin:20px auto;max-width:780px;line-height:1.45}' +
      'h1{font-size:1.4rem;margin:0 0 4px}h2{font-size:1.05rem;margin:16px 0 6px;border-bottom:1.5px solid #124e45;padding-bottom:3px}' +
      '.meta{font-size:.9rem;color:#333;margin:0 0 12px}.box{border:1px solid #124e45;border-radius:8px;padding:10px 12px;background:#eef6f3;margin:10px 0}' +
      'ul.chk{list-style:none;padding-left:0}ul.chk li{margin:6px 0;padding-left:1.5rem;text-indent:-1.5rem}' +
      'pre{background:#f1f5f9;border:1px solid #cbd5e1;border-radius:6px;padding:8px 10px;font-size:.82rem;white-space:pre-wrap;word-break:break-all}' +
      'code{font-family:ui-monospace,Consolas,monospace;font-size:.88em}' +
      printableA11yCss(cvdOn) +
      '@media print{body{margin:10px;color:#000;background:#fff}h2,strong{color:#000}.box{background:#fff;border-color:#000}}</style>\n' +
      '</head>\n<body>\n' +
      '<h1>AlloFlow Packets — IT Go-Live &amp; Cutover Runbook</h1>\n' +
      '<p class="meta"><strong>District:</strong> ' + escHtml(name) + ' &nbsp;|&nbsp; <strong>Posture:</strong> ' + escHtml(modeTitle) + '</p>\n' +
      '<div class="box"><strong>Golden Rule:</strong> Upload <em>only</em> the verified <code>site/</code> folder to your static web host. Keep <code>docs/</code>, <code>PRIVATE-RECOVERY-KEY.txt</code>, and <code>IT-RELEASE-SUMMARY.txt</code> strictly inside your IT repository/vault.</div>\n' +
      '<h2>Phase 1 · Build &amp; Cryptographic Integrity Check</h2>\n' +
      '<pre>' + escHtml((result && result.command) || 'node dev-tools/build_district_release.cjs --out=./district-release --district-config=./district-config.json') + '</pre>\n' +
      '<ul class="chk">' +
      '<li>&#9744; Confirm <code>IT-RELEASE-SUMMARY.txt</code> reports <strong>Post-Build Verification (PASS)</strong> and record the 64-hex <code>Manifest SHA256</code> in your change ticket.</li>' +
      '<li>&#9744; Verify every file inside <code>site/</code> against <code>SHA256SUMS.txt</code> (cross-platform: <code>' + escHtml(verifyCmds.checksumsCommand) + '</code>, or POSIX <code>sha256sum -c SHA256SUMS.txt</code> / <code>DISTRICT-SHA256SUMS.txt</code>) before uploading.</li>' +
      '<li>&#9744; Confirm zero secret files (<code>PRIVATE-RECOVERY-KEY.txt</code>, <code>.env</code>, <code>client_secret</code>) exist inside <code>site/</code>.</li>' +
      '</ul>\n' +
      '<h2>Phase 2 · Static Hosting, Security Headers &amp; Live Host Smoke Test</h2>\n' +
      '<ul class="chk">' +
      '<li>&#9744; Deploy <code>site/</code> to <code>' + escHtml(hostOrigin) + '</code> (HTTPS only) and apply the matching server config from <code>docs/server-headers/</code> (or Cloudflare Pages automatic <code>_headers</code>).</li>' +
      '<li>&#9744; Verify HTTP response headers include <code>X-Frame-Options: DENY</code>, <code>X-Content-Type-Options: nosniff</code>, <code>Referrer-Policy: no-referrer</code>, and HSTS.</li>' +
      '<li>&#9744; Run the automated live HTTPS host smoke test (verifies manifest SHA-256 parity, headers, Permissions-Policy, and posture rules):</li>' +
      '</ul>\n' +
      '<pre>' + escHtml(verifyCmds.smokeTestCommand) + '</pre>\n' +
      '<ul class="chk">' +
      '<li>&#9744; Open <code>' + escHtml(hostOrigin) + '/packets-verify.html</code> and confirm built-in self-check passes cleanly.</li>' +
      '</ul>\n' +
      '<h2>Phase 3 · Posture-Specific Smoke Tests</h2>\n' +
      '<ul class="chk">' + smokeSteps.map(function (s) { return '<li>&#9744; ' + s + '</li>'; }).join('\n') + '</ul>\n' +
      '<h2>Phase 4 · Pilot Teacher Launch &amp; Sign-Off</h2>\n' +
      '<ul class="chk">' +
      '<li>&#9744; Share <code>' + escHtml(hostOrigin) + '/packets.html</code> and <code>/packets-lesson-block.html</code> with pilot teachers and instructional coaches.</li>' +
      '<li>&#9744; Remind teachers: use code names only; student files require zero accounts and zero AI.</li>' +
      '<li>&#9744; IT Lead Sign-Off: ___________________________ &nbsp; Date: ______________</li>' +
      '</ul>\n' +
      '<p class="meta">AlloFlow Packets · Zero scripts · Zero vendor backend · Zero student PII.</p>\n' +
      '</body>\n</html>\n';
  }

  function formatTeacherRolloutCardHtml(result, opts) {
    var cvdOn = !!(opts && opts.cvdPalette);
    var cfg = (result && result.config) || {};
    var mode = (result && result.mode) || 'apps-script';
    var district = cfg.districtName || 'Your School District';
    var domain = cfg.allowedMailboxDomain || '';
    var origins = (cfg.classroomOAuth && Array.isArray(cfg.classroomOAuth.allowedOrigins)) ? cfg.classroomOAuth.allowedOrigins : [];
    var hostOrigin = origins[0] || (domain ? ('https://packets.' + domain) : 'https://packets.your-school.edu');
    var modeBadge = mode === 'offline'
      ? 'Mode A · Zero-Google Offline Static Site'
      : (mode === 'oauth' ? 'Mode C · District Site + Teacher-Only Google Classroom Import' : 'Mode B · School Google Workspace Apps Script & DOMAIN Portal');

    var step1Html = mode === 'offline'
      ? '<p>Open <code>packets-class.html</code> and enter student <strong>code names</strong> (never real names). Save offline student <code>.html</code> files to share via your school LMS or Chromebook folder — or turn on <strong>Sealed QR</strong> (<code>packets-qr.html</code>) to scan results offline.</p>'
      : (mode === 'oauth'
        ? '<p>Open <code>classroom-import.html</code> and sign in once with your <strong>@' + escHtml(domain || 'school.edu') + '</strong> teacher Google account (read-only). Packets automatically maps your Google Classroom roster to private <strong>code names</strong> on your device — students never sign in.</p>'
        : '<p>Open <code>packets-class.html</code>, add student <strong>code names</strong>, and connect your school <strong>@' + escHtml(domain || 'school.edu') + '</strong> Class Mailbox or <code>DOMAIN</code>-locked Student Portal (<code>packets-drive.html</code>) so completed work returns privately to your own Google Drive.</p>');

    var step3Extra = mode === 'offline'
      ? 'Export 2-up multilingual <strong>Family Practice Notes</strong> (22 languages), printable worksheets, and air-gapped self-grading student quizzes or paper quiz keys in <code>packets-quiz-export.html</code>. Drop returned CSV/JSON files into <code>packets-results.html</code>.'
      : 'Export 2-up multilingual <strong>Family Practice Notes</strong> (22 languages), 1-click <strong>Google Form quizzes, offline student quizzes, or paper quiz backups</strong> (<code>packets-drive.html</code> / <code>packets-quiz-export.html</code>), and send CSV/Docs/Slides directly to your school Google Drive.';

    return '<!doctype html>\n<html lang="en"' + (cvdOn ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>AlloFlow Packets — Teacher Day-1 Quick-Start Card (' + escHtml(district) + ')</title>\n' +
      '<style>@page{size:letter;margin:12mm}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;margin:18px auto;max-width:760px;line-height:1.42}' +
      'h1{font-size:1.38rem;margin:0 0 4px}h2{font-size:1.05rem;margin:14px 0 4px;color:#124e45}' +
      '.meta{font-size:.9rem;color:#333;margin:0 0 12px}.banner{border:2px solid #124e45;border-radius:10px;padding:10px 14px;background:#eef6f3;margin:0 0 14px}' +
      '.grid{display:grid;grid-template-columns:1fr;gap:10px}.card{border:1.5px solid #cbd5e1;border-radius:10px;padding:10px 14px;background:#fff}' +
      '.card p{margin:4px 0 0;font-size:.93rem}.keys{border:1.5px solid #124e45;border-radius:8px;padding:8px 12px;background:#f8fafc;margin-top:14px;font-size:.88rem}' +
      'code{font-family:ui-monospace,Consolas,monospace;font-size:.86em;background:#f1f5f9;padding:1px 4px;border-radius:4px}' +
      printableA11yCss(cvdOn) +
      '@media print{body{margin:0;color:#000;background:#fff}h2,strong{color:#000}.banner,.card,.keys{background:#fff;border-color:#000}}</style>\n' +
      '</head>\n<body>\n' +
      '<h1>AlloFlow Packets — Teacher Day-1 Quick-Start Card</h1>\n' +
      '<p class="meta"><strong>School / District:</strong> ' + escHtml(district) + ' &nbsp;|&nbsp; <strong>Posture:</strong> ' + escHtml(modeBadge) + '</p>\n' +
      '<div class="banner"><strong>Bookmark your district Packets site:</strong> <code>' + escHtml(hostOrigin) + '</code><br>' +
      '<span>Zero AI at student use time · Zero student accounts for offline files · Always use code names only (no student real names in Packets files).</span></div>\n' +
      '<div class="grid">\n' +
      '<div class="card"><h2>Step 1 · Set Up Your Small Groups or Class (2 minutes)</h2>' + step1Html + '</div>\n' +
      '<div class="card"><h2>Step 2 · Run Mon–Fri Small-Group Studios &amp; Timed Lesson Blocks</h2>' +
      '<p>Open <code>packets-week-planner.html</code> to organize Mon–Fri small groups across 17 K–12 Literacy &amp; Visual Math studios, then click <strong>Launch rotation in Lesson Block</strong> (<code>packets-lesson-block.html</code>) for timed steps, Board mode, and the 12-studio Firm-Up Radar.</p></div>\n' +
      '<div class="card"><h2>Step 3 · Share Practice, Family Notes &amp; Check Progress</h2>' +
      '<p>' + step3Extra + '</p></div>\n' +
      '</div>\n' +
      '<div class="keys"><strong>On-Screen Teaching Studio Shortcuts:</strong> <code>Space</code> next step &nbsp;|&nbsp; <code>V</code> toggle visual scaffold &nbsp;|&nbsp; <code>R</code> reveal answer &nbsp;|&nbsp; <code>G</code> Got it · <code>N</code> Not yet &nbsp;|&nbsp; <code>Z</code> Undo &nbsp;|&nbsp; <code>B</code>/<code>Esc</code> Board mode</div>\n' +
      '<p class="meta">AlloFlow Packets · District Teacher Rollout Handout · Open-source AGPL-3.0 · Zero scripts · Zero tracking.</p>\n' +
      '</body>\n</html>\n';
  }

  function resolveDocxLib(opts) {
    var o = opts || {};
    var lib = o.docxLib || (root && root.AlloPacketDocx);
    if (!lib && typeof require === 'function') {
      try { lib = require('./packets_docx.js'); } catch (_) {}
    }
    return lib && typeof lib.buildGeneralHandoutDocx === 'function' ? lib : null;
  }

  function buildItSecurityBriefDocx(result, opts) {
    var docxLib = resolveDocxLib(opts);
    if (!docxLib) return null;
    var r = result || {};
    var cfg = r.config || {};
    var slug = r.slug || slugify(cfg.districtName || cfg.allowedMailboxDomain || 'district');
    var district = cfg.districtName || cfg.allowedMailboxDomain || 'Your School District';
    var modeLabel = r.mode === 'offline'
      ? 'Mode A · Zero-Google Air-Gapped Offline (--offline-only)'
      : (r.mode === 'oauth' ? 'Mode C · District-Hosted Site + Teacher-Only Internal Google Classroom OAuth' : 'Mode B · School Google Apps Script (DOMAIN Portal / Class Mailbox)');
    var domains = r.mode === 'offline'
      ? 'None — 100% air-gapped static HTML/JS (connect-src none everywhere)'
      : (r.mode === 'oauth'
        ? 'script.google.com, script.googleusercontent.com, accounts.google.com, classroom.googleapis.com, oauth2.googleapis.com'
        : 'script.google.com, script.googleusercontent.com');
    var rows = [
      ['Deployment posture', modeLabel],
      ['Vendor server / cloud', 'None. Static files hosted by the district; zero data passes through AlloFlow servers.'],
      ['AI at student use time', 'None. Zero generative AI calls, zero student profiling, zero behavioral telemetry.'],
      ['Student identity', 'Code names only (real names stay strictly on the teacher device). Offline student files enforce connect-src none.'],
      ['Mailbox domain lock', cfg.allowedMailboxDomain ? ('Locked strictly to ' + cfg.allowedMailboxDomain + ' (/a/macros/' + cfg.allowedMailboxDomain + '/s/.../exec)') : 'Not locked (personal or Workspace /exec URLs allowed)'],
      ['External network allowlist', domains],
      ['RTI recovery key', cfg.rtiDistrictPublicKey ? 'District X25519 public key (AFPK1) embedded; private key stays solely in IT vault.' : 'Optional (not enabled in this config)'],
      ['Verified build command', r.command || 'node dev-tools/build_district_release.cjs --out=./district-release']
    ];
    if (r.mode !== 'offline') {
      rows.splice(5, 0, ['Zero-scope live option', 'Mailbox Lite (apps-script/mailbox_lite/) uses oauthScopes: [] (zero Drive/email/external permissions) with browser E2EE.']);
    }
    if (r.mode === 'oauth' && cfg.classroomOAuth) {
      rows.push(['Internal OAuth Client ID', cfg.classroomOAuth.clientId + ' (public ID only; zero client secret; Teachers OU read-only scopes)']);
      rows.push(['Authorized HTTPS origins', (cfg.classroomOAuth.allowedOrigins || []).join(', ')]);
    }
    return docxLib.buildGeneralHandoutDocx({
      title: 'AlloFlow Packets — IT Security & Privacy Review Brief',
      subtitle: 'Prepared for: ' + district + ' · Open-source AGPL-3.0 · Zero vendor backend · Zero AI',
      directions: 'Editable district review brief. Every built file is SHA-256 verified against packets-site-manifest.json and SHA256SUMS.txt, scanned for secret leaks, and shipped with DENY framing & no-referrer headers.',
      hideHeaderFields: true,
      answerKeyOn: false,
      density: 'compact',
      sections: [{
        type: 'table',
        heading: 'Security, Privacy & Network Summary',
        columns: ['Control / Area', 'District Configuration & Fact'],
        rows: rows
      }]
    }, {
      filename: slug + '-IT-Security-Review-Brief.docx',
      hideHeaderFields: true,
      answerKeyOn: false,
      density: 'compact'
    });
  }

  function buildTeacherRolloutCardDocx(result, opts) {
    var docxLib = resolveDocxLib(opts);
    if (!docxLib) return null;
    var r = result || {};
    var cfg = r.config || {};
    var slug = r.slug || slugify(cfg.districtName || cfg.allowedMailboxDomain || 'district');
    var mode = r.mode || 'apps-script';
    var district = cfg.districtName || 'Your School District';
    var domain = cfg.allowedMailboxDomain || '';
    var origins = (cfg.classroomOAuth && Array.isArray(cfg.classroomOAuth.allowedOrigins)) ? cfg.classroomOAuth.allowedOrigins : [];
    var hostOrigin = origins[0] || (domain ? ('https://packets.' + domain) : 'https://packets.your-school.edu');
    var modeBadge = mode === 'offline'
      ? 'Mode A · Zero-Google Offline Static Site'
      : (mode === 'oauth' ? 'Mode C · District Site + Teacher-Only Google Classroom Import' : 'Mode B · School Google Workspace Apps Script & DOMAIN Portal');
    var step1 = mode === 'offline'
      ? 'Open packets-class.html and enter student code names (never real names). Save offline .html files for your LMS/Chromebook folder or enable Sealed QR (packets-qr.html).'
      : (mode === 'oauth'
        ? ('Open classroom-import.html and sign in once with your @' + (domain || 'school.edu') + ' teacher account (read-only) to map your roster to private code names. Students never sign in.')
        : ('Open packets-class.html, enter student code names, and connect your @' + (domain || 'school.edu') + ' Class Mailbox or DOMAIN-locked Student Portal (packets-drive.html) so work saves privately to your Drive.'));
    var step3 = mode === 'offline'
      ? 'Export 2-up 22-language Family Practice Notes, Word/HTML worksheets, and air-gapped self-grading student quizzes or Classroom Quiz Kits (.zip) in packets-quiz-export.html. Drop CSV/JSON files into packets-results.html.'
      : 'Export 2-up 22-language Family Practice Notes, 1-click Google Forms, offline student quizzes, Word quizzes, or Classroom Quiz Kits (.zip), and send CSV/Docs/Slides straight to your school Drive.';
    return docxLib.buildGeneralHandoutDocx({
      title: 'AlloFlow Packets — Teacher Day-1 Quick-Start Card',
      subtitle: district + ' · ' + modeBadge + ' · Site: ' + hostOrigin,
      directions: 'Customize this editable card with your school helpdesk or instructional coach contact info. Zero AI at student use time · Zero student accounts for offline files · Always use code names only.',
      hideHeaderFields: true,
      answerKeyOn: false,
      density: 'compact',
      sections: [{
        type: 'table',
        heading: '3-Step Classroom Quick Start (17 K–12 Studios)',
        columns: ['Step', 'What to Do'],
        rows: [
          ['Step 1 · Set Up Small Groups (2 min)', step1],
          ['Step 2 · Run Mon–Fri Studios & Blocks', 'Open packets-week-planner.html for Mon–Fri groups across 17 K–12 Literacy & Visual Math studios, then click Launch rotation in Lesson Block (packets-lesson-block.html) for timers, Board mode, and the 12-studio Firm-Up Radar.'],
          ['Step 3 · Share Practice & Check Results', step3],
          ['Studio Keyboard Shortcuts', 'Space next step · V visual scaffold · R reveal answer · G Got it / N Not yet · Z Undo · A+ Larger text · B / Esc Board mode']
        ]
      }]
    }, {
      filename: slug + '-Teacher-Day-1-Quick-Card.docx',
      hideHeaderFields: true,
      answerKeyOn: false,
      density: 'compact'
    });
  }

  function buildDistrictItKitZip(result, opts) {
    var o = opts || {};
    var r = result || {};
    if (!r.ok) return null;
    var zipLib = o.zipLib || (root && root.AlloPacketZip);
    if (!zipLib && typeof require === 'function') {
      try { zipLib = require('./packets_zip.js'); } catch (_) {}
    }
    if (!zipLib || typeof zipLib.create !== 'function') return null;

    var cfg = r.config || {};
    var slug = r.slug || slugify(cfg.districtName || cfg.allowedMailboxDomain || 'district');
    var docxLib = resolveDocxLib(o);
    var zip = zipLib.create();
    var files = [];

    function addTextSafe(name, text) {
      var str = String(text || '');
      if (SECRET_LEAK_RE.test(str)) {
        throw new Error('Refused to package District IT Kit: secret key material detected in ' + name);
      }
      zip.add(name, str);
      files.push(name);
    }
    function addBytes(name, bytes) {
      zip.add(name, bytes);
      files.push(name);
    }

    addTextSafe(r.configFileName || (slug + '-district-config.json'), r.serialized);
    if (r.mode === 'oauth' && r.oauthLoader) {
      addTextSafe(slug + '-classroom-oauth-loader.json', JSON.stringify(r.oauthLoader, null, 2) + '\n');
    }
    addTextSafe('docs/IT-Security-Review-Brief.html', formatItSecurityBriefHtml(r));
    if (docxLib) {
      var briefDocx = buildItSecurityBriefDocx(r, { docxLib: docxLib });
      if (briefDocx && briefDocx.bytes) addBytes('docs/IT-Security-Review-Brief.docx', briefDocx.bytes);
    }
    addTextSafe('docs/IT-Go-Live-Runbook.html', formatDistrictRunbookHtml(r));
    addTextSafe('docs/TEACHER-DAY-1-QUICK-CARD.html', formatTeacherRolloutCardHtml(r));
    if (docxLib) {
      var cardDocx = buildTeacherRolloutCardDocx(r, { docxLib: docxLib });
      if (cardDocx && cardDocx.bytes) addBytes('docs/TEACHER-DAY-1-QUICK-CARD.docx', cardDocx.bytes);
    }
    addTextSafe('docs/IT-Allowlist-Checklist.txt', formatItChecklist(r));
    addTextSafe('docs/IT-Approval-Email.txt', formatAdminEmailSnippet(r));
    addTextSafe('docs/GOOGLE-WORKSPACE-ADMIN-GUIDE.txt', formatGoogleAdminGuide(r));
    if (o.chromebook) {
      var policy = buildChromebookFleetPolicy({ origin: o.chromebook.origin, appBase: o.chromebook.appBase,
        districtName: cfg.districtName, hostingPath: r.mode, progressHub: cfg.progressHub });
      if (!policy.ok) throw new Error(policy.error);
      addTextSafe('chrome/ManagedBookmarks.json', policy.bookmarksJson);
      addTextSafe('chrome/ADMIN-SETUP.txt', policy.instructions);
      addTextSafe('chrome/PRINCIPAL-QUICK-START.html', principalSheet(policy));
    }

    ['nginx', 'apache', 'iis', 'cloudflare'].forEach(function (hostKind) {
      var hdr = formatServerHeadersConfig(hostKind, r);
      if (hdr && hdr.filename && hdr.content) {
        addTextSafe('server-headers/' + hdr.filename, hdr.content);
      }
    });

    var verifyCmds = buildVerifyCommands(r);
    var readme = [
      'AlloFlow Packets — District IT Review & Rollout Kit',
      '===================================================',
      'District: ' + (cfg.districtName || '(not set)'),
      'Mode:     ' + r.mode,
      'Domain:   ' + (cfg.allowedMailboxDomain || '(open / offline-only)'),
      '',
      'Security Guarantee:',
      '  - Zero secrets, zero client secrets, and zero private RTI recovery keys are included in this ZIP.',
      '  - Keep any PRIVATE-RECOVERY-KEY.txt strictly in your IT password vault (never inside this kit or site/).',
      '',
      'Step 1 — One-Command Verified Static Site Build:',
      '  ' + (r.command || 'node dev-tools/build_district_release.cjs --out=./district-release'),
      '',
      'Step 2 — Cross-Platform Pre-Upload Checksum Audit (Windows/macOS/Linux):',
      '  ' + verifyCmds.checksumsCommand,
      '',
      'Step 3 — Post-Deploy Live HTTPS Host Smoke Test:',
      '  ' + verifyCmds.smokeTestCommand,
      '',
      'Included Files (' + (files.length + 1) + '):',
      files.map(function (f) { return '  - ' + f; }).join('\n'),
      '  - README-START-HERE.txt',
      ''
    ].join('\n');
    addTextSafe('README-START-HERE.txt', readme);

    return {
      filename: slug + '-district-it-kit.zip',
      parts: zip.finish(),
      files: files,
      count: files.length,
      bytes: zip.bytes
    };
  }

  function buildMultiSchoolRoster(linesText, baseResult) {
    var raw = String(linesText || '');
    if (/\bAFSK1\.|\bGOCSPX-|PRIVATE KEY/i.test(raw)) {
      return { ok: false, error: 'Refused: never paste private keys or client secrets into the school roster.' };
    }
    var cfg = (baseResult && baseResult.config) || {};
    var slug = (baseResult && baseResult.slug) || slugify(cfg.districtName || 'district');
    var defaultMode = (baseResult && baseResult.mode) || 'apps-script';
    var lines = raw.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var schools = [];
    var seen = Object.create(null);

    for (var i = 0; i < lines.length && schools.length < 50; i++) {
      var parts = lines[i].split('|').map(function (s) { return s.trim(); });
      var name = String(parts[0] || '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 100);
      if (!name) continue;
      var rawMode = String(parts[1] || defaultMode).toLowerCase();
      var mode = rawMode === 'offline' || rawMode === 'a' ? 'offline' : (rawMode === 'oauth' || rawMode === 'c' ? 'oauth' : 'apps-script');
      var baseId = slugify(name);
      var id = baseId;
      var n = 2;
      while (seen[id]) { id = baseId + '-' + n; n += 1; }
      seen[id] = true;
      var entry = { id: id, name: name, mode: mode };
      if (parts[2] && /^https:\/\//i.test(parts[2])) entry.origins = [parts[2]];
      schools.push(entry);
    }

    if (!schools.length) {
      return { ok: false, error: 'Enter at least one school (e.g., Cedar Elementary | offline).' };
    }
    var roster = {
      kind: 'alloflow-multi-school-roster/1',
      version: 1,
      districtName: cfg.districtName || 'School District',
      allowedMailboxDomain: cfg.allowedMailboxDomain || '',
      schools: schools
    };
    if (cfg.rtiDistrictPublicKey) roster.rtiDistrictPublicKey = cfg.rtiDistrictPublicKey;
    if (cfg.classroomOAuth && cfg.classroomOAuth.clientId) {
      roster.classroomOAuth = { clientId: cfg.classroomOAuth.clientId };
    }
    var filename = slug + '-schools-roster.json';
    var rolloutDir = './' + slug + '-rollout';
    var planCommand = 'node dev-tools/build_multi_school_release.cjs --roster=./' + filename + ' --plan';
    var command = 'node dev-tools/build_multi_school_release.cjs --roster=./' + filename + ' --out=' + rolloutDir;
    var checksumsCommand = 'node dev-tools/verify_district_build.cjs --checksums=' + rolloutDir + '/DISTRICT-SHA256SUMS.txt';
    var smokeTestCommand = 'node dev-tools/smoke_test_district_host.cjs --rollout-index=' + rolloutDir + '/DISTRICT-ROLLOUT-INDEX.csv';
    var matrix = schools.map(function (sc) {
      var modeLabel = sc.mode === 'offline' ? 'Mode A (Offline)' : (sc.mode === 'oauth' ? 'Mode C (OAuth)' : 'Mode B (Apps Script)');
      var hasClient = !!(roster.classroomOAuth && roster.classroomOAuth.clientId);
      var hasOrigin = !!(Array.isArray(sc.origins) && sc.origins.length);
      var status = 'pass';
      var note = sc.mode === 'offline'
        ? 'Air-gapped static build (--offline-only).'
        : (sc.mode === 'oauth'
          ? (hasClient && hasOrigin
            ? ('OAuth ready for ' + sc.origins[0])
            : ('Needs ' + (!hasClient ? 'Mode C OAuth Client ID above' : '') + (!hasClient && !hasOrigin ? ' + ' : '') + (!hasOrigin ? '3rd column https:// origin' : '') + '.'))
          : (roster.allowedMailboxDomain ? ('Mailbox locked to ' + roster.allowedMailboxDomain) : 'Open Apps Script mailbox (optional: set domain above).'));
      if (sc.mode === 'oauth' && (!hasClient || !hasOrigin)) status = 'fail';
      else if (sc.mode === 'apps-script' && !roster.allowedMailboxDomain) status = 'warn';
      return {
        id: sc.id,
        name: sc.name,
        mode: sc.mode,
        modeLabel: modeLabel,
        origin: hasOrigin ? sc.origins[0] : '',
        status: status,
        note: note
      };
    });
    return {
      ok: true,
      filename: filename,
      planCommand: planCommand,
      command: command,
      checksumsCommand: checksumsCommand,
      smokeTestCommand: smokeTestCommand,
      matrix: matrix,
      roster: roster,
      serialized: JSON.stringify(roster, null, 2) + '\n'
    };
  }

  function parseExistingMultiSchoolRoster(rawText) {
    var txt = String(rawText || '');
    if (SECRET_LEAK_RE.test(txt)) {
      return { ok: false, error: 'Refused file: detected secret key or client secret material inside the roster JSON.' };
    }
    var parsed = null;
    try {
      parsed = parseJsonStrict(txt);
    } catch (_) {
      return { ok: false, error: 'Could not parse that file as valid JSON.' };
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || parsed.kind !== 'alloflow-multi-school-roster/1' || !Array.isArray(parsed.schools) || !parsed.schools.length) {
      return { ok: false, error: 'Choose a valid alloflow-multi-school-roster/1 JSON file with at least one school.' };
    }
    var lines = parsed.schools.slice(0, 50).map(function (sc) {
      if (!sc || typeof sc !== 'object' || !sc.name) return '';
      var mode = sc.mode === 'offline' ? 'offline' : (sc.mode === 'oauth' ? 'oauth' : 'apps-script');
      var origin = Array.isArray(sc.origins) && sc.origins[0] ? String(sc.origins[0]).trim() : '';
      return origin ? (sc.name + ' | ' + mode + ' | ' + origin) : (sc.name + ' | ' + mode);
    }).filter(Boolean);
    if (!lines.length) {
      return { ok: false, error: 'No valid school rows were found inside that roster JSON.' };
    }
    return {
      ok: true,
      districtName: typeof parsed.districtName === 'string' ? parsed.districtName : '',
      domain: typeof parsed.allowedMailboxDomain === 'string' ? parsed.allowedMailboxDomain : '',
      rtiPublicKey: typeof parsed.rtiDistrictPublicKey === 'string' ? parsed.rtiDistrictPublicKey : '',
      clientId: parsed.classroomOAuth && typeof parsed.classroomOAuth.clientId === 'string' ? parsed.classroomOAuth.clientId : '',
      firstOrigin: (parsed.schools.find(function (sc) { return sc && Array.isArray(sc.origins) && sc.origins[0]; }) || { origins: [''] }).origins[0] || '',
      linesText: lines.join('\n'),
      schoolCount: lines.length
    };
  }

  function diffDistrictConfigs(prevFields, nextFields) {
    var prev = prevFields || {};
    var next = nextFields || {};
    var modeName = function (m) {
      if (m === 'offline') return 'Mode A (Air-Gapped Offline)';
      if (m === 'oauth') return 'Mode C (Internal Classroom OAuth)';
      return 'Mode B (Apps Script Mailbox & Portal)';
    };
    var normText = function (v) { return String(v == null ? '' : v).trim(); };
    var normLines = function (v) {
      return String(v == null ? '' : v).split(/[\r\n,]+/).map(function (s) { return s.trim(); }).filter(Boolean).sort().join(', ');
    };
    var summarizeKey = function (k) {
      var s = normText(k);
      if (!s) return '(none)';
      return s.length > 22 ? (s.slice(0, 12) + '…' + s.slice(-6)) : s;
    };

    var specs = [
      { field: 'mode', label: 'Deployment mode', before: modeName(prev.mode), after: modeName(next.mode), impact: 'high' },
      { field: 'progressHubMode', label: 'Progress Hub', before: prev.progressHubMode || 'none', after: next.progressHubMode || 'none', impact: 'high' },
      { field: 'progressHubUrl', label: 'Progress Hub URL', before: normText(prev.progressHubUrl), after: normText(next.progressHubUrl), impact: 'high' },
      { field: 'name', label: 'District / school label', before: normText(prev.name) || '(blank)', after: normText(next.name) || '(blank)', impact: 'low' },
      { field: 'domain', label: 'Google Workspace domain lock', before: normText(prev.domain).toLowerCase() || '(none)', after: normText(next.domain).toLowerCase() || '(none)', impact: 'high' },
      { field: 'clientId', label: 'OAuth Client ID', before: normText(prev.clientId) || '(none)', after: normText(next.clientId) || '(none)', impact: 'high' },
      { field: 'origins', label: 'Authorized HTTPS origins', before: normLines(prev.origins) || '(none)', after: normLines(next.origins) || '(none)', impact: 'high' },
      { field: 'allowedAccountIds', label: 'Allowed teacher account IDs', before: normLines(prev.allowedAccountIds) || '(any Internal teacher)', after: normLines(next.allowedAccountIds) || '(any Internal teacher)', impact: 'medium' },
      { field: 'rtiPublicKey', label: 'RTI recovery public key', before: summarizeKey(prev.rtiPublicKey), after: summarizeKey(next.rtiPublicKey), impact: 'high' },
      { field: 'progressHubMode', label: 'District Progress Hub mode', before: normText(prev.progressHubMode) || 'none', after: normText(next.progressHubMode) || 'none', impact: 'high' },
      { field: 'progressHubUrl', label: 'District Progress Hub URL', before: normText(prev.progressHubUrl).replace(/\/+$/, '') || '(none)', after: normText(next.progressHubUrl).replace(/\/+$/, '') || '(none)', impact: 'high' }
    ];

    var changes = specs.filter(function (sp) { return sp.before !== sp.after; });
    var requiresRebuild = changes.some(function (c) { return c.impact === 'high' || c.impact === 'medium' || c.field === 'name'; });
    var summary = changes.length
      ? (changes.length + (changes.length === 1 ? ' field changed' : ' fields changed') + (requiresRebuild ? ' — re-run build_district_release.cjs and redeploy site/ after downloading.' : '.'))
      : 'No changes yet compared to loaded config.';

    return {
      changed: changes.length > 0,
      count: changes.length,
      requiresRebuild: requiresRebuild,
      summary: summary,
      changes: changes
    };
  }

  function cleanWorkspaceIdentifier(raw, maxLen) {
    var s = String(raw == null ? '' : raw)
      .replace(/[^A-Za-z0-9_.-]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, maxLen || 48);
    if (s === '__proto__' || s === 'constructor' || s === 'prototype') return '';
    return s;
  }

  function normalizeWorkspaceRole(raw) {
    var r = String(raw || '').trim().toLowerCase();
    if (r === 'principal' || r === 'school_admin' || r === 'building_admin') return 'principal';
    if (r === 'specialist' || r === 'coach' || r === 'interventionist') return 'specialist';
    if (r === 'district_admin' || r === 'admin') return 'district_admin';
    return 'teacher';
  }

  function generateSecureHexToken(byteLen, cryptoObj) {
    var n = Math.max(16, Math.min(64, Number(byteLen) || 24));
    var c = cryptoObj || (root && root.crypto) || (typeof globalThis !== 'undefined' && globalThis.crypto) || null;
    if (!c || typeof c.getRandomValues !== 'function') {
      throw new Error('Cryptographically secure random generator (crypto.getRandomValues) is unavailable in this browser.');
    }
    var bytes = new Uint8Array(n);
    c.getRandomValues(bytes);
    var hex = '';
    for (var i = 0; i < bytes.length; i++) {
      hex += (bytes[i] < 16 ? '0' : '') + bytes[i].toString(16);
    }
    return hex;
  }

  function parseCsvRecordLine(line) {
    var cells = [];
    var cell = '';
    var inQuotes = false;
    var s = String(line || '');
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (inQuotes) {
        if (ch === '"') {
          if (s.charAt(i + 1) === '"') { cell += '"'; i += 1; }
          else inQuotes = false;
        } else {
          cell += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        cells.push(cell.trim());
        cell = '';
      } else {
        cell += ch;
      }
    }
    cells.push(cell.trim());
    return cells;
  }

  function isEducatorHeaderRow(parts) {
    if (!Array.isArray(parts) || parts.length < 2) return false;
    var c0 = String(parts[0] || '').trim().toLowerCase();
    var c1 = String(parts[1] || '').trim().toLowerCase();
    return /^(?:role|user_?role|account_?role)$/.test(c0) && /^(?:id|educator_?id|teacher_?id|user_?id|sourced_?id)$/.test(c1);
  }

  function parseWorkspaceEducators(rawText, defaultSchoolId) {
    var txt = String(rawText || '').replace(/^\uFEFF/, '');
    if (SECRET_LEAK_RE.test(txt)) {
      return { ok: false, error: 'Refused: never paste private keys or client secrets into the educator list.' };
    }
    var fallbackSchool = cleanWorkspaceIdentifier(defaultSchoolId, 48) || 'sch_east';
    var physicalLines = txt.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    if (!physicalLines.length) {
      return {
        ok: true,
        educators: [{ role: 'teacher', id: 't_rm104', classId: 'cls_rm104', schoolId: fallbackSchool }]
      };
    }

    var rowPartsList = [];
    for (var li = 0; li < physicalLines.length; li++) {
      var line = physicalLines[li];
      if (line.indexOf('|') >= 0) {
        var commaSegs = line.indexOf(',') >= 0 ? parseCsvRecordLine(line).filter(Boolean) : [];
        if (commaSegs.length > 1 && commaSegs.every(function (seg) { return seg.indexOf('|') >= 0; })) {
          for (var si = 0; si < commaSegs.length; si++) {
            rowPartsList.push(commaSegs[si].split('|').map(function (p) { return p.trim(); }));
          }
        } else {
          rowPartsList.push(line.split('|').map(function (p) { return p.trim(); }));
        }
      } else if (line.indexOf('\t') >= 0) {
        rowPartsList.push(line.split('\t').map(function (p) { return p.trim().replace(/^"(.*)"$/, '$1').trim(); }));
      } else if (line.indexOf(',') >= 0) {
        rowPartsList.push(parseCsvRecordLine(line));
      } else {
        rowPartsList.push([line]);
      }
    }

    var educators = [];
    for (var i = 0; i < rowPartsList.length && educators.length < 200; i++) {
      var parts = rowPartsList[i];
      if (!parts.length || isEducatorHeaderRow(parts)) continue;
      if (parts.length === 1) {
        var singleId = cleanWorkspaceIdentifier(parts[0], 48);
        if (!singleId) continue;
        educators.push({ role: 'teacher', id: singleId, classId: '', schoolId: fallbackSchool });
        continue;
      }
      var role = normalizeWorkspaceRole(parts[0]);
      var id = cleanWorkspaceIdentifier(parts[1], 48) || (role + '_' + (educators.length + 1));
      var classId = parts.length >= 3 ? cleanWorkspaceIdentifier(parts[2], 48) : '';
      var schoolId = (parts.length >= 4 && cleanWorkspaceIdentifier(parts[3], 48))
        ? cleanWorkspaceIdentifier(parts[3], 48)
        : fallbackSchool;
      educators.push({ role: role, id: id, classId: classId, schoolId: schoolId });
    }
    if (!educators.length) {
      return {
        ok: true,
        educators: [{ role: 'teacher', id: 't_rm104', classId: 'cls_rm104', schoolId: fallbackSchool }]
      };
    }
    return { ok: true, educators: educators };
  }

  var parseTeacherRoleLines = parseWorkspaceEducators;

  function buildWorkspaceScriptProperties(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var districtRaw = String(o.districtName || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 120);
    if (SECRET_LEAK_RE.test(districtRaw)) {
      return { ok: false, error: 'Refused: never paste private keys or client secrets into the district name.' };
    }
    var parsed = parseWorkspaceEducators(o.educatorsText, o.defaultSchoolId);
    if (!parsed.ok) return parsed;

    var districtName = districtRaw || 'Sample School District';
    var cryptoObj = o.crypto || null;
    var usedTokens = Object.create(null);
    function nextUniqueToken() {
      for (var tries = 0; tries < 8; tries++) {
        var tok = generateSecureHexToken(24, cryptoObj);
        if (!usedTokens[tok]) {
          usedTokens[tok] = true;
          return tok;
        }
      }
      throw new Error('Failed to generate unique cryptographic token.');
    }

    var adminToken;
    var teacherTokensMap = Object.create(null);
    var issuedEducators = [];
    try {
      adminToken = nextUniqueToken();
      for (var i = 0; i < parsed.educators.length; i++) {
        var ed = parsed.educators[i];
        var tok = nextUniqueToken();
        var rec = {
          id: ed.id,
          role: ed.role,
          classId: ed.classId,
          schoolId: ed.schoolId
        };
        if (ed.classId) rec.classIds = [ed.classId];
        teacherTokensMap[tok] = rec;
        issuedEducators.push({
          token: tok,
          id: ed.id,
          role: ed.role,
          classId: ed.classId,
          schoolId: ed.schoolId
        });
      }
    } catch (err) {
      return { ok: false, error: (err && err.message) || 'Could not generate secure random tokens.' };
    }

    var compactJson = JSON.stringify(teacherTokensMap);
    var prettyJson = JSON.stringify(teacherTokensMap, null, 2);
    var resultObj = {
      ok: true,
      districtName: districtName,
      pseudonymousOnly: '1',
      adminToken: adminToken,
      educators: issuedEducators,
      teacherTokensMap: teacherTokensMap,
      teacherTokensJsonCompact: compactJson,
      teacherTokensJsonPretty: prettyJson,
      properties: {
        DISTRICT_NAME: districtName,
        PSEUDONYMOUS_ONLY: '1',
        ADMIN_TOKEN: adminToken,
        TEACHER_TOKENS_JSON: compactJson
      }
    };
    resultObj.bootstrapSnippet = formatAppsScriptBootstrapSnippet(resultObj);
    return resultObj;
  }

  function formatAppsScriptBootstrapSnippet(propsObj) {
    var p = propsObj && typeof propsObj === 'object' ? propsObj : {};
    var props = p.properties || {};
    var payload = {
      DISTRICT_NAME: String(props.DISTRICT_NAME || p.districtName || 'Sample School District'),
      PSEUDONYMOUS_ONLY: String(props.PSEUDONYMOUS_ONLY || '1'),
      ADMIN_TOKEN: String(props.ADMIN_TOKEN || ''),
      TEACHER_TOKENS_JSON: String(props.TEACHER_TOKENS_JSON || '{}')
    };
    var indentedJson = JSON.stringify(payload, null, 2).replace(/\n/g, '\n  ');
    return [
      '// ONE-TIME SETUP HELPER — Paste temporarily into Apps Script, run',
      '// setupDistrictProperties() once, confirm all 4 properties appear in',
      '// Project Settings -> Script Properties, then DELETE this function so',
      '// tokens live ONLY in Script Properties (never in source code).',
      'function setupDistrictProperties() {',
      '  PropertiesService.getScriptProperties().setProperties(' + indentedJson + ', false);',
      '  Logger.log("Saved 4 AlloFlow District Hub Script Properties. Delete setupDistrictProperties() now.");',
      '}',
      ''
    ].join('\n');
  }

  function csvSafeCell(v) {
    var s = String(v == null ? '' : v).replace(/[\r\n]+/g, ' ').trim();
    if (/^[=+@\t]|^-(?!\d+(?:\.\d+)?$)/.test(s)) s = "'" + s;
    return /[",]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function csvFromRows(rows) {
    return rows.map(function (r) { return r.map(csvSafeCell).join(','); }).join('\n') + '\n';
  }

  function buildOneRosterStarterTemplates(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var districtRaw = String(o.districtName || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 120);
    if (SECRET_LEAK_RE.test(districtRaw)) {
      return { ok: false, error: 'Refused: never paste private keys or client secrets into the district name.' };
    }
    var districtName = districtRaw || 'Sample School District';
    var schoolId = cleanWorkspaceIdentifier(o.schoolId, 48) || 'sch_east';
    var slug = slugify(districtName);

    var orgsCsv = csvFromRows([
      ['sourcedId', 'name', 'type'],
      [schoolId, districtName + ' — East Elementary', 'school']
    ]);
    var classesCsv = csvFromRows([
      ['sourcedId', 'title', 'schoolSourcedId', 'grades'],
      ['cls_rm104', 'Room 104 Core Reading', schoolId, '2-3'],
      ['cls_rm208', 'Room 208 PowerUp Reading', schoolId, '6-8'],
      ['cls_rm312', 'Room 312 Math CRA Intervention', schoolId, '4-8']
    ]);
    var usersCsv = csvFromRows([
      ['sourcedId', 'role', 'givenName', 'familyName', 'identifier'],
      ['t_rm104', 'teacher', 'Educator', 'Room104', 'T-104'],
      ['t_rm208', 'teacher', 'Educator', 'Room208', 'T-208'],
      ['t_rm312', 'teacher', 'Educator', 'Room312', 'T-312'],
      ['stu_1001', 'student', 'Learner', 'One', 'S-1001'],
      ['stu_1002', 'student', 'Learner', 'Two', 'S-1002'],
      ['stu_1003', 'student', 'Learner', 'Three', 'S-1003'],
      ['stu_1004', 'student', 'Learner', 'Four', 'S-1004'],
      ['stu_1005', 'student', 'Learner', 'Five', 'S-1005'],
      ['stu_1006', 'student', 'Learner', 'Six', 'S-1006']
    ]);
    var enrollmentsCsv = csvFromRows([
      ['classSourcedId', 'userSourcedId', 'role'],
      ['cls_rm104', 't_rm104', 'teacher'],
      ['cls_rm104', 'stu_1001', 'student'],
      ['cls_rm104', 'stu_1002', 'student'],
      ['cls_rm208', 't_rm208', 'teacher'],
      ['cls_rm208', 'stu_1003', 'student'],
      ['cls_rm208', 'stu_1004', 'student'],
      ['cls_rm312', 't_rm312', 'teacher'],
      ['cls_rm312', 'stu_1005', 'student'],
      ['cls_rm312', 'stu_1006', 'student']
    ]);
    var readmeTxt = [
      'Packets — OneRoster v1.1 Starter CSV Templates (Reading Steps 1-16 & Math CRA Steps 1-17)',
      '========================================================================================',
      'District / School: ' + districtName,
      'Sample School ID:  ' + schoolId,
      '',
      'Included OneRoster v1.1 CSV files (pseudonymous sample rows — zero real PII):',
      '  1. orgs.csv        (sourcedId,name,type)',
      '  2. classes.csv     (sourcedId,title,schoolSourcedId,grades — includes Core Reading, PowerUp Reading & Math CRA)',
      '  3. users.csv       (sourcedId,role,givenName,familyName,identifier)',
      '  4. enrollments.csv (classSourcedId,userSourcedId,role)',
      '',
      'How to use with District Progress Console (Reading 1-16 + Math CRA 1-17):',
      '  - Replace the sample rows with exports from PowerSchool, Infinite Campus, Clever, or ClassLink.',
      '  - Connect packets-district-console.html to your Google Workspace District Hub ($0/yr)',
      '    or Self-Hosted Docker Hub using an admin or principal token, then upload these 4 CSV files.',
      '  - Supports dual-domain Reading (Steps 1-16) and Math CRA (Steps 1-17) student backpacks, Day-1 Quick',
      '    Placement, and write-only revocable 1-30 day Student QR SyncTokens (never static student tokens).',
      '  - With PSEUDONYMOUS_ONLY = 1 enabled, sourcedId values are hashed deterministically into',
      '    friendly nature codes (e.g., PineFox42) so real student names never enter Sheets or SQLite,',
      '    while returning an offline Teacher Binder Lookup CSV for classroom use only.',
      ''
    ].join('\n');

    return {
      ok: true,
      slug: slug,
      filename: slug + '-oneroster-v1.1-starter-templates.zip',
      files: {
        'orgs.csv': orgsCsv,
        'classes.csv': classesCsv,
        'users.csv': usersCsv,
        'enrollments.csv': enrollmentsCsv,
        'README-ONEROOSTER-IMPORT.txt': readmeTxt
      }
    };
  }

  function buildOneRosterStarterZip(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var tpl = buildOneRosterStarterTemplates(o);
    if (!tpl.ok) return tpl;
    var zipLib = o.zipLib || (root && root.AlloPacketZip);
    if (!zipLib && typeof require === 'function') {
      try { zipLib = require('./packets_zip.js'); } catch (_) {}
    }
    if (!zipLib || typeof zipLib.create !== 'function') {
      return { ok: false, error: 'ZIP export is unavailable in this browser.' };
    }
    var zip = zipLib.create();
    var names = Object.keys(tpl.files);
    for (var i = 0; i < names.length; i++) {
      var name = names[i];
      var content = String(tpl.files[name] || '');
      if (SECRET_LEAK_RE.test(content)) {
        return { ok: false, error: 'Refused to package OneRoster templates: detected secret material.' };
      }
      zip.add(name, content);
    }
    return {
      ok: true,
      filename: tpl.filename,
      parts: zip.finish(),
      files: names,
      templates: tpl.files,
      count: names.length,
      bytes: zip.bytes
    };
  }

  function formatDistrictDpaArchitectureBriefHtml(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var districtRaw = String(o.districtName || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 120);
    if (SECRET_LEAK_RE.test(districtRaw)) {
      districtRaw = 'School District';
    }
    var district = districtRaw || 'Your School District';
    var domain = String(o.domain || '').trim().toLowerCase();
    var pathKey = o.hostingPath === 'offline' || o.hostingPath === 'class_mailbox' || o.hostingPath === 'self_hosted'
      ? o.hostingPath
      : 'apps_script';

    var pathSpecs = {
      offline: {
        title: 'Offline Local ($0 · Zero Server)',
        storage: '100% browser tab memory and teacher-saved local CSV / JSON files. Zero server, zero database, zero external network connections.',
        allowlist: 'None (strict connect-src \'none\' across every student and educator page).',
        notes: 'Educators drop saved CSV/JSON results directly into packets-district-console.html on their own device.'
      },
      class_mailbox: {
        title: 'Existing Full Class Mailbox ($0 · Google Drive)',
        storage: 'District-owned Google Drive folder behind your school\'s own Google Apps Script /exec Web App. Zero AlloFlow vendor storage.',
        allowlist: 'script.google.com, script.googleusercontent.com' + (domain ? (' (locked to /a/macros/' + domain + '/s/.../exec)') : '') + '.',
        notes: 'Honest note on Mailbox Lite: Mailbox Lite is end-to-end encrypted (E2EE) strictly to the packets-class.html browser tab with a 6-hour script cache; save files locally from packets-class.html to review them offline in District Console.'
      },
      apps_script: {
        title: 'Google Workspace District Hub ($0/yr · Google Sheets)',
        storage: 'Single district-owned Google Spreadsheet in a district Shared Drive (tabs: Schools, Classes, Roster, Sessions, Backpacks, Overrides, SyncTokens, AuditLog). Zero external servers.',
        allowlist: 'script.google.com, script.googleusercontent.com (CORS-safe text/plain POST; zero Authorization header preflights).',
        notes: 'Built for 100–3,000 students: multi-school RBAC, OneRoster v1.1 CSV import with pseudonymous code derivation, 1-scan student QR sync with SHA-256 hashed tokens, and audit logging.'
      },
      self_hosted: {
        title: 'Self-Hosted Docker Hub (District-Wide Scale · SQLite)',
        storage: 'District-hosted Docker / Node container (district-hub/) backed by local SQLite on district infrastructure. Zero external cloud dependencies.',
        allowlist: 'Your district\'s own internal HTTPS origin only (zero AlloFlow vendor hosts).',
        notes: 'Shares the exact same client contract as the $0/yr Google Workspace District Hub for seamless scaling across large districts.'
      }
    };
    var spec = pathSpecs[pathKey] || pathSpecs.apps_script;
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'";
    var css = [
      '@page{size:letter;margin:11mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:11mm;font-family:system-ui,-apple-system,Segoe UI,Arial,sans-serif;font-size:12.5px;line-height:1.42;color:#111;background:#fff}',
      'h1{margin:0 0 3px;font-size:1.38em;color:#0f172a}',
      'h2{margin:11px 0 5px;font-size:1.05em;border-bottom:1.5px solid #124e45;padding-bottom:2px;color:#124e45}',
      '.meta{margin:0 0 8px;color:#334155;font-size:.92em}',
      '.callout{border:1.5px solid #124e45;border-radius:8px;padding:8px 11px;background:#eef6f3;margin:0 0 10px}',
      'table{width:100%;border-collapse:collapse;margin:5px 0 9px}',
      'th,td{border:1px solid #334155;padding:5px 8px;text-align:left;vertical-align:top}',
      'th{width:28%;background:#f1f5f9;color:#0f172a}',
      'code{font-family:ui-monospace,Consolas,monospace;font-size:.88em;background:#f1f5f9;padding:1px 3px;border-radius:3px}',
      '.signoff{margin-top:10px;padding-top:7px;border-top:1px solid #64748b;font-size:.9em;color:#334155}',
      '@media print{body{padding:0}}'
    ].join('\n');

    return [
      '<!doctype html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>District IT &amp; Data Privacy (FERPA / COPPA / DPA) Architecture Brief — ' + escHtml(district) + '</title>',
      '<style>\n' + css + '\n</style>',
      '</head>',
      '<body>',
      '<main>',
      '<h1>AlloFlow Packets — District IT &amp; Data Privacy (FERPA / COPPA / DPA) Architecture Brief</h1>',
      '<p class="meta">Prepared for: <strong>' + escHtml(district) + '</strong> &middot; Hosting Path: <strong>' + escHtml(spec.title) + '</strong> &middot; ' + escHtml(new Date().toISOString().slice(0, 10)) + ' &middot; Open-Source AGPL-3.0</p>',
      '<div class="callout"><strong>Executive DPA Summary:</strong> AlloFlow Packets is a zero-vendor, offline-first instructional suite. <strong>Zero student data ever touches AlloFlow servers.</strong> Zero generative AI or LLM calls occur at student use time. No generated tokens, keys, or credentials appear in this document.</div>',
      '<h2>1. Core FERPA, COPPA &amp; Student Privacy Controls</h2>',
      '<table><tbody>',
      '<tr><th>Third-party data transfer</th><td><strong>None (0 bytes).</strong> No AlloFlow cloud database, no third-party telemetry, no ad networks, no behavioral profiling, and no vendor student accounts.</td></tr>',
      '<tr><th>Pseudonymous student codes</th><td>Default <code>PSEUDONYMOUS_ONLY = 1</code> stores only pseudonymous nature codes (e.g., <code>PineFox42</code>) derived deterministically from OneRoster <code>sourcedId</code>. Real student names stay strictly on the teacher\'s offline binder lookup sheet.</td></tr>',
      '<tr><th>Hashed <code>SyncTokens</code> &amp; RBAC</th><td>Educator tokens scope access strictly by role (<code>district_admin</code>, <code>principal</code>, <code>teacher</code>, <code>specialist</code>). Optional 1-scan student QR sync tokens are stored only as <strong>SHA-256 hashes</strong> (never plaintext), restricted to single-learner ingest-only scope, expire in 1–30 days, are revocable anytime, and are scrubbed from browser history via <code>history.replaceState</code>.</td></tr>',
      '<tr><th>Strict browser CSP</th><td>Student practice files and the 5-Minute Setup Wizard enforce <code>default-src \'none\'</code> and <code>connect-src \'none\'</code>, with zero inline scripts, <code>X-Frame-Options: DENY</code>, <code>frame-ancestors \'none\'</code>, <code>X-Content-Type-Options: nosniff</code>, and <code>Referrer-Policy: no-referrer</code>.</td></tr>',
      '<tr><th>Offline-first &amp; zero AI/LLM</th><td><strong>Zero AI / LLM calls</strong> at student use time. All phonics, guided reading pathway, fluency, and math activities run deterministically in the browser with no internet required once loaded.</td></tr>',
      '<tr><th>Open-source auditability</th><td>Licensed under <strong>GNU AGPL-3.0</strong>. Every district release generates a verifiable <code>packets-site-manifest.json</code> and POSIX <code>SHA256SUMS.txt</code> so IT can inspect and reproduce every file prior to hosting.</td></tr>',
      '</tbody></table>',
      '<h2>2. Selected District Hosting Path Details</h2>',
      '<table><tbody>',
      '<tr><th>Hosting tier</th><td><strong>' + escHtml(spec.title) + '</strong></td></tr>',
      '<tr><th>Data residency &amp; storage</th><td>' + escHtml(spec.storage) + '</td></tr>',
      '<tr><th>External network allowlist</th><td><code>' + escHtml(spec.allowlist) + '</code></td></tr>',
      '<tr><th>Operational notes</th><td>' + escHtml(spec.notes) + '</td></tr>',
      '</tbody></table>',
      '<p class="signoff"><strong>DPA / Software Approval Attachment:</strong> District IT Reviewer: ___________________________ &nbsp;&nbsp; Privacy / SpEd Coordinator: ___________________________ &nbsp;&nbsp; Date: ______________</p>',
      '</main>',
      '</body>',
      '</html>',
      ''
    ].join('\n');
  }

  function formatAppsScriptManifestJson(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var tz = String(o.timeZone || 'America/New_York').replace(/[\r\n\t]+/g, '').trim().slice(0, 64) || 'America/New_York';
    var access = o.access === 'ANYONE_ANONYMOUS' ? 'ANYONE_ANONYMOUS' : 'DOMAIN';
    var manifest = {
      timeZone: tz,
      dependencies: {},
      exceptionLogging: 'STACKDRIVER',
      runtimeVersion: 'V8',
      oauthScopes: [
        'https://www.googleapis.com/auth/spreadsheets.currentonly'
      ],
      webapp: {
        executeAs: 'USER_DEPLOYING',
        access: access
      }
    };
    return JSON.stringify(manifest, null, 2) + '\n';
  }

  function validateWorkspaceDeploymentPreflight(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var urlRaw = String(o.url || '').trim();
    var jsonRaw = String(o.tokensJson || '').trim();
    var findings = [];
    var pushFinding = function (id, status, label, detail) {
      findings.push({ id: id, status: status, label: label, detail: detail });
    };

    if (!urlRaw && !jsonRaw) {
      pushFinding('empty', 'warn', 'No inputs provided', 'Paste your deployed /exec Web App URL and/or TEACHER_TOKENS_JSON to run offline preflight checks.');
      return { ok: false, passCount: 0, warnCount: 1, failCount: 0, tokenCount: 0, findings: findings };
    }

    // 1. URL validation (offline only)
    if (urlRaw) {
      if (/\blite1_[A-Za-z0-9_-]*/i.test(urlRaw)) {
        pushFinding('url-lite-token', 'fail', 'Mailbox Lite token in URL field', 'Detected a Mailbox Lite token (lite1_...) in the URL field. Mailbox Lite stays end-to-end encrypted to packets-class.html (6-hour cache) and cannot be used as a District Hub URL.');
      } else {
        var parsedUrl = null;
        try { parsedUrl = new URL(urlRaw); } catch (_) { parsedUrl = null; }
        if (!parsedUrl) {
          pushFinding('url-syntax', 'fail', 'Invalid Web App / Hub URL', 'Enter a complete https:// URL (for example: https://script.google.com/macros/s/.../exec).');
        } else {
          var host = parsedUrl.hostname.toLowerCase();
          var isLocal = parsedUrl.protocol === 'http:' && (host === 'localhost' || host === '127.0.0.1' || host === '[::1]');
          if (parsedUrl.protocol !== 'https:' && !isLocal) {
            pushFinding('url-https', 'fail', 'Non-HTTPS URL blocked', 'Use https:// for production hubs. Plain http:// is allowed only for localhost or 127.0.0.1 testing.');
          } else if (/(?:^|[?&])token=|(?:^|[#&])syncToken=/i.test(parsedUrl.search + parsedUrl.hash)) {
            pushFinding('url-token-embed', 'fail', 'Token embedded in URL', 'Remove query or hash tokens from the base Hub URL — enter tokens separately in the Console.');
          } else if (host === 'script.google.com' || host === 'script.googleusercontent.com') {
            if (/\/dev(?:\/|$)/i.test(parsedUrl.pathname)) {
              pushFinding('url-gas-dev', 'fail', 'Apps Script /dev test URL detected', 'Replace this /dev URL with a deployed Web App /exec URL (Deploy -> New deployment -> Web app).');
            } else if (!/\/exec$/i.test(parsedUrl.pathname)) {
              pushFinding('url-gas-path', 'warn', 'Apps Script URL does not end in /exec', 'Verify you copied the deployed Web App URL ending in /exec.');
            } else {
              pushFinding('url-ok', 'pass', 'Apps Script /exec URL verified', 'Valid HTTPS Google Workspace Apps Script deployment URL (' + host + ').');
            }
          } else {
            pushFinding('url-ok', 'pass', 'District Hub URL verified', 'Valid ' + (isLocal ? 'local test' : 'HTTPS') + ' District Hub URL (' + parsedUrl.origin + ').');
          }
        }
      }
    } else {
      pushFinding('url-missing', 'warn', 'Web App URL omitted', 'Optional: paste your deployed /exec or District Hub URL to validate HTTPS and /exec formatting.');
    }

    // 2. TEACHER_TOKENS_JSON validation (offline only)
    var tokenCount = 0;
    if (jsonRaw) {
      var jsonFailed = false;
      if (/\blite1_[A-Za-z0-9_-]*/i.test(jsonRaw)) {
        pushFinding('json-lite-token', 'fail', 'Mailbox Lite token detected', 'Mailbox Lite (lite1_...) tokens are E2EE to packets-class.html with a 6-hour cache and cannot authenticate a District Hub.');
        jsonFailed = true;
      }
      if (/(?:AFSK1\.|GOCSPX-|BEGIN\s+PRIVATE\s+KEY)/i.test(jsonRaw)) {
        pushFinding('json-secret-leak', 'fail', 'Private key or OAuth secret detected', 'Remove AFSK1 private keys, GOCSPX client secrets, or PEM material from TEACHER_TOKENS_JSON.');
        jsonFailed = true;
      }
      if (/"(?:__proto__|constructor|prototype)"\s*:/i.test(jsonRaw)) {
        pushFinding('json-proto-key', 'fail', 'Prototype-polluting key detected', 'Remove unsafe keys (__proto__, constructor, prototype) from TEACHER_TOKENS_JSON.');
        jsonFailed = true;
      }

      var parsedMap = null;
      try {
        parsedMap = parseJsonStrict(jsonRaw);
      } catch (_) {
        pushFinding('json-syntax', 'fail', 'Invalid TEACHER_TOKENS_JSON syntax', 'Could not parse JSON. Verify double quotes, commas, and braces — or click Generate Strong Tokens above.');
        jsonFailed = true;
      }

      if (parsedMap !== null) {
        if (!parsedMap || typeof parsedMap !== 'object' || Array.isArray(parsedMap)) {
          pushFinding('json-shape', 'fail', 'Invalid JSON root type', 'TEACHER_TOKENS_JSON must be a JSON object mapping each token string to an actor object.');
          jsonFailed = true;
        } else {
          var keys = Object.keys(parsedMap);
          tokenCount = keys.length;
          if (!keys.length) {
            pushFinding('json-empty', 'warn', 'Empty TEACHER_TOKENS_JSON object', 'Add at least one teacher or principal entry before deploying.');
          } else {
            var validRoles = { teacher: true, specialist: true, principal: true, district_admin: true };
            var seenIds = Object.create(null);
            var weakTokens = [];
            var dupIds = [];
            var badRoles = [];
            var staticStudentTokens = [];
            var missingClass = [];
            var missingSchool = [];
            var missingClassIdsArray = [];

            for (var i = 0; i < keys.length; i++) {
              var tok = keys[i];
              var rec = parsedMap[tok];
              if (tok.length < 24) {
                weakTokens.push('token #' + (i + 1) + ' (' + tok.length + ' chars)');
              }
              if (!rec || typeof rec !== 'object' || Array.isArray(rec)) {
                pushFinding('actor-shape-' + i, 'fail', 'Malformed actor entry', 'Entry #' + (i + 1) + ' must be an object with { id, role, classId, schoolId }.');
                jsonFailed = true;
                continue;
              }
              var actorId = String(rec.id || '').trim();
              var role = String(rec.role || '').trim();
              if (actorId) {
                if (seenIds[actorId]) dupIds.push(actorId);
                seenIds[actorId] = true;
              } else {
                pushFinding('actor-id-' + i, 'warn', 'Missing actor id', 'Entry #' + (i + 1) + ' has no id field; AuditLog entries will be harder to trace.');
              }
              if (role === 'student') {
                staticStudentTokens.push(actorId || ('entry #' + (i + 1)));
              } else if (!validRoles[role]) {
                badRoles.push((actorId || ('entry #' + (i + 1))) + ' -> "' + role + '"');
              }
              if (role === 'teacher' || role === 'specialist') {
                var hasSingleClass = typeof rec.classId === 'string' && rec.classId.trim().length > 0;
                var hasClassArray = Array.isArray(rec.classIds) && rec.classIds.some(function (c) { return String(c || '').trim().length > 0; });
                if (!hasSingleClass && !hasClassArray) {
                  missingClass.push(actorId || ('entry #' + (i + 1)));
                } else if (hasSingleClass && !hasClassArray) {
                  missingClassIdsArray.push(actorId || ('entry #' + (i + 1)));
                }
              }
              if (role === 'principal') {
                var hasSchool = typeof rec.schoolId === 'string' && rec.schoolId.trim().length > 0;
                if (!hasSchool) missingSchool.push(actorId || ('entry #' + (i + 1)));
              }
            }

            if (weakTokens.length) {
              pushFinding('weak-tokens', 'fail', 'Weak token length (< 24 chars)', 'Found ' + weakTokens.length + ' short token(s): ' + weakTokens.slice(0, 5).join(', ') + '. Regenerate 48-hex tokens with crypto.getRandomValues.');
              jsonFailed = true;
            }
            if (dupIds.length) {
              pushFinding('duplicate-ids', 'warn', 'Duplicate actor ID(s)', 'Duplicate id value(s): ' + dupIds.slice(0, 5).join(', ') + '. Use unique educator IDs for clear AuditLog tracking.');
            }
            if (staticStudentTokens.length) {
              pushFinding('static-student-tokens', 'fail', 'Static student token(s) blocked in TEACHER_TOKENS_JSON', 'Found static role: "student" entry(ies) for: ' + staticStudentTokens.slice(0, 5).join(', ') + '. Never put static student tokens in TEACHER_TOKENS_JSON; issue revocable 1-30 day write-only Student QR SyncTokens from District Console instead.');
              jsonFailed = true;
            }
            if (badRoles.length) {
              pushFinding('invalid-roles', 'fail', 'Invalid role(s)', 'Unrecognized role(s): ' + badRoles.slice(0, 5).join(', ') + '. Allowed educator roles: teacher, specialist, principal, district_admin.');
              jsonFailed = true;
            }
            if (missingClass.length) {
              pushFinding('teacher-missing-class', 'fail', 'Teacher missing classId / classIds', 'Missing class scope for: ' + missingClass.slice(0, 5).join(', ') + '. Teachers require classId / classIds for RBAC access.');
              jsonFailed = true;
            }
            if (missingClassIdsArray.length) {
              pushFinding('teacher-classids-advisory', 'warn', 'Add classIds array for Apps Script RBAC', 'Entry(ies) set classId without classIds array: ' + missingClassIdsArray.slice(0, 5).join(', ') + '. Add "classIds": ["..."] for Code.gs RBAC parity.');
            }
            if (missingSchool.length) {
              pushFinding('principal-missing-school', 'fail', 'Principal missing schoolId', 'Missing schoolId for principal(s): ' + missingSchool.slice(0, 5).join(', ') + '. Principals require schoolId for school rollup access.');
              jsonFailed = true;
            }
            if (!jsonFailed) {
              pushFinding('json-ok', 'pass', 'TEACHER_TOKENS_JSON verified', keys.length + ' strong token(s) (>= 24 chars), valid JSON, valid RBAC roles and scopes.');
            }
          }
        }
      }
    }

    var passCount = 0;
    var warnCount = 0;
    var failCount = 0;
    for (var fi = 0; fi < findings.length; fi++) {
      if (findings[fi].status === 'pass') passCount += 1;
      else if (findings[fi].status === 'warn') warnCount += 1;
      else failCount += 1;
    }
    return {
      ok: failCount === 0,
      passCount: passCount,
      warnCount: warnCount,
      failCount: failCount,
      tokenCount: tokenCount,
      findings: findings
    };
  }

  function formatStaffRolloutQuickStartHtml(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var districtRaw = String(o.districtName || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 120);
    if (SECRET_LEAK_RE.test(districtRaw)) {
      districtRaw = 'School District';
    }
    var district = districtRaw || 'Your School District';
    var pathKey = o.hostingPath === 'offline' || o.hostingPath === 'class_mailbox' || o.hostingPath === 'self_hosted'
      ? o.hostingPath
      : 'apps_script';

    var pathMeta = {
      offline: {
        badge: 'Offline Local ($0 · Zero Server)',
        connectStep: 'Open <code>packets-district-console.html</code> and drop saved Reading (Steps 1–16) or Math CRA (Steps 1–17) backpacks, CSV, or JSON files into Section 2 (or click <strong>Load Sample School Demo</strong> to practice). No hub URL or token is needed.',
        qrStep: 'Click <strong>Print QR Student Cards</strong> to print classroom launch cards for Guided Reading Pathway (Steps 1–16) and Guided Math Pathway (CRA Steps 1–17), including optional Day-1 Quick Placement with zero passwords; dual-domain backpacks save offline.'
      },
      class_mailbox: {
        badge: 'Existing Full Class Mailbox ($0 · Google Drive)',
        connectStep: 'Open <code>packets-district-console.html</code>, select <strong>Existing Full Class Mailbox</strong>, and paste your school <code>packets-class.html</code> <code>/exec</code> URL and admin token (kept in tab memory only). <em>Note:</em> If you use Mailbox Lite (6-hour E2EE cache), download results from <code>packets-class.html</code> and drop them offline into Section 2.',
        qrStep: 'Click <strong>Print QR Student Cards</strong> to give learners password-free Guided Reading Pathway (1–16) and Guided Math Pathway (1–17) cards with Day-1 Quick Placement (dual-domain backpacks and results return via your existing Class Mailbox or offline files).'
      },
      apps_script: {
        badge: 'Google Workspace District Hub ($0/yr · Google Sheets)',
        connectStep: 'Open <code>packets-district-console.html</code>, select <strong>Google Workspace District Hub (Apps Script + Sheets, $0/yr)</strong>, paste your district <code>/exec</code> Web App URL and your individual educator token, and click <strong>Connect &amp; Load Live Hub</strong>.',
        qrStep: 'Check <strong>Include one-scan Hub sync</strong> and click <strong>Print QR Student Cards</strong>. Students scan once on any Chromebook or tablet to launch Guided Reading (Steps 1–16), Guided Math CRA (Steps 1–17), or Day-1 Quick Placement using a revocable 1–30 day write-only SHA-256 hashed Student QR <code>SyncTokens</code> key — zero student logins and independent dual-domain backpacks.'
      },
      self_hosted: {
        badge: 'Self-Hosted Docker Hub (District-Wide Scale · SQLite)',
        connectStep: 'Open <code>packets-district-console.html</code>, select <strong>Self-Hosted District Hub</strong>, paste your district HTTPS Hub URL and your educator token, and click <strong>Connect &amp; Load Live Hub</strong>.',
        qrStep: 'Check <strong>Include one-scan Hub sync</strong> and click <strong>Print QR Student Cards</strong>. Students scan once on any Chromebook or tablet to launch Guided Reading (Steps 1–16), Guided Math CRA (Steps 1–17), or Day-1 Quick Placement with revocable 1–30 day write-only Student QR <code>SyncTokens</code> and dual-domain backpacks.'
      }
    };
    var spec = pathMeta[pathKey] || pathMeta.apps_script;
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'";
    var css = [
      '@page{size:letter;margin:11mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:11mm;font-family:system-ui,-apple-system,Segoe UI,Arial,sans-serif;font-size:12.5px;line-height:1.42;color:#0f172a;background:#fff}',
      'h1{margin:0 0 3px;font-size:1.38em;color:#0f172a}',
      'h2{margin:0 0 4px;font-size:1.04em;color:#124e45}',
      '.meta{margin:0 0 9px;color:#334155;font-size:.92em}',
      '.banner{border:2px solid #124e45;border-radius:10px;padding:9px 12px;background:#eef6f3;margin:0 0 10px}',
      '.grid{display:grid;grid-template-columns:1fr;gap:8px}',
      '.card{border:1.5px solid #cbd5e1;border-radius:10px;padding:9px 12px;background:#fff}',
      '.card p,.card ul{margin:4px 0 0;font-size:.93rem}',
      '.card ul{padding-left:18px}',
      'code{font-family:ui-monospace,Consolas,monospace;font-size:.86em;background:#f1f5f9;padding:1px 4px;border-radius:4px}',
      '.foot{margin-top:10px;padding-top:6px;border-top:1px solid #94a3b8;font-size:.86em;color:#334155}',
      '@media print{body{padding:0}}'
    ].join('\n');

    return [
      '<!doctype html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>Staff Rollout Quick-Start Card — ' + escHtml(district) + '</title>',
      '<style>\n' + css + '\n</style>',
      '</head>',
      '<body>',
      '<main>',
      '<h1>AlloFlow Packets — Staff Rollout Quick-Start Card</h1>',
      '<p class="meta"><strong>School / District:</strong> ' + escHtml(district) + ' &middot; <strong>Hosting Path:</strong> ' + escHtml(spec.badge) + ' &middot; ' + escHtml(new Date().toISOString().slice(0, 10)) + '</p>',
      '<div class="banner"><strong>Privacy-First Staff Meeting Handout:</strong> Zero student logins &middot; Pseudonymous learner codes only (keep real names strictly in your offline teacher binder) &middot; Zero third-party tracking &middot; Zero AI / LLM calls at student use time.</div>',
      '<div class="grid">',
      '<section class="card"><h2>1. Connect District Console (No Student Logins or PII)</h2><p>' + spec.connectStep + '</p></section>',
      '<section class="card"><h2>2. Print 1-Scan Student QR Launch Cards</h2><p>' + spec.qrStep + '</p></section>',
      '<section class="card"><h2>3. Weekly Friday Routine (10 Minutes)</h2><ul>' +
        '<li><strong>5-Minute Skill-Grouped DI Queue:</strong> Review students flagged by the anti-frustration rule (2 missed cycles) grouped by shared phonics, morphology, comprehension, or Math CRA misconception skill, and launch a 1-click Direct Instruction studio script.</li>' +
        '<li><strong>Printable 7-Language Reading Certificates &amp; Math Milestone Certificates:</strong> Celebrate milestone gains across Reading (Core Steps 1–10 &amp; PowerUp Steps 11–16) and Math CRA (Steps 1–17) from the Classroom Pulse Bar or Learner Deep-Dive in English, Spanish, French, Chinese, Arabic (RTL), Vietnamese, or Portuguese.</li>' +
        '<li><strong>7-Language Caregiver Notes, Parent/Caregiver Take-Home QR Sheets &amp; 1-Click Conference Pack (.zip):</strong> Export translated Reading &amp; Math home practice notes, 1-scan Parent/Caregiver Take-Home QR Sheets, class summary CSV, and ready certificates in one ZIP before family conferences or MTSS meetings.</li>' +
      '</ul></section>',
      '<section class="card"><h2>4. Chromebook Offline Queue &amp; Privacy Reminder</h2><p>If classroom Wi-Fi drops, student Reading and Math dual-domain backpacks queue safely on the Chromebook and sync automatically when reconnected (or via <strong>Retry Sync</strong>). All student practice runs offline with zero third-party tracking, zero vendor cloud storage, and zero AI / LLM calls. Educator tokens stay in tab memory only and Student QR <code>SyncTokens</code> remain strictly write-only and revocable.</p></section>',
      '</div>',
      '<p class="foot">AlloFlow Packets &middot; Staff Rollout Handout &middot; Open-source AGPL-3.0 &middot; Criterion-referenced instructional progress monitoring (not a standardized test).</p>',
      '</main>',
      '</body>',
      '</html>',
      ''
    ].join('\n');
  }

  function validateHttpsBookmarkBase(raw) {
    var trimmed = String(raw || '').trim();
    if (!trimmed) {
      return { ok: true, baseUrl: 'https://alloflow.dev/', origin: 'https://alloflow.dev', defaulted: true };
    }
    if (SECRET_LEAK_RE.test(trimmed)) {
      return { ok: false, error: 'Refused: never paste private keys or secrets into the Chromebook bookmark origin.' };
    }
    if (/^\s*(?:javascript|data|vbscript|file):/i.test(trimmed)) {
      return { ok: false, error: 'Unsafe URL scheme rejected. Enter a valid https:// origin (for example: https://packets.school.k12.us).' };
    }
    var parsed = null;
    try { parsed = new URL(trimmed); } catch (_) { parsed = null; }
    if (!parsed) {
      return { ok: false, error: 'Invalid URL. Enter a valid https:// origin (for example: https://packets.school.k12.us).' };
    }
    if (parsed.protocol !== 'https:') {
      return { ok: false, error: 'Chromebook ManagedBookmarks require https:// (http:// and non-HTTPS schemes are rejected).' };
    }
    if (parsed.username || parsed.password || parsed.search || parsed.hash) {
      return { ok: false, error: 'Enter a clean https:// origin or path without credentials, query strings, or hash fragments.' };
    }
    var cleanPath = parsed.pathname.replace(/\/+$/, '');
    var baseUrl = parsed.origin + (cleanPath ? (cleanPath + '/') : '/');
    return { ok: true, baseUrl: baseUrl, origin: parsed.origin, defaulted: false };
  }

  function buildChromebookFleetPolicy(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var urlCheck = validateHttpsBookmarkBase(o.origin);
    if (!urlCheck.ok) return { ok: false, error: urlCheck.error };

    var districtRaw = String(o.districtName || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 100);
    if (SECRET_LEAK_RE.test(districtRaw)) districtRaw = 'School District';
    var districtName = districtRaw || 'District';
    var hostingPath = o.hostingPath === 'offline' || o.hostingPath === 'class_mailbox' || o.hostingPath === 'self_hosted'
      ? o.hostingPath
      : 'apps_script';

    var managedBookmarks = [
      { toplevel_name: districtName + ' Reading & Math Packets' },
      { name: 'Guided Reading Pathway (Students)', url: urlCheck.baseUrl + 'packets-pathway.html' },
      { name: 'Guided Math Pathway (Students)', url: urlCheck.baseUrl + 'packets-math-pathway.html' },
      { name: 'My Reading & Math Progress (Students)', url: urlCheck.baseUrl + 'packets-my-progress.html' },
      { name: 'District Progress Console (Staff)', url: urlCheck.baseUrl + 'packets-district-console.html' },
      { name: 'Add Up Results (Teachers)', url: urlCheck.baseUrl + 'packets-results.html' },
      { name: 'Packets Home', url: urlCheck.baseUrl + 'packets.html' }
    ];

    var allowlist = [urlCheck.origin];
    var allowlistNote = 'Host origin ONLY (100% air-gapped offline local mode). Zero third-party analytics, ads, CDNs, or AI/LLM domains.';
    if (hostingPath === 'apps_script' || hostingPath === 'class_mailbox') {
      allowlist.push('https://script.google.com', 'https://script.googleusercontent.com');
      allowlistNote = 'Minimal Google Workspace allowlist only (static host + Apps Script). Zero third-party analytics, ads, CDNs, or AI/LLM domains.';
    } else if (hostingPath === 'self_hosted') {
      allowlistNote = 'District-hosted static origin (plus your internal HTTPS Docker Hub origin if hosted separately). Zero third-party analytics, ads, CDNs, or AI/LLM domains.';
    }

    var policySpec = {
      kind: 'alloflow-chromebook-rollout-policy/1',
      version: 1,
      districtName: districtName,
      hostingPath: hostingPath,
      hostOrigin: urlCheck.origin,
      ManagedBookmarks: managedBookmarks,
      firewallAllowlist: allowlist,
      privacyNote: allowlistNote
    };

    var bookmarksJson = JSON.stringify(managedBookmarks, null, 2) + '\n';
    var policySpecJson = JSON.stringify(policySpec, null, 2) + '\n';
    if (SECRET_LEAK_RE.test(policySpecJson)) {
      return { ok: false, error: 'Refused to emit Chromebook policy: detected secret material.' };
    }

    return {
      ok: true,
      slug: slugify(districtName),
      filename: slugify(districtName) + '-chromebook-rollout-policy.json',
      origin: urlCheck.origin,
      baseUrl: urlCheck.baseUrl,
      hostingPath: hostingPath,
      managedBookmarks: managedBookmarks,
      bookmarksJson: bookmarksJson,
      firewallAllowlist: allowlist,
      allowlistNote: allowlistNote,
      policySpec: policySpec,
      policySpecJson: policySpecJson
    };
  }

  var FAMILY_NOTICE_I18N = {
    en: {
      dir: 'ltr',
      title: 'Family Privacy & Reading Program Notice',
      greeting: function (d) { return 'Dear ' + d + ' Families,'; },
      intro: 'Our school is using Guided Reading Pathway (Steps 1–16) and Guided Math Pathway (visual CRA Steps 1–17) to support calm, independent reading and math practice in class and at home.',
      howTitle: 'How the Guided Reading & Math Pathways Help Your Child',
      howBody: 'Students begin with a calm Day-1 Quick Placement and practice at their own exact step across Reading (Core Steps 1–10 and PowerUp Steps 11–16) and Visual Math (CRA Steps 1–17) using separate Reading and Math progress backpacks. Built-in step-by-step hints and visual models support learners without pressure, and untimed accommodations are available whenever needed.',
      privacyTitle: 'Our Student Privacy Promise',
      privacyBullets: [
        'No student email addresses or passwords are required to practice — optional classroom QR badges use short-lived write-only sync tokens.',
        'Classroom progress uses pseudonymous student code names only — your child’s real name stays strictly with the teacher.',
        'Zero advertising, zero third-party data sales, zero tracking cookies, and zero AI or LLM profiling at student use time.'
      ],
      hostingLine: {
        offline: 'School data hosting: 100% offline local files on classroom devices — nothing is sent to any server.',
        class_mailbox: 'School data hosting: Saved directly inside our school’s own Google Workspace Drive — zero third-party vendor servers.',
        apps_script: 'School data hosting: Stored strictly inside our school/district’s own Google Workspace Google Sheet — zero external vendor servers.',
        self_hosted: 'School data hosting: Stored strictly on our school district’s own private server — zero third-party vendor clouds.'
      },
      homeTitle: '3 Simple Ways to Support 5 Minutes of Reading & Math at Home',
      homeTips: [
        'Listen for 5 calm minutes as your child reads aloud, shows a word pattern, or sketches a math model they practiced.',
        'Celebrate effort, self-corrections, and clear explanations rather than speed.',
        'Talk about stories, everyday math, and new words in your home language too — strong home-language vocabulary supports learning across reading and math.'
      ],
      contactLabel: 'Teacher / School Contact:',
      footer: 'Informal classroom reading and math practice and progress support — not a standardized test or report card grade. Open-source (AGPL-3.0); zero scripts; zero tracking.'
    },
    es: {
      dir: 'ltr',
      title: 'Aviso Familiar de Privacidad y Programa de Lectura',
      greeting: function (d) { return 'Estimadas familias de ' + d + ':'; },
      intro: 'Nuestra escuela utiliza la Ruta Guiada de Lectura (Pasos 1–16) y la Ruta Guiada de Matemáticas (Pasos visuales CRA 1–17) para apoyar la práctica tranquila e independiente de lectura y matemáticas en clase y en casa.',
      howTitle: 'Cómo ayudan las Rutas Guiadas de Lectura y Matemáticas a su hijo(a)',
      howBody: 'Los estudiantes comienzan con una ubicación rápida y tranquila el primer día y practican en su paso exacto en Lectura (Pasos Base 1–10 y PowerUp 11–16) y Matemáticas Visuales (Pasos CRA 1–17) con mochilas independientes de progreso, ayudas paso a paso y opción sin límite de tiempo cuando se necesite.',
      privacyTitle: 'Nuestro compromiso con la privacidad estudiantil',
      privacyBullets: [
        'No se requieren correos electrónicos ni contraseñas de estudiantes para practicar; las tarjetas QR opcionales usan tokens temporales de solo escritura.',
        'El progreso usa únicamente códigos seudónimos del aula; el nombre real de su hijo(a) permanece solo con el docente.',
        'Cero anuncios, cero venta de datos a terceros, cero cookies de rastreo y cero perfilado con IA/LLM durante el uso estudiantil.'
      ],
      hostingLine: {
        offline: 'Alojamiento de datos: 100% archivos locales sin conexión en los dispositivos escolares; nada se envía a ningún servidor.',
        class_mailbox: 'Alojamiento de datos: Guardado únicamente en el Google Drive escolar de nuestra institución; cero servidores de terceros.',
        apps_script: 'Alojamiento de datos: Guardado estrictamente en la Hoja de Google Workspace de nuestra escuela/distrito; cero servidores externos.',
        self_hosted: 'Alojamiento de datos: Guardado estrictamente en el servidor privado de nuestro distrito escolar; cero nubes de terceros.'
      },
      homeTitle: '3 maneras sencillas de apoyar 5 minutos de lectura y matemáticas en casa',
      homeTips: [
        'Escuche durante 5 minutos tranquilos mientras su hijo(a) lee en voz alta, comparte una palabra o dibuja un modelo matemático practicado.',
        'Celebre el esfuerzo, las autocorrecciones y las explicaciones claras más que la velocidad.',
        'Converse sobre historias, matemáticas cotidianas y palabras nuevas en su idioma del hogar: un vocabulario fuerte en casa impulsa la lectura y las matemáticas.'
      ],
      contactLabel: 'Contacto del docente / escuela:',
      footer: 'Práctica informal de lectura y matemáticas y apoyo al progreso escolar — no es una prueba estandarizada ni calificación. Código abierto (AGPL-3.0); sin rastreo.'
    },
    fr: {
      dir: 'ltr',
      title: 'Avis aux Familles — Confidentialité et Programme de Lecture',
      greeting: function (d) { return 'Chères familles de ' + d + ','; },
      intro: 'Notre école utilise le Parcours de Lecture Guidée (Étapes 1–16) et le Parcours de Mathématiques Guidées (Étapes visuelles CRA 1–17) pour accompagner une pratique calme et autonome en lecture et en mathématiques en classe et à la maison.',
      howTitle: 'Comment les Parcours de Lecture et de Mathématiques aident votre enfant',
      howBody: 'Les élèves commencent par un placement rapide et serein dès le premier jour et pratiquent exactement à leur étape en Lecture (Étapes 1–10 et PowerUp 11–16) et en Mathématiques visuelles (Étapes CRA 1–17) avec des suivis distincts, des indices progressifs et un mode sans chronomètre au besoin.',
      privacyTitle: 'Notre engagement pour la vie privée des élèves',
      privacyBullets: [
        'Aucun compte courriel ni mot de passe élève n’est requis pour pratiquer ; les cartes QR optionnelles utilisent des jetons temporaires en écriture seule.',
        'Le suivi utilise uniquement des codes pseudonymes de classe ; le vrai nom de votre enfant reste strictement chez l’enseignant.',
        'Zéro publicité, zéro vente de données, zéro cookie de suivi et zéro profilage par IA/LLM lors de l’utilisation par l’élève.'
      ],
      hostingLine: {
        offline: 'Hébergement des données : fichiers 100 % locaux hors ligne sur les appareils scolaires — aucun envoi vers un serveur.',
        class_mailbox: 'Hébergement des données : enregistré uniquement dans le Google Drive de notre école — zéro serveur externe.',
        apps_script: 'Hébergement des données : conservé exclusivement dans la feuille Google Workspace de notre école/district — zéro serveur tiers.',
        self_hosted: 'Hébergement des données : hébergé exclusivement sur le serveur privé de notre district scolaire — zéro cloud externe.'
      },
      homeTitle: '3 façons simples d’encourager 5 minutes de lecture et de mathématiques à la maison',
      homeTips: [
        'Écoutez calmement pendant 5 minutes votre enfant lire à voix haute, montrer un mot travaillé ou dessiner un modèle mathématique.',
        'Félicitez l’effort, l’autocorrection et le raisonnement plutôt que la vitesse.',
        'Parlez des histoires, des nombres du quotidien et des mots nouveaux dans votre langue familiale : un vocabulaire riche soutient la lecture et les mathématiques.'
      ],
      contactLabel: 'Contact enseignant / école :',
      footer: 'Pratique pédagogique de lecture et de mathématiques — pas un test standardisé ni une note. Logiciel libre (AGPL-3.0) ; sans suivi.'
    },
    zh: {
      dir: 'ltr',
      title: '家庭隐私保护与阅读计划通知',
      greeting: function (d) { return '尊敬的 ' + d + ' 家长：'; },
      intro: '我校正在使用引导式阅读路径（第 1–16 阶）与引导式数学路径（CRA 可视化第 1–17 阶），帮助孩子在课堂和家中安静、独立地进行阅读与数学练习。',
      howTitle: '引导式阅读与数学路径如何帮助您的孩子',
      howBody: '学生通过轻松的首日快速定位进入最适合自己的阶梯，使用独立的阅读（基础第 1–10 阶与 PowerUp 第 11–16 阶）和可视化数学（CRA 第 1–17 阶）进度档案，配以循序渐进的提示和无计时便利设置。',
      privacyTitle: '我们对学生隐私的承诺',
      privacyBullets: [
        '学生练习无需创建电子邮箱或密码账号；可选的课堂二维码卡片仅使用短期、只写且可撤销的同步令牌。',
        '课堂进度仅使用匿名课堂代号，孩子的真实姓名仅保留在任课教师处。',
        '零广告、零第三方数据出售、零追踪 Cookie，且学生使用时零 AI/大模型调用与画像。'
      ],
      hostingLine: {
        offline: '学校数据存储方式：100% 离线保存在校内设备本地文件中，不向任何服务器传输数据。',
        class_mailbox: '学校数据存储方式：仅保存在我校自管的 Google Workspace 云端硬盘中，无第三方厂商服务器。',
        apps_script: '学校数据存储方式：严格保存在我校/学区自管的 Google Workspace 表格内，无外部厂商服务器。',
        self_hosted: '学校数据存储方式：严格保存在本学区自建私有服务器上，无第三方云端存储。'
      },
      homeTitle: '在家支持每天 5 分钟阅读与数学练习的 3 个简单方法',
      homeTips: [
        '安静倾听孩子朗读 5 分钟，或请孩子展示当天学到的新词规律与数学图示模型。',
        '多表扬孩子的努力、自我纠正与清晰思路，而不是一味追求速度。',
        '用母语与孩子讨论故事、词汇和生活中的数学问题——扎实的家庭语言能力会促进阅读与数学共同进步。'
      ],
      contactLabel: '教师 / 学校联系方式：',
      footer: '用于课堂阅读与数学练习及成长支持，并非标准化考试或成绩评定。开源许可（AGPL-3.0）；零脚本；零追踪。'
    },
    ar: {
      dir: 'rtl',
      title: 'إشعار خصوصية الأسرة وبرنامج القراءة',
      greeting: function (d) { return 'أولياء أمور ' + d + ' الأعزاء،'; },
      intro: 'تستخدم مدرستنا مسار القراءة الموجّه (الخطوات 1–16) ومسار الرياضيات الموجّه (الخطوات البصرية CRA 1–17) لدعم ممارسة القراءة والرياضيات الهادئة والمستقلة في الصف وفي المنزل.',
      howTitle: 'كيف يساعد مسارا القراءة والرياضيات الموجّهان طفلكم',
      howBody: 'يبدأ الطلاب بتحديد مستوى سريع وهادئ في اليوم الأول، ثم يتدرّبون في خطوتهم الدقيقة عبر مسار القراءة (الخطوات الأساسية 1–10 وخطوات PowerUp 11–16) ومسار الرياضيات البصرية (الخطوات CRA 1–17) باستخدام ملفّي تقدّم منفصلين مع تلميحات داعمة خطوة بخطوة وخيار التدريب دون مؤقّت عند الحاجة.',
      privacyTitle: 'التزامنا بخصوصية الطلاب',
      privacyBullets: [
        'لا يُطلب أي بريد إلكتروني أو كلمة مرور للطالب للمشاركة في التدريب؛ وتستخدم بطاقات QR الصفّية الاختيارية رموز مزامنة مؤقتة للكتابة فقط قابلة للإلغاء.',
        'تُحفظ بيانات التقدّم باستخدام رموز صفّية مستعارة فقط، ويبقى الاسم الحقيقي لطفلكم لدى المعلم فقط.',
        'بدون إعلانات، بدون بيع بيانات لأطراف ثالثة، بدون ملفات تتبّع، وبدون أي استدعاءات ذكاء اصطناعي أثناء استخدام الطالب.'
      ],
      hostingLine: {
        offline: 'حفظ بيانات المدرسة: ملفات محلية 100% دون اتصال على أجهزة الصف — لا يُرسل أي شيء إلى أي خادم.',
        class_mailbox: 'حفظ بيانات المدرسة: محفوظ مباشرة داخل Google Drive الخاص بمدرستنا — دون أي خوادم خارجية.',
        apps_script: 'حفظ بيانات المدرسة: محفوظ حصريًا داخل جدول Google Workspace التابع لمدرستنا/منطقتنا التعليمية — دون خوادم خارجية.',
        self_hosted: 'حفظ بيانات المدرسة: محفوظ حصريًا على الخادم الخاص بمنطقتنا التعليمية — دون سحابة خارجية.'
      },
      homeTitle: '3 طرق بسيطة لدعم 5 دقائق من القراءة والرياضيات في المنزل',
      homeTips: [
        'استمعوا بهدوء لمدة 5 دقائق بينما يقرأ طفلكم بصوت عالٍ أو يشارككم كلمة جديدة أو نموذجًا بصريًا للرياضيات تدرّب عليه.',
        'احتفوا بالجهد والتصحيح الذاتي والشرح الواضح بدلًا من التركيز على السرعة.',
        'تحدّثوا عن القصص والرياضيات اليومية والكلمات الجديدة بلغتكم المنزلية أيضًا، فثراء اللغة الأم يدعم نمو القراءة والرياضيات معًا.'
      ],
      contactLabel: 'التواصل مع المعلم / المدرسة:',
      footer: 'ممارسة صفّية غير رسمية للقراءة والرياضيات لدعم التقدّم — ليس اختبارًا معياريًا ولا درجة مدرسية. مفتوح المصدر (AGPL-3.0)؛ بدون تتبّع.'
    },
    vi: {
      dir: 'ltr',
      title: 'Thông Báo Quyền Riêng Tư Gia Đình & Chương Trình Đọc',
      greeting: function (d) { return 'Kính gửi Quý Phụ Huynh ' + d + ','; },
      intro: 'Nhà trường sử dụng Lộ Trình Đọc Có Hướng Dẫn (Bước 1–16) và Lộ Trình Toán Có Hướng Dẫn (Bước trực quan CRA 1–17) nhằm hỗ trợ các em luyện đọc và học toán nhẹ nhàng, tự lập tại lớp và ở nhà.',
      howTitle: 'Lộ Trình Đọc & Toán Có Hướng Dẫn giúp con bạn như thế nào',
      howBody: 'Học sinh bắt đầu bằng bước xếp vị trí nhanh nhẹ nhàng ngày đầu và luyện tập đúng theo bước hiện tại ở cả môn Đọc (Bước nền tảng 1–10 và PowerUp 11–16) và Toán trực quan (Bước CRA 1–17) với hai hồ sơ tiến độ riêng biệt, gợi ý từng bước và chế độ không bấm giờ khi cần.',
      privacyTitle: 'Cam kết bảo vệ quyền riêng tư của học sinh',
      privacyBullets: [
        'Không yêu cầu học sinh tạo email hay mật khẩu để luyện tập; thẻ QR tùy chọn chỉ sử dụng mã đồng bộ ngắn hạn, chỉ ghi và có thể thu hồi.',
        'Tiến độ học tập chỉ dùng mã ẩn danh trong lớp — tên thật của con bạn luôn được giáo viên giữ riêng.',
        'Không quảng cáo, không bán dữ liệu cho bên thứ ba, không cookie theo dõi và không dùng AI/LLM để theo dõi học sinh.'
      ],
      hostingLine: {
        offline: 'Lưu trữ dữ liệu của trường: 100% tệp ngoại tuyến trên thiết bị lớp học — không gửi dữ liệu tới máy chủ nào.',
        class_mailbox: 'Lưu trữ dữ liệu của trường: Lưu trực tiếp trong Google Drive thuộc Google Workspace của nhà trường — không có máy chủ bên thứ ba.',
        apps_script: 'Lưu trữ dữ liệu của trường: Lưu hoàn toàn trong Google Sheet thuộc Google Workspace của trường/học khu — không có máy chủ bên ngoài.',
        self_hosted: 'Lưu trữ dữ liệu của trường: Lưu hoàn toàn trên máy chủ riêng của học khu — không dùng đám mây bên thứ ba.'
      },
      homeTitle: '3 cách đơn giản hỗ trợ 5 phút đọc sách và học toán mỗi ngày tại nhà',
      homeTips: [
        'Dành 5 phút yên tĩnh lắng nghe con đọc to, chia sẻ một từ mới hoặc vẽ lại mô hình toán con vừa luyện.',
        'Khen ngợi sự cố gắng, khả năng tự sửa lỗi và cách giải thích rõ ràng thay vì chỉ chú ý tốc độ.',
        'Trò chuyện về câu chuyện, toán học hằng ngày và từ vựng bằng ngôn ngữ gia đình — vốn tiếng mẹ đẻ vững chắc hỗ trợ cả kỹ năng đọc và toán.'
      ],
      contactLabel: 'Liên hệ Giáo viên / Nhà trường:',
      footer: 'Hỗ trợ luyện đọc, luyện toán và theo dõi tiến bộ tại lớp — không phải bài kiểm tra chuẩn hóa hay điểm số. Mã nguồn mở (AGPL-3.0); không theo dõi.'
    },
    pt: {
      dir: 'ltr',
      title: 'Aviso às Famílias — Privacidade e Programa de Leitura',
      greeting: function (d) { return 'Prezadas famílias de ' + d + ','; },
      intro: 'Nossa escola utiliza a Trilha Guiada de Leitura (Etapas 1–16) e a Trilha Guiada de Matemática (Etapas visuais CRA 1–17) para apoiar a prática tranquila e independente de leitura e matemática na sala de aula e em casa.',
      howTitle: 'Como as Trilhas Guiadas de Leitura e Matemática ajudam seu(sua) filho(a)',
      howBody: 'Os estudantes começam com um posicionamento rápido e tranquilo no primeiro dia e praticam exatamente na sua etapa em Leitura (Etapas Base 1–10 e PowerUp 11–16) e Matemática Visual (Etapas CRA 1–17) com mochilas independentes de progresso, dicas passo a passo e opção sem cronômetro sempre que necessário.',
      privacyTitle: 'Nosso compromisso com a privacidade estudantil',
      privacyBullets: [
        'Não são exigidos e-mails nem senhas de estudantes para praticar; os cartões QR opcionais usam tokens temporários somente de escrita e revogáveis.',
        'O acompanhamento usa apenas códigos pseudônimos de sala — o nome real do(a) estudante fica exclusivamente com o(a) professor(a).',
        'Zero anúncios, zero venda de dados a terceiros, zero cookies de rastreamento e zero perfilamento por IA/LLM durante o uso do estudante.'
      ],
      hostingLine: {
        offline: 'Armazenamento escolar: arquivos 100% locais e offline nos dispositivos da sala — nada é enviado para nenhum servidor.',
        class_mailbox: 'Armazenamento escolar: salvo apenas no Google Drive da própria escola — zero servidores de terceiros.',
        apps_script: 'Armazenamento escolar: salvo estritamente na Planilha Google Workspace da escola/rede — zero servidores externos.',
        self_hosted: 'Armazenamento escolar: mantido exclusivamente no servidor privado da nossa rede escolar — zero nuvens externas.'
      },
      homeTitle: '3 maneiras simples de apoiar 5 minutos de leitura e matemática em casa',
      homeTips: [
        'Ouça por 5 minutos tranquilos enquanto seu(sua) filho(a) lê em voz alta, mostra uma palavra praticada ou desenha um modelo matemático.',
        'Celebre o esforço, a autocorreção e as explicações claras em vez da velocidade.',
        'Converse sobre histórias, matemática do dia a dia e palavras novas também no idioma da família — um vocabulário forte em casa impulsiona leitura e matemática.'
      ],
      contactLabel: 'Contato do(a) professor(a) / escola:',
      footer: 'Prática informal de leitura e matemática e acompanhamento pedagógico — não é teste padronizado nem nota escolar. Código aberto (AGPL-3.0); sem rastreamento.'
    }
  };

  function normalizeFamilyNoticeLang(raw) {
    var code = String(raw || 'en').trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(FAMILY_NOTICE_I18N, code) ? code : 'en';
  }

  function formatFamilyPrivacyNoticeHtml(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var lang = normalizeFamilyNoticeLang(o.lang);
    var t = FAMILY_NOTICE_I18N[lang];
    var districtRaw = String(o.districtName || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 120);
    if (SECRET_LEAK_RE.test(districtRaw)) districtRaw = 'School District';
    var district = districtRaw || 'Your School District';
    var hostingPath = o.hostingPath === 'offline' || o.hostingPath === 'class_mailbox' || o.hostingPath === 'self_hosted'
      ? o.hostingPath
      : 'apps_script';
    var hostingText = (t.hostingLine && t.hostingLine[hostingPath]) || t.hostingLine.apps_script;
    var dateStr = new Date().toISOString().slice(0, 10);
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'";
    var css = [
      '@page{size:letter;margin:12mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:12mm;font-family:system-ui,-apple-system,Segoe UI,Arial,sans-serif;font-size:13px;line-height:1.5;color:#0f172a;background:#fff}',
      'h1{margin:0 0 4px;font-size:1.42rem;color:#124e45}',
      'h2{margin:13px 0 5px;font-size:1.06rem;color:#0f172a;border-bottom:1.5px solid #cbd5e1;padding-bottom:3px}',
      '.meta{margin:0 0 10px;color:#475569;font-size:.9rem}',
      '.greet{font-weight:700;margin:0 0 6px}',
      '.box{border:1.5px solid #124e45;border-radius:10px;padding:10px 13px;background:#eef6f3;margin:10px 0}',
      '.box h2{border-bottom:none;margin-top:0;color:#124e45}',
      'ul,ol{margin:5px 0 8px;padding-inline-start:22px}',
      'li{margin:4px 0}',
      '.host-note{margin:8px 0 0;font-weight:600;color:#0f172a}',
      '.contact{margin-top:14px;padding:8px 10px;border:1px dashed #64748b;border-radius:8px;font-size:.92rem}',
      '.foot{margin-top:12px;padding-top:6px;border-top:1px solid #cbd5e1;font-size:.82rem;color:#475569}',
      '@media print{body{padding:0}}'
    ].join('\n');

    var privacyItemsHtml = t.privacyBullets.map(function (b) { return '<li>' + escHtml(b) + '</li>'; }).join('\n');
    var homeItemsHtml = t.homeTips.map(function (tip) { return '<li>' + escHtml(tip) + '</li>'; }).join('\n');

    return [
      '<!doctype html>',
      '<html lang="' + lang + '" dir="' + t.dir + '">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>' + escHtml(t.title) + ' — ' + escHtml(district) + '</title>',
      '<style>\n' + css + '\n</style>',
      '</head>',
      '<body>',
      '<main>',
      '<h1>' + escHtml(t.title) + '</h1>',
      '<p class="meta"><strong>' + escHtml(district) + '</strong> &middot; ' + escHtml(dateStr) + '</p>',
      '<p class="greet">' + escHtml(t.greeting(district)) + '</p>',
      '<p>' + escHtml(t.intro) + '</p>',
      '<h2>' + escHtml(t.howTitle) + '</h2>',
      '<p>' + escHtml(t.howBody) + '</p>',
      '<section class="box">',
      '<h2>' + escHtml(t.privacyTitle) + '</h2>',
      '<ul>',
      privacyItemsHtml,
      '</ul>',
      '<p class="host-note">' + escHtml(hostingText) + '</p>',
      '</section>',
      '<h2>' + escHtml(t.homeTitle) + '</h2>',
      '<ol>',
      homeItemsHtml,
      '</ol>',
      '<p class="contact"><strong>' + escHtml(t.contactLabel) + '</strong> ___________________________________________</p>',
      '<p class="foot">' + escHtml(t.footer) + '</p>',
      '</main>',
      '</body>',
      '</html>',
      ''
    ].join('\n');
  }

  function formatWorkspaceTokenHandoutTxt(propsObj) {
    var p = propsObj && typeof propsObj === 'object' ? propsObj : {};
    var props = p.properties || {};
    var educators = Array.isArray(p.educators) ? p.educators : [];
    var lines = [
      'AlloFlow Packets — Google Workspace District Hub Script Properties & Token Handout',
      '=================================================================================',
      'District / School: ' + String(props.DISTRICT_NAME || p.districtName || 'Sample School District'),
      'Generated (UTC):   ' + new Date().toISOString(),
      '',
      'SECURITY NOTICE:',
      '  - Generated in browser tab memory only (never saved to browser storage).',
      '  - Keep ADMIN_TOKEN strictly in your district IT password vault.',
      '  - Distribute each educator ONLY their own individual token below.',
      '',
      '1. Google Apps Script -> Project Settings -> Script Properties:',
      '   (Paste apps_script/district_progress_hub/Code.gs into your Sheet\'s Apps Script editor first.)',
      '',
      '   DISTRICT_NAME       = ' + String(props.DISTRICT_NAME || ''),
      '   PSEUDONYMOUS_ONLY   = ' + String(props.PSEUDONYMOUS_ONLY || '1'),
      '   ADMIN_TOKEN         = ' + String(props.ADMIN_TOKEN || ''),
      '   TEACHER_TOKENS_JSON = ' + String(props.TEACHER_TOKENS_JSON || '{}'),
      '',
      '2. Individual Educator / Principal Token Handout (' + educators.length + ' account' + (educators.length === 1 ? '' : 's') + '):'
    ];
    for (var i = 0; i < educators.length; i++) {
      var ed = educators[i];
      lines.push(
        '',
        '   [' + (i + 1) + '] ' + String(ed.role || 'teacher').toUpperCase() + ' · ' + String(ed.id || ''),
        '       School ID: ' + String(ed.schoolId || '(none)'),
        '       Class ID:  ' + String(ed.classId || '(school-wide)'),
        '       Token:     ' + String(ed.token || '')
      );
    }
    lines.push(
      '',
      '3. Next Step:',
      '   Deploy as a Google Workspace Web App (Execute as: Me; Access: Anyone within your domain),',
      '   then connect in packets-district-console.html using mode "Google Workspace District Hub".',
      ''
    );
    return lines.join('\n');
  }

  function triggerDownload(doc, win, fileName, text, mime) {
    var blobParts = Array.isArray(text) ? text : [text];
    var resolvedMime = mime || 'text/plain;charset=utf-8';
    var B = win && typeof win.Blob === 'function' ? win.Blob : (typeof Blob === 'function' ? Blob : null);
    var sh = studioHelpers();
    if (sh && typeof sh.downloadBlob === 'function' && B && win && win.URL && typeof win.URL.createObjectURL === 'function') {
      return sh.downloadBlob(doc, win, fileName, new B(blobParts, { type: resolvedMime }), resolvedMime, { revokeMs: 15000 });
    }
    var url = win.URL && typeof win.URL.createObjectURL === 'function'
      ? win.URL.createObjectURL(new win.Blob(blobParts, { type: resolvedMime })) : '';
    if (!url) return false;
    var a = doc.createElement('a');
    a.href = url;
    a.download = fileName;
    a.hidden = true;
    var ok = false;
    try {
      doc.body.appendChild(a);
      a.click();
      ok = true;
    } finally {
      if (a.parentNode) a.parentNode.removeChild(a);
      setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, ok ? 15000 : 0);
    }
    return true;
  }

  function mount(doc, win) {
    if (!doc || !doc.getElementById('ds-download-config')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var generatedRecovery = null;
    var generatedGwsProps = null;
    var loadedBaseline = null;
    var loadedHubPseudonymous = true;

    function ensureSrStatus() {
      var node = $('ds-sr-status');
      if (!node && doc.body) {
        node = doc.createElement('div');
        node.id = 'ds-sr-status';
        node.className = 'sr-only';
        var host = $('main') || doc.body;
        host.appendChild(node);
      }
      if (node) {
        node.setAttribute('role', 'status');
        node.setAttribute('aria-live', 'polite');
        node.setAttribute('aria-atomic', 'true');
      }
      return node;
    }
    function announce(msg) {
      var sr = ensureSrStatus();
      if (sr) sr.textContent = String(msg == null ? '' : msg);
    }
    function scrollIntoViewRespectingMotion(node, opts) {
      if (!node || typeof node.scrollIntoView !== 'function') return;
      var behavior = prefersReducedMotion(win) ? 'auto' : ((opts && opts.behavior) || 'smooth');
      var block = (opts && opts.block) || 'nearest';
      try { node.scrollIntoView({ behavior: behavior, block: block }); }
      catch (_) { try { node.scrollIntoView(); } catch (__) {} }
    }
    function wireRovingButtons(container, selector) {
      if (!container || !container.dataset || container.dataset.dsRovingWired === '1') return;
      container.dataset.dsRovingWired = '1';
      container.addEventListener('keydown', function (ev) {
        if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.keyCode === 229) return;
        var k = ev.key;
        if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
        var list = Array.prototype.slice.call(container.querySelectorAll(selector)).filter(function (n) { return !n.hidden && !n.disabled; });
        if (list.length < 2) return;
        var idx = list.indexOf(doc.activeElement);
        if (idx < 0) return;
        ev.preventDefault();
        var next = idx;
        if (k === 'ArrowRight') next = (idx + 1) % list.length;
        else if (k === 'ArrowLeft') next = (idx - 1 + list.length) % list.length;
        else if (k === 'Home') next = 0;
        else if (k === 'End') next = list.length - 1;
        if (list[next] && typeof list[next].focus === 'function') list[next].focus();
      });
    }
    ensureSrStatus();

    var cvdOn = !!(doc.documentElement && doc.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
    function applyCvdPalette(on) {
      cvdOn = !!on;
      if (doc.documentElement) {
        if (cvdOn) doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
        else doc.documentElement.removeAttribute('data-cvd-palette');
      }
      var btn = $('ds-cvd-toggle');
      if (btn) {
        btn.setAttribute('aria-pressed', cvdOn ? 'true' : 'false');
        btn.textContent = cvdOn ? 'Colorblind palette: On' : 'Colorblind palette';
      }
    }
    function toggleCvdPalette() {
      applyCvdPalette(!cvdOn);
      announce(cvdOn ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
    }
    if (!$('ds-cvd-toggle')) {
      var firstStrand = doc.querySelector('main .strand');
      var cvdBar = doc.createElement('div');
      cvdBar.className = 'actions no-print';
      cvdBar.id = 'ds-cvd-bar';
      var cvdBtn = doc.createElement('button');
      cvdBtn.type = 'button';
      cvdBtn.className = 'btn btn-small';
      cvdBtn.id = 'ds-cvd-toggle';
      cvdBtn.setAttribute('data-cvd-toggle', '1');
      cvdBtn.setAttribute('aria-pressed', cvdOn ? 'true' : 'false');
      cvdBtn.textContent = cvdOn ? 'Colorblind palette: On' : 'Colorblind palette';
      cvdBtn.addEventListener('click', toggleCvdPalette);
      cvdBar.appendChild(cvdBtn);
      if (firstStrand && firstStrand.parentNode) firstStrand.parentNode.insertBefore(cvdBar, firstStrand);
      else if ($('main')) $('main').prepend(cvdBar);
    }
    Array.prototype.forEach.call(doc.querySelectorAll('main .strand'), function (sec, idx) {
      sec.setAttribute('data-cvd-cue', 'step-' + (idx + 1));
    });
    if ($('ds-recovery-warn')) $('ds-recovery-warn').setAttribute('data-cvd-cue', 'warn');
    Array.prototype.forEach.call(doc.querySelectorAll('main .actions'), function (bar) {
      wireRovingButtons(bar, 'button, a');
    });

    function activeMode() {
      if ($('ds-mode-a') && $('ds-mode-a').checked) return 'offline';
      if ($('ds-mode-c') && $('ds-mode-c').checked) return 'oauth';
      return 'apps-script';
    }

    function readFields() {
      return {
        mode: activeMode(),
        progressHubMode: activeMode() !== 'offline' && $('ds-hub-mode') ? $('ds-hub-mode').value : 'none',
        progressHubUrl: activeMode() !== 'offline' && $('ds-hub-mode') && $('ds-hub-mode').value !== 'none' ? $('ds-hub-url').value.trim() : '',
        progressHubPseudonymous: loadedBaseline ? loadedBaseline.fields.progressHubPseudonymous !== false : true,
        name: $('ds-name') ? $('ds-name').value : '',
        domain: $('ds-domain') ? $('ds-domain').value : '',
        clientId: $('ds-client-id') ? $('ds-client-id').value : '',
        origins: $('ds-origins') ? $('ds-origins').value : '',
        allowedAccountIds: $('ds-accounts') ? $('ds-accounts').value : '',
        rtiPublicKey: $('ds-rti-pub') ? $('ds-rti-pub').value : '',
        progressHubMode: $('ds-hub-mode') ? $('ds-hub-mode').value : 'none',
        progressHubUrl: $('ds-hub-url') ? $('ds-hub-url').value : '',
        progressHubPseudonymous: loadedHubPseudonymous
      };
    }

    function refresh() {
      var mode = activeMode();
      [
        ['ds-mode-a', 'mode-offline'],
        ['ds-mode-b', 'mode-apps-script'],
        ['ds-mode-c', 'mode-oauth']
      ].forEach(function (pair) {
        var inp = $(pair[0]);
        var card = inp && inp.closest ? inp.closest('.ds-mode-card') : (inp && inp.parentNode);
        if (card && card.setAttribute) {
          card.setAttribute('data-cvd-cue', pair[1]);
          card.setAttribute('data-ds-selected', inp.checked ? 'true' : 'false');
        }
      });
      if ($('ds-hub-mode-wrap')) $('ds-hub-mode-wrap').hidden = mode === 'offline';
      if ($('ds-hub-url-wrap')) $('ds-hub-url-wrap').hidden = $('ds-hub-mode').value === 'none';
      if ($('ds-domain-wrap')) $('ds-domain-wrap').hidden = mode === 'offline';
      if ($('ds-oauth-wrap')) $('ds-oauth-wrap').hidden = mode !== 'oauth';
      if ($('ds-hub-url-wrap')) {
        var curHubMode = $('ds-hub-mode') ? $('ds-hub-mode').value : 'none';
        $('ds-hub-url-wrap').hidden = curHubMode === 'none';
      }
      var res = buildDistrictConfig(readFields());
      if ($('ds-chromebook-origin')) {
        var origin = $('ds-chromebook-origin').value.trim();
        var appBase = $('ds-chromebook-app').value.trim();
        var policy = res.ok ? buildChromebookFleetPolicy({ origin: origin, appBase: appBase,
          districtName: res.config.districtName, hostingPath: mode, progressHub: res.config.progressHub }) :
          { ok: false, error: 'Review the district configuration above.' };
        res.chromebook = policy;
        $('ds-chromebook-steps').textContent = policy.instructions || '';
        $('ds-chromebook-bookmarks-json').value = policy.bookmarksJson || '';
        $('ds-chromebook-status').textContent = policy.ok ? 'Six student links ready. ' +
          (policy.hub ? 'Typing carries the Hub address only. Pair learners privately.' : 'No Hub address included.') : policy.error;
        ['ds-copy-chromebook-bookmarks', 'ds-download-chromebook-policy', 'ds-principal-sheet', 'ds-download-chromebook-kit'].forEach(function (id) {
          $(id).disabled = !policy.ok;
        });
      }
      var valEl = $('ds-validation');
      if (valEl) {
        valEl.classList.toggle('ds-err', !res.ok);
        valEl.setAttribute('data-cvd-cue', res.ok ? 'pass' : 'fail');
        valEl.textContent = res.ok
          ? ('Ready · Schema verified (alloflow-district-config/1, zero secrets).')
          : ('Fix before downloading: ' + res.errors.join(' '));
      }
      if ($('ds-download-config')) $('ds-download-config').disabled = !res.ok;
      if ($('ds-download-kit-zip')) $('ds-download-kit-zip').disabled = !res.ok || !!(res.chromebook && !res.chromebook.ok && (origin || appBase));
      if ($('ds-download-oauth')) {
        $('ds-download-oauth').hidden = mode !== 'oauth';
        $('ds-download-oauth').disabled = !res.ok || !res.oauthLoader;
      }
      if ($('ds-diff-box') && $('ds-diff-list') && $('ds-diff-heading')) {
        if (!loadedBaseline) {
          $('ds-diff-box').hidden = true;
        } else {
          var diff = diffDistrictConfigs(loadedBaseline.fields, readFields());
          $('ds-diff-box').hidden = false;
          $('ds-diff-box').classList.toggle('ds-diff-clean', !diff.changed);
          $('ds-diff-heading').textContent = 'Compared to ' + loadedBaseline.fileName + ': ' + diff.summary;
          var dUl = $('ds-diff-list');
          dUl.replaceChildren();
          diff.changes.forEach(function (ch) {
            var li = doc.createElement('li');
            var st = doc.createElement('strong');
            st.textContent = ch.label + ': ';
            li.appendChild(st);
            li.appendChild(doc.createTextNode(ch.before + ' → ' + ch.after));
            dUl.appendChild(li);
          });
        }
      }
      if ($('ds-preflight-list')) {
        var ul = $('ds-preflight-list');
        ul.replaceChildren();
        evaluateDistrictPreflight(res).forEach(function (chk) {
          var li = doc.createElement('li');
          li.className = 'ds-pf-item ds-pf-' + chk.status;
          li.setAttribute('data-cvd-cue', chk.status);
          var badge = chk.status === 'pass' ? '[PASS] ' : (chk.status === 'warn' ? '[ADVISORY] ' : '[FIX] ');
          var st = doc.createElement('strong');
          st.textContent = badge + chk.label + ': ';
          li.appendChild(st);
          li.appendChild(doc.createTextNode(chk.detail));
          ul.appendChild(li);
        });
      }
      if ($('ds-cmd-preview')) $('ds-cmd-preview').textContent = res.command;
      if ($('ds-email-preview')) $('ds-email-preview').textContent = formatAdminEmailSnippet(res);
      if ($('ds-gadmin-preview')) $('ds-gadmin-preview').textContent = formatGoogleAdminGuide(res);
      if ($('ds-headers-preview')) {
        var hostKind = $('ds-host-type') ? $('ds-host-type').value : 'nginx';
        $('ds-headers-preview').textContent = formatServerHeadersConfig(hostKind, res).content;
      }
      if ($('ds-json-preview')) $('ds-json-preview').textContent = res.serialized;
      if ($('ds-multi-cmd')) {
        var mRes = buildMultiSchoolRoster($('ds-multi-schools') ? $('ds-multi-schools').value : '', res);
        $('ds-multi-cmd').textContent = mRes.ok
          ? ('# 1. Dry-run check (0 files written):\n' + mRes.planCommand + '\n# 2. Build & SHA-256 verify all ' + mRes.roster.schools.length + ' school(s):\n' + mRes.command + '\n# 3. Cross-platform pre-upload checksum audit:\n' + mRes.checksumsCommand + '\n# 4. Post-deploy live HTTPS smoke test (all schools):\n' + mRes.smokeTestCommand)
          : ('node dev-tools/build_multi_school_release.cjs --roster=./' + res.slug + '-schools-roster.json --plan\nnode dev-tools/build_multi_school_release.cjs --roster=./' + res.slug + '-schools-roster.json --out=./' + res.slug + '-rollout');
        var mUl = $('ds-multi-matrix');
        if (mUl) {
          mUl.replaceChildren();
          if (mRes.ok && Array.isArray(mRes.matrix) && mRes.matrix.length) {
            mRes.matrix.forEach(function (row) {
              var li = doc.createElement('li');
              li.className = 'ds-pf-item ds-pf-' + row.status;
              li.setAttribute('data-cvd-cue', row.status);
              var badge = row.status === 'pass' ? '[READY] ' : (row.status === 'warn' ? '[ADVISORY] ' : '[FIX] ');
              var st = doc.createElement('strong');
              st.textContent = badge + row.name + ' (' + row.id + ' · ' + row.modeLabel + '): ';
              li.appendChild(st);
              li.appendChild(doc.createTextNode(row.note));
              mUl.appendChild(li);
            });
            mUl.hidden = false;
          } else {
            mUl.hidden = true;
          }
        }
      }
      return res;
    }

    if ($('ds-chromebook-origin') && win.location && win.location.protocol === 'https:') {
      $('ds-chromebook-origin').value = new URL('./', win.location.href).href;
    }
    ['ds-mode-a', 'ds-mode-b', 'ds-mode-c', 'ds-hub-mode'].forEach(function (id) {
      if ($(id)) $(id).addEventListener('change', function () {
        var r = refresh();
        if (id === 'ds-hub-mode') announce('Progress Hub mode changed to ' + ($(id).value || 'none') + '.');
        else announce('Deployment mode changed to ' + r.mode + '.');
      });
    });
    ['ds-name', 'ds-domain', 'ds-client-id', 'ds-origins', 'ds-accounts', 'ds-rti-pub', 'ds-multi-schools', 'ds-chromebook-origin', 'ds-chromebook-app', 'ds-hub-url'].forEach(function (id) {
      if ($(id)) $(id).addEventListener('input', refresh);
    });
    if ($('ds-download-roster')) {
      $('ds-download-roster').addEventListener('click', function () {
        var res = refresh();
        var mRes = buildMultiSchoolRoster($('ds-multi-schools') ? $('ds-multi-schools').value : '', res);
        if (!mRes.ok) {
          if ($('ds-multi-status')) $('ds-multi-status').textContent = mRes.error;
          return;
        }
        triggerDownload(doc, win, mRes.filename, mRes.serialized, 'application/json;charset=utf-8');
        if ($('ds-multi-status')) $('ds-multi-status').textContent = 'Downloaded ' + mRes.filename + ' (' + mRes.roster.schools.length + ' school(s)). Run the command above to build & verify every school.';
      });
    }
    if ($('ds-load-roster') && $('ds-roster-file')) {
      $('ds-load-roster').addEventListener('click', function () { $('ds-roster-file').click(); });
      $('ds-roster-file').addEventListener('change', function () {
        var f = $('ds-roster-file').files && $('ds-roster-file').files[0];
        $('ds-roster-file').value = '';
        if (!f) return;
        if (typeof f.size === 'number' && !fileWithinLimit(f, 5 * 1024 * 1024)) {
          if ($('ds-multi-status')) $('ds-multi-status').textContent = 'That roster JSON file is over 5 MB. Choose a smaller roster file.';
          return;
        }
        f.text().then(function (txt) {
          var loaded = parseExistingMultiSchoolRoster(txt);
          if (!loaded.ok) {
            if ($('ds-multi-status')) $('ds-multi-status').textContent = loaded.error;
            return;
          }
          if ($('ds-multi-schools')) $('ds-multi-schools').value = loaded.linesText;
          if (loaded.districtName && $('ds-name') && !$('ds-name').value.trim()) $('ds-name').value = loaded.districtName;
          if (loaded.domain && $('ds-domain') && !$('ds-domain').value.trim()) $('ds-domain').value = loaded.domain;
          if (loaded.rtiPublicKey && $('ds-rti-pub') && !$('ds-rti-pub').value.trim()) $('ds-rti-pub').value = loaded.rtiPublicKey;
          if (loaded.clientId && $('ds-client-id') && !$('ds-client-id').value.trim()) {
            $('ds-client-id').value = loaded.clientId;
            if ($('ds-mode-c')) $('ds-mode-c').checked = true;
            if (loaded.firstOrigin && $('ds-origins') && !$('ds-origins').value.trim()) $('ds-origins').value = loaded.firstOrigin;
          }
          refresh();
          if ($('ds-multi-status')) $('ds-multi-status').textContent = 'Loaded ' + loaded.schoolCount + ' school(s) from ' + f.name + '. Review the Rollout Matrix above.';
        }, function () {
          if ($('ds-multi-status')) $('ds-multi-status').textContent = 'Could not read that roster JSON file.';
        });
      });
    }
    function copyTextOffline(txt, onOk, onFail) {
      var sh = studioHelpers();
      if (sh && typeof sh.copyTextSafe === 'function') {
        sh.copyTextSafe(txt, doc, win, { onOk: onOk, onFail: onFail });
        return;
      }
      var viaTa = function () {
        try {
          if (!doc || !doc.body || typeof doc.execCommand !== 'function') return false;
          var prev = doc.activeElement;
          var ta = doc.createElement('textarea');
          ta.value = String(txt);
          ta.readOnly = true;
          ta.style.position = 'fixed'; ta.style.top = '-9999px'; ta.style.left = '-9999px'; ta.style.opacity = '0';
          doc.body.appendChild(ta);
          ta.focus();
          ta.select();
          var ok = false;
          try { ok = !!doc.execCommand('copy'); } catch (_) { ok = false; }
          doc.body.removeChild(ta);
          if (prev && typeof prev.focus === 'function') { try { prev.focus(); } catch (_) {} }
          return ok;
        } catch (_) { return false; }
      };
      var fb = function () { if (viaTa()) onOk(); else onFail(); };
      if (win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
        win.navigator.clipboard.writeText(txt).then(onOk, fb);
      } else {
        fb();
      }
    }
    if ($('ds-copy-multi-cmd')) {
      $('ds-copy-multi-cmd').addEventListener('click', function () {
        var txt = $('ds-multi-cmd') ? String($('ds-multi-cmd').textContent || '') : '';
        if (!txt) return;
        copyTextOffline(
          txt,
          function () { if ($('ds-multi-status')) $('ds-multi-status').textContent = 'Copied multi-school --plan and build commands.'; },
          function () { if ($('ds-multi-status')) $('ds-multi-status').textContent = 'Select and copy the commands shown above.'; }
        );
      });
    }

    if ($('ds-gen-rti')) {
      $('ds-gen-rti').addEventListener('click', function () {
        var Q = win.AlloPacketQrCrypto;
        if (!Q || typeof Q.generateKeyPair !== 'function') {
          $('ds-rti-status').textContent = 'Key generator unavailable in this browser context.';
          return;
        }
        var label = (String($('ds-name').value || $('ds-domain').value || 'District').trim() || 'District') + ' RTI recovery';
        var pair = Q.generateKeyPair(label);
        generatedRecovery = {
          label: label,
          publicKey: pair.publicKey,
          secretKey: pair.secretKey,
          fingerprint: pair.fingerprint,
          createdAt: new Date().toISOString()
        };
        $('ds-rti-pub').value = pair.publicKey;
        if ($('ds-download-recovery')) $('ds-download-recovery').hidden = false;
        if ($('ds-recovery-warn')) $('ds-recovery-warn').hidden = false;
        $('ds-rti-status').textContent = 'Generated RTI recovery keypair locally (Key ID ' + pair.fingerprint + '). Download the PRIVATE key into your district vault now.';
        refresh();
      });
    }

    if ($('ds-download-recovery')) {
      $('ds-download-recovery').addEventListener('click', function () {
        if (!generatedRecovery) return;
        var res = refresh();
        var fname = res.slug + '-district-config.json.PRIVATE-RECOVERY-KEY.txt';
        triggerDownload(doc, win, fname, formatRecoveryKeyTxt(generatedRecovery), 'text/plain;charset=utf-8');
        $('ds-rti-status').textContent = 'Downloaded ' + fname + '. Move it to your district password vault and never upload it to a web server.';
      });
    }

    $('ds-download-config').addEventListener('click', function () {
      var res = refresh();
      if (!res.ok) return;
      triggerDownload(doc, win, res.configFileName, res.serialized, 'application/json;charset=utf-8');
      var msg = 'Downloaded ' + res.configFileName + ' (verified schema, zero secrets).';
      $('ds-out-status').textContent = msg;
      announce(msg);
    });

    if ($('ds-chromebook-origin')) {
      $('ds-download-chromebook-policy').addEventListener('click', function () {
        var p = refresh().chromebook;
        if (p.ok) {
          triggerDownload(doc, win, 'ManagedBookmarks.json', p.bookmarksJson, 'application/json;charset=utf-8');
          announce('Downloaded ManagedBookmarks.json.');
        }
      });
      $('ds-principal-sheet').addEventListener('click', function () {
        var p = refresh().chromebook;
        if (p.ok) {
          triggerDownload(doc, win, 'PRINCIPAL-QUICK-START.html', principalSheet(p, { cvdPalette: cvdOn }), 'text/html;charset=utf-8');
          announce('Downloaded PRINCIPAL-QUICK-START.html.');
        }
      });
      $('ds-copy-chromebook-bookmarks').addEventListener('click', function () {
        var p = refresh().chromebook;
        if (p.ok) copyTextOffline(p.bookmarksJson,
          function () { $('ds-chromebook-status').textContent = 'ManagedBookmarks value copied.'; },
          function () {
            $('ds-chromebook-preview').open = true;
            $('ds-chromebook-bookmarks-json').select();
            $('ds-chromebook-status').textContent = 'Use Copy on the selected policy value.';
          });
      });
    }
    ['ds-download-kit-zip', 'ds-download-chromebook-kit'].forEach(function (id) {
      if ($(id)) $(id).addEventListener('click', function () {
        var res = refresh();
        if (!res.ok) return;
        var chrome = res.chromebook && res.chromebook.ok;
        if (id === 'ds-download-chromebook-kit' && !chrome) return;
        try {
          var kit = buildDistrictItKitZip(res, { zipLib: win.AlloPacketZip, docxLib: win.AlloPacketDocx,
            chromebook: chrome ? { origin: res.chromebook.baseUrl, appBase: res.chromebook.appBase } : null });
          if (!kit) {
            $('ds-out-status').textContent = 'District IT Kit (.zip) export is unavailable in this browser.';
            return;
          }
          triggerDownload(doc, win, kit.filename, kit.parts, 'application/zip');
          if (chrome) $('ds-chromebook-status').textContent = 'IT kit prepared with ManagedBookmarks.json, the setup list and the principal sheet.';
          $('ds-out-status').textContent = 'Downloaded ' + kit.filename + ' (' + kit.count + ' zero-secret IT files: config, HTML & Word briefs/cards, runbook, allowlist, email, Workspace guide & server headers).';
        } catch (err) {
          $('ds-out-status').textContent = (err && err.message) || 'Could not package District IT Kit.';
        }
      });
    });

    if ($('ds-download-oauth')) {
      $('ds-download-oauth').addEventListener('click', function () {
        var res = refresh();
        if (!res.ok || !res.oauthLoader) return;
        var fname = res.slug + '-classroom-oauth-loader.json';
        triggerDownload(doc, win, fname, JSON.stringify(res.oauthLoader, null, 2) + '\n', 'application/json;charset=utf-8');
        $('ds-out-status').textContent = 'Downloaded ' + fname + ' for local loading in classroom-import.html.';
      });
    }

    if ($('ds-load-config') && $('ds-config-file')) {
      $('ds-load-config').addEventListener('click', function () { $('ds-config-file').click(); });
      $('ds-config-file').addEventListener('change', function () {
        var f = $('ds-config-file').files && $('ds-config-file').files[0];
        $('ds-config-file').value = '';
        if (!f) return;
        if (typeof f.size === 'number' && !fileWithinLimit(f, 2 * 1024 * 1024)) {
          if ($('ds-load-status')) $('ds-load-status').textContent = 'That config JSON file is over 2 MB. Choose a smaller config file.';
          return;
        }
        f.text().then(function (txt) {
          var loaded = parseExistingDistrictConfig(txt);
          if (!loaded.ok) {
            if ($('ds-load-status')) $('ds-load-status').textContent = loaded.error;
            return;
          }
          var fld = loaded.fields;
          if ($('ds-mode-a')) $('ds-mode-a').checked = fld.mode === 'offline';
          if ($('ds-mode-b')) $('ds-mode-b').checked = fld.mode === 'apps-script';
          if ($('ds-mode-c')) $('ds-mode-c').checked = fld.mode === 'oauth';
          if ($('ds-name')) $('ds-name').value = fld.name;
          if ($('ds-domain')) $('ds-domain').value = fld.domain;
          if ($('ds-hub-mode')) $('ds-hub-mode').value = fld.progressHubMode;
          if ($('ds-hub-url')) $('ds-hub-url').value = fld.progressHubUrl;
          if ($('ds-rti-pub')) $('ds-rti-pub').value = fld.rtiPublicKey;
          if ($('ds-client-id')) $('ds-client-id').value = fld.clientId;
          if ($('ds-origins')) $('ds-origins').value = fld.origins;
          if ($('ds-accounts')) $('ds-accounts').value = fld.allowedAccountIds;
          if ($('ds-hub-mode')) $('ds-hub-mode').value = fld.progressHubMode || 'none';
          if ($('ds-hub-url')) $('ds-hub-url').value = fld.progressHubUrl || '';
          loadedHubPseudonymous = fld.progressHubPseudonymous !== false;
          loadedBaseline = { fileName: f.name || 'district-config.json', fields: Object.assign({}, fld) };
          if ($('ds-load-status')) $('ds-load-status').textContent = 'Loaded ' + f.name + '. Review or update fields below.';
          refresh();
        }, function () {
          if ($('ds-load-status')) $('ds-load-status').textContent = 'Could not read that JSON file.';
        });
      });
    }

    if ($('ds-download-checklist')) {
      $('ds-download-checklist').addEventListener('click', function () {
        var res = refresh();
        var fname = res.slug + '-IT-Allowlist-Checklist.txt';
        triggerDownload(doc, win, fname, formatItChecklist(res), 'text/plain;charset=utf-8');
        $('ds-out-status').textContent = 'Downloaded ' + fname + '.';
      });
    }

    if ($('ds-download-brief')) {
      $('ds-download-brief').addEventListener('click', function () {
        var res = refresh();
        if (!res.ok) return;
        var fname = res.slug + '-IT-Security-Review-Brief.html';
        triggerDownload(doc, win, fname, formatItSecurityBriefHtml(res, { cvdPalette: cvdOn }), 'text/html;charset=utf-8');
        var msg = 'Downloaded ' + fname + ' (1-page printable security & privacy brief for IT review).';
        $('ds-out-status').textContent = msg;
        announce(msg);
      });
    }

    if ($('ds-download-brief-docx')) {
      $('ds-download-brief-docx').addEventListener('click', function () {
        var res = refresh();
        if (!res.ok) return;
        var docxRes = buildItSecurityBriefDocx(res, { docxLib: win.AlloPacketDocx });
        if (!docxRes || !win.AlloPacketDocx || !win.AlloPacketDocx.downloadDocx(docxRes, win, doc)) {
          $('ds-out-status').textContent = 'Word (.docx) export is unavailable in this browser.';
          announce($('ds-out-status').textContent);
          return;
        }
        var msg = 'Downloaded ' + docxRes.filename + ' (editable Word IT security & privacy review brief).';
        $('ds-out-status').textContent = msg;
        announce(msg);
      });
    }

    if ($('ds-download-runbook')) {
      $('ds-download-runbook').addEventListener('click', function () {
        var res = refresh();
        if (!res.ok) return;
        var fname = res.slug + '-IT-Go-Live-Runbook.html';
        triggerDownload(doc, win, fname, formatDistrictRunbookHtml(res, { cvdPalette: cvdOn }), 'text/html;charset=utf-8');
        var msg = 'Downloaded ' + fname + ' (step-by-step printable IT cutover & verification runbook).';
        $('ds-out-status').textContent = msg;
        announce(msg);
      });
    }

    if ($('ds-download-teacher-card')) {
      $('ds-download-teacher-card').addEventListener('click', function () {
        var res = refresh();
        if (!res.ok) return;
        var fname = res.slug + '-Teacher-Day-1-Quick-Card.html';
        triggerDownload(doc, win, fname, formatTeacherRolloutCardHtml(res, { cvdPalette: cvdOn }), 'text/html;charset=utf-8');
        var msg = 'Downloaded ' + fname + ' (1-page printable teacher rollout handout for ' + (res.config.districtName || 'your district') + ').';
        $('ds-out-status').textContent = msg;
        announce(msg);
      });
    }

    if ($('ds-download-teacher-card-docx')) {
      $('ds-download-teacher-card-docx').addEventListener('click', function () {
        var res = refresh();
        if (!res.ok) return;
        var docxRes = buildTeacherRolloutCardDocx(res, { docxLib: win.AlloPacketDocx });
        if (!docxRes || !win.AlloPacketDocx || !win.AlloPacketDocx.downloadDocx(docxRes, win, doc)) {
          $('ds-out-status').textContent = 'Word (.docx) export is unavailable in this browser.';
          return;
        }
        $('ds-out-status').textContent = 'Downloaded ' + docxRes.filename + ' (editable Word Teacher Day-1 Quick-Start Card).';
      });
    }

    if ($('ds-copy-email')) {
      $('ds-copy-email').addEventListener('click', function () {
        var res = refresh();
        var draft = formatAdminEmailSnippet(res);
        copyTextOffline(
          draft,
          function () { $('ds-out-status').textContent = 'Copied ready-to-send IT / Principal approval email.'; },
          function () { $('ds-out-status').textContent = 'Open the email preview below to copy or download the draft.'; }
        );
      });
    }

    if ($('ds-download-email')) {
      $('ds-download-email').addEventListener('click', function () {
        var res = refresh();
        var fname = res.slug + '-IT-Approval-Email.txt';
        triggerDownload(doc, win, fname, formatAdminEmailSnippet(res), 'text/plain;charset=utf-8');
        $('ds-out-status').textContent = 'Downloaded ' + fname + '.';
      });
    }

    if ($('ds-copy-gadmin')) {
      $('ds-copy-gadmin').addEventListener('click', function () {
        var res = refresh();
        var guide = formatGoogleAdminGuide(res);
        copyTextOffline(
          guide,
          function () { $('ds-out-status').textContent = 'Copied Google Workspace Admin Console guide.'; },
          function () { $('ds-out-status').textContent = 'Select and copy the Google Admin Console guide above.'; }
        );
      });
    }

    if ($('ds-host-type')) {
      $('ds-host-type').addEventListener('change', refresh);
    }
    if ($('ds-copy-headers')) {
      $('ds-copy-headers').addEventListener('click', function () {
        var res = refresh();
        var hostKind = $('ds-host-type') ? $('ds-host-type').value : 'nginx';
        var snippet = formatServerHeadersConfig(hostKind, res);
        copyTextOffline(
          snippet.content,
          function () { $('ds-out-status').textContent = 'Copied ' + snippet.filename + ' server security headers.'; },
          function () { $('ds-out-status').textContent = 'Select and copy the server header block above.'; }
        );
      });
    }
    if ($('ds-download-headers')) {
      $('ds-download-headers').addEventListener('click', function () {
        var res = refresh();
        var hostKind = $('ds-host-type') ? $('ds-host-type').value : 'nginx';
        var snippet = formatServerHeadersConfig(hostKind, res);
        triggerDownload(doc, win, snippet.filename, snippet.content, 'text/plain;charset=utf-8');
        $('ds-out-status').textContent = 'Downloaded ' + snippet.filename + '.';
      });
    }

    if ($('ds-load-manifest') && $('ds-manifest-file')) {
      $('ds-load-manifest').addEventListener('click', function () { $('ds-manifest-file').click(); });
      $('ds-manifest-file').addEventListener('change', function () {
        var f = $('ds-manifest-file').files && $('ds-manifest-file').files[0];
        $('ds-manifest-file').value = '';
        if (!f) return;
        if (typeof f.size === 'number' && !fileWithinLimit(f, 10 * 1024 * 1024)) {
          $('ds-out-status').textContent = 'That manifest file is over 10 MB. Choose a smaller site manifest.';
          return;
        }
        f.text().then(function (txt) {
          var out = inspectBuiltSiteManifest(txt);
          var box = $('ds-manifest-report');
          if (box) {
            box.hidden = false;
            box.textContent = out.ok ? out.reportText : (out.reportText || out.error);
          }
          $('ds-out-status').textContent = out.ok
            ? ('Manifest verified (' + out.pagesCount + ' pages, ' + out.entriesCount + ' files, 0 secret files).')
            : (out.error || 'Manifest audit flagged issues — review report above.');
        }, function () {
          $('ds-out-status').textContent = 'Could not read that manifest file.';
        });
      });
    }

    if ($('ds-load-sums') && $('ds-sums-file')) {
      $('ds-load-sums').addEventListener('click', function () { $('ds-sums-file').click(); });
      $('ds-sums-file').addEventListener('change', function () {
        var f = $('ds-sums-file').files && $('ds-sums-file').files[0];
        $('ds-sums-file').value = '';
        if (!f) return;
        if (typeof f.size === 'number' && !fileWithinLimit(f, 10 * 1024 * 1024)) {
          $('ds-out-status').textContent = 'That checksum file is over 10 MB. Choose a smaller checksum list.';
          return;
        }
        f.text().then(function (txt) {
          var out = inspectSha256Sums(txt);
          var box = $('ds-manifest-report');
          if (box) {
            box.hidden = false;
            box.textContent = out.ok ? out.reportText : (out.reportText || out.error);
          }
          $('ds-out-status').textContent = out.ok
            ? ('Checksum list verified (' + out.entriesCount + ' SHA-256 entries, ' + (out.scope === 'multi-school' ? (out.schoolCount + ' school(s)') : 'single release') + ', 0 secret paths).')
            : (out.error || 'Checksum audit flagged issues — review report above.');
        }, function () {
          $('ds-out-status').textContent = 'Could not read that checksum file.';
        });
      });
    }

    if ($('ds-copy-cmd')) {
      $('ds-copy-cmd').addEventListener('click', function () {
        var res = refresh();
        copyTextOffline(
          res.command,
          function () { $('ds-out-status').textContent = 'Copied one-command district release command.'; announce($('ds-out-status').textContent); },
          function () { $('ds-out-status').textContent = 'Select and copy the command shown above.'; announce($('ds-out-status').textContent); }
        );
      });
    }

    if ($('ds-gws-generate')) {
      $('ds-gws-generate').addEventListener('click', function () {
        var distInput = $('ds-gws-district-name') ? $('ds-gws-district-name').value.trim() : '';
        var fallbackName = $('ds-name') ? $('ds-name').value.trim() : '';
        var schoolInput = $('ds-gws-school-id') ? $('ds-gws-school-id').value.trim() : '';
        var edInput = $('ds-gws-educators') ? $('ds-gws-educators').value : '';
        var out = buildWorkspaceScriptProperties({
          districtName: distInput || fallbackName,
          defaultSchoolId: schoolInput,
          educatorsText: edInput,
          crypto: (win && win.crypto) || (root && root.crypto) || null
        });
        var st = $('ds-gws-status');
        if (!out.ok) {
          if (st) {
            st.classList.add('ds-err');
            st.textContent = out.error || 'Could not generate Script Properties.';
          }
          return;
        }
        generatedGwsProps = out;
        if ($('ds-gws-district-val')) $('ds-gws-district-val').textContent = out.properties.DISTRICT_NAME;
        if ($('ds-gws-pseudo-val')) $('ds-gws-pseudo-val').textContent = out.properties.PSEUDONYMOUS_ONLY;
        if ($('ds-gws-admin-token')) $('ds-gws-admin-token').value = out.properties.ADMIN_TOKEN;
        if ($('ds-gws-teacher-json')) $('ds-gws-teacher-json').value = out.teacherTokensJsonPretty;
        if ($('ds-gws-bootstrap-snippet')) $('ds-gws-bootstrap-snippet').value = out.bootstrapSnippet;
        if ($('ds-gws-download-bootstrap')) $('ds-gws-download-bootstrap').disabled = false;
        if ($('ds-preflight-load-generated')) $('ds-preflight-load-generated').disabled = false;
        if ($('ds-gws-output')) $('ds-gws-output').hidden = false;
        if (st) {
          st.classList.remove('ds-err');
          st.textContent = 'Generated 48-hex ADMIN_TOKEN, TEACHER_TOKENS_JSON, and setupDistrictProperties() helper for ' + out.educators.length + ' educator' + (out.educators.length === 1 ? '' : 's') + ' in tab memory only (never saved to browser storage).';
        }
      });
    }

    function clearGeneratedWorkspaceTokens(announce) {
      generatedGwsProps = null;
      if ($('ds-gws-district-val')) $('ds-gws-district-val').textContent = '';
      if ($('ds-gws-admin-token')) $('ds-gws-admin-token').value = '';
      if ($('ds-gws-teacher-json')) $('ds-gws-teacher-json').value = '';
      if ($('ds-gws-bootstrap-snippet')) $('ds-gws-bootstrap-snippet').value = '';
      if ($('ds-gws-download-bootstrap')) $('ds-gws-download-bootstrap').disabled = true;
      if ($('ds-preflight-load-generated')) $('ds-preflight-load-generated').disabled = true;
      if ($('ds-gws-output')) $('ds-gws-output').hidden = true;
      if (announce && $('ds-gws-status')) {
        $('ds-gws-status').classList.remove('ds-err');
        $('ds-gws-status').textContent = 'Cleared all generated tokens and bootstrap snippet from tab memory.';
      }
    }

    if ($('ds-gws-copy-admin')) {
      $('ds-gws-copy-admin').addEventListener('click', function () {
        if (!generatedGwsProps) return;
        copyTextOffline(
          generatedGwsProps.properties.ADMIN_TOKEN,
          function () { if ($('ds-gws-status')) $('ds-gws-status').textContent = 'Copied ADMIN_TOKEN to clipboard. Paste into Apps Script Script Properties.'; },
          function () { if ($('ds-gws-status')) $('ds-gws-status').textContent = 'Select and copy ADMIN_TOKEN from the box above.'; }
        );
      });
    }

    if ($('ds-gws-copy-teachers')) {
      $('ds-gws-copy-teachers').addEventListener('click', function () {
        if (!generatedGwsProps) return;
        copyTextOffline(
          generatedGwsProps.teacherTokensJsonCompact,
          function () { if ($('ds-gws-status')) $('ds-gws-status').textContent = 'Copied compact TEACHER_TOKENS_JSON to clipboard. Paste into Apps Script Script Properties.'; },
          function () { if ($('ds-gws-status')) $('ds-gws-status').textContent = 'Select and copy TEACHER_TOKENS_JSON from the box above.'; }
        );
      });
    }

    if ($('ds-gws-copy-bootstrap')) {
      $('ds-gws-copy-bootstrap').addEventListener('click', function () {
        if (!generatedGwsProps || !generatedGwsProps.bootstrapSnippet) return;
        copyTextOffline(
          generatedGwsProps.bootstrapSnippet,
          function () { if ($('ds-gws-status')) $('ds-gws-status').textContent = 'Copied setupDistrictProperties(). Run once in Apps Script, then delete the helper function.'; },
          function () { if ($('ds-gws-status')) $('ds-gws-status').textContent = 'Select and copy setupDistrictProperties() from the box above.'; }
        );
      });
    }

    if ($('ds-gws-download-bootstrap')) {
      $('ds-gws-download-bootstrap').addEventListener('click', function () {
        if (!generatedGwsProps || !generatedGwsProps.bootstrapSnippet) return;
        triggerDownload(doc, win, 'setupDistrictProperties.gs', generatedGwsProps.bootstrapSnippet, 'text/plain;charset=utf-8');
        if ($('ds-gws-status')) $('ds-gws-status').textContent = 'Downloaded setupDistrictProperties.gs. Run once in Apps Script, verify Script Properties, then delete the temporary file/function.';
      });
    }

    if ($('ds-gws-download-handout')) {
      $('ds-gws-download-handout').addEventListener('click', function () {
        if (!generatedGwsProps) return;
        var fname = slugify(generatedGwsProps.districtName) + '-workspace-hub-tokens-handout.txt';
        triggerDownload(doc, win, fname, formatWorkspaceTokenHandoutTxt(generatedGwsProps), 'text/plain;charset=utf-8');
        if ($('ds-gws-status')) $('ds-gws-status').textContent = 'Downloaded ' + fname + '. Store in your IT password vault and distribute educator tokens privately.';
      });
    }

    if ($('ds-gws-clear-tokens')) {
      $('ds-gws-clear-tokens').addEventListener('click', function () {
        clearGeneratedWorkspaceTokens(true);
      });
    }

    if ($('ds-gws-manifest-snippet')) {
      $('ds-gws-manifest-snippet').value = formatAppsScriptManifestJson();
    }

    if ($('ds-gws-copy-manifest')) {
      $('ds-gws-copy-manifest').addEventListener('click', function () {
        var manifestText = $('ds-gws-manifest-snippet') ? $('ds-gws-manifest-snippet').value : formatAppsScriptManifestJson();
        copyTextOffline(
          manifestText,
          function () { if ($('ds-gws-manifest-status')) $('ds-gws-manifest-status').textContent = 'Copied minimal-scope appsscript.json (spreadsheets.currentonly).'; },
          function () { if ($('ds-gws-manifest-status')) $('ds-gws-manifest-status').textContent = 'Select and copy the appsscript.json manifest above.'; }
        );
      });
    }

    if ($('ds-gws-download-manifest')) {
      $('ds-gws-download-manifest').addEventListener('click', function () {
        var manifestText = $('ds-gws-manifest-snippet') ? $('ds-gws-manifest-snippet').value : formatAppsScriptManifestJson();
        triggerDownload(doc, win, 'appsscript.json', manifestText, 'application/json;charset=utf-8');
        if ($('ds-gws-manifest-status')) $('ds-gws-manifest-status').textContent = 'Downloaded appsscript.json (minimal spreadsheets.currentonly scope).';
      });
    }

    function clearPreflightValidator(announce) {
      if ($('ds-preflight-url')) $('ds-preflight-url').value = '';
      if ($('ds-preflight-json')) $('ds-preflight-json').value = '';
      if ($('ds-preflight-report')) {
        $('ds-preflight-report').replaceChildren();
        $('ds-preflight-report').hidden = true;
      }
      if (announce && $('ds-preflight-status')) {
        $('ds-preflight-status').classList.remove('ds-err');
        $('ds-preflight-status').textContent = 'Cleared preflight validator inputs from tab memory.';
      }
    }

    function runOfflinePreflight() {
      var urlVal = $('ds-preflight-url') ? $('ds-preflight-url').value : '';
      var jsonVal = $('ds-preflight-json') ? $('ds-preflight-json').value : '';
      var report = validateWorkspaceDeploymentPreflight({ url: urlVal, tokensJson: jsonVal });
      var ul = $('ds-preflight-report');
      if (ul) {
        ul.replaceChildren();
        report.findings.forEach(function (f) {
          var li = doc.createElement('li');
          li.className = 'ds-pf-item ds-pf-' + f.status;
          var badge = f.status === 'pass' ? '[PASS] ' : (f.status === 'warn' ? '[WARN] ' : '[ERROR] ');
          var st = doc.createElement('strong');
          st.textContent = badge + f.label + ': ';
          li.appendChild(st);
          li.appendChild(doc.createTextNode(f.detail));
          ul.appendChild(li);
        });
        ul.hidden = false;
      }
      var statusEl = $('ds-preflight-status');
      if (statusEl) {
        statusEl.classList.toggle('ds-err', !report.ok);
        statusEl.textContent = report.ok
          ? ('Preflight PASS: ' + report.passCount + ' passed, ' + report.warnCount + ' warning(s), 0 errors.')
          : ('Preflight flagged ' + report.failCount + ' error(s) and ' + report.warnCount + ' warning(s) — fix before rollout.');
      }
      return report;
    }

    if ($('ds-preflight-run')) {
      $('ds-preflight-run').addEventListener('click', runOfflinePreflight);
    }

    if ($('ds-preflight-load-generated')) {
      $('ds-preflight-load-generated').addEventListener('click', function () {
        if (!generatedGwsProps) return;
        if ($('ds-preflight-json')) $('ds-preflight-json').value = generatedGwsProps.teacherTokensJsonPretty;
        runOfflinePreflight();
      });
    }

    if ($('ds-preflight-clear')) {
      $('ds-preflight-clear').addEventListener('click', function () {
        clearPreflightValidator(true);
      });
    }

    function refreshChromebookFleetPolicy() {
      var originVal = $('ds-chromebook-origin') ? $('ds-chromebook-origin').value : '';
      var distVal = ($('ds-gws-district-name') && $('ds-gws-district-name').value.trim()) || ($('ds-name') && $('ds-name').value.trim()) || '';
      var pathVal = ($('ds-gws-hosting-path') && $('ds-gws-hosting-path').value) || 'apps_script';
      var pol = buildChromebookFleetPolicy({ origin: originVal, districtName: distVal, hostingPath: pathVal });
      var box = $('ds-chromebook-bookmarks-json');
      var list = $('ds-chromebook-allowlist');
      var st = $('ds-chromebook-status');
      if (!pol.ok) {
        if (box) box.value = '';
        if (list) list.replaceChildren();
        if ($('ds-copy-chromebook-bookmarks')) $('ds-copy-chromebook-bookmarks').disabled = true;
        if ($('ds-download-chromebook-policy')) $('ds-download-chromebook-policy').disabled = true;
        if (st) {
          st.classList.add('ds-err');
          st.textContent = pol.error;
        }
        return pol;
      }
      if (box) box.value = pol.bookmarksJson;
      if ($('ds-copy-chromebook-bookmarks')) $('ds-copy-chromebook-bookmarks').disabled = false;
      if ($('ds-download-chromebook-policy')) $('ds-download-chromebook-policy').disabled = false;
      if (list) {
        list.replaceChildren();
        var liHosts = doc.createElement('li');
        liHosts.className = 'ds-pf-item ds-pf-pass';
        var stHosts = doc.createElement('strong');
        stHosts.textContent = 'Minimal Firewall Allowlist: ';
        liHosts.appendChild(stHosts);
        liHosts.appendChild(doc.createTextNode(pol.firewallAllowlist.join(', ')));
        list.appendChild(liHosts);

        var liNote = doc.createElement('li');
        liNote.className = 'ds-pf-item ds-pf-pass';
        var stNote = doc.createElement('strong');
        stNote.textContent = 'Zero Third-Party Egress: ';
        liNote.appendChild(stNote);
        liNote.appendChild(doc.createTextNode(pol.allowlistNote));
        list.appendChild(liNote);
      }
      if (st && st.classList.contains('ds-err')) {
        st.classList.remove('ds-err');
        st.textContent = '';
      }
      return pol;
    }

    ['ds-chromebook-origin', 'ds-gws-district-name', 'ds-name'].forEach(function (id) {
      if ($(id)) $(id).addEventListener('input', refreshChromebookFleetPolicy);
    });
    if ($('ds-gws-hosting-path')) {
      $('ds-gws-hosting-path').addEventListener('change', refreshChromebookFleetPolicy);
    }
    if ($('ds-copy-chromebook-bookmarks')) {
      $('ds-copy-chromebook-bookmarks').addEventListener('click', function () {
        var pol = refreshChromebookFleetPolicy();
        if (!pol || !pol.ok) return;
        copyTextOffline(
          pol.bookmarksJson,
          function () { if ($('ds-chromebook-status')) { $('ds-chromebook-status').classList.remove('ds-err'); $('ds-chromebook-status').textContent = 'Copied Chrome ManagedBookmarks JSON for Google Admin Console.'; } },
          function () { if ($('ds-chromebook-status')) $('ds-chromebook-status').textContent = 'Select and copy the ManagedBookmarks JSON above.'; }
        );
      });
    }
    if ($('ds-download-chromebook-policy')) {
      $('ds-download-chromebook-policy').addEventListener('click', function () {
        var pol = refreshChromebookFleetPolicy();
        if (!pol || !pol.ok) return;
        triggerDownload(doc, win, pol.filename, pol.policySpecJson, 'application/json;charset=utf-8');
        if ($('ds-chromebook-status')) {
          $('ds-chromebook-status').classList.remove('ds-err');
          $('ds-chromebook-status').textContent = 'Downloaded ' + pol.filename + ' (ManagedBookmarks + minimal firewall allowlist).';
        }
      });
    }
    refreshChromebookFleetPolicy();

    if ($('ds-download-oneroster-kit')) {
      $('ds-download-oneroster-kit').addEventListener('click', function () {
        var distInput = ($('ds-gws-district-name') && $('ds-gws-district-name').value.trim()) || ($('ds-name') && $('ds-name').value.trim()) || '';
        var schoolInput = ($('ds-gws-school-id') && $('ds-gws-school-id').value.trim()) || '';
        var kit = buildOneRosterStarterZip({
          districtName: distInput,
          schoolId: schoolInput,
          zipLib: win.AlloPacketZip
        });
        var st = $('ds-gws-kit-status');
        if (!kit || !kit.ok) {
          if (st) {
            st.classList.add('ds-err');
            st.textContent = (kit && kit.error) || 'Could not build OneRoster starter templates.';
          }
          return;
        }
        triggerDownload(doc, win, kit.filename, kit.parts, 'application/zip');
        if (st) {
          st.classList.remove('ds-err');
          st.textContent = 'Downloaded ' + kit.filename + ' (' + kit.count + ' files: orgs.csv, classes.csv, users.csv, enrollments.csv & README).';
        }
      });
    }

    if ($('ds-download-it-brief')) {
      $('ds-download-it-brief').addEventListener('click', function () {
        var distInput = ($('ds-gws-district-name') && $('ds-gws-district-name').value.trim()) || ($('ds-name') && $('ds-name').value.trim()) || '';
        var domainInput = ($('ds-domain') && $('ds-domain').value.trim()) || '';
        var hostingPath = ($('ds-gws-hosting-path') && $('ds-gws-hosting-path').value) || 'apps_script';
        var htmlDoc = formatDistrictDpaArchitectureBriefHtml({
          districtName: distInput,
          domain: domainInput,
          hostingPath: hostingPath
        });
        var fname = slugify(distInput || domainInput || 'district') + '-IT-Data-Privacy-DPA-Architecture-Brief.html';
        triggerDownload(doc, win, fname, htmlDoc, 'text/html;charset=utf-8');
        var st = $('ds-gws-kit-status');
        if (st) {
          st.classList.remove('ds-err');
          st.textContent = 'Downloaded ' + fname + ' (zero-script printable FERPA / COPPA / DPA brief — contains zero tokens or secrets).';
        }
      });
    }

    if ($('ds-download-rollout-guide')) {
      $('ds-download-rollout-guide').addEventListener('click', function () {
        var distInput = ($('ds-gws-district-name') && $('ds-gws-district-name').value.trim()) || ($('ds-name') && $('ds-name').value.trim()) || '';
        var domainInput = ($('ds-domain') && $('ds-domain').value.trim()) || '';
        var hostingPath = ($('ds-gws-hosting-path') && $('ds-gws-hosting-path').value) || 'apps_script';
        var htmlDoc = formatStaffRolloutQuickStartHtml({
          districtName: distInput,
          domain: domainInput,
          hostingPath: hostingPath
        });
        var fname = slugify(distInput || domainInput || 'district') + '-Staff-Rollout-Quick-Start-Card.html';
        triggerDownload(doc, win, fname, htmlDoc, 'text/html;charset=utf-8');
        var st = $('ds-gws-kit-status');
        if (st) {
          st.classList.remove('ds-err');
          st.textContent = 'Downloaded ' + fname + ' (zero-script printable 1-page staff rollout handout — contains zero tokens or secrets).';
        }
      });
    }

    if ($('ds-download-family-privacy-notice')) {
      $('ds-download-family-privacy-notice').addEventListener('click', function () {
        var distInput = ($('ds-gws-district-name') && $('ds-gws-district-name').value.trim()) || ($('ds-name') && $('ds-name').value.trim()) || '';
        var domainInput = ($('ds-domain') && $('ds-domain').value.trim()) || '';
        var hostingPath = ($('ds-gws-hosting-path') && $('ds-gws-hosting-path').value) || 'apps_script';
        var lang = normalizeFamilyNoticeLang($('ds-family-notice-lang') ? $('ds-family-notice-lang').value : 'en');
        var htmlDoc = formatFamilyPrivacyNoticeHtml({
          districtName: distInput,
          hostingPath: hostingPath,
          lang: lang
        });
        var fname = slugify(distInput || domainInput || 'district') + '-Family-Privacy-Reading-Notice-' + lang + '.html';
        triggerDownload(doc, win, fname, htmlDoc, 'text/html;charset=utf-8');
        var st = $('ds-gws-kit-status');
        if (st) {
          st.classList.remove('ds-err');
          st.textContent = 'Downloaded ' + fname + ' (zero-script printable family notice in ' + lang.toUpperCase() + (lang === 'ar' ? ' RTL' : '') + ' — contains zero tokens or secrets).';
        }
      });
    }

    doc.addEventListener('keydown', function (ev) {
      if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var k = String(ev.key || '');
      if (k === 'Escape') {
        var openFold = doc.querySelector('main details[open]');
        if (openFold) {
          ev.preventDefault();
          openFold.open = false;
          var sum = openFold.querySelector('summary');
          if (sum && typeof sum.focus === 'function') { try { sum.focus(); } catch (_) {} }
          scrollIntoViewRespectingMotion(openFold, { block: 'nearest' });
          announce('Closed section details.');
          return;
        }
        var reportBox = $('ds-manifest-report');
        if (reportBox && !reportBox.hidden) {
          ev.preventDefault();
          reportBox.hidden = true;
          announce('Dismissed manifest audit report.');
          return;
        }
        return;
      }
      var tgt = ev.target;
      var tag = tgt && tgt.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (tgt && tgt.isContentEditable)) return;
      if (k.toLowerCase() === 'c') {
        ev.preventDefault();
        toggleCvdPalette();
      }
    });

    win.addEventListener('pagehide', function () {
      generatedRecovery = null;
      clearGeneratedWorkspaceTokens(false);
      clearPreflightValidator(false);
    });
    refresh();
  }

  var api = {
    buildChromebookFleetPolicy: buildChromebookFleetPolicy,
    validateProgressHub: validateProgressHub,
    principalSheet: principalSheet,
    buildDistrictConfig: buildDistrictConfig,
    parseExistingDistrictConfig: parseExistingDistrictConfig,
    formatRecoveryKeyTxt: formatRecoveryKeyTxt,
    formatItChecklist: formatItChecklist,
    formatItSecurityBriefHtml: formatItSecurityBriefHtml,
    buildItSecurityBriefDocx: buildItSecurityBriefDocx,
    buildVerifyCommands: buildVerifyCommands,
    formatDistrictRunbookHtml: formatDistrictRunbookHtml,
    formatTeacherRolloutCardHtml: formatTeacherRolloutCardHtml,
    buildTeacherRolloutCardDocx: buildTeacherRolloutCardDocx,
    buildDistrictItKitZip: buildDistrictItKitZip,
    formatAdminEmailSnippet: formatAdminEmailSnippet,
    formatServerHeadersConfig: formatServerHeadersConfig,
    prefersReducedMotion: prefersReducedMotion,
    formatGoogleAdminGuide: formatGoogleAdminGuide,
    evaluateDistrictPreflight: evaluateDistrictPreflight,
    inspectBuiltSiteManifest: inspectBuiltSiteManifest,
    inspectSha256Sums: inspectSha256Sums,
    buildMultiSchoolRoster: buildMultiSchoolRoster,
    parseExistingMultiSchoolRoster: parseExistingMultiSchoolRoster,
    diffDistrictConfigs: diffDistrictConfigs,
    generateSecureHexToken: generateSecureHexToken,
    parseWorkspaceEducators: parseWorkspaceEducators,
    parseTeacherRoleLines: parseTeacherRoleLines,
    buildWorkspaceScriptProperties: buildWorkspaceScriptProperties,
    formatAppsScriptBootstrapSnippet: formatAppsScriptBootstrapSnippet,
    formatWorkspaceTokenHandoutTxt: formatWorkspaceTokenHandoutTxt,
    buildOneRosterStarterTemplates: buildOneRosterStarterTemplates,
    buildOneRosterStarterZip: buildOneRosterStarterZip,
    formatDistrictDpaArchitectureBriefHtml: formatDistrictDpaArchitectureBriefHtml,
    formatAppsScriptManifestJson: formatAppsScriptManifestJson,
    validateWorkspaceDeploymentPreflight: validateWorkspaceDeploymentPreflight,
    formatStaffRolloutQuickStartHtml: formatStaffRolloutQuickStartHtml,
    buildChromebookFleetPolicy: buildChromebookFleetPolicy,
    formatFamilyPrivacyNoticeHtml: formatFamilyPrivacyNoticeHtml,
    slugify: slugify,
    mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketDistrictSetup = api;
    if (typeof document !== 'undefined') mount(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
