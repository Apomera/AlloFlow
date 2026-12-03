import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import fs from 'node:fs';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const modulesDir = resolve(process.cwd(), 'desktop/web-app/node_modules');
const baseManifest = JSON.parse(fs.readFileSync(resolve(process.cwd(), 'test_prep/pack_manifest.json'), 'utf8'));

let React, ReactDOMClient, act, Hub, Component, root, host, originalFetch;

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
function responseBytes(bytes, status = 200) {
  const payload = Buffer.from(bytes);
  return {
    ok: status < 300,
    status,
    json: async () => JSON.parse(payload.toString('utf8')),
    arrayBuffer: async () => payload.buffer.slice(payload.byteOffset, payload.byteOffset + payload.byteLength),
  };
}

const findButton = (text) => Array.from(host.querySelectorAll('button')).find((button) => button.textContent.includes(text));
async function waitUntil(predicate, message, timeoutMs = 15_000) {
  const deadline = Date.now() + timeoutMs;
  while (!predicate() && Date.now() < deadline) {
    await act(async () => { await new Promise((done) => setTimeout(done, 20)); });
  }
  expect(predicate(), message).toBe(true);
}
async function click(el) {
  expect(el).toBeTruthy();
  await act(async () => { el.click(); });
}

function mountRealPack({ packFile, libraryFile, packId }) {
  const packRaw = fs.readFileSync(resolve(process.cwd(), 'test_prep', packFile));
  const libRaw = fs.readFileSync(resolve(process.cwd(), 'test_prep', libraryFile));
  const packData = JSON.parse(packRaw.toString('utf8'));
  const libData = JSON.parse(libRaw.toString('utf8'));
  const manifestEntry = baseManifest.entries.find((e) => e.id === packId);
  expect(manifestEntry, `manifest entry for ${packId}`).toBeTruthy();

  const stubEntry = {
    ...manifestEntry,
    loadMode: 'bundled',
    sha256: '',
    learningLibraryUrl: `./test_prep/${libraryFile}`,
    learningLibrarySha256: sha256(libRaw),
  };
  const bundledPack = {
    ...packData,
    id: packId,
    visibility: packData.visibility || manifestEntry.visibility || 'public',
    learningLibraryUrl: `./test_prep/${libraryFile}`,
  };
  Hub.registerPack(bundledPack);

  const manifest = {
    schemaVersion: 1,
    catalogVersion: 'smoke-' + packId,
    categories: baseManifest.categories,
    entries: [stubEntry],
  };
  const manifestBytes = Buffer.from(JSON.stringify(manifest), 'utf8');

  global.fetch = window.fetch = vi.fn(async (url) => {
    const u = String(url || '');
    if (u.includes('pack_manifest.json')) return responseBytes(manifestBytes);
    if (u.includes(libraryFile)) return responseBytes(libRaw);
    if (u.includes(packFile)) return responseBytes(packRaw);
    return responseBytes(Buffer.from('{}'), 404);
  });

  return { packData: bundledPack, libData, stubEntry };
}

beforeAll(() => {
  React = require(resolve(modulesDir, 'react'));
  ReactDOMClient = require(resolve(modulesDir, 'react-dom/client'));
  ({ act } = require(resolve(modulesDir, 'react-dom/test-utils')));
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('test_prep_hub_module.js');
  Hub = window.AlloModules.TestPrepHub;
  Component = Hub.TestPrepHub;
  originalFetch = global.fetch;
}, 30_000);

afterEach(async () => {
  if (root) { await act(async () => { root.unmount(); }); root = null; }
  if (host) { host.remove(); host = null; }
  document.body.style.overflow = '';
  localStorage.clear();
  global.fetch = window.fetch = originalFetch;
  vi.restoreAllMocks();
});

