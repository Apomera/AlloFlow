// Optional class practice delivery over the existing full Class Mailbox protocol.
// The owner token lives only in connect's closure. Student links are bearer links.
(function (root) {
  'use strict';

  var endpoint = /^https:\/\/script\.google\.com\/(?:a\/macros\/([A-Za-z0-9.-]+)\/|macros\/)s\/[A-Za-z0-9_-]+\/exec$/;
  var packKey = /^PK-[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
  var fileName = /^submission-[A-Za-z0-9_-]{1,120}\.json$/;
  var MAX = 8 * 1024 * 1024, PART = 88 * 1024, READ = 150 * 1024;
  var SHARED_MEDIA_KEYS = ['audio', 'images', 'classReading'];
  var BAD_LINK = 'This practice link is incomplete. Ask your teacher for a new link.';
  var CLOSED = 'This link is closed. Ask your teacher for a new link.';
  var RETRY = 'Could not reach the Class Mailbox. Check your connection and try again.';
  var INVALID = 'The Class Mailbox returned incomplete data. Try again.';
  var AUTH = 'Check the mailbox address and your private teacher token.';
  var LITE_TOKEN = 'That token belongs to Mailbox Lite (encrypted live sessions only, zero Google Drive access). Practice links require a full Class Mailbox token.';
  var LITE_ENDPOINT = 'That address is a Mailbox Lite deployment (encrypted live sessions only, zero Google Drive access). Practice links require a full Class Mailbox.';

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
  async function digest(text) {
    return hex(new Uint8Array(await cryptoApi().subtle.digest('SHA-256', new TextEncoder().encode(text))));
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
      if (reason === 'no-pack' || reason === 'expired' || reason === 'denied') throw new Error(CLOSED);
      if (reason === 'not-admin') throw new Error(AUTH);
      if (reason === 'live-only') throw new Error(LITE_ENDPOINT);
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

  async function open(fragment) {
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
    check(validUrl(url), AUTH);
    check(typeof admin !== 'string' || !admin.startsWith('lite1_'), LITE_TOKEN);
    check(typeof admin === 'string' && /^[A-Za-z0-9_-]{24,96}$/.test(admin), AUTH);
    cryptoApi();
    var hello = await post(url, { a: 'hello' });
    check(hello.lite !== true, LITE_ENDPOINT);
    check(Number(hello.v) >= 29, 'This needs a full Class Mailbox, version 29 or newer.');
    check((await post(url, { a: 'auth', admin: admin })).admin === true, AUTH);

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
      return { packId: id, fragment: '#practice=' + token, expiresAt: expiresAt };
    }

    async function revoke(id) {
      check(validId(id), BAD_LINK);
      await post(url, { a: 'delpack', id: id, admin: admin });
    }

    async function collect(packIds, skip) {
      check(Array.isArray(packIds) && packIds.every(validId), BAD_LINK);
      var wanted = new Set(packIds), seen = new Set(skip || []), rows = [];
      if (!wanted.size) return rows;
      var list = await post(url, { a: 'listsubmissions', admin: admin, all: true, srcs: packIds.slice(0, 300) });
      check(Array.isArray(list.items) && list.items.length <= 300);
      // Never retrieve unrelated submissions, including old unindexed files with no source.
      rows.more = Number(list.more) || 0;
      rows.incomplete = list.complete === false;
      for (var item of list.items) {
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

    return { publish: publish, publishSharedAsset: publishSharedAsset, revoke: revoke, collect: collect };
  }

  var api = { connect: connect, open: open };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AlloPacketClassMailbox = api;
})(typeof window === 'object' ? window : globalThis);
