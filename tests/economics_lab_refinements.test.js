import { describe, it, expect, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const FILE = 'stem_lab/stem_tool_economicslab.js';
const TOOL_ID = 'economicsLab';
const TABS = ['supplyDemand', 'personalFinance', 'stockMarket', 'entrepreneur', 'macro', 'inquiry'];

function loadEconomicsLab() {
  resetStemLab();
  return loadTool(FILE, TOOL_ID);
}

function renderEconomicsLab(state, overrides) {
  loadEconomicsLab();
  return renderTool(TOOL_ID, state || {}, overrides);
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Economics Lab refinements', () => {
  it('keeps its theme-responsive shell and canvas summary contract', () => {
    const source = readFileSync(resolve(process.cwd(), FILE), 'utf8');

    expect(source).toContain('allo-economicslab-refine-css');
    expect(source).toContain('--allo-stem-canvas');
    expect(source).toContain('--allo-stem-text');
    expect(source).toContain('--allo-stem-border');
    expect(source).toContain('.theme-dark .economicslab-tool-shell');
    expect(source).toContain('.theme-contrast .economicslab-tool-shell');
    expect(source).toContain('.economicslab-canvas-summary');
    expect(source).toContain('.economicslab-reference-shelf');
    // 2026-11-30 visuals pass: the Policy Inquiry bars were rebuilt on one shared
    // scale (econPolicyBars); each keyed group still carries a React key.
    expect(source).toContain("return el('g', { key: c.key, 'data-iq-bar': c.key");
    expect(source).toContain('var pb = econPolicyBars([dGDP, dInflation, dUnemployment], HALF);');
  });

  it('renders semantic topic tabs and a selected tab panel', () => {
    const html = renderEconomicsLab({ econTab: 'personalFinance' });

    expect(html).toContain('data-economicslab-tool="true"');
    expect(html).toContain('role="tablist"');
    expect(html).toContain('aria-label="Economics Lab topics"');
    expect(html).toContain('role="tab"');
    expect(html).toContain('aria-selected="true"');
    expect(html).toContain('aria-controls="economicslab-panel-personalFinance"');
    expect(html).toContain('data-economicslab-topic-card="true"');
    expect(html).toContain('role="tabpanel"');
  });

  it('gives every economics topic canvas a text equivalent and teacher prompt', () => {
    for (const tab of TABS) {
      const html = renderEconomicsLab({ econTab: tab });

      expect(html).toContain('data-economicslab-canvas-shell="true"');
      expect(html).toContain('data-economicslab-canvas-summary="true"');
      expect(html).toContain('Canvas summary');
      expect(html).toContain('data-economicslab-teacher-prompt="true"');
      expect(html).toContain('Teacher move');

      if (tab === 'inquiry') {
        // The inquiry tab uses its own SVG widget — no empty canvas above it.
        expect(html).not.toContain('<canvas');
      } else {
        expect(html).toContain('role="img"');
        expect(html).toContain('aria-describedby="economicslab-canvas-summary"');
      }
    }
  });

  it('ships a working National Economy policy cockpit (was a dead-end tab)', () => {
    const html = renderEconomicsLab({ econTab: 'macro' });

    expect(html).toContain('data-economicslab-macro-controls="true"');
    expect(html).toContain('Advance One Year');
    expect(html).toContain('Central Bank');
    expect(html).toContain('Fiscal Policy');
    expect(html).toContain('Reset Economy');
    // Scientific-integrity framing: the model is labeled a contested heuristic.
    expect(html).toContain('Toy model');

    const reportHtml = renderEconomicsLab({
      econTab: 'macro',
      macroReport: { year: 2025, shock: null, lines: ['Okun test line'] },
    });
    expect(reportHtml).toContain('in Review');
    expect(reportHtml).toContain('Okun test line');
  });

  it('drives the Business Sim canvas summary from live enBiz state, not the legacy lemonade vars', () => {
    const emptyHtml = renderEconomicsLab({ econTab: 'entrepreneur' });
    expect(emptyHtml).toContain('Launch a business below');

    const bizHtml = renderEconomicsLab({
      econTab: 'entrepreneur',
      enBusiness: { businessName: 'Test Tacos', unitName: 'taco', suggestedPrice: 8, unitCost: 3, dailyFixedCosts: 40 },
      enBizDay: 7,
      enBizCash: 1234,
    });
    expect(bizHtml).toContain('Test Tacos');
    expect(bizHtml).toContain('day');

    const source = readFileSync(resolve(process.cwd(), FILE), 'utf8');
    expect(source).not.toContain('LEMONADE');
  });

  it('warns when life-sim or business cash goes negative', () => {
    const pfHtml = renderEconomicsLab({ econTab: 'personalFinance', pfCash: -500 });
    expect(pfHtml).toContain('cash is negative');

    const bizHtml = renderEconomicsLab({
      econTab: 'entrepreneur',
      enBusiness: { businessName: 'Test Tacos', unitName: 'taco', suggestedPrice: 8, unitCost: 3, dailyFixedCosts: 40 },
      enBizCash: -50,
    });
    expect(bizHtml).toContain('losing money');
  });

  it('uses roving tabindex + keyboard handlers on the topic tablist', () => {
    const html = renderEconomicsLab({ econTab: 'personalFinance' });

    expect(html).toContain('tabindex="0"');
    expect(html).toContain('tabindex="-1"');

    const source = readFileSync(resolve(process.cwd(), FILE), 'utf8');
    expect(source).toContain("e.key === 'ArrowRight'");
    expect(source).toContain('econSelectTab(next, true)');
  });

  it('keeps the contrast + money-flow fixes pinned in source', () => {
    const source = readFileSync(resolve(process.cwd(), FILE), 'utf8');

    // Contrast: slate-200 text on light backgrounds was unreadable.
    expect(source).not.toContain('text-slate-200');
    // Life sim: the year is computed once by the engine, and cash plus the
    // tracked investment portfolio are written from that one result.
    expect(source).toContain('E.lifeYear(pfLifeIn, eff, Math.random)');
    expect(source).toContain('pfCash: finalCash');
    expect(source).toContain('pfInvested: nx.invested');
    // Net worth counts equity + investments.
    expect(source).toContain('var pfNetWorth');
  });

  it('offers macro policy goals and grades them in the year report', () => {
    const html = renderEconomicsLab({ econTab: 'macro' });
    expect(html).toContain('Policy goal');
    expect(html).toContain('Cool inflation');

    const source = readFileSync(resolve(process.cwd(), FILE), 'utf8');
    expect(source).toContain('Goal check');
    expect(source).toContain("upd('macroGoal'");
  });

  it('benchmarks trading against a buy-and-hold index', () => {
    const html = renderEconomicsLab({
      econTab: 'stockMarket',
      smDay: 3,
      smCash: 5000,
      smPortfolio: {},
      smBaseline: { AAA: 100 },
      smCompanies: [{ name: 'Alpha', ticker: 'AAA', price: 110, history: [100, 105, 110], sector: 'Tech', color: '#3b82f6' }],
    });

    expect(html).toContain('Index (hold)');
    expect(html).toContain('+10.0%');
    // Portfolio (-50%) badly trails the index (+10%) → the index-fund lesson shows.
    expect(html).toContain('buy-and-hold index is beating your trading');
  });

  it('teaches debt cost and emergency-fund runway in the life sim', () => {
    const html = renderEconomicsLab({ econTab: 'personalFinance', pfDebt: 5000 });

    // Loans and card balances carry their own rates (7% and 22%).
    expect(html).toContain('at 7% APR');
    expect(html).toContain('Emergency fund');

    const source = readFileSync(resolve(process.cwd(), FILE), 'utf8');
    expect(source).toContain('var debtInterest');
  });

  it('warns when a business prices below unit cost', () => {
    const html = renderEconomicsLab({
      econTab: 'entrepreneur',
      enBusiness: { businessName: 'Test Tacos', unitName: 'taco', suggestedPrice: 8, unitCost: 5, dailyFixedCosts: 40 },
      enBizPrice: 3,
    });

    expect(html).toContain('below unit cost');
  });

  it('lets students copy the glossary and shows a real tax wedge with deadweight loss', () => {
    const html = renderEconomicsLab({
      showGlossary: true,
      econGlossary: [{ tab: 'S&D', concept: 'Elasticity', explanation: 'test' }],
    });
    expect(html).toContain('Copy');

    const source = readFileSync(resolve(process.cwd(), FILE), 'utf8');
    expect(source).toContain('Buyers pay $');
    expect(source).toContain('Sellers get $');
    expect(source).toContain("'DWL'");
  });

  it('gives every tab its own hero (inquiry no longer borrows Supply & Demand) plus a Try-this task', () => {
    const inquiryHtml = renderEconomicsLab({ econTab: 'inquiry' });
    expect(inquiryHtml).toContain('no answer key');
    expect(inquiryHtml).not.toContain('price-discovery engine');

    const sdHtml = renderEconomicsLab({ econTab: 'supplyDemand' });
    expect(sdHtml).toContain('🧪');
    expect(sdHtml).toContain('Predict first');
  });

  it('itemizes last year\'s money flow in the life sim', () => {
    const html = renderEconomicsLab({
      econTab: 'personalFinance',
      pfLastYear: { event: 'Job offer', choice: 'Accept', eventCash: 3000, housing: 12000, invested: 5000, growth: 400, debtInterest: 250, net: -14000 },
    });

    expect(html).toContain('money flow');
    expect(html).toContain('Net cash change');
    expect(html).toContain('Moved into investments');
    expect(html).toContain('Debt interest added');
  });

  it('celebrates finishing the scenario deck and pins the visual-bug fixes', () => {
    const html = renderEconomicsLab({ showScenarioChallenge: true, econScenarioTotal: 10, econScenarioScore: 7, econBestStreak: 4 });
    expect(html).toContain('Full deck answered');

    const source = readFileSync(resolve(process.cwd(), FILE), 'utf8');
    // Mojibake em dash must never come back to the user-visible macro header.
    expect(source).not.toContain('National Economy â€');
    // Canvas fillStyle can't resolve CSS var() — the pie slice must use a literal.
    // (var() in React style objects is fine; only canvas-fed colors are the bug.)
    expect(source).not.toContain("val: remaining, color: 'var(");
    // Soft Landing achievement exists, and the header count is derived from
    // the achievement list itself (a hard-coded "/21" drifted to 23 real ones).
    expect(source).toContain('Soft Landing');
    expect(source).toContain("'/' + ECON_ACH.length + ')'");
    expect(source).not.toContain("'/21)'");
  });

  it('exposes the S&D curve probe with keyboard support and SR text', () => {
    const html = renderEconomicsLab({ econTab: 'supplyDemand', sdProbe: 30 });

    expect(html).toContain('Probe at quantity 30');
    expect(html).toContain('probe buyer value vs producer cost');

    const source = readFileSync(resolve(process.cwd(), FILE), 'utf8');
    expect(source).toContain("upd('sdProbe'");
    expect(source).toContain('worth producing');
    // Keyboard path exists (arrow keys + Escape clears).
    expect(source).toContain("e.key === 'Escape'");
  });

  it('offers tab-aware tutor suggestions', () => {
    const macroHtml = renderEconomicsLab({ econTab: 'macro', showAdvisor: true }, { callGemini: () => Promise.resolve('') });
    expect(macroHtml).toContain('dual mandate');

    const sdHtml = renderEconomicsLab({ econTab: 'supplyDemand', showAdvisor: true }, { callGemini: () => Promise.resolve('') });
    expect(sdHtml).toContain('What is deadweight loss?');
    expect(sdHtml).not.toContain('dual mandate');
  });

  it('supports elasticity levers with consistent math across the whole S&D system', () => {
    // Steep demand (1.4) + flat supply (0.4): eqQ = 80/1.8 ≈ 44, eqP = 10 + 0.4*44.4 ≈ 28.
    const html = renderEconomicsLab({ econTab: 'supplyDemand', sdDemSlope: 1.4, sdSupSlope: 0.4, sdTax: 20 });

    expect(html).toContain('P* $28, Q* 44');
    expect(html).toContain('Demand elasticity');
    expect(html).toContain('inelastic (steep)');
    // Live tax incidence: buyers bear Dm/(Dm+Sm) = 1.4/1.8 ≈ 78%.
    expect(html).toContain('buyers bear ~78%');
    expect(html).toContain('Reset Graph');

    // Probe respects slopes too: Q=40 → Pd = 90-56 = 34, Ps = 10+16 = 26.
    const probeHtml = renderEconomicsLab({ econTab: 'supplyDemand', sdDemSlope: 1.4, sdSupSlope: 0.4, sdProbe: 40 });
    expect(probeHtml).toContain('Probe at quantity 40: $34 / $26');

    // No formula site still hard-codes the old 0.8 slope or the 1.6 sum.
    const source = readFileSync(resolve(process.cwd(), FILE), 'utf8');
    expect(source).not.toMatch(/sd(?:Demand|Supply)Shift \* 5[^;\n]*0\.8/);
    expect(source).not.toContain('/ 1.6');
  });

  it('counts investments and home equity toward net-worth achievements', () => {
    const html = renderEconomicsLab({ econTab: 'personalFinance', pfCash: 500000, pfEquity: 300000, pfInvested: 300000 });

    expect(html).toContain('achievements');
    expect(html).toContain('Net Worth: $1,100,000');
  });

  it('keeps optional reference material behind a compact shelf by default', () => {
    const defaultHtml = renderEconomicsLab({});

    expect(defaultHtml).toContain('data-economicslab-reference-shelf="true"');
    expect(defaultHtml).toContain('Reference tools');
    expect(defaultHtml).toContain('Optional support');
    expect(defaultHtml).toContain('Challenge');
    expect(defaultHtml).toContain('Quick ref');
    expect(defaultHtml).not.toContain('Economics Scenarios');
    expect(defaultHtml).not.toContain('Economic History Timeline');
    expect(defaultHtml).not.toContain('Quick Reference Cards');

    const openHtml = renderEconomicsLab({
      showScenarioChallenge: true,
      showEconQuickRef: true,
    });

    expect(openHtml).toContain('Open: 2');
    expect(openHtml).toContain('aria-pressed="true"');
    expect(openHtml).toContain('Economics Scenarios');
    expect(openHtml).toContain('Quick Reference Cards');
  });

  it('does not warn about missing keys in policy inquiry SVG bars', () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});

    renderEconomicsLab({ econTab: 'inquiry' });

    const messages = err.mock.calls.map((args) => args.join(' ')).join('\n');
    expect(messages).not.toMatch(/unique "key" prop/i);
  });
});
