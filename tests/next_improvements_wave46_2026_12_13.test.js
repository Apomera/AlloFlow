import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = path.resolve(__dirname, '..');

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

describe('Wave 46: Maker quick-add & search keyboard safety, AAC symbol Escape & multilingual folding', () => {
  it('adds multilingual folding and guarded Escape clear to My Words & word list search plus repeat/modifier Enter guards in packets-make.js', () => {
    const src = fs.readFileSync(path.join(ROOT, 'packets-make.js'), 'utf8');

    // Quick-add (#ws-quick-word) and #f-add Enter guards
    expect(src).toMatch(/inp\.addEventListener\('keydown', function \(ev\) \{\s*if \(ev\.isComposing \|\| ev\.keyCode === 229\) return;\s*if \(ev\.repeat \|\| ev\.ctrlKey \|\| ev\.metaKey \|\| ev\.altKey \|\| ev\.shiftKey\) return;/);
    expect(src).toMatch(/\$\('f-add'\)\.addEventListener\('keydown', function \(event\) \{ if \(event\.isComposing \|\| event\.keyCode === 229\) return; if \(event\.key === 'Enter'\) \{ if \(event\.repeat \|\| event\.ctrlKey \|\| event\.metaKey \|\| event\.altKey \|\| event\.shiftKey\) return;/);

    // #f-find and #my-words-find Escape clear guards
    expect(src).toMatch(/\$\('f-find'\)\.addEventListener\('keydown', function \(event\) \{\s*if \(!event \|\| event\.repeat \|\| event\.isComposing \|\| event\.keyCode === 229 \|\| event\.ctrlKey \|\| event\.metaKey \|\| event\.altKey\) return;\s*if \(event\.key === 'Escape' && \$\('f-find'\)\.value\)/);
    expect(src).toMatch(/\$\('my-words-find'\)\.addEventListener\('keydown', function \(ev\) \{\s*if \(!ev \|\| ev\.repeat \|\| ev\.isComposing \|\| ev\.keyCode === 229 \|\| ev\.ctrlKey \|\| ev\.metaKey \|\| ev\.altKey\) return;\s*if \(ev\.key === 'Escape' && this\.value\)/);

    // Extract and test foldMyWordSearch live on Latin accents and Arabic harakat/alef/tatweel
    const m = /var foldMyWordSearch = (function \(s\) \{[\s\S]*?\});/.exec(src);
    expect(m).not.toBeNull();
    const fold = vm.runInNewContext('(' + m[1] + ')');
    expect(fold('café')).toBe('cafe');
    expect(fold('أَحْمَـد')).toBe('احمد');
    expect(fold('موسى')).toBe('موسي');
  });

  it('guards quick-add Enter against repeat/modifiers across Math Check, Math Fact Practice, Quick Naming, and Vocabulary makers', () => {
    const files = [
      'packets-check.js',
      'packets-math-practice.js',
      'packets-symbol-runner.js',
      'packets-vocab.js'
    ];
    for (const f of files) {
      const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
      expect(src, f).toMatch(/inp\.addEventListener\('keydown', function \(ev\) \{\s*if \(ev\.isComposing \|\| ev\.keyCode === 229\) return;\s*if \(ev\.repeat \|\| ev\.ctrlKey \|\| ev\.metaKey \|\| ev\.altKey \|\| ev\.shiftKey\) return;\s*if \(ev\.key === 'Enter'\)/);
    }
  });

  it('adds guarded Enter and Escape panel-close + focus-return in AAC Board Maker and full Arabic folding + guarded Escape in Maze Maker', () => {
    const aacSrc = fs.readFileSync(path.join(ROOT, 'packets-aac.js'), 'utf8');
    expect(aacSrc).toMatch(/\$\('t-sym-query'\)\.addEventListener\('keydown', function \(e\) \{\s*if \(e\.isComposing \|\| e\.keyCode === 229\) return;\s*if \(e\.repeat \|\| e\.ctrlKey \|\| e\.metaKey \|\| e\.altKey\) return;\s*if \(e\.key === 'Enter' && !e\.shiftKey\) \{ e\.preventDefault\(\); runSymbolSearch\(\); \}\s*else if \(e\.key === 'Escape' && \$\('t-sym-panel'\) && !\$\('t-sym-panel'\)\.hidden\)/);

    const mazeSrc = fs.readFileSync(path.join(ROOT, 'packets-maze.js'), 'utf8');
    expect(mazeSrc).toMatch(/if \(ev && !ev\.repeat && !ev\.isComposing && ev\.keyCode !== 229 && !ev\.ctrlKey && !ev\.metaKey && !ev\.altKey && ev\.key === 'Escape' && inp\.value\)/);

    const m = /(function foldPassageSearchText\(s\) \{[\s\S]*?\n  \})/.exec(mazeSrc);
    expect(m).not.toBeNull();
    const foldPassage = vm.runInNewContext('(' + m[1] + ')');
    expect(foldPassage('Gárdèn')).toBe('garden');
    expect(foldPassage('إِبْرَاهِيم')).toBe('ابراهيم');
    expect(foldPassage('عيسى')).toBe('عيسي');
  });

  it('maintains 4-copy SHA-256 mirror parity for all 7 Wave 46 deliverables', () => {
    const files = [
      'packets-make.js',
      'packets-check.js',
      'packets-math-practice.js',
      'packets-symbol-runner.js',
      'packets-vocab.js',
      'packets-aac.js',
      'packets-maze.js'
    ];
    const dirs = presentCopies([
      ROOT,
      path.join(ROOT, 'desktop', 'web-app', 'public'),
      path.join(ROOT, 'desktop', 'web-app', 'build'),
      path.join(ROOT, 'desktop', 'app-build')
    ]);
    for (const f of files) {
      const expected = sha256(path.join(ROOT, f));
      for (const dir of dirs) {
        expect(sha256(path.join(dir, f))).toBe(expected);
      }
    }
  });
});
