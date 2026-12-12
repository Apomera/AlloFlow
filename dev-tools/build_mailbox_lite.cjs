'use strict';
const fs = require('node:fs');
const path = require('node:path');
const babel = require('@babel/core');

// Share the production session protocol and its authorization checks. Build a
// separate Apps Script file so Google's scope scanner never sees full services.
module.exports = function buildMailboxLite() {
  const source = fs.readFileSync(path.join(__dirname, '../apps_script/session_mailbox/Code.gs'), 'utf8').replace(/\r\n/g, '\n');
  function section(start, end) {
    const left = source.indexOf(start);
    const right = source.indexOf(end, left);
    if (left < 0 || right <= left) throw Error('Review Mailbox Lite boundary: ' + start);
    return source.slice(left, right);
  }
  const script = [
    '// AlloFlow Mailbox Lite. Keep this project private. The admin key is a password.',
    section('var VERSION =', 'var MAX_ACTIVITY_PARTICIPANTS'),
    section('function doGet()', 'function requireMailboxOwner_()')
      .replace("return Utilities.getUuid()", "return 'lite1_' + Utilities.getUuid()"),
    section('function participantToken(', "  if (a === 'putpack')")
      .replace(/activities: SUPPORTED_ACTIVITY_TYPES.slice\(\), delivery: SUPPORTED_DELIVERY.slice\(\)/, "lite: true, liteCrypto: 1, activities: [], delivery: []")
      .replace('return Utilities.base64EncodeWebSafe(bytes)', "return 'lp1_' + Utilities.base64EncodeWebSafe(bytes)")
      .replace('!isToken(p.k)', "!/^lh1_[A-Za-z0-9_-]{43}$/.test(String(p.k || ''))")
      .replace(/  if \(a === 'claim'\)[\s\S]*?  var cache =/, "  if (a === 'claim') return out({ ok: false, e: 'claimed' });\n  var cache =")
      .replace(/^ +if .*saveTokenNote\(.*$/gm, '')
      .replace(/  \/\/ Cheap ownership check[\s\S]*?(?=  if \(a === 'auth'\))/, '')
      .replace(/  \/\/ Server-side session recovery[\s\S]*?(?=  if \(a === 'mysessions'\))/, ''),
    "  return out({ ok: false, e: 'live-only' });\n}",
    // Keep actor, path, rate, projection, transaction and phase checks in
    // Apps Script. Only devices can inspect the contents of sealed values.
    "function liteBox(v, max) { return typeof v === 'string' && v.length <= max && /^E1\\.[A-Za-z0-9_-]{16}\\.[A-Za-z0-9_-]{23,}$/.test(v); }",
    section('function cleanBox(', 'function mbMakeDriveItemPrivate_(')
      .replace(/function normalizeParticipantMessage[\s\S]*?(?=function send\()/,
        'function normalizeParticipantMessage(v) { return liteBox(v, MAX_MSG_CHARS) ? v : null; }\n')
      .replace('if (!validateJsonValue(value, 0)) return out', 'if (!liteBox(value, MAX_MSG_CHARS)) return out')
      .replace("if (field === 'name') return typeof value === 'string' && value.length <= 40;",
        "if (field === 'name') return liteBox(value, 400);\n  if (/^(xp|signal|viewingResourceId|readingTheme|readingThemeFavorites|wsProgress|wsProbeResult|organizerProgress|activityProgress|imageDelivery)$/.test(field)) return value === null || liteBox(value, 16000);")
      .replace('vote.length > 500', '!liteBox(vote, 4096)')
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
};
