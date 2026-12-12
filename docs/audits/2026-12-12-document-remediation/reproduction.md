# Reproducing the document remediation findings

[Return to the engineering review](../../document-remediation-deep-dive-2026-12-12.md)

These are local diagnostic recipes for the 12 December 2026 working tree. They use invented text and synthetic queue records. A result that exposes the old behavior is evidence of a defect. The engineering review specifies the desired result after a fix.

## 1. Signed measurements in an original-layout PDF

Run from the repository root with the local project dependencies, Chromium, offline MCP assets, Python with ReportLab 4.5.0 and pypdf, and Windows Arial. Use a fresh PowerShell session. Choose a new scratch directory for each experiment. The fixture writer refuses an existing directory. Feed each JavaScript block to `node -` and each Python block to `python -` from the repository root, or use equivalent local interpreter paths. PowerShell accepts a block between `@'` and `'@ | node -` on their own lines.

```powershell
$env:PROBE_DIR = Join-Path (Get-Location) ('tmp/pdfs/temperature-' + [guid]::NewGuid().ToString('N'))
$env:ALLOFLOW_MCP_NO_KEY_FILES = '1'
$env:ALLOFLOW_MCP_OFFLINE_ASSETS = '1'
$env:ALLOFLOW_MCP_ASSETS_DIR = (Get-Location).Path
$env:ALLOFLOW_MCP_HEADFUL = '0'
$env:GEMINI_API_KEY = ''
$env:PLAYWRIGHT_BROWSERS_PATH = Join-Path $env:LOCALAPPDATA 'ms-playwright'
$env:PROBE_BUILD = 'standalone'
```

### Create a one-page source

```python
from pathlib import Path
import os
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

p = Path(os.environ["PROBE_DIR"])
p.mkdir(parents=True, exist_ok=False)
pdfmetrics.registerFont(TTFont("ReviewFont", "C:/Windows/Fonts/arial.ttf"))
c = canvas.Canvas(str(p / "weather.pdf"), pagesize=letter, invariant=1)
c.setTitle("Winter science journal")
c.setAuthor("Synthetic classroom example")
items = [
    "Winter science journal",
    "At sunrise the thermometer read -5 degrees Celsius outside the school.",
    "By midday the thermometer read 3 degrees Celsius in the garden.",
    "Compare both readings and explain how the temperature changed."
]
for i, line in enumerate(items):
    c.setFont("ReviewFont", 19 if not i else 12)
    c.drawString(54, 735 - 42 * i, line)
c.showPage()
c.save()
```

### Run the two variants

Run this block once with `PROBE_BUILD` set to `standalone`, then once in a new Node process after setting `$env:PROBE_BUILD = 'split'`. The split variant preloads the three browser scripts in the driver's isolated page. The substitution affects only the test process. It tests the engine and excludes browser loader timing. Neither variant uses a live provider. The audit replies are held constant to ask whether deterministic safeguards catch an inaccurate extraction.

