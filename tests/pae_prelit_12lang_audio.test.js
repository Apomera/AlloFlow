// @vitest-environment node
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const root = resolve(import.meta.dirname, '..');

const {
  buildClipCatalog,
  SCHEMA,
  EXPECTED_LANGUAGES,
  EXPECTED_LANG_COUNT,
  EXPECTED_SIGHT_COUNT,
  EXPECTED_SIGN_COUNT,
  EXPECTED_ITEM_COUNT,
  EXPECTED_CLIP_COUNT,
  MODEL,
  BITRATE,
} = require(resolve(root, 'dev-tools/build_pae_prelit_audio.cjs'));

const prelitPath = resolve(root, 'dev-tools/pae-study/preliterate_phonics.json');
const i18nPath = resolve(root, 'dev-tools/pae-study/ui_i18n.json');
const manifestPath = resolve(root, 'pae_prelit_audio/manifest.json');

const prelitData = JSON.parse(readFileSync(prelitPath, 'utf8'));
const i18nData = JSON.parse(readFileSync(i18nPath, 'utf8'));

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

function isValidMp3Buffer(buf) {
  if (!Buffer.isBuffer(buf) || buf.length <= 1024) return false;
  if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) return true;
  if (buf.length > 10 && buf.toString('ascii', 0, 3) === 'ID3') return true;
  return false;
}

