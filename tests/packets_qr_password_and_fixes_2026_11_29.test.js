// 2026-11-29: the simple sealed QR (one switch and a teacher password), the Collect page's scan-next-student loop,
// and the live-test and audit fixes that ride with them (teacher summary in the offline word check, one code-name
// list, local voices only in the Sound Skills Check).
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import nodeCrypto from 'node:crypto';
import { JSDOM, VirtualConsole } from 'jsdom';

const require = createRequire(import.meta.url);
const Q = require('../packets_qr_crypto.js');
const V = require('../packets_verify_core.js');
const ZIP = require('../packets_zip.js');
const cat = require('../packet_cat_builder.js');
const sc = require('../packet_sound_check_builder.js');
require('../word_sounds_take_home_loader.js');
const TH = globalThis.AlloWordSoundsTakeHome;
const read = (f) => readFileSync(f, 'utf8');
const flush = async (n = 10) => { for (let i = 0; i < n; i++) await new Promise((r) => setTimeout(r, 0)); };
const waitFor = async (fn, ms = 8000) => {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (fn()) return true; await new Promise((r) => setTimeout(r, 20)); }
  return false;
};
const open = [];
afterEach(() => { while (open.length) { try { open.pop().window.close(); } catch (_) { /* closed */ } } });
const quietConsole = () => { const vc = new VirtualConsole(); vc.on('jsdomError', () => {}); return vc; };

const PASSWORD = 'Purple Tiger reads maps';
const sampleResult = (name, sid) => ({
  kind: 'alloflow-take-home-result', schemaVersion: 3, sessionId: sid,
  packet: { id: 'p1', version: '2026-11-29', mode: 'practice' },
  lessonId: 'p1', revision: '2026-11-29', lessonTitle: 'Plus 2 Practice',
  learner: name, activeMs: 32000,
  summary: { items: 1, done: 1, firstTry: 1, afterRetry: 0, missed: 0, practised: 0 },
  items: [{ n: 1, activity: 'math_rehearsal', word: '4 + 2', target: '6', responses: ['6'], attempts: 1, firstTry: true, correct: true, done: true, ms: 4000 }],
});

