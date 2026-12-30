import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
const require = createRequire(import.meta.url);
const links = require('../dev-tools/build_allopack_links.cjs');
const { legacyAliases } = require('../catalog/allopack_aliases.js');
const manifest = JSON.parse(fs.readFileSync('catalog/index.json', 'utf8'));
const html = fs.readFileSync('library.html', 'utf8');
const script = fs.readFileSync('allopack-library.js', 'utf8');
const entries = links.packEntries(manifest);
const shell = { window: { React: { createElement() {} } }, console: { log() {}, error() {} } };
vm.createContext(shell);
vm.runInContext(fs.readFileSync('catalog_module.js', 'utf8'), shell);
const catalog = shell.window.AlloModules.CommunityCatalog;
function render(url = 'https://alloflow.dev/library', beforeScript) {
  const dom = new JSDOM(html, { url, runScripts: 'outside-only' });
  if (beforeScript) beforeScript(dom.window);
  dom.window.eval(script);
  return dom;
}

describe('using the library on small screens and by keyboard', () => {
  it('shows existing filters, keeps them on collapse and leaves focus on a visible control when resizing', () => {
    let resize;
    const media = { matches: true, addEventListener(type, fn) { if (type === 'change') resize = fn; } };
    const dom = render('https://alloflow.dev/library?subject=Science&grade=7', win => {
      win.matchMedia = query => query.includes('max-width') ? media : { matches: false };
    });
    try {
      const doc = dom.window.document, toggle = doc.getElementById('pack-options');
      const grade = doc.getElementById('pack-grade'), status = doc.getElementById('pack-applied');
      const palette = doc.getElementById('pack-cvd-toggle');
      expect(toggle.hidden).toBe(false);
      expect(toggle.getAttribute('aria-expanded')).toBe('false');
      expect(toggle.getAttribute('aria-controls').split(' ').every(id => doc.getElementById(id)?.hidden)).toBe(true);
      expect(status.textContent).toBe('Science · Grade 7');
      toggle.click();
      expect(toggle.getAttribute('aria-expanded')).toBe('true');
      expect(grade.closest('[hidden]')).toBeNull();
      palette.click();
      grade.focus();
      grade.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      expect(doc.activeElement).toBe(toggle);
      expect(grade.value).toBe('7');
      expect(palette.hidden).toBe(true);
      expect(status.textContent).toContain('Colorblind palette on');
      expect(toggle.getAttribute('aria-describedby')).toBe(status.id);
      media.matches = false;
      resize();
      expect(toggle.hidden).toBe(true);
      expect(doc.activeElement).toBe(doc.getElementById('pack-subject'));
      media.matches = true;
      resize();
      expect(toggle.getAttribute('aria-expanded')).toBe('true');
      expect(doc.activeElement.closest('[hidden]')).toBeNull();
      toggle.click();
      doc.getElementById('pack-filters').reset();
      expect(status.textContent).toBe('Colorblind palette on');
      expect(grade.value).toBe('');
      expect(doc.getElementById('pack-short').hidden).toBe(false);
    } finally { dom.window.close(); }
  });
  it('jumps to the first ranked topic and returns to the original query, including with a keyboard', () => {
    const dom = render('https://alloflow.dev/library?q=what+plants+need');
    try {
      const doc = dom.window.document, search = doc.getElementById('pack-search');
      const jump = doc.getElementById('pack-jump'), form = doc.getElementById('pack-filters');
      const submit = () => form.dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }));
      expect(jump.hidden).toBe(false);
      const first = doc.querySelector('.pack-topic:not([hidden]) h3');
      expect(first.textContent).toMatch(/^What Plants Need/i);
      jump.click();
      expect(doc.activeElement).toBe(first);
      first.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      expect(doc.activeElement).toBe(search);
      expect(search.value).toBe('what plants need');
      submit();
      expect(doc.activeElement).toBe(first);
      search.value = 'no-such-library-activity';
      submit();
      expect(jump.hidden).toBe(true);
      expect(doc.activeElement).toBe(search);
      expect(doc.getElementById('pack-empty').hidden).toBe(false);
    } finally { dom.window.close(); }
  });
});

