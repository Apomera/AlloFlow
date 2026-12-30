import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(p, 'utf8');

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe('Wave 13: Live AAC, SEL Safety & 19 SEL Tools Export Parity', () => {
  it('Live AAC printable board supports category/pos Fitzgerald colors, up to 12 cols, empty cells, alt="", and toast feedback', () => {
    const src = read('live_aac_source.jsx');
    const built = read('live_aac_module.js');
    for (const code of [src, built]) {
      expect(code).toContain('bgMap[c.category] || bgMap[c.pos] || bgMap.other');
      expect(code).toContain('_alloAacInteger(pg.cols, 1, 12, 4)');
      expect(code).toContain('_alloAacInteger(pages[0].cols, 1, 12, 4)');
      expect(code).toContain('const layout = layoutForPage(pg, pgIdx);');
      expect(code).toContain('class="cell empty"');
      expect(code).toContain("aria-hidden=\"true\"");
      expect(code).toContain("(label ? '' : esc(boardTitle))");
      expect(code).toContain('.slice(0, 60)');
    }
  });

  it('sel_safety_layer exposes openSafePrintHtml with strict CSP/no-referrer, opener-bound print button, and Blob HTML fallback', () => {
    const src = read('sel_hub/sel_safety_layer.js');
    expect(src).toContain('window.SelHub.openSafePrintHtml = function');
    expect(src).toContain("base-uri \\'none\\'; form-action \\'none\\'; object-src \\'none\\'");
    expect(src).toContain('<meta name="referrer" content="no-referrer">');
    expect(src).toContain('CONFIDENTIAL-my-note-');
    expect(src).toContain('application/json;charset=utf-8');
    expect(src).toContain('Call or text 988');

    // Runtime verification: when popup is blocked, openSafePrintHtml falls back to Blob download and strips #sel-print-now
    window.SelHub = {};
    new Function(src)();
    expect(typeof window.SelHub.openSafePrintHtml).toBe('function');

    let capturedBlob = null;
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn((b) => { capturedBlob = b; return 'blob:sel-fallback'; });
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(window, 'open').mockReturnValue(null);
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    try {
      const res = window.SelHub.openSafePrintHtml(
        '<!doctype html><html><body><button id="sel-print-now">Print</button><p>Plan</p></body></html>',
        'CONFIDENTIAL-test.html'
      );
      expect(res.opened).toBe(false);
      expect(res.downloaded).toBe(true);
      expect(clickSpy).toHaveBeenCalledOnce();
      expect(capturedBlob).toBeTruthy();
      expect(capturedBlob.type).toContain('text/html');
    } finally {
      URL.createObjectURL = origCreate;
      URL.revokeObjectURL = origRevoke;
    }
  });

  it('Crisis, Upstander, Digital Wellbeing, Culture Explorer, Anxiety Toolkit and Safety tools harden print/export parity', () => {
    const safety = read('sel_hub/sel_tool_safety.js');
    expect(safety).toContain('CONFIDENTIAL_My_Safety_Plan.txt');
    expect(safety).toContain('safetyPlanStep1');
    expect(safety).toContain('safetyPlanNums');
    expect(safety).toContain('1500');

    const anxiety = read('sel_hub/sel_tool_anxietytoolkit.js');
    expect(anxiety).toContain('color-scheme: light !important');
    expect(anxiety).toContain('print-color-adjust: exact');

    const upstander = read('sel_hub/sel_tool_upstander.js');
    expect(upstander).toContain('openSafePrintHtml');
    expect(upstander).toContain('CONFIDENTIAL-upstander-counselor-packet.html');
    expect(upstander).toContain('id="sel-print-now"');
    expect(upstander).not.toContain('onclick="window.print()"');
    expect(upstander).toContain('witnessLog');

    const crisis = read('sel_hub/sel_tool_crisiscompanion.js');
    expect(crisis).toContain('CONFIDENTIAL-my-safety-plan.txt');
    expect(crisis).toContain('CONFIDENTIAL-my-safety-plan.html');
    expect(crisis).not.toContain('<script>window.print();');
    expect(crisis).toContain('border-inline-start:3px solid #0d9488');
    expect(crisis).toContain("lsGet(ccKey('crisisCompanion.safetyPlan.v1')");

    const dw = read('sel_hub/sel_tool_digitalwellbeing.js');
    expect(dw).toContain('CONFIDENTIAL-digital-wellbeing-packet.html');
    expect(dw).toContain('id="sel-print-now"');
    expect(dw).not.toContain('onclick="window.print()"');
    expect(dw).toContain('d.scAnswers');
    expect(dw).toContain('d.tkCommitted');

    const ce = read('sel_hub/sel_tool_cultureexplorer.js');
    expect(ce).toContain('culture-explorer-interview.html');
    expect(ce).toContain("object-src \\'none\\'");
    expect(ce).toContain('Saved research cards:');
    expect(ce).toContain('d.researchDraft');

    const sa = read('sel_hub/sel_tool_selfadvocacy.js');
    expect(sa).toContain('color-scheme: light !important');
    expect(sa).toContain('CONFIDENTIAL-self-advocacy-studio-');
    expect(sa).toContain('all included');
    expect(sa).toContain('d.profile');
    expect(sa).toContain('d.actionPlan');
    expect(sa).toContain('d.letterFields');
  });

  it('Wave 13B SEL tools read real state keys in summary builders and attach/defer downloads safely', () => {
    expect(read('sel_hub/sel_tool_howl.js')).toContain('d.weeklyCheckins');
    expect(read('sel_hub/sel_tool_howl.js')).toContain('d.goalsByQuarter');
    expect(read('sel_hub/sel_tool_journal.js')).toContain('d.journalEntries');
    expect(read('sel_hub/sel_tool_journal.js')).toContain('CONFIDENTIAL-sel-reflection-journal.txt');
    expect(read('sel_hub/sel_tool_conflict.js')).toContain('d.practiceLog');
    expect(read('sel_hub/sel_tool_conflict.js')).toContain('d.isFeeling');
    expect(read('sel_hub/sel_tool_coping.js')).toContain('calmPlan && calmPlan.steps');
    expect(read('sel_hub/sel_tool_ethicalreasoning.js')).toContain('d.branchReflection');
    expect(read('sel_hub/sel_tool_ethicalreasoning.js')).toContain("k.indexOf('fwReflect_')");
    expect(read('sel_hub/sel_tool_perspective.js')).toContain('d.practiceLog');
    expect(read('sel_hub/sel_tool_perspective.js')).toContain('d.caseStudyNotes');
    expect(read('sel_hub/sel_tool_teamwork.js')).toContain('d.selectedRoles');
    expect(read('sel_hub/sel_tool_teamwork.js')).toContain('d.roleReflection');
    expect(read('sel_hub/sel_tool_restorativecircle.js')).toContain('HARM-REPAIR RESPONSES:');
    expect(read('sel_hub/sel_tool_restorativecircle.js')).toContain('d.currentReflection');
    expect(read('sel_hub/sel_tool_mindfulness.js')).toContain('d.gratEntries');
    expect(read('sel_hub/sel_tool_mindfulness.js')).toContain('d.groundInputs');

    const ps = read('sel_hub/sel_tool_peersupport.js');
    expect(ps).toContain('CONFIDENTIAL-peersupport-');
    expect(ps).toContain('text/plain;charset=utf-8');
    expect(ps).toContain('document.body.appendChild(a)');

    const pj = read('sel_hub/sel_tool_practicejourneys.js');
    expect(pj).toContain('application/json;charset=utf-8');
    expect(pj).toContain('document.body.appendChild(a)');
    expect(pj).toContain('safeSlug');

    const adv = read('sel_hub/sel_tool_advocacy.js');
    expect(adv).toContain('Script copied to clipboard.');
    expect(adv).toContain("typeof window.SelHub.copyText === 'function'");
  });
});

