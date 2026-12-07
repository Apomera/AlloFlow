import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = (p) => readFileSync(p, 'utf8');

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe('Wave 14A: Educator Evaluation, Share Helper & School Rewards Apps Script', () => {
  it('Share Helper accepts AlloFlow pinned-SHA256 CSP packet AND evidence prose containing style=/javascript:, while still rejecting untrusted active markup', () => {
    const gsSrc = read('apps_script/educator_evaluation_share/Code.gs');
    const panelSrc = read('educator_evaluation_source.jsx');
    const portalHtml = read('apps_script/educator_evaluation/Portal.html');

    // Portal.html is freshly rebuilt and ships the pinned SHA-256 CSP (no stale unsafe-inline)
    expect(portalHtml).toContain('sha256-fTDVGfIgM4iAWN0OFFNZZm98W3S8XztTHfqdb11Wu0E=');
    expect(gsSrc).toContain('sha256-fTDVGfIgM4iAWN0OFFNZZm98W3S8XztTHfqdb11Wu0E=');
    expect(gsSrc).not.toContain("script-src 'unsafe-inline'");
    expect(gsSrc).toContain('CONFIDENTIAL - Evaluation packet ');
    expect(panelSrc).toContain("\\u2028");
    expect(panelSrc).toContain("\\u2029");

    // Runtime round-trip: real CSP meta tag + prose mentioning "style=" and "javascript:" passes eePacketPayload_
    const sandbox = {};
    vm.createContext(sandbox);
    vm.runInContext(gsSrc, sandbox);
    const packet = {
      kind: 'alloflow-educator-evaluation-packet',
      version: 1,
      packetType: 'educator',
      packetId: 'packet-wave14-01',
      issuedAt: '2026-12-06T12:00:00.000Z',
      teacherId: 'teacher-01',
      includeNames: false,
      config: { academicYear: '2026-27', organization: 'Example District' },
      teachers: [{ id: 'teacher-01', code: 'T-01', name: 'T-01' }],
      walkthroughs: [{
        id: 'walk-1', teacherId: 'teacher-01', date: '2026-11-01', publishedAt: '2026-11-02T12:00:00.000Z',
        evidence: 'Students discussed javascript: links and writing style=narrative in class.',
        componentTags: ['2C'],
      }],
      observations: [], spms: [], comments: [],
    };
    const exportedHtml = '<!doctype html><html lang="en" dir="ltr"><head><meta charset="utf-8">'
      + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'sha256-fTDVGfIgM4iAWN0OFFNZZm98W3S8XztTHfqdb11Wu0E=\'; style-src \'unsafe-inline\'; img-src data:; object-src \'none\'; frame-src \'none\'; connect-src \'none\'; base-uri \'none\'; form-action \'none\'">'
      + '<meta name="referrer" content="no-referrer"></head><body><main>'
      + '<div class="evidence">Students discussed javascript: links and writing style=narrative in class.</div>'
      + '</main><script type="application/json" id="allo-evaluation-packet">'
      + JSON.stringify(packet).replace(/</g, '\\u003c')
      + '</script><script>' + sandbox.EE_PACKET_RESPONSE_SCRIPT + '</script></body></html>';

    const parsed = sandbox.eePacketPayload_(exportedHtml);
    expect(parsed.packetId).toBe('packet-wave14-01');

    // Re-rendered HTML from eeRenderPacketHtml_ also passes eePacketPayload_ cleanly and uses pinned CSP
    const rebuilt = sandbox.eeRenderPacketHtml_(parsed);
    expect(rebuilt).toContain("script-src 'sha256-fTDVGfIgM4iAWN0OFFNZZm98W3S8XztTHfqdb11Wu0E='");
    expect(rebuilt).toContain('<main>');
    expect(rebuilt).toContain('@media print');
    expect(() => sandbox.eePacketPayload_(rebuilt)).not.toThrow();

    // Still fails closed on arbitrary http-equiv meta (e.g., refresh) and active tag attributes
    expect(() => sandbox.eePacketPayload_(exportedHtml.replace('</head>', '<meta http-equiv="refresh" content="0;url=https://evil.test"></head>'))).toThrow(/untrusted active markup/);
    expect(() => sandbox.eePacketPayload_(exportedHtml.replace('</main>', '<img src=x onerror="alert(1)"></main>'))).toThrow(/untrusted active markup/);
    expect(() => sandbox.eePacketPayload_(exportedHtml.replace('</main>', '<p style="color:red">x</p></main>'))).toThrow(/untrusted active markup/);
  });

  it('Educator Evaluation and School Rewards Apps Script harden formula guards, clickjacking headers, and print/download hygiene', () => {
    const eeGs = read('apps_script/educator_evaluation/Code.gs');
    expect(eeGs).toContain('[\\t\\r\\n]|[\\u0000-\\u0020\\u00A0\\uFEFF]*[=+\\-@|]');

    const srGs = read('apps_script/school_rewards/Code.gs');
    expect(srGs).toContain('HtmlService.XFrameOptionsMode.DEFAULT');
    expect(srGs).toContain("'(?:[\\t\\r\\n]|[\\s\\u00A0\\uFEFF]*[=+\\-@|])".replace("'(?:", "'+(?:"));

    const srPortal = read('apps_script/school_rewards/Portal.html');
    expect(srPortal).toContain('color-scheme:light!important');
    expect(srPortal).toContain('#checkout-receipt [data-print-receipt]{display:none!important}');
    expect(srPortal).toContain('#claim-coupons{position:static!important;inset:auto!important;overflow:visible!important');
    expect(srPortal).toContain("'\\uFEFF'+rows.map");
    expect(srPortal).toContain('CONFIDENTIAL-school-rewards-student-record-');
    expect(srPortal).toContain('},1500)');
  });
});

