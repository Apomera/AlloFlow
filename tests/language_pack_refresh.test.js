import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { sliceBetween } from './helpers/anchored_slice.js';

// Language packs are cached on the device under allo_lang_<language>_v1, and TRANSLATION_VERSION
// never changes, so a cached pack used to apply forever: a family that opened Somali once never
// received a corrected or newly translated string again. Now, once per release, the cached pack
// is re-checked against the CDN copy in the background and replaced only when it differs.
// Languages that have no CDN pack (packs the AI built on the device) must never be touched, and
// a network failure must not be mistaken for "this language has no pack".
const ANTI = readFileSync(resolve(process.cwd(), process.env.PACK_REFRESH_ANTI || 'AlloFlowANTI.txt'), 'utf8');
describe('Shared action translations in the app', () => {
  const hook = sliceBetween(ANTI, '  const t = useCallback((keyString', '  return { t, isTranslating,', { file: 'AlloFlowANTI.txt' });
  const translator = new Function('languagePack', 'UI_STRINGS', 'WORD_SOUNDS_STRINGS',
    'const useCallback = fn => fn; ' + hook + '\nreturn t;');
  const common = { cancel: 'Cancel', reset: 'Reset', next: 'Next', retry: 'Retry' };
  const ui = { common, tool: { cancel: 'Cancel', nav_next: 'Next →', reset_2: '↺ Reset',
    check_retry: 'Retry', title: 'Cancel', custom_cancel: 'Cancel order', retry: 'Retry' } };
  const pack = { common: { cancel: 'Annuler', reset: 'Réinitialiser', next: 'Suivant', retry: 'Réessayer' },
    tool: { nav_next: 'Next →', check_retry: 'Reprendre la vérification' } };
  const t = translator(pack, ui, {});

  it('keeps report categories separate from shared controls in the same language', () => {
    const english = { common: { activity_controls: { quiz: 'Quiz' } },
      end_session: { kind_quiz: 'Quiz' }, quiz: { quiz_btn: 'Quiz' } };
    const french = { common: { activity_controls: { quiz: 'Petit quiz' } },
      end_session: { kind_quiz: 'Quiz' } };
    const lookup = translator(french, english, {});
    expect(lookup('end_session.kind_quiz')).toBe('Quiz');
    expect(lookup('quiz.quiz_btn')).toBe('Petit quiz');
  });

  it('fills repeated slots just once and keeps literal text from a name or title', () => {
    const lookup = translator({ example: '{name} / {count} / {name} / {unknown}' }, {}, {});
    const name = '例 $& {count}';
    for (const values of [{ name, count: 0 }, { count: 0, name }]) {
      expect(lookup('example', values)).toBe(name + ' / 0 / ' + name + ' / {unknown}');
      expect(lookup('missing', '{name}: {count}', values)).toBe(name + ': 0');
    }
    expect(lookup('missing', { defaultValue: '{toString}/{defaultValue}' })).toBe('{toString}/{defaultValue}');
  });

  it('shares missing and untranslated control labels while keeping arrows', () => {
    expect(t('tool.cancel')).toBe('Annuler');
    expect(t('tool.nav_next')).toBe('Suivant →');
    expect(t('tool.reset_2')).toBe('↺ Réinitialiser');
  });

  it('uses shared controls when English STEM shards load before the localized tool', () => {
    const read = path => JSON.parse(readFileSync(resolve(process.cwd(), path), 'utf8'));
    const english = read('ui_strings_boot.js');
    const { tools } = read('lang/stem/shard_index.json');
    const arabic = read('lang/arabic.js');
    const lookup = translator(arabic, english, {});
    expect(lookup('stem.birdlab.menu_2', '← Menu')).toBe('← Menu');
    for (const name of ['birdlab', 'aquarium', 'platetectonics']) {
      const shard = read(`ui_strings_stem.p${tools[name]}.js`);
      english.stem[name] = shard.stem[name];
    }
    expect(lookup('stem.birdlab.menu_2')).toBe('→ القائمة');
    expect(lookup('stem.aquarium.log')).toBe('📋 تسجيل');
    expect(lookup('stem.platetectonics.sim_zoom_in')).toBe('تكبير');
    expect(lookup('stem.platetectonics.sim_zoom_out')).toBe('تصغير');
    expect(lookup('stem.platetectonics.what_happened_2')).toBe('ما حدث: ');
    expect(lookup('stem.platetectonics.vent_reset_view')).toBe(arabic.common.stem_controls.reset_view);
  });

  it('shares only identical numbered labels inside a tool and preserves explicit overrides', () => {
    const english = { stem: { lab: { caption: 'Moon', caption_2: 'Moon', caption_3: 'Sun',
      caption_4: 'Moon', heading: '{n} stars', heading_2: '{n} stars' }, other: { caption_2: 'Moon' } } };
    const local = { stem: { lab: { caption: 'Lune', caption_2: 'Moon', caption_4: 'La Lune', heading: '{n} étoiles' } } };
    const lookup = translator(local, english, {});
    expect(lookup('stem.lab.caption_2')).toBe('Lune');
    expect(lookup('stem.lab.caption_3')).toBe('Sun');
    expect(lookup('stem.lab.caption_4')).toBe('La Lune');
    expect(lookup('stem.other.caption_2')).toBe('Moon');
    expect(lookup('stem.lab.heading_2', { n: 3 })).toBe('3 stars');
    expect(lookup('stem.lab.caption_2', { returnObjects: true })).toBe('Moon');
  });

  it('uses the delivered Arabic controls while the corresponding tool translations load', () => {
    const read = path => JSON.parse(readFileSync(resolve(process.cwd(), 'desktop/web-app/public', path), 'utf8'));
    const english = read('ui_strings_boot.js');
    const arabic = read('lang/arabic.js');
    const { tools } = read('lang/stem/shard_index.json');
    const lookup = translator(arabic, english, {});
    const controls = arabic.common.activity_controls;
    expect(lookup('stem.money.check', 'Check')).toBe('Check');
    for (const tool of ['money', 'rocks', 'machinelab', 'allobotsage', 'volume', 'birdlab', 'circuit', 'anatomy']) {
      english.stem[tool] = read(`ui_strings_stem.p${tools[tool]}.js`).stem[tool];
    }
    expect(lookup('stem.money.check')).toBe('تحقق من الإجابة');
    expect(lookup('stem.money.next_question')).toBe(controls.next_question);
    expect(lookup('stem.birdlab.streak')).toBe(controls.streak);
    expect(lookup('stem.volume.load')).toBe(controls.load);
    expect(lookup('stem.machinelab.iq_open')).toBe(controls.open_questions_no_answer_key);
    expect(lookup('stem.allobotsage.i_m_stuck_show_open_questions')).toBe('🤔 ' + controls.i_m_stuck_show_open_questions);
    // These are a mineral property, a mechanical load, a switch state and a body view.
    expect(lookup('stem.rocks.streak')).toBe('Streak');
    expect(lookup('stem.machinelab.load')).toBe('Load');
    expect(lookup('stem.circuit.status_open')).toBe('Open');
    expect(lookup('stem.anatomy.angle_back')).toBe('Back');
    arabic.stem.money = { check: 'تحقق من المبلغ' };
    expect(lookup('stem.money.check')).toBe('تحقق من المبلغ');
  });

  it('preserves spacing and icons and avoids translating content or guessing a caller default', () => {
    const english = {
      common: { start: 'Start', activity_controls: { check: 'Check', hint: 'Hint', show_answer: 'Show answer' } },
      a11y: { read_aloud: 'Read aloud' },
      quiz: { check: 'Check', card_hint_3: '💡 Hint ', card_show_answer: 'Show answer', title: 'Check',
        choices: { check: 'Check' }, read_aloud_btn: '🔊 Read Aloud', check_label: 'Check {count}' },
      timer: { start: 'Start' }, dashboard: { progress_chart: { label_start: 'Start' } }
    };
    const local = {
      common: { start: 'Démarrer', activity_controls: { check: 'Vérifier', hint: 'Indice', show_answer: 'Afficher la réponse' } },
      a11y: { read_aloud: 'Lire à voix haute' }, quiz: { check: 'Check', card_show_answer: 'Voir ma réponse' }
    };
    const lookup = translator(local, english, {});
    expect(lookup('quiz.check')).toBe('Vérifier');
    expect(lookup('quiz.card_hint_3')).toBe('💡 Indice ');
    expect(lookup('quiz.read_aloud_btn')).toBe('🔊 Lire à voix haute');
    expect(lookup('quiz.card_show_answer')).toBe('Voir ma réponse');
    expect(lookup('quiz.title')).toBe('Check');
    expect(lookup('quiz.choices.check')).toBe('Check');
    expect(lookup('quiz.missing_check', 'Check')).toBe('Check');
    expect(lookup('quiz.check_label', { count: 2 })).toBe('Check 2');
    expect(lookup('quiz.check', { returnObjects: true })).toBe('Check');
    expect(lookup('timer.start')).toBe('Démarrer');
    expect(lookup('dashboard.progress_chart.label_start')).toBe('Start');
    for (const invalid of ['', ' ', 'a\nb', '<em>', '{count}', ['vérifier'], { title: 'Vérifier' }]) {
      local.common.activity_controls.check = invalid;
      expect(lookup('quiz.check')).toBe('Check');
    }
    local.common.activity_controls.check = 'Vérifier';
    english.common.activity_controls.check = 'Check in';
    expect(lookup('quiz.check')).toBe('Check');
  });

  it('keeps the active shared action when a numbered copy has another possible translation', () => {
    const english = { common, stem: { lab: { next: 'Next', next_2: 'Next', next_3: 'Next' } } };
    const local = { common: pack.common, stem: { lab: { next: 'Après', next_3: 'Étape suivante' } } };
    const lookup = translator(local, english, {});
    expect(lookup('stem.lab.next_2')).toBe('Suivant');
    expect(lookup('stem.lab.next_3')).toBe('Étape suivante');
  });

  it('preserves specialized translations, objects, unrelated content and caller defaults', () => {
    expect(t('tool.check_retry')).toBe('Reprendre la vérification');
    expect(t('tool.title')).toBe('Cancel');
    expect(t('tool.custom_cancel')).toBe('Cancel order');
    expect(t('missing.cancel', 'Cancel')).toBe('Cancel');
    expect(t('tool', { returnObjects: true })).toBe(pack.tool);
    expect(translator({ common: { retry: '{name}' } }, ui, {})('tool.retry')).toBe('Retry');
    expect(translator(null, ui, {})('tool.cancel')).toBe('Cancel');
  });
});
const HELPERS = sliceBetween(ANTI, 'function _translationAbortError(', 'function _alloQueueSequencedWrite(', { file: 'AlloFlowANTI.txt' });
const PARSER = sliceBetween(ANTI, '// __ALLO_UNTRUSTED_PARSE_BEGIN__', '// __ALLO_UNTRUSTED_PARSE_END__', { file: 'AlloFlowANTI.txt' });
// eslint-disable-next-line no-new-func
const { refresh, urlsFor } = new Function(PARSER + '\n' + HELPERS + '\nreturn { refresh: _alloRefreshCachedLanguagePack, urlsFor: _alloLanguagePackUrls };')();

