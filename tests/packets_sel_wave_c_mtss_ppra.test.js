// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const scope = require(path.join(ROOT, 'packets_sel_scope_sequence.js'));

describe('SEL Wave C — K-2/3-5 Differentiation, Counselor MTSS Rollup, 12-Language PPRA Kit, .ics Calendar & 18 Restorative Circle Prompts', () => {
  it('splits Elementary into K-2 (Primary 10-min) and 3-5 (Upper Elementary 15-min) across all 30 weeks while preserving K-5 backward compatibility', () => {
    // Existing GRADE_BANDS contract stays intact for backward compatibility
    expect(scope.GRADE_BANDS.map((g) => g.id)).toEqual(['K-5', '6-8', '9-12']);
    expect(scope.ALL_GRADE_BANDS.map((g) => g.id)).toEqual(['K-2', '3-5', 'K-5', '6-8', '9-12']);
    expect(scope.normalizeBand('k-2')).toBe('K-2');
    expect(scope.normalizeBand('3-5')).toBe('3-5');
    expect(scope.normalizeBand('k-5')).toBe('K-5');

    const k2Weeks = scope.listWeeks('k-2');
    const g35Weeks = scope.listWeeks('3-5');
    const k5Weeks = scope.listWeeks('k-5');
    expect(k2Weeks).toHaveLength(30);
    expect(g35Weeks).toHaveLength(30);
    expect(k5Weeks).toHaveLength(30);

    for (let i = 0; i < 30; i++) {
      const k2 = k2Weeks[i];
      const g35 = g35Weeks[i];
      const k5 = k5Weeks[i];
      expect(k2.gradeBand).toBe('K-2');
      expect(k2.durationMin).toBe(10);
      expect(g35.gradeBand).toBe('3-5');
      expect(g35.durationMin).toBe(15);
      expect(k5.gradeBand).toBe('K-5');
      expect(k5.combinedOf).toEqual(['K-2', '3-5']);
      expect(k5.subBands['K-2']).toBeTruthy();
      expect(k5.subBands['3-5']).toBeTruthy();

      // Genuine developmental differentiation on every single week
      expect(k2.warmUp).not.toBe(g35.warmUp);
      expect(k2.practiceActivity).not.toBe(g35.practiceActivity);
      expect(k2.scriptedPrompt).not.toBe(g35.scriptedPrompt);

      // Slide timings sum cleanly to durationMin and produce zero-script decks
      for (const lesson of [k2, g35]) {
        const sl = scope.slides(lesson);
        expect(sl).toHaveLength(4);
        expect(sl.reduce((acc, s) => acc + s.minutes, 0)).toBe(lesson.durationMin);
        expect(sl.every((s) => s.minutes > 0 && s.text.length > 20)).toBe(true);
      }
    }

    const k2Deck = scope.deckHtml(k2Weeks[0]);
    expect(k2Deck).toContain("script-src 'none'");
    expect(k2Deck).not.toMatch(/<script\b|https?:\/\//i);

    const g35Guide = scope.buildScriptedLessonGuideHtml(13, '3-5');
    expect(g35Guide).toContain("script-src 'none'");
    expect(g35Guide).toContain('Grades 3-5 (Upper Elementary)');

    const k2Guide = scope.buildScriptedLessonGuideHtml(1, 'k-2');
    expect(k2Guide).toContain('Grades K-2 (Primary)');
    expect(k2Guide).toContain('10 min');

    // Mounted advisory UI exposes all 5 bands including K-2 and 3-5
    const slot = document.createElement('div');
    document.body.appendChild(slot);
    const dispose = scope.mount(slot);
    const bandOpts = Array.from(slot.querySelectorAll('#sel-scope-band option')).map((o) => o.value);
    expect(bandOpts).toEqual(['K-2', '3-5', 'K-5', '6-8', '9-12']);
    expect(slot.querySelector('#sel-scope-dl-ics')).toBeTruthy();
    expect(slot.querySelectorAll('[style]').length).toBe(0);
    dispose();
    slot.remove();
  });

  it('computes Counselor MTSS Tier 1-2-3 rollup with synthetic 12-student cohort, multi-CSV import, Green/Yellow/Red flags, formula-guarded CSV, and zero-script printable HTML', () => {
    const mtss = scope.MTSS;
    expect(mtss).toBeTruthy();

    // 1. Synthetic 12-student cohort (STU-01..STU-12, zero PII)
    const demoRecords = mtss.createSyntheticCohort12();
    const demoRollup = mtss.computeRollup(demoRecords, { schoolName: 'Casco Bay K-8' });
    expect(demoRollup.totalStudents).toBe(12);
    expect(demoRollup.studentRows.map((r) => r.studentCode)).toEqual([
      'STU-01', 'STU-02', 'STU-03', 'STU-04', 'STU-05', 'STU-06',
      'STU-07', 'STU-08', 'STU-09', 'STU-10', 'STU-11', 'STU-12'
    ]);
    expect(demoRollup.tier1.fidelityPct).toBeGreaterThanOrEqual(80);
    expect(demoRollup.tier1.flag.level).toBe('green');
    expect(demoRollup.tier2.checkInRatePct).toBeGreaterThanOrEqual(60);
    expect(demoRollup.tier2.checkInRatePct).toBeLessThan(80);
    expect(demoRollup.tier2.flag.level).toBe('yellow');
    expect(demoRollup.tier3.totalDays).toBeGreaterThanOrEqual(12);
    // Cohort spans all 3 intervention flag tiers (Green >=80%, Yellow 60-79%, Red <60%)
    expect(demoRollup.flagCounts.green).toBeGreaterThan(0);
    expect(demoRollup.flagCounts.yellow).toBeGreaterThan(0);
    expect(demoRollup.flagCounts.red).toBeGreaterThan(0);

    // Exact flag threshold checks
    expect(mtss.classifyFlag(80).level).toBe('green');
    expect(mtss.classifyFlag(79).level).toBe('yellow');
    expect(mtss.classifyFlag(60).level).toBe('yellow');
    expect(mtss.classifyFlag(59).level).toBe('red');

    // 2. Round-trip import from CICO trend CSV + Tier 1/2 session log CSV + PII stripping
    const cicoCsv = scope.CICO.buildTrendCsv({
      studentCode: 'STU-20',
      targetPct: 80,
      history: [
        { date: '2026-12-20', label: 'Day 1', earned: 42, possible: 48, pct: 88 },
        { date: '2026-12-21', label: 'Day 2', earned: 24, possible: 48, pct: 50 }
      ]
    });
    const tier12Csv = [
      'StudentCode,Tier,GradeBand,Date,Delivered,Planned',
      'STU-21,Tier 1,K-2,2026-12-21,9,10',
      'STU-22,Tier 2,3-5,2026-12-21,4,6',
      'jane.doe@school.org STU-23,Tier 1,6-8,2026-12-21,5,10'
    ].join('\r\n');

    const combined = [
      ...mtss.parseImportedCsvText(cicoCsv, 'cico-stu20.csv'),
      ...mtss.parseImportedCsvText(tier12Csv, 'tier12-log.csv')
    ];
    const importedRollup = mtss.computeRollup(combined);
    expect(importedRollup.tier1.delivered).toBe(14);
    expect(importedRollup.tier1.planned).toBe(20);
    expect(importedRollup.tier1.fidelityPct).toBe(70);
    expect(importedRollup.tier2.checkInRatePct).toBe(67);
    expect(importedRollup.tier3.students).toBe(1);
    // Email PII stripped cleanly from imported code
    expect(importedRollup.studentRows.some((r) => r.studentCode.includes('@'))).toBe(false);
    expect(importedRollup.studentRows.some((r) => r.studentCode === 'STU-23')).toBe(true);

    // 3. Formula-injection guard on MTSS CSV export (leading =, +, -, @, \t, \r)
    expect(mtss.csvFormulaGuard('=CMD()')).toBe('"\'=CMD()"');
    expect(mtss.csvFormulaGuard('+1+1')).toBe('"\'+1+1"');
    expect(mtss.csvFormulaGuard('-2+3')).toBe('"\'-2+3"');
    expect(mtss.csvFormulaGuard('@SUM(A1)')).toBe('"\'@SUM(A1)"');
    expect(mtss.csvFormulaGuard('\tTAB')).toBe('"\'\tTAB"');
    expect(mtss.csvFormulaGuard('\rCR')).toBe('"\'\nCR"');

    const hostileRollup = {
      ...demoRollup,
      studentRows: [
        { ...demoRollup.studentRows[0], studentCode: '=HYPERLINK("http://evil")' },
        { ...demoRollup.studentRows[1], studentCode: '@EVIL' },
        { ...demoRollup.studentRows[2], studentCode: '+SUM(1,2)' }
      ]
    };
    const csvOut = mtss.buildRollupCsv(hostileRollup);
    expect(csvOut).toContain('"\'=HYPERLINK(""http://evil"")"');
    expect(csvOut).toContain('"\'@EVIL"');
    expect(csvOut).toContain('"\'+SUM(1,2)"');
    expect(csvOut).not.toMatch(/(?:^|,)"\s*[=+\-@]/m);

    // 4. Zero-script CSP-closed Printable MTSS Fidelity Summary HTML
    const htmlOut = mtss.buildPrintableHtml(demoRollup, { schoolName: 'Oak School <script>alert(1)</script>' });
    expect(htmlOut).toContain("script-src 'none'");
    expect(htmlOut).toContain("connect-src 'none'");
    expect(htmlOut).not.toMatch(/<script\b|https?:\/\/|<[a-z][^>]*\son[a-z]+\s*=/i);
    expect(htmlOut).toContain('Oak School &lt;script&gt;alert(1)&lt;/script&gt;');
    expect(htmlOut).toContain('STU-01');
    expect(htmlOut).toContain('STU-12');
    expect(htmlOut).toContain('Tier 1 · Advisory Fidelity');
    expect(htmlOut).toContain('Tier 2 · Small-Group Check-In');
    expect(htmlOut).toContain('Tier 3 · CICO Goal-Met Rate');

    // 5. Interactive MTSS mount has zero inline styles and supports 1-click synthetic cohort load
    const host = document.createElement('div');
    document.body.appendChild(host);
    const inst = scope.mountMtss(host);
    expect(host.querySelector('[data-mtss-rollup="true"]')).toBeTruthy();
    expect(host.querySelectorAll('[style]').length).toBe(0);
    expect(host.querySelector('#mtss-csv-input').hasAttribute('multiple')).toBe(true);
    host.querySelector('#mtss-load-demo').click();
    expect(host.querySelector('#mtss-kpi-t1').textContent).toMatch(/%$/);
    expect(host.querySelectorAll('#mtss-cohort-body tr').length).toBe(12);
    expect(host.querySelectorAll('[style]').length).toBe(0);
    inst.destroy();
    host.remove();
  });

  it('exports zero-script CSP-closed PPRA caregiver opt-in/opt-out notices in all 12 PPS vital-document languages including RTL Arabic', () => {
    const ppra = scope.PPRA;
    expect(ppra.STATUTE).toBe('20 U.S.C. § 1232h');
    const langs = ppra.listLanguages();
    expect(langs).toHaveLength(12);
    expect(langs.map((l) => l.code)).toEqual([
      'en', 'es', 'fr', 'pt', 'ar', 'so', 'ln', 'rw', 'vi', 'zh', 'km', 'uk'
    ]);

    for (const lang of langs) {
      const html = ppra.buildNoticeHtml(lang.code, {
        schoolName: 'Deering High <img src=x onerror=alert(1)>',
        districtName: 'Portland Public Schools',
        schoolYear: '2026–2027'
      });
      expect(html, `lang=${lang.code}`).toContain("script-src 'none'");
      expect(html, `lang=${lang.code}`).toContain("connect-src 'none'");
      expect(html, `lang=${lang.code}`).toContain('20 U.S.C. § 1232h');
      expect(html, `lang=${lang.code}`).not.toMatch(/<script\b|https?:\/\/|<[a-z][^>]*\son[a-z]+\s*=/i);
      expect(html, `lang=${lang.code}`).toContain('Deering High &lt;img src=x onerror=alert(1)&gt;');
      expect(html, `lang=${lang.code}`).not.toContain('<img src=x onerror=alert(1)>');
      expect(html, `lang=${lang.code}`).toContain(`lang="${lang.code}"`);
      if (lang.code === 'ar') {
        expect(html).toContain('dir="rtl"');
        expect(html).toContain('bilingual-grid');
      }
      if (lang.code === 'en') {
        expect(html).not.toContain('<div class="bilingual-grid">');
      } else {
        expect(html).toContain('bilingual-grid');
      }
    }

    // Combined 12-language kit
    const kitHtml = ppra.buildAllLanguagesKitHtml({ schoolName: 'East End Elementary' });
    expect(kitHtml).toContain("script-src 'none'");
    expect(kitHtml).not.toMatch(/<script\b|https?:\/\//i);
    expect((kitHtml.match(/data-ppra-lang="/g) || []).length).toBe(12);
    expect(kitHtml).toContain('dir="rtl"');
    expect(kitHtml).toContain('សេចក្តីជូនដំណឹងប្រចាំឆ្នាំ');
    expect(kitHtml).toContain('Щорічне повідомлення');
  });

  it('generates valid RFC 5545 .ics school-year pacing calendar and 18 standalone restorative circle prompts with printable cards', () => {
    // 1. RFC 5545 .ics school-year pacing calendar
    const ics = scope.buildSchoolYearPacingIcs('k-2', { startYear: 2026, schoolName: 'Ocean Ave, Elementary; ME' });
    expect(ics).toContain('BEGIN:VCALENDAR\r\n');
    expect(ics).toContain('VERSION:2.0\r\n');
    expect(ics).toContain('PRODID:-//AlloFlow//SEL Advisory Pacing Calendar//EN\r\n');
    expect(ics).toContain('CALSCALE:GREGORIAN\r\n');
    expect(ics).toContain('END:VCALENDAR\r\n');
    expect(ics).not.toMatch(/https?:\/\//i);
    // 10 monthly CASEL themes + 30 weekly advisory sessions = 40 VEVENTs
    expect((ics.match(/BEGIN:VEVENT\r\n/g) || []).length).toBe(40);
    expect((ics.match(/END:VEVENT\r\n/g) || []).length).toBe(40);
    expect(ics).toContain('Ocean Ave\\, Elementary\\; ME');
    expect(ics).toContain('SEL Week 1 (K-2):');
    expect(ics).toContain('SEL Week 30 (K-2):');

    // 2. Standalone 18-Prompt Restorative & Community Circle Bank
    const circles = scope.CIRCLES;
    expect(circles.PROMPTS).toHaveLength(18);
    expect(circles.listPrompts({ band: 'K-2' })).toHaveLength(6);
    expect(circles.listPrompts({ band: '3-5' })).toHaveLength(6);
    expect(circles.listPrompts({ band: '6-12' })).toHaveLength(6);
    expect(circles.CATEGORIES).toEqual([
      'Opening Check-In',
      'Repairing Harm',
      'Re-Entry After Conflict',
      'Gratitude & Strengths'
    ]);
    for (const band of ['K-2', '3-5', '6-12']) {
      const bandCats = new Set(circles.listPrompts({ band }).map((p) => p.category));
      expect(bandCats.size, `band=${band} covers all 4 categories`).toBe(4);
    }

    // Printable Circle Cards HTML (zero-script, CSP-closed, escaped)
    const cardsHtml = circles.buildPrintableCardsHtml({ schoolName: 'Riverton <script>x</script>' });
    expect(cardsHtml).toContain("script-src 'none'");
    expect(cardsHtml).toContain("connect-src 'none'");
    expect(cardsHtml).not.toMatch(/<script\b|https?:\/\/|<[a-z][^>]*\son[a-z]+\s*=/i);
    expect(cardsHtml).toContain('Riverton &lt;script&gt;x&lt;/script&gt;');
    expect((cardsHtml.match(/<article class="card">/g) || []).length).toBe(18);

    // Interactive PPRA + ICS + Circles mount (strict CSP, zero inline styles, live filter)
    const host = document.createElement('div');
    document.body.appendChild(host);
    const inst = scope.mountPpraAndCircles(host);
    expect(host.querySelector('[data-ppra-circles-panel="true"]')).toBeTruthy();
    expect(host.querySelectorAll('#ppra-lang option')).toHaveLength(12);
    expect(host.querySelectorAll('#circle-cards-preview .circle-card')).toHaveLength(18);
    expect(host.querySelectorAll('[style]').length).toBe(0);

    const bandSel = host.querySelector('#circle-band');
    bandSel.value = '3-5';
    bandSel.dispatchEvent(new Event('change', { bubbles: true }));
    expect(host.querySelectorAll('#circle-cards-preview .circle-card')).toHaveLength(6);
    expect(host.querySelectorAll('[style]').length).toBe(0);
    inst.destroy();
    host.remove();
  });

  it('wires new Wave C panels into packets-sel.html without breaking CSP or #file-count and keeps desktop mirrors synchronized', () => {
    const html = fs.readFileSync(path.join(ROOT, 'packets-sel.html'), 'utf8');
    expect(html).toContain('id="sel-mtss-fold"');
    expect(html).toContain('id="sel-mtss-rollup"');
    expect(html).toContain('id="sel-ppra-circles-fold"');
    expect(html).toContain('id="sel-ppra-circles"');
    expect(html).toContain('<span id="file-count">twenty</span>');
    expect(html).toContain("style-src 'self'");
    expect(html).toContain("connect-src 'none'");

    const deliverables = [
      'packets_sel_scope_sequence.js',
      'packets-sel.html',
      'packets-sel.js',
      'packets-sel.css'
    ];
    const mirrors = [
      'desktop/web-app/public',
      'desktop/web-app/build',
      'desktop/app-build'
    ].filter((dir) => fs.existsSync(path.join(ROOT, dir)));
    // Only public ships in a fresh checkout. Compare every build that exists.
    expect(mirrors).toContain('desktop/web-app/public');
    for (const file of deliverables) {
      const src = fs.readFileSync(path.join(ROOT, file));
      for (const dir of mirrors) {
        const dest = path.join(ROOT, dir, file);
        expect(fs.existsSync(dest), `missing mirror ${dir}/${file}`).toBe(true);
        expect(fs.readFileSync(dest).equals(src), `drift in ${dir}/${file}`).toBe(true);
      }
    }
  });
});
