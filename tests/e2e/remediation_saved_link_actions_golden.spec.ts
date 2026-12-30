// Validate the saved PDF separately from the HTML and the in-memory tag tree.
// The two URIs differ only in a case-sensitive parameter. PDF annotation storage
// order is deliberately opposite to reading order.
import { test, expect } from '@playwright/test';
import * as path from 'node:path';
import { bootDocumentRuntime } from './helpers/document_runtime_host';

const root = path.resolve(__dirname, '../..');
for (const split of [false, true]) {
  test('keeps link names paired and checks the saved annotation actions, ' + (split ? 'split' : 'standalone'), async ({ page }) => {
    test.setTimeout(120000);
    await bootDocumentRuntime(page);
    for (const file of ['accessibility_evidence_module.js', 'verification_policy_module.js', 'doc_builder_renderer_module.js',
      ...(split ? ['doc_pipeline_browser_module.js', 'pdf_tagging_module.js'] : ['doc_pipeline_module.js']), 'view_pdf_validator_module.js']) {
      await page.addScriptTag({ path: path.join(root, file) });
    }
    const result = await page.evaluate(async () => {
      const w = window as any;
      const { PDFDocument, StandardFonts, PDFName, PDFString } = w.PDFLib;
      const name = (s: string) => PDFName.of(s);
      const doc = await PDFDocument.create();
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const p = doc.addPage([612, 792]);
      const title = 'Choose a workshop';
      const labels = ['Morning workshop', 'Evening workshop'];
      const urls = ['https://example.edu/apply?slot=A', 'https://example.edu/apply?slot=a'];
      p.drawText(title, { x: 54, y: 735, font, size: 18 });
      const refs = labels.map((text, i) => {
        const y = 688 - 42 * i;
        p.drawText(text, { x: 54, y, font, size: 12 });
        const action = doc.context.register(doc.context.obj({ S: 'URI', URI: PDFString.of(urls[i]) }));
        return doc.context.register(doc.context.obj({ Type: 'Annot', Subtype: 'Link',
          A: action, Rect: [54, y - 2, 54 + font.widthOfTextAtSize(text, 12), y + 14], Border: [0, 0, 0] }));
      });
      p.node.set(name('Annots'), doc.context.register(doc.context.obj(refs.reverse())));
      const pdf = await doc.save();
      const html = '<!doctype html><html lang="en"><head><title>' + title + '</title></head><body><main><h1>' + title + '</h1>' +
        labels.map((s, i) => '<p><a href="' + urls[i] + '">' + s + '</a></p>').join('') + '</main></body></html>';
      const pipeline = w.AlloModules.createDocPipeline({ state: {}, t: (k: string) => k, addToast() {}, warnLog() {}, isRtlLang: () => false });
      const save = PDFDocument.prototype.save;
      const output = [];
      try {
        for (const fault of ['', 'destination', 'position', 'reference', 'missing', 'name', 'swappedNames', 'swappedAlt']) {
          let applied = false;
          PDFDocument.prototype.save = async function (...args: any[]) {
            const original = await save.apply(this, args);
            if (!fault || !this.catalog.has(name('StructTreeRoot'))) return original;
            const changed = await PDFDocument.load(original, { updateMetadata: false });
            const list = changed.getPage(0).node.Annots();
            const first = list.lookup(0), second = list.lookup(1);
            if (fault === 'destination') {
              const a = first.get(name('A')), b = second.get(name('A'));
              first.set(name('A'), b); second.set(name('A'), a);
            }
            if (fault === 'position') first.set(name('Rect'), second.get(name('Rect')));
            if (fault === 'reference') first.set(name('StructParent'), second.get(name('StructParent')));
            if (fault === 'missing') list.remove(0);
            if (fault === 'name') first.delete(name('Contents'));
            if (fault === 'swappedNames' || fault === 'swappedAlt') {
              const nums = changed.catalog.lookup(name('StructTreeRoot')).lookup(name('ParentTree')).lookup(name('Nums'));
              const tag = (annot: any) => {
                const key = annot.lookup(name('StructParent')).asNumber();
                for (let i = 0; i < nums.size(); i += 2) if (nums.lookup(i).asNumber() === key) return nums.lookup(i + 1);
                throw Error('Missing link in test fixture');
              };
              const [a, b, attr] = fault === 'swappedNames' ? [first, second, name('Contents')] : [tag(first), tag(second), name('Alt')];
              const old = a.get(attr);
              a.set(attr, b.get(attr));
              b.set(attr, old);
            }
            applied = true;
            return save.apply(changed, args);
          };
          const tagged = await pipeline.createTaggedPdf(new Uint8Array(pdf), { accessibleHtml: html }, { title, lang: 'en' });
          const delivery = pipeline.taggedPdfDeliveryVerdict(tagged);
          const checks = (tagged.roundTrip?.checks || []).filter((c: any) => /link destinations/i.test(c.rule));
          let names: string[] = [];
          if (!fault) {
            const delivered = await PDFDocument.load(tagged.bytes);
            const list = delivered.getPage(0).node.Annots();
            names = [list.lookup(1), list.lookup(0)].map(a => a.lookup(name('Contents')).decodeText());
          }
          output.push({ fault, applied, names, delivery, checks });
        }
      } finally { PDFDocument.prototype.save = save; }
      return output;
    });
    expect(result[0].names).toEqual(['Morning workshop', 'Evening workshop']);
    expect(result[0].delivery).toMatchObject({ ok: true, code: 'verified' });
    expect(result[0].checks).toMatchObject([{ status: 'pass' }]);
    for (const row of result.slice(1)) {
      expect(row.applied, row.fault).toBe(true);
      expect(row.checks, row.fault).toMatchObject([{ status: 'fail' }]);
      expect(row.delivery, row.fault).toMatchObject({ ok: false, code: 'roundtrip-failed' });
      expect(JSON.stringify(row.checks)).not.toMatch(/example\.edu|slot=|workshop/);
    }
  });
}