describe('Wave 14B & 14C: Word Sounds, Fluency, Report Writer, SPED, Seating, Dispro, Comms & Research', () => {
  it('Word Sounds, Fluency and Report Writer harden CSP, offline escaping, RTL print, clipboard fallback and revokes', () => {
    const ws = read('word_sounds_module.js');
    expect(ws).toContain('img-src data: blob: https:;');
    expect(ws).toContain('const wsDownloadPrintHtml =');
    expect(ws).toContain('CONFIDENTIAL');
    expect(ws).toContain("\\u2028");
    const wsSetup = read('word_sounds_setup_source.jsx');
    expect(wsSetup).toContain('application/json;charset=utf-8');
    expect(wsSetup).toContain('1500');

    const fl = read('fluency_module.js');
    expect(fl).toContain('\\v\\f\\u00A0\\uFEFF');
    expect(fl).toContain('text-align:end');
    expect(fl).toContain('CONFIDENTIAL_Fluency_Score_Sheet_');
    expect(fl).toContain('1500');

    const rw = read('report_writer_module.js');
    expect(rw).toContain('text-align:start');
    expect(rw).toContain('padding-inline-start:20px');
    expect(rw).toContain('const rwExecCopyFallback =');
    expect(rw).toContain('CONFIDENTIAL_report_');
    expect(rw).toContain('setTimeout(revoke, 1500)');
    expect(rw).toContain("typeof downloadHtmlFile === 'function'");
  });

  it('SPED Timelines, Seating Chart, Disproportionality, Family Announcements, Comms Studio and Research Hub harden export parity', () => {
    const sped = read('sped_timelines_module.js');
    expect(sped).toContain("CONFIDENTIAL-sped-timelines-");
    expect(sped).toMatch(/ics\.indexOf\(["']BEGIN:VEVENT["']\) === -1/);
    expect(sped).toContain('\\x00-\\x08\\x0b\\x0c\\x0e-\\x1f\\x7f');

    const seat = read('seating_chart_module.js');
    expect(seat).toContain('fill="#ffffff"');
    expect(seat).toContain('CONFIDENTIAL-');
    expect(seat).toContain('<title>');

    const dispro = read('dispro_analyzer_module.js');
    expect(dispro).toContain('DISPRO_FLAG_TEXT[f]');
    expect(dispro).toContain('Small-Cell Privacy Notice');

    const fam = read('family_announcements_module.js');
    expect(fam).toContain('section{break-inside:avoid}');
    expect(fam).toContain('onafterprint');
    expect(fam).toContain(';charset=utf-8');

    const comms = read('communications_studio_module.js');
    expect(comms).toContain('&#39;');
    expect(comms).toMatch(/<!doctype html><html lang=/);
    expect(comms).toContain('<meta charset="utf-8">');
    expect(comms).toMatch(/document\.execCommand\(["']copy["']\)/);
    expect(comms).toContain('onafterprint');

    const rh = read('research_hub_module.js');
    expect(rh).toMatch(/document\.execCommand\(["']copy["']\)/);
    expect(rh).toContain('Working Hypothesis / Thesis');
    expect(rh).toContain('Evidence Cards (');
    expect(rh).toContain('Captured Tool Artifacts (');
    expect(rh).toContain('application/json;charset=utf-8');

    const rhe = read('research_hub_educator_module.js');
    expect(rhe).toContain('text/markdown;charset=utf-8');
    expect(rhe).toContain('<ul>');
    expect(rhe).toMatch(/statusTone === ["']error["']/);
  });
});
