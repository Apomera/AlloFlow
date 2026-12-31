// @vitest-environment node
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { Script } from 'node:vm';
import { describe, expect, it } from 'vitest';

const root = path.resolve(import.meta.dirname, '..');
const build = new Script(readFileSync(path.join(root, 'build.js'), 'utf8'), { filename: 'build.js' });

// Exercise the CLI without giving a regression any access to writes or subprocesses.
function preview(args, dirty = false, dry = true) {
  const actions = [];
  const messages = [];
  const log = message => messages.push(String(message));
  const checked = key => onlyCheck => actions.push([key, onlyCheck]);
  const delivery = {
    assertPrivateLoaderCoverage() { actions.push('coverage'); },
    buildManifest({ fallbackCommit }) {
      actions.push(['manifest', fallbackCommit]);
      return { assets: {}, releaseId: 'fixture' };
    },
    assertVendorAssets: () => ({}), assertRuntimeAssets: () => ({}),
    buildBlock() {}, buildHostBlock() {}, replaceBlock: text => text, replaceHostBlock: text => text,
    run: checked('sounds'), sync: checked('documents'),
  };
  const context = {
    __dirname: root,
    process: {
      argv: ['node', 'build.js', ...(dry ? ['--dry-run'] : []), ...args], env: {},
      exit(code) { actions.push(['exit', code]); throw new Error('exit ' + code); },
    },
    console: { log, warn: log, error: log },
    require(id) {
      if (id === 'path') return path;
      if (id === 'crypto') return {};
      if (id === 'fs') return {
        existsSync(file) {
          if (file.endsWith('_source.jsx')) actions.push('compiler');
          return file.endsWith('AlloFlowANTI.txt');
        },
        readFileSync: () => '', readdirSync: () => [],
      };
      if (id === 'child_process') return {
        execSync(command) { actions.push(command); },
        execFileSync(file, params) {
          if (file === 'git' && params.includes('rev-parse')) return 'a'.repeat(40);
          if (file === 'git' && params.includes('status')) return dirty ? ' M view_voice_commands_module.js\0' : '';
          actions.push(['unexpected subprocess', file, params[0]]);
        },
      };
      if (id.startsWith('./dev-tools/')) return delivery;
      throw new Error('Unexpected require ' + id);
    },
  };
  // The dirty-tree guard catches git errors, so inspect its diagnostic separately.
  return { run: () => build.runInNewContext(context, { timeout: 3000 }), actions, messages };
}

describe('read-only build preview', () => {
  it.each(['dev', 'prod'])('checks existing %s files without running generators', mode => {
    const p = preview(['--mode=' + mode, '--shell-only']);
    p.run();
    expect(p.actions).toEqual([
      ...(mode === 'prod' ? [expect.stringContaining('verify_module_registry')] : []),
      'coverage', ['sounds', true], ['documents', true], ['manifest', mode === 'prod' ? 'a'.repeat(40) : null],
    ]);
    expect(p.messages.join(' ')).toContain('no files written');
  });

  it('keeps the production dirty-module warning and skips the compiler even on failure', () => {
    const p = preview(['--mode=prod'], true);
    p.run();
    expect(p.messages.join(' ')).toContain('UNCOMMITTED MODULE FILES');
    expect(p.actions).toContainEqual(['exit', 1]);
    expect(p.actions).not.toContain('compiler');
    expect(p.actions).not.toContainEqual(expect.arrayContaining(['unexpected subprocess']));
  });

  it.each(['--copy-student-shell', '--compile', '--compile-only=DocPipeline'])('rejects %s before a write', flag => {
    const p = preview([flag]);
    expect(p.run).toThrow('exit 1');
    expect(p.messages.join(' ')).toContain('--dry-run');
    expect(p.actions).toEqual([['exit', 1]]);
  });

  it('still runs the mailbox and compiler on a real production build', () => {
    const p = preview(['--mode=prod'], true, false);
    // The CLI catches our simulated git exit. Stop at the first absent filesystem writer.
    expect(p.run).toThrow();
    expect(p.actions[0][2]).toMatch(/embed_mailbox_script\.cjs$/);
    expect(p.actions).toContain('compiler');
    expect(p.actions).toContainEqual(['exit', 1]);
  });
});
