#!/usr/bin/env node
'use strict';

// Generates a local, gitignored copy of AlloFlowANTI.txt whose CDN module URLs
// point at the Cloudflare Pages branch preview for `staging`
// (https://staging.alloflow-cdn.pages.dev/) instead of production `main`.
// Paste the resulting staging_AlloFlowANTI.txt into a private Gemini Canvas
// chat to test staging features without affecting live users on main.

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'AlloFlowANTI.txt');
const OUT = path.join(ROOT, 'staging_AlloFlowANTI.txt');

const branchArg = process.argv.find((a) => a.startsWith('--branch='));
const branch = (branchArg ? branchArg.slice('--branch='.length) : 'staging')
  .trim()
  .toLowerCase()
  .replace(/[^a-z0-9-]/g, '-');
if (!branch) throw new Error('Branch name cannot be empty.');

const previewHost = `https://${branch}.alloflow-cdn.pages.dev/`;
const source = fs.readFileSync(SRC, 'utf8');
const pattern = /https:\/\/alloflow-cdn\.pages\.dev\//g;
const matches = source.match(pattern) || [];
const rewritten = source.replace(pattern, previewHost);

fs.writeFileSync(OUT, rewritten, 'utf8');
console.log(`Wrote ${path.basename(OUT)} (${matches.length} CDN URLs pointed to ${previewHost})`);
console.log('Paste staging_AlloFlowANTI.txt into a private Gemini Canvas chat to test safely.');
