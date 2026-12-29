// Optional class practice delivery over Full Class Mailbox (Drive, 1-14 days)
// and Mailbox Lite (CacheService, up to 6 hours, E2EE, zero Drive scopes).
// The owner token lives only in connect's closure. Student links are bearer links.
(function (root) {
  'use strict';

  var endpoint = /^https:\/\/script\.google\.com\/(?:a\/macros\/([A-Za-z0-9.-]+)\/|macros\/)s\/[A-Za-z0-9_-]+\/exec$/;
  var packKey = /^PK-[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
  var liteCodePattern = /^[A-Z0-9]{4,8}$/;
  var liteRoomKeyPattern = /^L1\.[0-9a-f]{64}$/;
  var fileName = /^submission-[A-Za-z0-9_-]{1,120}\.json$/;
  var MAX = 8 * 1024 * 1024, PART = 88 * 1024, READ = 150 * 1024;
  var LITE_MAX = 240 * 1024, LITE_DOC_MAX = 80 * 1024, LITE_PART = 56 * 1024, LITE_MAX_HOURS = 6;
  var SHARED_MEDIA_KEYS = ['audio', 'images', 'classReading'];
  var BAD_LINK = 'This practice link is incomplete. Ask your teacher for a new link.';
  var CLOSED = 'This link is closed. Ask your teacher for a new link.';
  var LOST_PART = 'Some parts of this temporary lesson are no longer available. Ask your teacher for a new link or an offline file.';
  var RETRY = 'Could not reach the Class Mailbox. Check your connection and try again.';
  var INVALID = 'The Class Mailbox returned incomplete data. Try again.';
  var AUTH = 'Check the mailbox address and your private teacher token.';
  var LITE_TOKEN = 'That token belongs to Mailbox Lite (encrypted same-day sessions, zero Google Drive access). Pair it with a Mailbox Lite address, or use a full Class Mailbox token for this full deployment.';
  var LITE_ENDPOINT = 'That address is a Mailbox Lite deployment (encrypted same-day sessions, zero Google Drive access). Pair it with your lite1_ Mailbox Lite token, or use a full Class Mailbox address.';

  function check(ok, message) {
    if (!ok) throw new Error(message || INVALID);
  }
  function allowedDomain() {
    var doc = root.document;
    if (!doc || typeof doc.querySelector !== 'function') return '';
    var meta = doc.querySelector('meta[name="alloflow-mailbox-domain"]');
    var val = meta ? String(meta.getAttribute('content') || '').trim().toLowerCase() : '';
    return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(val) ? val : '';
  }
  function checkDomainLock(url, verb) {
    var lock = allowedDomain();
    if (!lock || typeof url !== 'string') return;
    var m = endpoint.exec(url);
    if (m && String(m[1] || '').toLowerCase() !== lock) {
      throw new Error('This deployment only ' + verb + ' Class Mailboxes under the school domain ' + lock + '.');
    }
  }
  function validUrl(url) {
    if (typeof url !== 'string' || url.length > 1024) return false;
    var m = endpoint.exec(url);
    if (!m) return false;
    try { if (new URL(url).href !== url) return false; } catch (_) { return false; }
    var lock = allowedDomain();
    if (lock && String(m[1] || '').toLowerCase() !== lock) return false;
    return true;
  }
  function validId(id) {
    return typeof id === 'string' && packKey.test(id);
  }
  function parse(text) {
    try {
      return JSON.parse(text, function (k, v) {
        return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v;
      });
    } catch (_) { return null; }
  }
  function checkLesson(lesson) {
    check(lesson && lesson.schema === 'alloflow-take-home-lesson/v2' && (lesson.mode == null || lesson.mode === 'practice')
      && !(lesson.helpPlan && lesson.helpPlan.mode === 'check') && !lesson.stationMode && !lesson.submit && !lesson.qr
      && !lesson.students && !lesson.roster && !lesson.profile && !lesson.admin && !lesson.html
      && typeof lesson.classCode === 'string' && lesson.classCode.length <= 40
      && /^[\p{L}\p{N}\p{M} ._-]+$/u.test(lesson.classCode) && /[\p{L}\p{N}]/u.test(lesson.classCode)
      && lesson.classCode === lesson.classCode.trim().replace(/\s+/g, ' ').normalize('NFC')
      && Array.isArray(lesson.blocks) && lesson.blocks.length && lesson.blocks.every(function (b) {
        return b && typeof b.activity === 'string' && Array.isArray(b.items) && b.items.length;
      }), 'Use one student’s practice lesson for each link.');
  }
  function cryptoApi() {
    check(root.crypto && root.crypto.subtle && root.crypto.getRandomValues && root.crypto.randomUUID,
      'Open Packets over HTTPS in a current browser to use class links.');
    return root.crypto;
  }
  function hex(bytes) {
    return Array.from(bytes, function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }
  function fromHex(text) {
    var out = new Uint8Array(text.length / 2);
    for (var i = 0; i < out.length; i++) out[i] = parseInt(text.slice(i * 2, i * 2 + 2), 16);
    return out;
  }
  function b64uEncode(bytes) {
    var s = '';
    for (var i = 0; i < bytes.length; i += 0x8000) {
      s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    }
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64uDecode(text) {
    var norm = String(text || '').replace(/-/g, '+').replace(/_/g, '/');
    while (norm.length % 4) norm += '=';
    var bin = atob(norm);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  async function digest(text) {
    return hex(new Uint8Array(await cryptoApi().subtle.digest('SHA-256', new TextEncoder().encode(text))));
  }
  async function liteJoinHash(code, roomKey) {
    var buf = await cryptoApi().subtle.digest('SHA-256', new TextEncoder().encode('join:' + code + ':' + roomKey));
    return 'lh1_' + b64uEncode(new Uint8Array(buf));
  }
  async function liteImportKey(roomKey) {
    check(liteRoomKeyPattern.test(roomKey), BAD_LINK);
    return cryptoApi().subtle.importKey('raw', fromHex(roomKey.slice(3)), { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
  }
  async function liteSeal(key, plaintext, aadText) {
    var iv = cryptoApi().getRandomValues(new Uint8Array(12));
    var enc = new TextEncoder();
    var ct = await cryptoApi().subtle.encrypt({ name: 'AES-GCM', iv: iv, additionalData: enc.encode(aadText) }, key, enc.encode(plaintext));
    return 'E1.' + b64uEncode(iv) + '.' + b64uEncode(new Uint8Array(ct));
  }
  async function liteUnseal(key, sealed, aadText) {
    check(typeof sealed === 'string' && /^E1\.[A-Za-z0-9_-]{16}\.[A-Za-z0-9_-]{23,}$/.test(sealed), INVALID);
    var parts = sealed.split('.');
    var iv = b64uDecode(parts[1]);
    var ct = b64uDecode(parts[2]);
    var pt = await cryptoApi().subtle.decrypt({ name: 'AES-GCM', iv: iv, additionalData: new TextEncoder().encode(aadText) }, key, ct);
    return new TextDecoder().decode(pt);
  }
  function makeLiteSessionCode() {
    var alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var bytes = cryptoApi().getRandomValues(new Uint8Array(7));
    var code = 'P';
    for (var i = 0; i < bytes.length; i++) code += alphabet[bytes[i] % alphabet.length];
    return code;
  }

  // Size the JSON string on the wire. Escaping, UTF-8 and encryption all add
  // bytes. Leave space for the envelope and base64 in the 90 KiB message.
  function liteChunks(text) {
    var parts = [], encoder = new TextEncoder();
    for (var at = 0; at < text.length;) {
      var end = Math.min(at + LITE_PART, text.length);
      while (encoder.encode(JSON.stringify(text.slice(at, end))).length > 64 * 1024) {
        end = at + Math.floor((end - at) * 0.75);
      }
      parts.push(text.slice(at, end));
      at = end;
    }
    check(parts.length <= 16, 'This file is too large for temporary turn-in. Save a copy and give it to your teacher.');
    return parts;
  }

  async function post(url, body) {
    for (var attempt = 0; attempt < 2; attempt++) {
      var controller = new AbortController();
      var timer = setTimeout(function () { controller.abort(); }, 30000);
      var reply;
      try {
        var response = await root.fetch(url, {
          method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          redirect: 'follow', credentials: 'omit', referrerPolicy: 'no-referrer',
          body: JSON.stringify(body), signal: controller.signal
        });
        reply = response.ok ? await response.json() : null;
      } catch (_) { reply = null; }
      finally { clearTimeout(timer); }
      if (reply && reply.ok === true) return reply;
      var reason = reply && reply.e;
      if (reason === 'no-pack' || reason === 'no-session' || reason === 'expired' || reason === 'denied') throw new Error(CLOSED);
      if (reason === 'not-admin') throw new Error(AUTH);
      if (reason === 'live-only') throw new Error(LITE_ENDPOINT);
      if (reason === 'pending-returns') throw new Error('New work arrived. The link is still open. Check returns, save the results and try closing again.');
      if (reason === 'drive-migration') throw new Error('Teacher token accepted. Set mailbox_folder_id to your existing private folder ID in Apps Script. For an empty mailbox, run startNewMailboxFolder.');
      if (reason === 'drive-folder') throw new Error('Check that the mailbox folder is private, owned by the deploying teacher and accessible to this script.');
      if (reason === 'drive-index') throw new Error('The submission index could not be read. Keep it and review the original submission files in your private Drive folder.');
      if (reason === 'drive-disabled') throw new Error('The Drive API is disabled for this project. Ask school IT to check access.');
      if (reason === 'drive-cleanup') throw new Error('The Drive test left a temporary alloflow-check file. Check the folder and permissions before trying again.');
      if (reason === 'drive-full') throw new Error('This Google Drive has no space left. Free space before collecting work.');
      if (/^drive-/.test(reason || '')) throw new Error('Drive access failed. Check the Full manifest and permissions, then run testMailboxDrive in Apps Script.');
      if (reason === 'stale-cursor') throw new Error('The submission list changed. Check again to refresh it.');
      if (reason === 'rate-limited') throw new Error('The Class Mailbox is busy. Try again in a minute.');
      if (reason === 'no-file' && body.a === 'getsubmission') return null;
      if (reason && reason !== 'busy') throw new Error(INVALID);
      // The last put consumes the cached parts. Check for a lost receipt instead of replaying it.
      if (attempt || (body.a === 'putpack' && body.part === body.of && !reply)) throw new Error(RETRY);
      await new Promise(function (resolve) { setTimeout(resolve, 600); });
    }
  }

  async function read(url, request) {
    var data = '', chars, of;
    for (var part = 1; part === 1 || part <= of; part++) {
      var reply = await post(url, Object.assign({}, request, { part: part }));
      if (reply === null) return null;
      if (part === 1) {
        chars = reply.chars;
        of = reply.of;
        check(Number.isInteger(chars) && chars > 0 && chars <= MAX && of === Math.ceil(chars / READ));
      }
      check((request.a === 'getpack' ? reply.id === request.id : reply.n === request.n)
        && reply.part === part && reply.of === of && reply.chars === chars
        && typeof reply.data === 'string' && reply.data.length === Math.min(READ, chars - data.length));
      data += reply.data;
    }
    return data;
  }

  async function openLite(fragment) {
    check(typeof fragment === 'string' && /^#practice_lite=[A-Za-z0-9_-]{1,2048}$/.test(fragment), BAD_LINK);
    var link;
    try { link = parse(atob(fragment.slice(15).replace(/-/g, '+').replace(/_/g, '/'))); } catch (_) {}
    check(Array.isArray(link) && link.length === 6, BAD_LINK);
    var url = link[0], code = link[1], id = link[2], roomKey = link[3], expiresAt = link[4], hash = link[5];
    check(validUrl(url) && typeof code === 'string' && liteCodePattern.test(code)
      && validId(id) && typeof roomKey === 'string' && liteRoomKeyPattern.test(roomKey)
      && typeof hash === 'string' && /^[0-9a-f]{64}$/.test(hash)
      && typeof expiresAt === 'string' && isFinite(Date.parse(expiresAt)) && new Date(expiresAt).toISOString() === expiresAt, BAD_LINK);
    check(Date.parse(expiresAt) > Date.now(), CLOSED);
    cryptoApi();
    var joinHash = await liteJoinHash(code, roomKey);
    var joined = await post(url, { a: 'join', c: code, k: joinHash });
    check(joined && typeof joined.uid === 'string' && String(joined.pt || '').startsWith('lp1_'), BAD_LINK);
    var uid = joined.uid, pt = joined.pt;
    var key = await liteImportKey(roomKey);
    var docReply = await post(url, { a: 'dget', c: code, uid: uid, pt: pt, ps: [{ p: 's' }] });
    var manifest = docReply && Array.isArray(docReply.docs) && docReply.docs[0] && docReply.docs[0].d;
    check(manifest && manifest.kind === 'packets-lite/1' && manifest.packId === id && manifest.expiresAt === expiresAt, LOST_PART);
    var text = '';
    if (typeof manifest.blob === 'string') {
      text = await liteUnseal(key, manifest.blob, 'packets-lite:lesson:' + code + ':' + id);
    } else if (Number.isInteger(manifest.parts) && manifest.parts >= 1 && manifest.parts <= 16) {
      var recv = await post(url, { a: 'recv', c: code, uid: uid, pt: pt, box: 'down', since: '0' });
      var msgs = recv && recv.b && recv.b.down && Array.isArray(recv.b.down.m) ? recv.b.down.m : [];
      var byPart = new Map();
      for (var i = 0; i < msgs.length; i++) {
        var env = msgs[i] && msgs[i][1];
        if (!env || typeof env.v !== 'string') continue;
        try {
          var plain = await liteUnseal(key, env.v, 'packets-lite:lesson-part:' + code + ':' + id);
          var chunk = parse(plain);
          if (chunk && chunk.packId === id && Number.isInteger(chunk.part) && chunk.part >= 1 && chunk.part <= manifest.parts && chunk.of === manifest.parts && typeof chunk.data === 'string') {
            byPart.set(chunk.part, chunk.data);
          }
        } catch (_) {}
      }
      check(byPart.size === manifest.parts, LOST_PART);
      for (var p = 1; p <= manifest.parts; p++) text += byPart.get(p);
    } else {
      throw new Error(CLOSED);
    }
    check(await digest(text) === hash, BAD_LINK);
    var payload = parse(text);
    check(payload && payload.kind === 'alloflow-class-practice/1' && payload.packId === id && payload.expiresAt === expiresAt, BAD_LINK);
    checkLesson(payload.lesson);
    check(Date.parse(expiresAt) > Date.now(), CLOSED);
    payload.lesson.lessonId = id;

    // A mailbox receipt only confirms temporary storage. Wait separately for
    // the teacher tab to decrypt, validate and accept this exact submission.
    async function watchCollection(sid, onCollected) {
      var cursor = Number(manifest.parts) || 0;
      for (var delay of [5000, 10000, 15000, 20000, 25000, 30000]) {
        await new Promise(function (resolve) { setTimeout(resolve, delay); });
        if (Date.parse(expiresAt) <= Date.now()) return;
        var reply;
        try {
          reply = await post(url, { a: 'recv', c: code, uid: uid, pt: pt, box: 'down', since: String(cursor) });
        } catch (_) {
          continue;
        }
        var down = reply && reply.b && reply.b.down;
        if (!down || !Array.isArray(down.m)) continue;
        for (var pair of down.m) {
          if (!pair || !pair[1] || typeof pair[1].v !== 'string') continue;
          try {
            var ack = parse(await liteUnseal(key, pair[1].v, 'packets-lite:received:' + code + ':' + id));
            if (ack && ack.sid === sid && ack.packId === id) { onCollected(); return; }
          } catch (_) { /* skip unrelated or malformed down-channel frames */ }
        }
        if (Number.isSafeInteger(down.n) && down.n > cursor) cursor = down.n;
      }
    }

    async function submitLite(sid, submissionText, onCollected) {
      check(typeof sid === 'string' && /^[A-Za-z0-9_-]{4,80}$/.test(sid), INVALID);
      check(typeof submissionText === 'string' && submissionText.length > 0 && submissionText.length <= LITE_MAX, INVALID);
      check(Date.parse(expiresAt) > Date.now(), CLOSED);
      var parts = liteChunks(submissionText), total = parts.length;
      for (var part = 1; part <= total; part++) {
        check(Date.parse(expiresAt) > Date.now(), CLOSED);
        var chunk = JSON.stringify({
          kind: 'packets-lite-submit/1', packId: id, sid: sid, part: part, of: total,
          data: parts[part - 1]
        });
        var sealed = await liteSeal(key, chunk, 'packets-lite:submit:' + code + ':' + id);
        var sent = await post(url, { a: 'send', c: code, uid: uid, pt: pt, box: 'up', v: sealed });
        check(Number.isSafeInteger(sent.i) && sent.i > 0, 'Turn-in was not confirmed. Save your work and try again.');
      }
      if (typeof onCollected === 'function') watchCollection(sid, onCollected).catch(function () { /* Keep the save-copy prompt. */ });
      return { ok: true, filename: 'lite-' + sid + '.json' };
    }

    return {
      lesson: payload.lesson,
      submit: { url: url, packId: id, secret: 'lite', expiresAt: expiresAt, auto: true, lite: true },
      submitLite: submitLite
    };
  }

  async function openClassRoster(fragment) {
    check(typeof fragment === 'string' && /^#practice_class=[A-Za-z0-9_-]{1,2048}$/.test(fragment), BAD_LINK);
    var link;
    try { link = parse(atob(fragment.slice(16).replace(/-/g, '+').replace(/_/g, '/'))); } catch (_) {}
    check(Array.isArray(link) && link.length === 5, BAD_LINK);
    var url = link[0], code = link[1], roomKey = link[2], expiresAt = link[3], hash = link[4];
    check(validUrl(url) && typeof code === 'string' && liteCodePattern.test(code)
      && typeof roomKey === 'string' && liteRoomKeyPattern.test(roomKey)
      && typeof hash === 'string' && /^[0-9a-f]{64}$/.test(hash)
      && typeof expiresAt === 'string' && isFinite(Date.parse(expiresAt)) && new Date(expiresAt).toISOString() === expiresAt, BAD_LINK);
    check(Date.parse(expiresAt) > Date.now(), CLOSED);
    cryptoApi();
    var joinHash = await liteJoinHash(code, roomKey);
    var joined = await post(url, { a: 'join', c: code, k: joinHash });
    check(joined && typeof joined.uid === 'string' && String(joined.pt || '').startsWith('lp1_'), BAD_LINK);
    var key = await liteImportKey(roomKey);
    var docReply = await post(url, { a: 'dget', c: code, uid: joined.uid, pt: joined.pt, ps: [{ p: 's' }] });
    var manifest = docReply && Array.isArray(docReply.docs) && docReply.docs[0] && docReply.docs[0].d;
    check(manifest && manifest.kind === 'packets-lite-class/1' && manifest.expiresAt === expiresAt && typeof manifest.blob === 'string', CLOSED);
    var text = await liteUnseal(key, manifest.blob, 'packets-lite:class:' + code);
    check(await digest(text) === hash, BAD_LINK);
    var payload = parse(text);
    check(payload && payload.kind === 'packets-lite-class/1' && payload.expiresAt === expiresAt
      && Array.isArray(payload.entries) && payload.entries.length > 0 && payload.entries.every(function (e) {
        return e && typeof e.code === 'string' && e.code.length > 0 && e.code.length <= 40
          && typeof e.fragment === 'string' && /^#practice_lite=[A-Za-z0-9_-]{1,2048}$/.test(e.fragment);
      }), BAD_LINK);
    check(Date.parse(expiresAt) > Date.now(), CLOSED);
    return {
      kind: 'class-roster',
      expiresAt: expiresAt,
      pin: typeof payload.pin === 'string' ? payload.pin : '',
      entries: payload.entries
    };
  }

  async function open(fragment) {
    if (typeof fragment === 'string' && fragment.startsWith('#practice_class=')) return openClassRoster(fragment);
    if (typeof fragment === 'string' && fragment.startsWith('#practice_lite=')) return openLite(fragment);
    check(typeof fragment === 'string' && /^#practice=[A-Za-z0-9_-]{1,2048}$/.test(fragment), BAD_LINK);
    var link;
    try { link = parse(atob(fragment.slice(10).replace(/-/g, '+').replace(/_/g, '/'))); } catch (_) {}
    check(Array.isArray(link) && link.length === 5, BAD_LINK);
    var url = link[0], id = link[1], secret = link[2], expiresAt = link[3], hash = link[4];
    checkDomainLock(url, 'opens links from');
    check(validUrl(url) && validId(id) && typeof secret === 'string' && /^[0-9a-f]{48}$/.test(secret)
      && typeof hash === 'string' && /^[0-9a-f]{64}$/.test(hash)
      && typeof expiresAt === 'string' && isFinite(Date.parse(expiresAt)) && new Date(expiresAt).toISOString() === expiresAt, BAD_LINK);
    check(Date.parse(expiresAt) > Date.now(), CLOSED);
    cryptoApi();
    var text = await read(url, { a: 'getpack', id: id, k: secret });
    check(await digest(text) === hash, BAD_LINK);
    var payload = parse(text);
    check(payload && payload.kind === 'alloflow-class-practice/1' && payload.packId === id && payload.expiresAt === expiresAt, BAD_LINK);
    if (payload.sharedAsset != null) {
      var sa = payload.sharedAsset;
      check(sa && typeof sa === 'object' && validId(sa.id)
        && typeof sa.k === 'string' && /^[0-9a-f]{48}$/.test(sa.k)
        && typeof sa.hash === 'string' && /^[0-9a-f]{64}$/.test(sa.hash), BAD_LINK);
      var assetText = await read(url, { a: 'getpack', id: sa.id, k: sa.k });
      check(await digest(assetText) === sa.hash, BAD_LINK);
      var assetPayload = parse(assetText);
      check(assetPayload && assetPayload.kind === 'alloflow-class-media/1'
        && assetPayload.packId === sa.id && assetPayload.expiresAt === expiresAt
        && assetPayload.media && typeof assetPayload.media === 'object' && !Array.isArray(assetPayload.media), BAD_LINK);
      if (payload.lesson && typeof payload.lesson === 'object') {
        SHARED_MEDIA_KEYS.forEach(function (key) {
          if (Object.prototype.hasOwnProperty.call(assetPayload.media, key)) {
            payload.lesson[key] = assetPayload.media[key];
          }
        });
      }
    }
    checkLesson(payload.lesson);
    check(Date.parse(expiresAt) > Date.now(), CLOSED);
    payload.lesson.lessonId = id;
    return { lesson: payload.lesson, submit: { url: url, packId: id, secret: secret, expiresAt: expiresAt, auto: true } };
  }

  async function connect(url, admin) {
    checkDomainLock(url, 'connects to');
    check(validUrl(url) && typeof admin === 'string' && /^[A-Za-z0-9_-]{24,96}$/.test(admin), AUTH);
    cryptoApi();
    var hello = await post(url, { a: 'hello' });
    if (hello.lite === true) {
      check(admin.startsWith('lite1_'), LITE_ENDPOINT);
      check(hello.liteCrypto === 1 && Number.isSafeInteger(Number(hello.v)) && Number(hello.v) >= 8, 'Update your Mailbox Lite deployment before creating links.');
      check((await post(url, { a: 'auth', admin: admin })).admin === true, AUTH);

      var liteSessions = new Map();
      var liteLobby = null;
      var maxHours = hello.packetWindow === 1 ? LITE_MAX_HOURS : 0.5;

      function windowSeconds(date) {
        var seconds = Math.ceil((date.getTime() - Date.now()) / 1000);
        check(seconds > 0, 'Choose a closing time in the future.');
        check(seconds <= maxHours * 3600, maxHours === 0.5
          ? 'This older Mailbox Lite script supports 30-minute links here. Update the script for up to 6 hours.'
          : 'Mailbox Lite links stay open for up to 6 hours. Choose a shorter window or connect a Full Class Mailbox.');
        return seconds;
      }

      async function publishClassRoster(entries, expiresAt, options) {
        check(Array.isArray(entries) && entries.length > 0 && entries.length <= 60, 'Create student links first.');
        var cleaned = entries.map(function (e) {
          check(e && typeof e.code === 'string' && e.code.trim().length > 0 && e.code.length <= 40
            && typeof e.fragment === 'string' && /^#practice_lite=[A-Za-z0-9_-]{1,2048}$/.test(e.fragment), BAD_LINK);
          return { code: e.code, fragment: e.fragment };
        });
        var date = new Date(expiresAt);
        windowSeconds(date);
        expiresAt = date.toISOString();
        var pin = options && options.pin ? String(options.pin).trim() : '';
        if (pin) check(/^[0-9]{4,8}$/.test(pin), 'Use a 4 to 8 digit class PIN.');
        var code = makeLiteSessionCode();
        var roomKey = 'L1.' + hex(cryptoApi().getRandomValues(new Uint8Array(32)));
        var text = JSON.stringify({ kind: 'packets-lite-class/1', expiresAt: expiresAt, pin: pin, entries: cleaned })
          .replace(/[^\x20-\x7e]/g, function (c) { return '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'); });
        check(text.length <= LITE_DOC_MAX, 'This class roster is too large for a single class QR. Share individual student links instead.');
        var hash = await digest(text);
        var joinHash = await liteJoinHash(code, roomKey);
        var key = await liteImportKey(roomKey);
        var blob = await liteSeal(key, text, 'packets-lite:class:' + code);
        check(blob.length <= LITE_DOC_MAX, 'This class roster is too large for a single class QR. Share individual student links instead.');
        await post(url, { a: 'open', c: code, admin: admin, k: joinHash, packetSeconds: windowSeconds(date) });
        await post(url, { a: 'dset', c: code, admin: admin, p: 's', d: { kind: 'packets-lite-class/1', expiresAt: expiresAt, blob: blob } });
        liteLobby = { code: code, k: joinHash };
        var token = btoa(JSON.stringify([url, code, roomKey, expiresAt, hash])).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        return { lobbyCode: code, fragment: '#practice_class=' + token, expiresAt: expiresAt, count: cleaned.length, pin: pin };
      }

      async function revokeClassRoster() {
        if (!liteLobby) return;
        await post(url, { a: 'end', c: liteLobby.code, admin: admin, k: liteLobby.k });
        liteLobby = null;
      }

      async function publishLite(lesson, expiresAt) {
        checkLesson(lesson);
        var date = new Date(expiresAt);
        windowSeconds(date);
        expiresAt = date.toISOString();
        var id = 'PK-' + cryptoApi().randomUUID();
        var code = makeLiteSessionCode();
        var roomKey = 'L1.' + hex(cryptoApi().getRandomValues(new Uint8Array(32)));
        var text = JSON.stringify({ kind: 'alloflow-class-practice/1', packId: id, expiresAt: expiresAt, lesson: lesson })
          .replace(/[^\x20-\x7e]/g, function (c) { return '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'); });
        check(text.length <= LITE_MAX, 'This lesson is too large for Mailbox Lite. Use a Full Class Mailbox or an offline file.');
        var hash = await digest(text);
        var joinHash = await liteJoinHash(code, roomKey);
        var key = await liteImportKey(roomKey);
        await post(url, { a: 'open', c: code, admin: admin, k: joinHash, packetSeconds: windowSeconds(date) });
        var singleBlob = await liteSeal(key, text, 'packets-lite:lesson:' + code + ':' + id);
        if (singleBlob.length <= LITE_DOC_MAX) {
          await post(url, { a: 'dset', c: code, admin: admin, p: 's', d: { kind: 'packets-lite/1', packId: id, expiresAt: expiresAt, blob: singleBlob } });
        } else {
          var parts = liteChunks(text), total = parts.length;
          for (var part = 1; part <= total; part++) {
            var chunk = JSON.stringify({ packId: id, part: part, of: total, data: parts[part - 1] });
            var sealed = await liteSeal(key, chunk, 'packets-lite:lesson-part:' + code + ':' + id);
            var sent = await post(url, { a: 'send', c: code, admin: admin, box: 'down', v: sealed });
            check(sent.i === part);
          }
          await post(url, { a: 'dset', c: code, admin: admin, p: 's', d: { kind: 'packets-lite/1', packId: id, expiresAt: expiresAt, parts: total } });
        }
        liteSessions.set(id, { code: code, key: key, joinHash: joinHash, receivedThrough: 0, expiresAt: expiresAt });
        var token = btoa(JSON.stringify([url, code, id, roomKey, expiresAt, hash])).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        return { packId: id, fragment: '#practice_lite=' + token, expiresAt: expiresAt, mode: 'lite' };
      }

      async function revokeLite(id) {
        check(validId(id), BAD_LINK);
        var entry = liteSessions.get(id);
        if (!entry) return;
        await post(url, { a: 'end', c: entry.code, admin: admin, k: entry.joinHash, receivedThrough: entry.receivedThrough });
        liteSessions.delete(id);
      }

      async function acknowledge(id, name) {
        var entry = liteSessions.get(id);
        var match = /^lite-([A-Za-z0-9_-]{4,80})\.json$/.exec(name);
        if (!entry || !match) return;
        var sealed = await liteSeal(entry.key, JSON.stringify({ packId: id, sid: match[1] }), 'packets-lite:received:' + entry.code + ':' + id);
        await post(url, { a: 'send', admin: admin, c: entry.code, box: 'down', v: sealed });
      }

      async function collectLite(packIds, skip) {
        check(Array.isArray(packIds) && packIds.every(validId), BAD_LINK);
        var seen = new Set(skip || []), rows = [];
        rows.more = 0;
        rows.incomplete = false;
        for (var i = 0; i < packIds.length; i++) {
          var id = packIds[i];
          var entry = liteSessions.get(id);
          if (!entry) continue;
          var msgs = [], cursor = 0, latest = 0, pages = 0;
          try {
            do {
              var recv = await post(url, { a: 'recv', c: entry.code, admin: admin, box: 'up', since: String(cursor) });
              var up = recv.b && recv.b.up;
              check(up && Array.isArray(up.m) && Number.isSafeInteger(up.n) && up.n >= cursor
                && Number.isSafeInteger(up.latest) && up.latest >= up.n && (up.n > cursor || up.n === up.latest));
              if (up.n - cursor !== up.m.length || up.latest < entry.receivedThrough) rows.incomplete = true;
              msgs = msgs.concat(up.m);
              cursor = up.n;
              latest = up.latest;
            } while (cursor < latest && ++pages < 8);
            if (cursor < latest) rows.incomplete = true;
            entry.receivedThrough = Math.max(entry.receivedThrough, cursor);
          } catch (err) {
            rows.incomplete = true;
          }
          var bySid = new Map();
          for (var m = 0; m < msgs.length; m++) {
            var env = msgs[m] && msgs[m][1];
            if (!env || typeof env.v !== 'string') { rows.incomplete = true; continue; }
            try {
              var plain = await liteUnseal(entry.key, env.v, 'packets-lite:submit:' + entry.code + ':' + id);
              var chunk = parse(plain);
              if (!chunk || chunk.kind !== 'packets-lite-submit/1' || chunk.packId !== id
                || typeof chunk.sid !== 'string' || !Number.isInteger(chunk.part) || !Number.isInteger(chunk.of)
                || !/^[A-Za-z0-9_-]{4,80}$/.test(chunk.sid) || chunk.part < 1 || chunk.part > chunk.of
                || chunk.of < 1 || chunk.of > 16 || typeof chunk.data !== 'string') { rows.incomplete = true; continue; }
              var rec = bySid.get(chunk.sid) || { of: chunk.of, parts: new Map(), at: 0 };
              if (rec.of !== chunk.of || (rec.parts.has(chunk.part) && rec.parts.get(chunk.part) !== chunk.data)) {
                rows.incomplete = true;
                rec.conflict = true;
                continue;
              }
              rec.parts.set(chunk.part, chunk.data);
              if (Number(env.t) > rec.at) rec.at = Number(env.t);
              bySid.set(chunk.sid, rec);
            } catch (_) {
              rows.incomplete = true;
            }
          }
          for (var pair of bySid.entries()) {
            var sid = pair[0], rec = pair[1];
            var name = 'lite-' + sid + '.json';
            if (seen.has(name)) continue;
            if (rec.conflict || rec.parts.size !== rec.of) { rows.incomplete = true; continue; }
            var assembled = '';
            for (var p = 1; p <= rec.of; p++) assembled += rec.parts.get(p) || '';
            var submission = parse(assembled);
            var result = submission && submission.takeHomeResult;
            if (!submission || submission.kind !== 'alloflow-take-home-submission' || submission.assignmentId !== id
              || !result || result.kind !== 'alloflow-take-home-result' || result.lessonId !== id
              || !result.packet || result.packet.id !== id || !result.finishedAt) {
              rows.incomplete = true;
              continue;
            }
            submission.mailboxReceipt = {
              sourceKind: 'homework',
              sourceId: id,
              receivedAt: new Date(rec.at || Date.now()).toISOString()
            };
            seen.add(name);
            rows.push({ name: name, packId: id, submission: submission });
          }
        }
        return rows;
      }

      return {
        mode: 'lite',
        maxHours: maxHours,
        guarded: hello.closeCursor === 1,
        publish: publishLite,
        publishClassRoster: publishClassRoster,
        revokeClassRoster: revokeClassRoster,
        revoke: revokeLite,
        acknowledge: acknowledge,
        collect: collectLite
      };
    }

    check(!admin.startsWith('lite1_'), LITE_TOKEN);
    check(Number(hello.v) >= 29, 'This needs a full Class Mailbox, version 29 or newer.');
    check((await post(url, { a: 'auth', admin: admin })).admin === true, AUTH);
    var verified = hello.driveCheck === 1;
    if (verified) check((await post(url, { a: 'checkdrive', admin: admin })).drive === true, 'Drive storage could not be verified.');
    else check(Number(hello.v) < 36, 'Update your Full mailbox script to verify Drive access.');

    async function uploadPackText(id, secret, text, expiresAt, date) {
      check(text.length <= MAX, 'This lesson is too large for a link. Shorten it or use an offline file.');
      var hash = await digest(text);
      var of = Math.ceil(text.length / PART);
      for (var i = 1; i <= of; i++) {
        check(date.getTime() > Date.now(), CLOSED);
        var reply;
        try {
          reply = await post(url, {
            a: 'putpack', admin: admin, id: id, k: secret, title: 'Packets practice', activities: [], expiresAt: expiresAt,
            part: i, of: of, data: text.slice((i - 1) * PART, i * PART)
          });
        } catch (error) {
          if (i !== of || error.message !== RETRY) throw error;
          var saved;
          try { saved = await read(url, { a: 'getpack', id: id, k: secret }); } catch (_) { throw error; }
          check(saved === text);
          break;
        }
        if (i < of) check(reply.part === i);
        else check(reply.id === id && reply.chars === text.length && reply.of === Math.ceil(text.length / READ));
      }
      return hash;
    }

    async function publishSharedAsset(media, expiresAt) {
      check(media && typeof media === 'object' && !Array.isArray(media), INVALID);
      var clean = {};
      var keys = [];
      SHARED_MEDIA_KEYS.forEach(function (key) {
        if (Object.prototype.hasOwnProperty.call(media, key) && media[key] != null) {
          clean[key] = media[key];
          keys.push(key);
        }
      });
      check(keys.length > 0, INVALID);
      var date = new Date(expiresAt);
      check(date.getTime() > Date.now(), 'Choose a closing date in the future.');
      expiresAt = date.toISOString();
      var id = 'PK-' + cryptoApi().randomUUID();
      var secret = hex(cryptoApi().getRandomValues(new Uint8Array(24)));
      var text = JSON.stringify({ kind: 'alloflow-class-media/1', packId: id, expiresAt: expiresAt, media: clean })
        .replace(/[^\x20-\x7e]/g, function (c) { return '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'); });
      var hash = await uploadPackText(id, secret, text, expiresAt, date);
      return { id: id, k: secret, hash: hash, keys: keys, expiresAt: expiresAt };
    }

    async function publish(lesson, expiresAt, opts) {
      checkLesson(lesson);
      var date = new Date(expiresAt);
      check(date.getTime() > Date.now(), 'Choose a closing date in the future.');
      expiresAt = date.toISOString();
      var id = 'PK-' + cryptoApi().randomUUID();
      var secret = hex(cryptoApi().getRandomValues(new Uint8Array(24)));
      var payloadObj = { kind: 'alloflow-class-practice/1', packId: id, expiresAt: expiresAt, lesson: lesson };
      var sa = opts && opts.sharedAsset;
      if (sa && typeof sa === 'object' && validId(sa.id) && typeof sa.k === 'string' && /^[0-9a-f]{48}$/.test(sa.k)
        && typeof sa.hash === 'string' && /^[0-9a-f]{64}$/.test(sa.hash) && Array.isArray(sa.keys) && sa.keys.length) {
        var thin = Object.assign({}, lesson);
        sa.keys.forEach(function (key) {
          if (SHARED_MEDIA_KEYS.indexOf(key) >= 0) delete thin[key];
        });
        payloadObj.lesson = thin;
        payloadObj.sharedAsset = { id: sa.id, k: sa.k, hash: sa.hash };
      }
      // CacheService counts bytes. ASCII JSON also keeps split surrogate pairs out of Drive files.
      var text = JSON.stringify(payloadObj)
        .replace(/[^\x20-\x7e]/g, function (c) { return '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'); });
      var hash = await uploadPackText(id, secret, text, expiresAt, date);
      var token = btoa(JSON.stringify([url, id, secret, expiresAt, hash])).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      return { packId: id, fragment: '#practice=' + token, expiresAt: expiresAt, mode: 'full' };
    }

    async function revoke(id) {
      check(validId(id), BAD_LINK);
      await post(url, { a: 'delpack', id: id, admin: admin });
    }

    async function collect(packIds, skip) {
      check(Array.isArray(packIds) && packIds.every(validId), BAD_LINK);
      var wanted = new Set(packIds), seen = new Set(skip || []), rows = [];
      if (!wanted.size) return rows;
      var items = [], ids = Array.from(wanted);
      rows.more = 0;
      rows.incomplete = false;
      for (var start = 0; start < ids.length; start += 300) {
        var request = { a: 'listsubmissions', admin: admin, all: true, srcs: ids.slice(start, start + 300) };
        var cursors = new Set();
        do {
          var list = await post(url, request);
          check(Array.isArray(list.items) && list.items.length <= 300);
          items = items.concat(list.items);
          if (list.complete === false) rows.incomplete = true;
          if (!list.more) break;
          if (hello.submissionPages !== 1 || !fileName.test(list.next) || cursors.has(list.next) || cursors.size >= 16) {
            rows.incomplete = true;
            rows.more += Number(list.more) || 0;
            break;
          }
          cursors.add(list.next);
          request.before = list.next;
        } while (true);
        if (hello.submissionPages !== 1) break; // Older servers list every source together.
      }
      // Never retrieve unrelated submissions, including old unindexed files with no source.
      for (var item of items) {
        if (!item || item.kind !== 'homework' || !wanted.has(item.src) || seen.has(item.n)
          || typeof item.n !== 'string' || !fileName.test(item.n)) continue;
        // A moved file can remain in the mailbox index. Keep the rest of the class available.
        var submission = parse(await read(url, { a: 'getsubmission', admin: admin, n: item.n }));
        var receipt = submission && submission.mailboxReceipt, result = submission && submission.takeHomeResult;
        if (!receipt || receipt.sourceKind !== 'homework' || receipt.sourceId !== item.src
          || submission.kind !== 'alloflow-take-home-submission' || submission.assignmentId !== item.src
          || !result || result.kind !== 'alloflow-take-home-result' || result.lessonId !== item.src
          || !result.packet || result.packet.id !== item.src || !result.finishedAt) {
          rows.incomplete = true;
          continue;
        }
        seen.add(item.n);
        rows.push({ name: item.n, packId: item.src, submission: submission });
      }
      return rows;
    }

    return { mode: 'full', driveVerified: verified, publish: publish, publishSharedAsset: publishSharedAsset, revoke: revoke, collect: collect };
  }

  var api = { connect: connect, open: open };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AlloPacketClassMailbox = api;
})(typeof window === 'object' ? window : globalThis);
