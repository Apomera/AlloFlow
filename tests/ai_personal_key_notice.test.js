// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';

const ROOT = process.cwd();
const sha256 = (rel) => createHash('sha256').update(readFileSync(resolve(ROOT, rel))).digest('hex');

const EXPECTED_NOTICE =
  "Your key is for your own use. Students should use AI through your school's Gemini, with your district's approval.";

describe('Priority 3.2: personal AI key notice in AI Backend Settings', () => {
  it('registers ai_backend.personal_key_notice identically in ui_strings.js and ui_strings_core.js and keeps 4-way mirrors in sync', () => {
    for (const file of ['ui_strings.js', 'ui_strings_core.js']) {
      const bank = JSON.parse(readFileSync(resolve(ROOT, file), 'utf8'));
      expect(bank.ai_backend?.personal_key_notice).toBe(EXPECTED_NOTICE);
      const expectedHash = sha256(file);
      const tracked = [file, `desktop/web-app/public/${file}`];
      const localBuilds = ['desktop/web-app/build', 'desktop/app-build']
        .filter((dir) => existsSync(resolve(ROOT, dir)))
        .map((dir) => `${dir}/${file}`);
      for (const rel of [...tracked, ...localBuilds]) {
        expect(existsSync(resolve(ROOT, rel)), `${rel} exists`).toBe(true);
        expect(sha256(rel), `${rel} matches root`).toBe(expectedHash);
      }
    }
  });

  it('places the personal-key notice right beside #ai-backend-apikey in both source and built view_misc_modals', () => {
    for (const file of ['view_misc_modals_source.jsx', 'view_misc_modals_module.js']) {
      const src = readFileSync(resolve(ROOT, file), 'utf8');
      const noticeIdx = src.indexOf('ai_backend.personal_key_notice');
      const inputIdx = src.indexOf('id: "ai-backend-apikey"') !== -1
        ? src.indexOf('id: "ai-backend-apikey"')
        : src.indexOf('id="ai-backend-apikey"');
      expect(noticeIdx, `${file} has personal_key_notice key`).toBeGreaterThan(-1);
      expect(src, `${file} contains exact notice wording`).toContain(EXPECTED_NOTICE);
      expect(inputIdx, `${file} has #ai-backend-apikey input`).toBeGreaterThan(-1);
      expect(Math.abs(inputIdx - noticeIdx), `${file} keeps notice adjacent to API key input`).toBeLessThan(600);
    }
  });
});
