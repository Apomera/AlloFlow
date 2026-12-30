// Exercise the same generated office module and bundled PptxGenJS as the offline app.
import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import JSZip from 'jszip';

it('writes one slide per titled section with language and direction on the actual Office text', async () => {
  const { window } = new JSDOM('<!doctype html><html><body></body></html>', {runScripts:'outside-only'});
  try {
    window.eval(readFileSync('vendor/pptxgenjs-3.12.0.bundle.js','utf8'));
    window.eval(readFileSync('desktop/web-app/public/document_exporters_module.js','utf8'));
    const office = window.AlloModules.AccessibleOfficeExport;
    const html = '<html lang="ar" dir="rtl"><head><title>الماء</title></head><body>' +
      ['البحر','المطر','الثلج','النهر'].map((heading,i) => (
        '<section class="slide" data-allo-page-break="1"><h2 class="slide-title">' + heading + '</h2>' +
        '<p>ماء <span lang="en" dir="ltr">Water</span> عذب</p>' +
        (i === 1 ? '<table><tr><th>اليوم</th><th lang="en">Time</th></tr><tr><td>الاثنين</td><td>10</td></tr></table>' : '') +
        '<div class="slide-num">'+(i+1)+' / 4</div></section>'
      )).join('') + '<div data-allo-page-break="1"></div></body></html>';
    const result = await office.build({html,format:'pptx',title:'الماء'});
    const bytes = await new Promise((resolve,reject) => {
      const reader = new window.FileReader();
      reader.onload = () => resolve(Buffer.from(new Uint8Array(reader.result)));
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(result.blob);
    });
    const zip = await JSZip.loadAsync(bytes,{checkCRC32:true});
    const slides = Object.keys(zip.files).filter(f=>/^ppt\/slides\/slide\d+\.xml$/.test(f)).sort();
    expect(slides).toHaveLength(4);
    let arabic=0, english=0;
    for (const name of slides) {
      const xml = await zip.file(name).async('string');
      const doc = new window.DOMParser().parseFromString(xml,'application/xml');
      expect(doc.getElementsByTagName('parsererror')).toHaveLength(0);
      expect(xml).not.toMatch(/\(cont\.\)|[1234] \/ 4/);
      expect(xml).toContain('Water');
      for (const run of doc.getElementsByTagName('a:r')) {
        const value = run.getElementsByTagName('a:t')[0]?.textContent?.trim() || '';
        const lang = run.getElementsByTagName('a:rPr')[0]?.getAttribute('lang');
        if (/[\u0600-\u06ff]/.test(value)) {
          expect(lang, value).toMatch(/^ar(?:-|$)/);
          expect(run.parentElement.getElementsByTagName('a:pPr')[0]?.getAttribute('rtl'),value).toBe('1');
          arabic++;
        }
        if (/^(Water|Time)$/.test(value)) {
          expect(lang,value).toMatch(/^en(?:-|$)/);
          english++;
        }
      }
    }
    expect(arabic).toBeGreaterThanOrEqual(14);
    expect(english).toBe(5);
  } finally { window.close(); }
});

