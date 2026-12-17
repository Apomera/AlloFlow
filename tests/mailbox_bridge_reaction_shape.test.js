// A student's own reaction entry is one fixed-shape leaf (2026-12 security audit):
// free-form or oversized data there could fill the shared session document.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const read = (f) => fs.readFileSync(path.join(process.cwd(), f), 'utf8');
const load = (source) => {
  const context = vm.createContext({});
  vm.runInContext(source, context);
  return context;
};
const data = { roster: { u: { uid: 'u', name: 'Calm Otter' } } };
const NOW = 1797000000000;

describe('Class Mailbox reaction leaf', () => {
  const full = load(read('apps_script/session_mailbox/Code.gs'));
  const allowed = (updates) => full.participantCanPatchSession(updates, 'u', data);

  it('accepts exactly the three reactions with an integer timestamp', () => {
    for (const emoji of ['👍', '🤔', '❓']) {
      expect(allowed({ 'bridgeReactions.u': { emoji, timestamp: NOW } })).toBe(true);
    }
  });

  it('refuses free-form, oversized, nested and other-student writes', () => {
    const bad = [
      { 'bridgeReactions.u': { emoji: '👍', timestamp: NOW, pad: 'x'.repeat(80000) } },
      { 'bridgeReactions.u': { emoji: 'x'.repeat(80000), timestamp: NOW } },
      { 'bridgeReactions.u': { anything: { nested: true } } },
      { 'bridgeReactions.u': 'ready' },
      { 'bridgeReactions.u': { emoji: '👍', timestamp: 1.5 } },
      { 'bridgeReactions.u': { emoji: '👍', timestamp: -1 } },
      { 'bridgeReactions.u': { emoji: '👍' } },
      { 'bridgeReactions.u': { __op: 'deleteField' } },
      { 'bridgeReactions.u.emoji': '👍' },
      { 'bridgeReactions.u.pad.deep': 'x' },
      { 'bridgeReactions.other': { emoji: '👍', timestamp: NOW } },
    ];
    for (const updates of bad) expect(allowed(updates), JSON.stringify(updates).slice(0, 80)).toBe(false);
  });

  it('keeps the same rule in every shipped copy of the script', () => {
    const moduleSource = load('var window = {}; var console = { log() {} };' + read('mailbox_script_source_module.js') + '; var out = window.AlloModules.MailboxScriptSource.source;').out;
    expect(moduleSource).toBe(read('apps_script/session_mailbox/Code.gs'));
    expect(read('desktop/web-app/public/apps_script/session_mailbox/Code.gs')).toBe(read('apps_script/session_mailbox/Code.gs'));
  });
});

describe('Mailbox Lite reaction leaf (sealed values)', () => {
  const lite = load(require('../dev-tools/build_mailbox_lite.cjs')());
  const box = (n) => 'E1.' + 'A'.repeat(16) + '.' + 'B'.repeat(n);
  const allowed = (updates) => lite.participantCanPatchSession(updates, 'u', data);

  it('accepts two small sealed fields and nothing else', () => {
    expect(allowed({ 'bridgeReactions.u': { emoji: box(40), timestamp: box(40) } })).toBe(true);
    expect(allowed({ 'bridgeReactions.u': { emoji: box(40), timestamp: box(40), pad: box(40) } })).toBe(false);
    expect(allowed({ 'bridgeReactions.u': { emoji: box(5000), timestamp: box(40) } })).toBe(false);
    expect(allowed({ 'bridgeReactions.u': { emoji: '👍', timestamp: NOW } })).toBe(false);
    expect(allowed({ 'bridgeReactions.u.pad': box(40) })).toBe(false);
  });

  it('is the script embedded in the shipped Lite modules', () => {
    const script = require('../dev-tools/build_mailbox_lite.cjs')();
    for (const file of ['packets_mailbox_lite_source.js', 'desktop/web-app/public/packets_mailbox_lite_source.js', 'view_share_session_surfaces_module.js', 'desktop/web-app/public/view_share_session_surfaces_module.js']) {
      expect(read(file), file).toContain(JSON.stringify(script).slice(1, -1).slice(0, 2000));
      expect(read(file), file).toContain('function validBridgeReaction');
    }
  });
});