describe('Test Prep Hub study checklist helpers and full-tab live runtime smoke', () => {
  it('toggles, counts, isolates, and resets persisted study checklist entries cleanly', () => {
    let store = Hub.normalizeStudyChecklists(null);
    expect(store).toEqual({});

    store = Hub.toggleStudyCheck(store, 'eppp-part-one', 'sess:eppp-session-1:0');
    store = Hub.toggleStudyCheck(store, 'eppp-part-one', 'sess:eppp-session-1:1');
    store = Hub.toggleStudyCheck(store, 'eppp-part-one', 'qr:eppp-reference-01:0');
    store = Hub.toggleStudyCheck(store, 'parapro-1755-practice-1', 'sess:parapro-1:0');

    expect(Hub.countStudyChecks(store['eppp-part-one'], ['sess:eppp-session-1:0', 'sess:eppp-session-1:1', 'sess:eppp-session-1:2']))
      .toEqual({ checked: 2, total: 3, percent: 67 });

    // Toggling an existing key clears only that key
    store = Hub.toggleStudyCheck(store, 'eppp-part-one', 'sess:eppp-session-1:0');
    expect(store['eppp-part-one']['sess:eppp-session-1:0']).toBeUndefined();
    expect(store['eppp-part-one']['sess:eppp-session-1:1']).toBe(true);

    // Prefix reset clears only matching prefix inside the target pack
    store = Hub.resetStudyChecks(store, 'eppp-part-one', 'sess:eppp-session-1:');
    expect(store['eppp-part-one']['sess:eppp-session-1:1']).toBeUndefined();
    expect(store['eppp-part-one']['qr:eppp-reference-01:0']).toBe(true);
    expect(store['parapro-1755-practice-1']['sess:parapro-1:0']).toBe(true);

    // Backup exportProgress / importProgress round-trip preserves studyChecklists cleanly
    const exported = Hub.exportProgress({ attempts: [] }, {}, Date.now(), { studyChecklists: store });
    expect(exported.studyChecklists).toEqual(store);
    const reimported = Hub.importProgress(JSON.stringify(exported));
    expect(reimported.studyChecklists).toEqual(store);
    // Backwards compatibility: older v4 backups without studyChecklists import with null
    const legacyV4 = { ...exported };
    delete legacyV4.studyChecklists;
    expect(Hub.importProgress(JSON.stringify(legacyV4)).studyChecklists).toBeNull();
  });

  it('indexes quickReference and unitReviewRoutes in pack-wide search across EPPP and Praxis packs', () => {
    const epppPack = JSON.parse(fs.readFileSync(resolve(process.cwd(), 'test_prep/eppp_part_one_pack.json'), 'utf8'));
    const epppLib = JSON.parse(fs.readFileSync(resolve(process.cwd(), 'test_prep/eppp_learning_library.json'), 'utf8'));
    const qrTitle = epppLib.quickReference[0].title;
    const qrHits = Hub.searchPack(epppPack, epppLib, qrTitle, { limit: 100 });
    expect(qrHits.results.some((r) => r.type === 'quick-reference')).toBe(true);
    const routeHits = Hub.searchPack(epppPack, epppLib, 'Domain 1 (10%)', { limit: 100 });
    expect(routeHits.results.some((r) => r.type === 'unit-route')).toBe(true);
  });

  it('resolves matching misconception playbooks and Quick Reference cards for missed items across EPPP, AP, and Praxis packs', () => {
    const cases = [
      ['eppp_part_one_pack.json', 'eppp_learning_library.json'],
      ['ap_psychology_pilot.json', 'ap_psychology_pilot_learning_library.json'],
      ['audiology_5343_pack.json', 'audiology_5343_learning_library.json'],
    ];
    for (const [pf, lf] of cases) {
      const pack = JSON.parse(fs.readFileSync(resolve(process.cwd(), 'test_prep', pf), 'utf8'));
      const lib = JSON.parse(fs.readFileSync(resolve(process.cwd(), 'test_prep', lf), 'utf8'));
      const linkedItemId = lib.misconceptionFamilies[0].itemIds[0];
      const item = pack.items.find((entry) => entry.id === linkedItemId);
      expect(item, `${pf} linked item ${linkedItemId}`).toBeTruthy();

      const itemLinks = Hub.findStudyLinksForItem(lib, item);
      expect(itemLinks.hasLinks, `${pf} itemLinks.hasLinks`).toBe(true);
      expect(itemLinks.playbooks.length, `${pf} matching playbook`).toBeGreaterThanOrEqual(1);
      expect(itemLinks.quickRefs.length, `${pf} matching quickRef`).toBeGreaterThanOrEqual(1);

      const attemptLinks = Hub.findStudyLinksForItems(lib, [item]);
      expect(attemptLinks.playbooks[0].matchedCount).toBe(1);
      expect(attemptLinks.quickRefs[0].matchedCount).toBe(1);

      const analytics = { domainRows: [{ id: item.domainId, correct: 1, total: 3, percent: 33 }] };
      const fakeAttempts = [{ completedAt: Date.now(), itemResults: { [item.id]: { correct: false } } }];
      const triage = Hub.buildProgressTriage(lib, analytics, fakeAttempts, pack.items);
      expect(triage.hasTriage, `${pf} progress triage`).toBe(true);
      expect(triage.weakDomains[0].id).toBe(item.domainId);
      expect(triage.weakDomains[0].quickRef).toBeTruthy();
      expect(triage.weakDomains[0].missedItemIds).toContain(item.id);
      expect(triage.missedItemIds).toContain(item.id);
      expect(triage.playbooks.length).toBeGreaterThanOrEqual(1);
      expect(triage.unresolvedMissedCount).toBe(1);
    }
  });

  it('round-trips studyChecklists, flashcardStores, and progress cleanly through v4 exportProgress/importProgress', () => {
    const checks = Hub.toggleStudyCheck(
      Hub.toggleStudyCheck({}, 'eppp-part-one', 'pb:eppp-pb-1:0'),
      'ap-calculus-ab-foundation-pilot',
      'qr:calc-ref-1:0'
    );
    const fcSchedule = Hub.rateFlashcard({}, 'fc-1', 'again', 1_700_000_000_000);
    const exported = Hub.exportProgress(
      { attempts: [{ id: 'a1', packId: 'eppp-part-one', completedAt: 1_700_000_000_000, correct: 4, total: 5, percent: 80, mode: 'standard' }] },
      {},
      1_700_000_100_000,
      {
        studyChecklists: checks,
        flashcardStores: { 'eppp-part-one': { schemaVersion: 2, scopes: [{ packId: 'eppp-part-one', packVersion: '1', packContentFingerprint: '', schedule: fcSchedule }] } },
      }
    );
    expect(exported.schemaVersion).toBe(4);
    const imported = Hub.importProgress(JSON.parse(JSON.stringify(exported)));
    expect(imported).toBeTruthy();
    expect(imported.studyChecklists['eppp-part-one']['pb:eppp-pb-1:0']).toBe(true);
    expect(imported.studyChecklists['ap-calculus-ab-foundation-pilot']['qr:calc-ref-1:0']).toBe(true);
    expect(imported.progress.attempts).toHaveLength(1);
    expect(imported.flashcardStores.byPack['eppp-part-one'].scopes[0].schedule['fc-1'].rating).toBe('again');
  });

  const REPRESENTATIVE_PACKS = [
    {
      label: 'EPPP Part 1',
      packId: 'eppp-part-one',
      packFile: 'eppp_part_one_pack.json',
      libraryFile: 'eppp_learning_library.json',
      expectedWorkshopLabel: 'Applied clinical case workshops',
      expectedUnitHeading: 'Domain review',
    },
    {
      label: 'AP Calculus AB',
      packId: 'ap-calculus-ab-foundation-pilot',
      packFile: 'ap_calculus_ab_foundation_pilot.json',
      libraryFile: 'ap_calculus_ab_foundation_pilot_learning_library.json',
      expectedWorkshopLabel: 'Written-response workshops',
      expectedUnitHeading: 'Unit review',
    },
    {
      label: 'Praxis Audiology 5343',
      packId: 'praxis-audiology-5343',
      packFile: 'audiology_5343_pack.json',
      libraryFile: 'audiology_5343_learning_library.json',
      expectedWorkshopLabel: 'Applied clinical case workshops',
      expectedUnitHeading: 'Unit review',
    },
    {
      label: 'Praxis SPED Early Childhood 5692',
      packId: 'praxis-special-education-early-childhood-5692',
      packFile: 'special_education_early_childhood_5692_pack.json',
      libraryFile: 'special_education_early_childhood_5692_learning_library.json',
      expectedWorkshopLabel: 'Applied practice case workshops',
      expectedUnitHeading: 'Unit review',
    },
    {
      label: 'ParaPro Assessment 1755',
      packId: 'parapro-1755-practice-1',
      packFile: 'parapro_pack.json',
      libraryFile: 'parapro_learning_library.json',
      expectedWorkshopLabel: 'Applied classroom case workshops',
      expectedUnitHeading: 'Unit review',
    },
  ];

  for (const spec of REPRESENTATIVE_PACKS) {
    it(`renders all live study tabs and persists interactive checklists cleanly for ${spec.label}`, async () => {
      const { libData } = mountRealPack(spec);
      host = document.createElement('div');
      document.body.appendChild(host);
      root = ReactDOMClient.createRoot(host);

      await act(async () => {
        root.render(React.createElement(Component, {
          isOpen: true,
          onClose: () => {},
          internalQaMode: true,
          internalQaPackIds: [spec.packId],
        }));
      });
      await waitUntil(() => Boolean(host.querySelector(`[data-test-prep-pack-id="${spec.packId}"]`)), `${spec.label} pack card`);
      await click(host.querySelector(`[data-test-prep-pack-id="${spec.packId}"] button`));
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-tab="library"]')), `${spec.label} library tab`);
      await click(host.querySelector('[data-test-prep-tab="library"]'));
      await waitUntil(() => Boolean(findButton('Study plan')), `${spec.label} Study plan mode`);

      // 1. Study Plan tab
      await click(findButton('Study plan'));
      expect(host.textContent).toContain(spec.expectedUnitHeading);
      expect(host.querySelectorAll('[data-test-prep-unit-route]').length).toBeGreaterThanOrEqual(8);
      expect(host.querySelectorAll('[data-test-prep-ladder]').length).toBeGreaterThanOrEqual(3);
      expect(host.querySelectorAll('[data-test-prep-practice-form]').length).toBeGreaterThanOrEqual(3);

      // 2. Quick Reference tab + interactive checklist persistence
      await click(findButton('Quick reference'));
      expect(host.querySelectorAll('[data-test-prep-quick-ref]').length).toBe(libData.quickReference.length);
      const firstQrCheck = host.querySelector('[data-test-prep-quickref-check]');
      expect(firstQrCheck).toBeTruthy();
      expect(firstQrCheck.checked).toBe(false);
      await click(firstQrCheck);
      expect(firstQrCheck.checked).toBe(true);
      expect(host.textContent).toContain('Reset checklist');

      // 3. Misconception Playbooks tab + interactive stage checkbox
      await click(findButton('Misconception playbooks'));
      expect(host.querySelectorAll('[data-test-prep-playbook]').length).toBeGreaterThanOrEqual(6);
      const firstPbCheck = host.querySelector('[data-test-prep-playbook-step]');
      expect(firstPbCheck).toBeTruthy();
      await click(firstPbCheck);
      expect(firstPbCheck.checked).toBe(true);

      // 4. Study Sessions & Spaced Review tab + persisted step/stage ticks
      await click(findButton('Study sessions'));
      expect(host.querySelectorAll('[data-test-prep-study-session]').length).toBeGreaterThanOrEqual(7);
      const firstSessCheck = host.querySelector('[data-test-prep-session-step]');
      expect(firstSessCheck).toBeTruthy();
      await click(firstSessCheck);
      expect(firstSessCheck.checked).toBe(true);
      const firstSpacedCheck = host.querySelector('[data-test-prep-spaced-stage]');
      expect(firstSpacedCheck).toBeTruthy();
      await click(firstSpacedCheck);
      expect(firstSpacedCheck.checked).toBe(true);

      // Verify localStorage persisted all 4 interactive checklist ticks under this pack
      const persisted = JSON.parse(localStorage.getItem('alloflow_test_prep_study_checklists_v1') || '{}');
      expect(Object.keys(persisted[spec.packId] || {}).length).toBe(4);
      const progressBar = host.querySelector('[data-test-prep-library-progress-bar="true"]');
      expect(progressBar).toBeTruthy();
      expect(progressBar.textContent).toContain('4 study checks done');

      // 5. Public Sources tab
      await click(findButton('Sources'));
      expect(host.textContent).toContain(`of ${libData.sourceCatalog.length} verified public sources`);

      // 6. Applied / Written-Response Workshops tab
      await click(findButton(libData.workshopLabel || 'Written-response workshops'));
      expect(host.textContent).toContain(libData.constructedResponseWorkshops[0].title);

      // 7. Searchable Glossary tab (sorted alphabetically in UI)
      await click(findButton('Glossary'));
      const firstAlphaTerm = [...libData.glossary]
        .sort((a, b) => String(a.term || '').localeCompare(String(b.term || ''), 'en-US'))[0].term;
      expect(host.textContent).toContain(firstAlphaTerm);
      expect(host.textContent).toContain('Read term aloud');

      // 8. Practice-to-Study cross-linking, Flashcard/Check Needs-Review filters & Reset Pack Checks (EPPP Part 1 end-to-end check)
      if (spec.packId === 'eppp-part-one') {
        // 8a. Flashcards "Needs review only" filter + keyboard navigation (Space reveal, 1/2/3 rate, ArrowRight/ArrowLeft, search input isolation)
        await click(findButton('Flashcards'));
        await waitUntil(() => Boolean(findButton('Reveal answer')), 'Flashcard Reveal answer button');
        expect(host.querySelector('[data-test-prep-flashcard-shortcuts-hint="true"]')).toBeTruthy();

        // Typing Space inside search input must NOT reveal flashcard
        const fcSearch = host.querySelector('input[type="search"]');
        expect(fcSearch).toBeTruthy();
        await act(async () => {
          fcSearch.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
        });
        expect(findButton('Reveal answer')).toBeTruthy();

        // ArrowRight moves to card 2; ArrowLeft returns to card 1
        expect(host.textContent).toContain('1 of ');
        await act(async () => {
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
        });
        expect(host.textContent).toContain('2 of ');
        await act(async () => {
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
        });
        expect(host.textContent).toContain('1 of ');

        // Space reveals answer; '1' rates Study again
        await act(async () => {
          document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
        });
        await waitUntil(() => Boolean(findButton('Study again')), 'Space revealed flashcard answer');
        await act(async () => {
          document.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true, cancelable: true }));
        });
        const needsReviewBox = host.querySelector('[data-test-prep-flashcard-needs-review="true"]');
        expect(needsReviewBox).toBeTruthy();
        expect(host.textContent).toContain('Needs review only (1)');
        await click(needsReviewBox);
        expect(host.textContent).toContain('1 of 1 matching cards');
        await click(needsReviewBox);

        // 8b. Inline two-click Reset pack checks confirmation (Cancel preserves, Confirm clears)
        const resetBtn = host.querySelector('[data-test-prep-reset-pack-checks="true"]');
        expect(resetBtn).toBeTruthy();
        await click(resetBtn);
        const cancelBtn = host.querySelector('[data-test-prep-cancel-reset-pack-checks="true"]');
        expect(cancelBtn).toBeTruthy();
        await click(cancelBtn);
        expect(host.querySelector('[data-test-prep-library-progress-bar="true"]').textContent).toContain('4 study checks done');
        await click(host.querySelector('[data-test-prep-reset-pack-checks="true"]'));
        await click(host.querySelector('[data-test-prep-confirm-reset-pack-checks="true"]'));
        expect(host.querySelector('[data-test-prep-library-progress-bar="true"]').textContent).toContain('0 study checks done');
        const persistedAfterReset = JSON.parse(localStorage.getItem('alloflow_test_prep_study_checklists_v1') || '{}');
        expect(Object.keys(persistedAfterReset[spec.packId] || {}).length).toBe(0);

        // Wave-29 Spaced Review safe two-step Reset review progress (Cancel preserves, Confirm resets)
        await click(findButton('Study sessions'));
        const spacedStageCheck = host.querySelector('[data-test-prep-spaced-stage]');
        expect(spacedStageCheck).toBeTruthy();
        await click(spacedStageCheck);
        expect(spacedStageCheck.checked).toBe(true);
        const spacedResetBtn = host.querySelector('[data-test-prep-spaced-reset="true"]');
        expect(spacedResetBtn).toBeTruthy();
        await click(spacedResetBtn);
        await click(host.querySelector('[data-test-prep-spaced-cancel-reset="true"]'));
        expect(host.querySelector('[data-test-prep-spaced-stage]').checked).toBe(true);
        await click(host.querySelector('[data-test-prep-spaced-reset="true"]'));
        await click(host.querySelector('[data-test-prep-spaced-confirm-reset="true"]'));
        expect(host.querySelector('[data-test-prep-spaced-stage]').checked).toBe(false);
        expect(host.querySelector('[data-test-prep-spaced-reset="true"]')).toBeFalsy();

        // 8c. Chapter Knowledge Checks "Needs review" filter + "Retry missed"
        await click(findButton('Chapters'));
        const openChapterBtn = Array.from(host.querySelectorAll('button')).find((b) => /Open chapter|Read chapter/i.test(b.textContent || ''));
        if (openChapterBtn) {
          await click(openChapterBtn);
          await waitUntil(() => Boolean(host.querySelector('[data-test-prep-chapter-check]')), 'Inline chapter knowledge check');
          const firstCheck = host.querySelector('[data-test-prep-chapter-check]');
          const checkId = firstCheck.getAttribute('data-test-prep-chapter-check');
          const checkMeta = (libData.chapters.flatMap((c) => c.knowledgeChecks || [])).find((k) => k.id === checkId);
          if (checkMeta && Array.isArray(checkMeta.choices)) {
            const wrongChoiceIndex = (checkMeta.answerIndex + 1) % checkMeta.choices.length;
            const wrongRadio = firstCheck.querySelector(`input[id="${checkId}-choice-${wrongChoiceIndex}"]`);
            await click(wrongRadio);
            const checkBtn = Array.from(firstCheck.querySelectorAll('button')).find((b) => b.textContent.includes('Check answer'));
            await click(checkBtn);
            const retryBtn = host.querySelector('[data-test-prep-retry-missed-checks="true"]');
            expect(retryBtn).toBeTruthy();
            expect(retryBtn.textContent).toContain('Retry missed (1)');
            const filterChecksBtn = host.querySelector('[data-test-prep-chapter-checks-filter="true"]');
            expect(filterChecksBtn).toBeTruthy();
            await click(filterChecksBtn);
            expect(filterChecksBtn.getAttribute('aria-pressed')).toBe('true');
            await click(retryBtn);
            expect(host.querySelector('[data-test-prep-retry-missed-checks="true"]')).toBeFalsy();
            await click(filterChecksBtn);
          }
          await click(findButton('Back to chapter catalog'));
        }

        // 8d. Search-all type-filter pills and deep-link jumps (Quick Reference + Study Route)
        await click(findButton('Search all'));
        const globalSearchInput = host.querySelector('input[aria-label="Search this pack\'s available content"]');
        expect(globalSearchInput).toBeTruthy();
        const setInputVal = (input, value) => {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
          setter.call(input, value);
          input.dispatchEvent(new Event('input', { bubbles: true }));
        };
        await act(async () => { setInputVal(globalSearchInput, 'Domain 1 (10%)'); });
        const routeTypeBtn = host.querySelector('[data-test-prep-search-type-filter="unit-route"]');
        if (routeTypeBtn) {
          await click(routeTypeBtn);
          expect(routeTypeBtn.getAttribute('aria-pressed')).toBe('true');
        }
        const openRouteBtn = host.querySelector('[data-test-prep-search-open^="unit-route:"]');
        expect(openRouteBtn).toBeTruthy();
        await click(openRouteBtn);
        await waitUntil(() => host.querySelectorAll('[data-test-prep-unit-route]').length === 1, 'Deep-linked directly to single matching unit route');
        const clearRouteFilterBtn = host.querySelector('[data-test-prep-clear-study-plan-filter="true"]');
        expect(clearRouteFilterBtn).toBeTruthy();
        await click(clearRouteFilterBtn);
        expect(host.querySelectorAll('[data-test-prep-unit-route]').length).toBe(8);

        await click(findButton('Search all'));
        const qrSearchInput = host.querySelector('input[aria-label="Search this pack\'s available content"]');
        await act(async () => { setInputVal(qrSearchInput, libData.quickReference[0].title); });
        const qrTypeBtn = host.querySelector('[data-test-prep-search-type-filter="quick-reference"]');
        if (qrTypeBtn) await click(qrTypeBtn);
        const openQrBtn = host.querySelector('[data-test-prep-search-open^="quick-reference:"]');
        expect(openQrBtn).toBeTruthy();
        await click(openQrBtn);
        await waitUntil(() => host.querySelectorAll('[data-test-prep-quick-ref]').length === 1, 'Deep-linked directly to single matching Quick Reference card');
        const clearQrFilterBtn = host.querySelector('[data-test-prep-clear-quickref-filter="true"]');
        expect(clearQrFilterBtn).toBeTruthy();
        await click(clearQrFilterBtn);
        expect(host.querySelectorAll('[data-test-prep-quick-ref]').length).toBe(libData.quickReference.length);

        // 8e. Practice-to-Study cross-linking
        await click(findButton('Misconception playbooks'));
        await click(findButton('Practice this pattern'));
        await waitUntil(() => Boolean(host.querySelector('input[type="radio"]')), 'EPPP practice choice radio');
        await click(host.querySelector('input[type="radio"]'));
        await click(findButton('Check answer'));
        await waitUntil(() => Boolean(host.querySelector('[data-test-prep-item-study-links="true"]')), 'Post-answer study links bar');
        expect(host.querySelector('[data-test-prep-item-playbook-link]')).toBeTruthy();
        const qrJump = host.querySelector('[data-test-prep-item-quickref-link]');
        expect(qrJump).toBeTruthy();
        await click(qrJump);
        await waitUntil(() => Boolean(host.querySelector('[data-test-prep-quick-ref]')), 'Jumped to Quick Reference card');
      }
    }, 60_000);
  }

  it('renders the Progress tab triage card and routes Drill missed items, Quick Reference, Spaced review, and Open playbook live', async () => {
    const spec = REPRESENTATIVE_PACKS[0];
    const { packData, libData, stubEntry } = mountRealPack(spec);
    const missedIds = libData.misconceptionFamilies[0].itemIds.slice(0, 2);
    const missedItems = missedIds.map((id) => packData.items.find((it) => it.id === id)).filter(Boolean);
    expect(missedItems).toHaveLength(2);
    const weakDomainId = missedItems[0].domainId;
    const correctItem = packData.items.find((it) => it.domainId !== weakDomainId);
    expect(correctItem).toBeTruthy();

    const normalizedPack = Hub.normalizePack(packData);
    const identity = Hub.resolvePackContentIdentity(normalizedPack, stubEntry);
    const seededProgress = {
      attempts: [
        {
          id: 'smoke-triage-attempt-1',
          packId: spec.packId,
          packVersion: identity.packVersion,
          packContentFingerprint: identity.packContentFingerprint,
          completedAt: Date.now() - 60_000,
          correct: 1,
          total: 3,
          percent: 33,
          mode: 'standard',
          label: 'Diagnostic triage seed',
          itemIds: [missedItems[0].id, missedItems[1].id, correctItem.id],
          itemResults: {
            [missedItems[0].id]: { correct: false, selectedIndex: (missedItems[0].answerIndex + 1) % 4 },
            [missedItems[1].id]: { correct: false, selectedIndex: (missedItems[1].answerIndex + 1) % 4 },
            [correctItem.id]: { correct: true, selectedIndex: correctItem.answerIndex },
          },
          byDomain: {
            [weakDomainId]: { correct: 0, total: 2 },
            [correctItem.domainId]: { correct: 1, total: 1 },
          },
        },
      ],
    };
    localStorage.setItem('alloflow_test_prep_progress_v1', JSON.stringify(seededProgress));

    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    const practiceToasts = [];

    await act(async () => {
      root.render(React.createElement(Component, {
        isOpen: true,
        onClose: () => {},
        addToast: (message) => { practiceToasts.push(String(message || '')); },
        internalQaMode: true,
        internalQaPackIds: [spec.packId],
      }));
    });
    await waitUntil(() => Boolean(host.querySelector(`[data-test-prep-pack-id="${spec.packId}"]`)), 'EPPP pack card');
    await click(host.querySelector(`[data-test-prep-pack-id="${spec.packId}"] button`));
    await waitUntil(() => Boolean(host.querySelector('select[aria-label="Domain focus domain"]')), 'Domain focus dropdown');
    const domainOpt = host.querySelector(`select[aria-label="Domain focus domain"] option[value="${weakDomainId}"]`);
    expect(domainOpt && domainOpt.textContent).toMatch(/— \d+% \(\d+\/\d+\)/);
    // Wave-26 one-click Weakest domain quick-start button on Practice Setup
    const weakestDomainBtn = host.querySelector('[data-test-prep-weakest-domain-start="true"]');
    expect(weakestDomainBtn).toBeTruthy();
    expect(weakestDomainBtn.textContent).toContain('Practice weakest domain:');
    expect(weakestDomainBtn.textContent).toContain('(0%)');
    // Wave-28 Custom Quiz Builder: Select weak domains (<80%) + Wave-31 Clear domains
    expect(host.querySelector('[data-test-prep-custom-clear-domains="true"]')).toBeFalsy();
    const selectWeakDomainsBtn = host.querySelector('[data-test-prep-custom-select-weak-domains="true"]');
    expect(selectWeakDomainsBtn).toBeTruthy();
    await click(selectWeakDomainsBtn);
    expect(host.textContent).toContain('across 1 selected domains.');
    const clearCustomDomainsBtn = host.querySelector('[data-test-prep-custom-clear-domains="true"]');
    expect(clearCustomDomainsBtn).toBeTruthy();
    await click(clearCustomDomainsBtn);
    expect(host.querySelector('[data-test-prep-custom-clear-domains="true"]')).toBeFalsy();
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-tab="progress"]')), 'Progress tab button');
    await click(host.querySelector('[data-test-prep-tab="progress"]'));

    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-progress-triage="true"]')), 'Progress triage card');
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-triage-open-playbook]')), 'Progress triage playbook button');
    expect(host.querySelector(`[data-test-prep-progress-practice-domain="${weakDomainId}"]`)).toBeTruthy();

    const drillAllBtn = host.querySelector('[data-test-prep-drill-missed="all"]');
    expect(drillAllBtn).toBeTruthy();
    expect(drillAllBtn.textContent).toContain('Drill missed items (2)');
    expect(host.querySelector('[data-test-prep-triage-export-missed="true"]')).toBeTruthy();
    expect(host.querySelector(`[data-test-prep-drill-domain-missed="${weakDomainId}"]`)).toBeTruthy();

    // 1. Open playbook jump
    await click(host.querySelector('[data-test-prep-triage-open-playbook]'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-playbook]')), 'Jumped to Misconception Playbooks');

    // 2. Return to Progress -> Spaced review jump
    await click(host.querySelector('[data-test-prep-tab="progress"]'));
    await waitUntil(() => Boolean(host.querySelector(`[data-test-prep-triage-spaced="${weakDomainId}"]`)), 'Spaced review shortcut');
    await click(host.querySelector(`[data-test-prep-triage-spaced="${weakDomainId}"]`));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-spaced-stage]')), 'Jumped to Spaced Review');

    // 3. Return to Progress -> Quick Reference jump
    await click(host.querySelector('[data-test-prep-tab="progress"]'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-triage-quickref]')), 'Quick Reference shortcut');
    await click(host.querySelector('[data-test-prep-triage-quickref]'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-quick-ref]')), 'Jumped to Quick Reference');

    // 4. Return to Progress -> Drill missed items launches practice on missed IDs
    await click(host.querySelector('[data-test-prep-tab="progress"]'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-drill-missed="all"]')), 'Drill missed items button');
    await click(host.querySelector('[data-test-prep-drill-missed="all"]'));
    await waitUntil(() => Boolean(host.querySelector('input[type="radio"]')), 'Launched missed-item practice drill');
    expect(host.textContent).toContain('Missed-item review drill');
    expect(host.textContent).toContain('Question 1 of 2');

    // 5. Practice keyboard shortcuts (?, S scratchpad, Q reference aid, scratchpad isolation, 1-4 selection, F flag, Enter check & advance)
    expect(host.querySelector('[data-test-prep-shortcut-bar="true"]')).toBeFalsy();
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: '?', bubbles: true, cancelable: true }));
    });
    const shortcutBar = host.querySelector('[data-test-prep-shortcut-bar="true"]');
    expect(shortcutBar).toBeTruthy();
    expect(shortcutBar.textContent).toContain('scratchpad');
    expect(host.querySelector('[data-test-prep-shortcut-scratchpad="true"]')).toBeTruthy();
    expect(shortcutBar.textContent).toContain('reference aid');
    expect(shortcutBar.textContent).toContain('R reference');
    expect(shortcutBar.textContent).toContain('B save');
    expect(host.querySelector('[data-test-prep-shortcut-bookmark="true"]')).toBeTruthy();
    expect(host.querySelector('[data-test-prep-shortcut-read-explanation="true"]')).toBeTruthy();
    expect(shortcutBar.textContent).toContain('clear strike-outs');
    expect(shortcutBar.textContent).toContain('hands-free');

    // Wave-30 Press 'r' -> toggles in-practice reference aid drawer open and closed
    expect(host.querySelector('#test-prep-practice-reference-drawer')).toBeFalsy();
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'r', bubbles: true, cancelable: true }));
    });
    expect(host.querySelector('#test-prep-practice-reference-drawer')).toBeTruthy();
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'r', bubbles: true, cancelable: true }));
    });
    expect(host.querySelector('#test-prep-practice-reference-drawer')).toBeFalsy();

    // Press 's' -> opens scratchpad; verify keydown inside <textarea> does NOT trigger choice selection; press 's' on document -> closes it
    expect(host.querySelector('#test-prep-practice-scratchpad')).toBeFalsy();
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 's', bubbles: true, cancelable: true }));
    });
    const pad = host.querySelector('#test-prep-scratchpad-input');
    expect(pad).toBeTruthy();
    await act(async () => {
      pad.dispatchEvent(new KeyboardEvent('keydown', { key: '2', bubbles: true, cancelable: true }));
    });
    const radiosBefore = Array.from(host.querySelectorAll('input[type="radio"]'));
    expect(radiosBefore.some((r) => r.checked)).toBe(false);
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 's', bubbles: true, cancelable: true }));
    });
    expect(host.querySelector('#test-prep-practice-scratchpad')).toBeFalsy();

    // Press 'q' -> opens in-practice reference aid drawer (with zero-AI Read reference button); press Escape -> closes reference drawer first, next Escape closes shortcuts bar, without closing Hub
    expect(host.querySelector('#test-prep-practice-reference-drawer')).toBeFalsy();
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'q', bubbles: true, cancelable: true }));
    });
    expect(host.querySelector('#test-prep-practice-reference-drawer')).toBeTruthy();
    expect(host.querySelector('[data-test-prep-practice-ref-read="true"]')).toBeTruthy();
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    expect(host.querySelector('#test-prep-practice-reference-drawer')).toBeFalsy();
    expect(host.querySelector('[data-test-prep-shortcut-bar="true"]')).toBeTruthy();
    expect(host.querySelector('[role="dialog"]')).toBeTruthy();
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    expect(host.querySelector('[data-test-prep-shortcut-bar="true"]')).toBeFalsy();
    expect(host.querySelector('[role="dialog"]')).toBeTruthy();

    // Press Shift+A -> strikes out option A; Clear strike-outs restores all struck-out options in one click; Wave-23 'x' clears strike-outs via keyboard
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'A', shiftKey: true, bubbles: true, cancelable: true }));
    });
    expect(host.querySelector('button[aria-label="Restore option A"]')).toBeTruthy();
    const clearStrikeoutsBtn = host.querySelector('[data-test-prep-clear-strikeouts="true"]');
    expect(clearStrikeoutsBtn).toBeTruthy();
    await click(clearStrikeoutsBtn);
    expect(host.querySelector('button[aria-label="Strike out option A"]')).toBeTruthy();
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'A', shiftKey: true, bubbles: true, cancelable: true }));
    });
    expect(host.querySelector('button[aria-label="Restore option A"]')).toBeTruthy();
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'x', bubbles: true, cancelable: true }));
    });
    expect(host.querySelector('button[aria-label="Strike out option A"]')).toBeTruthy();

    // Press ']' -> raises speech speed to 110%; '[' -> returns to 100%
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: ']', bubbles: true, cancelable: true }));
    });
    expect(host.querySelector('[data-test-prep-global-rate-reset="true"]').textContent).toBe('110%');
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: '[', bubbles: true, cancelable: true }));
    });
    expect(host.querySelector('[data-test-prep-global-rate-reset="true"]').textContent).toBe('100%');

    // Press '2' on document -> selects option B (index 1)
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: '2', bubbles: true, cancelable: true }));
    });
    expect(host.querySelectorAll('input[type="radio"]')[1].checked).toBe(true);

    // Press 'f' -> toggles Save for review + Wave-43 Practice saved/flagged count pill + Wave-44 progress bar
    const practiceProgressBar = host.querySelector('[data-test-prep-practice-progress-bar="true"]');
    expect(practiceProgressBar).toBeTruthy();
    expect(practiceProgressBar.getAttribute('role')).toBe('progressbar');
    expect(practiceProgressBar.getAttribute('aria-valuemin')).toBe('0');
    expect(practiceProgressBar.getAttribute('aria-valuemax')).toBe('2');
    expect(practiceProgressBar.getAttribute('aria-valuenow')).toBe('1');
    expect(host.querySelector('[data-test-prep-practice-flagged-count="true"]')).toBeFalsy();
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'f', bubbles: true, cancelable: true }));
    });
    expect(host.textContent).toContain('Remove from review');
    expect(host.querySelector('[data-test-prep-practice-flagged-count="true"]')?.textContent).toContain('1 saved');

    // Press Enter -> checks answer; press '2' -> marks Unsure confidence; press Enter again -> advances to Question 2 of 2
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    });
    await waitUntil(() => Boolean(findButton('Next question')), 'Enter checked answer');
    expect(host.querySelector('[data-test-prep-session-tally="true"]')).toBeTruthy();
    // Wave-32 Press 'b' after check -> toggles Save / Bookmark off and back on (and updates Wave-43 saved pill)
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'b', bubbles: true, cancelable: true }));
    });
    expect(host.textContent).toContain('Save for review');
    expect(host.querySelector('[data-test-prep-practice-flagged-count="true"]')).toBeFalsy();
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'b', bubbles: true, cancelable: true }));
    });
    expect(host.textContent).toContain('Remove from review');
    expect(host.querySelector('[data-test-prep-practice-flagged-count="true"]')?.textContent).toContain('1 saved');
    // Wave-34 Press 'e' after check -> reads explanation aloud via SpeechSynthesis
    {
      const spokenExp = [];
      const origSynth = Object.getOwnPropertyDescriptor(window, 'speechSynthesis');
      const origUtt = globalThis.SpeechSynthesisUtterance;
      Object.defineProperty(window, 'speechSynthesis', {
        configurable: true,
        value: { cancel: () => {}, speak: (u) => { spokenExp.push(String((u && u.text) || '')); if (u && u.onend) u.onend(); } },
      });
      globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; this.rate = 1; } };
      try {
        await act(async () => {
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'e', bubbles: true, cancelable: true }));
        });
        expect(spokenExp.length).toBeGreaterThanOrEqual(1);
      } finally {
        if (origSynth) Object.defineProperty(window, 'speechSynthesis', origSynth);
        else delete window.speechSynthesis;
        globalThis.SpeechSynthesisUtterance = origUtt;
      }
    }
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: '2', bubbles: true, cancelable: true }));
    });
    const unsureBtn = findButton('I was unsure');
    expect(unsureBtn && unsureBtn.getAttribute('aria-pressed')).toBe('true');
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    });
    expect(host.textContent).toContain('Question 2 of 2');
    expect(host.querySelector('[data-test-prep-practice-progress-bar="true"]')?.getAttribute('aria-valuenow')).toBe('2');
    const accuracyPillQ1 = host.querySelector('[data-test-prep-practice-accuracy-pill="true"]');
    expect(accuracyPillQ1).toBeTruthy();
    expect(accuracyPillQ1.textContent).toMatch(/^\d+\/1 correct \(\d+%\)$/);

    // Finish Question 2 -> Completion screen -> Missed-item review card + Retry missed button (when any missed)
    const q2Radios = Array.from(host.querySelectorAll('input[type="radio"]'));
    // Deliberately pick a wrong choice on Q2 so completion always has >= 1 miss
    const q2ChoiceTextWrong = missedItems[1].choices[(missedItems[1].answerIndex + 1) % 4];
    const q2WrongIdx = q2Radios.findIndex((r) => r.closest('label') && r.closest('label').textContent.includes(q2ChoiceTextWrong));
    await click(q2Radios[q2WrongIdx >= 0 ? q2WrongIdx : 0]);
    await click(findButton('Check answer'));
    expect(host.querySelector('[data-test-prep-practice-accuracy-pill="true"]')?.textContent).toMatch(/^\d+\/2 correct \(\d+%\)$/);
    await waitUntil(() => Boolean(findButton('Finish practice')), 'Finish practice button');
    await click(findButton('Finish practice'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-result-missed-review="true"]')), 'Completion missed-item review card');
    expect(host.querySelector('[data-test-prep-result-missed-review="true"]').textContent).toContain('Supported answer:');
    // Wave-35 Practice Results Incorrect only filter + Export missed (.md)
    const resultsIncorrectOnlyCb = host.querySelector('[data-test-prep-results-incorrect-only="true"]');
    expect(resultsIncorrectOnlyCb).toBeTruthy();
    expect(resultsIncorrectOnlyCb.checked).toBe(false);
    expect(host.querySelectorAll('[data-test-prep-result-item]').length).toBe(2);
    expect(host.querySelector('[data-test-prep-results-filter-status="true"]').textContent).toContain('Showing all 2 questions');
    await click(resultsIncorrectOnlyCb);
    expect(host.querySelector('[data-test-prep-results-incorrect-only="true"]').checked).toBe(true);
    const filteredResultItems = Array.from(host.querySelectorAll('[data-test-prep-result-item]'));
    expect(filteredResultItems.length).toBeGreaterThanOrEqual(1);
    expect(filteredResultItems.every((li) => li.getAttribute('data-test-prep-result-correct') === 'false')).toBe(true);
    expect(host.querySelector('[data-test-prep-results-filter-status="true"]').textContent).toMatch(/Showing \d+ missed of 2 questions/);
    // Wave-7 zero-AI Completion Read summary & Save missed for review buttons
    const resultReadBtn = host.querySelector('[data-test-prep-result-read="true"]');
    expect(resultReadBtn).toBeTruthy();
    const resultsCopySummaryBtn = host.querySelector('[data-test-prep-results-copy-summary="true"]');
    expect(resultsCopySummaryBtn).toBeTruthy();
    expect(host.querySelector('[data-test-prep-result-copy="true"]')).toBe(resultsCopySummaryBtn);
    {
      const copiedSummaries = [];
      const origResClip = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: async (txt) => { copiedSummaries.push(txt); } },
      });
      try {
        await click(resultsCopySummaryBtn);
        await waitUntil(() => copiedSummaries.length === 1, 'Wave-39 Practice Results Copy summary');
        expect(copiedSummaries[0]).toContain('# ');
        expect(copiedSummaries[0]).toContain('**Score:**');
        expect(copiedSummaries[0]).toContain('**Missed:**');
        expect(copiedSummaries[0]).toContain('## Domain Breakdown');
        await waitUntil(() => practiceToasts.includes('Session summary copied.'), 'Wave-39 Session summary copied toast');
      } finally {
        if (origResClip) Object.defineProperty(navigator, 'clipboard', origResClip);
        else delete navigator.clipboard;
      }
    }
    const saveMissedBtn = host.querySelector('[data-test-prep-results-save-missed="true"]');
    expect(saveMissedBtn).toBeTruthy();
    expect(saveMissedBtn.getAttribute('data-test-prep-save-session-missed')).toBe('true');
    if (!saveMissedBtn.disabled) {
      await click(saveMissedBtn);
      expect(host.querySelector('[data-test-prep-save-session-missed="true"]').textContent).toContain('Missed saved for review');
      expect(practiceToasts.some((m) => /Saved \d+ missed questions? for review\./.test(m))).toBe(true);
    }
    const copyMissedResultsBtn = host.querySelector('[data-test-prep-results-copy-missed="true"]');
    expect(copyMissedResultsBtn).toBeTruthy();
    {
      const copiedMissed = [];
      const origMissedClip = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: async (txt) => { copiedMissed.push(txt); } },
      });
      try {
        await click(copyMissedResultsBtn);
        await waitUntil(() => copiedMissed.length === 1, 'Wave-44 Practice Results Copy missed');
        expect(copiedMissed[0]).toContain('Missed Questions Study Sheet');
        await waitUntil(() => practiceToasts.includes('Missed questions copied.'), 'Wave-44 Missed questions copied toast');
      } finally {
        if (origMissedClip) Object.defineProperty(navigator, 'clipboard', origMissedClip);
        else delete navigator.clipboard;
      }
    }
    const exportMissedResultsBtn = host.querySelector('[data-test-prep-results-export-missed-md="true"]');
    expect(exportMissedResultsBtn).toBeTruthy();
    expect(exportMissedResultsBtn.getAttribute('data-test-prep-export-session-missed')).toBe('true');
    {
      const capturedMissedMd = [];
      const origCreate = URL.createObjectURL;
      const origRevoke = URL.revokeObjectURL;
      URL.createObjectURL = (blob) => { capturedMissedMd.push(blob); return 'blob:wave35-missed'; };
      URL.revokeObjectURL = () => {};
      try {
        await click(exportMissedResultsBtn);
        expect(capturedMissedMd.length).toBe(1);
        expect(practiceToasts).toContain('Missed questions exported.');
      } finally {
        URL.createObjectURL = origCreate;
        URL.revokeObjectURL = origRevoke;
      }
    }
    const retryMissedBtn = host.querySelector('[data-test-prep-results-retry-missed="true"]');
    expect(retryMissedBtn).toBeTruthy();
    expect(retryMissedBtn.getAttribute('data-test-prep-retry-session-missed')).toBe('true');
    await click(retryMissedBtn);
    await waitUntil(() => host.textContent.includes('Missed-item retry'), 'Launched missed-item retry from completion screen');
    expect(practiceToasts.some((m) => /Starting retry session with \d+ missed questions?\./.test(m))).toBe(true);
    expect(host.textContent).toContain('Question 1 of');
    // Wave-39 Practice Session UDL Text Size Toggle (shared testPrepReadingScale)
    const practiceTextSizeBtn = host.querySelector('[data-test-prep-practice-text-size="true"]');
    expect(practiceTextSizeBtn).toBeTruthy();
    expect(practiceTextSizeBtn.textContent).toContain('Text: Normal');
    await click(practiceTextSizeBtn);
    expect(host.querySelector('[data-test-prep-practice-text-size="true"]').textContent).toContain('Text: Large');
    expect(host.querySelector('section[data-test-prep-reading-scale="large"]')).toBeTruthy();
    expect(practiceToasts).toContain('Reading text size set to Large.');
    await click(host.querySelector('[data-test-prep-practice-text-size="true"]'));
    expect(host.querySelector('[data-test-prep-practice-text-size="true"]').textContent).toContain('Text: Extra Large');
    expect(host.querySelector('section[data-test-prep-reading-scale="xlarge"]')).toBeTruthy();
    expect(practiceToasts).toContain('Reading text size set to Extra Large.');
    await click(host.querySelector('[data-test-prep-practice-text-size="true"]'));
    expect(host.querySelector('[data-test-prep-practice-text-size="true"]').textContent).toContain('Text: Normal');
    expect(practiceToasts).toContain('Reading text size set to Normal.');
    // Wave-40 Practice Shortcut T -> Cycle UDL Text Size + Shortcuts (?) legend entry
    await click(host.querySelector('[data-test-prep-shortcuts-toggle="true"]'));
    expect(host.querySelector('[data-test-prep-shortcut-text-size="true"]')).toBeTruthy();
    expect(host.querySelector('[data-test-prep-shortcut-focus-mode="true"]')).toBeTruthy();
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 't', bubbles: true, cancelable: true }));
    });
    expect(host.querySelector('[data-test-prep-practice-text-size="true"]').textContent).toContain('Text: Large');
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 't', bubbles: true, cancelable: true }));
    });
    expect(host.querySelector('[data-test-prep-practice-text-size="true"]').textContent).toContain('Text: Extra Large');
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 't', bubbles: true, cancelable: true }));
    });
    expect(host.querySelector('[data-test-prep-practice-text-size="true"]').textContent).toContain('Text: Normal');
    // Wave-41 Practice UDL Focus mode toggle
    const focusModeBtn = host.querySelector('[data-test-prep-practice-focus-mode="true"]');
    expect(focusModeBtn).toBeTruthy();
    expect(focusModeBtn.getAttribute('aria-pressed')).toBe('false');
    await click(focusModeBtn);
    expect(host.querySelector('[data-test-prep-practice-focus-mode="true"]').getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('section[data-test-prep-focus-active="true"]')).toBeTruthy();
    expect(host.querySelector('[data-test-prep-shortcut-bar="true"]')).toBeFalsy();
    expect(practiceToasts).toContain('Focus mode enabled.');
    await click(host.querySelector('[data-test-prep-practice-focus-mode="true"]'));
    expect(host.querySelector('[data-test-prep-practice-focus-mode="true"]').getAttribute('aria-pressed')).toBe('false');
    expect(host.querySelector('section[data-test-prep-focus-active="true"]')).toBeFalsy();
    expect(practiceToasts).toContain('Focus mode disabled.');
    // Wave-42 Practice Keyboard Shortcut Z -> Toggle UDL Focus mode (preserving F for Save for review)
    const toastLenBeforeZ = practiceToasts.length;
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', bubbles: true, cancelable: true }));
    });
    expect(host.querySelector('[data-test-prep-practice-focus-mode="true"]').getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('section[data-test-prep-focus-active="true"]')).toBeTruthy();
    expect(practiceToasts.slice(toastLenBeforeZ)).toContain('Focus mode enabled.');
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', bubbles: true, cancelable: true }));
    });
    expect(host.querySelector('[data-test-prep-practice-focus-mode="true"]').getAttribute('aria-pressed')).toBe('false');
    expect(host.querySelector('section[data-test-prep-focus-active="true"]')).toBeFalsy();
    expect(practiceToasts.slice(toastLenBeforeZ)).toContain('Focus mode disabled.');

    // Return to Practice Setup to verify Wave-11 Saved-question queue drawer & Custom Quiz presets + Wave-14 Quick 10-Q warm-up + Wave-22 Practice Setup bank filter
    await click(findButton('Practice options'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-custom-quiz-preset="10"]')), 'Custom quiz 10 Qs preset');
    const bankFilterInput = host.querySelector('[data-test-prep-bank-filter="true"]');
    expect(bankFilterInput).toBeTruthy();
    const totalBanksCount = host.querySelectorAll('[data-test-prep-practice-bank]').length;
    // Wave-40 Practice Setup UDL Estimated Time Badges
    const estTimeBadges = Array.from(host.querySelectorAll('[data-test-prep-practice-est-time="true"]'));
    expect(estTimeBadges.length).toBeGreaterThanOrEqual(totalBanksCount + 2);
    expect(estTimeBadges.every((el) => /^~\d+ min$/.test(el.textContent.trim()))).toBe(true);
    expect(totalBanksCount).toBeGreaterThan(6);
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(bankFilterInput, 'Bank 2');
      bankFilterInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const filteredBanksCount = host.querySelectorAll('[data-test-prep-practice-bank]').length;
    expect(filteredBanksCount).toBeGreaterThanOrEqual(1);
    expect(filteredBanksCount).toBeLessThan(totalBanksCount);
    const clearBankFilterBtn = host.querySelector('[data-test-prep-bank-search-clear="true"]');
    expect(clearBankFilterBtn).toBeTruthy();
    expect(clearBankFilterBtn.getAttribute('data-test-prep-bank-filter-clear')).toBe('true');
    await click(clearBankFilterBtn);
    expect(host.querySelector('[data-test-prep-bank-search-clear="true"]')).toBeFalsy();
    expect(host.querySelectorAll('[data-test-prep-practice-bank]').length).toBe(totalBanksCount);
    // Wave-34 Practice Setup Unseen only bank filter checkbox
    const unseenBankCb = host.querySelector('[data-test-prep-bank-unseen-only="true"]');
    expect(unseenBankCb).toBeTruthy();
    expect(unseenBankCb.checked).toBe(false);
    await click(unseenBankCb);
    expect(host.querySelector('[data-test-prep-bank-unseen-only="true"]').checked).toBe(true);
    expect(host.querySelectorAll('[data-test-prep-practice-bank]').length).toBeLessThanOrEqual(totalBanksCount);
    const clearUnseenBtn = host.querySelector('[data-test-prep-bank-search-clear="true"]');
    expect(clearUnseenBtn).toBeTruthy();
    await click(clearUnseenBtn);
    expect(host.querySelector('[data-test-prep-bank-unseen-only="true"]').checked).toBe(false);
    expect(host.querySelectorAll('[data-test-prep-practice-bank]').length).toBe(totalBanksCount);
    expect(host.querySelector('[data-test-prep-quick-warmup="true"]')).toBeTruthy();
    await click(host.querySelector('[data-test-prep-custom-quiz-preset="10"]'));
    expect(host.querySelector('input[aria-label="Custom quiz question count"]').value).toBe('10');
    expect(host.querySelector('[data-test-prep-saved-queue-drawer="true"]')).toBeTruthy();
    expect(host.querySelector('[data-test-prep-export-saved-queue="true"]')).toBeTruthy();
    // Wave-31 Saved Questions two-step Clear saved (Cancel preserves; Confirm clears active pack only)
    const clearSavedAllBtn = host.querySelector('[data-test-prep-saved-clear-all="true"]');
    expect(clearSavedAllBtn).toBeTruthy();
    await click(clearSavedAllBtn);
    expect(host.querySelector('[data-test-prep-saved-confirm-clear="true"]')).toBeTruthy();
    await click(host.querySelector('[data-test-prep-saved-cancel-clear="true"]'));
    expect(host.querySelector('[data-test-prep-saved-queue-drawer="true"]')).toBeTruthy();
    await click(host.querySelector('[data-test-prep-saved-clear-all="true"]'));
    await click(host.querySelector('[data-test-prep-saved-confirm-clear="true"]'));
    expect(host.querySelector('[data-test-prep-saved-queue-drawer="true"]')).toBeFalsy();
    expect(host.querySelector('[data-test-prep-export-saved-queue="true"]')).toBeFalsy();
    // Wave-35 Practice Setup one-click Start next unseen bank
    const startNextUnseenBtn = host.querySelector('[data-test-prep-start-next-unseen-bank="true"]');
    expect(startNextUnseenBtn).toBeTruthy();
    await click(startNextUnseenBtn);
    await waitUntil(() => host.textContent.includes('Question 1 of'), 'Launched first unseen practice bank via one-click button');
    // Wave-42 Active Practice Question Jumper Strip (jump cleanly between questions + status indicator)
    const jumperNav = host.querySelector('[data-test-prep-practice-question-jump="true"]');
    expect(jumperNav).toBeTruthy();
    const jumpBtn2 = jumperNav.querySelector('[data-test-prep-question-jump-index="1"]');
    if (jumpBtn2) {
      await click(jumpBtn2);
      expect(host.textContent).toContain('Question 2 of');
      await click(host.querySelector('[data-test-prep-question-jump-index="0"]'));
      expect(host.textContent).toContain('Question 1 of');
    } else {
      const jumpSel = jumperNav.querySelector('[data-test-prep-question-jump-select="true"]');
      expect(jumpSel).toBeTruthy();
      await act(async () => {
        jumpSel.value = '1';
        jumpSel.dispatchEvent(new Event('change', { bubbles: true }));
      });
      expect(host.textContent).toContain('Question 2 of');
    }

    // Return to Progress -> Accuracy by domain -> one-click Practice launches Domain focus set
    await click(host.querySelector('[data-test-prep-tab="progress"]'));
    await waitUntil(() => Boolean(host.querySelector(`[data-test-prep-progress-practice-domain="${weakDomainId}"]`)), 'Accuracy by domain Practice button');
    // Wave-12 Recent practice Retry missed button appears for past attempt with misses
    expect(host.querySelector('[data-test-prep-recent-retry-missed]')).toBeTruthy();
    const skillPracticeBtn = host.querySelector('[data-test-prep-progress-practice-skill]');
    if (skillPracticeBtn) {
      await click(skillPracticeBtn);
      await waitUntil(() => host.textContent.includes('Targeted practice:'), 'Launched Targeted practice from Accuracy by skill table');
      await click(host.querySelector('[data-test-prep-tab="progress"]'));
      await waitUntil(() => Boolean(host.querySelector(`[data-test-prep-progress-practice-domain="${weakDomainId}"]`)), 'Returned to Progress after skill launch');
    }
    await click(host.querySelector(`[data-test-prep-progress-practice-domain="${weakDomainId}"]`));
    await waitUntil(() => host.textContent.includes('Domain focus:'), 'Launched Domain focus from Accuracy by domain table');
    // Wave-42 Practice Setup Safe Two-Step Reset pack stats (Cancel preserves; Confirm clears ONLY active pack history)
    await click(findButton('Practice options'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-pack-stats-reset="true"]')), 'Wave-42 Reset pack stats button');
    await click(host.querySelector('[data-test-prep-pack-stats-reset="true"]'));
    expect(host.querySelector('[data-test-prep-pack-stats-confirm-reset="true"]')).toBeTruthy();
    await click(host.querySelector('[data-test-prep-pack-stats-cancel-reset="true"]'));
    expect(host.querySelector('[data-test-prep-pack-stats-reset="true"]')).toBeTruthy();
    await click(host.querySelector('[data-test-prep-pack-stats-reset="true"]'));
    await click(host.querySelector('[data-test-prep-pack-stats-confirm-reset="true"]'));
    expect(host.querySelector('[data-test-prep-pack-stats-reset="true"]')).toBeFalsy();
    expect(practiceToasts).toContain('Practice history reset for this pack.');
  }, 60_000);

  it('toggles Hide timer / Show timer without pausing during timed simulation (Wave 37)', async () => {
    const spec = REPRESENTATIVE_PACKS[2];
    mountRealPack(spec);
    const simToasts = [];
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    await act(async () => {
      root.render(React.createElement(Component, {
        isOpen: true,
        onClose: () => {},
        addToast: (message) => { simToasts.push(String(message || '')); },
        internalQaMode: true,
        internalQaPackIds: [spec.packId],
      }));
    });
    await waitUntil(() => Boolean(host.querySelector(`[data-test-prep-pack-id="${spec.packId}"]`)), 'Audiology pack card');
    await click(host.querySelector(`[data-test-prep-pack-id="${spec.packId}"] button`));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-tab="practice"]')), 'Practice tab');
    await click(host.querySelector('[data-test-prep-tab="practice"]'));
    await waitUntil(() => Boolean(findButton('Start timed simulation')), 'Practice Setup timed simulation button');
    await click(findButton('Start timed simulation'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-practice-toggle-timer="true"]')), 'Timed simulation hide/show timer toggle');
    expect(host.querySelector('[role="timer"]')).toBeTruthy();
    const timerToggleBtn = host.querySelector('[data-test-prep-practice-toggle-timer="true"]');
    expect(timerToggleBtn.getAttribute('aria-pressed')).toBe('false');
    await click(timerToggleBtn);
    expect(host.querySelector('[role="timer"]')).toBeFalsy();
    expect(host.querySelector('[data-test-prep-practice-timer-hidden="true"]')).toBeTruthy();
    expect(host.querySelector('[data-test-prep-practice-toggle-timer="true"]').getAttribute('aria-pressed')).toBe('true');
    expect(simToasts).toContain('Timer hidden.');
    await click(host.querySelector('[data-test-prep-practice-toggle-timer="true"]'));
    expect(host.querySelector('[role="timer"]')).toBeTruthy();
    expect(host.querySelector('[data-test-prep-practice-timer-hidden="true"]')).toBeFalsy();
    expect(simToasts).toContain('Timer visible.');
  }, 60_000);

  it('reads flashcards aloud via Read card button and R keyboard shortcut before and after reveal', async () => {
    const spec = REPRESENTATIVE_PACKS[0];
    const { libData } = mountRealPack(spec);
    const spoken = [];
    const spokenRates = [];
    const toasts = [];
    const callTTS = async (text, _voice, rate) => {
      spoken.push(text);
      spokenRates.push(rate);
      return '';
    };
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    await act(async () => {
      root.render(React.createElement(Component, {
        isOpen: true,
        onClose: () => {},
        addToast: (message) => { toasts.push(String(message || '')); },
        callTTS,
        internalQaMode: true,
        internalQaPackIds: [spec.packId],
      }));
    });
    await waitUntil(() => Boolean(host.querySelector(`[data-test-prep-pack-id="${spec.packId}"]`)), 'EPPP pack card');
    await click(host.querySelector(`[data-test-prep-pack-id="${spec.packId}"] button`));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-tab="library"]')), 'Learning library tab');
    await click(host.querySelector('[data-test-prep-tab="library"]'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-diagrams-export-md="true"]')), 'Wave-35 Export diagrams (.md) button');
    {
      const capturedDiag = [];
      const origCreate = URL.createObjectURL;
      const origRevoke = URL.revokeObjectURL;
      URL.createObjectURL = (blob) => { capturedDiag.push(blob); return 'blob:wave35-diagrams'; };
      URL.revokeObjectURL = () => {};
      try {
        await click(host.querySelector('[data-test-prep-diagrams-export-md="true"]'));
        expect(capturedDiag.length).toBe(1);
        expect(toasts).toContain('Diagrams exported.');
      } finally {
        URL.createObjectURL = origCreate;
        URL.revokeObjectURL = origRevoke;
      }
    }
    // Wave-42 Learning Library Cross-Tab Progress Pill
    const libProgressPill = host.querySelector('[data-test-prep-library-progress-summary="true"]');
    expect(libProgressPill).toBeTruthy();
    expect(libProgressPill.textContent).toMatch(/^\d+\/\d+ chapters · \d+\/\d+ cards known · \d+\/\d+ spaced done$/);
    // Wave-38 Diagrams browse tab: Filter diagrams + Clear filter + live count
    const diagramsModeBtn = Array.from(host.querySelectorAll('button[aria-pressed]')).find((b) => b.textContent.trim() === 'Diagrams');
    expect(diagramsModeBtn).toBeTruthy();
    await click(diagramsModeBtn);
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-diagrams-search="true"]')), 'Wave-38 Filter diagrams input');
    const diagSearchInput = host.querySelector('[data-test-prep-diagrams-search="true"]');
    expect(host.querySelector('[data-test-prep-diagrams-clear-filter="true"]')).toBeFalsy();
    const totalDiagCards = host.querySelectorAll('[data-test-prep-diagram-card]').length;
    expect(totalDiagCards).toBeGreaterThan(1);
    expect(host.textContent).toContain(`Showing ${totalDiagCards} of ${totalDiagCards} diagrams`);
    const firstDiagTitle = (host.querySelector('[data-test-prep-diagram-card] h5')?.textContent || '').trim().split(/\s+/).slice(0, 2).join(' ');
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(diagSearchInput, firstDiagTitle || 'diagram');
      diagSearchInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const filteredDiagCards = host.querySelectorAll('[data-test-prep-diagram-card]').length;
    expect(filteredDiagCards).toBeGreaterThanOrEqual(1);
    expect(filteredDiagCards).toBeLessThanOrEqual(totalDiagCards);
    expect(host.textContent).toContain(`Showing ${filteredDiagCards} of ${totalDiagCards} diagrams`);
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(diagSearchInput, 'zzqx-no-diagram-matches');
      diagSearchInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(host.querySelectorAll('[data-test-prep-diagram-card]').length).toBe(0);
    expect(host.textContent).toContain(`Showing 0 of ${totalDiagCards} diagrams`);
    expect(host.querySelector('[data-test-prep-diagrams-show-all="true"]')).toBeTruthy();
    const diagClearBtn = host.querySelector('[data-test-prep-diagrams-clear-filter="true"]');
    expect(diagClearBtn).toBeTruthy();
    await click(diagClearBtn);
    expect(host.querySelector('[data-test-prep-diagrams-clear-filter="true"]')).toBeFalsy();
    expect(host.querySelectorAll('[data-test-prep-diagram-card]').length).toBe(totalDiagCards);
    expect(toasts).toContain('Diagrams filter cleared.');
    await waitUntil(() => Boolean(findButton('Flashcards')), 'Flashcards mode button');
    await click(findButton('Flashcards'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-flashcard-read="true"]')), 'Read card button');

    const readBtn = host.querySelector('[data-test-prep-flashcard-read="true"]');
    expect(readBtn.textContent).toContain('Read card');
    // Wave-8 zero-AI Flashcard shuffle toggle switches to shuffled order and back to default
    const shuffleBtn = host.querySelector('[data-test-prep-flashcard-shuffle="true"]');
    expect(shuffleBtn).toBeTruthy();
    expect(shuffleBtn.getAttribute('aria-pressed')).toBe('false');
    await click(shuffleBtn);
    expect(host.querySelector('[data-test-prep-flashcard-shuffle="true"]').getAttribute('aria-pressed')).toBe('true');
    expect(host.textContent).toContain('· shuffled');
    await click(host.querySelector('[data-test-prep-flashcard-shuffle="true"]'));
    expect(host.querySelector('[data-test-prep-flashcard-shuffle="true"]').getAttribute('aria-pressed')).toBe('false');
    // Wave-10/29 Flashcard keyboard shortcuts: 's' toggles shuffle (Shift+S ignored), ']'/'[' adjust speed
    expect(host.querySelector('[data-test-prep-flashcard-shortcuts-hint="true"]').textContent).toContain('shuffle');
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'S', shiftKey: true, bubbles: true, cancelable: true }));
    });
    expect(host.querySelector('[data-test-prep-flashcard-shuffle="true"]').getAttribute('aria-pressed')).toBe('false');
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 's', bubbles: true, cancelable: true }));
    });
    expect(host.querySelector('[data-test-prep-flashcard-shuffle="true"]').getAttribute('aria-pressed')).toBe('true');
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 's', bubbles: true, cancelable: true }));
    });
    expect(host.querySelector('[data-test-prep-flashcard-shuffle="true"]').getAttribute('aria-pressed')).toBe('false');
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: ']', bubbles: true, cancelable: true }));
    });
    expect(host.querySelector('[data-test-prep-global-rate-reset="true"]').textContent).toBe('110%');
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: '[', bubbles: true, cancelable: true }));
    });
    expect(host.querySelector('[data-test-prep-global-rate-reset="true"]').textContent).toBe('100%');
    await click(readBtn);
    await waitUntil(() => spoken.length >= 1, 'Read card TTS call');
    expect(spoken[0]).toMatch(/^Flashcard prompt\./);
    // Wave-16/19/25 Flashcard Add note, Copy card, Export deck (.md), & Clear filters controls
    expect(host.querySelector('[data-test-prep-flashcard-note="true"]')).toBeTruthy();
    expect(host.querySelector('[data-test-prep-flashcard-copy="true"]')).toBeTruthy();
    expect(host.querySelector('[data-test-prep-flashcards-export="true"]')).toBeTruthy();
    {
      const copiedFc = [];
      const origFcClip = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: async (txt) => { copiedFc.push(txt); } },
      });
      try {
        await click(host.querySelector('[data-test-prep-flashcard-copy="true"]'));
        await waitUntil(() => copiedFc.length === 1, 'Flashcard pre-reveal copy');
        expect(copiedFc[0].length).toBeGreaterThan(5);
        expect(copiedFc[0]).not.toContain('\nAnswer: ');
      } finally {
        if (origFcClip) Object.defineProperty(navigator, 'clipboard', origFcClip);
        else delete navigator.clipboard;
      }
    }
    expect(host.querySelector('[data-test-prep-flashcard-shortcuts-hint="true"]').textContent).toContain('N note');
    const needsRevCb = host.querySelector('[data-test-prep-flashcard-needs-review="true"]');
    expect(needsRevCb).toBeTruthy();
    await click(needsRevCb);
    expect(host.querySelector('[data-test-prep-clear-flashcards-filter="true"]')).toBeTruthy();
    await click(host.querySelector('[data-test-prep-clear-flashcards-filter="true"]'));
    expect(host.querySelector('[data-test-prep-flashcard-needs-review="true"]').checked).toBe(false);

    // Reveal via Space, then press R to read the answer aloud
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
    });
    await waitUntil(() => host.querySelector('[data-test-prep-flashcard-read="true"]').textContent.includes('Read answer'), 'Read answer label');
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'r', bubbles: true, cancelable: true }));
    });
    await waitUntil(() => spoken.length >= 2, 'Read answer TTS call');
    expect(spoken[1]).toMatch(/^Flashcard answer\./);
    {
      const copiedFcRev = [];
      const origFcRevClip = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: async (txt) => { copiedFcRev.push(txt); } },
      });
      try {
        await click(host.querySelector('[data-test-prep-flashcard-copy="true"]'));
        await waitUntil(() => copiedFcRev.length === 1, 'Flashcard post-reveal copy');
        expect(copiedFcRev[0]).toContain('\nAnswer: ');
      } finally {
        if (origFcRevClip) Object.defineProperty(navigator, 'clipboard', origFcRevClip);
        else delete navigator.clipboard;
      }
    }

    // Wave-28 Flashcards safe two-step Reset schedule after rating a card + Wave-33 mastery ratings in .md export
    expect(host.querySelector('[data-test-prep-flashcards-reset-schedule="true"]')).toBeFalsy();
    await click(findButton('Know it'));
    expect(host.textContent).toContain('1 marked Know');
    {
      const capturedBlobs = [];
      const origCreate = URL.createObjectURL;
      const origRevoke = URL.revokeObjectURL;
      URL.createObjectURL = (blob) => { capturedBlobs.push(blob); return 'blob:wave33-fc'; };
      URL.revokeObjectURL = () => {};
      try {
        await click(host.querySelector('[data-test-prep-flashcards-export="true"]'));
        expect(capturedBlobs.length).toBe(1);
        const fcMd = await capturedBlobs[0].text();
        expect(fcMd).toContain('_Mastery: Know it_');
      } finally {
        URL.createObjectURL = origCreate;
        URL.revokeObjectURL = origRevoke;
      }
    }
    // Wave-37 Flashcards Filter by mastery + Show all cards empty-state recovery
    const masteryFilterSelect = host.querySelector('[data-test-prep-flashcards-mastery-filter="true"]');
    expect(masteryFilterSelect).toBeTruthy();
    expect(masteryFilterSelect.value).toBe('all');
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
      setter.call(masteryFilterSelect, 'know');
      masteryFilterSelect.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(host.textContent).toContain('1 of 1 matching cards');
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
      setter.call(masteryFilterSelect, 'again');
      masteryFilterSelect.dispatchEvent(new Event('change', { bubbles: true }));
    });
    const showAllCardsBtn = host.querySelector('[data-test-prep-flashcards-show-all="true"]');
    expect(showAllCardsBtn).toBeTruthy();
    await click(showAllCardsBtn);
    expect(host.querySelector('[data-test-prep-flashcards-mastery-filter="true"]').value).toBe('all');
    expect(host.querySelector('[data-test-prep-flashcards-show-all="true"]')).toBeFalsy();

    const resetFcScheduleBtn = host.querySelector('[data-test-prep-flashcards-reset-schedule="true"]');
    expect(resetFcScheduleBtn).toBeTruthy();
    await click(resetFcScheduleBtn);
    const confirmResetFcBtn = host.querySelector('[data-test-prep-flashcards-confirm-reset="true"]');
    expect(confirmResetFcBtn).toBeTruthy();
    await click(confirmResetFcBtn);
    expect(host.textContent).toContain('0 marked Know');
    expect(host.querySelector('[data-test-prep-flashcards-reset-schedule="true"]')).toBeFalsy();

    // Wave-41 Flashcards keyboard rating shortcuts 1/2/3 when flipped (with unflipped guard)
    expect(host.querySelector('[data-test-prep-flashcard-shortcuts-hint="true"]').textContent).toContain('1/2/3 rate');
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: '3', bubbles: true, cancelable: true }));
    });
    expect(host.textContent).toContain('0 marked Know');
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
    });
    await waitUntil(() => host.querySelector('[data-test-prep-flashcard-read="true"]').textContent.includes('Read answer'), 'Card revealed for key 3');
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: '3', bubbles: true, cancelable: true }));
    });
    await waitUntil(() => host.textContent.includes('1 marked Know'), 'Flashcard key 3 rates Know it');
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
    });
    await waitUntil(() => host.querySelector('[data-test-prep-flashcard-read="true"]').textContent.includes('Read answer'), 'Card revealed for key 2');
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: '2', bubbles: true, cancelable: true }));
    });
    await waitUntil(() => host.querySelector('[data-test-prep-flashcard-read="true"]').textContent.includes('Read card'), 'Flashcard key 2 rates Still learning');
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
    });
    await waitUntil(() => host.querySelector('[data-test-prep-flashcard-read="true"]').textContent.includes('Read answer'), 'Card revealed for key 1');
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true, cancelable: true }));
    });
    await waitUntil(() => host.querySelector('[data-test-prep-flashcard-read="true"]').textContent.includes('Read card'), 'Flashcard key 1 rates Study again');

    // Memory aids Read aid, Add note, Wave-20 Export memory aids (.md), & Wave-24 Copy aid buttons
    await click(findButton('Memory aids'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-memory-aid-read]')), 'Memory aid read button');
    expect(host.querySelector('[data-test-prep-memory-aid-note]')).toBeTruthy();
    expect(host.querySelector('[data-test-prep-memory-aid-copy]')).toBeTruthy();
    expect(host.querySelector('[data-test-prep-memory-aids-export="true"]')).toBeTruthy();
    expect(host.querySelector('[data-test-prep-memory-aids-export-md="true"]')).toBeTruthy();
    // Wave-37 Memory aids Filter search + Clear filter
    const maSearchInput = host.querySelector('[data-test-prep-memory-aids-search="true"]');
    expect(maSearchInput).toBeTruthy();
    expect(host.querySelector('[data-test-prep-memory-aids-clear-filter="true"]')).toBeFalsy();
    const totalMaCards = host.querySelectorAll('[data-test-prep-memory-aid-read]').length;
    expect(totalMaCards).toBeGreaterThan(1);
    const firstMaTitle = (host.querySelector('[data-test-prep-memory-aid-read]')?.closest('article')?.querySelector('h5')?.textContent || '').trim().split(/\s+/).slice(0, 2).join(' ');
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(maSearchInput, firstMaTitle || 'memory');
      maSearchInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const filteredMaCards = host.querySelectorAll('[data-test-prep-memory-aid-read]').length;
    expect(filteredMaCards).toBeGreaterThanOrEqual(1);
    expect(filteredMaCards).toBeLessThanOrEqual(totalMaCards);
    expect(host.textContent).toContain(`Showing ${filteredMaCards} of ${totalMaCards} source-reviewed memory aids`);
    const maClearBtn = host.querySelector('[data-test-prep-memory-aids-clear-filter="true"]');
    expect(maClearBtn).toBeTruthy();
    await click(maClearBtn);
    expect(host.querySelector('[data-test-prep-memory-aids-clear-filter="true"]')).toBeFalsy();
    expect(host.querySelectorAll('[data-test-prep-memory-aid-read]').length).toBe(totalMaCards);
    expect(toasts).toContain('Memory aids filter cleared.');
    await click(host.querySelector('[data-test-prep-memory-aid-read]'));
    await waitUntil(() => spoken.length >= 3, 'Memory aid TTS call');
    expect(spoken[2]).toMatch(/^Memory aid\./);

    // Quick reference Read reference aloud, Wave-17 Export sheet (.md), Wave-23 Add note, Wave-24 Copy card, & Wave-36 Filter quick ref
    await click(findButton('Quick reference'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-quickref-read]')), 'Quick reference read button');
    const qrSearchInput = host.querySelector('[data-test-prep-quickref-search="true"]');
    expect(qrSearchInput).toBeTruthy();
    expect(host.querySelector('[data-test-prep-quickref-clear-filter="true"]')).toBeFalsy();
    const totalQrCards = host.querySelectorAll('[data-test-prep-quick-ref]').length;
    expect(totalQrCards).toBeGreaterThan(3);
    const firstQrTitle = (host.querySelector('[data-test-prep-quick-ref] h5')?.textContent || '').trim().split(/\s+/).slice(0, 2).join(' ');
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(qrSearchInput, firstQrTitle || 'ethics');
      qrSearchInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const filteredQrCards = host.querySelectorAll('[data-test-prep-quick-ref]').length;
    expect(filteredQrCards).toBeGreaterThanOrEqual(1);
    expect(filteredQrCards).toBeLessThanOrEqual(totalQrCards);
    expect(host.textContent).toContain(`Showing ${filteredQrCards} of ${totalQrCards} quick reference cards`);
    const qrClearBtn = host.querySelector('[data-test-prep-quickref-clear-filter="true"]');
    expect(qrClearBtn).toBeTruthy();
    await click(qrClearBtn);
    expect(host.querySelector('[data-test-prep-quickref-clear-filter="true"]')).toBeFalsy();
    expect(host.querySelectorAll('[data-test-prep-quick-ref]').length).toBe(totalQrCards);
    expect(toasts).toContain('Quick reference filter cleared.');
    expect(host.querySelector('[data-test-prep-quickref-export="true"]')).toBeTruthy();
    expect(host.querySelector('[data-test-prep-quickref-copy]')).toBeTruthy();
    expect(host.querySelector('[data-test-prep-quickref-note]')).toBeTruthy();
    await click(host.querySelector('[data-test-prep-quickref-read]'));
    await waitUntil(() => spoken.length >= 4, 'Quick reference TTS call');
    expect(spoken[3].length).toBeGreaterThan(20);

    // Misconception playbooks Read playbook, Wave-25 Copy playbook, Export playbooks (.md), & Add note buttons
    await click(findButton('Misconception playbooks'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-playbook-read]')), 'Playbook read button');
    // Wave-37 Playbooks Filter search + Clear filter
    const pbSearchInput = host.querySelector('[data-test-prep-playbooks-search="true"]');
    expect(pbSearchInput).toBeTruthy();
    expect(host.querySelector('[data-test-prep-playbooks-clear-filter="true"]')).toBeFalsy();
    const totalPbCards = host.querySelectorAll('[data-test-prep-playbook]').length;
    expect(totalPbCards).toBeGreaterThan(1);
    const firstPbTitle = (host.querySelector('[data-test-prep-playbook] h5')?.textContent || '').trim().split(/\s+/).slice(0, 2).join(' ');
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(pbSearchInput, firstPbTitle || 'error');
      pbSearchInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const filteredPbCards = host.querySelectorAll('[data-test-prep-playbook]').length;
    expect(filteredPbCards).toBeGreaterThanOrEqual(1);
    expect(filteredPbCards).toBeLessThanOrEqual(totalPbCards);
    expect(host.textContent).toContain(`Showing ${filteredPbCards} of ${totalPbCards} playbooks`);
    const pbClearBtn = host.querySelector('[data-test-prep-playbooks-clear-filter="true"]');
    expect(pbClearBtn).toBeTruthy();
    await click(pbClearBtn);
    expect(host.querySelector('[data-test-prep-playbooks-clear-filter="true"]')).toBeFalsy();
    expect(host.querySelectorAll('[data-test-prep-playbook]').length).toBe(totalPbCards);
    expect(toasts).toContain('Playbooks filter cleared.');
    expect(host.querySelector('[data-test-prep-playbooks-export="true"]')).toBeTruthy();
    // Wave-34 Playbooks Export playbooks (.md)
    const pbExportBtn = host.querySelector('[data-test-prep-playbooks-export-md="true"]');
    expect(pbExportBtn).toBeTruthy();
    {
      const capturedPb = [];
      const origCreate = URL.createObjectURL;
      const origRevoke = URL.revokeObjectURL;
      URL.createObjectURL = (blob) => { capturedPb.push(blob); return 'blob:wave34-pb'; };
      URL.revokeObjectURL = () => {};
      try {
        await click(pbExportBtn);
        expect(capturedPb.length).toBe(1);
        expect(toasts).toContain('Playbooks exported.');
      } finally {
        URL.createObjectURL = origCreate;
        URL.revokeObjectURL = origRevoke;
      }
    }
    expect(host.querySelector('[data-test-prep-playbook-copy]')).toBeTruthy();
    expect(host.querySelector('[data-test-prep-playbook-note]')).toBeTruthy();
    {
      const copiedPb = [];
      const origPbClip = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: async (txt) => { copiedPb.push(txt); } },
      });
      try {
        await click(host.querySelector('[data-test-prep-playbook-copy]'));
        await waitUntil(() => copiedPb.length === 1, 'Playbook Copy playbook');
        expect(copiedPb[0]).toContain('# ');
      } finally {
        if (origPbClip) Object.defineProperty(navigator, 'clipboard', origPbClip);
        else delete navigator.clipboard;
      }
    }
    await click(host.querySelector('[data-test-prep-playbook-read]'));
    await waitUntil(() => spoken.length >= 5, 'Playbook TTS call');
    expect(spoken[4]).toMatch(/^Misconception playbook\./);

    // Written-response workshops Read prompt button + Wave-13 auto-persisted draft & export/clear controls
    await click(findButton(libData.workshopLabel || 'Written-response workshops'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-workshop-read]')), 'Workshop read button');
    // Wave-38 Workshops Filter workshops + Clear filter + live count
    const wsSearchInput = host.querySelector('[data-test-prep-workshops-search="true"]');
    expect(wsSearchInput).toBeTruthy();
    expect(host.querySelector('[data-test-prep-workshops-clear-filter="true"]')).toBeFalsy();
    const totalWsCards = host.querySelectorAll('[data-test-prep-workshop-read]').length;
    expect(totalWsCards).toBeGreaterThan(1);
    const firstWsTitle = (host.querySelector('[data-test-prep-workshop-read]')?.closest('article')?.querySelector('h5')?.textContent || '').trim().split(/\s+/).slice(0, 2).join(' ');
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(wsSearchInput, firstWsTitle || 'response');
      wsSearchInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const filteredWsCards = host.querySelectorAll('[data-test-prep-workshop-read]').length;
    expect(filteredWsCards).toBeGreaterThanOrEqual(1);
    expect(filteredWsCards).toBeLessThanOrEqual(totalWsCards);
    expect(host.querySelector('[data-test-prep-workshops-filter-status="true"]').textContent).toContain(`Showing ${filteredWsCards} of ${totalWsCards}`);
    const wsClearBtn = host.querySelector('[data-test-prep-workshops-clear-filter="true"]');
    expect(wsClearBtn).toBeTruthy();
    await click(wsClearBtn);
    expect(host.querySelector('[data-test-prep-workshops-clear-filter="true"]')).toBeFalsy();
    expect(host.querySelectorAll('[data-test-prep-workshop-read]').length).toBe(totalWsCards);
    expect(toasts).toContain('Workshops filter cleared.');
    await click(host.querySelector('[data-test-prep-workshop-read]'));
    await waitUntil(() => spoken.length >= 6, 'Workshop TTS call');
    expect(spoken[5]).toMatch(/^Written-response workshop\./);
    const wsTextarea = host.querySelector('textarea[id^="workshop-draft-"]');
    expect(wsTextarea).toBeTruthy();
    expect(host.querySelector('[data-test-prep-workshop-word-count="true"]')?.textContent).toContain('0 words');
    expect(host.querySelector('[data-test-prep-workshop-copy-draft]').disabled).toBe(true);
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(wsTextarea, 'Persisted draft outline for clinical review.');
      wsTextarea.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(host.querySelector('[data-test-prep-workshop-word-count="true"]')?.textContent).toContain('6 words');
    expect(localStorage.getItem('alloflow_test_prep_workshop_drafts_v1')).toContain('Persisted draft outline');
    expect(host.querySelector('[data-test-prep-workshop-copy-draft]').disabled).toBe(false);
    expect(host.querySelector('[data-test-prep-workshop-export-draft]').disabled).toBe(false);
    // Wave-46 Interactive Zero-AI Workshop Rubric Self-Check pill & checkboxes
    const rubricChecks = Array.from(host.querySelectorAll('[data-test-prep-workshop-rubric-check="true"]'));
    if (rubricChecks.length > 0) {
      const rubricScoreEl = host.querySelector('[data-test-prep-workshop-rubric-score="true"]');
      expect(rubricScoreEl).toBeTruthy();
      expect(rubricScoreEl.textContent).toMatch(/^Self-check: 0 \/ \d+ criteria met$/);
      await click(rubricChecks[0]);
      expect(host.querySelector('[data-test-prep-workshop-rubric-score="true"]')?.textContent).toMatch(/^Self-check: 1 \/ \d+ criteria met$/);
      await click(rubricChecks[0]);
      expect(host.querySelector('[data-test-prep-workshop-rubric-score="true"]')?.textContent).toMatch(/^Self-check: 0 \/ \d+ criteria met$/);
    }
    // Wave-30 Workshops two-step Clear all drafts + Wave-32 Export drafts (.md)
    expect(host.querySelector('[data-test-prep-workshops-export-md="true"]')).toBeTruthy();
    expect(host.querySelector('[data-test-prep-workshops-clear-all="true"]')).toBeTruthy();
    await click(host.querySelector('[data-test-prep-workshops-clear-all="true"]'));
    expect(host.querySelector('[data-test-prep-workshops-confirm-clear="true"]')).toBeTruthy();
    await click(host.querySelector('[data-test-prep-workshops-cancel-clear="true"]'));
    expect(wsTextarea.value).toBe('Persisted draft outline for clinical review.');
    await click(host.querySelector('[data-test-prep-workshop-clear-draft]'));
    expect(wsTextarea.value).toBe('');
    expect(host.querySelector('[data-test-prep-workshop-copy-draft]').disabled).toBe(true);
    expect(host.querySelector('[data-test-prep-workshops-clear-all="true"]')).toBeFalsy();
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(wsTextarea, 'Second draft for Wave-30 bulk clear.');
      wsTextarea.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(host.querySelector('[data-test-prep-workshops-clear-all="true"]')).toBeTruthy();
    await click(host.querySelector('[data-test-prep-workshops-clear-all="true"]'));
    await click(host.querySelector('[data-test-prep-workshops-confirm-clear="true"]'));
    expect(wsTextarea.value).toBe('');
    expect(host.querySelector('[data-test-prep-workshops-clear-all="true"]')).toBeFalsy();

    // Wave-43 Learning Library Export full study guide (.md) combining Chapters, Quick Reference, Memory Aids & Glossary
    const exportFullGuideBtn = host.querySelector('[data-test-prep-library-export-all-md="true"]');
    expect(exportFullGuideBtn).toBeTruthy();
    {
      const capturedGuideBlobs = [];
      const origCreate = URL.createObjectURL;
      const origRevoke = URL.revokeObjectURL;
      URL.createObjectURL = (blob) => { capturedGuideBlobs.push(blob); return 'blob:wave43-full-guide'; };
      URL.revokeObjectURL = () => {};
      try {
        await click(exportFullGuideBtn);
        expect(capturedGuideBlobs.length).toBe(1);
        const guideMd = await capturedGuideBlobs[0].text();
        expect(guideMd).toContain('Full Study Guide');
        expect(guideMd).toContain('## Chapters Outline');
        expect(guideMd).toContain('## Quick Reference');
        expect(guideMd).toContain('## Memory Aids');
        expect(guideMd).toContain('## Glossary');
        expect(toasts).toContain('Full study guide exported.');
      } finally {
        URL.createObjectURL = origCreate;
        URL.revokeObjectURL = origRevoke;
      }
    }

    // Glossary A-Z quick-jump letter strip, Wave-43 Sort A-Z / Z-A toggle & Add note button
    const glossaryBtn = findButton('Glossary');
    if (glossaryBtn) {
      await click(glossaryBtn);
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-glossary-letter="all"]')), 'Glossary A-Z letter bar');
      const glossarySortBtn = host.querySelector('[data-test-prep-glossary-sort="true"]');
      expect(glossarySortBtn).toBeTruthy();
      expect(glossarySortBtn.getAttribute('aria-pressed')).toBe('false');
      const firstTermAz = (host.querySelector('#native-glossary-results h6')?.textContent || '').trim();
      await click(glossarySortBtn);
      expect(host.querySelector('[data-test-prep-glossary-sort="true"]').getAttribute('aria-pressed')).toBe('true');
      expect(host.querySelector('[data-test-prep-glossary-sort="true"]').textContent).toContain('Z\u2013A');
      const firstTermZa = (host.querySelector('#native-glossary-results h6')?.textContent || '').trim();
      expect(firstTermZa).not.toBe(firstTermAz);
      expect(toasts).toContain('Glossary sorted Z to A.');
      await click(host.querySelector('[data-test-prep-glossary-sort="true"]'));
      expect(host.querySelector('[data-test-prep-glossary-sort="true"]').getAttribute('aria-pressed')).toBe('false');
      expect((host.querySelector('#native-glossary-results h6')?.textContent || '').trim()).toBe(firstTermAz);
      expect(toasts).toContain('Glossary sorted A to Z.');
      const letterBtns = Array.from(host.querySelectorAll('[data-test-prep-glossary-letter]')).filter((b) => b.getAttribute('data-test-prep-glossary-letter') !== 'all');
      if (letterBtns.length > 0) {
        await click(letterBtns[0]);
        expect(letterBtns[0].getAttribute('aria-pressed')).toBe('true');
        await click(host.querySelector('[data-test-prep-glossary-letter="all"]'));
      }
      expect(host.querySelector('[data-test-prep-glossary-copy]')).toBeTruthy();
      expect(host.querySelector('[data-test-prep-glossary-note]')).toBeTruthy();
      expect(host.querySelector('[data-test-prep-glossary-export="true"]')).toBeTruthy();
      {
        const origCreate = URL.createObjectURL;
        const origRevoke = URL.revokeObjectURL;
        URL.createObjectURL = () => 'blob:wave33-glossary';
        URL.revokeObjectURL = () => {};
        try {
          await click(host.querySelector('[data-test-prep-glossary-export="true"]'));
          expect(toasts).toContain('Glossary exported.');
        } finally {
          URL.createObjectURL = origCreate;
          URL.revokeObjectURL = origRevoke;
        }
      }
      // Wave-29 Glossary filter result count & Clear filter button
      const glossSearchInput = host.querySelector('input[type="search"][aria-controls="native-glossary-results"]');
      expect(glossSearchInput).toBeTruthy();
      expect(host.querySelector('[data-test-prep-glossary-clear-filter="true"]')).toBeFalsy();
      await act(async () => {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        setter.call(glossSearchInput, 'a');
        glossSearchInput.dispatchEvent(new Event('input', { bubbles: true }));
      });
      const glossFilterCount = host.querySelector('[data-test-prep-glossary-filter-count="true"]');
      expect(glossFilterCount && glossFilterCount.textContent).toMatch(/Showing [\d,]+ of [\d,]+ terms/);
      const glossClearFilterBtn = host.querySelector('[data-test-prep-glossary-clear-filter="true"]');
      expect(glossClearFilterBtn).toBeTruthy();
      await click(glossClearFilterBtn);
      expect(glossSearchInput.value).toBe('');
      expect(host.querySelector('[data-test-prep-glossary-clear-filter="true"]')).toBeFalsy();
      {
        const copiedGloss = [];
        const origGlossClip = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
        Object.defineProperty(navigator, 'clipboard', {
          configurable: true,
          value: { writeText: async (txt) => { copiedGloss.push(txt); } },
        });
        try {
          await click(host.querySelector('[data-test-prep-glossary-copy]'));
          await waitUntil(() => copiedGloss.length === 1, 'Glossary Copy term');
          expect(copiedGloss[0]).toContain(': ');
        } finally {
          if (origGlossClip) Object.defineProperty(navigator, 'clipboard', origGlossClip);
          else delete navigator.clipboard;
        }
      }
    }

    // Practice toolbar Explanations mode cycles full -> core -> off -> full and persists
    await click(host.querySelector('[data-test-prep-tab="practice"]'));
    await waitUntil(() => Boolean(findButton('Start')), 'Practice start button');
    await click(findButton('Start'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-explanations-mode]')), 'Explanations mode toggle');
    const expBtn = () => host.querySelector('[data-test-prep-explanations-mode]');
    expect(expBtn().getAttribute('data-test-prep-explanations-mode')).toBe('full');
    await click(expBtn());
    expect(expBtn().getAttribute('data-test-prep-explanations-mode')).toBe('core');
    expect(localStorage.getItem('alloflow_test_prep_hands_free_explanations_v1')).toBe('core');
    await click(expBtn());
    expect(expBtn().getAttribute('data-test-prep-explanations-mode')).toBe('off');
    expect(localStorage.getItem('alloflow_test_prep_hands_free_explanations_v1')).toBe('off');
    await click(expBtn());
    expect(expBtn().getAttribute('data-test-prep-explanations-mode')).toBe('full');
    expect(localStorage.getItem('alloflow_test_prep_hands_free_explanations_v1')).toBe('on');

    // Post-check Read explanation & Wave-22 Copy explanation button + E keyboard shortcut (zero-AI)
    const firstRadio = host.querySelector('input[type="radio"]');
    await click(firstRadio);
    await click(findButton('Check answer'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-read-explanation="true"]')), 'Post-check Read explanation button');
    const copyItemBtn = host.querySelector('[data-test-prep-copy-item="true"]');
    expect(copyItemBtn).toBeTruthy();
    const copiedTexts = [];
    const origClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async (txt) => { copiedTexts.push(txt); } },
    });
    try {
      await click(copyItemBtn);
      await waitUntil(() => copiedTexts.length === 1, 'Copy explanation copied text');
      expect(copiedTexts[0]).toContain('Question:');
      expect(copiedTexts[0]).toContain('Supported answer:');
      expect(copiedTexts[0]).toContain('Explanation:');
      // Wave-27 keyboard shortcut 'c' copies post-check explanation
      await act(async () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'c', bubbles: true, cancelable: true }));
      });
      await waitUntil(() => copiedTexts.length === 2, 'C shortcut copied explanation');
      expect(copiedTexts[1]).toContain('Question:');
      expect(copiedTexts[1]).toContain('Supported answer:');
    } finally {
      if (origClipboard) Object.defineProperty(navigator, 'clipboard', origClipboard);
      else delete navigator.clipboard;
    }
    const spokenBeforeExp = spoken.length;
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'e', bubbles: true, cancelable: true }));
    });
    await waitUntil(() => spoken.length > spokenBeforeExp, 'E shortcut read explanation aloud');
    expect(spoken[spoken.length - 1]).not.toMatch(/clarification/i);

    // Wave-18 Practice keyboard shortcut 'n' opens Notes & Highlights attached to the current question
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'n', bubbles: true, cancelable: true }));
    });
    await waitUntil(() => Boolean(host.querySelector('textarea[aria-label="Study annotation text"]')), 'Notes textarea opened via N shortcut');
    const notesArea = host.querySelector('textarea[aria-label="Study annotation text"]');
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(notesArea, 'Thiamine deficiency note for Wernicke-Korsakoff review');
      notesArea.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => {
      notesArea.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true }));
    });
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-annotation-card]')), 'Saved note card via Ctrl+Enter');
    expect(host.querySelector('[data-test-prep-notes-copy="true"]')).toBeTruthy();
    expect(host.querySelector('[data-test-prep-notes-export="true"]')).toBeTruthy();
    await click(host.querySelector('[data-test-prep-notes-kind-filter="highlight"]'));
    expect(host.querySelectorAll('[data-test-prep-annotation-card]').length).toBe(0);
    await click(host.querySelector('[data-test-prep-notes-clear-filter="true"]'));
    expect(host.querySelectorAll('[data-test-prep-annotation-card]').length).toBe(1);
    const spokenBeforeNote = spoken.length;
    await click(host.querySelector('[data-test-prep-annotation-read]'));
    await waitUntil(() => spoken.length > spokenBeforeNote, 'Read note aloud TTS call');
    expect(spoken[spoken.length - 1]).toContain('Thiamine deficiency note');
    // Wave-31 Study Notes two-step Clear pack notes (Cancel preserves; Confirm clears active pack only)
    expect(host.querySelector('[data-test-prep-notes-clear-all="true"]')).toBeTruthy();
    await click(host.querySelector('[data-test-prep-notes-clear-all="true"]'));
    expect(host.querySelector('[data-test-prep-notes-confirm-clear="true"]')).toBeTruthy();
    await click(host.querySelector('[data-test-prep-notes-cancel-clear="true"]'));
    expect(host.querySelectorAll('[data-test-prep-annotation-card]').length).toBe(1);
    await click(host.querySelector('[data-test-prep-notes-clear-all="true"]'));
    await click(host.querySelector('[data-test-prep-notes-confirm-clear="true"]'));
    expect(host.querySelectorAll('[data-test-prep-annotation-card]').length).toBe(0);
    expect(host.querySelector('[data-test-prep-notes-clear-all="true"]')).toBeFalsy();

    // Chapters: Knowledge-check Read check (before checking) & Read explanation (after checking) remain enabled & zero-AI
    await click(host.querySelector('[data-test-prep-tab="library"]'));
    await waitUntil(() => Boolean(findButton('Chapters')), 'Chapters mode button');
    await click(findButton('Chapters'));
    await waitUntil(() => Boolean(Array.from(host.querySelectorAll('button')).find((b) => /Open chapter|Read chapter/i.test(b.textContent || ''))), 'Open chapter button');
    await click(Array.from(host.querySelectorAll('button')).find((b) => /Open chapter|Read chapter/i.test(b.textContent || '')));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-chapter-check-read]')), 'Chapter check read button');
    // Wave-18 Chapter Export study sheet, Wave-23 Copy study sheet, & Mark all sections complete
    expect(host.querySelector('[data-test-prep-chapter-export="true"]')).toBeTruthy();
    const copyStudySheetBtn = host.querySelector('[data-test-prep-chapter-copy="true"]');
    expect(copyStudySheetBtn).toBeTruthy();
    const copiedChapterSheets = [];
    const origChClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async (txt) => { copiedChapterSheets.push(txt); } },
    });
    try {
      await click(copyStudySheetBtn);
      await waitUntil(() => copiedChapterSheets.length === 1, 'Copy study sheet copied Markdown');
      expect(copiedChapterSheets[0]).toContain('# ');
    } finally {
      if (origChClipboard) Object.defineProperty(navigator, 'clipboard', origChClipboard);
      else delete navigator.clipboard;
    }
    // Wave-38 Chapter Reader UDL Estimated reading time badge (~200 wpm, minimum 1 min)
    const readingTimeBadge = host.querySelector('[data-test-prep-chapter-reading-time="true"]');
    expect(readingTimeBadge).toBeTruthy();
    const readingWords = Number(readingTimeBadge.getAttribute('data-test-prep-chapter-reading-words'));
    const readingMinutes = Number(readingTimeBadge.getAttribute('data-test-prep-chapter-reading-minutes'));
    expect(readingWords).toBeGreaterThan(0);
    expect(readingMinutes).toBe(Math.max(1, Math.round(readingWords / 200)));
    expect(readingTimeBadge.textContent).toBe(`~${readingMinutes} min read`);
    expect(readingTimeBadge.getAttribute('aria-label')).toContain('Estimated reading time: about');
    // Wave-39 Chapter Reader UDL Text Size Toggle (Normal -> Large -> Extra Large -> Normal)
    const chTextSizeBtn = host.querySelector('[data-test-prep-chapter-text-size="true"]');
    expect(chTextSizeBtn).toBeTruthy();
    expect(chTextSizeBtn.textContent).toContain('Text: Normal');
    await click(chTextSizeBtn);
    expect(host.querySelector('[data-test-prep-chapter-text-size="true"]').textContent).toContain('Text: Large');
    expect(host.querySelector('article[data-test-prep-reading-scale="large"]')).toBeTruthy();
    expect(toasts).toContain('Reading text size set to Large.');
    await click(host.querySelector('[data-test-prep-chapter-text-size="true"]'));
    expect(host.querySelector('[data-test-prep-chapter-text-size="true"]').textContent).toContain('Text: Extra Large');
    expect(host.querySelector('article[data-test-prep-reading-scale="xlarge"]')).toBeTruthy();
    expect(toasts).toContain('Reading text size set to Extra Large.');
    await click(host.querySelector('[data-test-prep-chapter-text-size="true"]'));
    expect(host.querySelector('[data-test-prep-chapter-text-size="true"]').textContent).toContain('Text: Normal');
    expect(toasts).toContain('Reading text size set to Normal.');
    // Wave-41 Chapter Reader accessible Progress Bar (role="progressbar")
    const chapterProgBar = host.querySelector('[data-test-prep-chapter-progress-bar="true"]');
    expect(chapterProgBar).toBeTruthy();
    expect(chapterProgBar.getAttribute('role')).toBe('progressbar');
    expect(chapterProgBar.getAttribute('aria-valuemin')).toBe('0');
    expect(chapterProgBar.getAttribute('aria-valuemax')).toBe('100');
    expect(chapterProgBar.getAttribute('aria-valuenow')).toBe('0');
    expect(host.textContent).toMatch(/0 of \d+ sections complete \(0%\)/);
    const markAllBtn = host.querySelector('[data-test-prep-chapter-mark-all="true"]');
    expect(markAllBtn).toBeTruthy();
    await click(markAllBtn);
    expect(host.querySelector('[data-test-prep-chapter-mark-all="true"]')).toBeFalsy();
    expect(host.querySelector('[data-test-prep-chapter-progress-bar="true"]').getAttribute('aria-valuenow')).toBe('100');
    expect(host.textContent).toMatch(/\d+ of \d+ sections complete \(100%\)/);
    // Wave-27 Reset chapter progress resets sections and restores Mark all sections complete, then re-mark complete for Wave-23 check
    const resetChapterBtn = host.querySelector('[data-test-prep-chapter-reset-progress="true"]');
    expect(resetChapterBtn).toBeTruthy();
    await click(resetChapterBtn);
    expect(host.querySelector('[data-test-prep-chapter-reset-progress="true"]')).toBeFalsy();
    expect(host.querySelector('[data-test-prep-chapter-progress-bar="true"]').getAttribute('aria-valuenow')).toBe('0');
    const restoredMarkAllBtn = host.querySelector('[data-test-prep-chapter-mark-all="true"]');
    expect(restoredMarkAllBtn).toBeTruthy();
    await click(restoredMarkAllBtn);
    expect(host.querySelector('[data-test-prep-chapter-mark-all="true"]')).toBeFalsy();
    expect(host.querySelector('[data-test-prep-chapter-progress-bar="true"]').getAttribute('aria-valuenow')).toBe('100');
    // Wave-10 per-section Read section button speaks individual lesson without AI
    // Wave-40 Chapter Reader Single-Section Copy section button
    const sectionCopyBtn = host.querySelector('[data-test-prep-section-copy="true"]');
    expect(sectionCopyBtn).toBeTruthy();
    {
      const copiedSections = [];
      const origSecClip = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: async (txt) => { copiedSections.push(txt); } },
      });
      try {
        await click(sectionCopyBtn);
        await waitUntil(() => copiedSections.length === 1, 'Wave-40 Chapter section copied Markdown');
        expect(copiedSections[0]).toContain('## ');
        await waitUntil(() => toasts.includes('Section copied.'), 'Wave-40 Section copied toast');
      } finally {
        if (origSecClip) Object.defineProperty(navigator, 'clipboard', origSecClip);
        else delete navigator.clipboard;
      }
    }
    const sectionReadBtn = host.querySelector('[data-test-prep-chapter-section-read]');
    expect(sectionReadBtn).toBeTruthy();
    const spokenBeforeSec = spoken.length;
    await click(sectionReadBtn);
    await waitUntil(() => spoken.length > spokenBeforeSec, 'Chapter section read-aloud TTS');
    expect(spoken[spoken.length - 1]).toMatch(/^Lesson 1\./);
    const checkReadBtn = host.querySelector('[data-test-prep-chapter-check-read]');
    expect(checkReadBtn.textContent).toContain('Read check');
    const spokenBeforeCheck = spoken.length;
    await click(checkReadBtn);
    await waitUntil(() => spoken.length > spokenBeforeCheck, 'Chapter check read-aloud TTS');
    expect(spoken[spoken.length - 1]).toMatch(/^Knowledge check\./);
    const checkCard = checkReadBtn.closest('[data-test-prep-chapter-check]');
    await click(checkCard.querySelector('input[type="radio"]'));
    await click(Array.from(checkCard.querySelectorAll('button')).find((b) => b.textContent.includes('Check answer')));
    await waitUntil(() => checkCard.querySelector('[data-test-prep-chapter-check-read]').textContent.includes('Read explanation'), 'Post-check Read explanation label');
    const postCheckBtn = checkCard.querySelector('[data-test-prep-chapter-check-read]');
    expect(postCheckBtn.disabled).toBe(false);
    const spokenBeforeCheckExp = spoken.length;
    await click(postCheckBtn);
    await waitUntil(() => spoken.length > spokenBeforeCheckExp, 'Chapter check post-reveal explanation TTS');
    expect(spoken[spoken.length - 1]).toMatch(/^(?:Correct\.|Review the reasoning\.)/);

    // Wave-39 Chapter Reader Quick Previous / Next chapter navigation
    const prevChBtn = host.querySelector('[data-test-prep-chapter-prev="true"]');
    const nextChBtn = host.querySelector('[data-test-prep-chapter-next="true"]');
    expect(prevChBtn && prevChBtn.disabled).toBe(true);
    expect(nextChBtn && !nextChBtn.disabled).toBe(true);
    expect(host.querySelector('[data-test-prep-chapter-footer-next="true"]')).toBe(nextChBtn);
    const ch1Title = host.querySelector('#native-chapter-title').textContent;
    await click(nextChBtn);
    await waitUntil(() => host.querySelector('#native-chapter-title').textContent !== ch1Title, 'Navigated to next chapter via footer');
    const prevChBtnCh2 = host.querySelector('[data-test-prep-chapter-prev="true"]');
    expect(prevChBtnCh2 && !prevChBtnCh2.disabled).toBe(true);
    await click(prevChBtnCh2);
    await waitUntil(() => host.querySelector('#native-chapter-title').textContent === ch1Title, 'Navigated back to previous chapter via footer');

    // Wave-23 Chapters Catalog "Hide completed chapters" toggle hides completed Chapter 1 and resets via Clear filter
    await click(findButton('Back to chapter catalog'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-hide-completed-chapters="true"]')), 'Hide completed chapters checkbox');
    const allChaptersBeforeHide = host.querySelectorAll('article').length;
    const hideCompletedCb = host.querySelector('[data-test-prep-hide-completed-chapters="true"]');
    expect(hideCompletedCb.checked).toBe(false);
    await click(hideCompletedCb);
    expect(host.querySelector('[data-test-prep-hide-completed-chapters="true"]').checked).toBe(true);
    expect(host.querySelectorAll('article').length).toBe(allChaptersBeforeHide - 1);
    const clearChFilterBtn = host.querySelector('[data-test-prep-clear-chapters-filter="true"]');
    expect(clearChFilterBtn).toBeTruthy();
    await click(clearChFilterBtn);
    expect(host.querySelector('[data-test-prep-hide-completed-chapters="true"]').checked).toBe(false);
    expect(host.querySelectorAll('article').length).toBe(allChaptersBeforeHide);
    // Wave-46 Chapters "Continue next incomplete chapter" jumps straight to the first incomplete chapter
    const nextIncompleteBtn = host.querySelector('[data-test-prep-chapters-next-incomplete="true"]');
    expect(nextIncompleteBtn).toBeTruthy();
    await click(nextIncompleteBtn);
    await waitUntil(() => Boolean(host.querySelector('#native-chapter-title')) && host.querySelector('#native-chapter-title').textContent !== ch1Title, 'Wave-46 opened next incomplete chapter');
    await click(findButton('Back to chapter catalog'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-chapters-reset-all="true"]')), 'Returned to chapter catalog');
    // Wave-32 Chapters two-step Reset all chapters (Cancel preserves; Confirm resets pack chapter progress)
    expect(host.querySelector('[data-test-prep-chapters-reset-all="true"]')).toBeTruthy();
    await click(host.querySelector('[data-test-prep-chapters-reset-all="true"]'));
    expect(host.querySelector('[data-test-prep-chapters-confirm-reset="true"]')).toBeTruthy();
    await click(host.querySelector('[data-test-prep-chapters-cancel-reset="true"]'));
    expect(host.querySelector('[data-test-prep-chapters-reset-all="true"]')).toBeTruthy();
    await click(host.querySelector('[data-test-prep-chapters-reset-all="true"]'));
    await click(host.querySelector('[data-test-prep-chapters-confirm-reset="true"]'));
    expect(host.querySelector('[data-test-prep-chapters-reset-all="true"]')).toBeFalsy();

    // Study sessions: Read session, Wave-25 Copy session, Add note, Wave-20 Export plan (.md), & Wave-24 Spaced-review Hide completed topics
    await click(findButton('Study sessions'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-study-session-read]')), 'Study session read button');
    // Wave-38 Study Sessions Filter sessions + Clear filter + live count
    const sessSearchInput = host.querySelector('[data-test-prep-sessions-search="true"]');
    expect(sessSearchInput).toBeTruthy();
    expect(host.querySelector('[data-test-prep-sessions-clear-filter="true"]')).toBeFalsy();
    const totalSessCards = host.querySelectorAll('[data-test-prep-study-session]').length;
    expect(totalSessCards).toBeGreaterThan(1);
    expect(host.textContent).toContain(`Showing ${totalSessCards} of ${totalSessCards} study sessions`);
    const firstSessTitle = (host.querySelector('[data-test-prep-study-session] h5')?.textContent || '').trim().split(/\s+/).slice(0, 2).join(' ');
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(sessSearchInput, firstSessTitle || 'session');
      sessSearchInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const filteredSessCards = host.querySelectorAll('[data-test-prep-study-session]').length;
    expect(filteredSessCards).toBeGreaterThanOrEqual(1);
    expect(filteredSessCards).toBeLessThanOrEqual(totalSessCards);
    expect(host.textContent).toContain(`Showing ${filteredSessCards} of ${totalSessCards} study sessions`);
    const sessClearBtn = host.querySelector('[data-test-prep-sessions-clear-filter="true"]');
    expect(sessClearBtn).toBeTruthy();
    await click(sessClearBtn);
    expect(host.querySelector('[data-test-prep-sessions-clear-filter="true"]')).toBeFalsy();
    expect(host.querySelectorAll('[data-test-prep-study-session]').length).toBe(totalSessCards);
    expect(toasts).toContain('Study sessions filter cleared.');
    expect(host.querySelector('[data-test-prep-study-sessions-export="true"]')).toBeTruthy();
    // Wave-34 Study Sessions Export sessions (.md)
    const sessExportBtn = host.querySelector('[data-test-prep-sessions-export-md="true"]');
    expect(sessExportBtn).toBeTruthy();
    {
      const capturedSessMd = [];
      const origCreate = URL.createObjectURL;
      const origRevoke = URL.revokeObjectURL;
      URL.createObjectURL = (blob) => { capturedSessMd.push(blob); return 'blob:wave34-sess'; };
      URL.revokeObjectURL = () => {};
      try {
        await click(sessExportBtn);
        expect(capturedSessMd.length).toBe(1);
        expect(toasts).toContain('Study sessions exported.');
      } finally {
        URL.createObjectURL = origCreate;
        URL.revokeObjectURL = origRevoke;
      }
    }
    expect(host.querySelector('[data-test-prep-study-session-copy]')).toBeTruthy();
    expect(host.querySelector('[data-test-prep-study-session-note]')).toBeTruthy();
    {
      const copiedSess = [];
      const origSessClip = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: async (txt) => { copiedSess.push(txt); } },
      });
      try {
        await click(host.querySelector('[data-test-prep-study-session-copy]'));
        await waitUntil(() => copiedSess.length === 1, 'Study session Copy session');
        expect(copiedSess[0]).toContain('# ');
      } finally {
        if (origSessClip) Object.defineProperty(navigator, 'clipboard', origSessClip);
        else delete navigator.clipboard;
      }
    }
    const hideSpacedCb = host.querySelector('[data-test-prep-hide-completed-spaced="true"]');
    expect(hideSpacedCb).toBeTruthy();
    expect(hideSpacedCb.checked).toBe(false);
    const spacedRowsBefore = host.querySelectorAll('[data-test-prep-spaced-plan]').length;
    const firstSpacedRow = host.querySelector('[data-test-prep-spaced-plan]');
    if (firstSpacedRow && spacedRowsBefore > 1) {
      for (const stageBox of Array.from(firstSpacedRow.querySelectorAll('[data-test-prep-spaced-stage]'))) {
        if (!stageBox.checked) await click(stageBox);
      }
      await click(host.querySelector('[data-test-prep-hide-completed-spaced="true"]'));
      expect(host.querySelector('[data-test-prep-hide-completed-spaced="true"]').checked).toBe(true);
      expect(host.querySelectorAll('[data-test-prep-spaced-plan]').length).toBe(spacedRowsBefore - 1);
      await click(host.querySelector('[data-test-prep-hide-completed-spaced="true"]'));
      expect(host.querySelectorAll('[data-test-prep-spaced-plan]').length).toBe(spacedRowsBefore);
    }
    // Wave-33 Spaced Review Export review plan (.md)
    const spacedExportBtn = host.querySelector('[data-test-prep-spaced-export-md="true"]');
    expect(spacedExportBtn).toBeTruthy();
    {
      const capturedSpaced = [];
      const origCreate = URL.createObjectURL;
      const origRevoke = URL.revokeObjectURL;
      URL.createObjectURL = (blob) => { capturedSpaced.push(blob); return 'blob:wave33-spaced'; };
      URL.revokeObjectURL = () => {};
      try {
        await click(spacedExportBtn);
        expect(capturedSpaced.length).toBe(1);
        const spacedMd = await capturedSpaced[0].text();
        expect(spacedMd).toContain('Spaced Review Plan');
        expect(toasts).toContain('Spaced review plan exported.');
      } finally {
        URL.createObjectURL = origCreate;
        URL.revokeObjectURL = origRevoke;
      }
    }
    // Global header read-aloud speed control persists rate & applies to read-aloud calls
    const globalFaster = host.querySelector('[data-test-prep-global-rate-faster="true"]');
    const globalReset = host.querySelector('[data-test-prep-global-rate-reset="true"]');
    expect(globalFaster && globalReset).toBeTruthy();
    expect(globalReset.textContent).toBe('100%');
    await click(globalFaster);
    expect(globalReset.textContent).toBe('110%');
    expect(localStorage.getItem('alloflow_test_prep_hands_free_rate_v1')).toBe('1.1');
    const spokenBeforeSess = spoken.length;
    await click(host.querySelector('[data-test-prep-study-session-read]'));
    await waitUntil(() => spoken.length > spokenBeforeSess, 'Study session read-aloud TTS');
    expect(spoken[spoken.length - 1]).toMatch(/^Study session\./);
    expect(spokenRates[spokenRates.length - 1]).toBe(1.1);
    await click(globalReset);
    expect(globalReset.textContent).toBe('100%');
    expect(localStorage.getItem('alloflow_test_prep_hands_free_rate_v1')).toBe('1');

    // Larger text preference persists in localStorage cleanly
    const textSizeBtn = findButton('Larger text');
    expect(textSizeBtn).toBeTruthy();
    await click(textSizeBtn);
    expect(localStorage.getItem('alloflow_test_prep_large_text_v1')).toBe('true');
    await click(findButton('Standard text'));
    expect(localStorage.getItem('alloflow_test_prep_large_text_v1')).toBe('false');

    // Progress tab: zero-AI Read summary button speaks progress without claiming official scores
    await click(host.querySelector('[data-test-prep-tab="progress"]'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-progress-read="true"]')), 'Progress Read summary button');
    expect(host.querySelector('[data-test-prep-progress-copy="true"]')).toBeTruthy();
    const spokenBeforeProgress = spoken.length;
    await click(host.querySelector('[data-test-prep-progress-read="true"]'));
    await waitUntil(() => spoken.length > spokenBeforeProgress, 'Progress summary read-aloud TTS');
    expect(spoken[spoken.length - 1]).toMatch(/^Practice progress for /);
    expect(spoken[spoken.length - 1]).not.toMatch(/\bAI\b|clarification/i);

    // Explore tab: zero-AI exam-pack search filter, category pill counts, Wave-22 sort, & Wave-26 In-progress + AP subject filters
    await click(host.querySelector('[data-test-prep-tab="explore"]'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-catalog-search="true"]')), 'Explore pack search input');
    const allPackCardsCount = host.querySelectorAll('[data-test-prep-pack-id]').length;
    expect(allPackCardsCount).toBeGreaterThan(3);
    // Wave-36 Explore Packs portfolio summary badge
    const exploreSummaryBadge = host.querySelector('[data-test-prep-explore-progress-summary="true"]');
    expect(exploreSummaryBadge).toBeTruthy();
    expect(exploreSummaryBadge.textContent).toMatch(new RegExp(`\\d+ of ${allPackCardsCount} packs started · [\\d,]+ total questions`));
    const catalogSortSelect = host.querySelector('[data-test-prep-catalog-sort="true"]');
    expect(catalogSortSelect).toBeTruthy();
    const inProgressCb = host.querySelector('[data-test-prep-catalog-in-progress="true"]');
    expect(inProgressCb).toBeTruthy();
    expect(inProgressCb.checked).toBe(false);
    expect(host.querySelector('[data-test-prep-explore-reset-filters="true"]')).toBeFalsy();
    await click(inProgressCb);
    expect(host.querySelector('[data-test-prep-catalog-in-progress="true"]').checked).toBe(true);
    const inProgressCardsCount = host.querySelectorAll('[data-test-prep-pack-id]').length;
    expect(inProgressCardsCount).toBeGreaterThanOrEqual(1);
    expect(inProgressCardsCount).toBeLessThan(allPackCardsCount);
    const exploreResetBtn = host.querySelector('[data-test-prep-explore-reset-filters="true"]');
    expect(exploreResetBtn).toBeTruthy();
    await click(exploreResetBtn);
    expect(host.querySelector('[data-test-prep-explore-reset-filters="true"]')).toBeFalsy();
    expect(host.querySelector('[data-test-prep-catalog-in-progress="true"]').checked).toBe(false);
    expect(host.querySelectorAll('[data-test-prep-pack-id]').length).toBe(allPackCardsCount);
    const apSubjectPills = Array.from(host.querySelectorAll('[data-test-prep-ap-subject-filter]'));
    if (apSubjectPills.length > 0) {
      expect(apSubjectPills.every((pill) => /\(\d+\)/.test(pill.textContent || ''))).toBe(true);
    }
    const categoryPills = Array.from(host.querySelectorAll('[data-test-prep-catalog-category]'));
    if (categoryPills.length > 0) {
      expect(categoryPills.every((pill) => /\(\d+\)/.test(pill.textContent || ''))).toBe(true);
    }
    const setSelectVal = (select, value) => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
      setter.call(select, value);
      select.dispatchEvent(new Event('change', { bubbles: true }));
    };
    await act(async () => { setSelectVal(catalogSortSelect, 'az'); });
    const azTitles = Array.from(host.querySelectorAll('[data-test-prep-pack-id] h4')).map((h) => (h.textContent || '').trim());
    expect(azTitles).toEqual([...azTitles].sort((a, b) => a.localeCompare(b, 'en-US')));
    await act(async () => { setSelectVal(catalogSortSelect, 'most-questions'); });
    // Wave-33 Explore Packs In progress first sort
    expect(catalogSortSelect.querySelector('option[value="in-progress-first"]')).toBeTruthy();
    await act(async () => { setSelectVal(catalogSortSelect, 'in-progress-first'); });
    const firstInProgCard = host.querySelector('[data-test-prep-pack-id]');
    expect(firstInProgCard).toBeTruthy();
    await act(async () => { setSelectVal(catalogSortSelect, 'default'); });
    const catalogInput = host.querySelector('[data-test-prep-catalog-search="true"]');
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(catalogInput, 'EPPP');
      catalogInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const filteredCardsCount = host.querySelectorAll('[data-test-prep-pack-id]').length;
    expect(filteredCardsCount).toBeGreaterThanOrEqual(1);
    expect(filteredCardsCount).toBeLessThan(allPackCardsCount);
    expect(host.querySelector('[data-test-prep-explore-progress-summary="true"]').textContent).toContain(`of ${filteredCardsCount} packs started`);
    await click(host.querySelector('[data-test-prep-catalog-clear="true"]'));
    expect(host.querySelectorAll('[data-test-prep-pack-id]').length).toBe(allPackCardsCount);
  }, 60_000);

  it('filters Explore AP packs cleanly by Wave-26 AP subject-group pills when > 6 AP packs are visible', async () => {
    const apEntries = baseManifest.entries.filter((e) => /^ap-/i.test(String(e.id || '')));
    expect(apEntries.length).toBeGreaterThan(6);
    const existingAdmissions = baseManifest.entries.filter((e) => /^(?:digital-sat|act-|psat-)/i.test(String(e.id || '')));
    const existingGraduate = baseManifest.entries.filter((e) => /^(?:gre-|mcat-|lsat-|gmat-|dat-)/i.test(String(e.id || '')));
    const syntheticAdmissions = existingAdmissions.length ? [] : [{
      id: 'digital-sat-foundation-pilot',
      title: 'Digital SAT Independent Foundation Pilot',
      shortTitle: 'Digital SAT Pilot',
      description: 'Unofficial Digital SAT foundation pilot.',
      portfolioCategory: 'k12-college-readiness',
      visibility: 'internal',
      itemCount: 240,
      url: './test_prep/digital_sat_foundation_pilot.json',
    }];
    const k12Entries = [...apEntries, ...existingAdmissions, ...existingGraduate, ...syntheticAdmissions];
    const manifestBytes = Buffer.from(JSON.stringify({
      schemaVersion: 1,
      catalogVersion: 'smoke-ap-subjects',
      categories: baseManifest.categories,
      entries: [...baseManifest.entries, ...syntheticAdmissions],
    }), 'utf8');
    global.fetch = window.fetch = vi.fn(async (url) => {
      if (String(url || '').includes('pack_manifest.json')) return responseBytes(manifestBytes);
      return responseBytes(Buffer.from('{}'), 404);
    });
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    await act(async () => {
      root.render(React.createElement(Component, {
        isOpen: true,
        onClose: () => {},
        internalQaMode: true,
        internalQaPackIds: k12Entries.map((e) => e.id),
      }));
    });
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-ap-subject-filter="sciences"]')), 'Wave-26 AP subject filter pills');
    const pills = Array.from(host.querySelectorAll('[data-test-prep-ap-subject-filter]'));
    expect(pills.length).toBe(8);
    const caPill = host.querySelector('[data-test-prep-ap-subject-filter="college-admissions"]');
    expect(caPill).toBeTruthy();
    expect(caPill.textContent).toContain('College Admissions');
    const gradPill = host.querySelector('[data-test-prep-ap-subject-filter="graduate-admissions"]');
    expect(gradPill).toBeTruthy();
    expect(gradPill.textContent).toContain('Graduate & Professional');
    const wlPill = host.querySelector('[data-test-prep-ap-subject-filter="world-languages"]');
    expect(wlPill).toBeTruthy();
    expect(wlPill.textContent).toContain('World Languages');
    const histPill = host.querySelector('[data-test-prep-ap-subject-filter="history-social"]');
    expect(histPill).toBeTruthy();
    expect(histPill.textContent).toContain('History, Social & Arts');
    // Verify 100% of K-12, AP, College Admissions & Graduate packs in manifest map to one of the 7 subject groups (zero unmapped)
    const summedGroupCounts = pills
      .filter((p) => p.getAttribute('data-test-prep-ap-subject-filter') !== 'all')
      .reduce((sum, p) => sum + Number((p.textContent || '').match(/\((\d+)\)/)?.[1] || 0), 0);
    expect(summedGroupCounts).toBe(k12Entries.length);
    expect(pills.every((p) => /\(\d+\)/.test(p.textContent || ''))).toBe(true);
    const totalBefore = host.querySelectorAll('[data-test-prep-pack-id]').length;
    await click(host.querySelector('[data-test-prep-ap-subject-filter="sciences"]'));
    expect(host.querySelector('[data-test-prep-ap-subject-filter="sciences"]').getAttribute('aria-pressed')).toBe('true');
    const sciIds = Array.from(host.querySelectorAll('[data-test-prep-pack-id]')).map((el) => el.getAttribute('data-test-prep-pack-id'));
    expect(sciIds.length).toBeGreaterThanOrEqual(4);
    expect(sciIds.length).toBeLessThan(totalBefore);
    expect(sciIds.every((id) => /^ap-(?:biology|chemistry|physics|environmental)/.test(id))).toBe(true);
    await click(host.querySelector('[data-test-prep-ap-subject-filter="college-admissions"]'));
    expect(host.querySelector('[data-test-prep-ap-subject-filter="college-admissions"]').getAttribute('aria-pressed')).toBe('true');
    const caIds = Array.from(host.querySelectorAll('[data-test-prep-pack-id]')).map((el) => el.getAttribute('data-test-prep-pack-id'));
    expect(caIds.length).toBeGreaterThanOrEqual(1);
    expect(caIds.every((id) => /^(?:digital-sat|act-|psat-)/i.test(id))).toBe(true);
    await click(host.querySelector('[data-test-prep-ap-subject-filter="graduate-admissions"]'));
    expect(host.querySelector('[data-test-prep-ap-subject-filter="graduate-admissions"]').getAttribute('aria-pressed')).toBe('true');
    const gradIds = Array.from(host.querySelectorAll('[data-test-prep-pack-id]')).map((el) => el.getAttribute('data-test-prep-pack-id'));
    expect(gradIds.length).toBeGreaterThanOrEqual(2);
    expect(gradIds.every((id) => /^(?:gre-|mcat-|lsat-|gmat-|dat-)/i.test(id))).toBe(true);
    expect(gradIds).toContain('mcat-foundation-pilot');
    expect(gradIds).toContain('lsat-foundation-pilot');
    await click(host.querySelector('[data-test-prep-catalog-clear="true"]'));
    expect(host.querySelector('[data-test-prep-ap-subject-filter="all"]').getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelectorAll('[data-test-prep-pack-id]').length).toBe(totalBefore);
  }, 30_000);

  it('filters Workforce & Industry Credentials by Wave-43 Workforce track pills without affecting AP pills', async () => {
    const existingIds = new Set(baseManifest.entries.map((e) => e.id));
    const syntheticWorkforce = [
      {
        id: 'comptia-security-plus-foundation-pilot',
        title: 'CompTIA Security+ (SY0-701) Independent Foundation Pilot',
        shortTitle: 'CompTIA Security+ Pilot',
        description: 'Unofficial CompTIA Security+ SY0-701 practice pack.',
        portfolioCategory: 'workforce-vocational',
        visibility: 'internal',
        itemCount: 220,
        url: './test_prep/comptia_security_plus_foundation_pilot.json',
      },
      {
        id: 'comptia-a-plus-foundation-pilot',
        title: 'CompTIA A+ Core 1 & Core 2 Independent Foundation Pilot',
        shortTitle: 'CompTIA A+ Pilot',
        description: 'Unofficial CompTIA A+ practice pack.',
        portfolioCategory: 'workforce-vocational',
        visibility: 'internal',
        itemCount: 220,
        url: './test_prep/comptia_a_plus_foundation_pilot.json',
      },
      {
        id: 'aws-cloud-practitioner-foundation-pilot',
        title: 'AWS Certified Cloud Practitioner (CLF-C02) Independent Foundation Pilot',
        shortTitle: 'AWS Cloud Practitioner Pilot',
        description: 'Unofficial AWS CLF-C02 practice pack.',
        portfolioCategory: 'workforce-vocational',
        visibility: 'internal',
        itemCount: 200,
        url: './test_prep/aws_cloud_practitioner_foundation_pilot.json',
      },
      {
        id: 'azure-fundamentals-foundation-pilot',
        title: 'Microsoft Azure Fundamentals (AZ-900) Independent Foundation Pilot',
        shortTitle: 'Azure Fundamentals Pilot',
        description: 'Unofficial Azure AZ-900 practice pack.',
        portfolioCategories: ['workforce-vocational'],
        visibility: 'internal',
        itemCount: 220,
        url: './test_prep/azure_fundamentals_foundation_pilot.json',
      },
      {
        id: 'pmi-project-management-foundation-pilot',
        title: 'PMI Project Management (PMP / CAPM) Independent Foundation Pilot',
        shortTitle: 'PMI PMP/CAPM Pilot',
        description: 'Unofficial PMI project management practice pack.',
        portfolioCategories: ['workforce-vocational'],
        visibility: 'internal',
        itemCount: 220,
        url: './test_prep/pmi_project_management_foundation_pilot.json',
      },
      {
        id: 'nclex-rn-foundation-pilot',
        title: 'NCLEX-RN Next Generation (NGN) Independent Foundation Pilot',
        shortTitle: 'NCLEX-RN NGN',
        description: 'Unofficial NCLEX-RN clinical judgment practice pack.',
        portfolioCategories: ['workforce-vocational'],
        visibility: 'internal',
        itemCount: 240,
        url: './test_prep/nclex_rn_foundation_pilot.json',
      },
      {
        id: 'teas-7-foundation-pilot',
        title: 'ATI TEAS 7 Independent Foundation Pilot',
        shortTitle: 'ATI TEAS 7',
        description: 'Unofficial ATI TEAS 7 nursing admissions practice pack.',
        portfolioCategories: ['workforce-vocational'],
        visibility: 'internal',
        itemCount: 220,
        url: './test_prep/teas_7_foundation_pilot.json',
      },
    ].filter((e) => !existingIds.has(e.id));
    const entries = [...baseManifest.entries, ...syntheticWorkforce];
    const wfIds = entries.filter((e) => e.portfolioCategory === 'workforce-vocational' || (Array.isArray(e.portfolioCategories) && e.portfolioCategories.includes('workforce-vocational'))).map((e) => e.id);
    const manifestBytes = Buffer.from(JSON.stringify({
      schemaVersion: 1,
      catalogVersion: 'smoke-workforce-tracks',
      categories: baseManifest.categories,
      entries,
    }), 'utf8');
    global.fetch = window.fetch = vi.fn(async (url) => {
      if (String(url || '').includes('pack_manifest.json')) return responseBytes(manifestBytes);
      return responseBytes(Buffer.from('{}'), 404);
    });
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    await act(async () => {
      root.render(React.createElement(Component, {
        isOpen: true,
        onClose: () => {},
        internalQaMode: true,
        internalQaPackIds: wfIds,
      }));
    });
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-catalog-category="workforce-vocational"]')), 'Workforce category pill');
    expect(host.querySelector('[data-test-prep-workforce-track-filter="true"]')).toBeFalsy();
    await click(host.querySelector('[data-test-prep-catalog-category="workforce-vocational"]'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-workforce-track-filter="true"]')), 'Wave-43/44/45 Workforce track pills');
    const trackPills = Array.from(host.querySelectorAll('[data-test-prep-workforce-track]'));
    expect(trackPills.length).toBe(5);
    expect(trackPills.every((p) => /\(\d+\)/.test(p.textContent || ''))).toBe(true);
    await click(host.querySelector('[data-test-prep-workforce-track="cybersecurity-it"]'));
    const cyberIds = Array.from(host.querySelectorAll('[data-test-prep-pack-id]')).map((el) => el.getAttribute('data-test-prep-pack-id'));
    expect(cyberIds.length).toBeGreaterThanOrEqual(2);
    expect(cyberIds.every((id) => /^comptia-/i.test(id))).toBe(true);
    await click(host.querySelector('[data-test-prep-workforce-track="cloud-computing"]'));
    const cloudIds = Array.from(host.querySelectorAll('[data-test-prep-pack-id]')).map((el) => el.getAttribute('data-test-prep-pack-id'));
    expect(cloudIds.length).toBeGreaterThanOrEqual(2);
    expect(cloudIds.every((id) => /^(?:aws-|azure-)/i.test(id))).toBe(true);
    await click(host.querySelector('[data-test-prep-workforce-track="project-business"]'));
    const pmIds = Array.from(host.querySelectorAll('[data-test-prep-pack-id]')).map((el) => el.getAttribute('data-test-prep-pack-id'));
    expect(pmIds.length).toBeGreaterThanOrEqual(1);
    expect(pmIds.every((id) => /^(?:pmi-|workplace-)/i.test(id))).toBe(true);
    await click(host.querySelector('[data-test-prep-workforce-track="healthcare-clinical"]'));
    const healthIds = Array.from(host.querySelectorAll('[data-test-prep-pack-id]')).map((el) => el.getAttribute('data-test-prep-pack-id'));
    expect(healthIds.length).toBeGreaterThanOrEqual(2);
    expect(healthIds.every((id) => /^(?:nclex-|teas-|nremt-)/i.test(id))).toBe(true);
    await click(host.querySelector('[data-test-prep-workforce-track="all"]'));
    expect(host.querySelectorAll('[data-test-prep-pack-id]').length).toBe(wfIds.length);
    await click(host.querySelector('[data-test-prep-catalog-category="all"]'));
    expect(host.querySelector('[data-test-prep-workforce-track-filter="true"]')).toBeFalsy();
  }, 30_000);

  it('supports Wave-45 Audience-First Explore Pathways, Collapsible Grouped Shelves, and Educator Sub-Track Pills', async () => {
    const wave45Manifest = JSON.parse(fs.readFileSync(resolve(process.cwd(), 'test_prep/pack_manifest.json'), 'utf8'));
    const existingIds = new Set(wave45Manifest.entries.map((e) => e.id));
    const syntheticHealthcare = [
      {
        id: 'nclex-rn-foundation-pilot',
        title: 'NCLEX-RN Next Generation (NGN) Independent Foundation Pilot',
        shortTitle: 'NCLEX-RN NGN',
        description: 'Unofficial NCLEX-RN clinical judgment practice pack.',
        portfolioCategories: ['workforce-vocational'],
        visibility: 'internal',
        itemCount: 240,
        url: './test_prep/nclex_rn_foundation_pilot.json',
      },
      {
        id: 'teas-7-foundation-pilot',
        title: 'ATI TEAS 7 Independent Foundation Pilot',
        shortTitle: 'ATI TEAS 7',
        description: 'Unofficial ATI TEAS 7 practice pack.',
        portfolioCategories: ['workforce-vocational'],
        visibility: 'internal',
        itemCount: 220,
        url: './test_prep/teas_7_foundation_pilot.json',
      },
      {
        id: 'nremt-emt-foundation-pilot',
        title: 'NREMT EMT-Basic Independent Foundation Pilot',
        shortTitle: 'NREMT EMT-Basic',
        description: 'Unofficial NREMT EMT-Basic practice pack.',
        portfolioCategories: ['workforce-vocational'],
        visibility: 'internal',
        itemCount: 220,
        url: './test_prep/nremt_emt_foundation_pilot.json',
      },
    ].filter((e) => !existingIds.has(e.id));
    const entries = [...baseManifest.entries, ...syntheticHealthcare];
    const allIds = entries.map((e) => e.id);
    const manifestBytes = Buffer.from(JSON.stringify({
      schemaVersion: 1,
      catalogVersion: 'smoke-wave-45-audience-grouping',
      categories: baseManifest.categories,
      entries,
    }), 'utf8');
    global.fetch = window.fetch = vi.fn(async (url) => {
      if (String(url || '').includes('pack_manifest.json')) return responseBytes(manifestBytes);
      return responseBytes(Buffer.from('{}'), 404);
    });
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    await act(async () => {
      root.render(React.createElement(Component, {
        isOpen: true,
        onClose: () => {},
        internalQaMode: true,
        internalQaPackIds: allIds,
      }));
    });

    // 1. Audience Pathway strip + Default Collapsible Grouped View
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-audience-pathways="true"]')), 'Wave-45 Audience Pathway Strip');
    const pathwayBtns = Array.from(host.querySelectorAll('[data-test-prep-audience-pathway]'));
    expect(pathwayBtns.length).toBe(6);
    expect(host.querySelector('[data-test-prep-active-audience-banner="true"]')).toBeFalsy();

    // Default grouped shelves (all open)
    expect(host.querySelector('[data-test-prep-explore-grouped-view="true"]')).toBeTruthy();
    const shelves = Array.from(host.querySelectorAll('[data-test-prep-explore-section]'));
    expect(shelves.length).toBeGreaterThanOrEqual(6);
    expect(shelves.every((el) => el.open === true)).toBe(true);

    // Collapse all / Expand all toggle
    const toggleAllBtn = host.querySelector('[data-test-prep-explore-toggle-all-sections="true"]');
    expect(toggleAllBtn).toBeTruthy();
    await click(toggleAllBtn);
    expect(Array.from(host.querySelectorAll('[data-test-prep-explore-section]')).every((el) => el.open === false)).toBe(true);
    await click(host.querySelector('[data-test-prep-explore-toggle-all-sections="true"]'));
    expect(Array.from(host.querySelectorAll('[data-test-prep-explore-section]')).every((el) => el.open === true)).toBe(true);

    // Grouped / Flat list toggle
    const viewToggleBtn = host.querySelector('[data-test-prep-explore-view-toggle="true"]');
    expect(viewToggleBtn).toBeTruthy();
    await click(viewToggleBtn);
    expect(host.querySelector('[data-test-prep-explore-grouped-view="true"]')).toBeFalsy();
    await click(host.querySelector('[data-test-prep-explore-view-toggle="true"]'));
    expect(host.querySelector('[data-test-prep-explore-grouped-view="true"]')).toBeTruthy();

    // 2. One-click Healthcare & Clinical pathway scoping + active banner + Wave-46 Pin as default + All audiences reset
    try {
      await click(host.querySelector('[data-test-prep-audience-pathway="healthcare-clinical"]'));
      expect(host.querySelector('[data-test-prep-audience-pathway="healthcare-clinical"]').getAttribute('aria-pressed')).toBe('true');
      expect(host.querySelector('[data-test-prep-active-audience-banner="true"]').textContent).toContain('Healthcare & Clinical Licensure');
      expect(host.querySelector('[data-test-prep-explore-grouped-view="true"]')).toBeFalsy();
      const healthCards = Array.from(host.querySelectorAll('[data-test-prep-pack-id]')).map((el) => el.getAttribute('data-test-prep-pack-id'));
      expect(healthCards.length).toBe(3);
      expect(healthCards.every((id) => /^(?:nclex-|teas-|nremt-)/i.test(id))).toBe(true);

      // Wave-46 Pin as default persists to localStorage and opens directly into pinned audience on fresh mount
      const pinBtn = host.querySelector('[data-test-prep-audience-pin="true"]');
      expect(pinBtn).toBeTruthy();
      expect(pinBtn.getAttribute('aria-pressed')).toBe('false');
      await click(pinBtn);
      expect(host.querySelector('[data-test-prep-audience-pin="true"]').getAttribute('aria-pressed')).toBe('true');
      expect(localStorage.getItem('alloflow_test_prep_pinned_audience_v1')).toBe('healthcare-clinical');

      // Re-mount cleanly to verify returning learner opens straight into pinned audience
      await act(async () => { root.unmount(); });
      root = ReactDOMClient.createRoot(host);
      await act(async () => {
        root.render(React.createElement(Component, {
          isOpen: true,
          onClose: () => {},
          internalQaMode: true,
          internalQaPackIds: allIds,
        }));
      });
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-active-audience-banner="true"]')), 'Wave-46 pinned audience auto-loaded');
      expect(host.querySelector('[data-test-prep-active-audience-banner="true"]').textContent).toContain('Healthcare & Clinical Licensure');
      expect(host.querySelector('[data-test-prep-audience-pin="true"]').getAttribute('aria-pressed')).toBe('true');
      // Unpin cleanly so localStorage stays clean
      await click(host.querySelector('[data-test-prep-audience-pin="true"]'));
      expect(localStorage.getItem('alloflow_test_prep_pinned_audience_v1')).toBeNull();
    } finally {
      localStorage.removeItem('alloflow_test_prep_pinned_audience_v1');
    }

    // Reset filters resets active audience pathway cleanly
    await click(host.querySelector('[data-test-prep-explore-reset-filters="true"]'));
    expect(host.querySelector('[data-test-prep-active-audience-banner="true"]')).toBeFalsy();
    expect(host.querySelector('[data-test-prep-explore-grouped-view="true"]')).toBeTruthy();

    // 3. Educators & School Specialists pathway + Educator & Psych sub-track pills
    await click(host.querySelector('[data-test-prep-audience-pathway="educators-school"]'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-professional-track-filter="true"]')), 'Wave-45 Educator sub-track filter');
    const eduTracks = Array.from(host.querySelectorAll('[data-test-prep-professional-track]'));
    expect(eduTracks.length).toBe(5);
    expect(eduTracks.every((p) => /\(\d+\)/.test(p.textContent || ''))).toBe(true);

    await click(host.querySelector('[data-test-prep-professional-track="special-education"]'));
    const spedIds = Array.from(host.querySelectorAll('[data-test-prep-pack-id]')).map((el) => el.getAttribute('data-test-prep-pack-id'));
    expect(spedIds.length).toBeGreaterThanOrEqual(4);
    expect(spedIds.every((id) => /(?:5322|5355|5372|5383|5547|5692)/i.test(id))).toBe(true);

    await click(host.querySelector('[data-test-prep-professional-track="plt-pedagogy"]'));
    const pltIds = Array.from(host.querySelectorAll('[data-test-prep-pack-id]')).map((el) => el.getAttribute('data-test-prep-pack-id'));
    expect(pltIds.length).toBeGreaterThanOrEqual(2);
    expect(pltIds.every((id) => /(?:5621|5622|5623|5624)/i.test(id))).toBe(true);

    await click(host.querySelector('[data-test-prep-professional-track="clinical-leadership"]'));
    const clinIds = Array.from(host.querySelectorAll('[data-test-prep-pack-id]')).map((el) => el.getAttribute('data-test-prep-pack-id'));
    expect(clinIds.length).toBeGreaterThanOrEqual(4);
    expect(clinIds.every((id) => /(?:5331|5343|5403|5412|5422|5312|eppp)/i.test(id))).toBe(true);

    // 4. All audiences reset restores grouped shelves, and sorting renders clean flat grid
    await click(host.querySelector('[data-test-prep-audience-reset="true"]'));
    expect(host.querySelector('[data-test-prep-explore-grouped-view="true"]')).toBeTruthy();
    const sortSelect = host.querySelector('[data-test-prep-catalog-sort="true"]');
    await act(async () => {
      sortSelect.value = 'az';
      sortSelect.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(host.querySelector('[data-test-prep-explore-grouped-view="true"]')).toBeFalsy();
  }, 30_000);

  it('runs zero-AI hands-free flashcards (flip, pre-reveal guard, rate, next card, stop) over browser speech', async () => {
    const spec = REPRESENTATIVE_PACKS[0];
    mountRealPack(spec);
    const spokenUtterances = [];
    const recognitionInstances = [];
    const origSynth = Object.getOwnPropertyDescriptor(window, 'speechSynthesis');
    const origUtt = Object.getOwnPropertyDescriptor(window, 'SpeechSynthesisUtterance');
    const origRec = Object.getOwnPropertyDescriptor(window, 'SpeechRecognition');
    const origAlloVoice = Object.getOwnPropertyDescriptor(window, 'AlloFlowVoice');
    Object.defineProperty(window, 'AlloFlowVoice', {
      configurable: true,
      writable: true,
      value: {
        acquireVoiceSession: () => ({ release: () => {}, update: () => {} }),
        getActiveVoiceSessionStatus: () => null,
      },
    });
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      writable: true,
      value: {
        cancel: () => {},
        speak: (u) => {
          spokenUtterances.push(u);
          if (u.onstart) u.onstart();
        },
      },
    });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      configurable: true,
      writable: true,
      value: function MockUtterance(text) {
        this.text = text;
        this.lang = '';
        this.rate = 1;
        this.onstart = null;
        this.onend = null;
        this.onerror = null;
      },
    });
    Object.defineProperty(window, 'SpeechRecognition', {
      configurable: true,
      writable: true,
      value: function MockRecognition() {
        this.start = () => { if (this.onstart) this.onstart(); };
        this.abort = () => {};
        this.stop = () => {};
        recognitionInstances.push(this);
      },
    });

    const finishSpeechAndWaitMic = async (prevRecCount) => {
      await waitUntil(() => spokenUtterances.length > 0, 'utterance spoken');
      const u = spokenUtterances[spokenUtterances.length - 1];
      await act(async () => {
        if (u.onend) u.onend();
        await new Promise((r) => setTimeout(r, 150));
      });
      await waitUntil(() => recognitionInstances.length > prevRecCount, 'mic restarted');
      return u.text;
    };
    const say = async (transcript) => {
      const prevRec = recognitionInstances.length;
      const prevUtt = spokenUtterances.length;
      const rec = recognitionInstances[recognitionInstances.length - 1];
      await act(async () => {
        rec.onresult({ results: [[{ transcript, confidence: 0.95 }]] });
        await new Promise((r) => setTimeout(r, 40));
      });
      await waitUntil(() => spokenUtterances.length > prevUtt, 'speech after ' + transcript);
      return finishSpeechAndWaitMic(prevRec);
    };

    try {
      host = document.createElement('div');
      document.body.appendChild(host);
      root = ReactDOMClient.createRoot(host);
      await act(async () => {
        root.render(React.createElement(Component, {
          isOpen: true,
          onClose: () => {},
          callTTS: null,
          callGemini: null,
          internalQaMode: true,
          internalQaPackIds: [spec.packId],
        }));
      });
      await waitUntil(() => Boolean(host.querySelector(`[data-test-prep-pack-id="${spec.packId}"]`)), 'EPPP pack card');
      await click(host.querySelector(`[data-test-prep-pack-id="${spec.packId}"] button`));
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-tab="library"]')), 'Learning library tab');
      await click(host.querySelector('[data-test-prep-tab="library"]'));
      await waitUntil(() => Boolean(findButton('Flashcards')), 'Flashcards tab');
      await click(findButton('Flashcards'));
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-flashcard-hands-free="true"]')), 'Hands-free flashcards button');

      await click(host.querySelector('[data-test-prep-flashcard-hands-free="true"]'));
      const firstPrompt = await finishSpeechAndWaitMic(0);
      expect(firstPrompt).toMatch(/^Flashcard prompt\./);
      const panel = host.querySelector('[data-test-prep-flashcard-hands-free-panel="true"]');
      expect(panel).toBeTruthy();
      expect(panel.textContent).not.toMatch(/\bAI\b|clarification/i);

      // Zero-AI 1-click speed controls (+ -> 110%, reset -> 100%) inside Flashcards Hands-Free panel
      await click(panel.querySelector('[data-test-prep-flashcard-rate-faster="true"]'));
      expect(panel.textContent).toContain('110% speed');
      await click(panel.querySelector('[data-test-prep-flashcard-rate-reset="true"]'));
      expect(panel.textContent).toContain('100% speed');

      const preFlipGuard = await say('know it');
      expect(preFlipGuard).toContain('Say flip to hear the answer first');

      const flippedAnswer = await say('flip');
      expect(flippedAnswer).toMatch(/^Flashcard answer\./);

      const nextPrompt = await say('know it');
      expect(nextPrompt).toMatch(/^Flashcard prompt\./);
      expect(host.textContent).toContain('1 marked Know');

      // Wave-17 Hands-Free Flashcards voice "status", "shuffle", and "default order"
      const statusSpoken = await say('status');
      expect(statusSpoken).toMatch(/^Card \d+ of \d+/);
      expect(statusSpoken).toContain('1 marked know');
      const shuffledPrompt = await say('shuffle');
      expect(shuffledPrompt).toMatch(/^Flashcard prompt\./);
      expect(host.textContent).toContain('· shuffled');
      const unshuffledPrompt = await say('default order');
      expect(unshuffledPrompt).toMatch(/^Flashcard prompt\./);
      expect(host.textContent).not.toContain('· shuffled');

      const rec = recognitionInstances[recognitionInstances.length - 1];
      await act(async () => {
        rec.onresult({ results: [[{ transcript: 'stop hands free', confidence: 0.95 }]] });
        await new Promise((r) => setTimeout(r, 40));
      });
      expect(host.querySelector('[data-test-prep-flashcard-hands-free-panel="true"]')).toBeNull();

      // Switch to Practice in zero-AI hands-free mode and verify voice "read reference" / "hide reference"
      await click(host.querySelector('[data-test-prep-tab="practice"]'));
      await waitUntil(() => Boolean(findButton('Start')), 'Practice start button');
      await click(findButton('Start'));
      await waitUntil(() => Boolean(findButton('Hands-free mode')), 'Practice hands-free button');
      const prevRecBeforePractice = recognitionInstances.length;
      const prevUttBeforePractice = spokenUtterances.length;
      await click(findButton('Hands-free mode'));
      await waitUntil(() => spokenUtterances.length > prevUttBeforePractice, 'Practice hands-free opening speech');
      await finishSpeechAndWaitMic(prevRecBeforePractice);

      expect(host.querySelector('#test-prep-practice-reference-drawer')).toBeFalsy();
      const refSpoken = await say('read reference');
      expect(refSpoken).toMatch(/^Reference aid\./);
      expect(refSpoken).not.toMatch(/\bAI\b|clarification/i);
      expect(host.querySelector('#test-prep-practice-reference-drawer')).toBeTruthy();

      const hideSpoken = await say('hide reference');
      expect(hideSpoken).toContain('Reference aid hidden.');
      expect(host.querySelector('#test-prep-practice-reference-drawer')).toBeFalsy();

      const rec2 = recognitionInstances[recognitionInstances.length - 1];
      await act(async () => {
        rec2.onresult({ results: [[{ transcript: 'stop hands free', confidence: 0.95 }]] });
        await new Promise((r) => setTimeout(r, 40));
      });
    } finally {
      if (origSynth) Object.defineProperty(window, 'speechSynthesis', origSynth); else delete window.speechSynthesis;
      if (origUtt) Object.defineProperty(window, 'SpeechSynthesisUtterance', origUtt); else delete window.SpeechSynthesisUtterance;
      if (origRec) Object.defineProperty(window, 'SpeechRecognition', origRec); else delete window.SpeechRecognition;
      if (origAlloVoice) Object.defineProperty(window, 'AlloFlowVoice', origAlloVoice); else delete window.AlloFlowVoice;
    }
  }, 60_000);

  it('supports Wave-47 Unofficial AP Score Band Estimator, Results domain filter, Workshop rubric reset, and Glossary copy visible terms', async () => {
    const apSpec = REPRESENTATIVE_PACKS[1];
    const { packData: apPack, libData: apLib, stubEntry: apEntry } = mountRealPack(apSpec);
    const q1 = apPack.items[0];
    const q2 = apPack.items.find((it) => it.domainId && it.domainId !== q1.domainId);
    expect(q1 && q2).toBeTruthy();
    const apNorm = Hub.normalizePack(apPack);
    const apId = Hub.resolvePackContentIdentity(apNorm, apEntry);
    localStorage.setItem('alloflow_test_prep_progress_v1', JSON.stringify({
      attempts: [{
        id: 'wave47-ap-seed',
        packId: apSpec.packId,
        packVersion: apId.packVersion,
        packContentFingerprint: apId.packContentFingerprint,
        completedAt: Date.now() - 60_000,
        correct: 0,
        total: 2,
        percent: 0,
        mode: 'standard',
        label: 'Wave 47 AP seed',
        itemIds: [q1.id, q2.id],
        itemResults: {
          [q1.id]: { correct: false, selectedIndex: (q1.answerIndex + 1) % 4 },
          [q2.id]: { correct: false, selectedIndex: (q2.answerIndex + 1) % 4 },
        },
        byDomain: {
          [q1.domainId]: { correct: 0, total: 1 },
          [q2.domainId]: { correct: 0, total: 1 },
        },
      }],
    }));

    const wave47Toasts = [];
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    await act(async () => {
      root.render(React.createElement(Component, {
        isOpen: true,
        onClose: () => {},
        addToast: (msg) => { wave47Toasts.push(String(msg || '')); },
        internalQaMode: true,
        internalQaPackIds: [apSpec.packId],
      }));
    });
    await waitUntil(() => Boolean(host.querySelector(`[data-test-prep-pack-id="${apSpec.packId}"]`)), 'AP Calc AB pack card');
    await click(host.querySelector(`[data-test-prep-pack-id="${apSpec.packId}"] button`));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-tab="progress"]')), 'Progress tab');
    await click(host.querySelector('[data-test-prep-tab="progress"]'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-drill-missed="all"]')), 'Drill missed items button');
    await click(host.querySelector('[data-test-prep-drill-missed="all"]'));
    await waitUntil(() => Boolean(host.querySelector('input[type="radio"]')), 'AP Q1 radios');

    // Answer Q1 correctly, Q2 incorrectly -> 50% -> Unofficial AP Band 3 across 2 domains
    const pickChoiceByText = async (choiceText) => {
      const radios = Array.from(host.querySelectorAll('input[type="radio"]'));
      const idx = radios.findIndex((r) => r.closest('label') && r.closest('label').textContent.includes(choiceText));
      await click(radios[idx >= 0 ? idx : 0]);
    };
    await pickChoiceByText(q1.choices[q1.answerIndex]);
    await click(findButton('Check answer'));
    await waitUntil(() => Boolean(findButton('Next question')), 'Next question button');
    await click(findButton('Next question'));
    await waitUntil(() => host.textContent.includes('Question 2 of 2'), 'Advanced to Q2');
    await pickChoiceByText(q2.choices[(q2.answerIndex + 1) % 4]);
    await click(findButton('Check answer'));
    await waitUntil(() => Boolean(findButton('Finish practice')), 'Finish practice button');
    await click(findButton('Finish practice'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-result-missed-review="true"]')), 'AP practice results');

    // 1. Unofficial AP Practice Score Band Estimator visible on AP pack
    const apBandEl = host.querySelector('[data-test-prep-ap-score-band="true"]');
    expect(apBandEl).toBeTruthy();
    expect(apBandEl.getAttribute('data-test-prep-ap-band')).toBe('3');
    expect(apBandEl.textContent).toContain('Estimated practice band: 3');
    expect(apBandEl.textContent).toContain('Unofficial MCQ guide');

    // 2. Practice Results Review by domain filter working alongside Incorrect only
    const domainSel = host.querySelector('[data-test-prep-results-domain-filter="true"]');
    expect(domainSel).toBeTruthy();
    expect(domainSel.options.length).toBe(3);
    expect(host.querySelectorAll('[data-test-prep-result-item]').length).toBe(2);
    const setSelectVal = (sel, val) => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
      setter.call(sel, val);
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    };
    await act(async () => { setSelectVal(domainSel, q1.domainId); });
    expect(host.querySelectorAll('[data-test-prep-result-item]').length).toBe(1);
    expect(host.querySelector('[data-test-prep-result-item]').getAttribute('data-test-prep-result-item')).toBe(q1.id);
    await click(host.querySelector('[data-test-prep-results-incorrect-only="true"]'));
    expect(host.querySelectorAll('[data-test-prep-result-item]').length).toBe(0);
    expect(host.textContent).toContain('No questions match the current review filters.');
    await act(async () => { setSelectVal(host.querySelector('[data-test-prep-results-domain-filter="true"]'), q2.domainId); });
    expect(host.querySelectorAll('[data-test-prep-result-item]').length).toBe(1);
    expect(host.querySelector('[data-test-prep-result-item]').getAttribute('data-test-prep-result-item')).toBe(q2.id);
    await act(async () => { setSelectVal(host.querySelector('[data-test-prep-results-domain-filter="true"]'), 'all'); });
    await click(host.querySelector('[data-test-prep-results-incorrect-only="true"]'));
    expect(host.querySelectorAll('[data-test-prep-result-item]').length).toBe(2);

    // 3. Workshop Rubric Self-Check Reset checks button
    await click(host.querySelector('[data-test-prep-tab="library"]'));
    await waitUntil(() => Boolean(findButton(apLib.workshopLabel || 'Written-response workshops')), 'Workshops tab');
    await click(findButton(apLib.workshopLabel || 'Written-response workshops'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-workshop-rubric-check="true"]')), 'Workshop rubric checkboxes');
    expect(host.querySelector('[data-test-prep-workshop-rubric-reset="true"]')).toBeFalsy();
    await click(host.querySelector('[data-test-prep-workshop-rubric-check="true"]'));
    expect(host.querySelector('[data-test-prep-workshop-rubric-score="true"]').textContent).toMatch(/^Self-check: 1 \/ \d+ criteria met$/);
    const resetRubricBtn = host.querySelector('[data-test-prep-workshop-rubric-reset="true"]');
    expect(resetRubricBtn).toBeTruthy();
    await click(resetRubricBtn);
    expect(host.querySelector('[data-test-prep-workshop-rubric-score="true"]').textContent).toMatch(/^Self-check: 0 \/ \d+ criteria met$/);
    expect(host.querySelector('[data-test-prep-workshop-rubric-reset="true"]')).toBeFalsy();
    expect(wave47Toasts).toContain('Rubric self-checks cleared.');

    // 4. Glossary Copy visible terms button
    await click(findButton('Glossary'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-glossary-copy-all="true"]')), 'Glossary Copy visible terms button');
    await click(host.querySelector('[data-test-prep-glossary-sort="true"]'));
    const firstVisibleTerm = (host.querySelector('#native-glossary-results h6')?.textContent || '').trim();
    expect(firstVisibleTerm.length).toBeGreaterThan(0);
    {
      const copiedGlossary = [];
      const origClip = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: async (txt) => { copiedGlossary.push(txt); } },
      });
      try {
        await click(host.querySelector('[data-test-prep-glossary-copy-all="true"]'));
        await waitUntil(() => copiedGlossary.length === 1, 'Wave-47 Glossary Copy visible terms');
        expect(copiedGlossary[0]).toContain('# ');
        expect(copiedGlossary[0]).toContain(firstVisibleTerm);
        await waitUntil(() => wave47Toasts.includes('Glossary terms copied.'), 'Wave-47 Glossary terms copied toast');
      } finally {
        if (origClip) Object.defineProperty(navigator, 'clipboard', origClip);
        else delete navigator.clipboard;
      }
    }

    // 5. Non-AP pack (EPPP Part 1) must NEVER show AP Practice Score Band Estimator
    await act(async () => { root.unmount(); });
    root = null;
    host.remove();
    host = null;
    localStorage.clear();

    const epppSpec = REPRESENTATIVE_PACKS[0];
    const { packData: epppPack, stubEntry: epppEntry } = mountRealPack(epppSpec);
    const eq1 = epppPack.items[0];
    const epppNorm = Hub.normalizePack(epppPack);
    const epppId = Hub.resolvePackContentIdentity(epppNorm, epppEntry);
    localStorage.setItem('alloflow_test_prep_progress_v1', JSON.stringify({
      attempts: [{
        id: 'wave47-eppp-seed',
        packId: epppSpec.packId,
        packVersion: epppId.packVersion,
        packContentFingerprint: epppId.packContentFingerprint,
        completedAt: Date.now() - 60_000,
        correct: 0,
        total: 1,
        percent: 0,
        mode: 'standard',
        label: 'Wave 47 EPPP seed',
        itemIds: [eq1.id],
        itemResults: { [eq1.id]: { correct: false, selectedIndex: (eq1.answerIndex + 1) % 4 } },
        byDomain: { [eq1.domainId]: { correct: 0, total: 1 } },
      }],
    }));
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    await act(async () => {
      root.render(React.createElement(Component, {
        isOpen: true,
        onClose: () => {},
        internalQaMode: true,
        internalQaPackIds: [epppSpec.packId],
      }));
    });
    await waitUntil(() => Boolean(host.querySelector(`[data-test-prep-pack-id="${epppSpec.packId}"]`)), 'EPPP pack card');
    await click(host.querySelector(`[data-test-prep-pack-id="${epppSpec.packId}"] button`));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-tab="progress"]')), 'EPPP Progress tab');
    await click(host.querySelector('[data-test-prep-tab="progress"]'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-drill-missed="all"]')), 'EPPP Drill missed');
    await click(host.querySelector('[data-test-prep-drill-missed="all"]'));
    await waitUntil(() => Boolean(host.querySelector('input[type="radio"]')), 'EPPP Q1 radio');
    await click(host.querySelector('input[type="radio"]'));
    await click(findButton('Check answer'));
    await waitUntil(() => Boolean(findButton('Finish practice')), 'EPPP Finish practice');
    await click(findButton('Finish practice'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-result-copy="true"]')), 'EPPP practice results');
    expect(host.querySelector('[data-test-prep-ap-score-band="true"]')).toBeFalsy();
  }, 60_000);

  it('supports Wave-48 Progress weak-domains toggle and Copy visible buttons for Flashcards, Quick Reference, and Playbooks', async () => {
    const spec = REPRESENTATIVE_PACKS[0];
    const { packData, libData, stubEntry } = mountRealPack(spec);
    const d1Item = packData.items[0];
    const d2Item = packData.items.find((it) => it.domainId && it.domainId !== d1Item.domainId);
    expect(d1Item && d2Item).toBeTruthy();

    const norm = Hub.normalizePack(packData);
    const idMeta = Hub.resolvePackContentIdentity(norm, stubEntry);
    localStorage.setItem('alloflow_test_prep_progress_v1', JSON.stringify({
      attempts: [{
        id: 'wave48-seed-mixed',
        packId: spec.packId,
        packVersion: idMeta.packVersion,
        packContentFingerprint: idMeta.packContentFingerprint,
        completedAt: Date.now() - 60_000,
        correct: 1,
        total: 2,
        percent: 50,
        mode: 'standard',
        label: 'Wave 48 mixed domain seed',
        itemIds: [d1Item.id, d2Item.id],
        itemResults: {
          [d1Item.id]: { correct: true, selectedIndex: d1Item.answerIndex },
          [d2Item.id]: { correct: false, selectedIndex: (d2Item.answerIndex + 1) % 4 },
        },
        byDomain: {
          [d1Item.domainId]: { correct: 1, total: 1 },
          [d2Item.domainId]: { correct: 0, total: 1 },
        },
      }],
    }));

    const wave48Toasts = [];
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    await act(async () => {
      root.render(React.createElement(Component, {
        isOpen: true,
        onClose: () => {},
        addToast: (msg) => { wave48Toasts.push(String(msg || '')); },
        internalQaMode: true,
        internalQaPackIds: [spec.packId],
      }));
    });
    await waitUntil(() => Boolean(host.querySelector(`[data-test-prep-pack-id="${spec.packId}"]`)), 'EPPP pack card');
    await click(host.querySelector(`[data-test-prep-pack-id="${spec.packId}"] button`));

    // 1. Progress tab: Weak domains only (<80%) toggle
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-tab="progress"]')), 'Progress tab');
    await click(host.querySelector('[data-test-prep-tab="progress"]'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-progress-weak-only="true"]')), 'Wave-48 Weak domains only checkbox');
    expect(host.querySelectorAll('[data-test-prep-progress-practice-domain]').length).toBe(2);
    await click(host.querySelector('[data-test-prep-progress-weak-only="true"]'));
    const weakDomainBtns = Array.from(host.querySelectorAll('[data-test-prep-progress-practice-domain]'));
    expect(weakDomainBtns.length).toBe(1);
    expect(weakDomainBtns[0].getAttribute('data-test-prep-progress-practice-domain')).toBe(d2Item.domainId);
    await click(host.querySelector('[data-test-prep-progress-weak-only="true"]'));
    expect(host.querySelectorAll('[data-test-prep-progress-practice-domain]').length).toBe(2);

    // 2. Learning Library: Flashcards Copy visible deck, Quick Reference Copy visible cards, Playbooks Copy visible playbooks
    await click(host.querySelector('[data-test-prep-tab="library"]'));
    await waitUntil(() => Boolean(findButton('Flashcards')), 'Flashcards tab');

    const copiedTexts = [];
    const origClip = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async (txt) => { copiedTexts.push(txt); } },
    });
    try {
      await click(findButton('Flashcards'));
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-flashcards-copy-deck="true"]')), 'Wave-48 Flashcards Copy visible deck');
      await click(host.querySelector('[data-test-prep-flashcards-copy-deck="true"]'));
      await waitUntil(() => copiedTexts.length === 1, 'Copied flashcard deck');
      expect(copiedTexts[0]).toContain('Flashcard Study Deck');
      expect(copiedTexts[0]).toContain('**Answer:**');
      expect(copiedTexts[0]).toContain('_Mastery:');
      await waitUntil(() => wave48Toasts.includes('Flashcard deck copied.'), 'Flashcard deck copied toast');

      await click(findButton('Quick reference'));
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-quickref-copy-all="true"]')), 'Wave-48 Quick Reference Copy visible cards');
      await click(host.querySelector('[data-test-prep-quickref-copy-all="true"]'));
      await waitUntil(() => copiedTexts.length === 2, 'Copied quick reference cards');
      expect(copiedTexts[1]).toContain('# ');
      expect(copiedTexts[1]).toContain(libData.quickReference[0].title);
      await waitUntil(() => wave48Toasts.includes('Quick reference copied.'), 'Quick reference copied toast');

      await click(findButton('Misconception playbooks'));
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-playbooks-copy-all="true"]')), 'Wave-48 Playbooks Copy visible playbooks');
      await click(host.querySelector('[data-test-prep-playbooks-copy-all="true"]'));
      await waitUntil(() => copiedTexts.length === 3, 'Copied misconception playbooks');
      expect(copiedTexts[2]).toContain('Misconception Playbooks');
      expect(copiedTexts[2]).toContain('### Repair stages');
      await waitUntil(() => wave48Toasts.includes('Playbooks copied.'), 'Playbooks copied toast');
    } finally {
      if (origClip) Object.defineProperty(navigator, 'clipboard', origClip);
      else delete navigator.clipboard;
    }

    // 3. Progress Weak domains only (<80%) empty-state note when all practiced domains >= 80%
    await act(async () => { root.unmount(); });
    root = null;
    host.remove();
    host = null;
    localStorage.setItem('alloflow_test_prep_progress_v1', JSON.stringify({
      attempts: [{
        id: 'wave48-seed-strong',
        packId: spec.packId,
        packVersion: idMeta.packVersion,
        packContentFingerprint: idMeta.packContentFingerprint,
        completedAt: Date.now() - 30_000,
        correct: 2,
        total: 2,
        percent: 100,
        mode: 'standard',
        label: 'Wave 48 strong domain seed',
        itemIds: [d1Item.id, d2Item.id],
        itemResults: {
          [d1Item.id]: { correct: true, selectedIndex: d1Item.answerIndex },
          [d2Item.id]: { correct: true, selectedIndex: d2Item.answerIndex },
        },
        byDomain: {
          [d1Item.domainId]: { correct: 1, total: 1 },
          [d2Item.domainId]: { correct: 1, total: 1 },
        },
      }],
    }));
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    await act(async () => {
      root.render(React.createElement(Component, {
        isOpen: true,
        onClose: () => {},
        internalQaMode: true,
        internalQaPackIds: [spec.packId],
      }));
    });
    await waitUntil(() => Boolean(host.querySelector(`[data-test-prep-pack-id="${spec.packId}"]`)), 'EPPP strong pack card');
    await click(host.querySelector(`[data-test-prep-pack-id="${spec.packId}"] button`));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-tab="progress"]')), 'EPPP strong Progress tab');
    await click(host.querySelector('[data-test-prep-tab="progress"]'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-progress-weak-only="true"]')), 'Strong Weak domains only checkbox');
    await click(host.querySelector('[data-test-prep-progress-weak-only="true"]'));
    expect(host.querySelector('[data-test-prep-progress-weak-empty="true"]')?.textContent).toContain('All practiced domains are at or above 80%.');
  }, 60_000);

  it('supports Wave-49 100% Study-Tab Visible Copy Parity across Memory Aids, Study Sessions, Spaced Review, and Diagrams', async () => {
    const spec = REPRESENTATIVE_PACKS[0];
    mountRealPack(spec);
    const wave49Toasts = [];
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    await act(async () => {
      root.render(React.createElement(Component, {
        isOpen: true,
        onClose: () => {},
        addToast: (msg) => { wave49Toasts.push(String(msg || '')); },
        internalQaMode: true,
        internalQaPackIds: [spec.packId],
      }));
    });
    await waitUntil(() => Boolean(host.querySelector(`[data-test-prep-pack-id="${spec.packId}"]`)), 'EPPP pack card');
    await click(host.querySelector(`[data-test-prep-pack-id="${spec.packId}"] button`));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-tab="library"]')), 'Learning library tab');
    await click(host.querySelector('[data-test-prep-tab="library"]'));
    await waitUntil(() => Boolean(findButton('Memory aids')), 'Memory aids mode button');

    const copied = [];
    const origClip = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async (txt) => { copied.push(txt); } },
    });
    try {
      // 1. Memory Aids: Copy visible aids
      await click(findButton('Memory aids'));
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-memory-aids-copy-all="true"]')), 'Wave-49 Copy visible aids button');
      await click(host.querySelector('[data-test-prep-memory-aids-copy-all="true"]'));
      await waitUntil(() => copied.length === 1, 'Copied visible memory aids');
      expect(copied[0]).toContain('Memory-Aid Study Sheet');
      await waitUntil(() => wave49Toasts.includes('Memory aids copied.'), 'Memory aids copied toast');

      // 2. Study Sessions: Copy visible sessions & Spaced Review: Copy review plan
      await click(findButton('Study sessions'));
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-sessions-copy-all="true"]')), 'Wave-49 Copy visible sessions button');
      await click(host.querySelector('[data-test-prep-sessions-copy-all="true"]'));
      await waitUntil(() => copied.length === 2, 'Copied visible study sessions');
      expect(copied[1]).toContain('Study Sessions');
      await waitUntil(() => wave49Toasts.includes('Study sessions copied.'), 'Study sessions copied toast');

      const spacedCopyBtn = host.querySelector('[data-test-prep-spaced-copy-plan="true"]');
      expect(spacedCopyBtn).toBeTruthy();
      await click(spacedCopyBtn);
      await waitUntil(() => copied.length === 3, 'Copied spaced review plan');
      expect(copied[2]).toContain('Spaced Review Plan');
      await waitUntil(() => wave49Toasts.includes('Spaced review plan copied.'), 'Spaced review plan copied toast');

      // 3. Diagrams browse tab: Copy visible diagrams
      await click(findButton('Diagrams'));
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-diagrams-copy-all="true"]')), 'Wave-49 Copy visible diagrams button');
      await click(host.querySelector('[data-test-prep-diagrams-copy-all="true"]'));
      await waitUntil(() => copied.length === 4, 'Copied visible diagrams');
      expect(copied[3]).toContain('Structured Study Diagrams');
      await waitUntil(() => wave49Toasts.includes('Diagrams copied.'), 'Diagrams copied toast');
    } finally {
      if (origClip) Object.defineProperty(navigator, 'clipboard', origClip);
      else delete navigator.clipboard;
    }
  }, 60_000);

  it('supports Milestone Wave-50 Copy full study guide, Active Practice Copy question (hidden in simulation), and Explore inline Clear search', async () => {
    const spec = REPRESENTATIVE_PACKS[2];
    const apSpec = REPRESENTATIVE_PACKS[1];
    const packRaw = fs.readFileSync(resolve(process.cwd(), 'test_prep', spec.packFile));
    const libRaw = fs.readFileSync(resolve(process.cwd(), 'test_prep', spec.libraryFile));
    const packData = JSON.parse(packRaw.toString('utf8'));
    const entry0 = baseManifest.entries.find((e) => e.id === spec.packId);
    expect(entry0).toBeTruthy();
    Hub.registerPack({
      ...packData,
      id: spec.packId,
      visibility: 'public',
      learningLibraryUrl: `./test_prep/${spec.libraryFile}`,
    });
    const extraEntries = baseManifest.entries.slice(0, 6).filter((e) => e.id !== spec.packId && e.id !== apSpec.packId);
    const apEntry = baseManifest.entries.find((e) => e.id === apSpec.packId);
    const allEntries = [
      { ...entry0, loadMode: 'bundled', sha256: '', learningLibraryUrl: `./test_prep/${spec.libraryFile}`, learningLibrarySha256: sha256(libRaw) },
      ...(apEntry ? [apEntry] : []),
      ...extraEntries,
    ];
    const manifestBytes = Buffer.from(JSON.stringify({
      schemaVersion: 1,
      catalogVersion: 'smoke-wave50',
      categories: baseManifest.categories,
      entries: allEntries,
    }), 'utf8');
    global.fetch = window.fetch = vi.fn(async (url) => {
      const u = String(url || '');
      if (u.includes('pack_manifest.json')) return responseBytes(manifestBytes);
      if (u.includes(spec.libraryFile)) return responseBytes(libRaw);
      if (u.includes(spec.packFile)) return responseBytes(packRaw);
      return responseBytes(Buffer.from('{}'), 404);
    });

    const wave50Toasts = [];
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    await act(async () => {
      root.render(React.createElement(Component, {
        isOpen: true,
        onClose: () => {},
        addToast: (msg) => { wave50Toasts.push(String(msg || '')); },
        internalQaMode: true,
        internalQaPackIds: allEntries.map((e) => e.id),
      }));
    });
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-catalog-search="true"]')), 'Explore search input');

    // 1. Explore inline Clear search clears search text while preserving active Audience Pathway
    const eduPathwayBtn = host.querySelector('[data-test-prep-audience-pathway="educators-school"]');
    expect(eduPathwayBtn).toBeTruthy();
    await click(eduPathwayBtn);
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-active-audience-banner="true"]')), 'Active audience banner');
    expect(host.querySelector('[data-test-prep-catalog-search-clear="true"]')).toBeFalsy();
    const searchInput = host.querySelector('[data-test-prep-catalog-search="true"]');
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(searchInput, 'EPPP');
      searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const clearSearchBtn = host.querySelector('[data-test-prep-catalog-search-clear="true"]');
    expect(clearSearchBtn).toBeTruthy();
    await click(clearSearchBtn);
    expect(host.querySelector('[data-test-prep-catalog-search="true"]').value).toBe('');
    expect(host.querySelector('[data-test-prep-catalog-search-clear="true"]')).toBeFalsy();
    expect(host.querySelector('[data-test-prep-active-audience-banner="true"]')).toBeTruthy();
    expect(wave50Toasts).toContain('Search cleared.');

    // Open EPPP pack for Learning Library & Active Practice checks
    await click(host.querySelector(`[data-test-prep-pack-id="${spec.packId}"] button`));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-tab="library"]')), 'Learning library tab');

    const copied = [];
    const origClip = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async (txt) => { copied.push(txt); } },
    });
    try {
      // 2. Learning Library Copy full study guide
      await click(host.querySelector('[data-test-prep-tab="library"]'));
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-library-copy-all-md="true"]')), 'Wave-50 Copy full study guide button');
      await click(host.querySelector('[data-test-prep-library-copy-all-md="true"]'));
      await waitUntil(() => copied.length === 1, 'Copied full study guide');
      expect(copied[0]).toContain('Full Study Guide');
      expect(copied[0]).toContain('## Chapters Outline');
      expect(copied[0]).toContain('## Glossary');
      await waitUntil(() => wave50Toasts.includes('Full study guide copied.'), 'Full study guide copied toast');

      // 3. Active Practice Copy question (present in untimed practice, hidden in timed simulation)
      await click(host.querySelector('[data-test-prep-tab="practice"]'));
      await waitUntil(() => Boolean(findButton('Start')), 'Practice start button');
      await click(findButton('Start'));
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-practice-copy-question="true"]')), 'Wave-50 Copy question button');
      await click(host.querySelector('[data-test-prep-practice-copy-question="true"]'));
      await waitUntil(() => copied.length === 2, 'Copied active practice question');
      expect(copied[1]).toContain('Question 1 of');
      expect(copied[1]).toContain('A. ');
      expect(copied[1]).toContain('B. ');
      await waitUntil(() => wave50Toasts.includes('Question copied.'), 'Question copied toast');

      // Switch to timed simulation -> Copy question must be hidden
      await click(findButton('Practice options'));
      await waitUntil(() => Boolean(findButton('Start timed simulation')), 'Start timed simulation button');
      await click(findButton('Start timed simulation'));
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-practice-toggle-timer="true"]')), 'Active timed simulation');
      expect(host.querySelector('[data-test-prep-practice-copy-question="true"]')).toBeFalsy();
    } finally {
      if (origClip) Object.defineProperty(navigator, 'clipboard', origClip);
      else delete navigator.clipboard;
    }
  }, 60_000);

  it('supports Wave-51 Admissions Scaled-Score Band (SAT/MCAT only, absent on AP/EPPP), Results Saved-only filter, Chapter Section Search, and Practice Setup Bank Sort', async () => {
    const satPackRaw = fs.readFileSync(resolve(process.cwd(), 'test_prep', 'digital_sat_foundation_pilot.json'));
    const satLibRaw = fs.readFileSync(resolve(process.cwd(), 'test_prep', 'digital_sat_foundation_pilot_learning_library.json'));
    const satPackData = JSON.parse(satPackRaw.toString('utf8'));
    const mcatPackRaw = fs.readFileSync(resolve(process.cwd(), 'test_prep', 'mcat_foundation_pilot.json'));
    const mcatLibRaw = fs.readFileSync(resolve(process.cwd(), 'test_prep', 'mcat_foundation_pilot_learning_library.json'));
    const mcatPackData = JSON.parse(mcatPackRaw.toString('utf8'));
    const apSpec = REPRESENTATIVE_PACKS[1];
    const apPackRaw = fs.readFileSync(resolve(process.cwd(), 'test_prep', apSpec.packFile));
    const apLibRaw = fs.readFileSync(resolve(process.cwd(), 'test_prep', apSpec.libraryFile));
    const apPackData = JSON.parse(apPackRaw.toString('utf8'));
    const epppSpec = REPRESENTATIVE_PACKS[2];
    const epppPackRaw = fs.readFileSync(resolve(process.cwd(), 'test_prep', epppSpec.packFile));
    const epppLibRaw = fs.readFileSync(resolve(process.cwd(), 'test_prep', epppSpec.libraryFile));
    const epppPackData = JSON.parse(epppPackRaw.toString('utf8'));

    const satEntry = baseManifest.entries.find((e) => e.id === 'digital-sat-foundation-pilot');
    const mcatEntry = baseManifest.entries.find((e) => e.id === 'mcat-foundation-pilot');
    const apEntry = baseManifest.entries.find((e) => e.id === apSpec.packId);
    const epppEntry = baseManifest.entries.find((e) => e.id === epppSpec.packId);
    expect(satEntry && mcatEntry && apEntry && epppEntry).toBeTruthy();

    Hub.registerPack({ ...satPackData, id: 'digital-sat-foundation-pilot', visibility: satPackData.visibility || satEntry.visibility || 'public', learningLibraryUrl: './test_prep/digital_sat_foundation_pilot_learning_library.json' });
    Hub.registerPack({ ...mcatPackData, id: 'mcat-foundation-pilot', visibility: mcatPackData.visibility || mcatEntry.visibility || 'public', learningLibraryUrl: './test_prep/mcat_foundation_pilot_learning_library.json' });
    Hub.registerPack({ ...apPackData, id: apSpec.packId, visibility: apPackData.visibility || apEntry.visibility || 'public', learningLibraryUrl: `./test_prep/${apSpec.libraryFile}` });
    Hub.registerPack({ ...epppPackData, id: epppSpec.packId, visibility: epppPackData.visibility || epppEntry.visibility || 'public', learningLibraryUrl: `./test_prep/${epppSpec.libraryFile}` });

    const allEntries = [
      { ...satEntry, loadMode: 'bundled', sha256: '', learningLibraryUrl: './test_prep/digital_sat_foundation_pilot_learning_library.json', learningLibrarySha256: sha256(satLibRaw) },
      { ...mcatEntry, loadMode: 'bundled', sha256: '', learningLibraryUrl: './test_prep/mcat_foundation_pilot_learning_library.json', learningLibrarySha256: sha256(mcatLibRaw) },
      { ...apEntry, loadMode: 'bundled', sha256: '', learningLibraryUrl: `./test_prep/${apSpec.libraryFile}`, learningLibrarySha256: sha256(apLibRaw) },
      { ...epppEntry, loadMode: 'bundled', sha256: '', learningLibraryUrl: `./test_prep/${epppSpec.libraryFile}`, learningLibrarySha256: sha256(epppLibRaw) },
    ];
    const manifestBytes = Buffer.from(JSON.stringify({
      schemaVersion: 1,
      catalogVersion: 'smoke-wave51',
      categories: baseManifest.categories,
      entries: allEntries,
    }), 'utf8');

    global.fetch = window.fetch = vi.fn(async (url) => {
      const u = String(url || '');
      if (u.includes('pack_manifest.json')) return responseBytes(manifestBytes);
      if (u.includes('digital_sat_foundation_pilot_learning_library.json')) return responseBytes(satLibRaw);
      if (u.includes('mcat_foundation_pilot_learning_library.json')) return responseBytes(mcatLibRaw);
      if (u.includes(apSpec.libraryFile)) return responseBytes(apLibRaw);
      if (u.includes(epppSpec.libraryFile)) return responseBytes(epppLibRaw);
      return responseBytes(Buffer.from('{}'), 404);
    });

    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    await act(async () => {
      root.render(React.createElement(Component, {
        isOpen: true,
        onClose: () => {},
        addToast: () => {},
        internalQaMode: true,
        internalQaPackIds: allEntries.map((e) => e.id),
      }));
    });

    const openPack = async (packId) => {
      const exploreTab = host.querySelector('[data-test-prep-tab="explore"]');
      if (exploreTab) await click(exploreTab);
      await waitUntil(() => Boolean(host.querySelector(`[data-test-prep-pack-id="${packId}"] button`)), `Pack card ${packId}`);
      await click(host.querySelector(`[data-test-prep-pack-id="${packId}"] button`));
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-tab="practice"]')), `Practice tab for ${packId}`);
    };

    const completeOneQuestionCustomQuiz = async () => {
      await click(host.querySelector('[data-test-prep-tab="practice"]'));
      await waitUntil(() => Boolean(host.querySelector('input[aria-label="Custom quiz question count"]')), 'Custom quiz length input');
      const lenInput = host.querySelector('input[aria-label="Custom quiz question count"]');
      await act(async () => {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        setter.call(lenInput, '1');
        lenInput.dispatchEvent(new Event('input', { bubbles: true }));
      });
      await waitUntil(() => Boolean(findButton('Start custom quiz')), 'Start custom quiz button');
      await click(findButton('Start custom quiz'));
      await waitUntil(() => Boolean(host.querySelector('input[type="radio"]')), 'Custom quiz Q1 radio');
      await click(host.querySelector('input[type="radio"]'));
      await click(findButton('Check answer'));
      await waitUntil(() => Boolean(findButton('Finish practice')), 'Custom quiz Finish practice');
      await click(findButton('Finish practice'));
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-result-copy="true"]')), 'Practice results view');
    };

    // 1. Digital SAT: Chapter Section Search + Practice Setup Bank Sort + Admissions Score Band (400-1600) + Results Saved-only filter
    await openPack('digital-sat-foundation-pilot');
    await click(host.querySelector('[data-test-prep-tab="library"]'));
    await waitUntil(() => Boolean(findButton('Chapters')), 'Chapters mode button');
    await click(findButton('Chapters'));
    await waitUntil(() => Boolean(findButton('Open chapter') || findButton('Read chapter')), 'Open chapter button');
    await click(findButton('Open chapter') || findButton('Read chapter'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-chapter-sections-search="true"]')), 'Wave-51 Chapter sections search input');
    const secCountAll = host.querySelectorAll('[data-test-prep-chapter-section]').length;
    expect(secCountAll).toBeGreaterThanOrEqual(3);
    const secInput = host.querySelector('[data-test-prep-chapter-sections-search="true"]');
    const firstSecTitle = host.querySelector('[data-test-prep-chapter-section] h6')?.textContent?.trim() || '';
    const uniqueWord = firstSecTitle.split(/\s+/).find((w) => w.length >= 6) || firstSecTitle;
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(secInput, uniqueWord);
      secInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const secCountFiltered = host.querySelectorAll('[data-test-prep-chapter-section]').length;
    expect(secCountFiltered).toBeGreaterThanOrEqual(1);
    expect(secCountFiltered).toBeLessThanOrEqual(secCountAll);
    const secClear = host.querySelector('[data-test-prep-chapter-sections-clear="true"]');
    expect(secClear).toBeTruthy();
    await click(secClear);
    expect(host.querySelectorAll('[data-test-prep-chapter-section]').length).toBe(secCountAll);

    // Practice Setup Bank Sort (Digital SAT has 68 banks > 6)
    await click(host.querySelector('[data-test-prep-tab="practice"]'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-bank-sort="true"]')), 'Wave-51 Practice setup bank sort select');
    const bankOrderDefault = Array.from(host.querySelectorAll('[data-test-prep-practice-bank]')).slice(0, 3).map((el) => el.getAttribute('data-test-prep-practice-bank'));
    expect(bankOrderDefault).toEqual(['1', '2', '3']);

    // Complete 5-item Bank 1 while saving Q1 and intentionally missing Q1 (choice-shuffle safe) so Bank 1 has 1 attempt + saved & missed Q1
    await click(findButton('Start Practice Bank 1'));
    const q1CorrectText = String(satPackData.items[0].choices[satPackData.items[0].answerIndex] || '').trim();
    for (let qi = 0; qi < 5; qi += 1) {
      await waitUntil(() => Boolean(host.querySelector('input[type="radio"]')), `Bank 1 Q${qi + 1} radio`);
      if (qi === 0) {
        const saveBtn = findButton('Save for review');
        expect(saveBtn).toBeTruthy();
        await click(saveBtn);
      }
      const radios = host.querySelectorAll('input[type="radio"]');
      const q1WrongRadio = qi === 0
        ? (Array.from(radios).find((r) => {
          const lbl = r.closest('label');
          return lbl && !lbl.textContent.includes(q1CorrectText);
        }) || radios[(satPackData.items[0].answerIndex + 1) % 4])
        : radios[0];
      await click(q1WrongRadio);
      await click(findButton('Check answer'));
      if (qi < 4) {
        await waitUntil(() => Boolean(findButton('Next question')), `Bank 1 Q${qi + 1} Next`);
        await click(findButton('Next question'));
      } else {
        await waitUntil(() => Boolean(findButton('View diagnostic feedback') || findButton('Finish practice')), 'Bank 1 finish button');
        await click(findButton('View diagnostic feedback') || findButton('Finish practice'));
        if (findButton('View overall summary')) {
          await click(findButton('View overall summary'));
        }
      }
    }
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-result-copy="true"]')), 'Digital SAT Bank 1 results');

    // Admissions scaled-score band renders on Digital SAT (400-1600 rounded to 10) and AP band does NOT
    const satBand = host.querySelector('[data-test-prep-admissions-score-band="true"]');
    expect(satBand).toBeTruthy();
    expect(satBand.getAttribute('data-test-prep-admissions-exam')).toBe('Digital SAT');
    const satEst = Number(satBand.getAttribute('data-test-prep-admissions-estimate'));
    expect(satEst).toBeGreaterThanOrEqual(400);
    expect(satEst).toBeLessThanOrEqual(1600);
    expect(satEst % 10).toBe(0);
    expect(satBand.textContent).toContain('Unofficial practice pacing estimate');
    expect(host.querySelector('[data-test-prep-ap-score-band="true"]')).toBeFalsy();

    // Results Saved-only filter composes cleanly with Incorrect only
    const reviewDetails = host.querySelector('[data-test-prep-result-missed-review="true"]');
    expect(reviewDetails).toBeTruthy();
    reviewDetails.open = true;
    const savedOnlyCb = host.querySelector('[data-test-prep-results-saved-only="true"]');
    expect(savedOnlyCb).toBeTruthy();
    const allReviewedCount = host.querySelectorAll('[data-test-prep-result-item]').length;
    await click(savedOnlyCb);
    expect(host.querySelectorAll('[data-test-prep-result-item]').length).toBe(1);
    expect(1).toBeLessThan(allReviewedCount);
    expect(host.querySelector('[data-test-prep-results-filter-status="true"]').textContent).toContain('saved');
    // Compose with Incorrect only -> Q1 is both saved & missed so still 1
    await click(host.querySelector('[data-test-prep-results-incorrect-only="true"]'));
    expect(host.querySelectorAll('[data-test-prep-result-item]').length).toBe(1);
    expect(host.querySelector('[data-test-prep-results-filter-status="true"]').textContent).toContain('saved missed');

    // Return to Practice Setup: verify Bank Sort ('fewest-attempts' puts unstarted Bank 2 ahead of attempted Bank 1; 'lowest-accuracy' puts attempted Bank 1 first)
    await click(findButton('Choose another practice set'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-bank-sort="true"]')), 'Bank sort after attempt');
    const sortSelect = host.querySelector('[data-test-prep-bank-sort="true"]');
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
      setter.call(sortSelect, 'fewest-attempts');
      sortSelect.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(host.querySelector('[data-test-prep-practice-bank]').getAttribute('data-test-prep-practice-bank')).toBe('2');
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
      setter.call(sortSelect, 'lowest-accuracy');
      sortSelect.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(host.querySelector('[data-test-prep-practice-bank]').getAttribute('data-test-prep-practice-bank')).toBe('1');

    // 2. MCAT: Admissions scaled-score band renders (472-528)
    await openPack('mcat-foundation-pilot');
    await completeOneQuestionCustomQuiz();
    const mcatBand = host.querySelector('[data-test-prep-admissions-score-band="true"]');
    expect(mcatBand).toBeTruthy();
    expect(mcatBand.getAttribute('data-test-prep-admissions-exam')).toBe('MCAT');
    const mcatEst = Number(mcatBand.getAttribute('data-test-prep-admissions-estimate'));
    expect(mcatEst).toBeGreaterThanOrEqual(472);
    expect(mcatEst).toBeLessThanOrEqual(528);

    // 3. AP pack: AP score band renders, Admissions score band does NOT
    await openPack(apSpec.packId);
    await completeOneQuestionCustomQuiz();
    expect(host.querySelector('[data-test-prep-ap-score-band="true"]')).toBeTruthy();
    expect(host.querySelector('[data-test-prep-admissions-score-band="true"]')).toBeFalsy();

    // 4. EPPP pack: NEITHER Admissions score band NOR AP score band renders
    await openPack(epppSpec.packId);
    await completeOneQuestionCustomQuiz();
    expect(host.querySelector('[data-test-prep-admissions-score-band="true"]')).toBeFalsy();
    expect(host.querySelector('[data-test-prep-ap-score-band="true"]')).toBeFalsy();
  }, 60_000);

  it('supports Wave-52 Practice Setup Shuffle toggle, Active Practice Read choices aloud, Study Notes search by text/ID, and Saved Questions search', async () => {
    const spec = REPRESENTATIVE_PACKS[0];
    const { packData } = mountRealPack(spec);
    const wave52Toasts = [];
    const spokenTexts = [];
    const origSpeech = window.speechSynthesis;
    const origUtter = window.SpeechSynthesisUtterance;
    window.SpeechSynthesisUtterance = function FakeUtterance(text) {
      this.text = text;
      this.rate = 1;
      this.onstart = null;
      this.onend = null;
      this.onerror = null;
    };
    window.speechSynthesis = {
      cancel: vi.fn(),
      getVoices: () => [],
      speak: vi.fn((utt) => {
        spokenTexts.push(String(utt && utt.text || ''));
        if (utt && typeof utt.onstart === 'function') utt.onstart();
        if (utt && typeof utt.onend === 'function') utt.onend();
      }),
    };

    try {
      host = document.createElement('div');
      document.body.appendChild(host);
      root = ReactDOMClient.createRoot(host);
      await act(async () => {
        root.render(React.createElement(Component, {
          isOpen: true,
          onClose: () => {},
          addToast: (msg) => { wave52Toasts.push(String(msg || '')); },
          internalQaMode: true,
          internalQaPackIds: [spec.packId],
        }));
      });
      await waitUntil(() => Boolean(host.querySelector(`[data-test-prep-pack-id="${spec.packId}"] button`)), 'Pack card');
      await click(host.querySelector(`[data-test-prep-pack-id="${spec.packId}"] button`));
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-tab="practice"]')), 'Practice tab');
      await click(host.querySelector('[data-test-prep-tab="practice"]'));

      // 1. Practice Setup Shuffle toggle (defaults false; toggles with toast; shuffles Bank 1 items)
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-practice-shuffle-toggle="true"]')), 'Wave-52 Shuffle toggle');
      const shuffleCb = host.querySelector('[data-test-prep-practice-shuffle-toggle="true"]');
      expect(shuffleCb.checked).toBe(false);
      await click(shuffleCb);
      expect(host.querySelector('[data-test-prep-practice-shuffle-toggle="true"]').checked).toBe(true);
      expect(wave52Toasts).toContain('Question shuffle enabled.');

      // Launch Bank 1 -> verify active practice & Read choices aloud button
      await click(findButton('Start Practice Bank 1'));
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-read-choices-btn="true"]')), 'Wave-52 Read choices aloud button');

      // 2. Active Practice Read choices aloud speaks A-D choices
      await click(host.querySelector('[data-test-prep-read-choices-btn="true"]'));
      await waitUntil(() => spokenTexts.length >= 1, 'Spoken answer choices');
      expect(spokenTexts[0]).toContain('Answer choices.');
      expect(spokenTexts[0]).toContain('Choice A:');
      expect(spokenTexts[0]).toContain('Choice B:');

      // Save 2 questions while in Bank 1 so Saved Questions drawer has >= 2 items
      await click(findButton('Save for review'));
      const radios1 = host.querySelectorAll('input[type="radio"]');
      await click(radios1[0]);
      await click(findButton('Check answer'));
      await waitUntil(() => Boolean(findButton('Next question')), 'Next question');
      await click(findButton('Next question'));
      await waitUntil(() => Boolean(findButton('Save for review')), 'Q2 Save for review');
      await click(findButton('Save for review'));

      // Return to Practice Setup & test Saved Questions search
      await click(findButton('Practice options'));
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-saved-queue-drawer="true"]')), 'Saved questions drawer');
      const savedDrawer = host.querySelector('[data-test-prep-saved-queue-drawer="true"]');
      savedDrawer.open = true;
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-saved-search="true"]')), 'Wave-52 Saved search input');
      const savedRowsAll = host.querySelectorAll('[data-test-prep-saved-item-row]');
      expect(savedRowsAll.length).toBe(2);
      const firstSavedId = savedRowsAll[0].getAttribute('data-test-prep-saved-item-row');
      const savedSearchInput = host.querySelector('[data-test-prep-saved-search="true"]');
      await act(async () => {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        setter.call(savedSearchInput, firstSavedId);
        savedSearchInput.dispatchEvent(new Event('input', { bubbles: true }));
      });
      expect(host.querySelectorAll('[data-test-prep-saved-item-row]').length).toBe(1);
      const clearSavedBtn = host.querySelector('[data-test-prep-saved-search-clear="true"]');
      expect(clearSavedBtn).toBeTruthy();
      await click(clearSavedBtn);
      expect(host.querySelectorAll('[data-test-prep-saved-item-row]').length).toBe(2);

      // 3. Study Notes search (create 2 notes and filter by text/ID + clear)
      await click(host.querySelector('[data-test-prep-tab="notes"]'));
      await waitUntil(() => Boolean(host.querySelector('textarea[aria-label="Study annotation text"]')), 'Notes textarea');
      const noteArea = host.querySelector('textarea[aria-label="Study annotation text"]');
      const writeNote = async (txt) => {
        await act(async () => {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
          setter.call(noteArea, txt);
          noteArea.dispatchEvent(new Event('input', { bubbles: true }));
        });
        await click(findButton('Save annotation'));
      };
      await writeNote('Wave52Alpha note about construct validity');
      await writeNote('Wave52Beta note about regression slopes');
      await waitUntil(() => host.querySelectorAll('[data-test-prep-annotation-card]').length === 2, 'Two saved notes');
      const notesSearchInput = host.querySelector('[data-test-prep-notes-search="true"]');
      expect(notesSearchInput).toBeTruthy();
      await act(async () => {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        setter.call(notesSearchInput, 'Wave52Alpha');
        notesSearchInput.dispatchEvent(new Event('input', { bubbles: true }));
      });
      expect(host.querySelectorAll('[data-test-prep-annotation-card]').length).toBe(1);
      await click(host.querySelector('[data-test-prep-notes-clear-filter="true"]'));
      expect(host.querySelectorAll('[data-test-prep-annotation-card]').length).toBe(2);
    } finally {
      window.speechSynthesis = origSpeech;
      window.SpeechSynthesisUtterance = origUtter;
    }
  }, 60_000);

  it('supports Wave-53 Chapters catalog search, Custom Quiz Select all domains, Progress Export report (.md), and Spaced Review Due now only', async () => {
    const spec = REPRESENTATIVE_PACKS[0];
    const { packData, libData } = mountRealPack(spec);
    const wave53Toasts = [];
    const createdBlobs = [];
    const origCreateUrl = URL.createObjectURL;
    const origRevokeUrl = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn((blob) => {
      createdBlobs.push(blob);
      return 'blob:wave53-progress';
    });
    URL.revokeObjectURL = vi.fn();

    try {
      host = document.createElement('div');
      document.body.appendChild(host);
      root = ReactDOMClient.createRoot(host);
      await act(async () => {
        root.render(React.createElement(Component, {
          isOpen: true,
          onClose: () => {},
          addToast: (msg) => { wave53Toasts.push(String(msg || '')); },
          internalQaMode: true,
          internalQaPackIds: [spec.packId],
        }));
      });
      await waitUntil(() => Boolean(host.querySelector(`[data-test-prep-pack-id="${spec.packId}"] button`)), 'Pack card');
      await click(host.querySelector(`[data-test-prep-pack-id="${spec.packId}"] button`));

      // 1. Custom Quiz Select all domains button
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-tab="practice"]')), 'Practice tab');
      await click(host.querySelector('[data-test-prep-tab="practice"]'));
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-custom-select-all-domains="true"]')), 'Wave-53 Select all domains button');
      await click(host.querySelector('[data-test-prep-custom-select-all-domains="true"]'));
      expect(wave53Toasts).toContain('All domains selected.');

      // 2. Chapters catalog Search chapters + inline Clear
      await click(host.querySelector('[data-test-prep-tab="library"]'));
      await waitUntil(() => Boolean(findButton('Chapters')), 'Chapters subtab');
      await click(findButton('Chapters'));
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-chapters-search="true"]')), 'Wave-53 Chapters search input');
      const chInput = host.querySelector('[data-test-prep-chapters-search="true"]');
      const ch1Title = libData.chapters[0].title;
      const chToken = ch1Title.split(/\s+/).find((w) => w.length >= 6) || ch1Title;
      await act(async () => {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        setter.call(chInput, chToken);
        chInput.dispatchEvent(new Event('input', { bubbles: true }));
      });
      const chClear = host.querySelector('[data-test-prep-chapters-search-clear="true"]');
      expect(chClear).toBeTruthy();
      await click(chClear);
      expect(host.querySelector('[data-test-prep-chapters-search="true"]').value).toBe('');

      // 3. Spaced Review Due now only toggle & calm caught-up empty state
      await click(findButton('Study sessions'));
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-spaced-due-only="true"]')), 'Wave-53 Spaced Review Due now only checkbox');
      const spacedDetails = host.querySelector('[data-test-prep-spaced-due-only="true"]').closest('details');
      if (spacedDetails) spacedDetails.open = true;
      const stageCbs = Array.from(host.querySelectorAll('[data-test-prep-spaced-stage]'));
      expect(stageCbs.length).toBeGreaterThan(0);
      // Mark every stage done so 0 topics are due now
      for (const cb of stageCbs) {
        if (!cb.checked) await click(cb);
      }
      await click(host.querySelector('[data-test-prep-spaced-due-only="true"]'));
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-spaced-empty-state="true"]')), 'Calm caught-up empty state');
      expect(host.querySelector('[data-test-prep-spaced-empty-state="true"]').textContent).toContain('No topics due right now — you are caught up!');

      // 4. Progress Export progress report (.md)
      await click(host.querySelector('[data-test-prep-tab="progress"]'));
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-progress-export-md="true"]')), 'Wave-53 Export progress report (.md) button');
      await click(host.querySelector('[data-test-prep-progress-export-md="true"]'));
      expect(wave53Toasts).toContain('Progress report exported.');
      expect(createdBlobs.length).toBeGreaterThanOrEqual(1);
    } finally {
      URL.createObjectURL = origCreateUrl;
      URL.revokeObjectURL = origRevokeUrl;
    }
  }, 60_000);

  it('supports Wave-54 Workforce readiness band (gated strictly to workforce certs), Active Practice Next unanswered, Chapter Reader Hide completed sections, and Workshops Filter by status', async () => {
    const apSpec = REPRESENTATIVE_PACKS[1];
    const epppSpec = REPRESENTATIVE_PACKS[0];
    const wave54Specs = [
      { packId: 'comptia-security-plus-foundation-pilot', packFile: 'comptia_security_plus_foundation_pilot.json', libraryFile: 'comptia_security_plus_foundation_pilot_learning_library.json' },
      { packId: 'aws-cloud-practitioner-foundation-pilot', packFile: 'aws_cloud_practitioner_foundation_pilot.json', libraryFile: 'aws_cloud_practitioner_foundation_pilot_learning_library.json' },
      { packId: 'nclex-rn-foundation-pilot', packFile: 'nclex_rn_foundation_pilot.json', libraryFile: 'nclex_rn_foundation_pilot_learning_library.json' },
      { packId: 'digital-sat-foundation-pilot', packFile: 'digital_sat_foundation_pilot.json', libraryFile: 'digital_sat_foundation_pilot_learning_library.json' },
      apSpec,
      epppSpec,
    ];
    const loadedSpecs = wave54Specs.map(({ packId, packFile, libraryFile }) => {
      const packRaw = fs.readFileSync(resolve(process.cwd(), 'test_prep', packFile));
      const libRaw = fs.readFileSync(resolve(process.cwd(), 'test_prep', libraryFile));
      const packData = JSON.parse(packRaw.toString('utf8'));
      const manifestEntry = baseManifest.entries.find((e) => e.id === packId);
      expect(manifestEntry, `manifest entry for ${packId}`).toBeTruthy();
      const bundledPack = {
        ...packData,
        id: packId,
        visibility: packData.visibility || manifestEntry.visibility || 'public',
        learningLibraryUrl: `./test_prep/${libraryFile}`,
      };
      Hub.registerPack(bundledPack);
      return {
        packId,
        packFile,
        libraryFile,
        packRaw,
        libRaw,
        entry: {
          ...manifestEntry,
          loadMode: 'bundled',
          sha256: '',
          learningLibraryUrl: `./test_prep/${libraryFile}`,
          learningLibrarySha256: sha256(libRaw),
        },
      };
    });
    const allEntries = loadedSpecs.map((s) => s.entry);
    const manifestBytes = Buffer.from(JSON.stringify({
      schemaVersion: 1,
      catalogVersion: 'smoke-wave54',
      categories: baseManifest.categories,
      entries: allEntries,
    }), 'utf8');

    global.fetch = window.fetch = vi.fn(async (url) => {
      const u = String(url || '');
      if (u.includes('pack_manifest.json')) return responseBytes(manifestBytes);
      for (const s of loadedSpecs) {
        if (u.includes(s.libraryFile)) return responseBytes(s.libRaw);
        if (u.includes(s.packFile)) return responseBytes(s.packRaw);
      }
      return responseBytes(Buffer.from('{}'), 404);
    });

    const wave54Toasts = [];
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    await act(async () => {
      root.render(React.createElement(Component, {
        isOpen: true,
        onClose: () => {},
        addToast: (msg) => { wave54Toasts.push(String(msg || '')); },
        internalQaMode: true,
        internalQaPackIds: allEntries.map((e) => e.id),
      }));
    });

    const openPack = async (packId) => {
      const exploreTab = host.querySelector('[data-test-prep-tab="explore"]');
      if (exploreTab) await click(exploreTab);
      await waitUntil(() => Boolean(host.querySelector(`[data-test-prep-pack-id="${packId}"] button`)), `Pack card ${packId}`);
      await click(host.querySelector(`[data-test-prep-pack-id="${packId}"] button`));
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-tab="practice"]')), `Practice tab for ${packId}`);
    };

    const runOneItemCustomQuiz = async () => {
      await click(host.querySelector('[data-test-prep-tab="practice"]'));
      await waitUntil(() => Boolean(host.querySelector('input[aria-label="Custom quiz question count"]')), 'Custom quiz length input');
      const lenInput = host.querySelector('input[aria-label="Custom quiz question count"]');
      await act(async () => {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        setter.call(lenInput, '1');
        lenInput.dispatchEvent(new Event('input', { bubbles: true }));
      });
      await waitUntil(() => Boolean(findButton('Start custom quiz')), 'Start custom quiz button');
      await click(findButton('Start custom quiz'));
      await waitUntil(() => Boolean(host.querySelector('input[type="radio"]')), 'Custom quiz Q1 radio');
      await click(host.querySelector('input[type="radio"]'));
      await click(findButton('Check answer'));
      await waitUntil(() => Boolean(findButton('Finish practice')), 'Finish practice button');
      await click(findButton('Finish practice'));
      await waitUntil(() => Boolean(host.querySelector('[data-test-prep-result-copy="true"]')), 'Practice results view');
    };

    // 1. CompTIA Security+: Active Practice Next unanswered + Chapter Reader Hide completed sections + Workshops Filter by status + Workforce Readiness Band
    await openPack('comptia-security-plus-foundation-pilot');

    // 1a. Active Practice Next unanswered (Bank 1 has 5 questions)
    await click(host.querySelector('[data-test-prep-tab="practice"]'));
    await waitUntil(() => Boolean(findButton('Start Practice Bank 1')), 'Security+ Bank 1 button');
    await click(findButton('Start Practice Bank 1'));
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-practice-next-unanswered="true"]')), 'Wave-54 Next unanswered button');
    // Answer Q1, jump to Q3 via chip, then jump to Q4 via Next unanswered
    await click(host.querySelector('input[type="radio"]'));
    await click(findButton('Check answer'));
    const nextUnansBtn = host.querySelector('[data-test-prep-practice-next-unanswered="true"]');
    expect(nextUnansBtn.textContent).toContain('Q2');
    await click(nextUnansBtn);
    expect(wave54Toasts.some((t) => /Jumped to next unanswered question \(2 of 5\)/.test(t))).toBe(true);
    // Jump to Q5 (index 4) and click Next unanswered -> wraps cleanly to Q2 (index 1)
    await click(host.querySelector('[data-test-prep-question-jump-index="4"]'));
    await waitUntil(() => host.querySelector('[data-test-prep-practice-next-unanswered="true"]')?.textContent?.includes('Q2'), 'Wrapped Next unanswered Q2');
    await click(host.querySelector('[data-test-prep-practice-next-unanswered="true"]'));
    expect(wave54Toasts.some((t) => /Jumped to next unanswered question \(2 of 5\)/.test(t))).toBe(true);

    // 1b. Chapter Reader Hide completed sections
    await click(host.querySelector('[data-test-prep-tab="library"]'));
    await waitUntil(() => Boolean(findButton('Chapters')), 'Chapters subtab');
    await click(findButton('Chapters'));
    await waitUntil(() => Boolean(findButton('Open chapter') || findButton('Read chapter')), 'Open chapter');
    await click(findButton('Open chapter') || findButton('Read chapter'));
    await waitUntil(() => host.querySelectorAll('[data-test-prep-chapter-section]').length >= 3, 'Security+ chapter sections');
    const totalSections = host.querySelectorAll('[data-test-prep-chapter-section]').length;
    // Before marking any section complete, Hide completed toggle should not appear
    expect(host.querySelector('[data-test-prep-chapter-hide-completed="true"]')).toBeFalsy();
    const markBtn = findButton('Mark section complete');
    expect(markBtn).toBeTruthy();
    await click(markBtn);
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-chapter-hide-completed="true"]')), 'Wave-54 Hide completed sections toggle');
    await click(host.querySelector('[data-test-prep-chapter-hide-completed="true"]'));
    expect(host.querySelectorAll('[data-test-prep-chapter-section]').length).toBe(totalSections - 1);
    await click(host.querySelector('[data-test-prep-chapter-hide-completed="true"]'));
    expect(host.querySelectorAll('[data-test-prep-chapter-section]').length).toBe(totalSections);

    // 1c. Workshops Filter by status (All / Draft started / Rubric checked)
    const workshopsSubtab = Array.from(host.querySelectorAll('button')).find((b) => /workshops/i.test(b.textContent || ''));
    expect(workshopsSubtab).toBeTruthy();
    await click(workshopsSubtab);
    await waitUntil(() => Boolean(host.querySelector('[data-test-prep-workshops-status-filter="true"]')), 'Wave-54 Workshops status filter');
    const initialWorkshopCount = host.querySelectorAll('textarea[id^="workshop-draft-"]').length;
    expect(initialWorkshopCount).toBeGreaterThanOrEqual(2);
    // Write a draft in Workshop 1 only
    const firstDraftArea = host.querySelector('textarea[id^="workshop-draft-"]');
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(firstDraftArea, 'Isolate host via EDR, collect volatile RAM image, and rotate compromised keys.');
      firstDraftArea.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const statusSelect = host.querySelector('[data-test-prep-workshops-status-filter="true"]');
    await act(async () => {
      statusSelect.value = 'draft-started';
      statusSelect.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(host.querySelectorAll('textarea[id^="workshop-draft-"]').length).toBe(1);
    // Switch to rubric-checked (none checked yet -> 0 shown), then Clear filter -> all restored
    await act(async () => {
      statusSelect.value = 'rubric-checked';
      statusSelect.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(host.querySelectorAll('textarea[id^="workshop-draft-"]').length).toBe(0);
    await click(host.querySelector('[data-test-prep-workshops-clear-filter="true"]'));
    expect(host.querySelectorAll('textarea[id^="workshop-draft-"]').length).toBe(initialWorkshopCount);

    // 1d. Workforce readiness band renders on CompTIA Security+ (100-900, target 750)
    await openPack('comptia-security-plus-foundation-pilot');
    await runOneItemCustomQuiz();
    const secBand = host.querySelector('[data-test-prep-workforce-readiness-band="true"]');
    expect(secBand).toBeTruthy();
    expect(secBand.textContent).toContain('CompTIA Security+');
    expect(secBand.textContent).toContain('100–900');
    expect(secBand.textContent).toContain('750');
    expect(secBand.textContent).toContain('Unofficial practice readiness guide from raw %');
    expect(host.querySelector('[data-test-prep-admissions-score-band="true"]')).toBeFalsy();

    // 2. Workforce readiness band renders on AWS CLF-C02 (100-1000, target 700) and NCLEX-RN
    await openPack('aws-cloud-practitioner-foundation-pilot');
    await runOneItemCustomQuiz();
    const awsBand = host.querySelector('[data-test-prep-workforce-readiness-band="true"]');
    expect(awsBand).toBeTruthy();
    expect(awsBand.textContent).toContain('AWS Cloud Practitioner');
    expect(awsBand.textContent).toContain('100–1000');
    expect(awsBand.textContent).toContain('700');

    await openPack('nclex-rn-foundation-pilot');
    await runOneItemCustomQuiz();
    const nclexBand = host.querySelector('[data-test-prep-workforce-readiness-band="true"]');
    expect(nclexBand).toBeTruthy();
    expect(nclexBand.textContent).toContain('NCLEX-RN NGN');
    expect(nclexBand.textContent).toContain('Unofficial practice readiness guide from raw %');

    // 3. Workforce readiness band MUST NOT render on AP, Digital SAT, or EPPP
    await openPack(apSpec.packId);
    await runOneItemCustomQuiz();
    expect(host.querySelector('[data-test-prep-workforce-readiness-band="true"]')).toBeFalsy();

    await openPack('digital-sat-foundation-pilot');
    await runOneItemCustomQuiz();
    expect(host.querySelector('[data-test-prep-workforce-readiness-band="true"]')).toBeFalsy();
    expect(host.querySelector('[data-test-prep-admissions-score-band="true"]')).toBeTruthy();

    await openPack(epppSpec.packId);
    await runOneItemCustomQuiz();
    expect(host.querySelector('[data-test-prep-workforce-readiness-band="true"]')).toBeFalsy();
  }, 60_000);
});
