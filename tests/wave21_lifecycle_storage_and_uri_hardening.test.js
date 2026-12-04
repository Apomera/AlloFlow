import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();

function getSourceFiles() {
  return fs.readdirSync(ROOT).filter((f) =>
    /_source\.jsx$/.test(f) &&
    f !== 'doc_pipeline_source.jsx' &&
    f !== 'view_pdf_audit_source.jsx' &&
    !/^word_sounds_/.test(f)
  );
}

function isInsideTry(lines, i) {
  if (/\btry\s*\{/.test(lines[i])) return true;
  let depth = 0;
  for (let j = i - 1; j >= Math.max(0, i - 60); j--) {
    const l = lines[j];
    for (let k = l.length - 1; k >= 0; k--) {
      if (l[k] === '}') depth++;
      else if (l[k] === '{') {
        if (depth === 0) {
          if (/\btry\s*$/.test(l.slice(0, k))) return true;
        } else {
          depth--;
        }
      }
    }
  }
  return false;
}

describe('Wave 21: Mic stream lifecycle, Tour TTS Blob revocation, restricted-storage resilience & URI decoding', () => {
  it('handles malformed percent-escapes in compiled test_prep_hub_module.js testPrepReferencePageLabel without throwing URIError', () => {
    const compiled = fs.readFileSync(path.join(ROOT, 'test_prep_hub_module.js'), 'utf8');
    const startIdx = compiled.indexOf('function testPrepReferencePageLabel(');
    const endIdx = compiled.indexOf('function testPrepDescribeReference(');
    expect(startIdx).toBeGreaterThan(-1);
    expect(endIdx).toBeGreaterThan(startIdx);

    const fn = vm.runInNewContext(compiled.slice(startIdx, endIdx) + '\ntestPrepReferencePageLabel;', {});
    const malformedUrl = { pathname: '/articles/study-%E0%A4%A-guide-%ZZ.html' };
    expect(() => fn(malformedUrl)).not.toThrow();
    const label = fn(malformedUrl);
    expect(typeof label).toBe('string');
    expect(label.length).toBeGreaterThan(0);

    expect(fn({ pathname: '/resources/reading-comprehension_guide.pdf' })).toBe('Reading Comprehension Guide');
  });

  it('survives restricted localStorage SecurityError and strips tokens + __proto__ in compiled admin_hub_module.js _adminHubCollectBackup', () => {
    const compiled = fs.readFileSync(path.join(ROOT, 'admin_hub_module.js'), 'utf8');
    const startIdx = compiled.indexOf('function _adminHubCollectBackup(');
    expect(startIdx).toBeGreaterThan(-1);
    const slice = compiled.slice(startIdx, startIdx + 2200);
    const fnEnd = slice.indexOf('\n}\n') + 2;
    expect(fnEnd).toBeGreaterThan(50);
    const fnBody = slice.slice(0, fnEnd);

    // 1. Restricted storage throwing SecurityError must return empty backup cleanly
    const throwingStorage = {
      get length() { throw new DOMException('Access denied', 'SecurityError'); },
      key() { throw new DOMException('Access denied', 'SecurityError'); },
      getItem() { throw new DOMException('Access denied', 'SecurityError'); },
    };
    const collectBlocked = vm.runInNewContext(
      `var ADMIN_HUB_BACKUP_FORMAT = 'alloflow-admin-backup-v1';
       function _adminHubVaultInfo() { return { active: false }; }
       function _adminHubKeyAllowed() { return true; }
       function _adminHubVaultFeatureFor() { return null; }
       function _adminHubEvalInSampleMode() { return false; }
       ${fnBody}
       _adminHubCollectBackup;`,
      { localStorage: throwingStorage }
    );
    const emptyBackup = collectBlocked();
    expect(emptyBackup.keyCount).toBe(0);
    expect(emptyBackup.keys).toEqual({});

    // 2. allo_wcop_delivery_v1 strips secrets and prototype-pollution keys
    const store = new Map([
      ['allo_wcop_delivery_v1', '{"token":"secret1","wr_admin_token":"secret2","__proto__":{"w21AdminPolluted":true},"endpoint":"https://ok.test"}'],
    ]);
    const fakeStorage = {
      get length() { return store.size; },
      key(i) { return Array.from(store.keys())[i] || null; },
      getItem(k) { return store.has(k) ? store.get(k) : null; },
    };
    const collectNormal = vm.runInNewContext(
      `var ADMIN_HUB_BACKUP_FORMAT = 'alloflow-admin-backup-v1';
       function _adminHubVaultInfo() { return { active: false }; }
       function _adminHubKeyAllowed() { return true; }
       function _adminHubVaultFeatureFor() { return null; }
       function _adminHubEvalInSampleMode() { return false; }
       ${fnBody}
       _adminHubCollectBackup;`,
      { localStorage: fakeStorage }
    );
    const backup = collectNormal();
    expect(backup.keyCount).toBe(1);
    const saved = JSON.parse(backup.keys.allo_wcop_delivery_v1);
    expect(saved.endpoint).toBe('https://ok.test');
    expect(saved.token).toBeUndefined();
    expect(saved.wr_admin_token).toBeUndefined();
    expect(Object.prototype.hasOwnProperty.call(saved, '__proto__')).toBe(false);
    expect(({}).w21AdminPolluted).toBeUndefined();
  });

  it('verifies compiled story_forge_module.js stops getUserMedia tracks on error and guards async close/race conditions', () => {
    const compiled = fs.readFileSync(path.join(ROOT, 'story_forge_module.js'), 'utf8');
    // useAudioRecorder inline fallback
    expect(compiled).toMatch(/recordReqRef\.current\s*!==\s*reqId/);
    expect(compiled).toMatch(/stream\?\.(?:getTracks)\?\.\(\)\.forEach/);
    // startFluencyReading race + catch + close cleanup
    expect(compiled).toMatch(/fluencyReqRef\.current\s*!==\s*reqId/);
    expect(compiled).toMatch(/fluencyReqRef\.current\s*\+=\s*1/);
  });

  it('verifies compiled view_misc_panels_module.js revokes tour TTS Blob URLs on overwrite, audio.onerror, and play() failure', () => {
    const compiled = fs.readFileSync(path.join(ROOT, 'view_misc_panels_module.js'), 'utf8');
    const idx = compiled.indexOf('releaseCurrentBlobUrl');
    expect(idx).toBeGreaterThan(-1);
    const windowSlice = compiled.slice(idx, idx + 2000);
    expect(windowSlice).toMatch(/URL\.revokeObjectURL\(ttsUrlRef\.current\)/);
    expect(windowSlice).toMatch(/audio\.onerror[\s\S]*releaseCurrentBlobUrl\(\)/);
    expect(windowSlice).toMatch(/catch\s*\(_\)\s*\{[\s\S]*URL\.revokeObjectURL\(ttsUrlRef\.current\)/);
  });

  it('workspace gate: enforces zero wildcard postMessage(..., "*") across *_source.jsx', () => {
    const hits = [];
    for (const f of getSourceFiles()) {
      const lines = fs.readFileSync(path.join(ROOT, f), 'utf8').split(/\r?\n/);
      lines.forEach((line, i) => {
        if (/^\s*\/\//.test(line)) return;
        if (/\.postMessage\s*\([^)]*,\s*['"]\*['"]\s*\)/.test(line)) {
          hits.push(`${f}:${i + 1}: ${line.trim()}`);
        }
      });
    }
    expect(hits).toEqual([]);
  });

  it('workspace gate: enforces zero unguarded decodeURIComponent(...) calls outside try/catch across *_source.jsx', () => {
    const hits = [];
    for (const f of getSourceFiles()) {
      const lines = fs.readFileSync(path.join(ROOT, f), 'utf8').split(/\r?\n/);
      lines.forEach((line, i) => {
        if (/^\s*\/\//.test(line)) return;
        if (/\bdecodeURIComponent\s*\(/.test(line) && !isInsideTry(lines, i)) {
          hits.push(`${f}:${i + 1}: ${line.trim()}`);
        }
      });
    }
    expect(hits).toEqual([]);
  });

  it('workspace gate: enforces zero JSX role="dialog"/role="alertdialog" elements missing accessible name and zero standalone HTML <a target="_blank"> missing noopener', () => {
    const dialogMissing = [];
    for (const f of getSourceFiles()) {
      const lines = fs.readFileSync(path.join(ROOT, f), 'utf8').split(/\r?\n/);
      lines.forEach((line, i) => {
        if (/^\s*\/\//.test(line)) return;
        if (/<[a-zA-Z][^>]*\brole\s*=\s*["'](?:alert)?dialog["']/.test(line) || /^\s*role\s*=\s*["'](?:alert)?dialog["']/.test(line)) {
          const ctx = lines.slice(Math.max(0, i - 4), Math.min(lines.length, i + 12)).join(' ');
          if (!/aria-label(?:ledby)?\s*=/.test(ctx)) {
            dialogMissing.push(`${f}:${i + 1}`);
          }
        }
      });
    }
    expect(dialogMissing).toEqual([]);

    const htmlMissing = [];
    for (const dir of ['.', 'it_coach', 'whiteboard', 'pdf_validator', 'docs']) {
      const fullDir = path.join(ROOT, dir);
      if (!fs.existsSync(fullDir)) continue;
      for (const name of fs.readdirSync(fullDir)) {
        if (!/\.html$/i.test(name)) continue;
        const p = path.join(fullDir, name);
        if (!fs.statSync(p).isFile()) continue;
        const lines = fs.readFileSync(p, 'utf8').split(/\r?\n/);
        lines.forEach((line, i) => {
          if (/<a\b[^>]*target\s*=\s*["']_blank["']/.test(line)) {
            const ctx = lines.slice(i, Math.min(lines.length, i + 4)).join(' ');
            if (!/noopener/.test(ctx)) htmlMissing.push(`${dir}/${name}:${i + 1}`);
          }
        });
      }
    }
    expect(htmlMissing).toEqual([]);
  });
});
