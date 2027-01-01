// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const ppsPath = path.join(ROOT, 'dev-tools', 'pae-study', 'pps_parent_bridge.json');
const storiesPath = path.join(ROOT, 'dev-tools', 'pae-study', 'read_along_stories.json');
const manifestPath = path.join(ROOT, 'pae_bridge_audio', 'manifest.json');
const audioBuilder = require('../dev-tools/build_pae_bridge_audio.cjs');

describe('Phase 21 PPS Parent Bridge expansion & 83 studio audio clips', () => {
  it('expands pps_parent_bridge.json to 6 Campus Portal tasks and 5 Classroom Messaging scenarios with clean schema and zero PII', () => {
    const raw = fs.readFileSync(ppsPath, 'utf8');
    expect(raw).not.toMatch(/https?:\/\//i);
    expect(raw).not.toMatch(/localStorage|sessionStorage|indexedDB|document\.cookie|\.innerHTML\b/i);

    const pps = JSON.parse(raw);
    expect(pps.campusPortal.tasks).toHaveLength(6);
    expect(pps.classroomMessaging.scenarios).toHaveLength(5);

    const portalIds = pps.campusPortal.tasks.map((t) => t.id);
    expect(portalIds).toEqual([
      'pps-campus-01',
      'pps-campus-02',
      'pps-campus-03',
      'pps-campus-04',
      'portal-snow-day',
      'portal-bus-pass',
    ]);

    const msgIds = pps.classroomMessaging.scenarios.map((s) => s.id);
    expect(msgIds).toEqual([
      'pps-msg-01',
      'pps-msg-02',
      'pps-msg-03',
      'msg-lunch-nurse',
      'msg-conference-interpreter',
    ]);

    const seenIds = new Set();
    for (const item of [...pps.campusPortal.tasks, ...pps.classroomMessaging.scenarios]) {
      expect(seenIds.has(item.id)).toBe(false);
      seenIds.add(item.id);
      expect(typeof item.prompt).toBe('string');
      expect(item.prompt.trim().length).toBeGreaterThan(20);
      expect(Array.isArray(item.choices)).toBe(true);
      expect(item.choices).toHaveLength(4);
      expect(new Set(item.choices).size).toBe(4);
      expect(Number.isInteger(item.answerIndex)).toBe(true);
      expect(item.answerIndex).toBeGreaterThanOrEqual(0);
      expect(item.answerIndex).toBeLessThanOrEqual(3);
      expect(typeof item.rationale).toBe('string');
      expect(item.rationale.trim().length).toBeGreaterThan(20);
      expect(Array.isArray(item.choiceRationales)).toBe(true);
      expect(item.choiceRationales).toHaveLength(4);
      for (const cr of item.choiceRationales) {
        expect(typeof cr).toBe('string');
        expect(cr.trim().length).toBeGreaterThan(20);
      }
    }
    for (const sc of pps.classroomMessaging.scenarios) {
      expect(typeof sc.context).toBe('string');
      expect(sc.context.trim().length).toBeGreaterThan(5);
      expect(typeof sc.teacherNote).toBe('string');
      expect(sc.teacherNote.trim().length).toBeGreaterThan(30);
    }
  });

  it('registers and verifies all 83 Phase 21 studio clips (72 per-sentence read-along + 11 PPS parent) in manifest, disk, and 3 desktop mirrors', () => {
    const stories = JSON.parse(fs.readFileSync(storiesPath, 'utf8')).stories;
    const pps = JSON.parse(fs.readFileSync(ppsPath, 'utf8'));
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const catalog = audioBuilder.buildClipCatalog();

    expect(catalog.length).toBeGreaterThanOrEqual(3317);
    expect(Object.keys(manifest.clips).length).toBe(catalog.length);

    const expectedIds = [];
    for (const story of stories) {
      expect(story.id.startsWith('story-')).toBe(true);
      story.sentences.forEach((_, idx) => {
        expectedIds.push(`${story.id}-s${idx + 1}`);
      });
    }
    expect(expectedIds).toHaveLength(72);

    for (let i = 1; i <= pps.campusPortal.tasks.length; i += 1) {
      expectedIds.push(`pps-portal-${i}`);
    }
    for (let i = 1; i <= pps.classroomMessaging.scenarios.length; i += 1) {
      expectedIds.push(`pps-msg-${i}`);
    }
    expect(expectedIds).toHaveLength(83);

    const mirrorDirs = [
      path.join(ROOT, 'desktop', 'web-app', 'public', 'pae_bridge_audio'),
      path.join(ROOT, 'desktop', 'web-app', 'build', 'pae_bridge_audio'),
      path.join(ROOT, 'desktop', 'app-build', 'pae_bridge_audio'),
    ];

    for (const id of expectedIds) {
      const entry = manifest.clips[id];
      expect(entry, `Missing manifest clip ${id}`).toBeTruthy();
      expect(entry.file).toBe(`${id}.mp3`);
      expect(entry.lang).toBe('en');
      expect(entry.core).toBe(0);
      expect(entry.bytes).toBeGreaterThan(1024);

      const filePath = path.join(ROOT, 'pae_bridge_audio', entry.file);
      expect(fs.existsSync(filePath), `Missing MP3 ${entry.file}`).toBe(true);
      const buf = fs.readFileSync(filePath);
      expect(buf.length).toBe(entry.bytes);
      expect(audioBuilder.isValidMp3Buffer(buf)).toBe(true);
      const sha = crypto.createHash('sha256').update(buf).digest('hex');
      expect(sha).toBe(entry.sha256);

      for (const dir of mirrorDirs) {
        if (!fs.existsSync(dir)) continue;
        const mirrorPath = path.join(dir, entry.file);
        expect(fs.existsSync(mirrorPath), `Missing mirrored clip ${mirrorPath}`).toBe(true);
        const mBuf = fs.readFileSync(mirrorPath);
        expect(mBuf.length).toBe(buf.length);
        expect(crypto.createHash('sha256').update(mBuf).digest('hex')).toBe(sha);
      }
    }
  });
});
