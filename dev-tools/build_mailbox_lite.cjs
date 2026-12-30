'use strict';
const fs = require('node:fs');
const path = require('node:path');
const babel = require('@babel/core');

// Share the production session protocol and its authorization checks. Build a
// separate Apps Script file so Google's scope scanner never sees full services.
function buildMailboxLite() {
  const source = fs.readFileSync(path.join(__dirname, '../apps_script/session_mailbox/Code.gs'), 'utf8').replace(/\r\n/g, '\n');
  function section(start, end) {
    const left = source.indexOf(start);
    const right = source.indexOf(end, left);
    if (left < 0 || right <= left) throw Error('Review Mailbox Lite boundary: ' + start);
    return source.slice(left, right);
  }
  const rawHeader = section('var VERSION =', 'var MAX_ACTIVITY_PARTICIPANTS');
  if (!rawHeader.includes('var MAX_POST_CHARS = 40 * 1024 * 1024;')) {
    throw Error('Review Mailbox Lite MAX_POST_CHARS boundary');
  }
  const liteHeader = rawHeader.replace('var MAX_POST_CHARS = 40 * 1024 * 1024;', 'var MAX_POST_CHARS = 12 * 1024 * 1024;');
  const script = [
    '// AlloFlow Mailbox Lite. Keep this project private. The admin key is a password.',
    liteHeader,
    section('function doGet()', 'function requireMailboxOwner_()')
      .replace("service: 'alloflow-class-mailbox',", "service: 'alloflow-class-mailbox', lite: true, liteCrypto: 1,")
      .replace("return Utilities.getUuid()", "return 'lite1_' + Utilities.getUuid()"),
    section('function participantToken(', "  if (a === 'checkdrive')")
      .replace(/activities: SUPPORTED_ACTIVITY_TYPES.slice\(\), delivery: mailboxDelivery_\(\), driveCheck: 1, submissionPages: 1/, "lite: true, liteCrypto: 1, packetWindow: 1, closeCursor: 1, activities: [], delivery: []")
      .replace('return Utilities.base64EncodeWebSafe(bytes)', "return 'lp1_' + Utilities.base64EncodeWebSafe(bytes)")
      .replace('!isToken(p.k)', "!/^lh1_[A-Za-z0-9_-]{43}$/.test(String(p.k || ''))")
      .replace('isToken(PRECONFIGURED_ADMIN_TOKEN, 24, 96)', "isToken(PRECONFIGURED_ADMIN_TOKEN, 24, 96) && PRECONFIGURED_ADMIN_TOKEN.indexOf('lite1_') === 0")
      .replace(/  if \(a === 'claim'\)[\s\S]*?  var cache =/, "  if (a === 'claim') return out({ ok: false, e: 'claimed' });\n  var cache =")
      .replace(/^ +props.setProperty\('mailbox_new_folder'.*$/gm, '')
      .replace(/^ +\/\/ Signing in must not create.*$/gm, '')
      .replace(/  \/\/ Server-side session recovery[\s\S]*?(?=  if \(a === 'mysessions'\))/, ''),
    "  return out({ ok: false, e: 'live-only' });\n}",
    // Keep actor, path, rate, projection, transaction and phase checks in
    // Apps Script. Only devices can inspect the contents of sealed values.
    "function liteBox(v, max) { return typeof v === 'string' && v.length <= max && /^E1\\.[A-Za-z0-9_-]{16}\\.[A-Za-z0-9_-]{23,}$/.test(v); }",
    section('function cleanBox(', '// Full mailbox storage.')
      .replace(/function normalizeParticipantMessage[\s\S]*?(?=function send\()/,
        'function normalizeParticipantMessage(v) { return liteBox(v, MAX_MSG_CHARS) ? v : null; }\n')
      .replace('if (!validateJsonValue(value, 0)) return out', 'if (!liteBox(value, MAX_MSG_CHARS)) return out')
      .replace("if (field === 'name') return typeof value === 'string' && value.length <= 40;",
        "if (field === 'name') return liteBox(value, 400);\n  if (/^(signal|viewingResourceId|readingTheme|readingThemeFavorites|wsProgress|wsProbeResult)$/.test(field)) return value === null || liteBox(value, 16000);\n  if (/^(xp|organizerProgress|activityProgress|imageDelivery)$/.test(field)) return liteBox(value, 16000);")
      .replace('vote.length > 500', '!liteBox(vote, 4096)')
      .replace(/function validBridgeReaction[\s\S]*?(?=function participantCanPatchSession)/,
        "function validBridgeReaction(value) { return !!value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === 2 && liteBox(value.emoji, 400) && liteBox(value.timestamp, 400); }\n\n")
      .replace(/return typeof value.answerIndex[\s\S]*?(?=&& typeof value.submittedAt)/, 'return liteBox(value.answerIndex, 100) ')
      .replace('!validQuizResponseReceipt(updates[key])', '!liteBox(updates[key], 16000)')
      .replace('/^[0-9,]{0,40}$/.test(value.value)', 'liteBox(value.value, 160)')
      .replace('/^[0-9,]{1,24}$/.test(value.value)', 'liteBox(value.value, 160)')
  ].join('\n');
  const allowed = new Set(('CacheService ContentService LockService PropertiesService Utilities ' +
    'Array Date Error JSON Math Number Object String RegExp Boolean isFinite parseInt undefined').split(' '));
  const ast = babel.parseSync(script, { configFile: false, babelrc: false });
  babel.traverse(ast, { Program(p) {
    for (const name of Object.keys(p.scope.globals)) {
      if (!allowed.has(name)) throw Error('Unexpected Mailbox Lite dependency: ' + name);
    }
  } });
  return script;
}

// Explicit zero-scope appsscript.json manifest for school IT audits.
// Because Mailbox Lite touches only CacheService, ContentService, LockService,
// PropertiesService and Utilities, Google requires zero OAuth scopes.
function buildMailboxLiteManifest(opts) {
  const access = opts && opts.access === 'DOMAIN' ? 'DOMAIN' : 'ANYONE_ANONYMOUS';
  const timeZone = (opts && typeof opts.timeZone === 'string' && /^[A-Za-z_/-]{3,64}$/.test(opts.timeZone))
    ? opts.timeZone
    : 'America/New_York';
  return JSON.stringify({
    timeZone,
    dependencies: {},
    exceptionLogging: 'STACKDRIVER',
    runtimeVersion: 'V8',
    webapp: {
      access,
      executeAs: 'USER_DEPLOYING',
    },
    oauthScopes: [],
  }, null, 2) + '\n';
}

buildMailboxLite.buildManifest = buildMailboxLiteManifest;
buildMailboxLite.LITE_MANIFEST = buildMailboxLiteManifest();

module.exports = buildMailboxLite;