```js
const path = require('node:path')
const fs = require('node:fs')
const M = require('./desktop/mcp/remediation_headless_driver.cjs')
const dir = path.resolve(process.env.PROBE_DIR)
const filePath = path.join(dir, 'weather.pdf')
const split = process.env.PROBE_BUILD === 'split'
const name = split ? 'split' : 'standalone'
if (split) {
  const index = M.MODULE_FILES.indexOf('doc_pipeline_module.js')
  if (index < 0) throw Error('Review the updated driver manifest first')
  M.MODULE_FILES.splice(index, 1, 'doc_pipeline_browser_module.js',
                       'pdf_remediation_module.js', 'pdf_tagging_module.js')
}
const driver = M.createDriver({ log() {} })
const title = 'Winter science journal'
const lines = [
  'At sunrise the thermometer read -5 degrees Celsius outside the school.',
  'By midday the thermometer read 3 degrees Celsius in the garden.',
  'Compare both readings and explain how the temperature changed.'
]

async function run(moved) {
  const body = moved ? lines.map(s => s.replace('read -5', 'read 5')
                                      .replace('read 3', 'read -3')) : lines
  let calls = 0, replacements = 0
  function modelBridge({ prompt }) {
    calls++
    const reply = driver._selfTestScriptedReply(prompt)
    if (!reply.includes('AlloFlow connector self test document')) return reply
    replacements++
    if (reply.startsWith('[{')) {
      return JSON.stringify([title, ...body].map((text, i) => ({
        type: i ? 'p' : 'h1', id: 'synthetic-' + i, text
      })))
    }
    if (reply.startsWith('# ')) return '# ' + title + '\n\n' + body.join('\n\n')
    if (reply.startsWith('<h1>')) return '<h1>' + title + '</h1>' +
      body.map(s => '<p>' + s + '</p>').join('')
    throw Error('Review the updated self-test script first')
  }
  const result = await driver.remediate({
    filePath, modelBridge, targetScore: 95, fixPasses: 2, polishPasses: 0,
    taggedPdf: true, autoContinue: false, onLog: () => {}
  })
  const stem = path.join(dir, name + (moved ? '-moved' : '-control'))
  const { accessibleHtml, taggedPdfB64, verdict, afterScore, verificationState,
          verificationHtmlBound, contentCoverage, fidelityNotes, taggedPdfDelivery,
          taggedPdfError } = result
  console.log({ name, moved, calls, replacements, afterScore, verificationState,
    verificationHtmlBound, verdict: verdict?.level, fidelityNotes,
    missing: contentCoverage?.missingTokens, review: contentCoverage?.reviewRequired,
    delivery: taggedPdfDelivery?.code, taggedPdfError, pdf: !!taggedPdfB64,
    readings: accessibleHtml?.match(/read -?\d+ degrees/g) })
  if (accessibleHtml) fs.writeFileSync(stem + '.html', accessibleHtml, { flag: 'wx' })
  if (taggedPdfB64) fs.writeFileSync(stem + '.pdf', Buffer.from(taggedPdfB64, 'base64'),
                                    { flag: 'wx' })
}
run(false).then(() => run(true))
  .catch(error => { console.error(error); process.exitCode = 1 })
  .finally(() => driver.close())
```

### Inspect two independent text representations

```python
from pathlib import Path
import os
from pypdf import PdfReader
from pypdf.generic import ArrayObject, DictionaryObject

def visit(node):
    if hasattr(node, "get_object"):
        node = node.get_object()
    if isinstance(node, ArrayObject):
        for child in node:
            visit(child)
    elif isinstance(node, DictionaryObject):
        if "/ActualText" in node:
            print(node.get("/S"), node["/ActualText"])
        if "/K" in node:
            visit(node["/K"])

for file in sorted(Path(os.environ["PROBE_DIR"]).glob("*.pdf")):
    reader = PdfReader(file)
    print(file.name, reader.pages[0].extract_text().splitlines()[1:3])
    visit(reader.trailer["/Root"].get("/StructTreeRoot"))
```

Use the local Java validator if the installation includes it. This block checks the specific bytes just written.

```js
const path = require('node:path')
const d = require('./desktop/mcp/remediation_headless_driver.cjs').createDriver({ log() {} })
async function check() {
  for (const name of ['standalone-control', 'standalone-moved', 'split-control', 'split-moved']) {
    const filePath = path.resolve(process.env.PROBE_DIR, name + '.pdf')
    const out = await d.validatePdfUaCli({ filePath, profile: 'ua1' })
    console.log(name, out.status, out.passedRules, out.passedChecks, out.failedChecks, out.inputSha256)
  }
}
check().catch(error => { console.error(error); process.exitCode = 1 }).finally(() => d.close())
```

For a raster comparison, render each source and output at the same resolution. Check a freshly generated page visually and compare the SHA-256 values.

```powershell
Get-ChildItem -LiteralPath $env:PROBE_DIR -Filter '*.pdf' -File | ForEach-Object {
  $out = Join-Path $env:PROBE_DIR $_.BaseName
  pdftoppm -r 100 -png -singlefile $_.FullName $out
  Get-FileHash -LiteralPath "$out.png" -Algorithm SHA256
}
```

**Observed** — Eight scripted calls per document and one substituted content reply. Both builds gave both variants 100, `complete`, `ready`, a bound HTML result, no fidelity notes, zero missing tokens and PDF delivery `verified`. The moved variant's HTML and paragraph replacement text say 5 and −3. The printed text remains −5 and 3. The control's two representations agree. This is a test of detecting a supplied error, with no estimate of how often a provider makes it.

