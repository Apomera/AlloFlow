import { createHash, webcrypto } from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const root = resolve(import.meta.dirname, '..');
const modulesDir = resolve(root, 'desktop/web-app/node_modules');
const manifest = JSON.parse(fs.readFileSync(resolve(root, 'test_prep/pack_manifest.json'), 'utf8'));
const registry = JSON.parse(fs.readFileSync(resolve(root, 'test_prep/pack_registry.json'), 'utf8'));

const APPLIED_PACKS = [
  {
    id: 'pae-casas-applied-documents-pilot',
    packFile: 'pae-casas-applied-documents-pilot.json',
    qaFile: 'pae-casas-applied-documents-pilot-qa.json',
    expectedItems: 106,
    expectedDomains: 3,
    expectedPrefix: 'pae-cad-',
  },
  {
    id: 'pae-maine-workforce-esol-pilot',
    packFile: 'pae-maine-workforce-esol-pilot.json',
    qaFile: 'pae-maine-workforce-esol-pilot-qa.json',
    expectedItems: 126,
    expectedDomains: 4,
    expectedPrefix: 'pae-mwe-',
  },
  {
    id: 'pae-adult-ed-applied-labs-pilot',
    packFile: 'pae-adult-ed-applied-labs-pilot.json',
    qaFile: 'pae-adult-ed-applied-labs-pilot-qa.json',
    expectedItems: 152,
    expectedDomains: 6,
    expectedPrefix: 'pae-lab-',
  },
];

const ALL_CHECKED_OUT_PAE_FILES = [
  'hiset_complete_foundation_pilot.json',
  'casas_nrs_efl_foundation_pilot.json',
  'uscis_citizenship_foundation_pilot.json',
  'maine_cna_medical_foundation_pilot.json',
  'maine_driver_cdl_b_foundation_pilot.json',
  'accuplacer_college_transitions_foundation_pilot.json',
  'pae-casas-applied-documents-pilot.json',
  'pae-maine-workforce-esol-pilot.json',
  'pae-adult-ed-applied-labs-pilot.json',
];

const AXE_OPTIONS = {
  runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
  rules: {
    'color-contrast': { enabled: false },
    'region': { enabled: false },
    'page-has-heading-one': { enabled: false },
    'landmark-one-main': { enabled: false },
    'scrollable-region-focusable': { enabled: false },
  },
};

let React, ReactDOMClient, act, axe, Hub, Component, rootNode, host, originalFetch;

function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

function responseBytes(bytes, status = 200) {
  const payload = Buffer.from(bytes);
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => JSON.parse(payload.toString('utf8')),
    arrayBuffer: async () => payload.buffer.slice(payload.byteOffset, payload.byteOffset + payload.byteLength),
  };
}

function setFetch(fn) {
  global.fetch = window.fetch = fn;
}

function packCard(id) {
  return host.querySelector(`[data-test-prep-pack-id="${id}"]`);
}

function findButton(text) {
  return Array.from(host.querySelectorAll('button')).find((btn) => btn.textContent.includes(text));
}

async function waitUntil(predicate, message, timeoutMs = 15_000) {
  const deadline = Date.now() + timeoutMs;
  while (!predicate() && Date.now() < deadline) {
    await act(async () => { await new Promise((done) => setTimeout(done, 20)); });
  }
  expect(predicate(), message).toBe(true);
}

async function mount(props = {}) {
  host = document.createElement('div');
  document.body.appendChild(host);
  rootNode = ReactDOMClient.createRoot(host);
  await act(async () => {
    rootNode.render(React.createElement(Component, { isOpen: true, onClose: () => {}, ...props }));
  });
}

async function unmount() {
  if (rootNode) {
    await act(async () => { rootNode.unmount(); });
    rootNode = null;
  }
  if (host) {
    host.remove();
    host = null;
  }
  document.body.style.overflow = '';
}

