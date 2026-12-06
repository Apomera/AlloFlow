#!/usr/bin/env node
/**
 * Post-Quantum Release Checksum Signer & Verifier (FIPS 204 ML-DSA-65).
 *
 * Uses Node 24's built-in OpenSSL 3.5+ ML-DSA-65 support (zero external deps)
 * to produce and verify detached post-quantum signatures over release checksum
 * manifests (e.g., desktop/dist/SHA256SUMS-windows.txt) alongside platform
 * Authenticode / macOS notarization signatures.
 *
 * Usage:
 *   node dev-tools/pqc_release_sign.cjs keygen
 *   node dev-tools/pqc_release_sign.cjs sign <file> --key-env=ALLOFLOW_PQ_RELEASE_PRIVATE_KEY [--out=<sigFile>]
 *   node dev-tools/pqc_release_sign.cjs verify <file> --sig=<sigFile> --pub=<pubPemOrSpkiB64File>
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ALG = 'ml-dsa-65';
const SIG_HEADER = '-----BEGIN ALLOFLOW ML-DSA-65 SIGNATURE-----';
const SIG_FOOTER = '-----END ALLOFLOW ML-DSA-65 SIGNATURE-----';

function parseKey(raw, kind) {
  const text = String(raw || '').trim();
  if (!text) throw new Error('Missing ' + kind + ' key material.');
  if (text.includes('-----BEGIN ')) {
    return kind === 'private' ? crypto.createPrivateKey(text) : crypto.createPublicKey(text);
  }
  const der = Buffer.from(text, 'base64');
  return kind === 'private'
    ? crypto.createPrivateKey({ key: der, format: 'der', type: 'pkcs8' })
    : crypto.createPublicKey({ key: der, format: 'der', type: 'spki' });
}

function generateKeyPair() {
  const { publicKey, privateKey } = crypto.generateKeyPairSync(ALG);
  return {
    alg: 'ML-DSA-65',
    publicKeySpkiB64: publicKey.export({ format: 'der', type: 'spki' }).toString('base64'),
    privateKeyPkcs8B64: privateKey.export({ format: 'der', type: 'pkcs8' }).toString('base64'),
    publicKeyPem: publicKey.export({ format: 'pem', type: 'spki' }),
    privateKeyPem: privateKey.export({ format: 'pem', type: 'pkcs8' }),
  };
}

function signBytes(data, rawPrivateKey) {
  const key = parseKey(rawPrivateKey, 'private');
  if (key.asymmetricKeyType !== ALG) {
    throw new Error('Expected an ' + ALG + ' private key, got ' + key.asymmetricKeyType + '.');
  }
  const sig = crypto.sign(null, Buffer.isBuffer(data) ? data : Buffer.from(data), key);
  const b64 = sig.toString('base64').replace(/.{1,64}/g, '$&\n').trim();
  return SIG_HEADER + '\n' + b64 + '\n' + SIG_FOOTER + '\n';
}

function verifyBytes(data, sigText, rawPublicKey) {
  const text = String(sigText || '').trim();
  if (!text.startsWith(SIG_HEADER) || !text.endsWith(SIG_FOOTER)) return false;
  const inner = text.slice(SIG_HEADER.length, text.length - SIG_FOOTER.length).replace(/\s+/g, '');
  if (!inner || inner.length > 8000 || !/^[A-Za-z0-9+/]+=*$/.test(inner)) return false;
  const sigBuf = Buffer.from(inner, 'base64');
  const key = parseKey(rawPublicKey, 'public');
  if (key.asymmetricKeyType !== ALG) return false;
  return crypto.verify(null, Buffer.isBuffer(data) ? data : Buffer.from(data), key, sigBuf);
}

function argVal(argv, prefix) {
  const hit = argv.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : '';
}

function main(argv) {
  const cmd = argv[0];
  if (cmd === 'keygen') {
    const kp = generateKeyPair();
    console.log(JSON.stringify({
      alg: kp.alg,
      publicKeySpkiB64: kp.publicKeySpkiB64,
      privateKeyPkcs8B64: kp.privateKeyPkcs8B64,
    }, null, 2));
    return 0;
  }
  if (cmd === 'sign') {
    const file = argv[1];
    if (!file) throw new Error('Usage: sign <file> --key-env=<ENV_VAR> [--out=<sigFile>]');
    const keyEnv = argVal(argv, '--key-env=');
    const keyFile = argVal(argv, '--key-file=');
    const rawKey = keyEnv ? process.env[keyEnv] : (keyFile ? fs.readFileSync(keyFile, 'utf8') : '');
    if (!rawKey) throw new Error('No private key supplied via --key-env or --key-file.');
    const outPath = argVal(argv, '--out=') || (file + '.mldsa65.sig');
    const data = fs.readFileSync(path.resolve(file));
    const armored = signBytes(data, rawKey);
    fs.writeFileSync(path.resolve(outPath), armored, 'utf8');
    console.log('[PQC] Signed ' + file + ' -> ' + outPath + ' (ML-DSA-65)');
    return 0;
  }
  if (cmd === 'verify') {
    const file = argv[1];
    const sigFile = argVal(argv, '--sig=') || (file ? file + '.mldsa65.sig' : '');
    const pubFile = argVal(argv, '--pub=');
    const pubEnv = argVal(argv, '--pub-env=');
    if (!file || !sigFile || (!pubFile && !pubEnv)) {
      throw new Error('Usage: verify <file> --sig=<sigFile> (--pub=<pubFile> | --pub-env=<ENV_VAR>)');
    }
    const rawPub = pubEnv ? process.env[pubEnv] : fs.readFileSync(path.resolve(pubFile), 'utf8');
    const ok = verifyBytes(fs.readFileSync(path.resolve(file)), fs.readFileSync(path.resolve(sigFile), 'utf8'), rawPub);
    if (!ok) {
      console.error('[PQC] INVALID ML-DSA-65 signature for ' + file);
      return 1;
    }
    console.log('[PQC] Verified ML-DSA-65 signature for ' + file);
    return 0;
  }
  console.error('Usage: node dev-tools/pqc_release_sign.cjs <keygen|sign|verify> ...');
  return 2;
}

if (require.main === module) {
  try { process.exitCode = main(process.argv.slice(2)); }
  catch (err) { console.error('[PQC]', err.message); process.exitCode = 1; }
}

module.exports = { ALG, generateKeyPair, signBytes, verifyBytes };