**Additional controls** — With target 100 and zero extra repair passes, the standalone run also emitted the contradiction. In a separate AI-free `finalizeEdited` probe, submitting the same paragraphs as HTML with only the minus removed produced `content_coverage_requires_review`. Adding “did not” before “read” triggered `wording_requires_review`. Moving the minus or adding a second minus produced bytes and delivery `verified` with the edited route's overall verification still `partial`. This distinction matters when interpreting the delivery code.

## 2. Batch ZIP collision and review disagreement

This uses the browser bundle and real JSZip. It substitutes the final browser download destination, reopens the ZIP with CRC checks and prints the files. Use the same Node invocation as above. The queue represents completed records with synthetic HTML. Source PDF bytes are absent on purpose to isolate the HTML and reporting branches. This test makes no claim about an actual collision between two binary PDF entries.

```js
const fs = require('node:fs')
const { JSDOM } = require('jsdom')
const JSZip = require('jszip')

async function check() {
  const dom = new JSDOM('', { runScripts: 'outside-only', url: 'https://example.invalid/' })
  const w = dom.window
  try {
    Object.assign(w, { AlloModules: {}, JSZip, TextEncoder, TextDecoder })
    Object.defineProperty(w, 'crypto', { value: require('node:crypto').webcrypto })
    for (const file of [
      'dompurify/3.4.17/purify.min.js', 'accessibility_evidence_module.js',
      'verification_policy_module.js', 'doc_pipeline_browser_module.js'
    ]) w.eval(fs.readFileSync(file, 'utf8'))

    let blob
    w.URL.createObjectURL = b => { blob = b; return 'blob:test' }
    w.URL.revokeObjectURL = () => {}
    w.HTMLAnchorElement.prototype.click = () => {}
    const rows = ['Lesson.pdf', 'Lesson.docx', 'Lesson-2.pdf'].map((fileName, i) => ({
      fileName, id: 'item' + i, status: 'done',
      result: {
        afterScore: 100,
        accessibleHtml: '<!doctype html><html lang="en"><head><title>Lesson</title></head>' +
          '<body><h1>Unique ' + i + '</h1><p>Activity ' + i + '</p></body></html>'
      }
    }))
    const p = w.AlloModules.createDocPipeline({
      state: { pdfBatchQueue: rows, pdfBatchSummary: {} },
      t: k => k, addToast: () => {}, warnLog: console.warn
    })
    async function exportQueue() {
      blob = undefined
      await p.downloadBatchResults()
      const zip = await JSZip.loadAsync(await blob.arrayBuffer(), { checkCRC32: true })
      const read = name => zip.file(name).async('string')
      const report = JSON.parse(await read('telemetry.json'))
      console.log(report.summary, report.files.map(f => [f.fileName, f.zipName]))
      for (const name of Object.keys(zip.files).filter(n => n.endsWith('_accessible.html'))) {
        console.log(name, (await read(name)).match(/Unique ./)?.[0])
      }
      return read
    }

    await exportQueue()
    const r = {
      ...rows[0].result, integrityCoverage: 100, verificationState: 'complete',
      verificationAudit: { score: 100, issues: [], chunksRequested: 1, chunksAudited: 1 },
      axeAudit: { score: 100, totalViolations: 0, totalIncomplete: 0 },
      secondEngineAudit: { score: 100, failViolations: 0, potentialViolations: 0, manualViolations: 0 },
      needsExpertReview: true, expertReviewReason: 'content-fidelity',
      fidelityNotes: [{ kind: 'numeric', msg: 'A value changed.' }],
      afterScoreVerified: true, requiresManualReview: false
    }
    r.verificationHtmlBinding = await p.createVerificationHtmlBinding(r.accessibleHtml)
    rows.length = 1
    rows[0].fileName = 'Expert.docx'
    rows[0].result = await p.rehydrateVerificationHtmlBinding(r)
    console.log(p.isLiveVerificationHtmlBound(rows[0].result),
                p.distributionVerdict(rows[0].result).level,
                p.taggedPdfReleaseGate(rows[0].result).code)
    const read = await exportQueue()
    console.log(await read('batch_accessibility_report.csv'))
    console.log((await read('batch_report.html')).match(/Processed \u00b7 [^<]+/g))
    const saved = await read('Expert_accessible.html')
    console.log('saved HTML matches original binding',
                await p.verifyVerificationHtmlBinding(saved, r.verificationHtmlBinding))
  } finally {
    dom.window.close()
  }
}
check().catch(error => { console.error(error); process.exitCode = 1 })
```

