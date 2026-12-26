import { describe, it, expect } from 'vitest';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const {
  verifyReports, readHtml, readPdf, compareReport, verifyCaregiver, compareCaregiver, verifyReviewPage,
} = require('../dev-tools/verify_review_kit_fidelity.cjs');
const { classifyValidation } = require('../dev-tools/audit_review_kits.cjs');
const { buildOrganizationShowcasePortal } = require('../desktop/mcp/remediation_showcase_builder.cjs');
const kit = path.resolve('review_kits/usm-cutler-2026-12');
const portfolio = path.resolve('review_kits/usm-portfolio-2026-12');
const json = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const { reports, caregiver } = json(path.join(kit, 'source_facts.json'));
const current = reports.find(r => r.year === 2025);
const directory = path.join(kit, 'remediated_documents', current.id);
const html = fs.readFileSync(path.join(directory, '01_ACCESSIBLE_HTML_PREFERRED.html'), 'utf8');

describe('Cutler source associations', () => {
  it('matches the archived LTSS text, the six editions and the review receipts', async () => {
    const { verifyLtss } = require('../dev-tools/verify_ltss_fidelity.cjs');
    expect(await verifyLtss()).toEqual({ issues: [], sourceCells: 217, rows: 83, blocks: 256, pages: 43 });
  }, 90000);

  it('reads the Braille numbers back and flags broken digits, dollars and percentages', () => {
    const { inspectReading, compareBrailleNumbers, copies } = require('../dev-tools/verify_ltss_fidelity.cjs');
    const key = json(path.join(kit, 'ltss_source_facts.json'));
    const get = filename => fs.readFileSync(path.join(kit, 'remediated_documents', key.documentId, filename), 'utf8');
    const { numbers } = inspectReading(key, get(copies.html), []);
    const brf = get(copies.brf);
    expect(numbers).toHaveLength(827);
    expect(numbers.filter(s => s.startsWith('$'))).toHaveLength(45);
    expect(numbers.filter(s => s.endsWith('%'))).toHaveLength(40);
    expect(compareBrailleNumbers(numbers, brf)).toEqual([]);
    for (const [from, to, reason] of [
      ['DV#GB-S#BED', 'DV#GB-S#B\nED', 'expected 254, found 2'],
      ['@S#EAF', '#EAF', 'expected $516, found 516'],
      ['#AH.0', '#AH', 'expected 18%, found 18'],
    ]) {
      expect(compareBrailleNumbers(numbers, brf.replace(from, to)).join(' ')).toContain(reason);
    }
  }, 15000);

  it('rejects invented bar heights, swapped monthly amounts and a lost policy in the reference itself', async () => {
    const { sourceText, checkPositions } = require('../dev-tools/ltss_source_cells.cjs');
    const key = json(path.join(kit, 'ltss_source_facts.json'));
    const source = await sourceText(fs.readFileSync(path.join(kit, 'remediated_documents', key.documentId, '00_ORIGINAL_SOURCE.pdf')));
    const rows = id => key.tables.find(t => t.id === id).rows;
    rows('figure-2')[1][2] = '0';
    const housing = rows('table-9');
    [housing[0][4], housing[1][4]] = [housing[1][4], housing[0][4]];
    rows('table-9-services')[0][3] = 'OADS Policy Manual';
    const { issues } = checkPositions(key.tables, source);
    expect(issues).toHaveLength(4);
    expect(issues.join(' ')).toContain('no printed counts');
    expect(issues.join(' ')).toContain('Section62');
    expect(issues.join(' ')).toContain('printed $516');
  }, 30000);

  it('holds a narrow-screen label swap, a lost note and a changed phone destination', () => {
    const { inspectReading } = require('../dev-tools/verify_ltss_fidelity.cjs');
    const key = json(path.join(kit, 'ltss_source_facts.json'));
    const defective = fs.readFileSync(path.join(kit, 'remediated_documents', key.documentId, '01_ACCESSIBLE_HTML_PREFERRED.html'), 'utf8')
      .replace('data-label="People served"', 'data-label="Total expenditures"')
      .replace('0/4/01/2022', '04/01/2022')
      .replace('tel:+12072873707', 'tel:+12072871877');
    const issues = [];
    inspectReading(key, defective, issues);
    expect(issues).toEqual([
      'Original narrative, source notes or reading order changed',
      'Incorrect narrow-screen label in Outreach and Referral Services',
      'Notice phone destination changed for 207-287-3707',
    ]);
  }, 15000);

  it('checks all 75 source percentages, including both series, against HTML and PDF tags', async () => {
    const { results, issues } = await verifyReports();
    expect(issues).toEqual([]);
    expect(results.map(r => [r.id, r.count])).toEqual([
      ['cutler_mrhrc_30', 21], ['cutler_mrhrc_29', 22], ['cutler_mrhrc_19', 32],
    ]);
  }, 60000);

  it('recovers all 11 historical errors when the reference itself is wrong, regardless of PDF text order', async () => {
    const { readPagePositions, compareHospitalPositions } = require('../dev-tools/cutler_source_positions.cjs');
    const key = json(path.join(kit, 'source_facts.json'));
    let changed = 0;
    for (const report of key.reports) {
      const src = fs.readFileSync(path.join(kit, 'remediated_documents', report.id, '00_ORIGINAL_SOURCE.pdf'));
      const pages = await readPagePositions(src, report.year === 2025 ? 3 : 2);
      for (const items of Object.values(pages)) items.reverse();
      expect(compareHospitalPositions(report, pages)).toEqual({ plotted: report.plotCount, issues: [] });
      const rows = report.tables.flatMap(t => t.rows);
      const prior = key.priorErrors[report.year];
      for (const [figure, name, old] of prior) {
        const row = rows.find(r => r[0] === figure && r[1] === name);
        row[row.length - 1] = old;
      }
      const { plotted, issues } = compareHospitalPositions(report, pages);
      expect(plotted).toBe(report.plotCount);
      expect(issues).toHaveLength(prior.length);
      for (const [figure, name] of prior) expect(issues.join(' ')).toContain(figure + ' / ' + name + ' printed');
      changed += issues.length;
    }
    expect(changed).toBe(11);
  }, 30000);

  it('checks source denominators, volume units, chart columns and affiliation counts independently', async () => {
    const { readPagePositions, compareHospitalPositions } = require('../dev-tools/cutler_source_positions.cjs');
    const pages = await readPagePositions(fs.readFileSync(path.join(directory, '00_ORIGINAL_SOURCE.pdf')), 3);
    const draft = structuredClone(current);
    draft.tables[0].rows[3][1] = 'Median Swing Bed Average Length of Stay (Weeks)';
    draft.tables[1].rows[0][2] = '682';
    draft.tables[2].caption = draft.tables[2].caption.replace('1,271', '1,270');
    draft.tables[3].columns = ['Service Line', 'Telehealth (%)', 'In Person (%)'];
    const messages = compareHospitalPositions(draft, pages).issues.join(' ');
    expect(messages).toContain('Length of Stay (Days) printed');
    expect(messages).toContain('Independent printed 683 | 54%');
    expect(messages).toContain('Check sample size');
    expect(messages).toContain('telehealth column order');
  }, 15000);

  it('rejects stale evidence if a source or draft changes even when the extracted table values stay the same', async () => {
    const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'cutler-copies-'));
    try {
      fs.copyFileSync(path.join(kit, 'source_facts.json'), path.join(temp, 'source_facts.json'));
      for (const report of reports) {
        const folder = path.join('remediated_documents', report.id);
        fs.cpSync(path.join(kit, folder), path.join(temp, folder), { recursive: true });
      }
      const copy = path.join(temp, 'remediated_documents', current.id);
      fs.appendFileSync(path.join(copy, '00_ORIGINAL_SOURCE.pdf'), '\n');
      fs.appendFileSync(path.join(copy, '01_ACCESSIBLE_HTML_PREFERRED.html'), '\n<!-- new edition -->');
      const result = await verifyReports(temp);
      expect(result.issues.join(' ')).toContain('Original changed');
      expect(result.issues.join(' ')).toContain('Stale or missing validation evidence');
      expect(result.results.filter(r => !r.match).map(r => r.id)).toEqual([current.id]);
    } finally {
      fs.rmSync(temp, { recursive: true, force: true });
    }
  }, 60000);

  it('rejects the original telehealth switch even when every number survives', () => {
    const switched = html.replace('43%</td><td>2%', '43%</td><td>7%').replace('19%</td><td>7%', '19%</td><td>2%');
    expect(switched.match(/\d+%/g).sort()).toEqual(html.match(/\d+%/g).sort());
    const issues = compareReport(current, readHtml(switched));
    expect(issues).toHaveLength(2);
    expect(issues.join('\n')).toContain('Obstetrics / Gynecology / Telehealth (%) expected 2%, found 7%');
    expect(issues.join('\n')).toContain('Outpatient Substance Use Services / Telehealth (%) expected 7%, found 2%');
  });

  it('uses tagged PDF cells independently and checks column order and duplicate labels', async () => {
    // Only the extracted test copy is changed. The on-disk document is untouched.
    const pdf = await readPdf(fs.readFileSync(path.join(directory, '02_TAGGED_PDF_UA2_HELD_FOR_REVIEW.pdf')));
    const [headers, ...data] = pdf.tables[3].rows;
    [headers[1], headers[2]] = [headers[2], headers[1]];
    const payments = pdf.tables[4].rows;
    const medicare = payments.find(row => row[0].text === 'Medicare Advantage ACO');
    const medicaid = payments.find(row => row[0].text === 'Medicaid ACO');
    [medicare[1], medicaid[1]] = [medicaid[1], medicare[1]];
    data[1][0].text = data[0][0].text;
    const issues = compareReport(current, pdf).join('\n');
    expect(issues).toContain('column headers');
    expect(issues).toContain('duplicate row labels');
    expect(issues).toContain('Medicare Advantage ACO / CAHs Participating (%) expected 29%, found 28%');
    expect(issues).toContain('Medicaid ACO / CAHs Participating (%) expected 28%, found 29%');
  }, 30000);

  it('holds edits to years, units, denominators, row scopes and qualifiers', () => {
    for (const [before, after] of [
      ['<h1>2025', '<h1>2024'], ['Telehealth (%)', 'Telehealth (count)'],
      ['Figure 3, n = 1,271', 'Figure 3, n = 1,270'], ['scope="row">Medicare ACO', 'scope="col">Medicare ACO'],
      ['CAHs could select all modes that applied', 'Select one mode'],
    ]) {
      expect(compareReport(current, readHtml(html.replace(before, after))).length, before).toBeGreaterThan(0);
    }
  });

  it('keeps all 358 CSV records, validation results and both portfolio hashes tied to their manifest rows', () => {
    const manifest = json(path.join(portfolio, 'usm_portfolio_manifest.json'));
    const cert = json(path.join(portfolio, 'verapdf_batch_certificate.json'));
    const refresh = json(path.join(portfolio, 'integrity_verification_report.json')).incrementalReview;
    for (const name of ['usm_portfolio_manifest.json', 'usm_portfolio_audit_ledger.csv', 'SHA256SUMS.txt', 'verapdf_batch_certificate.json']) {
      const digest = createHash('sha256').update(fs.readFileSync(path.join(portfolio, name))).digest('hex');
      expect(refresh.recordsSha256[name], name).toBe(digest);
    }
    const results = new Map(cert.results.map(r => [r.id, r]));
    const checksums = new Set(fs.readFileSync(path.join(portfolio, 'SHA256SUMS.txt'), 'utf8').trim().split(/\r?\n/));
    const [header, ...lines] = fs.readFileSync(path.join(portfolio, 'usm_portfolio_audit_ledger.csv'), 'utf8').trim().split(/\r?\n/);
    const ledger = new Set(lines);
    const csvField = value => {
      const s = Array.isArray(value) ? value.join('; ') : String(value ?? '');
      return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    expect(manifest.documents).toHaveLength(358);
    expect(ledger.size).toBe(358);
    expect(checksums.size).toBe(716);
    expect(results.size).toBe(manifest.documents.length);
    for (const row of manifest.documents) {
      expect(ledger.has(header.split(',').map(field => csvField(row[field])).join(',')), row.id).toBe(true);
      expect(results.get(row.id)).toMatchObject({
        pdfSha256: row.pdfSha256, passedChecks: row.rebuildPassedChecks, failedChecks: row.rebuildFailedChecks,
      });
      expect(checksums.has(row.pdfSha256 + '  ' + row.relativePdfPath)).toBe(true);
      expect(checksums.has(row.htmlSha256 + '  ' + row.relativeHtmlPath)).toBe(true);
      if (reports.some(r => r.id === row.id) || row.id === 'cutler_disability_doc1') {
        const summary = json(path.join(portfolio, row.relativeSummaryJsonPath));
        expect(summary.sourceFidelity).toMatchObject({ htmlSha256: row.htmlSha256, pdfSha256: row.pdfSha256 });
        expect(summary.humanReviewRequired).toBe(true);
      }
    }
    const passed = manifest.documents.reduce((sum, row) => sum + row.rebuildPassedChecks, 0);
    expect(cert.totals.totalPassedChecks).toBe(passed);
    expect(manifest.totals.rebuildPassedChecks).toBe(passed);
    for (const [name, totals] of Object.entries(manifest.totals.byShowcase)) {
      const group = manifest.documents.filter(row => row.showcase === name);
      expect(group).toHaveLength(totals.documents);
      const sum = group.reduce((n, row) => n + row.rebuildPassedChecks, 0);
      expect(totals.rebuildPassedChecks).toBe(sum);
      expect(cert.byShowcase[name].passedChecks).toBe(sum);
    }
  });
});