describe('separate review and reuse presentation', () => {
  it('shows review placeholders as review status, never a license', () => {
    const result = links.renderReviewAndReuse({license:'Teacher review required'});
    expect(result.review).toContain('Educator review pending');
    expect(result.reuse).toContain('Reuse terms not specified');
    expect(result.reuse).not.toContain('pack-license');
  });
  it('keeps an explicit license distinct from a pending educator review', () => {
    const result = links.renderReviewAndReuse({license:'CC-BY-4.0',review_status:'AI content and structural checks; educator review pending'});
    expect(result.review).toContain('Educator review pending');
    expect(result.reuse).toContain('Reuse terms: <span class="pack-license">CC-BY-4.0</span>');
  });
  it('escapes unknown statuses and terms without inferring approval or permission', () => {
    const result = links.renderReviewAndReuse({license:'<custom terms>',review_status:'Awaiting <author>'});
    expect(result.review).toContain('Review status: Awaiting &lt;author&gt;');
    expect(result.reuse).toContain('&lt;custom terms&gt;');
    expect(links.renderReviewAndReuse({license:'Not specified'}).review).toBe('');
  });
});

describe('complete, generated AlloPack library', () => {
  it('accounts for every current or legacy file and preserves native importability', () => {
    const files = ['', 'illustrated/', 'current/'].filter(dir => fs.existsSync('allopacks/' + dir)).flatMap(dir => fs.readdirSync('allopacks/' + dir).filter(f => f.endsWith('.allopack.json')).map(f => 'allopacks/' + dir + f));
    // One current pack per topic in allopacks/current/; older editions stay on disk, unlisted (catalog/superseded_allopacks.json).
    expect(entries.every(e => e.path.startsWith('allopacks/current/'))).toBe(true);
    const unlisted = JSON.parse(fs.readFileSync('catalog/superseded_allopacks.json', 'utf8')), superseded = unlisted.entries;
    const withheld = unlisted.withheld.map(w => w.path), listed = new Set(entries.map(e => e.path));
    for (const p of withheld) { expect(fs.existsSync(p), p).toBe(true); expect(listed.has(p), p).toBe(false); }
    for (const s of superseded) { expect(listed.has(s.superseded_by) || withheld.includes(s.superseded_by), s.path).toBe(true); expect(listed.has(s.path), s.path).toBe(false); }
    expect(new Set(entries.map(e => e.slug)).size).toBe(entries.length);
    expect(entries.every(e => !e.slug.endsWith('_illustrated')), 'no edition-suffixed catalog ids').toBe(true);
    expect([...entries.flatMap(e => [e.path, ...legacyAliases(e).map(alias => alias.path)]), ...superseded.map(s => s.path), ...withheld].sort()).toEqual(files.sort());
    for (const entry of entries) {
      const pack = JSON.parse(fs.readFileSync(entry.path, 'utf8').replace(/^\uFEFF/, ''));
      expect(catalog._parseCatalogLesson(pack, entry)).toBe(pack);
      for (const alias of legacyAliases(entry)) {
        const historical = JSON.parse(fs.readFileSync(alias.path, 'utf8').replace(/^\uFEFF/, ''));
        expect(catalog._parseCatalogLesson(historical, alias)).toBe(historical);
      }
    }
  });
  it('is current and identical on both deployment surfaces', () => {
    expect(() => links.writeArtifacts(manifest, true)).not.toThrow();
    expect(fs.readFileSync('library.html', 'utf8')).not.toMatch(/^[ \t]+$/m);
    for (const name of ['library.html', '_redirects', 'allopack-library.js', 'allopack-library.css', 'catalog_module.js']) expect(fs.readFileSync('desktop/web-app/public/' + name, 'utf8')).toBe(fs.readFileSync(name, 'utf8'));
  });
  it('gives every version a distinct static redirect without changing catalog ids', () => {
    const rules = fs.readFileSync('_redirects', 'utf8');
    for (const entry of entries) {
      expect(rules).toContain('/p/' + entry.share_slug + ' /app/?lesson=' + entry.slug + ' 302');
      for (const alias of legacyAliases(entry)) expect(rules).toContain('/p/' + alias.share_slug + ' /app/?lesson=' + entry.slug + ' 302');
    }
    expect(rules).toContain('/packs /library.html 302');
    expect(rules).toContain('/water-cycle /app/?tool=waterCycle 302');
    const water = entries.find(e => e.share_slug === 'water-cycle-grade6');
    expect(water.slug).toBe('water_cycle_grade6');
    expect(catalog._catalogLessonPermalink(water.slug, water.share_slug)).toBe('https://alloflow.dev/p/water-cycle-grade6');
    expect(catalog._catalogLessonPermalink(water.slug)).toContain('/app/?lesson=water_cycle_grade6');
    expect(catalog._catalogLessonPermalink(water.slug, '../unsafe')).toContain('/app/?lesson=');
    // Novak-informed packs are unlisted until the author approves (2026-11-02): no entry, no short link.
    for (const share of ['reading-space', 'reading-space-practice', 'reading-decisions']) {
      expect(entries.some(e => e.share_slug === share)).toBe(false);
      expect(rules).not.toContain('/p/' + share + ' ');
    }
  });
  it('fails instead of silently omitting files or publishing ambiguous aliases', () => {
    expect(() => links.packEntries({entries: entries.slice(1)})).toThrow(/missing from catalog|points to an unlisted pack/);
    const duplicate = structuredClone(manifest); duplicate.entries[1].share_slug = duplicate.entries[0].share_slug;
    expect(() => links.packEntries(duplicate)).toThrow(/Duplicate share alias/);
    const unsafe = structuredClone(manifest); unsafe.entries[0].share_slug = '../bad';
    expect(() => links.packEntries(unsafe)).toThrow(/Invalid catalog id or share alias/);
  });
  it('groups versions without hiding any links from a no-JavaScript visitor', () => {
    const dom = new JSDOM(html), d = dom.window.document;
    expect(d.querySelectorAll('.pack-topic').length).toBe(links.groupsFor(entries).length);
    expect(d.querySelectorAll('[data-pack-id]').length).toBe(entries.length);
    for (const link of d.querySelectorAll('[data-pack-download]')) {
      expect(link.getAttribute('href')).toBe('./' + link.dataset.packDownload);
      expect(fs.existsSync(link.dataset.packDownload)).toBe(true);
    }
    expect(d.querySelector('[data-pack-id="water_cycle_grade6"] h4').textContent).toBe('Illustrated pack');
    expect(d.querySelectorAll('#cards-container .lesson-card').length).toBe(0);
    expect(d.querySelector('link[rel="canonical"]').href).toBe('https://alloflow.dev/packs');
    dom.window.close();
  });
  it('serves bounded lazy previews as separate files and labels each exact version', () => {
    const dom = new JSDOM(html), d = dom.window.document;
    const previews = [...d.querySelectorAll('.pack-preview img')];
    expect(previews.length).toBeGreaterThan(0);
    for (const image of previews) {
      const rel = image.getAttribute('src').replace(/^\.\//, '');
      expect(rel).toMatch(/^assets\/allopack-previews\/[a-f0-9]+\.(webp|png|jpg)$/);
      expect(fs.statSync(rel).size).toBeLessThanOrEqual(160000);
      expect(image.loading || image.getAttribute('loading')).toBe('lazy');
      expect(image.alt).toBeTruthy();
    }
    for (const e of entries) {
      const card = [...d.querySelectorAll('[data-pack-id]')].find(card => card.dataset.packId === e.slug);
      expect(card.querySelector('.pack-resource-count').textContent).toContain(e.resource_count + ' resources');
      expect(e.learning_purpose, e.slug).toMatch(/\S{2,}/);
      expect(card.querySelector(':scope > .pack-purpose')?.textContent).toBe(e.learning_purpose);
    }
    // The core-route example (Katie's pack) is unlisted pending author review; use a listed pack.
    const water = d.querySelector('[data-pack-id="water_cycle_grade6"]');
    expect(water.querySelector('.pack-sources a').href).toBe('https://www.usgs.gov/water-science-school/science/infiltration-and-water-cycle');
    expect(water.querySelector('.pack-date').textContent).toContain('Pack created');
    expect(html).not.toContain('data:image/');
    dom.window.close();
  });
  it('omits unsafe and oversized preview data and escapes source labels', () => {
    for (const imageUrl of ['https://example.test/image.webp','data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=','data:image/webp;base64,AAAA', 'data:image/webp;base64,'+'A'.repeat(230000)]) {
      expect(links.previewForPack({history:[{type:'image',data:{imageUrl}}]})).toBeNull();
    }
    expect(links.renderProvenance({submitted_at:'2026-01-01',source_links:[{url:'javascript:alert(1)',title:'Bad'},{url:'https://example.test/',title:'<script>bad</script>'}]})).toContain('&lt;script&gt;');
    const background=links.renderProvenance({source_links:[{url:'https://example.test/',title:'Method guide',context:'Teacher background; <original> activities are separate.'}]});
    expect(background).toContain('Sources and background');
    expect(background).toContain('Teacher background; &lt;original&gt; activities are separate.');
    expect(background).not.toContain('Original source');
    expect(links.renderProvenance({submitted_at:'2026-01-01'})).toBe('');
    for (const core_resource_count of [undefined, 0, -1, 3, '1']) {
      expect(links.renderResourceDetails({resource_count:2,resource_types:[{type:'quiz',count:2}],core_resource_count})).not.toContain('pack-core-route');
    }
  });
  it('uses the same activity inventory and exact standards on both search surfaces', () => {
    const dom = render(), doc = dom.window.document, input = doc.querySelector('#pack-search');
    const find = query => {
      input.value = query;
      input.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
      const shown = [...doc.querySelectorAll('.pack-topic:not([hidden]) [data-pack-id]')].map(node => node.dataset.packId).sort();
      const app = manifest.entries.filter(row => catalog._catalogEntryMatches(row, { search: query })).map(row => row.slug).sort();
      expect(shown, query).toEqual(app);
      return shown;
    };
    try {
      for (const [query, type] of [['quiz', 'quiz'], ['vocabulary', 'glossary'], ['concept sort', 'concept-sort'],
        ['sentence starters', 'sentence-frames'], ['timeline', 'timeline'], ['teacher guide', 'lesson-plan']]) {
        const actual = manifest.entries.filter(row => row.resource_types?.some(r => r.type === type && r.count > 0));
        expect(find(query), query).toEqual(actual.map(row => row.slug).sort());
      }
      for (const query of ['photosynthesis quiz', 'MS-LS1-6', 'grade 7 photosynthesis', 'quiz NGSS MS-LS1-6', '7th grade photosynthesis']) {
        expect(find(query)).toEqual(['photosynthesis_grade7']);
      }
      const shorter = manifest.entries.filter(row => row.core_resource_count > 0 && row.core_resource_count < row.resource_count);
      const shortButton = doc.querySelector('#pack-short');
      find('');
      expect(shortButton.hidden).toBe(false);
      shortButton.click();
      expect(doc.activeElement).toBe(input);
      expect(shortButton.hidden).toBe(true);
      expect(input.value).toBe('short lessons');
      expect(find(input.value)).toEqual(shorter.map(row => row.slug).sort());
      // A K–2 lesson should appear for each included grade, including K.
      for (const [query, grade] of [['kindergarten', 0], ['grade 1', 1], ['grade 2', 2], ['grade 3', 3]]) {
        const expected = shorter.filter(row => {
          const [low, high = low] = row.grade_level.split('-').map(g => g === 'K' ? 0 : Number(g));
          return low <= grade && grade <= high;
        });
        expect(find('short lesson ' + query), query).toEqual(expected.map(row => row.slug).sort());
      }
      expect(find('short lesson kindergarten classroom agreements')).toEqual(['sel_classroom_agreements_grade_k_2']);
      expect(find('short lesson grade 3 classroom agreements')).toEqual([]);
      expect(find('short lesson grade 3 coins')).toEqual(['time_money_measurement_grade1_3']);
      for (const [query, slug] of [
        ['grade 3 maps', 'map_skills_grade3'],
        ['grade 3 multiplication arrays', 'equal_groups_grade3'],
        ['grade 3 pushes and pulls', 'forces_motion_grade3'],
        ['grade 3 seeds', 'plant_needs_grade3'],
        ['grade 3 upstanders', 'sel_asking_help_upstander_grade3_5'],
        ['grade 4 rectangles', 'area_perimeter_grade4'],
        ['grade 3 word meanings', 'context_clues_grade3'],
        ['grade 1 clocks', 'time_money_measurement_grade1_3'],
        ['grade 1 vibrations', 'sound_vibration_grade1']
      ]) {
        expect(find('short lessons ' + query), query).toContain(slug);
      }
      expect(find('short lesson grade 4 denominator')).toEqual(['fractions_number_line_grade4']);
      expect(find('mini-lesson MS-LS1-6')).toEqual(['photosynthesis_grade7']);
      expect(find('short lessons water cycle grade 6')).toEqual([]);
      const misleading = { ...manifest.entries[0], title: 'Short lesson', resource_count: 3 };
      for (const k of [0, -1, 3, 4, '2', null]) {
        expect(catalog._catalogEntryMatches({ ...misleading, core_resource_count: k }, { search: 'short lesson' })).toBe(false);
      }
      expect(find('MS-LS1-60')).toEqual([]);
      expect(find('photosynthesis grade 10')).toEqual([]);
      expect(find('main idea sentence frames').length).toBeGreaterThan(0);
      expect(find('chloroplast')).toContain('photosynthesis_grade7');
      expect(find('denominator')).toContain('fractions_number_line_grade4');
      expect(find('grades 3–4 fractions')).toContain('fractions_number_line_grade4');
      expect(find('kindergarten shapes')).toContain('shapes_sorting_size_grade_k');
      expect(find('plant growth')).toEqual(expect.arrayContaining(['photosynthesis_grade7','plant_needs_grade3']));
      const ordered = () => [...doc.querySelectorAll('.pack-topic:not([hidden]) [data-pack-id]')].map(el => el.dataset.packId);
      find('');
      const initial = ordered();
      find('What Plants Need');
      expect(ordered()[0]).toBe('plant_needs_grade3');
      expect(find('water memory aid')).toContain('plant_needs_grade3');
      expect(ordered()[0]).toBe('water_cycle_grade6');
      expect(find('Nile flood cycle')).toContain('ancient_egypt_grade6');
      find('');
      expect(ordered()).toEqual(initial);
    } finally { dom.window.close(); }
  });
  it('filters by words, subject, and overlapping grade; reset restores all versions', () => {
    const dom = render(), d = dom.window.document, event = () => d.getElementById('pack-search').dispatchEvent(new dom.window.Event('input', {bubbles:true}));
    d.getElementById('pack-search').value = 'water cycle memory aid'; event();
    expect(d.querySelectorAll('.pack-topic:not([hidden])').length).toBe(1);
    expect(d.querySelector('.pack-topic:not([hidden]) [data-pack-id]').dataset.packId).toBe('water_cycle_grade6');
    d.getElementById('pack-subject').value = 'Math'; event();
    expect(d.getElementById('pack-empty').hidden).toBe(false);
    d.getElementById('pack-filters').reset();
    d.getElementById('pack-search').value = 'crew'; d.getElementById('pack-grade').value = '7'; event();
    expect(d.querySelectorAll('.pack-topic:not([hidden])').length).toBeGreaterThan(0);
    d.getElementById('pack-filters').reset();
    expect(d.querySelectorAll('.pack-topic:not([hidden])').length).toBe(links.groupsFor(entries).length);
    // Kindergarten Wave 2 & High School Wave 1 packs populate Grades K and 9-12 dynamically and filter cleanly
    d.getElementById('pack-grade').value = 'K'; event();
    expect(d.querySelectorAll('.pack-topic:not([hidden])').length).toBeGreaterThanOrEqual(6);
    d.getElementById('pack-subject').value = 'SEL / Character'; event();
    expect(d.querySelectorAll('.pack-topic:not([hidden])').length).toBeGreaterThanOrEqual(2);
    d.getElementById('pack-grade').value = '5'; event();
    expect(d.querySelectorAll('.pack-topic:not([hidden])').length).toBeGreaterThanOrEqual(2);
    d.getElementById('pack-filters').reset();
    d.getElementById('pack-grade').value = '9'; event();
    expect(d.querySelectorAll('.pack-topic:not([hidden])').length).toBeGreaterThanOrEqual(6);
    d.getElementById('pack-grade').value = '12'; event();
    expect(d.querySelectorAll('.pack-topic:not([hidden])').length).toBeGreaterThanOrEqual(3);
    d.getElementById('pack-filters').reset();
    d.getElementById('pack-search').value = 'compound interest'; event();
    expect(d.querySelectorAll('.pack-topic:not([hidden])').length).toBeGreaterThanOrEqual(1);
    d.getElementById('pack-search').value = 'lateral reading'; event();
    expect(d.querySelectorAll('.pack-topic:not([hidden])').length).toBeGreaterThanOrEqual(1);
    // Waves 5-9 close all K-12 x 5-subject matrix gaps AND lift EVERY single
    // Kindergarten-Grade 12 cell across all 5 subjects (65/65 cells) to >= 2 packs
    d.getElementById('pack-filters').reset();
    for (const subject of ['Math', 'Science', 'English Language Arts', 'Social Studies', 'SEL / Character']) {
      d.getElementById('pack-subject').value = subject;
      for (const grade of ['K', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']) {
        d.getElementById('pack-grade').value = grade; event();
        expect(d.querySelectorAll('.pack-topic:not([hidden])').length, `${subject} grade ${grade}`).toBeGreaterThanOrEqual(2);
      }
    }
    d.getElementById('pack-filters').reset();
    const { gradeFor } = require('../catalog/allopack_entry.js');
    expect(gradeFor({ allopack: { gradeLevel: 'Kindergarten' } })).toBe('K');
    expect(gradeFor({ allopack: { gradeLevel: 'Grades K-2' } })).toBe('K-2');
    expect(gradeFor({ allopack: { gradeLevel: 'Grades 9-10' } })).toBe('9-10');
    dom.window.close();
  });
  it('preserves existing Pages app storage origin while copying canonical links', async () => {
    const dom = render('https://alloflow-cdn.pages.dev/library'), d = dom.window.document;
    expect(d.querySelector('[data-pack-alias="water-cycle-grade6"]').href).toBe('https://alloflow-cdn.pages.dev/p/water-cycle-grade6');
    let copied;
    dom.window.navigator.clipboard = { writeText: async text => { copied = text; } };
    d.querySelector('[data-copy-pack="https://alloflow.dev/p/water-cycle-grade6"]').click();
    await new Promise(resolve => setTimeout(resolve, 10));
    expect(copied).toBe('https://alloflow.dev/p/water-cycle-grade6');
    expect(d.getElementById('pack-copy-status').textContent).toBe('Pack link copied.');
    dom.window.close();
  });
  it('offers a focused, selectable link when clipboard permission is unavailable', async () => {
    const dom = render(), d = dom.window.document;
    const button = d.querySelector('[data-copy-pack="https://alloflow.dev/p/water-cycle-grade6"]');
    button.click(); await new Promise(resolve => setTimeout(resolve, 10));
    const field = button.closest('.pack-version').querySelector('.pack-copy-fallback input');
    expect(field.parentElement.hidden).toBe(false); expect(d.activeElement).toBe(field);
    expect(field.selectionEnd).toBe(field.value.length);
    dom.window.close();
  });
  it('downloads bytes as a file and rejects an HTML shell before using the raw fallback', async () => {
    const dom = render(), w = dom.window, d = w.document, requests = [], payload = {allopack:{title:'Pack'},history:[]};
    w.TextDecoder = TextDecoder; let blob;
    w.URL.createObjectURL = value => { blob = value; return 'blob:https://alloflow.dev/test'; };
    w.URL.revokeObjectURL = () => {};
    const originalClick = w.HTMLAnchorElement.prototype.click;
    w.HTMLAnchorElement.prototype.click = function () { if (this.href.startsWith('blob:')) return; return originalClick.call(this); };
    w.fetch = async url => { requests.push(url); return {ok:true,arrayBuffer:async () => new TextEncoder().encode(requests.length === 1 ? '<html>App shell</html>' : JSON.stringify(payload)).buffer}; };
    d.querySelector('[data-pack-download]').click();
    await new Promise(resolve => setTimeout(resolve, 20));
    expect(requests).toHaveLength(2); expect(requests[1]).toMatch(/^https:\/\/raw.githubusercontent.com\/Apomera\/AlloFlow\/main\/allopacks\//);
    expect(blob.type).toBe('application/json;charset=utf-8'); expect(d.getElementById('pack-copy-status').textContent).toContain('download started');
    dom.window.close();
  });
  it('wraps downloaded packs as clickable .html lesson files when LessonFileEnvelope is loaded', async () => {
    const dom = render(), w = dom.window, d = w.document, payload = {allopack:{title:'Water Cycle Pack'},history:[{id:'r1',type:'simplified',title:'Read',data:'Water cycles.'}]};
    w.TextDecoder = TextDecoder;
    w.eval(fs.readFileSync('lesson_file_envelope_module.js', 'utf8'));
    // Re-evaluate allopack-library.js with LessonFileEnvelope present so button labels & handler upgrade to HTML
    w.eval(script);
    expect(d.querySelector('[data-pack-download]').textContent).toBe('Download HTML');
    let blob, downloadedName, blobText;
    const OrigBlob = w.Blob;
    w.Blob = class extends OrigBlob { constructor(parts, opts) { super(parts, opts); blobText = parts.join(''); } };
    w.URL.createObjectURL = value => { blob = value; return 'blob:https://alloflow.dev/html-test'; };
    w.URL.revokeObjectURL = () => {};
    const originalClick = w.HTMLAnchorElement.prototype.click;
    w.HTMLAnchorElement.prototype.click = function () { if (this.href.startsWith('blob:')) { downloadedName = this.download; return; } return originalClick.call(this); };
    w.fetch = async () => ({ok:true,arrayBuffer:async () => new TextEncoder().encode(JSON.stringify(payload)).buffer});
    d.querySelector('[data-pack-download]').click();
    await new Promise(resolve => setTimeout(resolve, 25));
    expect(blob.type).toContain('text/html');
    expect(downloadedName).toMatch(/\.html$/);
    expect(blobText).toContain('meta name="alloflow-lesson-file"');
    expect(d.getElementById('pack-copy-status').textContent).toContain('HTML lesson file');
    dom.window.close();
  });
});
