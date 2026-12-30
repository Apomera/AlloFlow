import {describe, it, expect} from 'vitest';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
const Source = require('../desktop/mcp/remediation_reading_source.cjs');
const QA = require('../desktop/mcp/remediation_delivery_qa.cjs');
const Codes = require('../desktop/mcp/remediation_spoken_codes.cjs');

function memPkg(files) {
  const map = new Map(Object.entries(files).map(([k, v]) => [k, Buffer.isBuffer(v) ? v : Buffer.from(String(v), 'utf8')]));
  return {
    files: [...map.keys()],
    read: (f) => map.get(f)
  };
}

describe('Showcase parity carry-overs for next connector revision', () => {
  it('excludes technical audio-unavailable, audio-pending, and schedule production notices from reading plans', () => {
    const html = '<html lang="en"><body><main>' +
      '<section data-allo-audio-unavailable="1"><h2>Audio Read-Along Unavailable</h2><p>Piper TTS offline.</p></section>' +
      '<section data-allo-audio-pending="1"><p>Audio Pending Regeneration.</p></section>' +
      '<p data-pps-schedule-note="1">Internal production note.</p>' +
      '<h1>Bell Schedule</h1><p>Classes begin at 8:00 AM.</p>' +
      '</main></body></html>';
    const plan = Source.structuredPlan(html, {language: 'en'});
    const joined = plan.rows.map(r => r.text).join(' ');
    expect(joined).toContain('Bell Schedule');
    expect(joined).toContain('Classes begin at 8:00 AM.');
    expect(joined).not.toContain('Audio Read-Along Unavailable');
    expect(joined).not.toContain('Audio Pending Regeneration');
    expect(joined).not.toContain('Internal production note');
  });

  it('flags data tables missing <th> headers, classroom join codes, and staff/reading table count mismatches without leaking secrets', () => {
    const web = '<html lang="en"><head><title>Assignment</title></head><body><main>' +
      '<h1>Class Schedule</h1>' +
      '<p>Google Classroom Block 1: abcd1234</p>' +
      '<table><caption>Hours</caption><tr><td>Mon</td><td>8:00</td></tr><tr><td>Tue</td><td>8:00</td></tr></table>' +
      '</main></body></html>';
    const review = '<html lang="en"><head><title>Review</title></head><body><main>' +
      '<h1>Class Schedule</h1><p>Tables omitted in draft.</p>' +
      '</main></body></html>';
    const res = QA.inspectDelivery('virtual', {
      package: memPkg({
        'remediated_documents/001_test/03_ACCESSIBLE_WEB_VERSION.html': web,
        'remediated_documents/001_test/04_HUMAN_REVIEW_COPY_UNSIGNED.html': review
      })
    });
    expect(res.byType['table-missing-headers']).toBe(1);
    expect(res.byType['classroom-access-code']).toBe(1);
    expect(res.byType['staff-table-mismatch']).toBe(1);
    // Privacy check: never echo the join code itself in issue details
    expect(JSON.stringify(res.issues)).not.toContain('abcd1234');
  });

  it('does not flag accessible tables with <th> headers or matching staff review tables', () => {
    const tableHtml = '<table><caption>Hours</caption><thead><tr><th scope="col">Day</th><th scope="col">Time</th></tr></thead><tbody><tr><th scope="row">Mon</th><td>8:00</td></tr></tbody></table>';
    const web = '<html lang="en"><head><title>Schedule</title></head><body><main><h1>Schedule</h1>' + tableHtml + '</main></body></html>';
    const review = '<html lang="en"><head><title>Review</title></head><body><main><h1>Schedule</h1>' + tableHtml + '</main></body></html>';
    const res = QA.inspectDelivery('virtual', {
      package: memPkg({
        'remediated_documents/002_clean/03_ACCESSIBLE_WEB_VERSION.html': web,
        'remediated_documents/002_clean/04_HUMAN_REVIEW_COPY_UNSIGNED.html': review
      })
    });
    expect(res.byType['table-missing-headers']).toBeUndefined();
    expect(res.byType['classroom-access-code']).toBeUndefined();
    expect(res.byType['staff-table-mismatch']).toBeUndefined();
  });

  it('spells school and statutory initialisms in localized speech while keeping pronounceable acronyms intact', () => {
    const es = Codes.spokenCodes('Horario DHS, CBHS, FTE y 29-A MRS en PATHS y CASAS.', 'es');
    expect(es.text).toContain('de, hache, ese');
    expect(es.text).toContain('ce, be, hache, ese');
    expect(es.text).toContain('efe, te, e');
    expect(es.text).toContain('eme, erre, ese');
    expect(es.text).toContain('PATHS');
    expect(es.text).toContain('CASAS');
    expect(es.replacements).toBeGreaterThanOrEqual(4);
  });
});
