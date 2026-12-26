'use strict';

// Exercise a real, full archive. A successful initialize/list is insufficient for
// conversion, saved scan readings and validation failures in an installed server.
// npm run verify:mcpb-documents -- [path/to/full.mcpb] [--with-validators]
// Keep the missing-Java case deterministic by default. The opt-in run must
// actually pass the independent checks and bind them to the exported bytes.
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { createHash } = require('node:crypto');
const { once } = require('node:events');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const Zip = require('jszip');
const X = require('../runtime_assets/document/sheetjs-0.20.3/xlsx.full.min.js');
const { DEFAULT_BUNDLE, extractArchive, assertSourceBytes, rpcClient } = require('../desktop/mcp/verify_mcpb_artifact.cjs');

const args = process.argv.slice(2);
const withValidators = args.includes('--with-validators');
const inputs = args.filter(arg => arg !== '--with-validators');
if (inputs.length > 1 || inputs[0]?.startsWith('--')) {
  throw new Error('Usage: node dev-tools/verify_mcpb_documents.cjs [bundle.mcpb] [--with-validators]');
}

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const read = file => fs.readFileSync(file, 'utf8');
const json = file => JSON.parse(read(file));
const privateMarkers = /HiddenToken47|DeepToken96|DraftName47|SecretName96|private-url-47/i;
const link = 'https://example.invalid/registration/art';

function workbook(wide, bookType = 'xlsx') {
  const book = X.utils.book_new();
  const sheet = X.utils.aoa_to_sheet([['Course', 'Day'], ['Art', 'Tuesday'], ['Music', 'Thursday']]);
  sheet.A2.l = { Target: link };
  X.utils.sheet_add_aoa(sheet, [['LateRow501']], { origin: 'A501' });
  if (wide) X.utils.sheet_add_aoa(sheet, [['AtLimit', 'BeyondLimit']], { origin: 'CV2' });
  X.utils.book_append_sheet(book, sheet, 'Event');
  for (const [level, name, value] of [[1, 'DraftName47', 'HiddenToken47'], [2, 'SecretName96', 'DeepToken96']]) {
    const hidden = X.utils.aoa_to_sheet([['Notes'], [value]]);
    hidden.A2.l = { Target: 'https://example.invalid/private-url-47' };
    X.utils.book_append_sheet(book, hidden, name);
    X.utils.book_set_sheet_visibility(book, level, level);
  }
  return X.write(book, { bookType, type: 'buffer' });
}

