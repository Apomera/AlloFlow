// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const { math: mathReadings } = require('../dev-tools/pae-study/question_readings.cjs');
const studyHtmlPath = path.join(ROOT, 'dev-tools', 'pae-study', 'study.html');
const studyJsPath = path.join(ROOT, 'dev-tools', 'pae-study', 'study.js');
const manifestPath = path.join(ROOT, 'pae_bridge_audio', 'manifest.json');
const audioBuilder = require('../dev-tools/build_pae_bridge_audio.cjs');

function decodeHtmlEntities(raw) {
  return String(raw || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&ldquo;/g, '\u201c')
    .replace(/&rdquo;/g, '\u201d')
    .replace(/&lsquo;/g, '\u2018')
    .replace(/&rsquo;/g, '\u2019')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/\s+/g, ' ')
    .trim();
}

function collectPhase24Specs() {
  const mathSpecs = Object.entries(mathReadings || {}).map(([qId, pair]) => ({
    id: `math-read-${qId}`,
    category: 'library-math-reading',
    text: Array.isArray(pair) ? String(pair[1] || '').trim() : '',
  }));

  const studyHtml = fs.readFileSync(studyHtmlPath, 'utf8');
  const shelfMatch = /<section[^>]*class="[^"]*\bjob-shelf\b[^"]*"[^>]*>([\s\S]*?)<\/section>/i.exec(studyHtml);
  if (!shelfMatch) throw new Error('Could not find .job-shelf section in study.html');
  const blocks = shelfMatch[1].split(/<details\s+class="job-task">/i).slice(1);
  const jobTaskSpecs = [];
  blocks.forEach((block, idx) => {
    const paragraphs = [...block.matchAll(/<p>([\s\S]*?)<\/p>/gi)].map((m) => decodeHtmlEntities(m[1]));
    const pad2 = String(idx + 1).padStart(2, '0');
    jobTaskSpecs.push({
      id: `job-task-${pad2}-q`,
      category: 'library-job-task',
      text: paragraphs[0] || '',
    });
    jobTaskSpecs.push({
      id: `job-task-${pad2}-a`,
      category: 'library-job-task',
      text: paragraphs[1] || '',
    });
  });

  return { mathSpecs, jobTaskSpecs };
}

describe('Phase 24 final English studio audio (Math in words + Career job tasks)', () => {
  it('registers exact ID/file/category/text parity for all 34 Math in words and 14 Career job-task clips (3,700 total)', () => {
    const { mathSpecs, jobTaskSpecs } = collectPhase24Specs();
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const catalog = audioBuilder.buildClipCatalog();

    expect(mathSpecs).toHaveLength(34);
    expect(jobTaskSpecs).toHaveLength(14);
    expect(catalog.length).toBeGreaterThanOrEqual(3700);
    expect(Object.keys(manifest.clips).length).toBe(catalog.length);

    const all48 = [...mathSpecs, ...jobTaskSpecs];
    expect(all48).toHaveLength(48);
    expect(new Set(all48.map((c) => c.id)).size).toBe(48);

    const catalogById = new Map(catalog.map((c) => [c.id, c]));
    for (const spec of all48) {
      const cat = catalogById.get(spec.id);
      const entry = manifest.clips[spec.id];
      expect(cat, `Missing catalog entry ${spec.id}`).toBeTruthy();
      expect(entry, `Missing manifest entry ${spec.id}`).toBeTruthy();
      expect(entry.file).toBe(`${spec.id}.mp3`);
      expect(entry.lang).toBe('en');
      expect(entry.core).toBe(0);
      expect(entry.category).toBe(spec.category);
      expect(cat.text).toBe(spec.text);
      expect(entry.text).toBe(spec.text);
    }

    const studyJs = fs.readFileSync(studyJsPath, 'utf8');
    expect(studyJs).toContain('./pae_bridge_audio/math-read-');
    expect(studyJs).toContain('./pae_bridge_audio/job-task-');
  });

  it('verifies all 48 Phase 24 MP3 files exist on disk, match manifest SHA-256/bytes, and are mirrored across all 3 desktop trees', () => {
    const { mathSpecs, jobTaskSpecs } = collectPhase24Specs();
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const all48 = [...mathSpecs, ...jobTaskSpecs];

    const mirrorDirs = [
      path.join(ROOT, 'desktop', 'web-app', 'public', 'pae_bridge_audio'),
      path.join(ROOT, 'desktop', 'web-app', 'build', 'pae_bridge_audio'),
      path.join(ROOT, 'desktop', 'app-build', 'pae_bridge_audio'),
    ];
    for (const dir of mirrorDirs) {
      expect(fs.existsSync(dir), `Missing mirror directory ${dir}`).toBe(true);
    }

    for (const spec of all48) {
      const entry = manifest.clips[spec.id];
      expect(entry, `Missing manifest clip ${spec.id}`).toBeTruthy();
      expect(entry.bytes).toBeGreaterThan(1024);

      const filePath = path.join(ROOT, 'pae_bridge_audio', entry.file);
      expect(fs.existsSync(filePath), `Missing MP3 ${entry.file}`).toBe(true);
      const buf = fs.readFileSync(filePath);
      expect(buf.length).toBe(entry.bytes);
      expect(audioBuilder.isValidMp3Buffer(buf)).toBe(true);
      const sha = crypto.createHash('sha256').update(buf).digest('hex');
      expect(sha).toBe(entry.sha256);

      for (const dir of mirrorDirs) {
        const mirrorPath = path.join(dir, entry.file);
        expect(fs.existsSync(mirrorPath), `Missing mirrored clip ${mirrorPath}`).toBe(true);
        const mBuf = fs.readFileSync(mirrorPath);
        expect(mBuf.length).toBe(buf.length);
        expect(crypto.createHash('sha256').update(mBuf).digest('hex')).toBe(sha);
      }
    }
  });
});
