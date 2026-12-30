import { afterEach, describe, expect, it, vi } from 'vitest';
import crypto, { webcrypto } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha256File = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');

const setupApi = require(path.join(ROOT, 'packets_district_setup.js'));

function readStoreZipEntries(buf) {
  const b = Buffer.from(buf);
  const out = {};
  let off = 0;
  while (off + 30 <= b.length && b.readUInt32LE(off) === 0x04034b50) {
    const compSize = b.readUInt32LE(off + 18);
    const nameLen = b.readUInt16LE(off + 26);
    const extraLen = b.readUInt16LE(off + 28);
    const name = b.slice(off + 30, off + 30 + nameLen).toString('utf8');
    const dataStart = off + 30 + nameLen + extraLen;
    out[name] = b.slice(dataStart, dataStart + compSize);
    off = dataStart + compSize;
  }
  return out;
}

const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
  vi.restoreAllMocks();
});

function mountSetupInJsdom() {
  const html = read('packets-district-setup.html');
  const dom = new JSDOM(html, {
    url: 'https://packets.school.test/packets-district-setup.html',
    runScripts: 'outside-only',
  });
  const win = dom.window;
  const doc = win.document;
  openWindows.push(win);

  Object.defineProperty(win, 'crypto', { configurable: true, value: webcrypto });

  const localSetSpy = vi.spyOn(win.Storage.prototype, 'setItem');
  const copied = [];
  Object.defineProperty(win.navigator, 'clipboard', {
    configurable: true,
    value: { writeText: vi.fn(async (t) => { copied.push(String(t)); }) },
  });

  const downloaded = [];
  win.URL.createObjectURL = (blob) => {
    downloaded.push(blob);
    return 'blob:gws-setup-' + downloaded.length;
  };
  win.URL.revokeObjectURL = () => {};
  win.HTMLAnchorElement.prototype.click = function () {};

  const ctx = dom.getInternalVMContext();
  for (const script of ['packets-page.js', 'packets_qr_crypto.js', 'packets_zip.js', 'packets_docx.js', 'packets_district_setup.js']) {
    if (fs.existsSync(path.join(ROOT, script))) {
      vm.runInContext(read(script), ctx, { filename: script });
    }
  }

  return { dom, win, doc, copied, downloaded, localSetSpy };
}