test('installed document tools', { timeout: 480000 }, async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'allo-doc-'));
  const archive = path.join(root, 'package');
  const data = path.join(root, 'documents');
  const file = name => path.join(data, name);
  const write = (name, bytes) => fs.writeFileSync(file(name), bytes);
  let proc;
  t.after(async () => {
    if (proc && proc.exitCode === null && proc.signalCode === null) {
      const closed = once(proc, 'close');
      proc.stdin.end();
      // Let the server finish its bounded dispatch, browser and stdout shutdown.
      // Killing it during browser close can leave a child holding the extraction on Windows.
      const timer = setTimeout(() => proc.kill(), 15000);
      try { await closed; } finally { clearTimeout(timer); }
    }
    await fs.promises.rm(root, { recursive: true, force: true, maxRetries: 10, retryDelay: 250 });
  });
  fs.mkdirSync(data);
  fs.mkdirSync(archive);
  extractArchive(path.resolve(inputs[0] || DEFAULT_BUNDLE), archive);
  assertSourceBytes(archive, undefined, { requirePlaywright: true });
  const manifest = json(path.join(archive, 'manifest.json'));
  const env = {
    ...process.env, ALLOFLOW_MCP_ALLOWED_ROOTS: data, ALLOFLOW_MCP_NO_KEY_FILES: '1',
    ALLOFLOW_MCP_STATE_DIR: path.join(root, 'state'), ALLOFLOW_MCP_TOOLSETS: '',
    ALLOFLOW_MCP_ASSETS_DIR: path.join(archive, 'assets'), ALLOFLOW_MCP_SKILLS_DIR: path.join(archive, 'skills'),
  };
  if (!withValidators) env.ALLOFLOW_MCP_JAVA_BIN = path.join(root, 'intentionally-missing-java');
  for (const key of Object.keys(env)) if (/API_KEY|SECRET|PASSWORD|TOKEN|^NODE_(PATH|OPTIONS)$/i.test(key)) delete env[key];
  proc = spawn(process.execPath, [path.join(archive, manifest.server.entry_point)], {
    cwd: archive, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'], env,
  });
  const rpc = rpcClient(proc, 120000);
  let id = 0;
  const init = await rpc(++id, 'initialize', {
    protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'offline-document-test', version: '1' },
  });
  assert.equal(init.serverInfo.version, manifest.version);
  proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
  const request = async (name, args) => {
    const result = await rpc(++id, 'tools/call', { name, arguments: args });
    assert.ok(!result.isError, name + ' ' + JSON.stringify(result.content?.[0]?.text)?.slice(0, 350));
    return result;
  };
  const call = async (name, args) => (await request(name, args)).structuredContent;
  const fixtures = require('../desktop/mcp/remediation_headless_driver.cjs').createDriver({ log() {} });
  write('source.pdf', fixtures._buildSelfTestPdf());
  write('schedule.xlsx', workbook(false));
  write('limits.xlsx', workbook(true));
  write('course.csv', 'Course,Day\nArt,Tuesday\nMusic,Thursday\n');
  write('course.txt', 'Our class will visit the art studio on Tuesday morning.');
  write('course.md', '# Art class\n\nOur class will visit the art studio on Tuesday morning.');

  await t.test('visible worksheets, links, sparse rows and bounded columns', async () => {
    for (const [name, limited] of [['schedule.xlsx', false], ['limits.xlsx', true]]) {
      const response = await request('extract_document_text', { file_path: file(name) });
      assert.doesNotMatch(JSON.stringify(response), privateMarkers);
      const result = response.structuredContent;
      assert.equal(result.skippedHiddenSheets, 2);
      assert.equal(result.sheetCount, 1);
      assert.equal(result.truncatedRows, 0);
      assert.equal(result.truncatedColumns, Number(limited));
      assert.equal(result.reviewRequired, limited);
      assert.ok(result.text.includes(link));
      assert.match(result.text, /LateRow501/);
      if (limited) assert.match(result.text, /AtLimit/);
      assert.doesNotMatch(result.text, /BeyondLimit/);
    }
  });

  await t.test('OpenDocument sheets use table styles for visibility', async () => {
    const zip = await Zip.loadAsync(Buffer.from(workbook(false, 'ods')));
    const content = await zip.file('content.xml').async('string');
    const hidden = '<style:style style:name="masked" style:family="table"><style:table-properties table:display="false"/></style:style>';
    zip.file('content.xml', content.replace('</office:automatic-styles>', hidden + '</office:automatic-styles>')
      .replace(/(table:name="(?:DraftName47|SecretName96)" table:style-name=")ta1/g, '$1masked'));
    write('schedule.ods', await zip.generateAsync({ type: 'nodebuffer' }));
    const result = await request('extract_document_text', { file_path: file('schedule.ods') });
    assert.doesNotMatch(JSON.stringify(result), privateMarkers);
    assert.equal(result.structuredContent.skippedHiddenSheets, 2);
    assert.equal(result.structuredContent.sheetCount, 1);
    assert.match(result.structuredContent.text, /Tuesday/);
  });

  // Answer the workbook requests locally so a later round, report or export
  // cannot reintroduce the hidden sheets after a clean first prompt.
  for (const name of ['schedule.xlsx', 'schedule.ods', 'course.csv', 'course.txt', 'course.md', 'source.pdf']) {
    await t.test('agent request for ' + name, async () => {
      const { runId: run_id } = await call('pdf_remediate_agent_start', {
        file_path: file(name), output_dir: file('out'), fix_passes: 0, max_run_minutes: 2,
      });
      let terminal = false;
      try {
        for (let attempt = 0; attempt < 15; attempt++) {
          const reply = await request('remediation_agent_requests', { run_id, wait_seconds: 10, include_images: true });
          assert.doesNotMatch(JSON.stringify(reply), privateMarkers);
          if (name.endsWith('.xlsx') && reply.structuredContent.status !== 'running') {
            terminal = true;
            assert.equal(reply.structuredContent.status, 'completed');
            const { files } = reply.structuredContent.result;
            assert.doesNotMatch(read(files.report), privateMarkers);
            assert.doesNotMatch(read(files.accessibleHtml), privateMarkers);
            assert.ok(read(files.accessibleHtml).includes(link));
            const { contentCoverage } = json(files.report);
            assert.equal(contentCoverage.status, 'matched');
            assert.equal(contentCoverage.workbook.skippedHiddenSheets, 2);
            return;
          }
          assert.equal(reply.structuredContent.status, 'running');
          const pending = reply.structuredContent.pendingRequests;
          if (!pending?.length) continue;
          const images = reply.content.filter(item => item.type === 'image');
          if (name === 'source.pdf') {
            assert.ok(images.length);
            for (const image of images) {
              assert.equal(image.mimeType, 'image/jpeg');
              assert.equal(Buffer.from(image.data, 'base64').subarray(0, 3).toString('hex'), 'ffd8ff');
            }
          } else {
            assert.equal(images.length, 0);
            assert.ok(pending.every(item => item.kind === 'text'));
            const prompt = pending.map(item => item.prompt).join(' ');
            assert.match(prompt, /Tuesday/);
            if (name.endsWith('.xlsx')) {
              assert.doesNotMatch(prompt, /Skipped 2 hidden worksheet/);
              for (const item of pending) {
                let text = fixtures._selfTestScriptedReply(item.prompt);
                if (item.prompt.includes('Return ONLY a JSON array')) {
                  assert.match(item.prompt, /extracting a spreadsheet/);
                  assert.ok(item.prompt.includes(link));
                  text = JSON.stringify([
                    { type: 'h1', text: 'Schedule', id: 'schedule' },
                    { type: 'h2', text: 'Event', id: 'event' },
                    { type: 'table', caption: '', headers: ['Course', 'Day'], rows: [
                      ['<a href="' + link + '">Art</a>', 'Tuesday'], ['Music', 'Thursday'], ['LateRow501', ''],
                    ] },
                  ]);
                }
                await call('remediation_agent_respond', { run_id, request_id: item.requestId, text });
              }
              continue;
            }
          }
          return;
        }
        assert.fail('No pending model request');
      } finally {
        if (!terminal) {
          await call('remediation_agent_cancel', { run_id });
          let status;
          for (let attempt = 0; attempt < 10; attempt++) {
            ({ status } = await call('remediation_agent_requests', { run_id, wait_seconds: 2, include_images: false }));
            if (status !== 'running') break;
          }
          assert.equal(status, 'cancelled');
        }
      }
    });
  }

  const html = '<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Jardín</title></head>' +
    '<body><main><h1>Jardín</h1><p>El año escolar comienza el próximo sábado. El niño trajo una piña.</p>' +
    '<p><a href="#obs">Observation</a></p><form><label for="obs">Condition</label>' +
    '<input id="obs" value="Frost present"><input type="file" value="FileMarker">' +
    '<input type="hidden" value="HiddenMarker"><textarea hidden>SecretMarker</textarea>' +
    '<label for="pin">PIN</label><input id="pin" name="pin" type="password" autocomplete="current-password" value="SecretMarkerPIN">' +
    '<div aria-hidden="true"><input type="password" value="PrivateMarkerPW"><input value="PrivateMarker"></div></form></main></body></html>';
  write('notice.html', html);
  const original_path = file('source.pdf');
  const alt = (format, options) => call('export_alt_format', { file_path: file('notice.html'), format, ...options });

  await t.test('standalone and bundled comparisons use the readable original', async () => {
    const result = await alt('before_after', { original_path });
    const preview = read(result.output);
    assert.match(preview, /Simulated reading preview/);
    assert.match(preview, /AlloFlow connector self test/);
    assert.doesNotMatch(preview, /Blank \/ Image-Only/);
  });

  const verifierMode = withValidators ? 'independent verification' : 'missing verifiers';
  await t.test('dry run, existing files, repeat exports and ' + verifierMode, async () => {
    const preview = file('preview-only');
    await alt('bundle', { output_dir: preview, dry_run: true });
    assert.ok(!fs.existsSync(preview));
    write('notice.brf', 'approved');
    write('notice_bundle_manifest.json', 'existing');
    const brf = await alt('brf', { output_dir: file('individual') });
    const result = await alt('bundle', {
      formats: ['html', 'brf', 'epub', 'pdfua2', 'before_after'], low_vision_toolbar: true, original_path,
    });
    const { artifacts } = result;
    assert.equal(result.reviewRequired, true);
    assert.deepEqual(json(result.manifestPath).artifacts, artifacts);
    assert.match(read(artifacts.before_after.path), /AlloFlow connector self test/);
    assert.equal(artifacts.brf.reviewRequired, true);
    assert.ok(brf.diacriticsSimplified >= 5);
    assert.equal(artifacts.brf.diacriticsSimplified, brf.diacriticsSimplified);
    assert.match(result.warnings.join(' '), /diacritic/i);
    const epubCheck = artifacts.epub.epubValidation;
    assert.equal(epubCheck.inputSha256, artifacts.epub.sha256);
    assert.equal(epubCheck.inputBytes, artifacts.epub.bytes);
    if (withValidators) {
      const assertCheckedEpub = (evidence, filename) => {
        const bytes = fs.readFileSync(filename);
        assert.equal(evidence.inputSha256, hash(bytes));
        assert.equal(evidence.inputBytes, bytes.length);
        assert.equal(evidence.status, 'complete-for-tested-scope');
        for (const key of ['archive', 'epubcheck', 'ace']) assert.equal(evidence.checks[key].status, 'passed', key);
      };
      assertCheckedEpub(epubCheck, artifacts.epub.path);
      const single = await alt('epub', { output_dir: file('individual') });
      assertCheckedEpub(single.epubValidation, single.output);
      assert.equal(artifacts.epub.reviewRequired, false);
      assert.equal(single.reviewRequired, false);
      const { verification, path: pdfPath, bytes, sha256, reviewRequired } = artifacts.pdfua2;
      assert.equal(verification.inputSha256, sha256);
      assert.equal(verification.inputBytes, bytes);
      assert.equal(verification.profile, 'ua2');
      assert.equal(verification.status, 'passed');
      assert.equal(verification.failedChecks, 0);
      assert.ok(verification.passedChecks > 0);
      assert.equal(reviewRequired, false);
      assert.doesNotMatch(pdfPath, /-review-required\.pdf$/);
      const independent = await call('pdf_validate_ua', { file_path: pdfPath, profile: 'ua2' });
      assert.equal(independent.compliant, true);
      assert.equal(independent.failedChecks, 0);
      assert.equal(independent.passedChecks, verification.passedChecks);
    } else {
      assert.equal(artifacts.epub.reviewRequired, true);
      assert.match(result.warnings.join(' '), /epubcheck unavailable/i);
      assert.equal(artifacts.pdfua2.verification.status, 'unavailable');
      assert.ok(artifacts.pdfua2.verificationError);
      assert.match(artifacts.pdfua2.path, /-review-required\.pdf$/);
    }
    const { PDFDocument } = require('../desktop/mcp/vendor/pdf-lib.min.js');
    const pdf = await PDFDocument.load(fs.readFileSync(artifacts.pdfua2.path));
    const form = pdf.getForm();
    assert.equal(form.getTextField('obs').getText(), 'Frost present');
    assert.deepEqual(form.getFields().map(field => field.getName()).sort(), ['obs', 'pin']);
    assert.equal(form.getTextField('pin').getText() || '', '');
    assert.equal(form.getTextField('pin').isPassword(), true);
    const manifestHash = hash(fs.readFileSync(result.manifestPath));
    const second = await alt('bundle', { formats: ['html', 'brf'], low_vision_toolbar: true });
    assert.notEqual(result.manifestPath, second.manifestPath);
    assert.equal(hash(fs.readFileSync(result.manifestPath)), manifestHash);
    for (const item of Object.values(artifacts)) assert.equal(hash(fs.readFileSync(item.path)), item.sha256);
    assert.equal(read(file('notice.html')), html);
    assert.equal(read(file('notice.brf')), 'approved');
    assert.equal(read(file('notice_bundle_manifest.json')), 'existing');
    const epub = await Zip.loadAsync(fs.readFileSync(artifacts.epub.path), { checkCRC32: true });
    const content = await epub.file('OEBPS/content.xhtml').async('string');
    assert.match(content, /\bid="obs"/);
    assert.match(content, /href="#obs"/);
    assert.match(content, /Frost present/);
    assert.doesNotMatch(content, /(?:File|Hidden|Secret|Private)Marker/i);
    const daisy = await alt('daisy', { output_dir: file('individual') });
    const dtbook = await Zip.loadAsync(fs.readFileSync(daisy.output), { checkCRC32: true });
    const book = await dtbook.file('dtbook.xml').async('string');
    assert.match(book, /Frost present/);
    assert.doesNotMatch(book, /(?:File|Hidden|Secret|Private)Marker/i);
  });

  await t.test('moving a sign between readings holds the normal PDF', async () => {
    const { PDFDocument } = require('../desktop/mcp/vendor/pdf-lib.min.js');
    const image = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
    const doc = await PDFDocument.create();
    const png = await doc.embedPng(image);
    doc.addPage([612, 792]).drawImage(png, { x: 0, y: 0, width: 612, height: 792 });
    const bytes = Buffer.from(await doc.save());
    write('scan.pdf', bytes);
    const lines = ['Weather station', 'Dawn -15, noon 15.',
      'Each team reviews the readings from the weather station in the school garden.',
      'Check the weather chart before preparing the weekly classroom report.'];
    const sourceText = lines.join('\n');
    const words = [];
    lines.forEach((line, i) => {
      let x = 65;
      for (const word of line.split(' ')) {
        const width = word.length * 5;
        words.push({ t: word, x0: x, y0: 70 + i * 30, x1: x + width, y1: 80 + i * 30, c: 96 });
        x += width + 4;
      }
    });
    const sourceSha256 = hash(bytes);
    write('scan-scan-reading.json', JSON.stringify({
      tool: 'alloflow-remediation', kind: 'scan-reading', version: 1, sourceSha256, method: 'tesseract+vision',
      sourceText, pages: [{ pageNum: 1, text: sourceText, words, pageW: 612, pageH: 792 }],
    }));
    const accessible = '<!doctype html><html lang="en"><head><title>Weather station</title></head><body>' +
      '<a href="#main-content">Skip to main content</a><main id="main-content"><h1>Weather station</h1>' +
      lines.slice(1).map(line => '<p>' + line + '</p>').join('') + '</main></body></html>';
    write('scan-accessible.html', accessible);
    write('edit.html', accessible.replace(lines[1], 'Dawn 15, noon -15.'));
    write('scan-remediation-report.json', JSON.stringify({
      files: { accessibleHtml: file('scan-accessible.html'), scanReading: file('scan-scan-reading.json') },
      contentCoverage: { sourceSha256, htmlSha256: hash(accessible) }, fidelityNotes: [],
    }));
    const result = await call('pdf_finalize_edited_html', {
      file_path: file('scan.pdf'), edited_html_path: file('edit.html'), confirmed_by: 'Synthetic fixture',
      report_path: file('scan-remediation-report.json'), validate_ua: false,
      export_mode: 'clean_rebuild', pdfua_part: 2, output_dir: file('edited'),
    });
    const report = json(result.files.report);
    assert.equal(report.contentCoverage.numericReviewRequired, true);
    assert.equal(report.contentCoverage.reviewRequired, true);
    assert.ok(!report.files.taggedPdf);
    assert.ok(report.files.heldTaggedPdf);
  });
});
