import { describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

describe('Story Trail shard loader & R2 dry-run tooling', () => {
  it('loads delta script first and lazily fetches only matching word shards with prototype safety', async () => {
    const html = readFileSync(resolve(ROOT, 'packets-story-trail.html'), 'utf8');
    expect(html).toContain('packets_story_trail_shard_loader.js');
    expect(html).toContain("connect-src 'self'");
    expect(html).not.toContain('src="packets_story_trail_words_1.js"');

    const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', {
      url: 'https://apomera.github.io/AlloFlow/packets-story-trail.html',
      runScripts: 'dangerously',
    });
    const { window } = dom;
    const validUri = 'data:audio/webm;base64,AAAA';
    const fetchedUrls = [];
    window.fetch = vi.fn(async (url) => {
      fetchedUrls.push(String(url));
      if (String(url).endsWith('word_audio_shards/index.json')) {
        return {
          ok: true,
          text: async () => JSON.stringify({
            words: { ship: 's1', bad: 'evil' },
            shards: { s1: { file: 's-01.json' }, evil: { file: '../secret.json' } },
          }),
        };
      }
      if (String(url).endsWith('word_audio_shards/s-01.json')) {
        return {
          ok: true,
          text: async () => '{"words":{"ship":"' + validUri + '","__proto__":{"polluted":true}}}',
        };
      }
      return { ok: false, text: async () => '' };
    });

    const loaderSrc = readFileSync(resolve(ROOT, 'packets_story_trail_shard_loader.js'), 'utf8');
    window.eval(loaderSrc);
    const bank = { packRevision: '4665a1f94df3e3', words: Object.create(null) };

    // Simulate delta script loading and injecting one clip without network fetch
    const origAppend = window.document.head.appendChild.bind(window.document.head);
    window.document.head.appendChild = (el) => {
      if (el.tagName === 'SCRIPT' && /packets_story_trail_words_delta\.js/.test(el.src)) {
        bank.words.annoy = validUri;
        queueMicrotask(() => el.dispatchEvent(new window.Event('load')));
        return el;
      }
      return origAppend(el);
    };

    const ok = await window.__stLoadWordClips(['annoy', 'ship', 'bad', '__proto__'], bank, window.document, window);
    expect(ok).toBe(false); // 'bad' had unsafe traversal shard path so it must stay rejected
    expect(bank.words.annoy).toBe(validUri);
    expect(bank.words.ship).toBe(validUri);
    expect(bank.words.bad).toBeUndefined();
    expect(({}).polluted).toBeUndefined();
    expect(fetchedUrls).toEqual(['word_audio_shards/index.json', 'word_audio_shards/s-01.json']);
  });

  it('keeps sync_media_to_r2.cjs safe by default with valid CORS policy output', () => {
    const mod = require(resolve(ROOT, 'dev-tools/sync_media_to_r2.cjs'));
    expect(mod.encodeObjectKey('word_audio_shards/a b/c.json')).toBe('word_audio_shards/a%20b/c.json');
    const policy = mod.buildCorsPolicy(['https://apomera.github.io']);
    expect(policy.rules[0].allowed.methods).toEqual(['GET', 'HEAD']);
    expect(() => mod.buildCorsPolicy(['http://insecure.example'])).toThrow();
    expect(() => mod.parseArgs(['--concurrency', '99'])).toThrow();
    expect(() => mod.parseArgs(['--prefix', '../escape'])).toThrow();
  });

  it('uses Listen-First on phonics clueWord trials, reveals prompt on Show words or 2 misses, and shows post-answer minimal-pair contrast', () => {
    const engine = require(resolve(ROOT, 'packets_story_trail.js'));
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'https://packets.test/packets-story-trail.html',
    });
    const host = dom.window.document.getElementById('host');
    const ctrl = engine.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', title: 'Digraphs', words: ['ship', 'chip', 'chin', 'shin'], seed: 'listen-first-7', story: 'tessa', route: 'brook-crates' },
      defaultUdl: { sound: true },
    });
    host.querySelector('[data-st-action="start-trail"]').click();

    const clueBtn = host.querySelector('[data-st-read-clue="1"]');
    const toggleBtn = host.querySelector('[data-st-toggle-prompt="1"]');
    const promptEl = host.querySelector('.st-prompt');
    expect(clueBtn).toBeTruthy();
    expect(clueBtn.textContent).toBe('Hear clue');
    expect(toggleBtn).toBeTruthy();
    expect(promptEl.hidden).toBe(true);

    // Toggle Show words -> visible, then Hide words -> hidden
    toggleBtn.click();
    expect(promptEl.hidden).toBe(false);
    expect(toggleBtn.textContent).toBe('Hide words');
    toggleBtn.click();
    expect(promptEl.hidden).toBe(true);

    // 2 wrong attempts automatically reveal the written prompt
    const run = ctrl.getCurrentRun();
    const target = run.scenes[0].trials[0].target;
    const wrongBtns = [...host.querySelectorAll('[data-st-choice]')].filter((b) => b.getAttribute('data-st-choice') !== target);
    wrongBtns[0].click();
    expect(promptEl.hidden).toBe(true);
    wrongBtns[1].click();
    expect(promptEl.hidden).toBe(false);

    // Answering correctly shows post-answer minimal-pair contrast + Hear clue -> word button
    const rightBtn = [...host.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === target);
    rightBtn.click();
    const pair = host.querySelector('[data-st-post-swap-pair="1"]');
    expect(pair).toBeTruthy();
    expect(pair.querySelector('[data-st-swap-word="from"]')).toBeTruthy();
    expect(pair.querySelector('[data-st-swap-word="to"]')).toBeTruthy();
    expect(pair.querySelector('.st-changed-sound')).toBeTruthy();
    expect(pair.querySelector('button[data-st-swap-tile="1"]')).toBeTruthy();
    expect(host.querySelector('[data-st-play-swap-pair="1"]')).toBeTruthy();
  });
});
