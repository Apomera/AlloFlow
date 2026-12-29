import { describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { buildFirstWaveModule } = require('../_build_first_wave_view_modules.js');
const scope = { AlloModules:{}, React:require('../desktop/web-app/node_modules/react') };
new Function('window', buildFirstWaveModule('ResourceContext'))(scope);
for (const name of ['alt_text','pure_helpers','text_pipeline_helpers','instructional_context']) {
  new Function('window', readFileSync(name+'_module.js', 'utf8'))(scope);
}
const { lessonRouteFor, lessonStudyFor } = scope.AlloModules.ResourceContext;
const hashImage = scope.AlloModules.AltText.hashImage;

function setup() {
  const resource = { id:'reading', type:'simplified', data:'A first sentence. A bean has a small root.' };
  const term = { term:'Root', def:'A plant part.', image:'data:image/webp;base64,cm9vdA==', imageAlt:'Root below a bean' };
  term.imageAltHash = hashImage(term.image);
  const words = { id:'help', type:'glossary', data:[term] };
  const point = { id:'spot', label:'Root', description:'Look below the bean.', x:42, y:65,
    reading:{ resourceRef:resource.id, cue:'A bean has a small root.', term:'Root', glossaryRef:'help' } };
  const imageUrl = 'data:image/webp;base64,cGxhbnQ=';
  const panel = { type:'image', id:'bean', imageUrl, alt:'Bean', explore:{ imageHash:hashImage(imageUrl) }, explorePoints:[point] };
  const picture = { type:'image', id:'garden', data:{ visualPlan:{ panels:[panel] } } };
  const guide = { type:'directions', id:'guide' };
  const history = [guide, resource, words, picture];
  const open = vi.fn(), read = () => ({ stationViews:history.slice(1).map(row => ({ id:row.id })) });
  const resolve = (rows=history, navigation={ read, open }) =>
    lessonStudyFor({ history:rows, resource, navigation, hashImage })?.reading;
  return { resource, term, words, point, picture, panel, guide, history, open, read, resolve };
}

describe('Reading pictures', () => {
  it('resolves on the filtered material, including example vocabulary and verified art', () => {
    const { resolve, term, resource, words, picture } = setup();
    const [link] = resolve().links;
    expect(link.word).toEqual({ term:term.term, definition:term.def, url:term.image, alt:term.imageAlt });
    expect(resolve([resource, words])).toBeUndefined();
    expect(resolve([resource, picture]).links[0].word).toBeNull();
    expect(resolve([resource, picture, words, words]).links[0].word).toBeNull();
    expect(resolve([resource, picture, picture])).toBeUndefined();
    term.image += 'AA';
    expect(resolve().links[0].word).toEqual({ term:term.term, definition:term.def });
    term.isSelected = false;
    expect(resolve().links[0].word).toBeNull();
    words.unitId = 'other';
    term.isSelected = true;
    resource.unitId = 'first';
    expect(resolve().links[0].word).toBeNull();
    picture.unitId = 'other';
    expect(resolve()).toBeUndefined();
  });

  it('does not offer broken cues, external images, ambiguous anchors or a hidden label answer', () => {
    const { resolve, resource, picture, panel, point } = setup();
    const original = resource.data;
    resource.data = original + ' ' + original;
    expect(resolve()).toBeUndefined();
    resource.data = 'Other reading.';
    expect(resolve()).toBeUndefined();
    resource.data = original;
    point.reading.resourceRef = 'other';
    expect(resolve()).toBeUndefined();
    point.reading.resourceRef = 'reading';
    picture.data.annotations = { challengeActive:true };
    expect(resolve()).toBeUndefined();
    picture.data.annotations = { imageOverrides:{ 0:'replacement' } };
    expect(resolve()).toBeUndefined();
    delete picture.data.annotations;
    panel.imageUrl = 'https://example.invalid/replacement.png';
    panel.explore.imageHash = hashImage(panel.imageUrl);
    expect(resolve()).toBeUndefined();
  });

  it('returns to the chosen sentence before resuming an earlier activity', () => {
    const { resolve, open, read, history, words, resource, picture } = setup();
    const started = lessonRouteFor(history, history.indexOf(words), { read });
    const visit = started.destination(resource, 'explore', { scroll:87 });
    const reading = resolve(history, { read, open, visit });
    expect(open).not.toHaveBeenCalled();
    reading.explore({ ...reading.links[0] }, 3, 0);
    expect(open).not.toHaveBeenCalled();
    reading.explore(reading.links[0], 3, 1);
    const [to, destination, purpose] = open.mock.calls[0];
    expect(to).toBe(picture);
    expect(purpose).toBe('explore');
    expect(destination.focus.image).toMatchObject({ pointId:'spot', panelId:'bean' });
    const fromPicture = lessonRouteFor(history, history.indexOf(picture), { read, visit:destination });
    expect(fromPicture.home).toBe(resource);
    const back = fromPicture.destination(resource, 'return');
    expect(back.focus).toEqual({ sentence:'3', original:false, part:1 });
    const returned = lessonRouteFor(history, history.indexOf(resource), { read, visit:back });
    expect(returned.home).toBe(words);
    expect(returned.destination(words, 'return').focus).toEqual({ scroll:87 });
    const filtered = history.filter(item => item !== words);
    expect(lessonRouteFor(filtered, filtered.indexOf(resource), { read, visit:back }).home).toBeNull();
    const grouped = resolve(history, { read:() => ({ ...read(), choiceBoardView:{rule:'choose'} }), open });
    expect(grouped.explore).toBeNull();
  });

  it('keeps an original source offset separate from an adapted sentence number', () => {
    const { resolve, open, read, history, resource, picture } = setup();
    const reading = resolve();
    const offset = resource.data.indexOf(reading.links[0].cue);
    reading.explore(reading.links[0], offset, 0, true);
    const [, visit] = open.mock.calls[0];
    const pictureRoute = lessonRouteFor(history, history.indexOf(picture), { read, visit });
    expect(pictureRoute.home).toBe(resource);
    expect(pictureRoute.destination(resource, 'return').focus).toEqual({ sentence:String(offset), part:0, original:true });
  });

  it('keeps the reading-space original and its vocabulary version separate before the first choice', () => {
    const { history } = JSON.parse(readFileSync('allopacks/current/academic_discourse_reading_space_grade6.allopack.json', 'utf8'));
    const start = history.find(row => row.type === 'directions').data.choiceBoard.choices[0].resourceRef;
    const source = history.find(row => row.id === start);
    const version = history.find(row => row.type === 'simplified' && row.instructionalText?.form === 'adapted' &&
      row.instructionalText.primaryArtifactId === start);
    expect(scope.AlloModules.InstructionalContext.isSupportedOriginal(source)).toBe(true);
    expect(source.data).toBe(source.sourceSnapshot.text);
    expect(version?.data).toContain('**academic discourse**');
    expect(version.sourceSnapshot.text).toBe(source.data);
    expect(version.instructionalText.role).toBe('supplemental');
    expect(version.title).not.toBe(source.title);
  });

  it('attaches choice-board illustrations to unique source ranges on a cold student open', () => {
    const src = readFileSync('view_simplified_source.jsx', 'utf8');
    const units = new Function(src.slice(src.indexOf('function exactListenUnits'), src.indexOf('function exactListenPlan')) + ';return exactListenUnits')();
    const plain = new Function('window', src.slice(src.indexOf('function simplifiedPlainInline'), src.indexOf('function simplifiedLinkLabel')) + ';return simplifiedPlainInline;')(scope);
    const { InstructionalContext, PureHelpers } = scope.AlloModules;
    const dir = 'allopacks/current/';
    const examples = readdirSync(dir).filter(file => /^(academic_discourse_|reading_decisions_).*\.allopack\.json$/.test(file));
    let linked = 0;
    for (const file of examples) {
      const { history } = JSON.parse(readFileSync(dir + file, 'utf8'));
      expect(InstructionalContext.repairChangedOriginals(history).changedIds, file).toEqual([]);
      for (const resource of history.filter(r => InstructionalContext.isSupportedOriginal(r))) {
        const reading = lessonStudyFor({ resource, history, hashImage })?.reading;
        if (!reading) continue;
        const ranges = units(resource.data, PureHelpers.splitTextToSentences).filter(Boolean);
        for (const { cue } of reading.links) {
          const matched = ranges.filter(({start,end}) => plain(resource.data.slice(start,end)).replace(/\s+/g,' ').includes(cue));
          expect(matched, file + ' ' + cue).toHaveLength(1);
          linked++;
        }
      }
    }
    expect(linked).toBeGreaterThanOrEqual(18);
  });

  it('maps each authored cue to a unique sentence using the real block and speech splitters', () => {
    const src = readFileSync('view_simplified_source.jsx', 'utf8');
    const blocks = new Function(src.slice(src.indexOf('function simplifiedParagraphBlocks'), src.indexOf('function simplifiedNestLists')) + ';return simplifiedParagraphBlocks;')();
    const plain = new Function('window', src.slice(src.indexOf('function simplifiedPlainInline'), src.indexOf('function simplifiedLinkLabel')) + ';return simplifiedPlainInline;')(scope);
    const { PureHelpers } = scope.AlloModules;
    const dir = 'allopacks/current/';
    let examples = 0;
    for (const file of readdirSync(dir).filter(f => f.endsWith('.allopack.json'))) {
      const { history } = JSON.parse(readFileSync(dir + file, 'utf8'));
      const points = history.flatMap(h => h.data?.visualPlan?.panels || []).flatMap(p => p.explorePoints || []).filter(p => p.reading);
      if (!points.length) continue;
      let total = 0;
      for (const resource of history.filter(r => r.type === 'simplified')) {
        const assigned = points.filter(p => String(p.reading.resourceRef) === String(resource.id));
        if (!assigned.length) continue;
        total += assigned.length;
        const { links } = lessonStudyFor({ resource, history, hashImage }).reading;
        expect(links.length, file).toBe(assigned.length);
        const sentences = resource.data.trim().split(/\n{2,}/).filter(p => !/^\s*(?:\||\[\[CHART:)/.test(p) && !p.includes('\n|'))
          .flatMap(blocks).flatMap(b => PureHelpers.splitTextToSentences(b.raw,{}))
          .map(s => plain(s).replace(/^\s*(?:[-+*]|#{1,6}|\d+[.)]|>)\s+/, '').replace(/\s+/g, ' ').trim());
        const occupied = new Set();
        for (const point of assigned) {
          const { cue, term } = point.reading;
          const where = sentences.filter(s => s.includes(cue));
          expect(where.length, file + ' ' + cue).toBe(1);
          expect(occupied.has(where[0]), file + ' ' + cue).toBe(false);
          occupied.add(where[0]);
          if (term) expect(links.find(l => l.cue === cue)?.word?.term, file + ' ' + term).toBe(term);
        }
      }
      expect(total, file).toBe(points.length);
      examples++;
    }
    expect(examples).toBeGreaterThanOrEqual(101);
  });
});
