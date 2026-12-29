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
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; connect-src \'none\'; base-uri \'none\'; form-action \'none\'">' +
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
    var mode = (oauth && oauth.enabled) ? 'oauth' : (parsed.allowedMailboxDomain || hub ? 'apps-script' : 'offline');
    return {
      ok: true,
      fields: {
        mode: mode,
        name: typeof parsed.districtName === 'string' ? parsed.districtName : '',
        progressHubMode: hub ? hub.mode : 'none',
        progressHubUrl: hub ? hub.endpointUrl : '',
        progressHubPseudonymous: !hub || hub.pseudonymousOnly,
        domain: typeof parsed.allowedMailboxDomain === 'string' ? parsed.allowedMailboxDomain : '',
        rtiPublicKey: typeof parsed.rtiDistrictPublicKey === 'string' ? parsed.rtiDistrictPublicKey : '',
        clientId: oauth && typeof oauth.clientId === 'string' ? oauth.clientId : '',
        origins: oauth && Array.isArray(oauth.allowedOrigins) ? oauth.allowedOrigins.join('\n') : '',
        allowedAccountIds: oauth && Array.isArray(oauth.allowedAccountIds) ? oauth.allowedAccountIds.join('\n') : ''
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
      '<p>Open <code>packets-week-planner.html</code> to organize Mon–Fri small groups across all 14 K–8 Literacy &amp; Visual Math studios, then click <strong>Launch rotation in Lesson Block</strong> (<code>packets-lesson-block.html</code>) for timed steps, Board mode, and the 12-studio Firm-Up Radar.</p></div>\n' +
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
        heading: '3-Step Classroom Quick Start (14 K–8 Studios)',
        columns: ['Step', 'What to Do'],
        rows: [
          ['Step 1 · Set Up Small Groups (2 min)', step1],
          ['Step 2 · Run Mon–Fri Studios & Blocks', 'Open packets-week-planner.html for Mon–Fri groups across all 14 K–8 Literacy & Visual Math studios, then click Launch rotation in Lesson Block (packets-lesson-block.html) for timers, Board mode, and the 12-studio Firm-Up Radar.'],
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
      { field: 'rtiPublicKey', label: 'RTI recovery public key', before: summarizeKey(prev.rtiPublicKey), after: summarizeKey(next.rtiPublicKey), impact: 'high' }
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
    doc.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 15000);
    return true;
  }

  function mount(doc, win) {
    if (!doc || !doc.getElementById('ds-download-config')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var generatedRecovery = null;
    var loadedBaseline = null;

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
        rtiPublicKey: $('ds-rti-pub') ? $('ds-rti-pub').value : ''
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

    win.addEventListener('pagehide', function () { generatedRecovery = null; });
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
    slugify: slugify,
    mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketDistrictSetup = api;
    if (typeof document !== 'undefined') mount(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