// Exercise the exact local pages and confirm that the script digest in each
// content security policy still matches the delivered script.
function withExample(name, run) {
  const dom = new JSDOM(fs.readFileSync(path.join(kit, name), 'utf8'), { runScripts: 'outside-only' });
  try {
    const { document: doc } = dom.window;
    const code = doc.querySelector('script').textContent;
    const pin = createHash('sha256').update(code).digest('base64');
    const csp = doc.querySelector('meta[http-equiv="Content-Security-Policy"]').content;
    expect(csp).toContain("script-src 'sha256-" + pin + "'");
    expect(csp).toContain("connect-src 'none'");
    dom.window.eval(code);
    run(doc, id => doc.getElementById(id), (el, type) => el.dispatchEvent(new dom.window.Event(type, { bubbles: true })));
  } finally {
    dom.window.close();
  }
}

describe('Caregiver access and the Cutler library', () => {
  it('recovers the five-row grid and rejects dropped slots, changed labels and a missing signature rule', async () => {
    const { verifyFacility, comparePractice, readBlankGrid } = require('../dev-tools/cutler_facility_grid.cjs');
    expect(await verifyFacility()).toEqual([]);
    const original = path.join(kit, 'remediated_documents/cutler_web_06/00_ORIGINAL_SOURCE.pdf');
    const grid = await readBlankGrid(fs.readFileSync(original));
    expect([grid.rows, grid.columns.length, grid.edges]).toEqual([5, 5, 71]);
    const reading = readHtml(fs.readFileSync(path.join(kit, 'facility-practice.html')));
    reading.tables[0].rows.splice(4, 1);
    reading.tables[0].rows[0][2].text = 'Facility Provider Number or NPI';
    reading.text = reading.text.replace('Each facility needs its own signature.', 'One signature is enough.');
    const issues = comparePractice(grid, reading).join(' ');
    expect(issues).toContain('Row 4 missing');
    expect(issues).toContain('Facility Provider Number of NPI');
    expect(issues).toContain('Each facility needs its own signature.');
  }, 30000);

  it('keeps the fourth row independent and allows only a checked fictional choice to be saved', () => {
    withExample('facility-practice.html', (doc, get, fire) => {
      const select = (id, value) => { get(id).value = value; fire(get(id), 'change'); };
      const check = () => get('check').click();
      const rows = get('slots').tBodies[0].rows;
      const firstThree = () => Array.from(rows).slice(0, 3).map(r => r.textContent);
      const start = firstThree();
      check();
      expect(doc.activeElement).toBe(get('site'));
      select('site', 'D');
      check();
      expect(doc.activeElement).toBe(get('code'));
      expect(get('code').getAttribute('aria-describedby')).toBe('feedback');
      expect(get('code').nextElementSibling).toBe(get('feedback'));
      expect(get('save').disabled).toBe(true);
      select('code', 'E');
      check();
      expect(get('feedback').textContent).toContain('another site');
      select('code', 'D');
      check();
      expect(doc.activeElement).toBe(get('role'));
      for (const site of ['D', 'E']) {
        select('site', site);
        select('code', site);
        for (const signer of ['administrator', 'owner']) {
          select('role', signer);
          expect(get('save').disabled).toBe(true);
          check();
          expect(get('save').disabled).toBe(false);
          expect(rows[3].querySelectorAll('.live')).toHaveLength(5);
          expect(rows[3].cells[2].querySelector('.live').textContent).toBe('DEMO-' + site);
          expect(rows[4].querySelectorAll('.live')).toHaveLength(0);
        }
      }
      get('reset').click();
      expect(get('save').disabled).toBe(true);
      expect(firstThree()).toEqual(start);
      expect(rows[3].querySelectorAll('.live')).toHaveLength(0);
    });
  });

  it('packs the offline meeting materials with working links and a digest for every payload', async () => {
    const { meetingFiles, checkLocalLinks, archiveFiles } = require('../dev-tools/build_cutler_meeting_kit.cjs');
    const files = meetingFiles();
    expect(files.size).toBe(37);
    expect(checkLocalLinks(files)).toBeGreaterThan(190);
    const index = files.get('index.html').toString();
    const dom = new JSDOM(index);
    try {
      expect(dom.window.document.querySelectorAll('#collection li a[href^="https://"]')).toHaveLength(88);
      expect(dom.window.document.querySelector('script,form')).toBeNull();
    } finally {
      dom.window.close();
    }
    const zip = await require('jszip').loadAsync(await archiveFiles(files), { checkCRC32: true });
    expect(Object.keys(zip.files)).toHaveLength(37);
    const rows = (await zip.file('SHA256SUMS.txt').async('string')).trim().split('\n');
    expect(rows).toHaveLength(36);
    for (const line of rows) {
      const [sum, name] = line.split('  ');
      const bytes = await zip.file(name).async('nodebuffer');
      expect(createHash('sha256').update(bytes).digest('hex'), name).toBe(sum);
      expect(bytes.equals(files.get(name)), name).toBe(true);
    }
    const small = new Map([['index.html', Buffer.from('<a href="visit.html#task">Try the task</a>')]]);
    expect(() => checkLocalLinks(small)).toThrow(/visit.html#task/);
    small.set('visit.html', Buffer.from('<h1 id="gone">Visit</h1>'));
    expect(() => checkLocalLinks(small)).toThrow(/visit.html#task/);
    small.set('visit.html', Buffer.from('<h1 id="task">Visit</h1>'));
    expect(checkLocalLinks(small)).toBe(1);
  }, 60000);

  it('rehearses the six scoring distinctions without entering or keeping participant data', () => {
    withExample('caregiver-field-guide.html', (doc, get) => {
      expect(doc.querySelector('form,input,select,textarea')).toBeNull();
      expect(get('practice').hidden).toBe(false);
      expect(get('previous').disabled).toBe(true);
      for (const code of ['I', 'B', 'H', 'M', 'W', 'S']) {
        const choose = key => doc.querySelector('#choices button[data-code="' + key + '"]').click();
        expect(get('answer').textContent).toBe('');
        choose(code === 'H' ? 'W' : 'H');
        expect(get('answer').textContent).toContain('Check the distinction.');
        choose(code);
        expect(get('answer').textContent).toContain('That matches the rubric.');
        expect(doc.querySelectorAll('[aria-pressed="true"]')).toHaveLength(1);
        get('next').click();
        expect(doc.activeElement).toBe(get('position'));
      }
      expect(get('position').textContent).toBe('Practice case 1 of 6');
      get('next').click();
      get('restart').click();
      expect(get('previous').disabled).toBe(true);
      expect(get('answer').textContent).toBe('');
    });
  });

  it('keeps the pilot sequences balanced, the worksheet counts blank and the discussion rules consistent', () => {
    const { fieldText, compareFieldGuide } = require('../dev-tools/cutler_field_guide.cjs');
    const source = fs.readFileSync(path.join(kit, 'caregiver-field-guide.html'), 'utf8');
    const text = fieldText(source);
    expect(text.match(/\[enter here\]/g)).toHaveLength(36);
    expect(text).not.toContain('date picker');
    const pilot = readHtml(fs.readFileSync(path.join(kit, 'caregiver-pilot.html'), 'utf8'));
    const data = readHtml(source);
    const groups = data.tables[0].rows.slice(1).flatMap(row => row.slice(1).map(cell => cell.text));
    for (const label of ['Contact, current', 'Contact, revised', 'Class, current', 'Class, revised']) {
      expect(groups.filter(value => value === label)).toHaveLength(2);
    }
    data.tables[0].rows[1][2].text = 'Class, current';
    data.tables[2].rows[1][1].text = '4';
    data.text = data.text.replace('7 of 8', '6 of 8');
    expect(compareFieldGuide(data, pilot, 'HTML')).toHaveLength(3);
  });

  it('compares real links, class duration, people, dollars, print and the correction register', async () => {
    expect(await verifyCaregiver()).toEqual([]);
    expect(verifyReviewPage()).toEqual([]);
    const evidence = json(path.join(kit, 'caregiver-checks.json'));
    expect(evidence).toMatchObject({ humanReviewed: false, humanReviewRequired: true });
    const data = await readPdf(fs.readFileSync(path.join(kit, 'caregiver-guide.pdf')));
    const [, family, respite] = data.tables[0].rows;
    [family[1], respite[1]] = [respite[1], family[1]];
    expect(compareCaregiver(caregiver, data, 'PDF').join(' ')).toContain('People served expected 2,382, found 252');
  }, 30000);

  it('holds changed contact destinations, course length, units and fiscal years', () => {
    const guide = fs.readFileSync(path.join(kit, 'caregiver.html'), 'utf8');
    for (const [before, after] of [
      ['tel:+12073966500', 'tel:+12073966501'], ['mailto:info@agemaine.org', '#contact'],
      ['two hours each week for six weeks', 'two hours in total'], ['Total spent', 'Monthly cost'],
      ['Table 7, federal fiscal year 2023', 'Table 7, state fiscal year 2023'],
      ['https://www.agemaine.org/events/', 'https://www.agemaine.org/'],
    ]) {
      expect(compareCaregiver(caregiver, readHtml(guide.replace(before, after)), 'HTML').length, before).toBeGreaterThan(0);
    }
  });

  it('catches switched phone labels and narrative numbers even with correct links and table cells', async () => {
    const guide = fs.readFileSync(path.join(kit, 'caregiver.html'), 'utf8');
    const switchText = (str, a, b) => str.replace(a, 'TEMPORARY').replace(b, a).replace('TEMPORARY', b);
    const draft = readHtml(switchText(guide, '207-396-6500', '1-800-427-7411'));
    expect(compareCaregiver(caregiver, draft, 'HTML')).toEqual([
      'Displayed local, toll-free or email contact does not match its link',
    ]);
    const htmlCopy = readHtml(switchText(guide, 'served 2,382 people', 'served 252 people'));
    const pdfCopy = await readPdf(fs.readFileSync(path.join(kit, 'caregiver-guide.pdf')));
    pdfCopy.text = pdfCopy.text.replace('In this excerpt, 2,382', 'In this excerpt, 252');
    for (const [name, copy] of [['HTML', htmlCopy], ['PDF', pdfCopy]]) {
      expect(compareCaregiver(caregiver, copy, name)).toEqual(['Sentence alternative disagrees with Table 7']);
    }
  }, 30000);

  it('keeps the guide available without scripts and isolates the switched-count example', () => {
    withExample('caregiver.html', (doc, get) => {
      expect(get('practice').hidden).toBe(false);
      get('size').click();
      expect(get('size').getAttribute('aria-pressed')).toBe('true');
      get('steps').click();
      expect(doc.activeElement.name).toBe('route');
      doc.querySelector('[value=email]').click();
      doc.querySelector('[value=six]').click();
      get('steps').click();
      expect(get('steps-result').textContent).toContain('info@agemaine.org');
      expect(get('steps-result').textContent).toContain('two hours each week for six weeks');
      get('reset-steps').click();
      expect(get('steps-result').textContent).toBe('');
      doc.querySelector('[value=money]').click();
      get('check').click();
      expect(get('result').textContent).toContain('amount spent');
      get('again').click();
      expect(doc.activeElement.name).toBe('people');
      const fixed = doc.querySelector('#table table').outerHTML;
      get('mix').click();
      expect(get('sim-status').textContent).toContain('0 of 2 program-to-count matches');
      get('repair').click();
      expect(get('sim-status').textContent).toContain('2 of 2 program-to-count matches');
      expect(doc.querySelector('#table table').outerHTML).toBe(fixed);
      expect(doc.querySelector('form')).toBeNull();
    });
    const source = readHtml(fs.readFileSync(path.join(kit, 'caregiver.html'), 'utf8'));
    expect(source.text).toContain('info@agemaine.org');
    expect(source.text).toContain('two hours each week for six weeks');
    expect(source.tables[0].rows).toHaveLength(3);
  });

  it('adds the proposed costs and keeps every affected version on hold until checked', () => {
    withExample('caregiver-pilot.html', (doc, get) => {
      const dollars = cell => Number(cell.textContent.replace(/[$,]/g, ''));
      const costs = [...doc.querySelectorAll('table.costs tbody td')].map(dollars);
      expect(costs.reduce((a, b) => a + b, 0)).toBe(10000);
      expect(dollars(doc.querySelector('table.costs tfoot td'))).toBe(10000);
      expect(get('editions').disabled).toBe(true);
      get('revise').click();
      get('web').click();
      get('print').click();
      expect(get('decision').textContent).toContain('Audio script');
      get('audio').click();
      expect(get('decision').textContent).toContain('owner still needs to review');
      get('web').click();
      expect(get('decision').textContent).toContain('Hold');
      get('restart').click();
      expect(get('editions').disabled).toBe(true);
      expect(doc.querySelector(':checked')).toBeNull();
    });
  });

  it('retains both entry points, scopes, native links and all 88 drafts after reset', () => {
    expect(fs.readFileSync(path.join(kit, 'index.html'), 'utf8')).toBe(fs.readFileSync(path.join(kit, '00_START_HERE.html'), 'utf8'));
    withExample('index.html', (doc, get, fire) => {
      const visible = () => [...doc.querySelectorAll('.doc-card')].filter(row => !row.hidden);
      expect(visible()).toHaveLength(88);
      expect(doc.querySelector('a[href="caregiver.html"]')).toBeTruthy();
      expect(get('cutler_web_06').querySelector('a[href="facility-practice.html"]')).toBeTruthy();
      expect(get('cutler_web_06').dataset.scope).toBe('hold');
      expect(get('cutler_disability_doc1').dataset.scope).toBe('tables');
      get('scopeFilter').value = 'hold';
      fire(get('scopeFilter'), 'change');
      expect(visible()).toHaveLength(4);
      get('scopeFilter').value = 'tables';
      fire(get('scopeFilter'), 'change');
      expect(visible().map(card => card.id)).toEqual(['cutler_disability_doc1']);
      expect(get('cutler_web_02').textContent).toContain('25–263');
      get('scopeFilter').value = 'charts';
      fire(get('scopeFilter'), 'change');
      get('sortFilter').value = 'title';
      fire(get('sortFilter'), 'change');
      expect(visible().map(card => card.id)).toEqual(reports.map(r => r.id));
      get('docFilter').value = 'TELEHEALTH 2025';
      fire(get('docFilter'), 'input');
      expect(visible().map(card => card.id)).toEqual([current.id]);
      get('docFilter').value = 'no matches at all';
      fire(get('docFilter'), 'input');
      expect(get('emptyRow').hidden).toBe(false);
      get('emptyResetBtn').click();
      expect(doc.activeElement).toBe(get('docFilter'));
      expect(visible()).toHaveLength(88);
      expect(get('emptyRow').hidden).toBe(true);
    });
  });
});

describe('Review kit status', () => {
  it('separates available evidence, automated failures, baselines and recorded human reviews', () => {
    const valid = { beforeFailed: 8, afterFailed: 0, afterPassed: 19, axeViolations: 0 };
    expect(classifyValidation(valid)).toEqual({ clean: true, baseline: false, humanReviewed: false });
    for (const change of [
      { afterFailed: 2 }, { afterPassed: null }, { afterPassed: 0 }, { axeViolations: 1 },
      { after: { axeMobile: { violations: 1 } } }, { axeCoreWcag22AA: { mobile320OverflowPx: 2 } },
      { axeCoreWcag22Aa: { violations: 0, byViewport: { 320: { violations: 1 } } } },
      { axeCore: { violations: 0, byViewport: { 320: { overflow: 6 } } } },
      { comprehensiveQa: { stage1Fails: ['broken heading'] } }, { remediated: { failedRules: 1 } },
      { verapdfUa2: { after: { isCompliant: false } } },
      { remediated: { axe320: { violations: 1 } } }, { remediated: { stage2Speech: { failCount: 1 } } },
      { sourceFidelity: { htmlMatched: true, pdfMatched: false } },
    ]) {
      expect(classifyValidation({ ...valid, ...change, humanReviewed: true })).toMatchObject({ clean: false, humanReviewed: true });
    }
    expect(classifyValidation({ beforeFailed: 8, status: 'baseline_audited_pending_remediation' })).toMatchObject({ baseline: true, clean: false });
  });

  it('keeps missing human review visible even after zero failures in the generated showcase', () => {
    const outputDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cutler-review-'));
    try {
      const { indexPath, summaryPath } = buildOrganizationShowcasePortal({
        outputDir, results: [
          { id: 'unknown', newFailedChecks: null },
          { id: 'pending', newFailedChecks: 0, newPassedChecks: 17, needsReview: false },
          { id: 'failed', newFailedChecks: 1, newPassedChecks: 16, humanReviewed: true },
          { id: 'checked', newFailedChecks: 0, newPassedChecks: 17, humanReviewed: true },
          { id: 'wrong', newFailedChecks: 0, newPassedChecks: 17, humanReviewed: true, sourceFidelity: { htmlMatched: false, pdfMatched: true } },
          { id: 'overflow', newFailedChecks: 0, newPassedChecks: 17, humanReviewed: true, overflow320Px: 10 },
        ],
      });
      const summary = json(summaryPath);
      expect(summary).toMatchObject({ validatorResultsCount: 5, zeroFailureCount: 4, humanReviewedCount: 4, needsReviewCount: 5 });
      expect(summary.results.map(doc => doc.needsReview)).toEqual([true, true, true, false, true, true]);
      const doc = new JSDOM(fs.readFileSync(indexPath, 'utf8'));
      try {
        const rows = [...doc.window.document.querySelectorAll('tr[data-needs-review]')];
        const byId = new Map(rows.map(row => [row.dataset.title, row]));
        expect(['unknown', 'pending', 'failed', 'checked', 'wrong', 'overflow'].map(id => byId.get(id)?.dataset.needsReview))
          .toEqual(['1', '1', '1', '0', '1', '1']);
        expect(byId.get('pending').textContent).toContain('Human review pending');
        expect(byId.get('failed').textContent).toContain('Further review needed');
      } finally {
        doc.window.close();
      }
    } finally {
      fs.rmSync(outputDir, { recursive: true, force: true });
    }
  });
});
