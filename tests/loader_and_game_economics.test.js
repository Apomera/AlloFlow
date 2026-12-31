import { mailboxLiveSource } from './helpers/mailbox_live.js';
// Module-readiness loader + sort-game scoring economics.
// Loader: registry tracks pending/loaded/failed, splash holds for a core set,
// pill + retry exist. Economics: awards are once-per-item, hint-assisted
// recoveries earn reduced credit — guess-cycling cannot farm XP.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
// Host files (ANTI, its mirror, App.jsx) come back with the code moved out of them (host_handlers_source.jsx,
// allo_command_context_source.js, CDN view sources) put back; every other file reads unchanged.
import { readFileSync as readSourceFile } from './helpers/host_source.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const anti = readSourceFile(path.join(ROOT, 'AlloFlowANTI.txt'), 'utf8');
// The mailbox/live-session card was extracted from ANTI into the share/session surfaces view module.
const shareSurfaces = readSourceFile(path.join(ROOT, 'view_share_session_surfaces_source.jsx'), 'utf8');
const games = readSourceFile(path.join(ROOT, 'games_module.js'), 'utf8');

describe('sort-game scoring economics', () => {
    const start = games.indexOf('const makeSortScoreTracker');
    const end = games.indexOf('const VennGame = React.memo', start);
    const factory = new Function(games.slice(start, end) + '; return makeSortScoreTracker;')();

    it('awards full credit once, reduced credit after a miss, nothing on repeats', () => {
        const tracker = factory();
        expect(tracker.correct('a')).toBe(20);   // first-try correct
        expect(tracker.correct('a')).toBe(0);    // re-placing the same item: no farm
        expect(tracker.incorrect('b')).toBe(-5); // miss costs
        expect(tracker.correct('b')).toBe(5);    // hint-assisted recovery: reduced
        expect(tracker.correct('b')).toBe(0);    // and only once
        expect(tracker.incorrect('c')).toBe(-5);
        expect(tracker.incorrect('c')).toBe(-5); // repeated misses keep costing
        expect(tracker.correct('c')).toBe(5);
    });

    it('kills the guess-then-follow-the-hint farm (was net +15/item)', () => {
        const tracker = factory();
        const netPerFarmedItem = tracker.incorrect('x') + tracker.correct('x');
        expect(netPerFarmedItem).toBe(0);
    });

    it('is wired into every drag-sort game and no unguarded +20 award remains', () => {
        const components = ['VennGame', 'CauseEffectSortGame', 'TChartSortGame', '_MultiBucketSortGame', 'MultiZoneSortGame'];
        components.forEach(name => {
            const idx = games.indexOf(`const ${name} = React.memo`);
            expect(idx, name + ' exists').toBeGreaterThan(-1);
            const head = games.slice(idx, idx + 800);
            expect(head, name + ' has tracker ref').toContain('makeSortScoreTracker()');
        });
        expect(games).not.toMatch(/setScore\(\(s\) => s \+ 20\)/);
        // MemoryGame keeps its own -5 mismatch penalty: it has no
        // answer-revealing hint and pairs can only be matched once by
        // construction, so it is not farmable. Exactly one legacy -5 remains.
        expect((games.match(/setScore\(\(s\) => Math\.max\(0, s - 5\)\)/g) || []).length).toBe(1);
    });
});