**Observed** — The original three rows produced two HTML files containing “Unique 0” and “Unique 2”. The second and third telemetry rows both mapped to `Lesson-2`. The expert record produced `true review distribution_review_required` before export. The exported summary counted one fully verified and zero review-required items. The CSV contained both `Fully Verified = Yes` and `Expert Review = Yes`. The saved HTML failed the original binding. The standalone bundle's Electron-style save payload showed the same collision and classifications when intercepted before filesystem writes.

**After a fix** — Assert three unique case-insensitive paths and three correct bodies under every input order. Verify the report, CSV, UI counts and JSON agree on the one outstanding expert review. Check the saved HTML against its own final-byte digest. Retain the original audit digest separately if the document changed.

## 3. Check the exported lesson

Use a new `PROBE_DIR` or the one created in section 1 without existing files named below. This exercises the Node exporter and the segment planner. No speech service runs. The sample link uses a reserved example domain and is never opened.

```js
const E = require('./desktop/mcp/remediation_node_exporters.cjs')
const fs = require('node:fs')
const path = require('node:path')
const html = [
  '<!doctype html><html lang="en"><head><meta charset="utf-8">',
  '<title>School garden</title></head><body><main><h1>School garden</h1>',
  '<p>At sunrise the thermometer read -5 degrees Celsius. At noon it read 3 degrees Celsius.</p>',
  '<h2 id="measure">Measurements</h2><p lang="es">El jard&#237;n est&#225; fr&#237;o.</p>',
  '<p lang="ar" dir="rtl">&#1575;&#1604;&#1581;&#1583;&#1610;&#1602;&#1577; &#1576;&#1575;&#1585;&#1583;&#1577;</p>',
  '<p>Area 12 m<sup>2</sup>. Water is H<sub>2</sub>O. Fraction ',
  '<math xmlns="http://www.w3.org/1998/Math/MathML"><mfrac><mn>3</mn><mn>4</mn></mfrac></math>.</p>',
  '<table><caption>Plot temperatures</caption><thead><tr><th scope="col">Plot</th>',
  '<th scope="col">Sunrise</th><th scope="col">Noon</th></tr></thead><tbody>',
  '<tr><th scope="row">East</th><td>-5</td><td>3</td></tr>',
  '<tr><th scope="row">West</th><td>-4</td><td>2</td></tr></tbody></table>',
  '<h2>Instructions</h2><ol start="4"><li>Circle the coldest area.</li>',
  '<li>Explain the difference.</li></ol><p><a href="https://example.org/protocol">Field guide</a></p>',
  '<p><label for="sample">Observation</label> <input id="sample" type="text" name="sample" value="Frost present"></p>',
  '<p><label><input type="checkbox" checked> Measured twice</label></p>',
  '<p>End of lesson.</p></main></body></html>'
].join('')

async function check() {
  const staticLabel = html.replace('<label for="sample">Observation</label>', '<span>Observation</span>')
  for (const name of ['mixed.docx', 'mixed.odt', 'mixed.daisy', 'mixed.epub', 'static.epub', 'mixed.brf']) {
    const format = name.split('.')[1]
    const build = ['docx', 'odt'].includes(format) ? E.exportAccessibleOfficeNode : E.exportAltFormatNode
    const out = await build({ html: name === 'static.epub' ? staticLabel : html, title: 'School garden', format })
    if (!out.b64) throw Error(out.reason || 'Exporter unavailable')
    console.log(name, out.valid, out.warnings, out.droppedCharacters)
    fs.writeFileSync(path.join(process.env.PROBE_DIR, name), Buffer.from(out.b64, 'base64'), { flag: 'wx' })
  }
  const plan = h => E.planDocumentNode({ html: h, mode: 'accessible', language: 'auto' }).plan
  const texts = h => plan(h).segments.map(s => s.text)
  console.log(plan(html).languages, plan(html).warnings, plan(html).contentCoverage, texts(html))
  for (const [what, a, b] of [
    ['field', 'Frost present', 'No frost observed'], ['check', 'checkbox" checked', 'checkbox"'],
    ['list', 'start="4"', 'start="1"'], ['power', 'm<sup>2</sup>', 'm2'],
    ['subscript', 'H<sub>2</sub>', 'H2'], ['math', '<mn>3</mn>', '<mn>8</mn>'],
    ['sign', ' -5 degrees', ' 5 degrees']
  ]) {
    console.log(what, 'same spoken text', JSON.stringify(texts(html)) === JSON.stringify(texts(html.replace(a, b))))
  }
  const speechOnly = html.replace(/<math[\s\S]*?<\/math>/, 'three quarters')
  console.log('without MathML', plan(speechOnly).warnings, plan(speechOnly).contentCoverage)
  for (const [what, a, b] of [
    ['field', 'Frost present', 'No frost observed'], ['check', 'checkbox" checked', 'checkbox"'],
    ['list', 'start="4"', 'start="1"'], ['power', 'm<sup>2</sup>', 'm2'],
    ['subscript', 'H<sub>2</sub>', 'H2'], ['sign', ' -5 degrees', ' 5 degrees']
  ]) {
    const other = speechOnly.replace(a, b)
    console.log(what, plan(other).contentCoverage.status, plan(other).warnings,
      'same spoken text', JSON.stringify(texts(speechOnly)) === JSON.stringify(texts(other)))
  }
}
check().catch(error => { console.error(error); process.exitCode = 1 }).finally(() => E.resetNodeExporterCache())
```

