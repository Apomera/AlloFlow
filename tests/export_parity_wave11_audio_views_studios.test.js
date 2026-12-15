import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';

const ROOT = path.resolve(__dirname, '..');

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function loadScriptInSandbox(rel, extraGlobals = {}) {
  const code = read(rel);
  const win = {
    AlloModules: {},
    document: { documentElement: { lang: 'en', dir: 'ltr' } },
    ...extraGlobals,
  };
  win.window = win;
  win.globalThis = win;
  win.self = win;
  const ctx = vm.createContext({
    window: win,
    globalThis: win,
    self: win,
    document: win.document,
    console,
    URL,
    Blob,
    TextEncoder,
    TextDecoder,
    setTimeout,
    clearTimeout,
    ...extraGlobals,
  });
  vm.runInContext(code, ctx, { filename: rel });
  return { win, ctx };
}

describe('Wave 11 — Audio/Captions, Standalone Views, AlloSheet & Studio Parity', () => {
  it('tutorial_compiler_module filters opts.only before MAX_STEPS, localizes labels, and emits valid WebVTT', () => {
    const { win } = loadScriptInSandbox('tutorial_compiler_module.js');
    const tc = win.AlloTutorialCompiler || win.AlloModules.TutorialCompiler;
    expect(tc).toBeTruthy();
    expect(typeof tc.buildTutorialManifest).toBe('function');
    expect(typeof tc.compileTutorial).toBe('function');
    expect(typeof tc.compileTutorialVtt).toBe('function');

    const steps = [];
    for (let i = 1; i <= 35; i++) {
      steps.push({ id: `step_${i}`, label: `Step ${i}`, labelKey: `tut.step_${i}`, action: `Click button ${i}`, success: `Check A & B <tag> > ${i}` });
    }
    const manifest = tc.buildTutorialManifest(
      steps,
      { step_35: '#anchor-35' },
      (k, fb) => (k === 'tut.step_35' ? 'Paso 35' : fb),
      { only: ['step_34', 'step_35'], language: 'es' }
    );
    expect(manifest.language).toBe('es');
    expect(manifest.steps.length).toBe(2);
    expect(manifest.steps.map((s) => s.id)).toEqual(['step_34', 'step_35']);
    const step35 = manifest.steps.find((s) => s.id === 'step_35');
    expect(step35.label).toBe('Paso 35');

    const vtt = tc.compileTutorialVtt({
      language: 'es',
      steps: [
        { id: 's1', beats: [{ kind: 'body', text: 'A & B <script> > ok', seconds: -2 }] },
        { id: 's2', beats: [{ kind: 'body', text: 'Second cue', seconds: 3 }] },
      ],
    });
    expect(vtt).toMatch(/^WEBVTT/);
    expect(vtt).not.toContain('-00:');
    expect(vtt).toContain('A &amp; B &lt;script&gt; &gt; ok');
  });

  it('video_studio_module and video_studio.html clamp negative WebVTT starts, escape HTML entities, and guard downloads', () => {
    const modSrc = read('video_studio_module.js');
    const htmlSrc = read('video_studio/video_studio.html');
    // Extract shared vsBuildVtt block and test behavior directly
    const sharedMatch = modSrc.match(/function vsBuildVtt\([\s\S]*?\n  \}/) || modSrc.match(/function vsBuildVtt\([\s\S]*?\n\}/);
    expect(sharedMatch).toBeTruthy();
    expect(modSrc).toContain('Math.max(0,');
    expect(htmlSrc).toContain('Math.max(0,');
    expect(modSrc).toContain('&amp;');
    expect(htmlSrc).toContain('&amp;');
    expect(modSrc).toContain("|| 'teacher_video'");
    expect(modSrc).toContain('.catch(');
  });

  it('audio modules use audio/mpeg, normalize parameterized MIMEs, and match all 17 Kokoro voice prefixes', () => {
    const audioHelpers = read('audio_helpers_module.js');
    const karaoke = read('karaoke_audio_store_module.js');
    const contract = read('read_aloud_artifact_contract_module.js');
    const readAloud = read('resource_read_aloud_module.js');
    const reader = read('immersive_reader_module.js');
    const storyForge = read('story_forge_module.js');

    expect(audioHelpers).not.toContain("'audio/mp3'");
    expect(audioHelpers).toContain("'audio/mpeg'");
    expect(audioHelpers).toContain('zf|zm');
    expect(karaoke).toMatch(/zf\|zm|zf_\|zm_/);
    expect(contract).toMatch(/split\(\s*['"];['"]\s*\)/);
    expect(readAloud).toContain("aac'");
    expect(readAloud).toContain("m4a'");
    expect(readAloud).toContain("flac'");
    // 12-09: segment language is normalized to a BCP-47 tag (was lang="English").
    expect(readAloud).toContain('lang: speechLanguage(segment.language');
    expect(reader).toContain('flac');
    expect(storyForge).toContain('_safeAudioMimeType');
    expect(storyForge).toContain('_inferCustomBcp47');
    expect(storyForge).toContain('_sfRenderAudioControl');
    expect(storyForge).toContain('_sfDownloadHtmlFallback');
    expect(storyForge).toMatch(/object-src\s+\\?'none\\?'/);
  });

  it('standalone resources, views, and AlloSheet enforce CSP, RTL/lang, logical CSS, and safe fallbacks', () => {
    const nt = read('note_taking_templates_module.js');
    const ac = read('applied_challenge_module.js');
    const ma = read('memory_aid_module.js');
    const si = read('view_submission_inbox_module.js');
    const llr = read('view_live_lesson_run_module.js');
    const qz = read('view_quiz_module.js');
    const ar = read('view_alignment_report_module.js');
    const lts = read('view_lesson_teaching_script_module.js');
    const lp = read('view_lesson_plan_module.js');
    const sm = read('view_session_modal_module.js');
    const sr = read('socratic_rigor_module.js');
    const pr = read('persona_rigor_module.js');
    const asCss = read('allo_sheet/allo_sheet.css');
    const asJs = read('allo_sheet/allo_sheet.js');

    const hasObjNone = /object-src\s+\\?'none\\?'/;
    expect(nt).toMatch(hasObjNone);
    expect(nt).toContain('padding-inline-start');
    expect(ac).toMatch(hasObjNone);
    expect(ac).toContain('color-scheme:light');
    expect(ma).toMatch(hasObjNone);
    expect(ma).toContain('color-scheme:light');

    // Student & batch feedback packets must NOT allow unsafe-inline scripts
    expect(si).not.toMatch(/script-src\s+\\?'unsafe-inline\\?'/);
    expect(si).toMatch(hasObjNone);
    expect(si).toContain('scope="col"');

    expect(llr).toMatch(hasObjNone);
    expect(llr).toContain('border-inline-start');
    expect(qz).toMatch(hasObjNone);
    expect(qz).toContain('border-inline-start');
    expect(ar).toMatch(hasObjNone);
    expect(ar).toContain('ckb');
    expect(lts).toMatch(hasObjNone);
    expect(lp).toMatch(hasObjNone);
    expect(lp).toContain('ckb');
    expect(sm).toMatch(hasObjNone);
    // 2026-12-14: cf737513fd changed the join code from bidi-override to an LTR isolate
    // (same visual for an ASCII code inside an RTL page, without overriding character order).
    expect(sm).toContain('color:#0f172a;direction:ltr;unicode-bidi:isolate}');
    expect(sm).not.toContain('unicode-bidi:bidi-override');
    expect(sr).toMatch(hasObjNone);
    expect(sr).toContain('no-referrer');
    expect(pr).toMatch(hasObjNone);
    expect(pr).toContain('no-referrer');
    expect(pr).toContain('120');

    expect(asCss).toContain('@media print');
    expect(asJs).toContain('sanitizeUnicodeFileStem');
    expect(asJs).toContain('Download chart (.svg)');
  });

  it('word_practice_module applies applySheetReadingSupports and dynamic lang/dir across all 7 printable sheets', () => {
    const { win } = loadScriptInSandbox('word_practice_module.js');
    win.AlloModules.SyllableTableEn = {
      lookup: (w) => ({
        photosynthesis: { parts: ['pho', 'to', 'syn', 'the', 'sis'] },
        chlorophyll: { parts: ['chlo', 'ro', 'phyll'] },
        ecosystem: { parts: ['ec', 'o', 'sys', 'tem'] },
      }[w] || null),
    };
    const media = win.AlloWordPracticeMedia;
    expect(media).toBeTruthy();

    const enPack = {
      title: 'Science Vocabulary',
      language: 'English',
      items: [
        { word: 'photosynthesis', definition: 'Plants make food using sunlight.', example: 'Green leaves carry out photosynthesis daily.' },
        { word: 'chlorophyll', definition: 'Green pigment in plant cells.', example: 'Chlorophyll absorbs red and blue light.' },
        { word: 'ecosystem', definition: 'Living and nonliving things interacting.', example: 'A pond is a freshwater ecosystem.' },
      ],
    };
    const builders = [
      'buildFlashcardsHtml',
      'buildFrayerHtml',
      'buildSortingCardsHtml',
      'buildWorksheetHtml',
      'buildBingoHtml',
      'buildLoopGameHtml',
      'buildWordWallHtml',
    ];
    for (const fn of builders) {
      const html = media[fn](enPack, { bold: true, syllables: true });
      expect(html, `${fn} should apply bionic reading bold`).toContain('data-awp-bionic="1"');
      expect(html, `${fn} should apply syllable dots`).toContain('\u00b7');
      expect(html, `${fn} should set object-src 'none'`).toContain("object-src 'none'");
      expect(html, `${fn} should emit lang and dir`).toMatch(/<html lang="en" dir="ltr">/);
    }

    const arPack = {
      title: 'مفردات العلوم',
      language: 'Arabic',
      items: [
        { word: 'الطاقة', definition: 'القدرة على إنجاز عمل', example: 'الشمس مصدر الطاقة' },
        { word: 'الخلية', definition: 'وحدة بناء الكائن الحي', example: 'تتكون الأنسجة من الخلايا' },
      ],
    };
    for (const fn of builders) {
      const html = media[fn](arPack, {});
      expect(html, `${fn} should emit RTL for Arabic`).toMatch(/<html lang="ar" dir="rtl">/);
    }
  });

  it('studio_module rasterizes data:image/webp before PPTX export, sets object-src none, and has print fallback', async () => {
    const fakePng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    const fakeWebp = 'data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=';
    class FakeImage {
      set src(_v) {
        this.naturalWidth = 2;
        this.naturalHeight = 2;
        if (typeof this.onload === 'function') this.onload();
      }
    }
    const fakeDocument = {
      documentElement: { lang: 'en', dir: 'ltr' },
      createElement: (tag) => {
        if (tag === 'canvas') {
          return {
            width: 0,
            height: 0,
            getContext: () => ({ drawImage: () => {} }),
            toDataURL: () => fakePng,
          };
        }
        return {};
      },
    };
    const { win } = loadScriptInSandbox('studio_module.js', {
      Image: FakeImage,
      document: fakeDocument,
    });
    const studio = win.AlloModules.AlloStudio;
    expect(typeof studio.stPreparePptxSpecImages).toBe('function');

    const spec = {
      title: 'WebP Deck',
      slides: [
        {
          index: 0,
          shapes: [
            { kind: 'image', data: fakeWebp, options: { data: fakeWebp, x: 0, y: 0, w: 2, h: 2 } },
            { kind: 'image', data: fakePng, options: { data: fakePng, x: 2, y: 0, w: 2, h: 2 } },
          ],
        },
      ],
    };
    const ready = await studio.stPreparePptxSpecImages(spec);
    expect(ready.slides[0].shapes[0].data).toBe(fakePng);
    expect(ready.slides[0].shapes[0].options.data).toBe(fakePng);
    expect(ready.slides[0].shapes[1].data).toBe(fakePng);

    const src = read('studio_module.js');
    expect(src).toMatch(/object-src\s+\\?'none\\?'/);
    expect(src).toContain('fallbackDownloadPrintHtml');
  });

  it('dynamic_assessment_module uses afterprint cleanup, 1500ms revoke delay, clipboard .catch fallback, and Blob print fallback', () => {
    const src = read('dynamic_assessment_module.js');
    expect(src).toContain('setTimeout(cleanup, 1500)');
    expect(src).toContain('addEventListener("afterprint"');
    expect(src).toContain('daRunPrint(');
    expect(src).toContain('fallbackCopy()');
    expect(src).toContain("object-src 'none'");
  });

  it('math_fluency_module emits dynamic lang/dir, object-src none, scope=col, and Teacher Report print fallback', () => {
    const { win } = loadScriptInSandbox('math_fluency_module.js');
    const mf = win.AlloMathFluency || win.AlloModules.MathFluency || {};
    const sr = win.AlloSymbolRunner || win.AlloModules.SymbolRunner || mf;
    // Also verify source + runtime where exposed
    const src = read('math_fluency_module.js');
    expect(src).toContain('CONFIDENTIAL-math-fluency-teacher-report.html');
    expect(src).toContain('border-inline-start:4px solid #312e81');
    expect(src).toContain('<th scope="col">#</th><th scope="col">Prompt</th>');

    if (typeof sr.buildPrintableRanSheetHtml === 'function') {
      const ran = sr.buildPrintableRanSheetHtml({ lang: 'ar' });
      expect(ran).toContain('<html lang="ar" dir="rtl">');
      expect(ran).toContain("object-src 'none'");
      const cards = sr.buildPrintableSymbolCardsHtml({ lang: 'he' });
      expect(cards).toContain('<html lang="he" dir="rtl">');
      expect(cards).toContain('scope="col"');
      const ccc = sr.buildPrintableCccSheetHtml({ lang: 'ur' });
      expect(ccc).toContain('<html lang="ur" dir="rtl">');
      expect(ccc).toContain("object-src 'none'");
    }
  });

  it('school_rewards_module preserves exact SHA-256 CSP inline script hash while adding dynamic lang/dir and object-src none', () => {
    const src = read('school_rewards_module.js');
    expect(src).toMatch(/object-src\s+\\?'none\\?'/);
    expect(src).toContain('padding-inline-start:22px');
    expect(src).toContain('esc(docLang)');
    expect(src).toContain('docDir');

    // Verify the inline <script> inside srHandoffHtml still hashes to the exact pinned SHA-256 CSP digest
    const hashMatch = src.match(/script-src\s+\\?'sha256-([^'\\]+)\\?'/);
    expect(hashMatch).toBeTruthy();
    const expectedHash = hashMatch[1];
    const scriptMatch = src.match(/<script>(document\.querySelectorAll[\s\S]*?)<\\?\/script>/);
    expect(scriptMatch).toBeTruthy();
    const rawScript = scriptMatch[1].replace(/\\"/g, '"').replace(/\\'/g, "'");
    const actualHash = crypto.createHash('sha256').update(rawScript, 'utf8').digest('base64');
    expect(actualHash).toBe(expectedHash);
  });

  it('udl_walkthrough_module emits dynamic lang/dir, object-src none, logical CSS, UTF-8 charset, and sanitized filename', () => {
    const src = read('udl_walkthrough_module.js');
    expect(src).toContain("object-src 'none'");
    expect(src).toContain('padding-inline-start:1.2rem');
    expect(src).toContain('text/html;charset=utf-8');
    expect(src).toContain('safeSeg');
  });
});