const packOf = (word) => Object.fromEntries(Array.from({ length: 12 }, (_, i) => ['ns' + i, { greeting: word + i }]));
const OLD = packOf('Salaan');
const NEW = packOf('Salaan!');

function device({ meta, release = 'r2', responses, slug = { slug: 'somali', trusted: true } }) {
  const store = new Map([['allo_lang_Somali_v1', OLD]]);
  if (meta) store.set('allo_lang_Somali_v1_meta', meta);
  const fetched = [];
  const apply = vi.fn();
  const controller = new AbortController();
  const options = {
    storageKey: 'allo_lang_Somali_v1',
    cachedPack: OLD,
    signal: controller.signal,
    release: () => release,
    resolveSlug: vi.fn(async () => slug),
    read: async (key) => store.get(key),
    write: async (key, value) => { store.set(key, value); },
    fetchPack: async (url) => {
      fetched.push(url);
      const r = responses ? responses(url) : { status: 200, body: JSON.stringify(NEW) };
      if (r instanceof Error) throw r;
      return { ok: r.status === 200, status: r.status, text: async () => r.body };
    },
    apply,
    wait: vi.fn(async () => {}),
  };
  return { options, store, fetched, apply, controller };
}

describe('cached language packs refresh once per release', () => {
  it('a pack already checked this release costs nothing', async () => {
    const d = device({ meta: { source: 'cdn', slug: 'somali', release: 'r2' } });
    expect(await refresh(d.options)).toBe('current');
    expect(d.fetched, 'it downloaded the pack again in the same release').toEqual([]);
    expect(d.options.wait, 'an already-checked pack still queued a background wait').not.toHaveBeenCalled();
  });

  it('a changed CDN pack replaces the cached one and is applied', async () => {
    const d = device({ meta: { source: 'cdn', slug: 'somali', release: 'r1' } });
    expect(await refresh(d.options)).toBe('updated');
    expect(d.apply).toHaveBeenCalledWith(NEW);
    expect(d.store.get('allo_lang_Somali_v1'), 'the device kept the stale pack').toEqual(NEW);
    expect(d.store.get('allo_lang_Somali_v1_meta')).toEqual({ source: 'cdn', slug: 'somali', release: 'r2' });
  });

  it('an unchanged pack is not re-applied (no re-render, no repeated announcements)', async () => {
    const d = device({ meta: { source: 'cdn', slug: 'somali', release: 'r1' }, responses: () => ({ status: 200, body: JSON.stringify(OLD) }) });
    expect(await refresh(d.options)).toBe('unchanged');
    expect(d.apply).not.toHaveBeenCalled();
    expect(d.store.get('allo_lang_Somali_v1_meta').release).toBe('r2');
  });

  it('a pack cached before this change (no record) is checked once, through the language matcher', async () => {
    const d = device({});
    expect(await refresh(d.options)).toBe('updated');
    expect(d.options.resolveSlug).toHaveBeenCalledTimes(1);
    expect(d.fetched[0]).toBe(urlsFor('somali')[0]);
  });

  it('a language with no CDN pack (built on the device) is left alone and not probed again this release', async () => {
    const d = device({ responses: () => ({ status: 404, body: '' }) });
    expect(await refresh(d.options)).toBe('missing');
    expect(d.apply).not.toHaveBeenCalled();
    expect(d.store.get('allo_lang_Somali_v1'), 'the AI-built pack was touched').toBe(OLD);
    expect(d.store.get('allo_lang_Somali_v1_meta')).toEqual({ source: 'none', slug: 'somali', release: 'r2' });
    d.fetched.length = 0;
    expect(await refresh(d.options)).toBe('current');
    expect(d.fetched).toEqual([]);
  });

  it('a 404 on a guessed slug (matcher not loaded) is retried next visit, not recorded as "no pack"', async () => {
    const d = device({ slug: { slug: 'somali_raw', trusted: false }, responses: () => ({ status: 404, body: '' }) });
    expect(await refresh(d.options)).toBe('missing');
    expect(d.store.has('allo_lang_Somali_v1_meta'), 'an untrusted slug wrote a "no pack" record').toBe(false);
  });

  it('a network failure changes nothing and is retried next visit', async () => {
    const d = device({ meta: { source: 'cdn', slug: 'somali', release: 'r1' }, responses: () => new TypeError('Failed to fetch') });
    expect(await refresh(d.options)).toBe('missing');
    expect(d.apply).not.toHaveBeenCalled();
    expect(d.store.get('allo_lang_Somali_v1_meta').release, 'a failed check was recorded as done').toBe('r1');
  });

  it('a broken or truncated CDN copy is never applied', async () => {
    const d = device({ meta: { source: 'cdn', slug: 'somali', release: 'r1' }, responses: () => ({ status: 200, body: '{"ns0": {"greeting": "x"}}' }) });
    await refresh(d.options);
    expect(d.apply).not.toHaveBeenCalled();
    expect(d.store.get('allo_lang_Somali_v1')).toBe(OLD);
  });

  it('a fetched pack is parsed, never evaluated', async () => {
    globalThis.__packEvaluated = false;
    const d = device({ meta: { source: 'cdn', slug: 'somali', release: 'r1' }, responses: () => ({ status: 200, body: '(globalThis.__packEvaluated = true, ' + JSON.stringify(NEW) + ')' }) });
    await refresh(d.options);
    expect(globalThis.__packEvaluated).toBe(false);
    expect(d.apply).not.toHaveBeenCalled();
  });

  it('switching language mid-check abandons it without writing', async () => {
    const d = device({ meta: { source: 'cdn', slug: 'somali', release: 'r1' } });
    d.options.wait = async () => { d.controller.abort(); throw Object.assign(new Error('cancelled'), { name: 'AbortError' }); };
    await expect(refresh(d.options)).rejects.toMatchObject({ name: 'AbortError' });
    expect(d.apply).not.toHaveBeenCalled();
    expect(d.store.get('allo_lang_Somali_v1')).toBe(OLD);
  });

  it('with no release id yet it waits and skips rather than guessing', async () => {
    const d = device({ meta: { source: 'cdn', slug: 'somali', release: 'r1' }, release: '' });
    expect(await refresh(d.options)).toBe('skipped');
    expect(d.fetched).toEqual([]);
  });
});

describe('the host wires it in', () => {
  const hook = sliceBetween(ANTI, 'const useTranslation = (targetLanguage, apiKey) => {', '  return { t, isTranslating', { file: 'AlloFlowANTI.txt' });
  it('starts the background check right after applying a cached pack', () => {
    const hit = sliceBetween(hook, 'if (cachedPack) {', 'return;', { label: 'cache-hit branch' });
    expect(hit, 'the cache-hit branch no longer refreshes').toMatch(/\n\s*_alloRefreshCachedLanguagePack\(\{/);
    expect(hit).toContain('write: setOwnedStorage');
    expect(hit, 'a refreshed pack must go through the sanitizer like every other').toContain('apply: pack => setLanguagePack(sanitizeLanguagePack(pack)),');
    expect(hit, 'the background check must not hold the app').toMatch(/\}\)\.catch\(e =>/);
  });
  it('records the release when a pack is downloaded fresh', () => {
    expect(hook).toContain("await setOwnedStorage(storageKey + '_meta', { source: 'cdn', slug: langSlug, release: packRelease() });");
  });
});