Validate both EPUB files with the locally installed EPUBCheck 5.3.0. Adjust the JAR path if needed.

```powershell
$jar = Join-Path $env:USERPROFILE '.alloflow-tools/epubcheck-5.3.0/epubcheck.jar'
foreach ($name in @('mixed.epub', 'static.epub')) {
  java -Xmx256m -jar $jar (Join-Path $env:PROBE_DIR $name)
}
```

Open the ZIP members directly. Check `word/document.xml` together with `word/numbering.xml`, ODT `content.xml`, DAISY `dtbook.xml` and EPUB `OEBPS/content.xhtml`. Look for the list marker start, field text, checked state, superscript, fraction, and target of `label[for]`. Compare the segment texts to the saved file. A reader that successfully opens the package might still handle its contents differently.

**Observed** — Both EPUBs passed the built-in structure check. Only the explicit label version failed EPUBCheck, with `RSC-005`. The label pointed at the removed input. The mixed lesson had an appropriate coverage hold for a math description. Replacing the fraction with plain words yielded 27 of 27 eligible units matched with two interface controls excluded. With or without that hold, changing the field, checkbox, starting ordinal or script markup left the spoken sequence unchanged. Changing the MathML numerator or sign changed it. A user-entered answer may need privacy protection. Test a meaningful prefilled value separately from an empty response field and private learner input.

## 4. Intake, restoration and packaging

| Probe | Method | Observed result |
| --- | --- | --- |
| Batch selection | Exercise the view's preflight and sequential enqueue functions with PDF descriptors of 60, 40 and 40 MiB, an empty queue and `navigator.deviceMemory = 8`. A fake FileReader returns a tiny payload so no large allocation occurs. | Two accepted by preflight, one enqueued. Messages named the aggregate 128 MB cap and the reader's 50 MB cap. At 4 GB all three exceeded 32 MiB. With unknown memory or 16 GB the two smaller files were enqueued. |
| Restore | In an isolated browser profile only, seed `allo.lastPdfAudit__test.pdf__13__xyz`, point `allo.lastPdfAudit.latest` to it, and set `alloflow_pdf_autosave_project` to `false`. Give the record a November 1 timestamp and invented source and final text. Load the current app and reread the same key. | On December 12 the result had `_sessionRestored: true`, the timestamp was current and project auto-save was still off. |
| Desktop | Run `node desktop/scripts/check-desktop-app-build.cjs`. In a clean Chromium context with service workers blocked, map the contents of `desktop/app-build` to loopback `/app/`, block off-origin and API traffic, and open `/app/?mode=remediation`. Keep script integrity enabled. Inspect the module registry and dialog. | Preflight passed. Chromium rejected both remediation scripts requested by the local compiled shell. |
| Source contrast | In a separate fresh context, bundle `desktop/web-app/src/index.js` in memory using esbuild and its production React configuration. Serve the public shell and assets with the compiled entry's SHA-384 and local CSS. Leave the existing remediation script pins intact. | The audit dialog opened. Calling the real ensure functions fetched the split pipeline, repair and tagging modules. The AI-disabled profile refused model work. Browser application loading and the scripted driver run are distinct tests. |