describe('module readiness loader', () => {
    it('registry tracks transitions and exposes snapshot/ready/retry', () => {
        expect(anti).toMatch(/__alloModuleRegistry/);
        expect(anti).toMatch(/window\.__alloModuleSnapshot = function/);
        expect(anti).toMatch(/window\.__alloModuleReady = function/);
        expect(anti).toMatch(/window\.__alloRetryFailedModules = function/);
        // Never demote a loaded module; fallback failure settles to 'failed'.
        expect(anti).toMatch(/never demote a loaded module/);
        expect(anti).toMatch(/__alloSetModuleStatus\(name, 'failed'\)/);
        expect(anti).toMatch(/alloflow:module-registry-changed/);
    });

    it('splash holds for the curated core set with the existing hard ceiling', () => {
        expect(anti).toMatch(/CORE_BOOT_MODULES = \['AppStyles', 'LiveAac', 'SharedActivity', 'LaunchPadView', 'MiscComponents', 'UtilsPure', 'SidebarTabsNav', 'HistoryPanel', 'GuidedModeConfig'\]/);
        expect(anti).toMatch(/window\.__alloModuleReady\(CORE_BOOT_MODULES\)/);
        expect(anti).toMatch(/MAX_WAIT_MS = 15000/);
    });

    it('renders the still-loading pill with a failed-retry affordance after splash only', () => {
        // A comment explaining why the count is aria-hidden now sits between the label and the count.
        // 2026-11-17: the count also includes queued modules and sits in an aria-hidden span after a longer comment.
        // 674ad195a5 (12-06) dropped the "Loading tools… N left" part on purpose: after splash the pill
        // now appears only when a module failed, as the retry affordance.
        expect(anti).not.toContain("t('mailbox.loading_tools')");
        expect(anti).toMatch(/moduleLoadInfo\.failed\.length[\s\S]{0,80}t\('mailbox\.failed_retry'\)/);
        expect(anti).toContain('{isAppReady && moduleLoadInfo.failed.length > 0 && (\n        <div data-allo-module-loading-pill="" role="status" aria-live="polite"');
        expect(anti).toMatch(/window\.__alloRetryFailedModules\?\.\(\)/);
    });
});

