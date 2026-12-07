import { beforeAll, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const md = resolve(process.cwd(), 'desktop/web-app/node_modules');

const STRICT_STATIC_CSP = "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; object-src 'none';";
const STRICT_STATIC_IMG_CSP = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'; object-src 'none';";

beforeAll(() => {
  const React = require(resolve(md, 'react'));
  global.React = window.React = React;
  global.ReactDOM = window.ReactDOM = require(resolve(md, 'react-dom'));
  delete window.AlloModules;
  loadAlloModule('communications_studio_module.js');
  loadAlloModule('family_announcements_module.js');
  loadAlloModule('meeting_docs_module.js');
  loadAlloModule('udl_walkthrough_module.js');
  loadAlloModule('school_rewards_module.js');
});

describe('Wave 11: Strict CSP and no-referrer hardening across educator & student HTML exports', () => {
  it('hardens Communications Studio printable HTML with zero-script CSP and XSS escaping', () => {
    const html = window.AlloModules.CommunicationsStudio._testing.csPrintHtml(
      'Conference <script>alert(1)</script>',
      [{ label: 'Note', text: 'Great growth <img src=x onerror=alert(1)>' }],
      { nameLine: true, disclosure: true },
    );
    expect(html).toContain(`content="${STRICT_STATIC_IMG_CSP}"`);
    expect(html).toContain('<meta name="referrer" content="no-referrer">');
    expect(html).toContain('<meta name="viewport" content="width=device-width,initial-scale=1">');
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/\bonclick\s*=/i);
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  });

  it('hardens Family Announcements packet and single-language HTML exports with zero-script CSP', () => {
    const F = window.AlloModules.FamilyAnnouncements._testing;
    const es = F.FAMANN_LANGS.find(l => l.tag === 'es');
    const ann = {
      title: 'Back to School <script>x</script>',
      date: '2026-12-03',
      text: 'Welcome families!',
    };
    const entry = { lang: es, text: '¡Bienvenidas familias!', status: 'done' };

    for (const html of [F.famannPacketHtml(ann, [entry]), F.famannSingleHtml(ann, entry)]) {
      expect(html).toContain(`content="${STRICT_STATIC_CSP}"`);
      expect(html).toContain('<meta name="referrer" content="no-referrer">');
      expect(html).not.toMatch(/<script\b/i);
      expect(html).not.toMatch(/\bonclick\s*=/i);
      expect(html).toContain('&lt;script&gt;x&lt;/script&gt;');
    }
  });

  it('hardens Meeting Docs HTML export with zero-script CSP and no-referrer', () => {
    const html = window.AlloModules.MeetingDocs._testing.meetdocsMeetingHtml(
      {
        title: 'IEP Sync <script>bad()</script>',
        date: '2026-12-03',
        templateName: 'SST',
        sections: { summary: 'Notes & follow-up' },
        decisions: [{ text: 'Add audio read-aloud', verified: true }],
        actionItems: [{ text: 'Share study sheet', owner: 'Team', due: 'Friday', verified: true }],
      },
      { sections: [{ id: 'summary', title: 'Summary' }] },
    );
    expect(html).toContain(`content="${STRICT_STATIC_IMG_CSP}"`);
    expect(html).toContain('<meta name="referrer" content="no-referrer">');
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/\bonclick\s*=/i);
    expect(html).toContain('&lt;script&gt;bad()&lt;/script&gt;');
  });

  it('hardens UDL Walkthrough feedback HTML export with zero-script CSP and no-referrer', () => {
    const html = window.AlloModules.UdlWalkthrough._testing.udlwalkFeedbackHtml(
      {
        date: '2026-12-03',
        durationMin: 15,
        observer: { initials: 'AP' },
        ratings: {},
        studentIndicators: [],
        summaryNote: 'Strong scaffolds <script>x</script>',
      },
      { id: 't1', name: 'Ms. Rivera', code: 'T-01' },
      false,
    );
    expect(html).toContain(`content="${STRICT_STATIC_CSP}"`);
    expect(html).toContain('<meta name="referrer" content="no-referrer">');
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/\bonclick\s*=/i);
    expect(html).toContain('&lt;script&gt;x&lt;/script&gt;');
  });

  it('hardens School Rewards IT handoff HTML with locked CSP, no-referrer, and apostrophe escaping', () => {
    const html = window.AlloModules.SchoolRewards._testing.srHandoffHtml(
      { schoolName: "O'Connor <Elementary>", allowedDomain: 'school.edu' },
      'function setup() {}',
      {},
    );
    expect(html).toContain(
      "content=\"default-src 'none'; style-src 'unsafe-inline'; script-src 'sha256-CTOG6GhkyPl93PhdKjdWZJAnokSMLDJ73DYk1Fwoh/w='; base-uri 'none'; form-action 'none'; object-src 'none';\""
    );
    expect(html).toContain('<meta name="referrer" content="no-referrer">');
    expect(html).toContain('O&#39;Connor &lt;Elementary&gt;');
  });

  it('hardens built Seating Chart, Games print sheet, and StoryForge print exports without inline print onclick handlers', () => {
    const seatingBuilt = readFileSync(resolve(process.cwd(), 'seating_chart_module.js'), 'utf8');
    expect(seatingBuilt).toContain("default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'; object-src 'none';");
    expect(seatingBuilt).toContain('<meta name="referrer" content="no-referrer">');

    const gamesBuilt = readFileSync(resolve(process.cwd(), 'games_module.js'), 'utf8');
    expect(gamesBuilt).toContain("default-src 'none'; style-src 'self' 'unsafe-inline' https: blob:; img-src data: blob:; font-src 'self' data: https:; base-uri 'none'; form-action 'none'; object-src 'none';");
    expect(gamesBuilt).toContain('<meta name="referrer" content="no-referrer">');
    expect(gamesBuilt).toMatch(/data-allo-print-trigger["'],\s*["']true["']|data-allo-print-trigger="true"/);
    expect(gamesBuilt).not.toContain('onclick="window.print()"');

    const sfBuilt = readFileSync(resolve(process.cwd(), 'story_forge_module.js'), 'utf8');
    expect(sfBuilt).toContain("default-src 'none'; style-src 'unsafe-inline'; img-src data: blob: https:; base-uri 'none'; form-action 'none'; object-src 'none';");
    expect(sfBuilt).toContain("default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; object-src 'none';");
    expect(sfBuilt).toContain("default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob: https:; media-src data: blob:; base-uri 'none'; form-action 'none'; object-src 'none';");
    expect(sfBuilt).toContain('data-sf-print-btn="true"');
    expect(sfBuilt).not.toContain('onclick="window.print()"');
  });
});