describe('Password QR: the teacher picks a password, and the student file holds only a lock-only key', () => {
  it('the password step matches PBKDF2-HMAC-SHA-256 from Node, in plain JS', () => {
    const salt = new Uint8Array(16).map((_, i) => i * 7 + 3);
    for (const rounds of [1, 2, 1000]) {
      const pw = new TextEncoder().encode('purple tiger reads maps');
      const mine = Buffer.from(Q.pbkdf2Sha256Js(pw, salt, rounds, 32)).toString('hex');
      expect(mine).toBe(nodeCrypto.pbkdf2Sync(Buffer.from(pw), Buffer.from(salt), rounds, 32, 'sha256').toString('hex'));
    }
    expect(Q.PBKDF2_ROUNDS).toBeGreaterThanOrEqual(600000);
  });

  it('a code made with the password key opens with the same password on another device, and never with a wrong one', async () => {
    const kp = await Q.keyFromPassword(PASSWORD);
    expect(kp.publicKey).toMatch(/^AFPK2\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
    const pk = Q.parsePublicKey(kp.publicKey);
    expect(pk.password).toBe(true);
    const sealed = Q.sealResult(sampleResult('Maya Patel', 's1'), kp.publicKey);
    expect(sealed.code.startsWith('AFQR1:')).toBe(true);
    expect(Q.peekSealed(sealed.code)).toMatchObject({ ok: true, version: 2, password: true, fingerprint: kp.fingerprint });

    // "Another device": a fresh cache, the slow step in plain JS, and the password typed with other capitals and spaces.
    const opened = await Q.unsealWithPassword(sealed.code, '  purple TIGER   reads Maps ', {}, { noSubtle: true });
    expect(opened.ok).toBe(true);
    expect(opened.result.learner || opened.result.learnerName).toBe('Maya Patel');

    const wrong = await Q.unsealWithPassword(sealed.code, 'purple tiger reads map', {});
    expect(wrong).toMatchObject({ ok: false, reason: 'wrong_password' });
    const short = await Q.unsealWithPassword(sealed.code, 'abc', {});
    expect(short).toMatchObject({ ok: false, reason: 'wrong_password' });
  });

  it('a second file made with the same password has its own salt, and both open with that password', async () => {
    const a = await Q.keyFromPassword(PASSWORD);
    const b = await Q.keyFromPassword(PASSWORD);
    expect(a.publicKey).not.toBe(b.publicKey);
    const cache = {};
    for (const kp of [a, b]) {
      const code = Q.sealResult(sampleResult('Leo Chen', 'x-' + kp.fingerprint), kp.publicKey).code;
      expect((await Q.unsealWithPassword(code, PASSWORD, cache)).ok).toBe(true);
    }
  });

  it('older codes still open with the teacher key, and say so when only a password is given', async () => {
    const kp = Q.generateKeyPair('Room 12');
    const code = Q.sealResult(sampleResult('Leo Chen', 'v1'), kp.publicKey).code;
    expect(Q.unsealResult(code, kp.secretKey).ok).toBe(true);
    expect(await Q.unsealWithPassword(code, PASSWORD, {})).toMatchObject({ ok: false, reason: 'needs_key' });
  });

  it('checkPassword asks for 8 or more characters and calls three words or 16 characters strong', () => {
    expect(Q.checkPassword('short').ok).toBe(false);
    expect(Q.checkPassword('elephant')).toMatchObject({ ok: true, strong: false });
    expect(Q.checkPassword('purple tiger maps')).toMatchObject({ ok: true, strong: true });
    expect(Q.checkPassword('abcdefghijklmnopq')).toMatchObject({ ok: true, strong: true });
  });

  it('a student practice file made with the password key holds neither the password nor any private key, and still verifies closed', async () => {
    const kp = await Q.keyFromPassword(PASSWORD);
    const lesson = practiceLesson();
    const html = TH.buildHtml(lesson, { qrPublicKey: kp.publicKey, extraAdapters: { quick_choice: quickChoice } });
    expect(html).toContain(kp.publicKey);
    expect(html.toLowerCase()).not.toContain('purple tiger');
    expect(html).not.toMatch(/AFSK1/);
    const report = await V.verifyPacket(html);
    expect(report.result).toBe('closed');
    expect(report.counts.look).toBe(0);
    expect(report.counts.notExpected).toBe(0);
  });
});

function practiceLesson() {
  return {
    schema: TH.LESSON_SCHEMA, lessonId: 'pw-qr-1', revision: '2026-11-29', title: 'QR check',
    blocks: [{ activity: 'quick_choice', items: [{ id: 't1', word: 'cat', target: 'cat', choices: ['cat', 'dog', 'sun'] }] }],
  };
}
function quickChoice(item, ctx) {
  const list = ctx.el('ul', { class: 'choices' });
  (item.choices || []).forEach(function (ch) {
    list.appendChild(ctx.el('li', { class: 'choice' }, [ctx.el('button', {
      type: 'button', 'data-qc-choice': ch, text: ch,
      on: { click: function () { if (!ctx.isDone()) ctx.answer(ch, ch === item.target, { correctText: 'Right!', retryText: 'Try again.', missedText: 'No.' }); } },
    })]));
  });
  ctx.root.appendChild(list);
  return { reveal: function () {} };
}

describe('Student end screen: the QR code shows by itself', () => {
  it('a practice file shows the QR at once on the done card, outside the "Show my teacher" fold, and keeps it up', async () => {
    const kp = await Q.keyFromPassword(PASSWORD);
    const html = TH.buildHtml(practiceLesson(), { qrPublicKey: kp.publicKey, extraAdapters: { quick_choice: quickChoice } });
    const dom = new JSDOM(html, {
      runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://alloflow.local/packet.html', virtualConsole: quietConsole(),
      beforeParse(w) { Object.defineProperty(w, 'crypto', { value: globalThis.crypto, configurable: true }); w.Audio = class { play() { return Promise.resolve(); } pause() {} }; },
    });
    open.push(dom);
    const d = dom.window.document;
    const seen = (n) => !!n && !n.hidden && !n.closest('[hidden]');
    d.getElementById('learner-name').value = 'Calm Otter';
    [...d.querySelectorAll('#app button')].find((b) => seen(b) && b.textContent.trim() === 'Start').click();
    d.querySelector('[data-qc-choice="cat"]').click();
    [...d.querySelectorAll('#app button')].find((b) => seen(b) && b.textContent.trim() === 'See my results').click();
    await flush();
    const frame = d.querySelector('[data-qr-frame]');
    expect(seen(frame)).toBe(true);
    expect(frame.querySelector('img')).toBeTruthy();
    expect(frame.closest('details')).toBeNull();
    expect(d.querySelector('[data-qr-head]').textContent).toBe('Show this QR code to your teacher');
    expect(d.querySelector('[data-qr-note]').textContent).toContain('QR password');
    // The copyable code waits in a fold for when a scan does not work.
    expect(d.querySelector('[data-qr-code-fold]').open).toBe(false);
    // Escape no longer hides it; only the student's own Hide does.
    d.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(seen(frame)).toBe(true);
    // The QR in the file opens with the teacher's password.
    const code = d.querySelector('[data-qr-code]').textContent.trim();
    expect((await Q.unsealWithPassword(code, PASSWORD, {})).ok).toBe(true);
  });

  for (const kind of ['cat', 'sc']) {
    it((kind === 'cat' ? 'Word Reading' : 'Sound Skills') + ' Check offline file: the QR shows at the end with no button to press, and students never see the teacher summary', async () => {
      const kp = await Q.keyFromPassword(PASSWORD);
      const build = (mode) => (kind === 'cat'
        ? cat.buildOfflineHtml({ pool: JSON.parse(read('packets_cat_pools/pool-01.json')), startTier: 3, mode, studentCode: 'Calm Otter', qrPublicKey: kp.publicKey, qrCrypto: Q })
        : sc.buildOfflineHtml({ form: 'A', startLevel: 3, mode, studentCode: 'Calm Otter', qrPublicKey: kp.publicKey, qrCrypto: Q }));
      for (const mode of ['student', 'adult']) {
        const built = build(mode);
        expect(built.html.toLowerCase()).not.toContain('purple tiger');
        const dom = new JSDOM(built.html, {
          runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://alloflow.local/check.html', virtualConsole: quietConsole(),
          beforeParse(w) { Object.defineProperty(w, 'crypto', { value: globalThis.crypto, configurable: true }); w.URL.createObjectURL = () => 'blob:x'; w.URL.revokeObjectURL = () => {}; },
        });
        open.push(dom);
        const $ = (id) => dom.window.document.getElementById(id);
        await flush();
        $('b-start').click();
        const skip = $('b-skip-warm');
        if (skip && !skip.hidden) skip.click();
        for (let i = 0; i < 90 && !$('s-run').hidden; i++) {
          const first = $('r-choices') && !$('r-choices').hidden ? $('r-choices').querySelector('button') : null;
          if (first) first.click(); else $('b-quick').click();
        }
        expect($('s-done').hidden).toBe(false);
        expect($('d-qr-wrap').hidden).toBe(false);
        expect($('d-qr-img').querySelector('img')).toBeTruthy();
        expect($('d-qr-head').textContent).toBe('Show this QR code to your teacher');
        expect($('b-qr')).toBeNull();
        // 2026-12-01 (Decision 3): when sealed QR is active, QR is the single primary turn-in (with #d-qr-fallback copy fallback) and #b-json is demoted to secondary.
        expect($('b-json').className).toBe('');
        expect($('d-qr-fallback')).toBeTruthy();
        const teacher = $('d-teacher-wrap');
        if (mode === 'student') {
          expect(teacher.hidden).toBe(true);
          expect(teacher.hasAttribute('open')).toBe(false);
        } else {
          expect(teacher.hidden).toBe(false);
          expect(teacher.open).toBe(true);
        }
      }
    });
  }
});

describe('Making a file: one switch and a password box', () => {
  const H = require('../packets_handoff.js');
  it('turning the switch on asks for a password, coaches toward a longer one, and gives a lock-only key', async () => {
    const dom = new JSDOM('<!doctype html><body><div id="wrap"><span id="anchor"></span></div></body>', { pretendToBeVisual: true, url: 'https://packets.test/x.html' });
    open.push(dom);
    const w = dom.window;
    Object.defineProperty(w, 'crypto', { value: globalThis.crypto, configurable: true });
    w.AlloPacketQrCrypto = Q;
    globalThis.AlloPacketQrCrypto = Q;
    const ctrl = H.mountStep3AutoQrToggle(w.document.getElementById('anchor'));
    expect(ctrl).toBeTruthy();
    const btn = w.document.querySelector('[data-auto-qr-toggle]');
    const pw = w.document.querySelector('[data-qr-password]');
    expect(btn.textContent).toBe('Show QR code at end: Off'); // merge: local's switch name kept
    btn.click();
    expect(btn.textContent).toBe('Show QR code at end: On');
    expect(ctrl.isOn()).toBe(false);
    expect(ctrl.isWaiting()).toBe(true);
    pw.value = 'elephant';
    pw.dispatchEvent(new w.Event('change'));
    expect(await waitFor(() => ctrl.isOn())).toBe(true);
    expect(w.document.querySelector('[data-qr-password-meter]').textContent).toMatch(/longer one is safer/);
    expect(ctrl.getPublicKey()).toMatch(/^AFPK2\./);
    pw.value = 'purple tiger reads maps';
    pw.dispatchEvent(new w.Event('change'));
    const before = ctrl.getPublicKey();
    expect(await waitFor(() => ctrl.getPublicKey() !== before)).toBe(true);
    // Nothing about the password or the private key went into browser storage.
    const stored = JSON.stringify(Object.assign({}, w.localStorage));
    expect(stored.toLowerCase()).not.toContain('tiger');
    expect(stored).not.toContain('AFSK');
  });
});

describe('Collect by sealed QR: type the password, then scan student after student', () => {
  async function openCollect(opts = {}) {
    const dom = new JSDOM(read('packets-qr.html'), { runScripts: 'outside-only', url: 'https://alloflow.local/packets-qr.html', pretendToBeVisual: true, virtualConsole: quietConsole() });
    open.push(dom);
    const w = dom.window;
    Object.defineProperty(w, 'crypto', { value: globalThis.crypto, configurable: true });
    w.AlloPacketQrCrypto = Q;
    w.AlloWordSoundsTakeHome = TH;
    w.AlloPacketZip = ZIP;
    const handoffs = [];
    w.AlloPacketHandoff = { redirect: (file, href, hash) => { handoffs.push({ file, href, hash }); return Promise.resolve(true); } };
    w.URL.createObjectURL = () => 'blob:x';
    w.URL.revokeObjectURL = () => {};
    if (opts.reader) w.jsQR = () => null;
    w.eval(read('packets-qr.js'));
    return { w, d: w.document, $: (id) => w.document.getElementById(id), handoffs };
  }

  it('unlocks password codes, lists each student once, marks a student scanned twice, and says plainly when the password is wrong', async () => {
    const kp = await Q.keyFromPassword(PASSWORD);
    const maya = Q.sealResult(sampleResult('Maya Patel', 'm1'), kp.publicKey).code;
    const leo = Q.sealResult(sampleResult('Leo Chen', 'l1'), kp.publicKey).code;
    const P = await openCollect();
    expect(P.$('unlock-password')).toBeTruthy();
    expect(P.d.querySelector('.qr-lead').textContent).toContain('type the same password');

    // No password yet: a plain ask for it.
    P.$('code-input').value = maya;
    P.$('code-add').click();
    await flush();
    expect(P.$('collect-status').textContent).toContain('Type your QR password');

    P.$('unlock-password').value = 'purple tiger reads map';
    P.$('code-add').click();
    expect(await waitFor(() => /doesn't open this QR code/.test(P.$('collect-status').textContent))).toBe(true);
    expect(P.d.querySelectorAll('#collected-body tr')).toHaveLength(0);

    P.$('unlock-password').value = PASSWORD.toLowerCase();
    P.$('code-input').value = maya + '\n' + leo;
    P.$('code-add').click();
    expect(await waitFor(() => P.d.querySelectorAll('#collected-body tr').length === 2)).toBe(true);
    expect(P.$('collected-body').textContent).toContain('Maya Patel');
    expect(P.$('collected-body').textContent).toContain('Leo Chen');

    // The same student again is marked on the list, not counted twice.
    P.$('code-input').value = maya;
    P.$('code-add').click();
    expect(await waitFor(() => !!P.d.querySelector('[data-dup-tag]'))).toBe(true);
    expect(P.d.querySelectorAll('#collected-body tr')).toHaveLength(2);
    expect(P.d.querySelector('[data-dup-tag]').textContent).toContain('counted once');
    expect(P.$('collect-status').textContent).toContain('not counted again');

    // The two results go on to Add up results as before.
    P.$('open-results').click();
    expect(P.handoffs).toHaveLength(1);
    expect(ZIP.readZip(new Uint8Array(P.handoffs[0].file.bytes))).toHaveLength(2);
  });

  it('scanning without a password or key asks for the password instead', async () => {
    const P = await openCollect({ reader: true });
    P.$('qr-img-btn').click();
    expect(P.$('collect-status').textContent).toContain('Type your QR password first');
  });

  it('the scan beep is on by default', async () => {
    const P = await openCollect();
    expect(P.$('cam-sound').checked).toBe(true);
  });
});

describe('Fixes that ride along', () => {
  it('the Word Reading and Sound Skills Checks use the same code-name list as every other maker', () => {
    const H = require('../packets_handoff.js');
    const want = { adj: H.CODENAME_ADJECTIVES, ani: H.CODENAME_ANIMALS };
    for (const f of ['packets-cat.js', 'packets-sound-check.js']) {
      const s = read(f);
      const adj = JSON.parse(/var ADJ = (\[[^\]]*\]);/.exec(s)[1].replace(/'/g, '"'));
      const ani = JSON.parse(/var ANI = (\[[^\]]*\]);/.exec(s)[1].replace(/'/g, '"'));
      expect(adj, f).toEqual(want.adj);
      expect(ani, f).toEqual(want.ani);
    }
    for (const f of ['packet_cat_builder.js', 'packet_sound_check_builder.js']) {
      const s = read(f);
      expect(JSON.parse(/'var ADJ=(\[[^\]]*\]);'/.exec(s)[1]), f).toEqual(want.adj);
      expect(JSON.parse(/'var ANI=(\[[^\]]*\]);'/.exec(s)[1]), f).toEqual(want.ani);
    }
  });

  it('the Sound Skills Check speaks only with a voice on the device; with none, an adult reads aloud', async () => {
    const run = async (voices) => {
      const built = sc.buildOfflineHtml({ form: 'A', startLevel: 3, mode: 'adult', studentCode: 'Calm Otter' });
      const spoken = [];
      const dom = new JSDOM(built.html, {
        runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://alloflow.local/sc.html', virtualConsole: quietConsole(),
        beforeParse(w) {
          w.SpeechSynthesisUtterance = function (t) { this.text = t; };
          w.speechSynthesis = { getVoices: () => voices, speak: (u) => spoken.push(u), cancel: () => {} };
        },
      });
      open.push(dom);
      const $ = (id) => dom.window.document.getElementById(id);
      await flush();
      $('b-start').click();
      await flush();
      const play = dom.window.document.querySelector('#b-speak');
      if (play) play.click();
      await flush();
      return { spoken, note: $('r-note') };
    };
    const cloud = { name: 'Cloud', lang: 'en-US', localService: false };
    const local = { name: 'Local', lang: 'en-US', localService: true };
    const a = await run([cloud]);
    expect(a.spoken.length).toBe(0);
    expect(a.note.hidden).toBe(false);
    expect(a.note.textContent).toContain('An adult reads the prompt aloud');
    const b = await run([cloud, local]);
    for (const u of b.spoken) expect(u.voice).toBe(local);
    // The page version follows the same rule.
    const page = read('packets-sound-check.js');
    expect(page).toContain('v.localService === true');
    expect(page).not.toMatch(/localEn\[0\] \|\| enVoices\[0\]/);
  });

  it('the class key helper no longer claims the private key is never stored', () => {
    const s = read('packets_handoff.js');
    expect(s).not.toContain('private key is never stored');
    expect(s).toContain('Only the lock-only public key is saved here.');
  });

  it('the file checker accepts the lock-only password key', async () => {
    const kp = await Q.keyFromPassword(PASSWORD);
    const built = cat.buildOfflineHtml({ pool: JSON.parse(read('packets_cat_pools/pool-01.json')), startTier: 3, mode: 'student', qrPublicKey: kp.publicKey, qrCrypto: Q });
    const report = await V.verifyPacket(built.html);
    expect(report.result).toBe('closed');
    expect(report.counts.notExpected).toBe(0);
    expect(report.counts.look).toBe(0);
  });
});
