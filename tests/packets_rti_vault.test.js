import { describe, it, expect } from 'vitest';
import { webcrypto } from 'node:crypto';
import { createRequire } from 'node:module';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
if (!globalThis.crypto) globalThis.crypto = webcrypto;
const Q = require('../packets_qr_crypto.js');
globalThis.AlloPacketQrCrypto = Q;
const V = require('../packets_rti_vault.js');
const study = { kind: 'packets-rti-study/3', data: { config: { study: 'S1', grade: '9' }, roster: [{ code: 'P001', site: 'EAST' }], rows: [{ sid: 'P001', score: 42 }] }, checksum: 'abc' };
const PASS = 'maple river window seven';

describe('Locked RTI study files', () => {
  it('hides every student code and score and opens with the passphrase in any case or spacing', async () => {
    const made = await V.create(PASS);
    const text = JSON.stringify(V.lock(study, made.session));
    const saved = JSON.parse(text);
    expect(Object.keys(saved).sort()).toEqual(['about', 'data', 'kind', 'locks', 'nonce', 'salt']);
    for (const leak of ['"P001"', '"EAST"', '"score"', '"S1"', '"roster"', PASS, made.recoveryCode]) expect(text).not.toContain(leak);
    const r = await V.unlock(JSON.parse(text), '  MAPLE river   window SEVEN ');
    expect(r.file).toEqual(study);
    expect(r.via).toBe('passphrase');
  });
  it('opens with the recovery code when the passphrase is lost, and keeps both working after a re-save', async () => {
    const made = await V.create(PASS);
    expect(made.recoveryCode).toMatch(/^([0-9A-HJKMNP-TV-Z]{4}-){4}[0-9A-HJKMNP-TV-Z]{4}$/);
    const v = V.lock(study, made.session);
    const sloppy = made.recoveryCode.toLowerCase().replace(/-/g, ' ').replace(/0/g, 'o').replace(/1/g, 'l');
    const r = await V.unlock(v, sloppy);
    expect(r.via).toBe('recovery');
    const again = V.lock({ ...study, checksum: 'def' }, r.session);
    expect((await V.unlock(again, PASS)).file.checksum).toBe('def');
    expect((await V.unlock(again, made.recoveryCode)).via).toBe('recovery');
  });
  it('adds a district lock only when a district public key is set', async () => {
    const district = Q.generateKeyPair('District IT');
    const withKey = await V.create(PASS, { districtKey: district.publicKey });
    expect(withKey.session.locks.map(l => l.type)).toEqual(['passphrase', 'recovery', 'district']);
    expect((await V.unlock(V.lock(study, withKey.session), district.secretKey)).via).toBe('district');
    expect((await V.create(PASS)).session.locks.map(l => l.type)).toEqual(['passphrase', 'recovery']);
    await expect(V.unlock(V.lock(study, withKey.session), Q.generateKeyPair('Other').secretKey)).rejects.toMatchObject({ code: 'wrong_secret' });
    await expect(V.create(PASS, { districtKey: 'not-a-key' })).rejects.toMatchObject({ code: 'district_key' });
  });
  it('refuses wrong secrets, short passphrases and changed files', async () => {
    const made = await V.create(PASS);
    const text = JSON.stringify(V.lock(study, made.session));
    await expect(V.unlock(JSON.parse(text), 'maple river window eight')).rejects.toMatchObject({ code: 'wrong_secret' });
    await expect(V.unlock(JSON.parse(text), V.newRecoveryCode())).rejects.toMatchObject({ code: 'wrong_secret' });
    await expect(V.create('short')).rejects.toMatchObject({ code: 'short' });
    const bad = JSON.parse(text);
    bad.data = bad.data.slice(0, -4) + (bad.data.endsWith('AAAA') ? 'BBBB' : 'AAAA');
    await expect(V.unlock(bad, made.recoveryCode)).rejects.toMatchObject({ code: 'damaged' });
  });
  it('lets Verify saved copy open only this tab\'s own study without asking again', async () => {
    const a = await V.create(PASS), b = await V.create('another long passphrase here');
    const v = V.lock(study, a.session);
    expect(V.openWithSession(v, a.session).file).toEqual(study);
    expect(V.openWithSession(v, b.session)).toBe(null);
  });
  it('protects every recovery slot and uses a different key and nonce on every save', async () => {
    const made = await V.create(PASS, { districtKey: Q.generateKeyPair('Test only').publicKey });
    const a = V.lock(study, made.session), b = V.lock(study, made.session);
    expect(a.salt).not.toBe(b.salt);
    expect(a.nonce).not.toBe(b.nonce);
    expect(a.data).not.toBe(b.data);
    a.locks.pop();
    await expect(V.unlock(a, made.recoveryCode)).rejects.toMatchObject({ code: 'damaged' });
    expect(V.openWithSession(a, made.session)).toBeNull();
    b.locks[0].box = b.locks[1].box;
    await expect(V.unlock(b, made.recoveryCode)).rejects.toMatchObject({ code: 'damaged' });
  });
  it('bounds the work for untrusted files and rejects unusable district public keys', async () => {
    const made = await V.create(PASS);
    for (const change of [
      v => { v.locks[0].rounds = 3000000; },
      v => { v.locks.push(...v.locks); },
      v => { v.locks[0].nonce += ' '; },
      v => { v.locks[1].kdf = 'unknown'; },
      v => { v.locks[0].salt = v.locks[0].salt.repeat(1000); },
    ]) {
      const v = V.lock(study, made.session);
      change(v);
      await expect(V.unlock(v, PASS)).rejects.toMatchObject({ code: 'damaged' });
    }
    const lowOrder = new Uint8Array(32);
    lowOrder[0] = 1;
    await expect(V.create(PASS, { districtKey: 'AFPK1.' + Q.toBase64Url(lowOrder) })).rejects.toMatchObject({ code: 'district_key' });
  });
  it('loads on the RTI page, which saves real studies locked and keeps rehearsals readable', () => {
    const html = fs.readFileSync('packets-rti.html', 'utf8'), js = fs.readFileSync('packets-rti.js', 'utf8');
    const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
    expect(scripts.indexOf('packets_qr_crypto.js')).toBeLessThan(scripts.indexOf('packets_rti_vault.js'));
    expect(scripts.indexOf('packets_rti_vault.js')).toBeLessThan(scripts.indexOf('packets-rti.js'));
    expect(html).toContain('name="alloflow-rti-district-key" content=""');
    expect(js).toContain('V.lock(file, lockSession)');
    expect(js).toContain('c.rehearsal ? file');
    for (const f of ['packets_rti_vault.js', 'packets-rti.js', 'packets-rti.html', 'packets-rti.css']) {
      expect(fs.readFileSync('desktop/web-app/public/' + f, 'utf8')).toBe(fs.readFileSync(f, 'utf8'));
    }
  });
});
