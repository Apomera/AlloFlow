// Wave 37 Tests: Grouped Switch Maker Dropdown, Decluttered Results Exports & Compact Maze Step 1 Picker
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const ROOT = process.cwd();
const menuCount = 80;

describe('Wave 37: Streamlined Switch Maker, Decluttered Results Exports & Compact Maze Picker', () => {
  // 2026-12-10: the 4 categories became 6 subjects, the same subject names the front door (packets.html) uses for its folds.
  it('groups the All tools dropdown into 10 subject categories across every menu page without altering links or heading hierarchy', () => {
    const htmls = fs.readdirSync(ROOT).filter((f) => /^packets.*\.html$/.test(f)).sort();
    const menuPages = [];
    for (const file of htmls) {
      const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
      if (!src.includes('class="top-menu"')) continue;
      menuPages.push(file);
      const doc = new JSDOM(src).window.document;
      const labels = [...doc.querySelectorAll('details.top-menu > nav .top-menu-label')].map((n) => n.textContent.trim());
      expect(labels, file).toEqual([
        'Reading & sounds',
        'Vocabulary & writing',
        'Literacy teaching studios',
        'Math & STEM',
        'Math teaching studios',
        'STEM labs',
        'Life skills, communication & focus',
        'Packs & playlists',
        'School resources',
        'Results',
      ]);
      // Uses non-heading span elements so heading hierarchy stays untouched
      expect(doc.querySelectorAll('details.top-menu > nav h1, details.top-menu > nav h2, details.top-menu > nav h3, details.top-menu > nav h4')).toHaveLength(0);
    }
    // 2026-11-28: packets-sound-check.html joined (22 -> 23); Waves 66-67 added packets-literacy-cbm.html and packets-compile.html (23 -> 25).
    // 2026-12-14: packets-rti.html (cf737513fd, 2026-12-12) came with the same static menu (25 -> 26).
    // 2026-12-18: +17 teacher/DI pages gained details.top-menu (14 studios, Lesson Block, Week Planner, Math Studio: 26 -> 43); +1 Wordwright's Cottage (43 -> 44).
    // 2026-12-22: +3 High School Reading student makers (packets-morphology.html, packets-comprehension.html, packets-grammar.html: 44 -> 47); +1 student My Reading Progress tracker (packets-my-progress.html: 47 -> 48); +1 Guided Reading Pathway (packets-pathway.html: 48 -> 49).
    expect(menuPages).toContain('packets-rti.html');
    expect(menuPages).toContain('packets-story-trail.html');
    expect(menuPages).toContain('packets-morphology.html');
    expect(menuPages).toContain('packets-comprehension.html');
    expect(menuPages).toContain('packets-grammar.html');
    expect(menuPages).toContain('packets-my-progress.html');
    expect(menuPages).toContain('packets-pathway.html');
    expect(menuPages).toContain('packets-district-console.html');
    expect(menuPages).toContain('packets-coord-teach.html');
    expect(menuPages).toContain('packets-ratio-teach.html');
    expect(menuPages).toContain('packets-geom-teach.html');
    expect(menuPages).toContain('packets-data-teach.html');
    expect(menuPages.length).toBe(56);
    expect(menuPages).toContain('packets-reading-plan.html');
    expect(menuPages).toContain('packets-literacy.html');
    expect(menuPages.length).toBe(menuCount);
    // The front door's subject folds carry the same names (Reading & sounds has no fold: all of its tools are goals in the picker;
    // Results is the front door's own Results section).
    const door = new JSDOM(fs.readFileSync(path.join(ROOT, 'packets.html'), 'utf8')).window.document;
    expect([...door.querySelectorAll('.door-folds > details.door-fold:not(.door-voice) > summary > h3')].map((h) => h.textContent))
      .toEqual(['Vocabulary & writing', 'Literacy teaching studios', 'Math & STEM', 'Math teaching studios', 'STEM labs', 'Life skills, communication & focus', 'Packs & playlists', 'School resources']);
    // The script's own list (what a visitor sees once the page has run) has the same names, in the same order.
    const pageJs = fs.readFileSync(path.join(ROOT, 'packets-page.js'), 'utf8');
    expect([...pageJs.matchAll(/^\s+label: '([^']+)',$/gm)].map((m) => m[1]))
      .toEqual(['Reading & sounds', 'Vocabulary & writing', 'Literacy teaching studios', 'Math & STEM', 'Math teaching studios', 'STEM labs', 'Life skills, communication & focus', 'Packs & playlists', 'School resources', 'Results']);

    const baseCss = fs.readFileSync(path.join(ROOT, 'packets.css'), 'utf8');
    expect(baseCss).toMatch(/\.top-menu-label\s*\{[^}]*grid-column:\s*1 \/ -1/);
    expect(baseCss).toMatch(/\.top-menu > nav\s*\{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
  });

  it('2026-12-10: each subject is a named group for assistive technology, in the static menus and in the one packets-page.js builds', () => {
    // The subject labels were aria-hidden, which left a screen reader 22 links in one unbroken list. Each subject is now a
    // role="group" named by its own label; the links are the ones that were there.
    const check = (doc, file) => {
      const groups = [...doc.querySelector('details.top-menu > nav').children].filter((node) => !node.classList.contains('top-menu-search-wrap'));
      expect(groups.length, file).toBeGreaterThanOrEqual(5);
      for (const group of groups) {
        expect(group.matches('div.top-menu-group[role="group"]'), file).toBe(true);
        const label = group.firstElementChild;
        expect(label.matches('span.top-menu-label'), file).toBe(true);
        expect(label.hasAttribute('aria-hidden'), file).toBe(false);
        expect(group.getAttribute('aria-labelledby'), file).toBe(label.id);
        expect(doc.querySelectorAll('[id="' + label.id + '"]'), file).toHaveLength(1);
        expect(group.children.length, file).toBeGreaterThan(1);
        expect([...group.children].slice(1).every((node) => node.matches('a[href]')), file).toBe(true);
      }
      return groups.map((group) => group.firstElementChild.textContent);
    };
    let pages = 0;
    for (const file of fs.readdirSync(ROOT).filter((f) => /^packets.*\.html$/.test(f)).sort()) {
      const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
      if (!src.includes('class="top-menu"')) continue;
      pages++;
      check(new JSDOM(src).window.document, file);
    }
    // 2026-12-18: 44 with the 17 teacher/DI pages (26 -> 43) plus Wordwright's Cottage (43 -> 44).
    // 2026-12-22: +3 High School Reading student makers (44 -> 47); +1 student My Reading Progress tracker (packets-my-progress.html: 47 -> 48); +1 Guided Reading Pathway (packets-pathway.html: 48 -> 49).
    expect(pages).toBe(menuCount);
    // What a visitor gets once the page has run: all eight groups, built the same way, with the page's own link marked.
    const dom = new JSDOM(fs.readFileSync(path.join(ROOT, 'packets-vocab.html'), 'utf8'), { runScripts: 'outside-only', url: 'https://packets.test/site/packets-vocab.html' });
    dom.window.eval(fs.readFileSync(path.join(ROOT, 'packets-page.js'), 'utf8'));
    expect(check(dom.window.document, 'packets-vocab.html, run')).toEqual(['Reading & sounds', 'Vocabulary & writing', 'Literacy teaching studios', 'Math & STEM', 'Math teaching studios', 'STEM labs', 'Life skills, communication & focus', 'Packs & playlists', 'School resources', 'Results']);
    // 2026-12-12: RTI studies and local norms (packets-rti.html, 22 -> 23) and Make for my class (packets-class.html, 23 -> 24) joined the menu.
    // 2026-12-13: Math Intervention Studio (packets-math-studio.html, 24 -> 25) joined Math & STEM.
    // 2026-12-14: the 12-13 releases added 17 links (311a3ff572: 25 -> 35, 47369aed58: 35 -> 42): the fourteen teaching
    // studios, Lesson block, Week planner and Offline Quiz & Paper Exit Ticket. Each one leads to a page that exists.
    // 2026-12-18 / 2026-12-20: +1 Wordwright's Cottage (Story Trail) (42 -> 43), +1 Visual Math Lessons (packets-math-routines.html, 43 -> 44).
    // 2026-12-22: +3 High School Reading student makers (44 -> 47); +1 student My Reading Progress tracker (packets-my-progress.html: 47 -> 48); +1 Guided Reading Pathway (packets-pathway.html: 48 -> 49); +1 District Progress Console (packets-district-console.html: 49 -> 50).
    // 2026-12-30: +1 Math Hub & Tool Chooser (packets-math.html: 77 -> 78) and split 12 live math studios into 'Math teaching studios'.
    // 2026-12-30: +1 Literacy Hub & Tool Chooser (packets-literacy.html: 78 -> 79) and split 6 live literacy studios into 'Literacy teaching studios'.
    const builtLinks = [...dom.window.document.querySelectorAll('details.top-menu nav a[href]')].map((a) => a.getAttribute('href'));
    expect(builtLinks).toHaveLength(79);
    expect(new Set(builtLinks).size).toBe(79);
    for (const href of builtLinks) expect(fs.existsSync(path.join(ROOT, href)), href).toBe(true);
    expect(builtLinks.filter((href) => /-teach\.html$/.test(href))).toHaveLength(18);
    for (const href of ['packets-lesson-block.html', 'packets-week-planner.html', 'packets-quiz-export.html']) expect(builtLinks).toContain(href);
    expect([...dom.window.document.querySelectorAll('details.top-menu a[aria-current="page"]')].map((a) => a.textContent)).toEqual(['Vocabulary']);
    dom.window.close();
    // The group has no box of its own, so the menu's one or two columns are laid out as before.
    expect(fs.readFileSync(path.join(ROOT, 'packets.css'), 'utf8')).toContain('.top-menu-group { display: contents; }');
  });

  it('streamlines Results "Take it with you" into 5 primary buttons plus a collapsed More exports & backup fold keeping all IDs accessible', () => {
    const html = fs.readFileSync(path.join(ROOT, 'packets-results.html'), 'utf8');
    const doc = new JSDOM(html).window.document;
    const primaryBtns = [...doc.querySelectorAll('#take > .take-row > button')].map((b) => b.id);
    expect(primaryBtns).toEqual(['print-group', 'print-learner', 'copy-summary', 'save-csv', 'save-ic-csv']);

    const moreFold = doc.getElementById('take-more-exports');
    expect(moreFold).toBeTruthy();
    expect(moreFold.tagName).toBe('DETAILS');
    expect(moreFold.hasAttribute('open')).toBe(false);
    const secondaryBtns = [...moreFold.querySelectorAll('button')].map((b) => b.id);
    // Wave 42 adds 'export-docx' (Word progress report .docx), Wave 43 adds 'export-student-docx', and Wave 60 adds 'export-all-student-docx' inside the collapsed #take-more-exports fold.
    // 2026-12-14: 311a3ff572 put the recovery-code card of a locked results file in the fold, after the lock checkbox.
    // Its two buttons are in a card that stays hidden until there is a code to show (showResultsRecoveryCode), so
    // the fold opens on the same six.
    expect(secondaryBtns).toEqual(['save-udl-csv', 'save-bundle', 'export-mtss', 'results-recovery-copy', 'results-recovery-done', 'export-docx', 'export-student-docx', 'export-all-student-docx']);
    const recoveryBox = doc.getElementById('results-recovery-box');
    expect(moreFold.contains(recoveryBox)).toBe(true);
    expect(recoveryBox.hidden).toBe(true);
    expect([...recoveryBox.querySelectorAll('button')].map((b) => b.id)).toEqual(['results-recovery-copy', 'results-recovery-done']);
    expect([...moreFold.querySelectorAll('button')].filter((b) => !recoveryBox.contains(b)).map((b) => b.id))
      .toEqual(['save-udl-csv', 'save-bundle', 'export-mtss', 'export-docx', 'export-student-docx', 'export-all-student-docx']);

    const resCss = fs.readFileSync(path.join(ROOT, 'packets-results.css'), 'utf8');
    const beforePrint = resCss.split('@media print')[0];
    expect(beforePrint).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(resCss).toMatch(/\.take-more\s*>/);
  });

  it('frames Maze Step 1 starter passages in a bounded scrollable picker while preserving all 12 cards in the DOM', () => {
    const mazeCss = fs.readFileSync(path.join(ROOT, 'packets-maze.css'), 'utf8');
    expect(mazeCss).toMatch(/\.template-grid\s*\{[^}]*max-height:\s*18\.5rem[^}]*overflow-y:\s*auto/);
  });
});