## 5. Baseline checks and fingerprints

The test commands assume the local project dependencies. Use a new output directory for each benchmark and one worker on a shared machine. The portable benchmark explicitly omits PDF generation and veraPDF.

```powershell
node desktop/scripts/check-desktop-app-build.cjs
node dev-tools/evaluate_pdf_calibration.cjs
node dev-tools/evaluate_pdf_calibration.cjs --synthetic
node dev-tools/benchmark_remediation_telemetry.cjs
node dev-tools/benchmark_document_remediation.cjs --mode local --cases education-worksheet,education-reading,education-table,education-scan,education-form,education-figure --trials 1 --timeout-ms 60000 --budget-ms 390000 --out-dir (Join-Path $env:PROBE_DIR 'portable')
node -e "const d=require('./desktop/mcp/remediation_headless_driver.cjs').createDriver({}); d.selfTest({onLog:()=>{}}).then(console.log).finally(()=>d.close())"
```

For Vitest, the 78 distinct files covered all 49 entries in the maintained unit manifest at the time and the following 29 additions. To repeat the selection in a single worker, use the same shell environment as above. The review ran smaller batches and reran startup and Windows permission failures separately.

```powershell
$unit = (Get-Content -LiteralPath 'dev-tools/remediation_validation.json' -Raw | ConvertFrom-Json).unit
$extra = @(
  'tests/doc_pipeline_browser.test.js'
  'tests/doc_pipeline_scoring.test.js'
  'tests/doc_pipeline_dual_clean_gate.test.js'
  'tests/remediation_layout_checks_reported.test.js'
  'tests/remediation_wording_differs_hold.test.js'
  'tests/remediation_keyless_pilot_fixes_2026_12_10.test.js'
  'tests/doc_pipeline_ocr_lang.test.js'
  'tests/doc_pipeline_source_link_reattach.test.js'
  'tests/remediation_batch_memory_budget_20260723.test.js'
  'tests/remediation_review_attestations.test.js'
  'tests/remediation_wcag22_probe_hidden_and_named.test.js'
  'tests/remediation_intake_hardening.test.js'
  'tests/remediation_modularization_seams.test.js'
  'tests/remediation_view_verification.test.js'
  'tests/pdf_remediation_cache_manager.test.js'
  'tests/pdf_cache_user_controls.test.js'
  'tests/pdf_calibration_ingest.test.js'
  'tests/aifix_salvage.test.js'
  'tests/remediation_wave24_alt_formats_validation.test.js'
  'tests/remediation_human_in_the_loop_rebase.test.js'
  'tests/doc_pipeline_list_letters_and_page_numbers.test.js'
  'tests/pdf_repair_monitor.test.js'
  'tests/doc_pipeline_ocr_drawcalls.test.js'
  'tests/doc_pipeline_loop_support.test.js'
  'tests/doc_pipeline_visual_caption_fidelity.test.js'
  'tests/remediation_loop_shipment_static_images.test.js'
  'tests/remediation_pipeline_deep_hardening.test.js'
  'tests/doc_pipeline_deep_regression_fixes.test.js'
  'tests/remediation_pipeline_audit_fixes.test.js'
)
$files = @($unit + $extra | Sort-Object -Unique)
node node_modules/vitest/vitest.mjs run --maxWorkers=1 --testTimeout=180000 --hookTimeout=180000 --reporter=dot @files
```

### Selected Chromium checks