describe('mailbox live-session parity', () => {
    const transport = fs.readFileSync(path.join(ROOT, 'mailbox_transport_source.js'), 'utf8');
    it('nickname announces are not gated behind first-poll completion', () => {
        const start = anti.indexOf('// Keep the announced nickname current');
        const effect = anti.slice(start, anti.indexOf('}, [studentNickname, mbStudent]);', start));
        expect(effect).not.toContain('mbStudentConnectedRef.current &&');
    });

    it('teacher resource-open auto-follows the mailbox class (sync parity)', () => {
        // 2026-07-20: follow parity unified into _alloFollowResourceLive
        // (SessionTransport stage 3) — one helper serves resource-open,
        // readingBook, manipulative, and navigation follow sites.
        expect(anti).toMatch(/const _alloFollowResourceLive = \(item, options = \{\}\) => \{/);
        expect(anti).toContain("if (mbLive && mbMode === 'sync') {");
        expect(anti).toMatch(/pushResourceToMailbox\(item, \{\s*silentTeacher: true,[^}]*allowIncompleteAudio: true\s*\}\)/);
    });

    it('full-pack sharing delivers quietly without yanking the student view (async parity)', () => {
        expect(anti).toMatch(/shareFullPackToMailbox/);
        expect(anti).toMatch(/_mbPushOneResource\(item, \{ open: false, quiet: true \}\)/);
        expect(mailboxLiveSource).toMatch(/if \(v\.open !== false\) setPendingQrAssignmentResource\(resource\);/);
        expect(anti).toMatch(/kind: 'packdone'/);
    });

    it('pack auto-syncs like syncResourcesToSession: incremental, removals, no button needed', () => {
        expect(anti).toMatch(/the exact analogue\s*\n\s*\/\/ of syncResourcesToSession/);
        // 2026-07-20: fingerprints ride SessionTransport ops (serialize-based).
        expect(mailboxLiveSource).toMatch(/fingerprint: \(item\) => _alloQuickHash\(JSON\.stringify\(_alloSerializeResourceForStudentPack\(item\)\)/);
        expect(mailboxLiveSource).toMatch(/kind: 'res-remove', ids/);
        expect(mailboxLiveSource).toMatch(/v\.kind === 'res-remove' && Array\.isArray\(v\.ids\)/);
        // Late joiners get the pack over their own channel (post-45min replay).
        expect(mailboxLiveSource).toMatch(/Late-joiner welcome/);
        // Mode semantics match Firestore: teacher-paced gates auto-follow.
        expect(anti).toMatch(/mbLive && mbMode === 'sync'/);
        expect(shareSurfaces).toMatch(/Teacher-led: students follow your screen/);
    });

    it('interruption resilience: teacher resume, RTC retry-forever, cursor self-heal, clean student pack', () => {
        // Teacher refresh restores the live session from localStorage and
        // self-validates via the first poll.
        expect(anti).toMatch(/localStorage\.getItem\(ALLO_MB_LIVE_KEY\)/);
        expect(anti).toMatch(/localStorage\.setItem\(ALLO_MB_LIVE_KEY/);
        expect((anti.match(/localStorage\.removeItem\(ALLO_MB_LIVE_KEY\)/g) || []).length).toBeGreaterThanOrEqual(2);
        // RTC retries forever with capped backoff + visibility nudge.
        expect(mailboxLiveSource).toMatch(/Math\.min\(15000 \* Math\.pow\(2, Math\.max\(0, tries - 1\)\), 60000\)/);
        expect(mailboxLiveSource).toMatch(/onRtcVisible/);
        expect(mailboxLiveSource).not.toMatch(/tries >= 4/);
        // Cursor self-heal on server counter eviction, both directions.
        expect((mailboxLiveSource.match(/box\.latest === 'number' && box\.latest < mb/g) || []).length).toBe(2);
        // Joining must preserve the current tab through the save decision.
        // Reset before connecting the new channel, never after its first pack.
        const entry = anti.slice(anti.indexOf('// Mailbox live-session student entry'), anti.indexOf('setMbStudent(student)'));
        expect(entry).toContain('const admitted = await joinClassSession(mbJoinCode)');
        expect(entry).toContain('if (!admitted)');
        expect(entry).not.toContain('setHistory(');
        const admission = anti.slice(anti.indexOf('const activateLiveStudentWorkspace ='), anti.indexOf('// Desktop LAN classroom auto-join'));
        expect(admission).toContain('if (previous?.key === target.key) return');
        expect(admission).toContain('clearCanvasWorkspaceState({ preserveStudentEntryLoad: true })');
        expect(admission.indexOf('activateLiveStudentWorkspace(target)')).toBeGreaterThan(admission.indexOf('await updateDoc(sessionRef'));
    });

    it('server-side session resume works without local storage (Canvas-correct)', () => {
        // The connect flow queries the server, not localStorage, for open sessions.
        expect(anti).toMatch(/a: 'mysessions', admin/);
        expect(anti).toMatch(/setMbResumable\(open\)/);
        expect(anti).toMatch(/resumeMailboxLiveSession/);
        expect(shareSurfaces).toMatch(/t\('mailbox\.resume_class'\)[\s\S]{0,80}String\(s\.c\)\.toUpperCase\(\)/);
        // localStorage is documented as the non-Canvas fast path only.
        expect(anti).toMatch(/unavailable in the sandboxed Gemini Canvas iframe/);
    });

    it('flaky-connection hardening: fetch timeout + auto-retries', () => {
        expect(transport).toMatch(/controller\.abort\(\)/);
        expect(transport).toMatch(/allo\/mailbox-' \+ \(fetchErr\?\.name === 'AbortError' \? 'timeout' : 'unreachable'\)/);
        expect(transport).toMatch(/code\.includes\('timeout'\)/);
        expect(anti).toMatch(/splashAutoRetried = true/);
        expect(anti).toMatch(/moduleAutoRetryRef\.current = true/);
        // Hosted homework fetches ride the retry wrapper too: the retrying call is
        // what the concurrent part-fetcher is handed as its transport.
        expect(anti).toMatch(/params => _alloMailboxCallWithRetry\(entry\.u, params\)/);
        expect(anti).toMatch(/_alloFetchMailboxPackParts\([\s\S]{0,200}?a: 'getpack'/);
    });
});