// A teacher preview can include solved activities as well as whole private resources.
it('exports the same student deck after switching recipients and leaves solutions out of Office notes', async () => {
  const { window: w } = new JSDOM('<!doctype html><html lang="en"><body></body></html>', { runScripts:'outside-only' });
  try {
    w.eval(readFileSync('vendor/pptxgenjs-3.12.0.bundle.js', 'utf8'));
    for (const file of ['export_handlers_module.js', 'export_module.js', 'document_exporters_module.js']) {
      w.eval(readFileSync('desktop/web-app/public/' + file, 'utf8'));
    }
    const handlers = w.AlloModules.ExportHandlers;
    const activities = [
      { id: 'r', type: 'simplified', title: 'Reading', data: 'A public note.' },
      { id: 'q', type: 'quiz', title: 'Water', data: { questions: [
        { type: 'mcq', question: 'Water freezes at?', options: ['0', '10'], correctAnswer: '0', explanation: 'PRIVATE_EXPLANATION' },
        { type: 'matching', question: 'Match', pairs: [{ left: 'fall', right: 'rain' }, { left: 'rise', right: 'evaporation' }] },
        { type: 'ordering', question: 'Order', items: ['Third', 'First', 'Second'], correctOrder: [1, 2, 0] },
      ] } },
      { id: 'a', type: 'analysis', title: 'PRIVATE_ANALYSIS', data: 'PRIVATE_ANALYSIS' },
      { id: 'n', type: 'guided-notes', title: 'Guided notes', data: { blanks: [{ prompt: 'Vapor', answer: 'PRIVATE_BLANK' }] } },
      { id: 'cs', type: 'concept-sort', title: 'Matter', data: {
        categories: [{ id: 'a', label: 'Wet' }, { id: 'b', label: 'Dry' }],
        items: [{ text: 'Rain', categoryId: 'a' }, { text: 'Sand', categoryId: 'b' }],
      } },
      { id: 'm', type: 'math', title: 'Solve', data: {
        problems: [{ problem: 'Three minus one', steps: ['PRIVATE_STEPS'], answer: 'PRIVATE_MATH' }],
      } },
    ];
    const render = (config, items = activities) => handlers.getSlidesPreviewHTML({
      sourceTopic: 'Matter', gradeLevel: '6', exportConfig: config, getExportableHistory: () => items,
    });
    const parse = html => new w.DOMParser().parseFromString(html, 'text/html');
    const mixed = render({ includeTeacherKey: true });
    const direct = render({ includeTeacherKey: false });
    const student = handlers.separateStudentTeacherHtml(mixed).studentHtml;
    const teacher = parse(mixed);
    const keys = [...teacher.querySelectorAll('section[data-allo-teacher-only]')];
    expect(keys).toHaveLength(7);
    for (const key of keys) expect(key.querySelector('h2').textContent).toContain('TEACHER COPY');
    expect(teacher.body.textContent).toContain('First → Second → Third');
    expect(teacher.body.textContent).toContain('A) 0');
    expect(teacher.body.textContent).toContain('fall → rain');
    // Removing the appendix leaves only its separating line breaks after the final slide.
    const pages = html => parse(html).querySelector('main').innerHTML.trimEnd();
    expect(pages(student)).toBe(pages(direct));
    expect(parse(student).body.textContent).not.toMatch(/PRIVATE_|TEACHER COPY|Matter · Key|fall → rain|First → Second/);
    expect(parse(student).body.textContent).toContain('Match choices: evaporation | rain');
    expect(parse(student).querySelectorAll('section.slide')).toHaveLength(8);
    expect(parse(student).querySelector('.slide-num').textContent).toBe('1 / 8');
    const edited = parse(mixed);
    edited.querySelector('.slide-body p').textContent = 'Edited by the teacher';
    const kept = handlers.separateStudentTeacherHtml(edited.documentElement.outerHTML).studentHtml;
    expect(kept).toContain('Edited by the teacher');
    const invalid = parse(mixed);
    invalid.body.removeAttribute('data-allo-slide-audiences');
    expect(() => handlers.separateStudentTeacherHtml(invalid.documentElement.outerHTML)).toThrow(/rebuild/i);
    expect(() => handlers.separateStudentTeacherHtml(render({ includeTeacherKey: true }, [activities[2]]))).toThrow(/empty/i);
    const personal = { ...activities[0], data: { text: 'PRIVATE_STUDENT', submissionCopy: true } };
    expect(render({ includeTeacherKey: false }, [personal])).not.toContain('PRIVATE_STUDENT');
    const office = w.AlloModules.AccessibleOfficeExport;
    for (const [html, includeTeacherOnly] of [[kept, false], [mixed, true]]) {
      const result = await office.build({ html, format: 'pptx', title: 'Matter', includeTeacherOnly });
      const bytes = await new Promise((resolve, reject) => {
        const reader = new w.FileReader();
        reader.onload = () => resolve(Buffer.from(new Uint8Array(reader.result)));
        reader.onerror = () => reject(reader.error);
        reader.readAsArrayBuffer(result.blob);
      });
      const zip = await JSZip.loadAsync(bytes, { checkCRC32: true });
      const slides = Object.keys(zip.files).filter(name => /^ppt\/slides\/slide\d+\.xml$/.test(name));
      const xml = (await Promise.all(Object.keys(zip.files).filter(name => /\.xml$/.test(name))
        .map(name => zip.file(name).async('string')))).join('');
      if (!includeTeacherOnly) {
        expect(slides).toHaveLength(8);
        expect(xml).toContain('Edited by the teacher');
        expect(xml).not.toMatch(/PRIVATE_|TEACHER COPY|Matter · Key|fall → rain|First → Second/);
      } else {
        expect(slides).toHaveLength(15);
        for (const value of ['A) 0','First → Second → Third','PRIVATE_EXPLANATION','PRIVATE_ANALYSIS','PRIVATE_MATH','PRIVATE_BLANK']) expect(xml).toContain(value);
      }
    }
  } finally { w.close(); }
}, 30000);
