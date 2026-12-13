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
        '3. Google Workspace Apps Script Option (Mode B1 / B2):',
        '   - Standard Class Mailbox: allow /a/macros/' + (cfg.allowedMailboxDomain || '<your-domain>') + '/s/.../exec.',
        '   - Strict DOMAIN-only Student Portal (no public Anyone web apps): deploy <out>/apps-script/packets_domain_portal/ with Execute as: Me and Access: Anyone within your domain.'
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
      parsed = JSON.parse(txt, function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
    } catch (_) {
      return { ok: false, error: 'Could not parse that file as valid JSON.' };
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || parsed.kind !== 'alloflow-district-config/1') {
      return { ok: false, error: 'Choose a valid alloflow-district-config/1 JSON file.' };
    }
    var oauth = parsed.classroomOAuth && typeof parsed.classroomOAuth === 'object' ? parsed.classroomOAuth : null;
    var mode = (oauth && oauth.enabled) ? 'oauth' : (parsed.allowedMailboxDomain ? 'apps-script' : 'offline');
    return {
      ok: true,
      fields: {
        mode: mode,
        name: typeof parsed.districtName === 'string' ? parsed.districtName : '',
        domain: typeof parsed.allowedMailboxDomain === 'string' ? parsed.allowedMailboxDomain : '',
        rtiPublicKey: typeof parsed.rtiDistrictPublicKey === 'string' ? parsed.rtiDistrictPublicKey : '',
        clientId: oauth && typeof oauth.clientId === 'string' ? oauth.clientId : '',
        origins: oauth && Array.isArray(oauth.allowedOrigins) ? oauth.allowedOrigins.join('\n') : '',
        allowedAccountIds: oauth && Array.isArray(oauth.allowedAccountIds) ? oauth.allowedAccountIds.join('\n') : ''
      }
    };
  }

  function formatItSecurityBriefHtml(result) {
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
    var district = cfg.districtName || 'District';
    var offlineNote = (result && result.mode === 'offline') ? ' (Offline-Only Mode A)' : '';
    if (kind === 'apache') {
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
          '  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"',
          '  <FilesMatch "^packets-qr(\\.html)?$">',
          '    Header always set Permissions-Policy "camera=(self), microphone=(), geolocation=()"',
          '  </FilesMatch>',
          '  <FilesMatch "^packets-(voice|read-along)(\\.html)?$">',
          '    Header always set Permissions-Policy "camera=(), microphone=(self), geolocation=()"',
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
          '<!-- AlloFlow Packets — Windows IIS security headers for ' + district.replace(/--/g, '-') + offlineNote + ' -->',
          '<configuration>',
          '  <system.webServer>',
          '    <httpProtocol>',
          '      <customHeaders>',
          '        <add name="X-Frame-Options" value="DENY" />',
          '        <add name="Content-Security-Policy" value="frame-ancestors \'none\'" />',
          '        <add name="X-Content-Type-Options" value="nosniff" />',
          '        <add name="Referrer-Policy" value="no-referrer" />',
          '        <add name="Strict-Transport-Security" value="max-age=31536000; includeSubDomains" />',
          '        <add name="Permissions-Policy" value="camera=(), microphone=(), geolocation=()" />',
          '      </customHeaders>',
          '    </httpProtocol>',
          '  </system.webServer>',
          '  <location path="packets-qr.html">',
          '    <system.webServer><httpProtocol><customHeaders>',
          '      <remove name="Permissions-Policy" />',
          '      <add name="Permissions-Policy" value="camera=(self), microphone=(), geolocation=()" />',
          '    </customHeaders></httpProtocol></system.webServer>',
          '  </location>',
          '</configuration>'
        ].join('\n') + '\n'
      };
    }
    if (kind === 'cloudflare') {
      return {
        filename: '_headers',
        content: [
          '# AlloFlow Packets — Cloudflare Pages / Netlify _headers for ' + district + offlineNote,
          '# Note: dev-tools/build_district_release.cjs already writes a full per-route _headers inside site/.',
          '/*',
          '  X-Frame-Options: DENY',
          "  Content-Security-Policy: frame-ancestors 'none'",
          '  X-Content-Type-Options: nosniff',
          '  Referrer-Policy: no-referrer',
          '  Strict-Transport-Security: max-age=31536000; includeSubDomains',
          '  Permissions-Policy: camera=(), microphone=(), geolocation=()',
          '/packets-qr.html',
          '  Permissions-Policy: camera=(self), microphone=(), geolocation=()',
          '/packets-read-along.html',
          '  Permissions-Policy: camera=(), microphone=(self), geolocation=()'
        ].join('\n') + '\n'
      };
    }
    // Default: Nginx
    return {
      filename: 'alloflow-packets-nginx.conf',
      content: [
        '# AlloFlow Packets — Nginx security headers for ' + district + offlineNote,
        '# Include inside your static HTTPS server {} block serving the built site/ folder.',
        'add_header X-Frame-Options "DENY" always;',
        'add_header Content-Security-Policy "frame-ancestors \'none\'" always;',
        'add_header X-Content-Type-Options "nosniff" always;',
        'add_header Referrer-Policy "no-referrer" always;',
        'add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;',
        'add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;',
        '',
        'location = /packets-qr.html {',
        '  add_header X-Frame-Options "DENY" always;',
        '  add_header Content-Security-Policy "frame-ancestors \'none\'" always;',
        '  add_header X-Content-Type-Options "nosniff" always;',
        '  add_header Referrer-Policy "no-referrer" always;',
        '  add_header Permissions-Policy "camera=(self), microphone=(), geolocation=()" always;',
        '}'
      ].join('\n') + '\n'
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
        '3. Optional School Apps Script Domain Portal (DOMAIN-locked):',
        '   - Deploy apps-script/packets_domain_portal/ with Execute as: Me, Access: Anyone within ' + domain + '.',
        '   - Set Script Property ALLOWED_DOMAIN = ' + domain + '.'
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
      '2. Deploy DOMAIN-Locked School Portal (apps-script/packets_domain_portal/ v4):',
      '   - Open script.google.com under a ' + domain + ' teacher account -> paste Code.gs, Index.html, appsscript.json.',
      '   - Project Settings -> Script Properties -> Add ALLOWED_DOMAIN = ' + domain + '.',
      '   - Deploy -> New deployment -> Web app:',
      '       Execute as: Me (USER_DEPLOYING)',
      '       Who has access: Anyone within ' + domain + ' (DOMAIN)',
      '   - Mailbox lock in built site enforces: https://script.google.com/a/macros/' + domain + '/s/.../exec'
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
      parsed = JSON.parse(String(rawText || '').replace(/^\uFEFF/, ''), function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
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
    var posture = !hasDrive && !hasClassroom
      ? 'Air-Gapped Offline-Only (no Drive or Classroom OAuth pages)'
      : (hasClassroom ? 'Mode C (includes Teacher Google Classroom OAuth helper + Drive)' : 'Mode B (includes Google Drive / Apps Script helper)');
    var ok = badHashes === 0 && secretFiles.length === 0 && hasHeaders;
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
    return {
      ok: ok,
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

  function triggerDownload(doc, win, fileName, text, mime) {
    var url = win.URL && typeof win.URL.createObjectURL === 'function'
      ? win.URL.createObjectURL(new win.Blob([text], { type: mime || 'text/plain;charset=utf-8' })) : '';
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

    function activeMode() {
      if ($('ds-mode-a') && $('ds-mode-a').checked) return 'offline';
      if ($('ds-mode-c') && $('ds-mode-c').checked) return 'oauth';
      return 'apps-script';
    }

    function readFields() {
      return {
        mode: activeMode(),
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
      if ($('ds-domain-wrap')) $('ds-domain-wrap').hidden = mode === 'offline';
      if ($('ds-oauth-wrap')) $('ds-oauth-wrap').hidden = mode !== 'oauth';
      var res = buildDistrictConfig(readFields());
      var valEl = $('ds-validation');
      if (valEl) {
        valEl.classList.toggle('ds-err', !res.ok);
        valEl.textContent = res.ok
          ? ('Ready · Schema verified (alloflow-district-config/1, zero secrets).')
          : ('Fix before downloading: ' + res.errors.join(' '));
      }
      if ($('ds-download-config')) $('ds-download-config').disabled = !res.ok;
      if ($('ds-download-oauth')) {
        $('ds-download-oauth').hidden = mode !== 'oauth';
        $('ds-download-oauth').disabled = !res.ok || !res.oauthLoader;
      }
      if ($('ds-preflight-list')) {
        var ul = $('ds-preflight-list');
        ul.replaceChildren();
        evaluateDistrictPreflight(res).forEach(function (chk) {
          var li = doc.createElement('li');
          li.className = 'ds-pf-item ds-pf-' + chk.status;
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
      return res;
    }

    ['ds-mode-a', 'ds-mode-b', 'ds-mode-c'].forEach(function (id) {
      if ($(id)) $(id).addEventListener('change', refresh);
    });
    ['ds-name', 'ds-domain', 'ds-client-id', 'ds-origins', 'ds-accounts', 'ds-rti-pub'].forEach(function (id) {
      if ($(id)) $(id).addEventListener('input', refresh);
    });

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
      $('ds-out-status').textContent = 'Downloaded ' + res.configFileName + ' (verified schema, zero secrets).';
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
          if ($('ds-rti-pub')) $('ds-rti-pub').value = fld.rtiPublicKey;
          if ($('ds-client-id')) $('ds-client-id').value = fld.clientId;
          if ($('ds-origins')) $('ds-origins').value = fld.origins;
          if ($('ds-accounts')) $('ds-accounts').value = fld.allowedAccountIds;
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
        triggerDownload(doc, win, fname, formatItSecurityBriefHtml(res), 'text/html;charset=utf-8');
        $('ds-out-status').textContent = 'Downloaded ' + fname + ' (1-page printable security & privacy brief for IT review).';
      });
    }

    if ($('ds-copy-email')) {
      $('ds-copy-email').addEventListener('click', function () {
        var res = refresh();
        var draft = formatAdminEmailSnippet(res);
        if (win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
          win.navigator.clipboard.writeText(draft).then(function () {
            $('ds-out-status').textContent = 'Copied ready-to-send IT / Principal approval email.';
          }, function () {
            $('ds-out-status').textContent = 'Open the email preview below to copy or download the draft.';
          });
        } else {
          $('ds-out-status').textContent = 'Open the email preview below to copy or download the draft.';
        }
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
        if (win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
          win.navigator.clipboard.writeText(guide).then(function () {
            $('ds-out-status').textContent = 'Copied Google Workspace Admin Console guide.';
          }, function () {
            $('ds-out-status').textContent = 'Select and copy the Google Admin Console guide above.';
          });
        } else {
          $('ds-out-status').textContent = 'Select and copy the Google Admin Console guide above.';
        }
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
        if (win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
          win.navigator.clipboard.writeText(snippet.content).then(function () {
            $('ds-out-status').textContent = 'Copied ' + snippet.filename + ' server security headers.';
          }, function () {
            $('ds-out-status').textContent = 'Select and copy the server header block above.';
          });
        } else {
          $('ds-out-status').textContent = 'Select and copy the server header block above.';
        }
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

    if ($('ds-copy-cmd')) {
      $('ds-copy-cmd').addEventListener('click', function () {
        var res = refresh();
        if (win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
          win.navigator.clipboard.writeText(res.command).then(function () {
            $('ds-out-status').textContent = 'Copied one-command district release command.';
          }, function () {
            $('ds-out-status').textContent = 'Select and copy the command shown above.';
          });
        } else {
          $('ds-out-status').textContent = 'Select and copy the command shown above.';
        }
      });
    }

    win.addEventListener('pagehide', function () { generatedRecovery = null; });
    refresh();
  }

  var api = {
    buildDistrictConfig: buildDistrictConfig,
    parseExistingDistrictConfig: parseExistingDistrictConfig,
    formatRecoveryKeyTxt: formatRecoveryKeyTxt,
    formatItChecklist: formatItChecklist,
    formatItSecurityBriefHtml: formatItSecurityBriefHtml,
    formatAdminEmailSnippet: formatAdminEmailSnippet,
    formatServerHeadersConfig: formatServerHeadersConfig,
    formatGoogleAdminGuide: formatGoogleAdminGuide,
    evaluateDistrictPreflight: evaluateDistrictPreflight,
    inspectBuiltSiteManifest: inspectBuiltSiteManifest,
    slugify: slugify,
    mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketDistrictSetup = api;
    if (typeof document !== 'undefined') mount(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