beforeAll(() => {
  React = require(resolve(modulesDir, 'react'));
  ReactDOMClient = require(resolve(modulesDir, 'react-dom/client'));
  ({ act } = require(resolve(modulesDir, 'react-dom/test-utils')));
  axe = require(resolve(modulesDir, 'axe-core'));
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('test_prep_hub_module.js');
  Hub = window.AlloModules.TestPrepHub;
  Component = Hub.TestPrepHub;
  originalFetch = global.fetch;
}, 30_000);

beforeEach(() => {
  vi.stubGlobal('crypto', webcrypto);
});

afterEach(async () => {
  await unmount();
  localStorage.clear();
  setFetch(originalFetch);
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

afterAll(() => {
  setFetch(originalFetch);
});

describe('PAE Applied Test Prep Hub public packs (catalog, lazy load, rationales, integrity)', () => {
  it('validates the 152-entry manifest, mirror parity, QA pass, and zero duplicate item IDs across all PAE packs', () => {
    expect(registry.entries).toHaveLength(152);
    expect(manifest.entries).toHaveLength(152);
    expect(new Set(manifest.entries.map((e) => e.id)).size).toBe(152);

    const validated = Hub.validateManifest(manifest);
    expect(validated.valid).toBe(true);
    expect(validated.errors).toEqual([]);

    const publicEntries = Hub.listManifestEntries(manifest);
    for (const spec of APPLIED_PACKS) {
      const entry = publicEntries.find((e) => e.id === spec.id);
      expect(entry, spec.id).toBeDefined();
      expect(entry).toMatchObject({
        id: spec.id,
        loadMode: 'lazy',
        visibility: 'public',
        portfolioCategories: ['workforce-vocational'],
        itemCount: spec.expectedItems,
        domainCount: spec.expectedDomains,
        itemSchemaVersion: 2,
        packUrl: `./test_prep/${spec.packFile}`,
        nativeQaUrl: `./test_prep/${spec.qaFile}`,
      });

      const packBytes = fs.readFileSync(resolve(root, 'test_prep', spec.packFile));
      const qaBytes = fs.readFileSync(resolve(root, 'test_prep', spec.qaFile));
      expect(entry.sha256).toBe(sha256(packBytes));
      expect(entry.nativeQaSha256).toBe(sha256(qaBytes));

      // Verify byte parity in desktop/web-app/public and desktop/web-app/build mirrors
      for (const mirrorBase of ['desktop/web-app/public', 'desktop/web-app/build']) {
        const mirrorPack = resolve(root, mirrorBase, 'test_prep', spec.packFile);
        const mirrorQa = resolve(root, mirrorBase, 'test_prep', spec.qaFile);
        if (fs.existsSync(resolve(root, mirrorBase, 'test_prep'))) {
          expect(fs.readFileSync(mirrorPack).equals(packBytes), `${mirrorBase}/${spec.packFile}`).toBe(true);
          expect(fs.readFileSync(mirrorQa).equals(qaBytes), `${mirrorBase}/${spec.qaFile}`).toBe(true);
        }
      }

      const qa = JSON.parse(qaBytes.toString('utf8'));
      expect(qa.status).toBe('pass');
      expect(qa.findings).toEqual([]);
      expect(qa.metrics.itemCount).toBe(spec.expectedItems);
      expect(qa.metrics.hubValidatePackPassed).toBe(true);
      expect(qa.metrics.fillerHits).toBe(0);
    }

    // Zero duplicate item IDs across all 9 checked-out PAE packs (984 items) + embedded demo
    const seenIds = new Map();
    for (const demo of Hub.listPacks().filter((p) => p.id === 'workplace-safety-foundations-demo')) {
      for (const item of demo.items || []) seenIds.set(item.id, demo.id);
    }
    let paeItemCount = 0;
    for (const file of ALL_CHECKED_OUT_PAE_FILES) {
      const pack = JSON.parse(fs.readFileSync(resolve(root, 'test_prep', file), 'utf8'));
      for (const item of pack.items) {
        paeItemCount += 1;
        expect(seenIds.has(item.id), `Duplicate item id ${item.id} (${seenIds.get(item.id)} vs ${pack.id})`).toBe(false);
        seenIds.set(item.id, pack.id);
      }
    }
    expect(paeItemCount).toBe(984);
  });

  it('shows all three public PAE applied packs in the Test Prep Hub catalog under workforce-vocational with 0 prefetch and 0 axe violations', async () => {
    const manifestBytes = fs.readFileSync(resolve(root, 'test_prep/pack_manifest.json'));
    const requestedUrls = [];
    setFetch(vi.fn(async (url) => {
      const u = String(url || '');
      requestedUrls.push(u);
      if (u.includes('pack_manifest.json')) return responseBytes(manifestBytes);
      return responseBytes(Buffer.from('{}'), 404);
    }));

    await mount();
    await waitUntil(
      () => Boolean(
        packCard('pae-casas-applied-documents-pilot') &&
        packCard('pae-maine-workforce-esol-pilot') &&
        packCard('pae-adult-ed-applied-labs-pilot'),
      ),
      'Expected all three public PAE applied pack cards in the Explore catalog.',
    );

    // Zero prefetch before explicit click
    expect(requestedUrls.some((u) => u.includes('pae-casas-applied-documents-pilot.json'))).toBe(false);
    expect(requestedUrls.some((u) => u.includes('pae-maine-workforce-esol-pilot.json'))).toBe(false);
    expect(requestedUrls.some((u) => u.includes('pae-adult-ed-applied-labs-pilot.json'))).toBe(false);

    for (const spec of APPLIED_PACKS) {
      const card = packCard(spec.id);
      expect(card).toBeTruthy();
      expect(Array.from(card.querySelectorAll('dd')).map((el) => el.textContent)).toEqual([
        String(spec.expectedDomains),
        String(spec.expectedItems),
      ]);
    }

    // Filter to workforce-vocational and verify all 3 applied PAE packs remain visible while k12-college-readiness packs hide
    const wfBtn = host.querySelector('[data-test-prep-catalog-category="workforce-vocational"]');
    expect(wfBtn).toBeTruthy();
    await act(async () => { wfBtn.click(); });
    expect(packCard('pae-casas-applied-documents-pilot')).toBeTruthy();
    expect(packCard('pae-maine-workforce-esol-pilot')).toBeTruthy();
    expect(packCard('pae-adult-ed-applied-labs-pilot')).toBeTruthy();
    expect(packCard('maine-cna-medical-foundation-pilot')).toBeTruthy();
    expect(packCard('maine-driver-cdl-b-foundation-pilot')).toBeTruthy();
    expect(packCard('hiset-complete-foundation-pilot')).toBeNull();

    const axeResults = await axe.run(host, AXE_OPTIONS);
    expect(axeResults.violations.map((v) => v.id)).toEqual([]);
  }, 30_000);

  it('fails closed with TestPrepIntegrityError when public PAE applied pack bytes are tampered with before registration', async () => {
    for (const packId of ['pae-casas-applied-documents-pilot', 'pae-adult-ed-applied-labs-pilot']) {
      const entry = manifest.entries.find((e) => e.id === packId);
      const pack = JSON.parse(fs.readFileSync(resolve(root, 'test_prep', `${packId}.json`), 'utf8'));
      const tampered = Buffer.from(JSON.stringify({ ...pack, title: 'Tampered PAE Pack' }), 'utf8');

      setFetch(vi.fn(async () => responseBytes(tampered)));
      await expect(Hub.loadManifestPack(entry, { register: false }))
        .rejects.toMatchObject({ name: 'TestPrepIntegrityError' });
      expect(Hub.listPacks().some((p) => p.id === entry.id)).toBe(false);
    }
  });

  it.each(APPLIED_PACKS)('lazy-loads $id, renders prompt and 4-option choiceRationales in live React Practice UI with 0 axe violations', async (spec) => {
    const manifestBytes = fs.readFileSync(resolve(root, 'test_prep/pack_manifest.json'));
    const packBytes = fs.readFileSync(resolve(root, 'test_prep', spec.packFile));
    const packData = JSON.parse(packBytes.toString('utf8'));
    const requestedUrls = [];

    setFetch(vi.fn(async (url) => {
      const u = String(url || '');
      requestedUrls.push(u);
      if (u.includes('pack_manifest.json')) return responseBytes(manifestBytes);
      if (u.includes(spec.packFile)) return responseBytes(packBytes);
      return responseBytes(Buffer.from('{}'), 404);
    }));

    await mount();
    await waitUntil(() => Boolean(packCard(spec.id)), `Expected card for ${spec.id}`);

    // Click pack card to lazy-load & verify SHA-256
    await act(async () => { packCard(spec.id).querySelector('button').click(); });
    await waitUntil(
      () => Hub.listPacks().some((p) => p.id === spec.id) && (
        Boolean(host.querySelector('input[type="radio"]')) ||
        Boolean(findButton('Start custom quiz')) ||
        Boolean(findButton('Start bank')) ||
        (host.textContent || '').includes('What would you like to work on?')
      ),
      `Expected ${spec.id} to finish lazy-loading and open its Practice workspace`,
    );

    expect(requestedUrls.filter((u) => u.includes(spec.packFile))).toHaveLength(1);
    const registered = Hub.listPacks().find((p) => p.id === spec.id);
    expect(registered).toBeTruthy();
    expect(Hub.validatePack(registered).valid).toBe(true);
    expect(registered.items).toHaveLength(spec.expectedItems);
    expect(registered.items.every((it) => it.id.startsWith(spec.expectedPrefix))).toBe(true);
    expect(registered.items.every((it) => Array.isArray(it.choiceRationales) && it.choiceRationales.length === 4)).toBe(true);

    // Start a practice set if we landed on the practice setup screen
    if (!host.querySelector('input[type="radio"]')) {
      const startBtn = findButton('Start custom quiz') || findButton('Start bank') || findButton('Start practice') || findButton('Practice');
      expect(startBtn, `Start practice button for ${spec.id}`).toBeTruthy();
      await act(async () => { startBtn.click(); });
      await waitUntil(() => Boolean(host.querySelector('input[type="radio"]')), `Expected radio choices for ${spec.id}`);
    }

    const radios = Array.from(host.querySelectorAll('input[type="radio"]'));
    expect(radios).toHaveLength(4);

    // Locate the currently rendered item by matching its prompt text in the DOM
    const domText = host.textContent || '';
    const renderedItem = packData.items.find((it) => domText.includes(it.prompt.slice(0, 60)));
    expect(renderedItem, `Matched rendered prompt in DOM for ${spec.id}`).toBeTruthy();

    // Select a distractor option by matching its choice label text (accounts for Hub per-session choice shuffling!)
    const wrongIdx = (renderedItem.answerIndex + 1) % 4;
    const wrongChoiceText = renderedItem.choices[wrongIdx];
    const wrongRadio = radios.find((r) => (r.closest('label')?.textContent || '').includes(wrongChoiceText));
    expect(wrongRadio, `Located distractor radio for ${spec.id}`).toBeTruthy();

    await act(async () => { wrongRadio.click(); });
    const checkBtn = findButton('Check answer');
    expect(checkBtn).toBeTruthy();
    await act(async () => { checkBtn.click(); });

    await waitUntil(
      () => (host.textContent || '').includes(renderedItem.choiceRationales[wrongIdx]),
      `Expected distractor choiceRationale to render for ${spec.id} (${renderedItem.id})`,
    );

    // Verify all 3 wrong-option choiceRationales + main rationale render in the feedback region
    const feedbackDom = host.textContent || '';
    expect(feedbackDom).toContain(renderedItem.rationale);
    renderedItem.choiceRationales.forEach((rat, idx) => {
      if (idx !== renderedItem.answerIndex) {
        expect(feedbackDom, `Missing distractor rationale[${idx}] on ${renderedItem.id}`).toContain(rat);
      }
    });

    const axeResults = await axe.run(host, AXE_OPTIONS);
    expect(axeResults.violations.map((v) => v.id)).toEqual([]);
  }, 30_000);
});
