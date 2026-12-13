#!/usr/bin/env node
// Makes a district recovery key pair for locked RTI studies. Run it once, offline, on a district IT machine:
//   node dev-tools/make_rti_district_key.cjs "District RTI"
// Put the public key (AFPK1...) in the alloflow-rti-district-key meta tag of packets-rti.html in the district's own
// copy. Keep the secret key (AFSK1...) in the district password manager. It opens every study saved on that copy, so
// treat it like the master key to those records. Nothing is sent anywhere and nothing is written to disk.
'use strict';
if (!globalThis.crypto) globalThis.crypto = require('node:crypto').webcrypto;
const Q = require('../packets_qr_crypto.js');
const pair = Q.generateKeyPair(process.argv[2] || 'District RTI recovery');
console.log('Public key (goes in the page):\n' + pair.publicKey + '\n');
console.log('Secret key (district password manager only):\n' + pair.secretKey + '\n');
console.log('Fingerprint: ' + pair.fingerprint);
