import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const ROOT = process.cwd();
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

function mountTeacherPage(opts = {}) {
  const url = opts.url || 'http://127.0.0.1/packets-story-trail.html';
  const dom = new JSDOM(read('packets-story-trail.html'), { url, runScripts: 'outside-only' });
  const { window } = dom;
  window.URL.createObjectURL = () => 'blob:mock';
  window.URL.revokeObjectURL = () => {};
  window.HTMLAnchorElement.prototype.click = function () {};
  if (opts.withMailbox !== false) window.eval(read('packets_mailbox_lite_turnin.js'));
  window.eval(read('packets_di_example_builder.js'));
  window.eval(read('packets_story_trail.js'));
  window.eval(read('qrcode.js'));
  window.eval(read('packets-story-trail.js'));
  window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
  return { dom, window, doc: window.document };
}

describe('Story Trail Teacher Setup Wave 2 fixes', () => {
  it('resets prior soundBook, story, route, and adventure edits when switching presets', () => {
    const { doc } = mountTeacherPage();

    // Activate a Sound Book preset + Mina Adventure starter + custom adventure goal
    doc.querySelector('[data-st-preset="pupBook"]').click();
    expect(doc.getElementById('st-sound-book').value).toBe('pup');

    doc.querySelector('[data-st-adventure-preset="mina-fractions"]').click();
    expect(doc.getElementById('st-story').value).toBe('mina');
    expect(doc.getElementById('st-route').value).toBe('brook-crates');
    const goalInput = doc.getElementById('st-adv-goal');
    goalInput.value = 'Custom Mina goal';
    goalInput.dispatchEvent(new doc.defaultView.Event('input'));

    // Switching to a standard preset must cleanly reset leaked fields
    doc.querySelector('[data-st-preset="cvc"]').click();
    expect(doc.getElementById('st-subject').value).toBe('phonics');
    expect(doc.getElementById('st-sound-book').value).toBe('');
    expect(doc.getElementById('st-story').value).toBe('');
    expect(doc.getElementById('st-route').value).toBe('');
    expect(doc.getElementById('st-adv-goal').value).toBe('');
    expect(doc.getElementById('st-adv-routePolicy').value).toBe('');

    // Switching back to a Sound Book preset sets its own soundBook while keeping story/route clear
    doc.querySelector('[data-st-preset="kiteBook"]').click();
    expect(doc.getElementById('st-sound-book').value).toBe('kite');
    expect(doc.getElementById('st-story').value).toBe('');
    expect(doc.getElementById('st-route').value).toBe('');
  });

  it('omits broken listening=custom-* params from Station Link & QR and surfaces inline offline-HTML notice', () => {
    const { window, doc } = mountTeacherPage();

    doc.getElementById('st-custom-title').value = 'Rainy Porch';
    doc.getElementById('st-custom-text').value = 'Warm rain taps the porch roof. A green frog hops by the steps.';
    doc.getElementById('st-custom-text').dispatchEvent(new window.Event('input'));
    doc.getElementById('st-listening').value = 'custom-read';
    doc.getElementById('st-listening').dispatchEvent(new window.Event('change'));

    const copyBtn = doc.getElementById('st-copy-link');
    copyBtn.click();
    const copiedUrl = copyBtn.getAttribute('data-st-last-link') || '';
    expect(copiedUrl).not.toContain('listening=custom-read');
    expect(copiedUrl).not.toContain('listening=custom-all');
    expect(doc.getElementById('st-teacher-status').textContent).toContain('Offline Student HTML');

    doc.getElementById('st-show-qr').click();
    const qrUrl = doc.querySelector('[data-st-qr-url="1"]')?.textContent || '';
    expect(qrUrl).not.toContain('listening=custom-read');
    expect(doc.getElementById('st-qr-panel').textContent).toContain('Offline Student HTML');
    expect(doc.getElementById('st-teacher-status').textContent).toContain('Offline Student HTML');

    // Standard built-in listening activities still serialize normally
    doc.getElementById('st-clear-custom-passage').click();
    doc.getElementById('st-listening').value = 'read1';
    doc.getElementById('st-listening').dispatchEvent(new window.Event('change'));
    copyBtn.click();
    expect(copyBtn.getAttribute('data-st-last-link')).toContain('listening=read1');
  });

  it('hashes full words, persists defaultRate/defaultFont, and merges customPassages when loading Saved Trails', () => {
    const { window, doc } = mountTeacherPage();

    const sharedPrefix = 'habitat | the natural home where a plant or animal lives\npredator | an animal that hunts others\n';
    doc.getElementById('st-subject').value = 'vocab';
    doc.getElementById('st-title').value = 'Science Unit';
    doc.getElementById('st-seed').value = 'sci-1';
    doc.getElementById('st-words').value = sharedPrefix + 'solid | holds its own shape';
    doc.getElementById('st-default-rate').value = '0.8';
    doc.getElementById('st-default-rate').dispatchEvent(new window.Event('change'));
    doc.getElementById('st-default-font').value = 'friendly';
    doc.getElementById('st-default-font').dispatchEvent(new window.Event('change'));

    // Save custom passage A into this trail
    doc.getElementById('st-custom-title').value = 'Pond Notes';
    doc.getElementById('st-custom-text').value = 'Frogs rest on cool lily pads. Dragonflies dart over the water.';
    doc.getElementById('st-custom-text').dispatchEvent(new window.Event('input'));
    doc.getElementById('st-save-custom-lib').click();
    doc.getElementById('st-save-trail').click();

    // Edit words strictly AFTER character 80 (same title/subject/seed) -> must save as a second distinct trail
    doc.getElementById('st-words').value = sharedPrefix + 'liquid | flows to fit its container';
    doc.getElementById('st-default-rate').value = '1.15';
    doc.getElementById('st-default-rate').dispatchEvent(new window.Event('change'));
    doc.getElementById('st-default-font').value = 'serif';
    doc.getElementById('st-default-font').dispatchEvent(new window.Event('change'));
    doc.getElementById('st-save-trail').click();

    const savedRows = [...doc.querySelectorAll('#st-saved-list [data-st-load-trail]')];
    expect(savedRows).toHaveLength(2);

    // Replace browser custom-passage library with a different passage B, then load trail #1 (which had Pond Notes)
    const api = window.AlloPacketStoryTrail;
    const beforeIds = api.loadSavedCustomPassages(window).map((p) => p.id);
    beforeIds.forEach((id) => api.deleteSavedCustomPassage(window, id));
    api.saveCustomPassageToLibrary(window, {
      title: 'Existing Library Story',
      scene: 'bee',
      text: 'A fuzzy bee visits bright yellow clover.',
    });
    expect(api.loadSavedCustomPassages(window).map((p) => p.title)).toEqual(['Existing Library Story']);

    // Load the first-saved trail (row index 1 since newest is first)
    savedRows[1].click();
    expect(doc.getElementById('st-default-rate').value).toBe('0.8');
    expect(doc.getElementById('st-default-font').value).toBe('friendly');
    expect(doc.getElementById('st-words').value).toContain('solid | holds its own shape');

    // Pond Notes must be merged into custom passages library even though Existing Library Story already existed
    const mergedTitles = api.loadSavedCustomPassages(window).map((p) => p.title);
    expect(mergedTitles).toContain('Pond Notes');
    expect(mergedTitles).toContain('Existing Library Story');
  });

  it('surfaces actionable Mailbox Lite error reasons instead of discarding err.message', async () => {
    const { window, doc } = mountTeacherPage();
    const api = window.AlloPacketStoryTrail;
    const liteApi = window.AlloPacketMailboxLiteTurnIn;

    // Build a valid Mailbox Lite turn-in link and connect
    const roomKey = 'L1.' + 'a'.repeat(64);
    const turnInHref = liteApi.buildStudentTurnInUrl('http://127.0.0.1/packets-story-trail.html', {
      endpoint: 'https://script.google.com/macros/s/AKfycbTestRoom123/exec',
      code: 'ABCD23',
      roomKey,
    });
    doc.getElementById('st-mailbox-input').value = turnInHref;
    doc.getElementById('st-mailbox-connect').click();

    // Complete one trail run so a lastResult exists for Turn In
    doc.querySelector('[data-st-action="start-trail"]').click();
    let guard = 0;
    while (guard++ < 80) {
      if (doc.querySelector('[data-st-action="place-pending"]')) break;
      const enter = doc.querySelector('[data-st-action="enter-stop"]');
      if (enter) { enter.click(); continue; }
      const next = doc.querySelector('[data-st-action="next-trial"]');
      if (next) { next.click(); continue; }
      const choices = [...doc.querySelectorAll('[data-st-choice]')];
      if (choices.length) {
        for (const btn of choices) {
          btn.click();
          if (doc.querySelector('[data-st-post-decode="1"]')) break;
        }
      }
    }
    expect(doc.querySelector('[data-st-action="place-pending"]')).toBeTruthy();

    // Stub submission ID + sendStudentResult in JSDOM (no Web Crypto subtle) to reject with an actionable error message
    liteApi.generateSubmissionId = () => 'sub-wave2-test';
    liteApi.sendStudentResult = async () => {
      throw new Error("Your teacher's live turn-in session is closed. Save the file to your device instead.");
    };

    doc.getElementById('st-mailbox-send').click();
    await new Promise((r) => setTimeout(r, 30));

    const msg = doc.getElementById('st-mailbox-status').textContent;
    expect(msg).toContain('Could not confirm turn-in:');
    expect(msg).toContain("Your teacher's live turn-in session is closed.");
    expect(msg).toContain('You can retry here.');
  });
});
