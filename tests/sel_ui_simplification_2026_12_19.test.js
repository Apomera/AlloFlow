import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();

describe('SEL Hub UI progressive disclosure simplifications', () => {
  it('Advocacy Lab folds offline self-advocacy coach into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'sel_hub', 'sel_tool_advocacy.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-adv-offline-coach-details':\s*'true'/);
    expect(src).toContain('data-adv-offline-coach');
    expect(src).toContain('adv-coach-heading-');
  });

  it('Emotions Lab folds offline reflection coach and mood family legend into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'sel_hub', 'sel_tool_emotions.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-emo-offline-coach-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-emo-family-legend-details':\s*'true'/);
    expect(src).toContain('data-emo-offline-coach');
    expect(src).toContain('emo-coach-title');
  });

  it('Coping Toolkit folds offline reflection coach into <details> while keeping crisis banner outside', () => {
    const src = fs.readFileSync(path.join(ROOT, 'sel_hub', 'sel_tool_coping.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-cop-coach-details':\s*'true'/);
    expect(src).toContain('data-cop-coach');
    const coachIdx = src.indexOf("'data-cop-coach': 'true'");
    const bannerIdx = src.indexOf('copLiveCrisis ? renderCopBanner() : null', coachIdx);
    const detailsIdx = src.indexOf("'data-cop-coach-details': 'true'", coachIdx);
    expect(coachIdx).toBeGreaterThan(-1);
    expect(bannerIdx).toBeGreaterThan(coachIdx);
    expect(detailsIdx).toBeGreaterThan(bannerIdx);
  });

  it('Civic Action folds offline civic pitch coach into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'sel_hub', 'sel_tool_civicaction.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-civ-offline-coach-details':\s*'true'/);
    expect(src).toContain('data-civ-offline-coach');
    expect(src).toContain('civ-offline-coach-heading');
  });

  it('Mindfulness Studio folds soundbath preset recipes into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'sel_hub', 'sel_tool_mindfulness.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-mind-soundbath-presets-details':\s*'true'/);
    expect(src).toContain('Preset recipes');
  });

  it('Emotion Zones folds compass quick jump presets into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'sel_hub', 'sel_tool_zones.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-zones-compass-quick-jump-details':\s*'true'/);
    expect(src).toContain('Quick jump');
  });

  it('Self-Advocacy Studio folds offline script and boundary coach into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'sel_hub', 'sel_tool_selfadvocacy.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-sa-offline-coach-details':\s*'true'/);
    expect(src).toContain('data-sa-offline-coach');
    expect(src).toContain('sa-offline-coach-title');
  });

  it('HOWL Tracker folds Crew leader coaching moves into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'sel_hub', 'sel_tool_howl.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-howl-coaching-moves-details':\s*'true'/);
    expect(src).toContain('Coaching move category');
  });

  it('Restorative Circle folds offline phrasing and repair coach into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'sel_hub', 'sel_tool_restorativecircle.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-rc-coach-details':\s*'true'/);
    expect(src).toContain('data-rc-coach');
    expect(src).toContain('rc-coach-title');
  });

  it('Conflict Lab folds offline calm-down and I-statement coach into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'sel_hub', 'sel_tool_conflict.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-cfl-offline-coach-details':\s*'true'/);
    expect(src).toContain('data-cfl-offline-coach');
  });

  it('Ethical Reasoning folds offline counterargument coach into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'sel_hub', 'sel_tool_ethicalreasoning.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-eth-offline-coach-details':\s*'true'/);
    expect(src).toContain('data-eth-offline-coach');
    expect(src).toContain('eth-offline-coach-heading');
  });

  it('Culture Explorer folds offline respectful inquiry coach into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'sel_hub', 'sel_tool_cultureexplorer.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-ce-offline-coach-details':\s*'true'/);
    expect(src).toContain('data-ce-offline-coach');
    expect(src).toContain('ce-coach-title');
  });

  it('Strengths Finder folds coach quick questions into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'sel_hub', 'sel_tool_strengths.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-str-coach-quick-questions-details':\s*'true'/);
    expect(src).toContain('Quick questions');
  });

  it('Digital Wellbeing folds research and reading reference sources while keeping crisis organizations open', () => {
    const src = fs.readFileSync(path.join(ROOT, 'sel_hub', 'sel_tool_digitalwellbeing.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-dw-ref-source-group':\s*g\.id/);
    expect(src).toContain("open: g.id === 'organization' || undefined");
    expect(src).toContain('Organizations and crisis services');
  });

  it('Upstander Lab folds offline words and boundary coach into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'sel_hub', 'sel_tool_upstander.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-up-words-coach-details':\s*'true'/);
    expect(src).toContain('words-coach');
    expect(src).toContain('data-up-crisis-banner');
  });
});
