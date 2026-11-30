// Cyber Defense Lab visuals pass (2026-11-29).
// Each picture is drawn from a pure model, and each model calls the same
// function that produces the on-screen text. These tests pin that link:
// the bar length IS the scorer's bits, the wheel's turn IS caesarCipher's
// mapping, the map's lines ARE the captured packets, and no picture reads the
// answer key before the student has answered.
//
// Fail-first: set CD_SRC to a copy of the pre-pass file
// (C:/tmp/steam_visuals_1129/cyberdefense/start.js) and the suite goes red.
import fs from 'node:fs';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { React, ReactDOMServer, loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const REL = 'stem_lab/stem_tool_cyberdefense.js';
const sourcePath = process.env.CD_SRC || path.join(process.cwd(), REL);
const source = fs.readFileSync(sourcePath, 'utf8');
const el = React.createElement;
const html = (node) => ReactDOMServer.renderToStaticMarkup(node);
const fig = (markup, id) => {
  const a = markup.indexOf('data-cd-fig="' + id + '"');
  return a === -1 ? '' : markup.slice(a);
};
let P;

function load() {
  resetStemLab();
  if (process.env.CD_SRC) {
    // eslint-disable-next-line no-new-func
    new Function(source)();
  } else {
    loadTool(REL, 'cyberDefense');
  }
  return window.__cyberDefensePure;
}

beforeAll(() => { P = load(); });

describe('Cyber Defense visuals: password search-space picture', () => {
  const LABELS = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong', 'Excellent'];
  // [sample, score, rounded bits] measured on the pre-pass scorer: the pass must not change a rating.
  const PINNED = [
    ['Password1234567!', 1, 27], ['password', 0, 13], ['P@ssw0rd', 0, 16], ['qwertyuiop', 1, 21],
    ['aaaaaaaaaaaaaaaaaaaa', 0, 9], ['abc12345', 0, 14], ['Summer2024!', 1, 26], ['Brandon2009!', 2, 33],
    ['Xq7!pL2@vN9#kR4$', 4, 105], ['maple-orbit-candle-reef', 5, 135], ['Tr0ub4dor&3', 2, 72], ['aB3$', 1, 26], ['', 0, 0],
  ];

  it('keeps every rating the scorer gave before the pass', () => {
    for (const [pw, score, bits] of PINNED) {
      const a = P.analyzePasswordSample(pw);
      expect([pw, a.score, Math.round(a.bits)]).toEqual([pw, score, bits]);
      expect(a.score).toBe(a.isCommon ? 0 : Math.min(a.lengthScore, a.bitsScore));
    }
  });

  it('splits the sample into pieces that tile it exactly and add up to the scorer\u2019s bits', () => {
    for (const [pw] of PINNED.concat([['monkey123monkey123'], ['thisisalongpasswordbutallwords'], ['MyDogSpot2015'], ['zxcvbnm,./zxcvbnm']])) {
      const a = P.analyzePasswordSample(pw);
      let at = 0, sum = 0;
      for (const g of a.segments) {
        expect(g.start).toBe(at);
        expect(g.end).toBeGreaterThan(g.start);
        at = g.end; sum += g.bits;
      }
      expect(at).toBe(pw.length);
      expect(sum).toBeCloseTo(a.uncappedBits, 6);
      expect(a.bits).toBeCloseTo(Math.min(a.rawBits, a.uncappedBits), 9);
    }
    const a = P.analyzePasswordSample('Password1234567!');
    expect(a.segments.map((g) => g.kind + ':' + g.start + '-' + g.end)).toEqual(['word:0-8', 'sequence:8-15', 'tail:15-16']);
  });

  it('draws both bars at the scorer\u2019s own numbers, on one scale', () => {
    for (const pw of ['Password1234567!', 'abc12345', 'Xq7!pL2@vN9#kR4$', 'a'.repeat(128)]) {
      const pic = P.cdPasswordPicture(pw);
      const a = P.analyzePasswordSample(pw);
      expect(pic.bitsPct).toBeCloseTo(Math.min(100, a.bits / pic.scaleMax * 100), 9);
      expect(pic.rawPct).toBeCloseTo(Math.min(100, a.rawBits / pic.scaleMax * 100), 9);
      expect(pic.rawOff).toBe(a.rawBits > pic.scaleMax);
      const markup = html(P.figures.password(el, { sample: pw, show: true, labels: LABELS }));
      const model = /data-cd-bar="model" data-cd-pct="([\d.]+)"/.exec(markup);
      const raw = /data-cd-bar="raw" data-cd-pct="([\d.]+)"/.exec(markup);
      expect(Number(model[1])).toBeCloseTo(pic.bitsPct, 1);
      expect(Number(raw[1])).toBeCloseTo(pic.rawPct, 1);
      expect(markup).toContain('about ' + P.cdGuessWords(a.bits) + ' guesses');
      // the rating words on the picture are the scorer's, not a second set of tiers
      expect(markup).toContain('The lower one sets the rating: ' + LABELS[a.score]);
    }
  });

  it('says so when a bar is longer than the chart instead of drawing it as if it fit', () => {
    const huge = 'Xq7!pL2@vN9#kR4$mT6^wB8&zH3*'; // no pattern found: both bars pass the 160-bit end of the scale
    const pic = P.cdPasswordPicture(huge);
    expect([pic.scaleMax, pic.rawOff, pic.bitsOff, pic.bitsPct]).toEqual([160, true, true, 100]);
    const markup = html(P.figures.password(el, { sample: huge, show: true, labels: LABELS }));
    expect((markup.match(/\(runs off this chart\)/g) || []).length).toBe(2);
    expect(html(P.figures.password(el, { sample: 'Password1234567!', show: true, labels: LABELS }))).not.toContain('runs off this chart');
  });

  it('says the guess count in words that match 2^bits', () => {
    expect(P.cdGuessWords(0)).toBe('1');
    expect(P.cdGuessWords(9)).toBe('512');
    expect(P.cdGuessWords(10)).toBe('1 thousand');
    expect(P.cdGuessWords(27)).toBe('134 million');
    expect(P.cdGuessWords(40)).toBe('1.1 trillion');
    expect(P.cdGuessWords(60)).toBe('a 1 with 18 zeros');
    for (const b of [12, 23, 31, 44, 49]) {
      const words = P.cdGuessWords(b).split(' ');
      const mult = { thousand: 1e3, million: 1e6, billion: 1e9, trillion: 1e12 }[words[1]];
      expect(Math.abs(Number(words[0]) * mult - Math.pow(2, b)) / Math.pow(2, b)).toBeLessThan(0.06);
    }
  });

  it('puts the time arrows where the meter\u2019s stated guess rate puts them, and shows that rate', () => {
    expect(P.PW_GUESSES_PER_SEC).toBe(1e10);
    for (const m of P.cdTimeMarks()) expect(Math.pow(2, m.bits) / P.PW_GUESSES_PER_SEC).toBeCloseTo(m.seconds, -Math.floor(Math.log10(m.seconds)) + 3);
    // a sample the scorer says falls in under a second sits left of the "1 second" arrow
    const a = P.analyzePasswordSample('Password1234567!');
    expect(a.crackSeconds).toBeLessThan(1);
    expect(a.bits).toBeLessThan(P.cdTimeMarks()[0].bits);
    const strong = P.analyzePasswordSample('Xq7!pL2@vN9#kR4$');
    expect(strong.crackSeconds).toBeGreaterThan(P.cdTimeMarks()[2].seconds);
    expect(strong.bits).toBeGreaterThan(P.cdTimeMarks()[2].bits);
    const markup = html(P.figures.password(el, { sample: 'abc12345', show: true, labels: LABELS }));
    expect(markup).toContain('10 billion each second');
    expect(markup).toContain('this meter\u2019s assumption');
    expect(source).toContain('Search-space estimate after pattern checks (10B guesses/sec)');
  });

  it('keeps a hidden sample hidden in the picture', () => {
    const hidden = html(P.figures.password(el, { sample: 'Sunshine83!', show: false, labels: LABELS }));
    expect(hidden).not.toContain('Sunshine');
    expect(hidden).not.toContain('83!');
    expect(hidden).toContain('\u2022');
    expect(html(P.figures.password(el, { sample: 'Sunshine83!', show: true, labels: LABELS }))).toContain('Sunshine');
  });

  it('replaced the old gauge whose tiers disagreed with the rating', () => {
    // Old gauge: 29 bits read "28-48b Fair" while the label said Weak (Fair needs 30).
    expect(source).not.toContain("tr('stem.cyberdefense.tier_fair'");
    resetStemLab(); P = load();
    const page = renderTool('cyberDefense', { cyberDefense: { cyberTab: 'password' } });
    expect(page).toContain('data-cd-fig="pw-space"');
    expect(page).toContain('role="meter"');
    expect(page).toContain('Compare demo samples:');
  });
});

describe('Cyber Defense visuals: address trace and header inspector', () => {
  it('finds the site that owns an address or link', () => {
    const cases = [
      ['https://accounts.google.com.verify-session.net/review', 'accounts.google.com.', 'verify-session.net', '/review'],
      ['http://g00gle-support.com/verify-now', '', 'g00gle-support.com', '/verify-now'],
      ['https://kids.nationalgeographic.com/ocean', 'kids.', 'nationalgeographic.com', '/ocean'],
      ['http://bit.ly/3xFk2z9', '', 'bit.ly', '/3xFk2z9'],
      ['https://www.bbc.co.uk/news', 'www.', 'bbc.co.uk', '/news'],
      ['https://paypal.com@evil.example/login', '', 'evil.example', '/login'],
      ['https://school.edu.support-portal.com:8443/x?y=1', 'school.edu.', 'support-portal.com', '/x?y=1'],
      ['http://192.168.1.10/admin', '', '192.168.1.10', '/admin'],
      ['not a link', '', 'not a link', ''],
    ];
    for (const [raw, sub, site, tail] of cases) {
      const p = P.cdParseLink(raw);
      expect([raw, p.sub, p.site, p.path]).toEqual([raw, sub, site, tail]);
      expect(p.schemeText + p.userinfo + p.sub + p.site + p.port + p.path).toBe(raw); // the pieces re-join to what the email shows
    }
    expect(P.cdParseLink('https://paypal.com@evil.example/login').userinfo).toBe('paypal.com@');
    expect(P.cdParseAddress('security@accounts.google.com.verify-session.net')).toMatchObject({ local: 'security', sub: 'accounts.google.com.', site: 'verify-session.net' });
    expect(P.cdParseAddress('no-at-sign').site).toBe('');
  });

  it('never reads the answer key: the picture is identical for a phish and a safe email with the same addresses', () => {
    const base = { from: 'help@paypa1-secure.com', fromDisplay: 'PayPal Security', subject: 's', body: 'b', link: 'http://paypa1-secure.com/verify', headers: { returnPath: 'verification@paypa1-secure.com', spf: 'pass', dkim: 'pass', dmarc: 'pass' } };
    for (const answered of [false, true]) {
      const a = html(P.figures.emailTrace(el, { email: Object.assign({ isPhish: true }, base), showHeaders: true, answered }));
      const b = html(P.figures.emailTrace(el, { email: Object.assign({ isPhish: false }, base), showHeaders: true, answered }));
      expect(a).toBe(b);
    }
    const before = html(P.figures.emailTrace(el, { email: base, showHeaders: true, answered: false }));
    expect(before).not.toContain('data-cd-same');
    expect(before).not.toMatch(/phish|safe|suspicious/i);
    const after = html(P.figures.emailTrace(el, { email: Object.assign({}, base, { link: 'http://bit.ly/x' }), showHeaders: true, answered: true }));
    expect(after).toContain('data-cd-same="no"');   // link site differs from sender site
    expect(after).toContain('data-cd-same="yes"');  // return path matches
  });

  it('shows the trace in Investigation Mode, and only after the verdict in timed Inbox Triage', () => {
    resetStemLab(); P = load();
    const investigate = renderTool('cyberDefense', { cyberDefense: { cyberTab: 'phish' } });
    expect(investigate).toContain('data-cd-fig="email-trace"');
    const trace = fig(investigate, 'email-trace');
    expect(trace).toContain('g00gle-support.com');
    expect((trace.match(/data-cd-seg="site"/g) || []).length).toBe(2); // sender + link
    const triage = renderTool('cyberDefense', { cyberDefense: { cyberTab: 'phish', phishMode: 'triage', triageActive: true, triageTimeLeft: 8 } });
    expect(triage).not.toContain('data-cd-fig="email-trace"');
    expect(triage).toContain('role="timer"');
    const recap = renderTool('cyberDefense', { cyberDefense: { cyberTab: 'phish', phishMode: 'triage', triageActive: false, phishAnswer: 'correct', casesClosed: 1 } });
    expect(recap).toContain('data-cd-fig="email-trace"');
  });

  it('lets the Hard button reach the hard emails (it used to fall back to Medium)', () => {
    resetStemLab(); P = load();
    const medium = renderTool('cyberDefense', { cyberDefense: { cyberTab: 'phish', difficulty: 'medium' } });
    const hard = renderTool('cyberDefense', { cyberDefense: { cyberTab: 'phish', difficulty: 'hard' } });
    expect(medium).toContain('Email 1/12');
    expect(hard).toContain('Email 1/18');
    // the look-alike address the trace is most useful for is a hard email
    const idx = [...Array(18).keys()].find((i) => renderTool('cyberDefense', { cyberDefense: { cyberTab: 'phish', difficulty: 'hard', phishIdx: i } }).includes('verify-session.net'));
    expect(idx).toBeGreaterThanOrEqual(0);
    const page = renderTool('cyberDefense', { cyberDefense: { cyberTab: 'phish', difficulty: 'hard', phishIdx: idx } });
    const trace = fig(page, 'email-trace');
    expect(trace).toContain('accounts.google.com.');
    expect((trace.match(/data-cd-seg="front"/g) || []).length).toBe(2); // sender + link both hide the site behind front words
    expect(P.cdEmailTrace({ from: 'security@accounts.google.com.verify-session.net', link: 'https://accounts.google.com.verify-session.net/review' }).link.site).toBe('verify-session.net');
  });

  it('builds the header summary from the header values, not from isPhish', () => {
    // A phish that passes every check (a real person\u2019s free mailbox) must NOT be told "signature failure".
    const giftCard = { isPhish: true, from: 'principal.smith@gmail.com', headers: { returnPath: 'principal.smith@gmail.com', spf: 'pass', dkim: 'pass', dmarc: 'pass' } };
    expect(P.cdHeaderSummary(giftCard)).toEqual({ failed: [], returnSameSite: true, allClear: true });
    expect(P.cdHeaderSummary(Object.assign({}, giftCard, { isPhish: false }))).toEqual(P.cdHeaderSummary(giftCard));
    const spoof = { isPhish: true, from: 'security@g00gle-support.com', headers: { returnPath: 'delivery@mail-delivery-relay-09.ru', spf: 'softfail', dkim: 'fail', dmarc: 'fail' } };
    expect(P.cdHeaderSummary(spoof)).toEqual({ failed: ['SPF', 'DKIM', 'DMARC'], returnSameSite: false, allClear: false });
    // the old footer and Return-Path colour were keyed on the answer
    expect(source).not.toContain('Domain mismatch or cryptographic signature failure detected');
    expect(source).not.toContain("fontWeight: activeEmail.isPhish ? 'bold' : 'normal'");
    resetStemLab(); P = load();
    const open = renderTool('cyberDefense', { cyberDefense: { cyberTab: 'phish', showHeaders: true } });
    expect(open).toContain('Did not pass: SPF, DKIM, DMARC.');
    expect(open).toContain('data-cd-row="return"');
  });
});

describe('Cyber Defense visuals: cipher wheel, message trace, XOR bits', () => {
  const SHIFTS = [1, 3, 7, 13, 25, 26, 0, -3, -29, 52, 2.5, NaN, 9999];

  it('turns the inner ring so every one of the 26 pairs is the cipher function\u2019s pair', () => {
    for (const shift of SHIFTS) {
      const pairs = P.cdCipherPairs('caesar', shift);
      expect(pairs.map((p) => p.coded).join('')).toBe(P.caesarCipher('ABCDEFGHIJKLMNOPQRSTUVWXYZ', shift, true));
      for (let slot = 0; slot < 26; slot++) expect(P.cdWheelLetterAt('caesar', shift, slot)).toBe(pairs[slot].coded);
      const markup = html(P.figures.wheel(el, { mode: 'caesar', shift, encode: true, tracePlain: 'A' }));
      const slots = P.cdWheelSlots('caesar', shift);
      expect(markup).toContain('data-cd-wheel-slots="' + slots + '"');
      const turn = Number(/data-cd-wheel-turn="(-?[\d.]+)"/.exec(markup)[1]);
      expect(turn).toBeCloseTo(-slots * 360 / 26, 2);
      expect(markup).toContain('rotate(' + turn + 'deg)');
    }
    const at = P.cdCipherPairs('atbash', 5);
    expect(at.map((p) => p.coded).join('')).toBe(P.atbashCipher('ABCDEFGHIJKLMNOPQRSTUVWXYZ'));
    for (let slot = 0; slot < 26; slot++) expect(P.cdWheelLetterAt('atbash', 5, slot)).toBe(at[slot].coded);
    expect(html(P.figures.wheel(el, { mode: 'atbash', shift: 5, encode: true, tracePlain: 'A' }))).toContain('data-cd-wheel-turn="0"');
  });

  it('names the traced pair in the middle of the wheel, in the direction the student chose', () => {
    const enc = html(P.figures.wheel(el, { mode: 'caesar', shift: 3, encode: true, tracePlain: 'M' }));
    expect(enc.replace(/<[^>]+>/g, '')).toContain('M \u2192 P');
    const dec = html(P.figures.wheel(el, { mode: 'caesar', shift: 3, encode: false, tracePlain: 'M' }));
    expect(dec.replace(/<[^>]+>/g, '')).toContain('P \u2192 M');
  });

  it('traces the student\u2019s message with the same function that fills the output box', () => {
    for (const [mode, shift, encode, text] of [['caesar', 3, true, 'MEET AT NOON!'], ['caesar', 13, false, 'ZRRG NG ABBA'], ['caesar', 25, true, 'Zebra, 42 times'], ['atbash', 0, true, 'STAY SAFE']]) {
      const t = P.cdTraceMessage(mode, shift, encode, text, 24);
      const whole = mode === 'atbash' ? P.atbashCipher(text) : P.caesarCipher(text, shift, encode);
      expect(t.rows.map((r) => r.to).join('')).toBe(whole.slice(0, 24));
      expect(t.rows.map((r) => r.from).join('')).toBe(text.slice(0, 24));
    }
    const long = P.cdTraceMessage('caesar', 3, true, 'A'.repeat(40), 24);
    expect([long.rows.length, long.total, long.more]).toEqual([24, 40, 16]);
    resetStemLab(); P = load();
    const page = renderTool('cyberDefense', { cyberDefense: { cyberTab: 'cipher', cipherInput: 'MEET AT NOON', caesarShift: 3, cipherTraceIdx: 99 } });
    const tiles = [...page.matchAll(/data-cd-tile="\d+" data-cd-from="([^"]*)" data-cd-to="([^"]*)"/g)];
    expect(tiles.map((m) => m[2]).join('')).toBe('PHHW DW QRRQ');
    expect(page).toContain('PHHW DW QRRQ'); // the output box agrees
    expect(page).toContain('Letter 12 of 12: N \u2192 Q'); // a saved index past the end is clamped
  });

  it('does not give away the decode challenge', () => {
    resetStemLab(); P = load();
    for (const shift of [3, 7, 13]) {
      const page = renderTool('cyberDefense', { cyberDefense: { cyberTab: 'cipher', caesarShift: shift } });
      for (const c of P.CIPHER_CHALLENGES) expect(page).not.toContain(c.answer);
    }
  });

  it('shows XOR as bits that agree with the Base64 output', () => {
    const text = 'Hi there \u00e9';
    const t = P.cdXorTrace(text, 42, 64);
    let binary = '';
    for (const b of t.bytes) {
      binary += String.fromCharCode(b.coded);
      expect(parseInt(b.plainBits, 2) ^ parseInt(t.keyBits, 2)).toBe(parseInt(b.codedBits, 2));
      expect(parseInt(b.plainBits, 2)).toBe(b.plain);
    }
    expect(btoa(binary)).toBe(P.xorEncodeBase64(text, 42));
    expect(t.keyBits).toBe('00101010');
    const markup = html(P.figures.xorBits(el, { trace: t, idx: 0, encode: true, onStep() {} }));
    expect(markup).toContain('data-cd-xor-row="top" data-cd-bits="01001000"'); // H = 72
    expect(markup).toContain('data-cd-xor-row="bot" data-cd-bits="01100010"'); // 72 XOR 42 = 98
    expect(markup).toContain('data-cd-xor-row="cmp" data-cd-bits="==\u2260=\u2260=\u2260="');
    expect(html(P.figures.xorBits(el, { trace: P.cdXorTrace('', 42, 24), idx: 0, encode: true, onStep() {} }))).toContain('data-cd-fig="xor-bits"');
  });
});

describe('Cyber Defense visuals: traffic map', () => {
  const capture = (flip) => [
    { id: 0, proto: 'HTTPS', src: '192.168.1.42', dst: '142.250.80.46', port: 443, payload: 'TLS', size: 1420, suspicious: !!flip, reason: '' },
    { id: 1, proto: 'HTTP', src: '10.0.0.55', dst: '192.168.1.42', port: 80, payload: 'GET', size: 180, suspicious: !flip, reason: '' },
    { id: 2, proto: 'FTP', src: '192.168.1.42', dst: '45.77.65.211', port: 21, payload: 'STOR', size: 15200, suspicious: !flip, reason: '' },
    { id: 3, proto: 'HTTPS', src: '192.168.1.42', dst: '142.250.80.46', port: 443, payload: 'TLS', size: 1420, suspicious: !!flip, reason: '' },
    { id: 4, proto: 'ICMP', src: '10.0.0.1', dst: '192.168.1.255', port: 0, payload: 'echo', size: 1400, suspicious: !flip, reason: '' },
    { id: 5, proto: 'HTTP', src: '192.168.1.42', dst: '172.67.182.31', port: 80, payload: 'GET', size: 210, suspicious: !flip, reason: '' },
  ];

  it('sorts addresses into inside and outside by the private address ranges', () => {
    for (const ip of ['10.0.0.55', '192.168.1.42', '192.168.1.255', '172.16.0.1', '172.31.255.1', '127.0.0.1']) expect(P.cdIsInsideIp(ip)).toBe(true);
    for (const ip of ['172.67.182.31', '172.32.0.1', '8.8.8.8', '45.77.65.211', '192.169.1.1', 'evil.example', '']) expect(P.cdIsInsideIp(ip)).toBe(false);
  });

  it('draws one line per captured packet, numbered like the table, thicker for more bytes', () => {
    const map = P.cdNetMap(capture());
    expect(map.links.map((l) => [l.n, l.src, l.dst, l.proto, l.port])).toEqual(capture().map((p, i) => [i + 1, p.src, p.dst, p.proto, p.port]));
    expect(map.inside.map((n) => n.ip)).toEqual(['192.168.1.42', '10.0.0.55', '10.0.0.1', '192.168.1.255']);
    expect(map.outside.map((n) => n.ip)).toEqual(['142.250.80.46', '45.77.65.211', '172.67.182.31']);
    expect(P.cdNetArrivalLabel(map.outside[0])).toBe('#1,4 HTTPS :443');
    expect(P.cdNetArrivalLabel(map.inside[3])).toBe('#5 ICMP');
    const w = (n) => map.links[n - 1].width;
    expect(w(3)).toBeGreaterThan(w(1));
    expect(w(1)).toBeGreaterThan(w(6));
    expect(w(6)).toBeGreaterThan(w(2));
    expect(P.cdNetWidth(0)).toBe(1.5);
    expect(P.cdNetWidth(1e9)).toBe(7);
    const L = P.cdNetLayout(map);
    const boxes = L.inside.concat(L.outside);
    for (const p of L.paths) {
      const sb = boxes.find((b) => b.node.ip === p.link.src), db = boxes.find((b) => b.node.ip === p.link.dst);
      expect(p.start.x).toBe(sb.node.side === 'inside' ? sb.x + sb.w : sb.x); // leaves the sender's box
      expect(p.end.x).toBe(db.node.side === 'inside' ? db.x + db.w : db.x);   // arrives at the receiver's box
      expect(p.start.y).toBeGreaterThanOrEqual(sb.y); expect(p.start.y).toBeLessThanOrEqual(sb.y + sb.h);
      expect(p.end.y).toBeGreaterThanOrEqual(db.y); expect(p.end.y).toBeLessThanOrEqual(db.y + db.h);
    }
    // number badges of two packets with the same receiver do not stack
    const b1 = L.paths[0].badge, b4 = L.paths[3].badge;
    expect(Math.hypot(b1.x - b4.x, b1.y - b4.y)).toBeGreaterThanOrEqual(20);
    expect(L.height).toBeGreaterThanOrEqual(Math.max(...boxes.map((b) => b.y + b.h)));
  });

  it('gives nothing away before the student submits, then marks suspicious packets by shape', () => {
    const before = html(P.figures.netMap(el, { packets: capture(false), flagged: [1], revealed: false }));
    const beforeFlipped = html(P.figures.netMap(el, { packets: capture(true), flagged: [1], revealed: false }));
    expect(before).toBe(beforeFlipped); // the answer key changes nothing yet
    expect(before).not.toContain('data-cd-shape="diamond"');
    expect(before).toContain('data-cd-link="2" data-cd-width="' + P.cdNetWidth(180) + '" data-cd-flag="yes"');
    const after = html(P.figures.netMap(el, { packets: capture(false), flagged: [1], revealed: true }));
    expect((after.match(/data-cd-shape="diamond"/g) || []).length).toBe(4);
    expect(after).toContain('diamond = suspicious');
    expect(after).toMatch(/aria-label="[^"]*#3 FTP 192\.168\.1\.42 to 45\.77\.65\.211 port 21, 15200 bytes, suspicious/);
  });

  it('survives an empty capture and hostile saved packets, inside the real tool', () => {
    expect(html(P.figures.netMap(el, { packets: [], flagged: [], revealed: false }))).toContain('Start a capture to see who talks to whom.');
    const junk = [null, 'x', { id: 0 }, { id: 1, src: 5, dst: {}, proto: null, port: 'abc', size: -4 }, { id: 2, src: '10.0.0.1', dst: '10.0.0.1', proto: 'TCP', port: 1, size: 1 }];
    expect(() => html(P.figures.netMap(el, { packets: junk, flagged: 'nope', revealed: true }))).not.toThrow();
    expect(P.cdNetMap('nope').links).toEqual([]);
    resetStemLab(); P = load();
    const page = renderTool('cyberDefense', { cyberDefense: { cyberTab: 'network', netPackets: capture(), netFlagged: [] } });
    expect(page).toContain('data-cd-net-links="6"');
    expect(page).toContain('Packet 3: FTP packet from 192.168.1.42 to 45.77.65.211');
    expect(fig(page, 'net-map')).not.toContain('data-cd-shape="diamond"');
  });
});

describe('Cyber Defense visuals: defense log chart, motion, upkeep', () => {
  it('charts the student\u2019s own log without drawing the bands or marking the weakest bar', () => {
    const log = [{ d: 80, r: 80, t: 20, st: 'lost' }, { d: 0, r: 100, t: 50, st: 'lost' }];
    const markup = html(P.figures.defenseLog(el, { log }));
    expect([...markup.matchAll(/data-cd-log-bar="(\w)" data-cd-val="(\d+)" style="width:100%;height:(\d+)px/g)].map((m) => [m[1], Number(m[2]), Number(m[3])]))
      .toEqual([['D', 80, 38], ['R', 80, 38], ['T', 20, 10], ['D', 0, 0], ['R', 100, 48], ['T', 50, 24]]);
    expect(markup).not.toMatch(/weakest|threshold|band/i);
    expect(() => html(P.figures.defenseLog(el, { log: [null, { d: 'x', r: 999, t: -5 }] }))).not.toThrow();
    resetStemLab(); P = load();
    const page = renderTool('cyberDefense', { cyberDefense: { cyberTab: 'defenseHunt', defenseHunt: { detection: 80, response: 80, training: 20, hypothesis: '', stuckRevealed: false, understood: false, explanation: '', log } } });
    expect(page).toContain('data-cd-fig="defense-log"');
    expect(page).toContain('Observation log (2/8)');
  });

  it('gives every picture a text alternative and every new button a type and a 44px target', () => {
    const noop = () => {};
    const trace = P.cdTraceMessage('caesar', 3, true, 'HI THERE', 24);
    const figs = {
      emailTrace: P.figures.emailTrace(el, { email: { from: 'a@b.example', fromDisplay: 'A', link: 'https://b.example/x', headers: { returnPath: 'a@b.example', spf: 'pass', dkim: 'pass', dmarc: 'pass' } }, showHeaders: true, answered: false }),
      password: P.figures.password(el, { sample: 'abc12345', show: true, labels: [] }),
      wheel: P.figures.wheel(el, { mode: 'caesar', shift: 3, encode: true, tracePlain: 'H' }),
      tiles: P.figures.tiles(el, { trace, idx: 1, encode: true, onStep: noop }),
      xorBits: P.figures.xorBits(el, { trace: P.cdXorTrace('Hi', 42, 24), idx: 0, encode: true, onStep: noop }),
      netMap: P.figures.netMap(el, { packets: [{ id: 0, proto: 'DNS', src: '192.168.1.42', dst: '8.8.8.8', port: 53, size: 64 }], flagged: [], revealed: false }),
      defenseLog: P.figures.defenseLog(el, { log: [{ d: 1, r: 2, t: 3, st: 'lost' }] }),
    };
    for (const [name, node] of Object.entries(figs)) {
      const markup = html(node);
      expect(markup, name).toMatch(/aria-label="[^"]{12,}"/);
      for (const b of markup.match(/<button[^>]*>/g) || []) {
        expect(b, name).toContain('type="button"');
        expect(b, name).toMatch(/min-width:44px;min-height:44px/);
      }
      for (const svgText of markup.match(/<text[^>]*>/g) || []) expect(Number(/font-size:([\d.]+)px/.exec(svgText)[1]), name).toBeGreaterThanOrEqual(12.5);
    }
    expect(html(figs.wheel)).toContain('Plain letter then coded letter: A D, B E, C F');
    expect(html(figs.tiles)).toContain('aria-live="polite"');
    expect(html(figs.netMap)).toContain('#1 DNS 192.168.1.42 to 8.8.8.8 port 53, 64 bytes');
  });

  it('keeps motion in CSS, off under reduced motion, with no timers in the picture code', () => {
    expect(source).toContain("'  #cyber-defense-region .cdv-wheel-turn, #cyber-defense-region .cdv-bar { transition: none !important; }',");
    expect(source).toContain("'  #cyber-defense-region .cdv-flow { animation: none !important; }',");
    const a = source.indexOf('// \u2500\u2500 Visual models (pure, 2026-11-29 visuals pass)');
    const b = source.indexOf('var _cyberPureExport');
    expect(a).toBeGreaterThan(0);
    const block = source.slice(a, b);
    expect(block).not.toMatch(/setTimeout|setInterval|requestAnimationFrame|AudioContext|addEventListener|awardXP/);
    // the answer key is named only in the comment that says it is never read
    expect(block.replace(/\/\/[^\n]*/g, '')).not.toMatch(/isPhish/);
    expect(block).not.toMatch(/Math\.random/);
  });
});