Run this block in the same PowerShell session. It uses a new fixture folder, limits Playwright to one worker and directs output to the scratch directory. Each selected test uses local generated material or an isolated test page.

```powershell
$env:PW_BASE_URL = 'http://127.0.0.1:4179/'
$fixtures = Join-Path $env:PROBE_DIR 'acceptance'
$results = Join-Path $env:PROBE_DIR 'local-playwright'
if ((Test-Path -LiteralPath $fixtures) -or (Test-Path -LiteralPath $results)) { throw 'Choose new scratch directories first.' }
node dev-tools/build_document_at_fixture_suite.cjs $fixtures
if ($LASTEXITCODE -ne 0) { throw 'The local acceptance fixture failed.' }
$env:ALLOFLOW_AT_MANIFEST = Join-Path $fixtures 'acceptance-manifest.json'
$specs = @(
  'tests/e2e/remediation_preservation_review.spec.ts'
  'tests/e2e/remediation_batch_recovery.spec.ts'
  'tests/e2e/document_export_artifact_binding.spec.ts'
  'tests/e2e/remediation_form_values.spec.ts'
  'tests/e2e/remediation_table_roles.spec.ts'
  'tests/e2e/document_export_at_acceptance.spec.ts'
)
node node_modules/@playwright/test/cli.js test --project=chromium --workers=1 --retries=0 --reporter=dot --output=$results @specs
```

On Chromium 148.0.7778.96, 134 tests passed and three batch-recovery tests failed at the missing `_alloW2T` reference. Within the export acceptance test, the reading HTML/PDF, table HTML/PDF and native HTML form had 72 passing automated checks. The generated human acceptance record correctly remained `not-run`.

**Isolated diagnostic** — The [recovery spec](../../../tests/e2e/remediation_batch_recovery.spec.ts#L5) slices the generated source and injects dependencies with `new Function`. The full module includes helpers defined outside those slices. In a disposable copy I prefixed the batch slice with the actual translation helper and its variable. Two tests passed, but the reload case recovered a completed file as pending. Including the adjacent JSON reviver as well made all three pass. The second diagnostic was equivalent to the following replacement for the batch-slice declaration. The source marker is specific to this snapshot. The test body and all assertions stayed unchanged.

```js
const batch = source.slice(0, source.indexOf('// BEGIN SHARED DIRECTIONS MARKDOWN')) +
  source.slice(source.indexOf('let _activeBatchRun = null;'),
    source.indexOf('const downloadBatchResults = async', source.indexOf('let _activeBatchRun = null;')))
```

The original tests still fail. Repairing the fixture should be a separate engineering change. Avoid treating a diagnostic against extracted source as proof that the full application always recovers correctly.

### Snapshot identifiers

The working tree included local changes beyond commit `aa25ea9944`. The two assembled source SHA-256 values were `8c6631732e635ad4a305fd37c1b2aa51f465ba356aa7f4a45a3974e34cd681d4` for the pipeline and `a12cf2224ef3e4ab1e0f7d48f318d27d96b1e5dfffa8e101393176afa1175d1a` for the audit view. Check both with `checkDocPipelineSync()` and `checkViewPdfAuditSync()` from their respective manifests.

The following SHA-256 values identify this run. A regeneration can produce different PDF bytes because of timestamps, embedded fonts or library versions. Compare semantics and the source-to-output raster equality within each run.

| Input or artifact | SHA-256 |
| --- | --- |
| Source PDF | `3819fa2b6b19f356fa0662c3b1991a7bd69e86160f32c8c1e254c444c6fcad1a` |
| Standalone control | `0fbbe0277334f8572406434c3e081856a39e6274b5313608be0ea68a55b73940` |
| Standalone moved sign | `0041c138ea7680212ad951f392db4b155e08ad63ab17ed51da88acf5223446d1` |
| Split control | `5ddf403009886185277e11e93c6a466b97fd35c232a07007d222f69aca61f9b6` |
| Split moved sign | `d81285df549a1e835e21209d45ae28245fb5efc3b32bfea3c767441b2e252c14` |
| Source and all four output PNGs at 100 dpi | `e4e0101fdf7e775fe9370a05c3bd784b67d25c15ba359d0cfbc70504b326176a` |