describe('5-Minute District Setup — Google Workspace $0/yr Deployment Helper (2026-12-24)', () => {
  it('enforces strict connect-src none CSP, zero inline scripts/handlers/styles, accessible controls, US English spelling, and all 4 deployment paths', () => {
    const html = read('packets-district-setup.html');
    const dom = new JSDOM(html, { url: 'https://packets.school.test/packets-district-setup.html' });
    const doc = dom.window.document;
    openWindows.push(dom.window);

    // Strict CSP: connect-src 'none', style-src 'self', script-src 'self'
    const cspMeta = doc.querySelector('meta[http-equiv="Content-Security-Policy"]');
    expect(cspMeta).toBeTruthy();
    const csp = cspMeta.getAttribute('content') || '';
    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain("script-src 'self'");
    expect(csp).toContain("style-src 'self'");
    expect(csp).toContain("connect-src 'none'");
    expect(csp).not.toMatch(/unsafe-inline|unsafe-eval|https?:\/\//i);

    // Zero inline <script>, zero <style>, zero on*= handlers, zero inline style= attributes
    expect(doc.querySelectorAll('style').length).toBe(0);
    for (const s of doc.querySelectorAll('script')) {
      expect(s.getAttribute('src')).toMatch(/^[\w.-]+\.js$/);
      expect(s.textContent.trim()).toBe('');
    }
    for (const el of doc.querySelectorAll('*')) {
      for (const attr of el.attributes) {
        expect(/^on|^style$/i.test(attr.name), `${el.tagName} ${attr.name}`).toBe(false);
        expect(/^\s*javascript:/i.test(attr.value), `${el.tagName} ${attr.name}`).toBe(false);
      }
    }

    // Keyboard accessibility: every input/textarea/select has a label, buttons have type="button", live regions polite, heading levels do not skip
    for (const btn of doc.querySelectorAll('button')) {
      expect(btn.getAttribute('type')).toBe('button');
    }
    for (const field of doc.querySelectorAll('#ds-gws-hub-section input, #ds-gws-hub-section textarea, #ds-gws-hub-section select')) {
      expect(field.id).toBeTruthy();
      const lbl = doc.querySelector(`label[for="${field.id}"]`);
      expect(lbl && lbl.textContent.trim().length > 0, `label for #${field.id}`).toBe(true);
    }
    expect(doc.getElementById('ds-gws-status').getAttribute('aria-live')).toBe('polite');
    expect(doc.getElementById('ds-gws-status').getAttribute('role')).toBe('status');

    const levels = [...doc.querySelectorAll('h1, h2, h3, h4, h5, h6')].map((h) => Number(h.tagName[1]));
    expect(levels[0]).toBe(1);
    for (let i = 1; i < levels.length; i++) {
      expect(levels[i] - levels[i - 1], `heading skip at index ${i}`).toBeLessThanOrEqual(1);
    }

    // Unique element IDs across entire page
    const allIds = [...doc.querySelectorAll('[id]')].map((n) => n.id);
    expect(new Set(allIds).size).toBe(allIds.length);

    // US English spelling in new helper section
    const sectionText = doc.getElementById('ds-gws-hub-section').textContent;
    const britishRe = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;
    expect(britishRe.exec(sectionText)).toBeNull();

    // All 4 honest deployment paths + Mailbox Lite E2EE & 6-hour cache note + 5-minute checklist links
    const offlineCard = doc.getElementById('ds-path-offline').textContent;
    const mailboxCard = doc.getElementById('ds-path-mailbox').textContent;
    const gwsCard = doc.getElementById('ds-path-gws-hub').textContent;
    const dockerCard = doc.getElementById('ds-path-docker').textContent;

    expect(offlineCard).toMatch(/Offline Local/i);
    expect(offlineCard).toMatch(/CSV|JSON/i);
    expect(offlineCard).toContain('packets-district-console.html');

    expect(mailboxCard).toMatch(/Existing Full Class Mailbox/i);
    expect(mailboxCard).toContain('packets-class.html');
    expect(mailboxCard).toContain('/exec');
    expect(mailboxCard).toMatch(/Mailbox Lite/i);
    expect(mailboxCard).toMatch(/E2EE|end-to-end encrypted/i);
    expect(mailboxCard).toMatch(/6-hour|6-hr/i);

    expect(gwsCard).toMatch(/Google Workspace District Hub/i);
    expect(gwsCard).toContain('$0/yr');
    expect(gwsCard).toContain('apps_script/district_progress_hub/Code.gs');
    expect(gwsCard).toMatch(/100.+3,000/);
    expect(gwsCard).toMatch(/OneRoster/i);
    expect(gwsCard).toMatch(/QR sync/i);

    expect(dockerCard).toMatch(/Self-Hosted Docker Hub/i);
    expect(dockerCard).toContain('district-hub/');
    expect(dockerCard).toMatch(/SQLite/i);

    // 5-minute checklist points to Code.gs and packets-district-console.html
    const checklist = doc.getElementById('ds-gws-checklist');
    expect(checklist).toBeTruthy();
    expect(checklist.textContent).toContain('apps_script/district_progress_hub/Code.gs');
    expect(checklist.querySelector('a[href="packets-district-console.html"]')).toBeTruthy();

    // Security warning explicitly states tab-memory-only / never localStorage or sessionStorage
    const warnText = doc.getElementById('ds-gws-security-warn').textContent;
    expect(warnText).toMatch(/tab memory only/i);
    expect(warnText).toContain('localStorage');
    expect(warnText).toContain('sessionStorage');
  });

  it('contains zero unsafe DOM sinks, zero Math.random(), and zero localStorage/sessionStorage usage in packets_district_setup.js', () => {
    const js = read('packets_district_setup.js');
    expect(js).not.toMatch(/\.innerHTML\b/);
    expect(js).not.toMatch(/\.outerHTML\b/);
    expect(js).not.toMatch(/\.insertAdjacentHTML\b/);
    expect(js).not.toMatch(/\bdocument\.write\s*\(/);
    expect(js).not.toMatch(/\beval\s*\(/);
    expect(js).not.toMatch(/\bnew\s+Function\b/);
    expect(js).not.toMatch(/\bMath\.random\s*\(/);
    expect(js).not.toMatch(/\blocalStorage\b/);
    expect(js).not.toMatch(/\bsessionStorage\b/);
    expect(js).toContain('getRandomValues');
  });

  it('generates unique 48-hex ADMIN_TOKEN and valid TEACHER_TOKENS_JSON on click with zero browser storage writes, plus working copy, handout download, and clear', async () => {
    const { win, doc, copied, downloaded, localSetSpy } = mountSetupInJsdom();

    doc.getElementById('ds-gws-district-name').value = 'Northview Unified';
    doc.getElementById('ds-gws-school-id').value = 'sch_east';
    doc.getElementById('ds-gws-educators').value = [
      'teacher | t_rm104 | cls_rm104 | sch_east',
      'principal | prin_east | | sch_east',
      'specialist | sp_read | cls_tier2',
    ].join('\n');

    expect(doc.getElementById('ds-gws-output').hidden).toBe(true);

    // Click 1
    doc.getElementById('ds-gws-generate').click();
    expect(doc.getElementById('ds-gws-output').hidden).toBe(false);
    expect(doc.getElementById('ds-gws-district-val').textContent).toBe('Northview Unified');
    expect(doc.getElementById('ds-gws-pseudo-val').textContent).toBe('1');

    const admin1 = doc.getElementById('ds-gws-admin-token').value;
    expect(admin1).toMatch(/^[0-9a-f]{48}$/);
    expect(admin1.length).toBeGreaterThanOrEqual(32);

    const parsed1 = JSON.parse(doc.getElementById('ds-gws-teacher-json').value);
    const tokens1 = Object.keys(parsed1);
    expect(tokens1).toHaveLength(3);
    for (const tok of tokens1) {
      expect(tok).toMatch(/^[0-9a-f]{48}$/);
      expect(tok).not.toBe(admin1);
    }
    const byId = Object.fromEntries(Object.values(parsed1).map((rec) => [rec.id, rec]));
    expect(byId.t_rm104).toMatchObject({
      id: 't_rm104',
      role: 'teacher',
      classId: 'cls_rm104',
      classIds: ['cls_rm104'],
      schoolId: 'sch_east',
    });
    expect(byId.prin_east).toMatchObject({
      id: 'prin_east',
      role: 'principal',
      classId: '',
      schoolId: 'sch_east',
    });
    expect(byId.sp_read).toMatchObject({
      id: 'sp_read',
      role: 'specialist',
      classId: 'cls_tier2',
      classIds: ['cls_tier2'],
      schoolId: 'sch_east',
    });

    // Copy ADMIN_TOKEN, Copy TEACHER_TOKENS_JSON, and Download Teacher Token Handout (.txt)
    doc.getElementById('ds-gws-copy-admin').click();
    doc.getElementById('ds-gws-copy-teachers').click();
    doc.getElementById('ds-gws-download-handout').click();
    await new Promise((r) => setTimeout(r, 20));

    expect(copied).toHaveLength(2);
    expect(copied[0]).toBe(admin1);
    expect(JSON.parse(copied[1])).toEqual(parsed1);
    expect(copied[1]).not.toContain('\n');

    expect(downloaded).toHaveLength(1);
    const handoutText = await downloaded[0].text();
    expect(handoutText).toContain('Northview Unified');
    expect(handoutText).toContain('PSEUDONYMOUS_ONLY   = 1');
    expect(handoutText).toContain(admin1);
    expect(handoutText).toContain('t_rm104');
    expect(handoutText).toContain('prin_east');
    expect(handoutText).toContain(tokens1[0]);

    // Click 2 produces completely distinct high-entropy tokens
    doc.getElementById('ds-gws-generate').click();
    const admin2 = doc.getElementById('ds-gws-admin-token').value;
    const parsed2 = JSON.parse(doc.getElementById('ds-gws-teacher-json').value);
    const tokens2 = Object.keys(parsed2);
    expect(admin2).toMatch(/^[0-9a-f]{48}$/);
    expect(admin2).not.toBe(admin1);
    for (const tok of tokens2) {
      expect(tokens1).not.toContain(tok);
      expect(tok).not.toBe(admin2);
    }

    // Clear tokens from tab memory
    doc.getElementById('ds-gws-clear-tokens').click();
    expect(doc.getElementById('ds-gws-output').hidden).toBe(true);
    expect(doc.getElementById('ds-gws-admin-token').value).toBe('');
    expect(doc.getElementById('ds-gws-teacher-json').value).toBe('');
    expect(doc.getElementById('ds-gws-bootstrap-snippet').value).toBe('');

    // Zero writes to localStorage or sessionStorage across entire lifecycle
    expect(localSetSpy).not.toHaveBeenCalled();
    expect(win.localStorage.length).toBe(0);
    expect(win.sessionStorage.length).toBe(0);
  });

  it('generates a syntactically valid setupDistrictProperties() Apps Script bootstrap helper and clears it on clear and pagehide', async () => {
    const { win, doc, copied, localSetSpy } = mountSetupInJsdom();

    doc.getElementById('ds-gws-district-name').value = "Oak Ridge \"Pilot\" USD";
    doc.getElementById('ds-gws-school-id').value = 'sch_oak';
    doc.getElementById('ds-gws-educators').value = 'teacher | t_101 | cls_101 | sch_oak\nprincipal | prin_oak | | sch_oak';

    doc.getElementById('ds-gws-generate').click();
    const adminToken = doc.getElementById('ds-gws-admin-token').value;
    const teacherJson = JSON.parse(doc.getElementById('ds-gws-teacher-json').value);
    const snippet = doc.getElementById('ds-gws-bootstrap-snippet').value;

    // Security warning comment tells IT to run once and delete the function
    expect(snippet).toMatch(/DELETE this function/i);
    expect(snippet).toContain('function setupDistrictProperties()');
    expect(snippet).toContain(adminToken);

    // Valid JS syntax + executes cleanly against mocked Apps Script PropertiesService
    const savedCalls = [];
    const logged = [];
    const sandbox = {
      PropertiesService: {
        getScriptProperties: () => ({
          setProperties: (props, deleteAllOthers) => {
            savedCalls.push({ props, deleteAllOthers });
          },
        }),
      },
      Logger: { log: (msg) => logged.push(String(msg)) },
    };
    const script = new vm.Script(snippet + '\nsetupDistrictProperties();', { filename: 'setupDistrictProperties.gs' });
    script.runInNewContext(sandbox);

    expect(savedCalls).toHaveLength(1);
    expect(savedCalls[0].deleteAllOthers).toBe(false);
    expect(savedCalls[0].props.DISTRICT_NAME).toBe('Oak Ridge "Pilot" USD');
    expect(savedCalls[0].props.PSEUDONYMOUS_ONLY).toBe('1');
    expect(savedCalls[0].props.ADMIN_TOKEN).toBe(adminToken);
    expect(JSON.parse(savedCalls[0].props.TEACHER_TOKENS_JSON)).toEqual(teacherJson);
    expect(logged.length).toBe(1);

    // 1-click Copy setupDistrictProperties() button copies exact snippet
    doc.getElementById('ds-gws-copy-bootstrap').click();
    await new Promise((r) => setTimeout(r, 20));
    expect(copied).toEqual([snippet]);

    // Firing pagehide wipes all token fields & hides output panel
    win.dispatchEvent(new win.Event('pagehide'));
    expect(doc.getElementById('ds-gws-output').hidden).toBe(true);
    expect(doc.getElementById('ds-gws-admin-token').value).toBe('');
    expect(doc.getElementById('ds-gws-teacher-json').value).toBe('');
    expect(doc.getElementById('ds-gws-bootstrap-snippet').value).toBe('');
    expect(localSetSpy).not.toHaveBeenCalled();
  });

  it('downloads OneRoster v1.1 starter CSV templates (.zip) with exact headers, pseudonymous rows, CSV formula safety, and Code.gs parser parity', async () => {
    const { doc, downloaded, localSetSpy } = mountSetupInJsdom();

    doc.getElementById('ds-gws-district-name').value = 'Maple Valley USD';
    doc.getElementById('ds-gws-school-id').value = 'sch_maple';
    doc.getElementById('ds-download-oneroster-kit').click();
    expect(downloaded).toHaveLength(1);
    expect(downloaded[0].type).toBe('application/zip');

    const zipBytes = Buffer.from(await downloaded[0].arrayBuffer());
    const entries = readStoreZipEntries(zipBytes);
    expect(Object.keys(entries).sort()).toEqual([
      'README-ONEROOSTER-IMPORT.txt',
      'classes.csv',
      'enrollments.csv',
      'orgs.csv',
      'users.csv',
    ]);

    const orgsCsv = entries['orgs.csv'].toString('utf8');
    const classesCsv = entries['classes.csv'].toString('utf8');
    const usersCsv = entries['users.csv'].toString('utf8');
    const enrollmentsCsv = entries['enrollments.csv'].toString('utf8');

    expect(orgsCsv.split('\n')[0]).toBe('sourcedId,name,type');
    expect(classesCsv.split('\n')[0]).toBe('sourcedId,title,schoolSourcedId,grades');
    expect(usersCsv.split('\n')[0]).toBe('sourcedId,role,givenName,familyName,identifier');
    expect(enrollmentsCsv.split('\n')[0]).toBe('classSourcedId,userSourcedId,role');
    expect(orgsCsv).toContain('sch_maple,Maple Valley USD');
    expect(usersCsv).toContain('stu_1001,student,Learner,One,S-1001');

    // End-to-end compatibility check against real Code.gs parseOneRosterBundle_()
    const gasCtx = {};
    vm.runInNewContext(read('apps_script/district_progress_hub/Code.gs'), gasCtx, { filename: 'Code.gs' });
    const parsedBundle = gasCtx.parseOneRosterBundle_(
      { orgsCsv, classesCsv, usersCsv, enrollmentsCsv },
      { pseudonymousOnly: true, salt: 'test-salt' }
    );
    expect(parsedBundle.counts).toEqual({ schools: 1, classes: 3, students: 6 });
    expect(parsedBundle.roster.schools[0].id).toBe('sch_maple');

    // Formula-injection neutralization on adversarial district name
    const formulaTpl = setupApi.buildOneRosterStarterTemplates({
      districtName: '=CMD|calc',
      schoolId: 'sch_safe',
    });
    expect(formulaTpl.ok).toBe(true);
    expect(formulaTpl.files['orgs.csv']).toContain("'=CMD|calc");
    expect(localSetSpy).not.toHaveBeenCalled();
  });

  it('downloads a zero-script printable FERPA/COPPA/DPA Architecture Brief (.html) with strict connect-src none, XSS escaping, and zero leaked tokens', async () => {
    const { doc, downloaded, localSetSpy } = mountSetupInJsdom();

    // Generate live tokens FIRST, then download the DPA brief to verify zero token leakage
    doc.getElementById('ds-gws-district-name').value = 'Harborview <District> USD';
    doc.getElementById('ds-gws-school-id').value = 'sch_harbor';
    doc.getElementById('ds-gws-educators').value = 'teacher | t_harbor | cls_h1 | sch_harbor';
    doc.getElementById('ds-gws-generate').click();

    const adminToken = doc.getElementById('ds-gws-admin-token').value;
    const educatorTokens = Object.keys(JSON.parse(doc.getElementById('ds-gws-teacher-json').value));
    expect(adminToken).toMatch(/^[0-9a-f]{48}$/);
    expect(educatorTokens).toHaveLength(1);

    doc.getElementById('ds-gws-hosting-path').value = 'apps_script';
    doc.getElementById('ds-download-it-brief').click();
    expect(downloaded).toHaveLength(1);
    expect(downloaded[0].type).toBe('text/html;charset=utf-8');

    const briefHtml = await downloaded[0].text();
    expect(briefHtml).toContain("default-src 'none'");
    expect(briefHtml).toContain("script-src 'none'");
    expect(briefHtml).toContain("connect-src 'none'");
    expect(briefHtml).not.toMatch(/<script\b/i);

    // Tailored to entered district name (HTML-escaped) and covers all FERPA/COPPA/DPA topics
    expect(briefHtml).toContain('Harborview &lt;District&gt; USD');
    expect(briefHtml).not.toContain('Harborview <District> USD');
    expect(briefHtml).toMatch(/FERPA/i);
    expect(briefHtml).toMatch(/COPPA/i);
    expect(briefHtml).toMatch(/DPA/i);
    expect(briefHtml).toMatch(/Pseudonymous student codes/i);
    expect(briefHtml).toContain('SyncTokens');
    expect(briefHtml).toMatch(/SHA-256/i);
    expect(briefHtml).toMatch(/Zero AI \/ LLM/i);
    expect(briefHtml).toContain('AGPL-3.0');
    expect(briefHtml).toContain('Google Workspace District Hub');

    // CRITICAL: zero generated tokens or secrets anywhere in the DPA brief
    expect(briefHtml).not.toContain(adminToken);
    for (const tok of educatorTokens) {
      expect(briefHtml).not.toContain(tok);
    }

    // Also verify alternate hosting paths render cleanly (including honest Mailbox Lite note)
    const mailboxBrief = setupApi.formatDistrictDpaArchitectureBriefHtml({
      districtName: 'Bayview USD',
      domain: 'bayview.k12.us',
      hostingPath: 'class_mailbox',
    });
    expect(mailboxBrief).toContain('Existing Full Class Mailbox');
    expect(mailboxBrief).toContain('bayview.k12.us');
    expect(mailboxBrief).toMatch(/Mailbox Lite/i);
    expect(mailboxBrief).toMatch(/6-hour/i);

    const offlineBrief = setupApi.formatDistrictDpaArchitectureBriefHtml({
      districtName: 'Airgap USD',
      hostingPath: 'offline',
    });
    expect(offlineBrief).toContain('Offline Local');
    expect(offlineBrief).toContain("connect-src 'none'");
    expect(localSetSpy).not.toHaveBeenCalled();
  });

  it('generates minimal-scope appsscript.json (spreadsheets.currentonly only) and copies it on click', async () => {
    const { doc, copied, localSetSpy } = mountSetupInJsdom();

    const manifestRaw = doc.getElementById('ds-gws-manifest-snippet').value;
    const manifest = JSON.parse(manifestRaw);
    expect(manifest.runtimeVersion).toBe('V8');
    expect(manifest.webapp).toEqual({ executeAs: 'USER_DEPLOYING', access: 'DOMAIN' });
    expect(manifest.oauthScopes).toEqual(['https://www.googleapis.com/auth/spreadsheets.currentonly']);
    expect(manifest.oauthScopes).not.toContain('https://www.googleapis.com/auth/spreadsheets');
    expect(manifestRaw).not.toMatch(/auth\/drive/i);

    doc.getElementById('ds-gws-copy-manifest').click();
    await new Promise((r) => setTimeout(r, 20));
    expect(copied).toEqual([manifestRaw]);

    // Also supports explicit ANYONE_ANONYMOUS option via helper API
    const anon = JSON.parse(setupApi.formatAppsScriptManifestJson({ access: 'ANYONE_ANONYMOUS', timeZone: 'America/Chicago' }));
    expect(anon.webapp.access).toBe('ANYONE_ANONYMOUS');
    expect(anon.timeZone).toBe('America/Chicago');
    expect(anon.oauthScopes).toEqual(['https://www.googleapis.com/auth/spreadsheets.currentonly']);
    expect(localSetSpy).not.toHaveBeenCalled();
  });

  it('runs offline deployment & token preflight validator catching /dev URLs, non-HTTPS, lite1_, proto keys, weak tokens, bad roles, missing scopes, and clears on pagehide', () => {
    const { win, doc, localSetSpy } = mountSetupInJsdom();

    // 1. Flag /dev URL + weak token + lite1_ + invalid role + teacher missing classId + principal missing schoolId + duplicate id
    const badMap = {
      short123: { id: 't_dup', role: 'teacher', schoolId: 'sch_1' },
      ['lite1_' + 'a'.repeat(40)]: { id: 't_dup', role: 'superadmin', classId: 'cls_1', schoolId: 'sch_1' },
      ['b'.repeat(48)]: { id: 'prin_1', role: 'principal', classId: '' },
    };
    doc.getElementById('ds-preflight-url').value = 'https://script.google.com/macros/s/AKfycbTest123/dev';
    doc.getElementById('ds-preflight-json').value = JSON.stringify(badMap);
    doc.getElementById('ds-preflight-run').click();

    const reportEl = doc.getElementById('ds-preflight-report');
    expect(reportEl.hidden).toBe(false);
    const reportText = reportEl.textContent;
    expect(reportText).toMatch(/\/dev test URL/i);
    expect(reportText).toMatch(/Mailbox Lite token/i);
    expect(reportText).toMatch(/Weak token length/i);
    expect(reportText).toMatch(/Invalid role/i);
    expect(reportText).toMatch(/Teacher missing classId/i);
    expect(reportText).toMatch(/Principal missing schoolId/i);
    expect(reportText).toMatch(/Duplicate actor ID/i);

    // 2. Unit-check non-HTTPS, prototype-polluting JSON, invalid JSON, and localhost exception
    const nonHttps = setupApi.validateWorkspaceDeploymentPreflight({
      url: 'http://hub.school.edu',
      tokensJson: '{"__proto__":{"id":"bad","role":"teacher","classId":"c1"}}',
    });
    expect(nonHttps.ok).toBe(false);
    expect(nonHttps.findings.some((f) => f.id === 'url-https')).toBe(true);
    expect(nonHttps.findings.some((f) => f.id === 'json-proto-key')).toBe(true);

    const badJson = setupApi.validateWorkspaceDeploymentPreflight({
      url: 'http://localhost:8787',
      tokensJson: '{not valid json',
    });
    expect(badJson.ok).toBe(false);
    expect(badJson.findings.some((f) => f.id === 'url-ok')).toBe(true);
    expect(badJson.findings.some((f) => f.id === 'json-syntax')).toBe(true);

    // 3. Clean generated config passes with 0 errors and 0 warnings
    doc.getElementById('ds-gws-district-name').value = 'Riverside USD';
    doc.getElementById('ds-gws-school-id').value = 'sch_river';
    doc.getElementById('ds-gws-educators').value = 'teacher | t_rm12 | cls_rm12 | sch_river\nprincipal | prin_river | | sch_river';
    doc.getElementById('ds-gws-generate').click();

    doc.getElementById('ds-preflight-url').value = 'https://script.google.com/macros/s/AKfycbCleanDeploy999/exec';
    doc.getElementById('ds-preflight-json').value = doc.getElementById('ds-gws-teacher-json').value;
    doc.getElementById('ds-preflight-run').click();

    expect(doc.getElementById('ds-preflight-status').textContent).toContain('Preflight PASS');
    expect(doc.getElementById('ds-preflight-status').textContent).toContain('0 errors');
    expect(doc.getElementById('ds-preflight-report').querySelectorAll('.ds-pf-fail').length).toBe(0);

    // 4. pagehide wipes pasted validator inputs & report cleanly
    win.dispatchEvent(new win.Event('pagehide'));
    expect(doc.getElementById('ds-preflight-url').value).toBe('');
    expect(doc.getElementById('ds-preflight-json').value).toBe('');
    expect(doc.getElementById('ds-preflight-report').hidden).toBe(true);
    expect(doc.getElementById('ds-preflight-report').children.length).toBe(0);
    expect(localSetSpy).not.toHaveBeenCalled();
  });

  it('downloads a zero-script printable 1-page Staff Rollout Quick-Start Card (.html) with strict CSP, XSS escaping, and zero leaked tokens', async () => {
    const { doc, downloaded, localSetSpy } = mountSetupInJsdom();

    // Generate live tokens first to guarantee zero leakage into handout
    doc.getElementById('ds-gws-district-name').value = 'Summit <K-12> USD';
    doc.getElementById('ds-gws-school-id').value = 'sch_summit';
    doc.getElementById('ds-gws-educators').value = 'teacher | t_s1 | cls_s1 | sch_summit';
    doc.getElementById('ds-gws-generate').click();
    const adminToken = doc.getElementById('ds-gws-admin-token').value;
    const educatorTokens = Object.keys(JSON.parse(doc.getElementById('ds-gws-teacher-json').value));

    doc.getElementById('ds-gws-hosting-path').value = 'apps_script';
    doc.getElementById('ds-download-rollout-guide').click();
    expect(downloaded).toHaveLength(1);
    expect(downloaded[0].type).toBe('text/html;charset=utf-8');

    const cardHtml = await downloaded[0].text();
    expect(cardHtml).toContain("default-src 'none'");
    expect(cardHtml).toContain("script-src 'none'");
    expect(cardHtml).toContain("connect-src 'none'");
    expect(cardHtml).not.toMatch(/<script\b/i);

    expect(cardHtml).toContain('Summit &lt;K-12&gt; USD');
    expect(cardHtml).not.toContain('Summit <K-12> USD');
    expect(cardHtml).toMatch(/Connect District Console/i);
    expect(cardHtml).toMatch(/1-Scan Student QR Launch Cards/i);
    expect(cardHtml).toMatch(/Weekly Friday Routine/i);
    expect(cardHtml).toMatch(/5-Minute Skill-Grouped DI Queue/i);
    expect(cardHtml).toMatch(/7-Language Reading Certificates/i);
    expect(cardHtml).toMatch(/Conference Pack/i);
    expect(cardHtml).toMatch(/Chromebook Offline Queue/i);
    expect(cardHtml).toMatch(/zero AI \/ LLM/i);

    // Zero generated tokens leaked into handout
    expect(cardHtml).not.toContain(adminToken);
    for (const tok of educatorTokens) {
      expect(cardHtml).not.toContain(tok);
    }
    expect(localSetSpy).not.toHaveBeenCalled();
  });

  it('generates Chrome Enterprise ManagedBookmarks JSON + minimal firewall allowlist, rejects javascript:/http: origins, and supports copy & spec download', async () => {
    const { win, doc, copied, downloaded, localSetSpy } = mountSetupInJsdom();

    // Default origin (https://alloflow.dev) + Google Workspace hosting path
    doc.getElementById('ds-gws-district-name').value = 'Pinecrest USD';
    doc.getElementById('ds-gws-district-name').dispatchEvent(new win.Event('input'));

    const defBookmarks = JSON.parse(doc.getElementById('ds-chromebook-bookmarks-json').value);
    expect(defBookmarks[0]).toEqual({ toplevel_name: 'Pinecrest USD Reading & Math Packets' });
    const defUrls = defBookmarks.slice(1).map((b) => b.url);
    expect(defUrls).toEqual([
      'https://alloflow.dev/packets-pathway.html',
      'https://alloflow.dev/packets-math-pathway.html',
      'https://alloflow.dev/packets-my-progress.html',
      'https://alloflow.dev/packets-district-console.html',
      'https://alloflow.dev/packets-results.html',
      'https://alloflow.dev/packets.html',
    ]);
    expect(doc.getElementById('ds-chromebook-allowlist').textContent).toContain('https://script.google.com');
    expect(doc.getElementById('ds-chromebook-allowlist').textContent).toContain('https://script.googleusercontent.com');

    // Custom HTTPS district origin + Offline Local path trims allowlist to host origin ONLY
    doc.getElementById('ds-chromebook-origin').value = 'https://packets.pinecrest.k12.us';
    doc.getElementById('ds-chromebook-origin').dispatchEvent(new win.Event('input'));
    doc.getElementById('ds-gws-hosting-path').value = 'offline';
    doc.getElementById('ds-gws-hosting-path').dispatchEvent(new win.Event('change'));

    const customBookmarks = JSON.parse(doc.getElementById('ds-chromebook-bookmarks-json').value);
    expect(customBookmarks.slice(1).every((b) => b.url.startsWith('https://packets.pinecrest.k12.us/'))).toBe(true);
    const offlineAllow = doc.getElementById('ds-chromebook-allowlist').textContent;
    expect(offlineAllow).toContain('https://packets.pinecrest.k12.us');
    expect(offlineAllow).not.toContain('script.google.com');

    // Copy & download rollout spec (.json)
    doc.getElementById('ds-copy-chromebook-bookmarks').click();
    doc.getElementById('ds-download-chromebook-policy').click();
    await new Promise((r) => setTimeout(r, 20));
    expect(copied).toHaveLength(1);
    expect(JSON.parse(copied[0])).toEqual(customBookmarks);
    expect(downloaded).toHaveLength(1);
    expect(downloaded[0].type).toBe('application/json;charset=utf-8');
    const policySpec = JSON.parse(await downloaded[0].text());
    expect(policySpec.kind).toBe('alloflow-chromebook-rollout-policy/1');
    expect(policySpec.ManagedBookmarks).toEqual(customBookmarks);
    expect(policySpec.firewallAllowlist).toEqual(['https://packets.pinecrest.k12.us']);

    // Reject javascript: and http: origins fail-closed
    for (const badOrigin of ['javascript:alert(1)', 'http://packets.pinecrest.k12.us']) {
      doc.getElementById('ds-chromebook-origin').value = badOrigin;
      doc.getElementById('ds-chromebook-origin').dispatchEvent(new win.Event('input'));
      expect(doc.getElementById('ds-chromebook-bookmarks-json').value).toBe('');
      expect(doc.getElementById('ds-copy-chromebook-bookmarks').disabled).toBe(true);
      expect(doc.getElementById('ds-download-chromebook-policy').disabled).toBe(true);
      expect(doc.getElementById('ds-chromebook-status').classList.contains('ds-err')).toBe(true);
    }
    expect(localSetSpy).not.toHaveBeenCalled();
  });

  it('supports direct Blob downloads for appsscript.json and setupDistrictProperties.gs plus 1-click Load Generated Tokens into Preflight Validator', async () => {
    const { win, doc, downloaded, localSetSpy } = mountSetupInJsdom();

    // Before generating tokens: manifest download is enabled, bootstrap download & preflight loader are disabled
    expect(doc.getElementById('ds-gws-download-manifest').disabled).toBe(false);
    expect(doc.getElementById('ds-gws-download-bootstrap').disabled).toBe(true);
    expect(doc.getElementById('ds-preflight-load-generated').disabled).toBe(true);

    // Direct appsscript.json download
    doc.getElementById('ds-gws-download-manifest').click();
    expect(downloaded).toHaveLength(1);
    expect(downloaded[0].type).toBe('application/json;charset=utf-8');
    const manifestObj = JSON.parse(await downloaded[0].text());
    expect(manifestObj.oauthScopes).toEqual(['https://www.googleapis.com/auth/spreadsheets.currentonly']);

    // Generate tokens -> enables bootstrap download & 1-click preflight loader
    doc.getElementById('ds-gws-district-name').value = 'Lakeview USD';
    doc.getElementById('ds-gws-school-id').value = 'sch_lake';
    doc.getElementById('ds-gws-educators').value = 'teacher | t_lake1 | cls_lake1 | sch_lake';
    doc.getElementById('ds-gws-generate').click();

    expect(doc.getElementById('ds-gws-download-bootstrap').disabled).toBe(false);
    expect(doc.getElementById('ds-preflight-load-generated').disabled).toBe(false);

    // Direct setupDistrictProperties.gs download
    doc.getElementById('ds-gws-download-bootstrap').click();
    expect(downloaded).toHaveLength(2);
    const gsText = await downloaded[1].text();
    expect(gsText).toContain('function setupDistrictProperties()');
    expect(gsText).toContain(doc.getElementById('ds-gws-admin-token').value);
    expect(() => new vm.Script(gsText, { filename: 'setupDistrictProperties.gs' })).not.toThrow();

    // 1-click Load Generated Tokens into Preflight Validator alongside /exec URL
    doc.getElementById('ds-preflight-url').value = 'https://script.google.com/macros/s/AKfycbLakeview/exec';
    doc.getElementById('ds-preflight-load-generated').click();
    expect(doc.getElementById('ds-preflight-json').value).toBe(doc.getElementById('ds-gws-teacher-json').value);
    expect(doc.getElementById('ds-preflight-status').textContent).toContain('Preflight PASS');
    expect(doc.getElementById('ds-preflight-status').textContent).toContain('0 errors');
    expect(doc.getElementById('ds-preflight-report').querySelectorAll('.ds-pf-fail').length).toBe(0);

    // pagehide wipes both generated tokens and preflight inputs & re-disables dependent controls
    win.dispatchEvent(new win.Event('pagehide'));
    expect(doc.getElementById('ds-gws-download-bootstrap').disabled).toBe(true);
    expect(doc.getElementById('ds-preflight-load-generated').disabled).toBe(true);
    expect(doc.getElementById('ds-preflight-url').value).toBe('');
    expect(doc.getElementById('ds-preflight-json').value).toBe('');
    expect(doc.getElementById('ds-preflight-report').hidden).toBe(true);
    expect(localSetSpy).not.toHaveBeenCalled();
  });

  it('downloads localized 7-language Family Privacy & Reading Notices (.html) with Arabic RTL, strict CSP, XSS escaping, and zero leaked tokens', async () => {
    const { doc, downloaded, localSetSpy } = mountSetupInJsdom();

    // Generate live tokens first to verify zero leakage across all 7 notices
    doc.getElementById('ds-gws-district-name').value = 'Meadowbrook <Elementary>';
    doc.getElementById('ds-gws-school-id').value = 'sch_mb';
    doc.getElementById('ds-gws-educators').value = 'teacher | t_mb1 | cls_mb1 | sch_mb';
    doc.getElementById('ds-gws-generate').click();
    const adminToken = doc.getElementById('ds-gws-admin-token').value;
    const educatorTokens = Object.keys(JSON.parse(doc.getElementById('ds-gws-teacher-json').value));

    const expectedMarkers = {
      en: 'Family Privacy &amp; Reading Program Notice',
      es: 'Aviso Familiar de Privacidad y Programa de Lectura',
      fr: 'Avis aux Familles — Confidentialité et Programme de Lecture',
      zh: '家庭隐私保护与阅读计划通知',
      ar: 'إشعار خصوصية الأسرة وبرنامج القراءة',
      vi: 'Thông Báo Quyền Riêng Tư Gia Đình &amp; Chương Trình Đọc',
      pt: 'Aviso às Famílias — Privacidade e Programa de Leitura',
    };

    const langs = Object.keys(expectedMarkers);
    for (let i = 0; i < langs.length; i++) {
      const lang = langs[i];
      doc.getElementById('ds-family-notice-lang').value = lang;
      doc.getElementById('ds-download-family-privacy-notice').click();
      const htmlDoc = await downloaded[i].text();

      expect(htmlDoc).toContain("default-src 'none'");
      expect(htmlDoc).toContain("script-src 'none'");
      expect(htmlDoc).toContain("connect-src 'none'");
      expect(htmlDoc).toContain("img-src 'none'");
      expect(htmlDoc).not.toMatch(/<script\b/i);
      expect(htmlDoc).toContain('<html lang="' + lang + '" dir="' + (lang === 'ar' ? 'rtl' : 'ltr') + '">');
      expect(htmlDoc).toContain(expectedMarkers[lang]);
      expect(htmlDoc).toContain('Meadowbrook &lt;Elementary&gt;');
      expect(htmlDoc).not.toContain('Meadowbrook <Elementary>');
      expect(htmlDoc).not.toContain(adminToken);
      for (const tok of educatorTokens) {
        expect(htmlDoc).not.toContain(tok);
      }
    }

    // Prototype-safe language fallback
    const fallbackHtml = setupApi.formatFamilyPrivacyNoticeHtml({ districtName: 'Oak USD', lang: '__proto__' });
    expect(fallbackHtml).toContain('<html lang="en" dir="ltr">');
    expect(localSetSpy).not.toHaveBeenCalled();
  });

  it('parses bulk Google Sheets / Excel CSV and TSV educator pastes with optional header rows and quoted cells alongside pipe-delimited input', () => {
    const { doc, localSetSpy } = mountSetupInJsdom();

    const csvPaste = [
      'role,id,classId,schoolId',
      'teacher,t_rm104,cls_rm104,sch_east',
      '"principal","prin_east","","sch_east"',
      'specialist,"sp_read","cls_tier2",',
    ].join('\n');

    doc.getElementById('ds-gws-district-name').value = 'Valley Crest USD';
    doc.getElementById('ds-gws-school-id').value = 'sch_east';
    doc.getElementById('ds-gws-educators').value = csvPaste;
    doc.getElementById('ds-gws-generate').click();

    const parsed = JSON.parse(doc.getElementById('ds-gws-teacher-json').value);
    const records = Object.values(parsed);
    expect(records).toHaveLength(3);
    const byId = Object.fromEntries(records.map((r) => [r.id, r]));
    expect(byId.id).toBeUndefined();
    expect(byId.t_rm104).toMatchObject({ id: 't_rm104', role: 'teacher', classId: 'cls_rm104', classIds: ['cls_rm104'], schoolId: 'sch_east' });
    expect(byId.prin_east).toMatchObject({ id: 'prin_east', role: 'principal', classId: '', schoolId: 'sch_east' });
    expect(byId.sp_read).toMatchObject({ id: 'sp_read', role: 'specialist', classId: 'cls_tier2', classIds: ['cls_tier2'], schoolId: 'sch_east' });

    // Passes offline preflight validator cleanly with 0 errors
    const pf = setupApi.validateWorkspaceDeploymentPreflight({
      url: 'https://script.google.com/macros/s/AKfycbCsvOk/exec',
      tokensJson: doc.getElementById('ds-gws-teacher-json').value,
    });
    expect(pf.ok).toBe(true);
    expect(pf.failCount).toBe(0);

    // Tab-separated direct spreadsheet copy-paste with header row
    const tsvRes = setupApi.parseTeacherRoleLines('role\tid\tclassId\tschoolId\nteacher\tt_tsv1\tcls_tsv1\tsch_tsv', 'sch_def');
    expect(tsvRes.ok).toBe(true);
    expect(tsvRes.educators).toEqual([
      { role: 'teacher', id: 't_tsv1', classId: 'cls_tsv1', schoolId: 'sch_tsv' },
    ]);
    expect(localSetSpy).not.toHaveBeenCalled();
  });

  it('supports comma-separated educator lists, starter defaults, and fail-closed secret/prototype guards', () => {
    const commaOut = setupApi.buildWorkspaceScriptProperties({
      districtName: 'Cedar Grove Schools',
      defaultSchoolId: 'sch_north',
      educatorsText: 'teacher | t_201 | cls_201 | sch_north, principal | prin_north | | sch_north',
      crypto: webcrypto,
    });
    expect(commaOut.ok).toBe(true);
    expect(commaOut.properties.DISTRICT_NAME).toBe('Cedar Grove Schools');
    expect(commaOut.properties.PSEUDONYMOUS_ONLY).toBe('1');
    expect(commaOut.properties.ADMIN_TOKEN).toMatch(/^[0-9a-f]{48}$/);
    const map = JSON.parse(commaOut.properties.TEACHER_TOKENS_JSON);
    expect(Object.keys(map)).toHaveLength(2);

    // Blank educator input falls back to a starter teacher row cleanly
    const defaultOut = setupApi.buildWorkspaceScriptProperties({
      districtName: 'Pine USD',
      defaultSchoolId: 'sch_west',
      educatorsText: '',
      crypto: webcrypto,
    });
    expect(defaultOut.ok).toBe(true);
    const defaultVals = Object.values(JSON.parse(defaultOut.properties.TEACHER_TOKENS_JSON));
    expect(defaultVals).toHaveLength(1);
    expect(defaultVals[0]).toMatchObject({ id: 't_rm104', role: 'teacher', classId: 'cls_rm104', schoolId: 'sch_west' });

    // Refuses pasted private keys / client secrets fail-closed
    const secretHit = setupApi.buildWorkspaceScriptProperties({
      districtName: 'Pine USD',
      educatorsText: 'teacher | AFSK1.SHOULD_NEVER_BE_ACCEPTED_123456 | cls_1 | sch_1',
      crypto: webcrypto,
    });
    expect(secretHit.ok).toBe(false);
    expect(secretHit.error).toMatch(/never paste private keys/i);

    // Strips prototype-pollution identifiers safely
    const protoOut = setupApi.parseWorkspaceEducators('teacher | __proto__ | constructor | prototype', 'sch_safe');
    expect(protoOut.ok).toBe(true);
    expect(protoOut.educators[0].id).not.toBe('__proto__');
    expect(protoOut.educators[0].classId).toBe('');
    expect(protoOut.educators[0].schoolId).toBe('sch_safe');
  });

  it('maintains byte-for-byte SHA-256 mirror parity with desktop/web-app/public/', () => {
    expect(sha256File('packets-district-setup.html')).toBe(sha256File('desktop/web-app/public/packets-district-setup.html'));
    expect(sha256File('packets_district_setup.js')).toBe(sha256File('desktop/web-app/public/packets_district_setup.js'));
  });
});