describe('Wave 13C: AlloHaven, Story Stage & BehaviorLens Export Parity', () => {
  it('AlloHaven fixes print clipping, uses afterprint resets, hardens portfolio printing and confidential backups', () => {
    const ah = read('allohaven_module.js');
    expect(ah).toContain('bottom: auto !important;');
    expect(ah).toContain('overflow: visible !important;');
    expect(ah).toContain("window.addEventListener('afterprint', cleanup, { once: true })");
    expect(ah).toContain('No saved product details recorded yet.');
    expect(ah).toContain('Pop-up blocked — downloading a text copy instead.');
    expect(ah).toContain("type: 'application/json;charset=utf-8'");
    expect(ah).toContain('_hasStudentData');
  });

  it('Story Stage uses logical CSS, strips blob URLs in offline HTML fallback, wraps writes in try/catch and adds print button', () => {
    const ss = read('story_stage_module.js');
    expect(ss).toContain('padding-inline-start:24px');
    expect(ss).toContain('margin-inline-end:8px');
    expect(ss).toContain('.page{min-height:auto !important;page-break-after:always}');
    expect(ss).toContain('id="story-print-now"');
    expect(ss).toContain('src="blob:[^"]*"');
    expect(ss).toContain('.slice(0, 60)');
  });

  it('BehaviorLens centralizes safe downloads, fixes TrafficLight PNG & clipboard resolution, hardens HTML reports and expands tool exports', () => {
    const bl = read('behavior_lens_module.js');
    expect(bl).toContain('function blDocLangDir()');
    expect(bl).toContain('function blSafeDownload(blob, filename)');
    expect(bl).toContain('if (ok) resolve(true);');
    expect(bl).toContain('color-scheme: light !important;');
    expect(bl).toContain("clone.querySelectorAll('script, iframe, object, embed').forEach");
    expect(bl).toContain('FERPA-protected educational records');
    expect(bl).toContain('const standaloneReportHtml = html.replace(');
    expect(bl).toContain("panelId === 'bipdoc' && ts.bipDocument");
    expect(bl).toContain("panelId === 'dbr' && Array.isArray(ts.dbrRatings)");
    expect(bl).toContain("panelId === 'fbainterview' && Array.isArray(ts.fbaInterviews)");
    expect(bl).not.toContain('prDbr.points.slice(-15)');
    // TrafficLight PNG preserves titles via inline-styled SVG instead of removing <input>
    expect(bl).toContain('const cardBlocks = zoneConfig.map(z =>');
    expect(bl).toContain('const titleText = String(zone.title || z.name ||');
    // Runtime check for blSanitizeFilename & blDocLangDir
    const start = bl.indexOf('    function blDocLangDir()');
    const end = bl.indexOf('    function blSafeDownload(', start);
    expect(start).toBeGreaterThan(-1);
    const { blDocLangDir, blSanitizeFilename } = new Function(
      bl.slice(start, end) + '\nreturn { blDocLangDir, blSanitizeFilename };'
    )();
    expect(blSanitizeFilename('CONFIDENTIAL_my:bad/name?.csv')).toBe('CONFIDENTIAL_my_bad_name.csv');
    expect(blSanitizeFilename('a/b:c*d?.csv')).not.toMatch(/[/:*?]/);
    expect(['ltr', 'rtl']).toContain(blDocLangDir().dir);
  });
});
