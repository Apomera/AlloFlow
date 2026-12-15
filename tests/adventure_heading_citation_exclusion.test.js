import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const AdventureRubric = require(path.resolve(ROOT, 'adventure_rubric_module.js'));
const MODULES_DIR = path.resolve(ROOT, 'desktop/web-app/node_modules');
const React = require(path.resolve(MODULES_DIR, 'react'));
const { renderToStaticMarkup } = require(path.resolve(MODULES_DIR, 'react-dom/server'));

const sha256 = (rel) => createHash('sha256').update(fs.readFileSync(path.resolve(ROOT, rel))).digest('hex');

describe('Adventure Mode — exclude headers, subheaders & reference trailers from ¶ paragraph citations', () => {
  it('excludes Markdown, Title:, bold, Setext, HTML, ALL CAPS, Title Case, colon, and question headers from ¶ numbering', () => {
    const reading = [
      'Title: The Water Cycle',
      '## Part 1: Solar Heating',
      'The Sun and Evaporation [⁽¹⁾](https://www.noaa.gov/water-cycle)',
      'The sun warms liquid water in oceans and lakes until it becomes water vapor.',
      '**Clouds and Condensation**',
      'As warm vapor rises into cooler air, it condenses into tiny liquid droplets that form clouds.',
      'GRAVITY AND PRECIPITATION',
      'When droplets combine and grow too heavy for updrafts to hold, they fall as rain or snow.',
      'What Happens After Rain Falls?',
      'Some rainfall flows through rivers back to the ocean, while the rest soaks underground as groundwater.',
      '### Single-Newline Subheader\nGroundwater moves slowly through permeable rock layers called aquifers.',
      'Key Takeaways:\nWater moves continuously through evaporation, condensation, precipitation, and collection.',
      '---',
      '### Source Text References\n1. [NOAA Water Cycle](https://www.noaa.gov/water-cycle)\n2. [USGS](https://www.usgs.gov/water)'
    ].join('\n\n');

    const res = AdventureRubric.formatNumberedSource(reading, 28000);
    expect(res.omittedReferenceSection).toBe(true);
    expect(res.paragraphs).toHaveLength(6);
    expect(res.paragraphs.map((p) => p.label)).toEqual(['¶1', '¶2', '¶3', '¶4', '¶5', '¶6']);
    expect(res.paragraphs[0].text).toMatch(/^The sun warms liquid water/);
    expect(res.paragraphs[0].heading).toBe('The Sun and Evaporation');
    expect(res.paragraphs[1].text).toMatch(/^As warm vapor rises/);
    expect(res.paragraphs[1].heading).toBe('Clouds and Condensation');
    expect(res.paragraphs[2].text).toMatch(/^When droplets combine/);
    expect(res.paragraphs[3].text).toMatch(/^Some rainfall flows/);
    expect(res.paragraphs[4].text).toMatch(/^Groundwater moves slowly/);
    expect(res.paragraphs[4].heading).toBe('Single-Newline Subheader');
    expect(res.paragraphs[5].text).toMatch(/^Water moves continuously/);
    expect(res.paragraphs[5].heading).toBe('Key Takeaways');

    // Formatted prompt text preserves headings WITHOUT [¶N] and numbers ONLY body paragraphs.
    expect(res.formatted).toContain('# The Water Cycle');
    expect(res.formatted).toContain('## The Sun and Evaporation');
    expect(res.formatted).toContain('[¶1] The sun warms liquid water');
    expect(res.formatted).not.toMatch(/\[¶\d+\]\s*(?:Title:|#|The Sun and Evaporation|Clouds and Condensation|GRAVITY|What Happens|Key Takeaways|Source Text References)/);
    expect(res.formatted).not.toContain('NOAA Water Cycle');
  });

  it('handles Setext and HTML headings without numbering them', () => {
    const reading = [
      'Ecosystem Energy Flow\n=====================',
      '<h2>Producers and Consumers</h2>',
      'Producers convert sunlight into chemical energy through photosynthesis.',
      'Decomposers\n-----------',
      'Fungi and bacteria recycle nutrients back into the soil.'
    ].join('\n\n');

    const res = AdventureRubric.formatNumberedSource(reading, 28000);
    expect(res.paragraphs).toHaveLength(2);
    expect(res.headings.map((h) => h.text)).toEqual(['Ecosystem Energy Flow', 'Producers and Consumers', 'Decomposers']);
    expect(res.paragraphs[0].text).toMatch(/^Producers convert sunlight/);
    expect(res.paragraphs[1].text).toMatch(/^Fungi and bacteria recycle/);
  });

  it('does NOT misclassify real body paragraphs, sentence-case fragments, numbered lists, wrapped prose, or heading-only inputs', () => {
    const bodyOnly = [
      'Wetlands filter agricultural runoff and lower nitrate concentrations',
      '1. Evaporation\n\n2. Condensation\n\n3. Precipitation',
      'The United States\nexpanded westward throughout the nineteenth century.',
      '## Sources\nHistorians rely on diaries, letters, and census tables to reconstruct daily life during the era.'
    ].join('\n\n');

    const res = AdventureRubric.formatNumberedSource(bodyOnly, 28000);
    // "Sources" followed by real prose is kept as a heading (NOT cut off as a reference footer),
    // and its body paragraph remains citable!
    expect(res.omittedReferenceSection).toBe(false);
    expect(res.paragraphs.some((p) => p.text.includes('Wetlands filter agricultural runoff'))).toBe(true);
    expect(res.paragraphs.some((p) => p.text.includes('1. Evaporation'))).toBe(true);
    expect(res.paragraphs.some((p) => p.text.includes('The United States') && p.text.includes('expanded westward'))).toBe(true);
    expect(res.paragraphs.some((p) => p.text.includes('Historians rely on diaries'))).toBe(true);

    // Fallback: if a document is ONLY headings with zero prose, never return 0 paragraphs.
    const headingsOnly = '# Overview\n\n## Background';
    const fb = AdventureRubric.formatNumberedSource(headingsOnly, 28000);
    expect(fb.paragraphs.length).toBeGreaterThan(0);
  });

  it('cleanly numbers ONLY true body paragraphs on all 3 shipped sample lessons (water_cycle, photosynthesis, civil_war)', () => {
    const expected = [
      ['water_cycle.json', 8, 5],
      ['photosynthesis.json', 11, 5],
      ['civil_war.json', 13, 3]
    ];
    for (const [file, paraCount, headingCount] of expected) {
      const data = JSON.parse(fs.readFileSync(path.resolve(ROOT, 'examples', file), 'utf8'));
      const item = (data.history || []).find((x) => x.type === 'analysis');
      const res = AdventureRubric.formatNumberedSource(item.data.originalText, 28000);
      expect(res.paragraphs, file).toHaveLength(paraCount);
      expect(res.headings, file).toHaveLength(headingCount);
      expect(res.omittedReferenceSection, file).toBe(true);
      for (const p of res.paragraphs) {
        expect(p.text, `${file} ${p.label}`).not.toMatch(/^#|^Title:|Source Text References/i);
      }
    }
  });

  it('instructs Pass 1, Writing Task, and Single-Pass prompts never to cite unnumbered headings as paragraphs', () => {
    const rubric = AdventureRubric.buildActiveRubric({ gradeLevel: '7th Grade' });
    const src = '# The Water Cycle\n\n## Evaporation\n\nThe sun warms ocean water into vapor.\n\n## Condensation\n\nCool air turns vapor back into tiny cloud droplets.';
    const bundle = AdventureRubric.formatNumberedSource(src, 28000);
    expect(bundle.paragraphs).toHaveLength(2);

    const pass1 = AdventureRubric.buildPass1EvaluationPrompt({
      rubric,
      sourceBundle: bundle,
      sourceText: src,
      sceneText: 'Explain how clouds form.',
      studentResponse: 'According to ¶3, cool air turns vapor into droplets.'
    });
    expect(pass1).toContain('headings/subheaders are unnumbered');
    expect(pass1).toContain('only has 2 paragraphs');
    expect(pass1).not.toContain('[¶1] # The Water Cycle');
    expect(pass1).toContain('[¶1] The sun warms ocean water');

    const taskInst = AdventureRubric.buildWritingTaskGenerationInstruction({ rubric });
    expect(taskInst).toMatch(/NEVER cite or count unnumbered headings/i);

    const singlePass = AdventureRubric.buildSinglePassRubricDirective(rubric, null);
    expect(singlePass.promptBlock).toMatch(/never count or cite unnumbered headings/i);
  });

  it('renders unnumbered headings and numbered body paragraphs cleanly in AdventureView Free-Response & Choice drawers', () => {
    const win = {
      AlloModules: {},
      AlloIcons: new Proxy({}, { get: () => () => React.createElement('span') }),
      React,
      localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} }
    };
    new Function('window', fs.readFileSync(path.resolve(ROOT, 'adventure_rubric_module.js'), 'utf8'))(win);
    new Function('window', 'React', fs.readFileSync(path.resolve(ROOT, 'view_adventure_module.js'), 'utf8'))(win, React);

    const passthrough = ({ children }) => React.createElement(React.Fragment, null, children);
    const noopComp = () => null;
    const headedReading = [
      '# The Water Cycle',
      'The Sun and Evaporation',
      'The sun warms liquid water in oceans until it rises as vapor.',
      'Clouds and Condensation',
      'Water vapor cools high in the sky and forms liquid droplets.'
    ].join('\n\n');

    const baseProps = {
      t: (k) => k,
      theme: 'light',
      isTeacherMode: true,
      inputText: headedReading,
      gradeLevel: '6th Grade',
      adventureInputMode: 'choice',
      adventureRigorConfig: { rigorMode: 'standards', conventionsPolicy: 'coaching_0', showSourceDrawer: true },
      adventureLanguageMode: 'English',
      adventureEffects: { levelUp: false },
      playbackState: { isPlaying: false, currentIdx: -1 },
      setAdventureTextInput: () => {},
      setAdventureState: () => {},
      handleAdventureTextSubmit: () => {},
      handleAdventureContinueFromReview: () => {},
      handleAdventureChoice: () => {},
      handleAdventureHint: () => {},
      renderFormattedText: (s) => s,
      formatInteractiveText: (s) => s,
      splitTextToSentences: (s) => [s],
      ErrorBoundary: passthrough,
      AdventureAmbience: noopComp,
      AdventureAudioControls: noopComp,
      AdventureShop: noopComp,
      AnimatedNumber: ({ value }) => React.createElement('span', null, value),
      ClimaxProgressBar: noopComp,
      ConfettiExplosion: noopComp,
      InventoryGrid: noopComp,
      getThemeBg: () => 'bg-white',
      getThemeCardBg: () => 'bg-white',
      getThemeText: () => 'text-slate-900',
      getThemeSubtext: () => 'text-slate-600',
      getThemeBorder: () => 'border-slate-200'
    };

    const freeHtml = renderToStaticMarkup(React.createElement(win.AlloModules.AdventureView, {
      ...baseProps,
      adventureFreeResponseEnabled: true,
      adventureTextInput: 'According to ¶1, the sun warms water, and ¶3 is invalid.',
      adventureState: {
        level: 1, xp: 0, xpToNextLevel: 100, energy: 100, gold: 0, turnCount: 1, isLoading: false, isGameOver: false,
        rigorConfig: { rigorMode: 'standards', conventionsPolicy: 'coaching_0', showSourceDrawer: true },
        activeRubric: win.AlloModules.AdventureRubric.buildActiveRubric({ gradeLevel: '6th Grade' }),
        currentScene: { text: 'Explain evaporation.', options: [], writingTask: { archetype: 'textual_proof', prompt: 'Cite the text.', requiredMoves: [{ id: 'e', label: 'Cite ¶1' }] } },
        history: [], inventory: [], systemResources: [], stats: { successes: 0, failures: 0, decisions: 0, conceptsFound: [] }
      }
    })).replace(/<!-- -->/g, '');

    expect(freeHtml).toContain('Source Reading (2 paragraphs)');
    expect(freeHtml).toContain('data-adventure-source-heading');
    expect(freeHtml).toContain('The Water Cycle');
    expect(freeHtml).toContain('The Sun and Evaporation');
    expect(freeHtml).toContain('Cite ¶1');
    expect(freeHtml).toContain('Cite ¶2');
    expect(freeHtml).not.toContain('Cite ¶3');
    expect(freeHtml).toContain('¶3 is outside this reading (¶1–¶2)');

    // Choice-mode Source Reading drawer also displays unnumbered headings and 2 numbered paragraphs.
    const choiceHtml = renderToStaticMarkup(React.createElement(win.AlloModules.AdventureView, {
      ...baseProps,
      adventureFreeResponseEnabled: false,
      adventureTextInput: '',
      adventureState: {
        level: 1, xp: 0, xpToNextLevel: 100, energy: 100, gold: 0, turnCount: 1, isLoading: false, isGameOver: false,
        rigorConfig: { choiceRigorMode: 'standards', showSourceDrawer: true },
        currentScene: { text: 'Choose a response.', options: ['Option A', 'Option B'] },
        history: [], inventory: [], systemResources: [], stats: { successes: 0, failures: 0, decisions: 0, conceptsFound: [] }
      }
    })).replace(/<!-- -->/g, '');

    expect(choiceHtml).toContain('Source Reading (2 paragraphs');
    expect(choiceHtml).toContain('data-adventure-source-heading');
    expect(choiceHtml).toContain('Clouds and Condensation');

    // Pending review banner surfaces partial credit (+20 XP) on honest uncapped Developing drafts.
    const reviewHtml = renderToStaticMarkup(React.createElement(win.AlloModules.AdventureView, {
      ...baseProps,
      adventureFreeResponseEnabled: true,
      adventureTextInput: 'The sun warms ocean water into vapor so clouds can form later.',
      adventureState: {
        level: 1, xp: 0, xpToNextLevel: 100, energy: 100, gold: 0, turnCount: 1, isLoading: false, isGameOver: false,
        rigorConfig: { rigorMode: 'standards', conventionsPolicy: 'coaching_0', showSourceDrawer: true },
        activeRubric: win.AlloModules.AdventureRubric.buildActiveRubric({ gradeLevel: '6th Grade' }),
        currentScene: { text: 'Explain evaporation.', options: [], writingTask: { archetype: 'textual_proof', prompt: 'Cite the text.', requiredMoves: [{ id: 'e', label: 'Cite ¶1' }] } },
        pendingReview: {
          turnCount: 1,
          studentResponse: 'The sun warms ocean water into vapor so clouds can form later.',
          drafts: [{ attempt: 1, text: 'The sun warms ocean water into vapor so clouds can form later.', weightedScore: 2.6, band: 'developing' }],
          evaluation: {
            weightedScore: 2.6, band: 'developing', bandLabel: 'Developing', xpBase: 20,
            strength: 'Accurate evaporation detail.', revisionDirective: 'Explain how cooling causes droplets to form.',
            criteria: [], evidenceChecks: [], grammarIssues: [], shouldOfferRevision: true, requireRevision: false
          }
        },
        history: [], inventory: [], systemResources: [], stats: { successes: 0, failures: 0, decisions: 0, conceptsFound: [] }
      }
    })).replace(/<!-- -->/g, '');
    expect(reviewHtml).toContain('This draft earns +20 XP as-is — revise to reach Proficient (+50 XP) or Exemplary (+100 XP).');
  });

  it('keeps adventure_rubric_module.js and view_adventure_module.js mirrored across all desktop copies', () => {
    for (const file of ['adventure_rubric_module.js', 'view_adventure_module.js']) {
      const rootHash = sha256(file);
      for (const dir of presentCopies(['desktop/web-app/public', 'desktop/app-build', 'desktop/web-app/build'])) {
        expect(sha256(`${dir}/${file}`), `${dir}/${file}`).toBe(rootHash);
      }
    }
  });
});