describe('PAE v4 Pre-Literate / SLIFE 12-Language Audio-By-Ear Bank', () => {
  it('covers all 16 PAE languages (English base + 15 translated languages, including the 11 PPS prelit-audio bank languages) across all 30 sight words and 18 survival signs', () => {
    const allSixteen = i18nData.order;
    expect(allSixteen).toEqual(['en', 'fr', 'pt', 'es', 'ar', 'so', 'sw', 'ht', 'vi', 'zh', 'ln', 'rw', 'km', 'rn', 'ps', 'fa']);
    const nonEnglishFifteen = allSixteen.filter((code) => code !== 'en');
    expect(nonEnglishFifteen).toHaveLength(15);

    expect(prelitData.translationLanguages).toEqual(nonEnglishFifteen);
    expect(EXPECTED_LANGUAGES).toHaveLength(EXPECTED_LANG_COUNT);
    for (const code of EXPECTED_LANGUAGES) {
      expect(prelitData.translationLanguages).toContain(code);
    }
    expect(prelitData.alphabet).toHaveLength(26);
    expect(prelitData.sightWords).toHaveLength(EXPECTED_SIGHT_COUNT);
    expect(prelitData.survivalSigns).toHaveLength(EXPECTED_SIGN_COUNT);
    expect(prelitData.audioMatchDrills).toHaveLength(12);

    // 86 unique English audioIds preserved for existing PAE studio audio bank compatibility
    const enAudioIds = new Set([
      ...prelitData.alphabet.map((a) => a.audioId),
      ...prelitData.sightWords.map((w) => w.audioId),
      ...prelitData.survivalSigns.map((s) => s.audioId),
      ...prelitData.audioMatchDrills.map((d) => d.audioId),
    ]);
    expect(enAudioIds.size).toBe(86);

    // Every sight word and every survival sign has non-empty English base + all 15 non-English translations
    for (const w of prelitData.sightWords) {
      expect(typeof w.word).toBe('string');
      expect(w.word.trim().length).toBeGreaterThan(0);
      expect(w.translations && typeof w.translations === 'object').toBe(true);
      for (const lang of nonEnglishFifteen) {
        expect(typeof w.translations[lang], `sightWord ${w.id} (${lang})`).toBe('string');
        expect(w.translations[lang].trim().length, `sightWord ${w.id} (${lang})`).toBeGreaterThan(0);
      }
    }

    for (const s of prelitData.survivalSigns) {
      expect(typeof s.label).toBe('string');
      expect(s.label.trim().length).toBeGreaterThan(0);
      expect(s.translations && typeof s.translations === 'object').toBe(true);
      for (const lang of nonEnglishFifteen) {
        expect(typeof s.translations[lang], `survivalSign ${s.id} (${lang})`).toBe('string');
        expect(s.translations[lang].trim().length, `survivalSign ${s.id} (${lang})`).toBeGreaterThan(0);
      }
    }

    // Verify existing build_pae_study.cjs validation accepts updated preliterate_phonics.json cleanly
    const { buildPaeStudy } = require(resolve(root, 'dev-tools/build_pae_study.cjs'));
    const dryBuilt = buildPaeStudy();
    expect(dryBuilt.html.length).toBeGreaterThan(100000);
  });

  it('verifies all 528 valid MP3s, SHA-256 manifest, sourceHash freshness, and 3-way mirror parity', () => {
    const catalog = buildClipCatalog();
    expect(catalog.languages).toEqual([...EXPECTED_LANGUAGES]);
    expect(catalog.itemCount).toBe(EXPECTED_ITEM_COUNT);
    expect(catalog.clips).toHaveLength(EXPECTED_CLIP_COUNT);

    expect(existsSync(manifestPath)).toBe(true);
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));

    expect(manifest.schema).toBe(SCHEMA);
    expect(manifest.provider).toBe('vertex-gemini');
    expect(manifest.model).toBe(MODEL);
    expect(manifest.audioFormat).toMatchObject({
      codec: 'mp3',
      bitrate: BITRATE,
      channels: 1,
      sampleRateHz: 24000,
    });
    expect(manifest.languages).toEqual([...EXPECTED_LANGUAGES]);
    expect(manifest.itemCount).toBe(EXPECTED_ITEM_COUNT);
    expect(manifest.clipCount).toBe(EXPECTED_CLIP_COUNT);
    expect(Object.keys(manifest.clips)).toHaveLength(EXPECTED_CLIP_COUNT);

    const perLangBytes = Object.fromEntries(catalog.languages.map((l) => [l, 0]));
    let totalBytes = 0;

    for (const clip of catalog.clips) {
      const mp3Path = resolve(root, 'pae_prelit_audio', clip.file);
      expect(existsSync(mp3Path), clip.file).toBe(true);
      const buf = readFileSync(mp3Path);
      expect(isValidMp3Buffer(buf), `valid MP3: ${clip.file} (${buf.length} bytes)`).toBe(true);

      totalBytes += buf.length;
      perLangBytes[clip.lang] += buf.length;

      const entry = manifest.clips[clip.clipKey];
      expect(entry, clip.clipKey).toBeDefined();
      expect(entry.file).toBe(clip.file);
      expect(entry.lang).toBe(clip.lang);
      expect(entry.itemId).toBe(clip.itemId);
      expect(entry.bytes).toBe(buf.length);
      expect(entry.sha256).toBe(sha256(buf));
      expect(entry.sourceHash).toBe(clip.sourceHash);
    }

    expect(manifest.totalBytes).toBe(totalBytes);
    for (const lang of catalog.languages) {
      expect(manifest.languageStats[lang].clipCount).toBe(EXPECTED_ITEM_COUNT);
      expect(manifest.languageStats[lang].bytes).toBe(perLangBytes[lang]);
      expect(manifest.languageStats[lang].bytes).toBeGreaterThan(48 * 1024);
    }

    // Verify mirror parity across all existing desktop mirror roots (public, build, app-build if present)
    const mirrorRoots = [
      'desktop/web-app/public',
      'desktop/web-app/build',
      'desktop/app-build',
    ].filter((dir) => existsSync(resolve(root, dir)));
    // Fresh worktrees include public. Both CRA output directories are optional
    // and must pass the same byte checks whenever a build exists.
    expect(mirrorRoots).toContain('desktop/web-app/public');

    const rootManifestBytes = readFileSync(manifestPath);
    for (const dir of mirrorRoots) {
      const mDest = resolve(root, dir, 'pae_prelit_audio/manifest.json');
      expect(existsSync(mDest), mDest).toBe(true);
      expect(readFileSync(mDest).equals(rootManifestBytes), mDest).toBe(true);

      for (const clip of catalog.clips) {
        const dstPath = resolve(root, dir, 'pae_prelit_audio', clip.file);
        expect(existsSync(dstPath), dstPath).toBe(true);
        expect(sha256(readFileSync(dstPath)), dstPath).toBe(manifest.clips[clip.clipKey].sha256);
      }
    }
  }, 60000);

  it('passes offline `node dev-tools/build_pae_prelit_audio.cjs --check` cleanly', () => {
    const out = execFileSync(
      process.execPath,
      [resolve(root, 'dev-tools/build_pae_prelit_audio.cjs'), '--check'],
      { cwd: root, encoding: 'utf8', windowsHide: true }
    );
    expect(out).toContain('[PASS] PAE pre-literate audio check OK: 528/528 valid MP3s');
  }, 60000);

  it('contains zero sensitive strings (project IDs, SA emails, local user paths, private keys)', () => {
    const forbiddenPatterns = [
      new RegExp(['allo', '518703'].join('-'), 'i'),
      new RegExp(['gserviceaccount', 'com'].join('\\.'), 'i'),
      new RegExp('C:' + '\\\\Users\\\\', 'i'),
      new RegExp(['BEGIN', 'PRIVATE', 'KEY'].join(' ')),
    ];
    const filesToScan = [
      'dev-tools/pae-study/preliterate_phonics.json',
      'dev-tools/build_pae_prelit_audio.cjs',
      'pae_prelit_audio/manifest.json',
      'tests/pae_prelit_12lang_audio.test.js',
    ];
    for (const rel of filesToScan) {
      const content = readFileSync(resolve(root, rel), 'utf8');
      for (const re of forbiddenPatterns) {
        expect(re.test(content), `${rel} matched forbidden pattern ${re}`).toBe(false);
      }
    }
  });
});
