// "Send to my Drive" client (export preview -> Class Mailbox v24). The pure
// helpers live at module scope in view_export_preview_source.jsx between two
// markers, so they can be exercised here without mounting the 8k-line view:
// mailbox config discovery (both /exec URL shapes), the text/plain protocol and
// its error translation, the quiz -> Google Form item mapping, and the UI
// wiring pins (group present, setup fallback, sink-aware Office export, and the
// host hook that opens the mailbox setup).
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.join(ROOT, 'view_export_preview_source.jsx'), 'utf8');
const builtModule = fs.readFileSync(path.join(ROOT, 'view_export_preview_module.js'), 'utf8');
const publicModule = fs.readFileSync(path.join(ROOT, 'desktop', 'web-app', 'public', 'view_export_preview_module.js'), 'utf8');
const anti = fs.readFileSync(path.join(ROOT, 'AlloFlowANTI.txt'), 'utf8');

function sliceBetween(text, startMarker, endMarker) {
    const start = text.indexOf(startMarker);
    const end = text.indexOf(endMarker, start);
    if (start === -1 || end === -1) throw new Error('markers not found');
    return text.slice(start + startMarker.length, end);
}

function loadHelpers() {
    const body = sliceBetween(source, '// __ALLO_DRIVE_DELIVERY_BEGIN__', '// __ALLO_DRIVE_DELIVERY_END__');
    const sandbox = {};
    vm.runInNewContext(
        body + '\nthis.helpers = { prepare: _alloPrepareQuizForm, complete: _alloFormComplete, readMailboxConfig: _alloReadMailboxConfig, deliverCall: _alloMailboxDeliverCall, quizToFormItems: _alloQuizToFormItems, formQuizzesFromHistory: _alloFormQuizzesFromHistory, DOCX: ALLO_DRIVE_DOCX_MIME };',
        sandbox,
        { filename: 'drive-delivery-helpers.js' },
    );
    return sandbox.helpers;
}

const storageOf = (entries) => ({ getItem: (k) => (Object.prototype.hasOwnProperty.call(entries, k) ? entries[k] : null) });

describe('mailbox config discovery', () => {
    const { readMailboxConfig } = loadHelpers();

    it('accepts both the personal and the Workspace /exec shapes and requires the admin token', () => {
        const personal = 'https://script.google.com/macros/s/AKfycbx_abc-123/exec';
        const workspace = 'https://script.google.com/a/macros/portlandschools.org/s/AKfycbx_abc-123/exec';
        expect(readMailboxConfig(storageOf({ alloflow_session_mailbox_url: personal, alloflow_session_mailbox_admin: 'tok' }))).toEqual({ url: personal, admin: 'tok' });
        expect(readMailboxConfig(storageOf({ alloflow_session_mailbox_url: workspace, alloflow_session_mailbox_admin: 'tok' }))).toEqual({ url: workspace, admin: 'tok' });
        expect(readMailboxConfig(storageOf({ alloflow_session_mailbox_url: personal }))).toBeNull();
        expect(readMailboxConfig(storageOf({ alloflow_session_mailbox_url: 'https://script.google.com/macros/s/AKfycbx/dev', alloflow_session_mailbox_admin: 'tok' }))).toBeNull();
        expect(readMailboxConfig(storageOf({ alloflow_session_mailbox_url: 'https://evil.example/exec', alloflow_session_mailbox_admin: 'tok' }))).toBeNull();
        expect(readMailboxConfig({ getItem: () => { throw new Error('blocked'); } })).toBeNull();
        expect(readMailboxConfig(null)).toBeNull();
    });
});

describe('active teacher connection in the builder', () => {
    const url = 'https://script.google.com/macros/s/VerifiedTab/exec';
    const active = { url, admin: 'T'.repeat(40), driveVerified: true, forms: true, remembered: false };
    const old = storageOf({ alloflow_session_mailbox_url: url.replace('VerifiedTab', 'SavedTeacher'), alloflow_session_mailbox_admin: 'O'.repeat(40) });
    const body = sliceBetween(source, '// __ALLO_DRIVE_DELIVERY_BEGIN__', '// __ALLO_DRIVE_DELIVERY_END__');
    it('requires the active verified Full connection and honors student mode even with an older saved teacher', () => {
        const context = { window: {}, localStorage: old };
        const read = vm.runInNewContext(body + '\n_alloReadMailboxConfig', context);
        expect(read()).toBeNull();
        expect(read(() => null)).toBeNull();
        expect(read(() => ({ ...active, driveVerified: false }))).toBeNull();
        expect(read(() => ({ ...active, admin: 'lite1_' + active.admin }))).toBeNull();
        expect(read(() => active)).toBe(active);
        context.window.__alloLearnerRoleActive = true;
        expect(read(() => active)).toBeNull();
        expect(anti).toContain('getDriveMailbox: () => mbBusy || !mbConfig?.driveVerified ? null : mbConfig');
        expect(source).toContain('_alloReadMailboxConfig(props.getDriveMailbox)');
    });

    it('posts only to the currently verified teacher and cancels an export if the mailbox changes while converting', async () => {
        const calls = [], links = [], setup = [];
        const deliveryMailbox = { current: active };
        const noop = () => {};
        let onRead = noop;
        const context = {
            window: {}, localStorage: old, deliveryMailbox, mountedRef: { current: true },
            React: { useCallback: fn => fn }, setDriveDeliveryBusy: noop, setDriveDeliveryLink: v => links.push(v),
            openMailboxSetup: () => setup.push(true), addToast: noop, builderText: (_, fallback) => fallback,
            _isSafeDriveUrl: s => s, selectedFormQuizKey: '', formQuizzes: [], exportConfig: {},
            runOfficeExport: async (_, sink) => sink({ blob: {}, fileName: 'Sample.docx' }),
            FileReader: class { readAsDataURL() { onRead(); this.result = 'data:;base64,QUJD'; this.onload(); } },
            fetch: async (endpoint, opts) => {
                calls.push({ endpoint, body: JSON.parse(opts.body) });
                return { ok: true, json: async () => ({ ok: true, url: 'https://docs.google.com/document/d/fake/edit' }) };
            },
        };
        const start = source.indexOf('  const sendDocToDrive = React.useCallback');
        const end = source.indexOf('  const runExportFromPreview = React.useCallback', start);
        expect(start).toBeGreaterThan(0);
        expect(end).toBeGreaterThan(start);
        const handlers = vm.runInNewContext(body + '\n' + source.slice(start, end) + '\n({sendDocToDrive,sendQuizToForm})', context);
        await handlers.sendDocToDrive();
        expect(calls).toHaveLength(1);
        expect(calls[0]).toMatchObject({ endpoint: url, body: { admin: active.admin, b64: 'QUJD' } });
        expect(links.at(-1).url).toContain('docs.google.com');
        onRead = () => { deliveryMailbox.current = { ...active, url: url.replace('VerifiedTab', 'Other'), forms: false }; };
        await handlers.sendDocToDrive();
        await handlers.sendQuizToForm();
        expect(calls).toHaveLength(1);
        expect(setup).toEqual([true]);
        expect(links.at(-1)).toBeNull();
    });
});

describe('mailbox delivery protocol', () => {
    const { deliverCall } = loadHelpers();
    const config = { url: 'https://script.google.com/macros/s/x/exec', admin: 'admin-token' };

    it('posts text/plain JSON with the admin token and returns the reply', async () => {
        const calls = [];
        const fetchImpl = async (url, options) => { calls.push({ url, options }); return { json: async () => ({ ok: true, url: 'https://docs.google.com/document/d/1/edit' }) }; };
        const reply = await deliverCall(config, { a: 'deliver', name: 'x.docx', mime: 'm', b64: 'AAA', convert: 'doc' }, fetchImpl);
        expect(reply.url).toContain('docs.google.com');
        expect(calls).toHaveLength(1);
        expect(calls[0].url).toBe(config.url);
        expect(calls[0].options.method).toBe('POST');
        expect(calls[0].options.headers).toEqual({ 'Content-Type': 'text/plain;charset=utf-8' });
        expect(JSON.parse(calls[0].options.body)).toEqual({ a: 'deliver', name: 'x.docx', mime: 'm', b64: 'AAA', convert: 'doc', admin: 'admin-token' });
    });

    it('translates protocol refusals into teacher-readable messages', async () => {
        const replying = (body) => async () => ({ json: async () => body });
        await expect(deliverCall(config, { a: 'deliver' }, replying({ ok: false, e: 'not-admin' }))).rejects.toThrow(/Reconnect the mailbox/);
        await expect(deliverCall(config, { a: 'deliver' }, replying({ ok: false, e: 'bad-action' }))).rejects.toThrow(/predates v24/);
        await expect(deliverCall(config, { a: 'deliverform' }, replying({ ok: false, e: 'forms-scope' }))).rejects.toThrow(/Forms scope/);
        await expect(deliverCall(config, { a: 'deliver' }, replying({ ok: false, e: 'drive-error', d: 'Insufficient Permission' }))).rejects.toThrow(/Drive refused the file\. Insufficient Permission/);
        await expect(deliverCall(config, { a: 'deliver' }, replying({ ok: false, e: 'weird' }))).rejects.toThrow(/Mailbox error: weird/);
        await expect(deliverCall(config, { a: 'deliver' }, async () => ({ json: async () => { throw new Error('html'); } }))).rejects.toThrow(/did not answer/);
    });
});

describe('quiz -> Google Form items', () => {
    const { quizToFormItems, formQuizzesFromHistory } = loadHelpers();
    it('keeps directions visible and teacher-only notes private even with the key selected', () => {
        const q = { type: 'mcq', question: 'Choose a state of water.', studentDirections: 'Choose one.', options: ['Ice', 'Rock'],
            correctAnswer: 'Ice', explanation: 'PRIVATE explanation', rubric: 'PRIVATE rubric', teacherNotes: 'PRIVATE note' };
        for (const options of [undefined, { includeTeacherKey: true }, { assessmentMode: true }]) {
            const rows = quizToFormItems({ questions: [q, { type: 'short-answer', question: 'Explain.', sampleAnswer: 'PRIVATE sample' }] }, options);
            expect(rows[0].help).toBe('Choose one.');
            expect(rows[0].options[rows[0].answer[0]]).toBe('Ice');
            expect(JSON.stringify(rows)).not.toContain('PRIVATE');
        }
    });

    const { prepare, complete } = loadHelpers();
    const say = (key, fallback, args) => fallback.replace(/\{(\w+)\}/g, (_, k) => String(args[k]));
    const series = (n, fn) => Array.from({ length: n }, (_, i) => fn(i + 1));
    const question = { type: 'mcq', question: 'Pick one.', options: ['Ice', 'Rock'], correctAnswer: 'Ice' };
    it('validates the expanded item count before creation and checks the mailbox receipt', () => {
        const many = series(10, i => ({ type: 'ordering', question: 'Order ' + i, correctOrder: series(6, j => 'Step ' + j) }));
        expect(prepare({ questions: many }, say).items).toHaveLength(60);
        const extra = prepare({ questions: [...many, question] }, say);
        expect(extra.items).toEqual([]);
        expect(extra.issue).toContain('61');
        expect(complete({ items: 60, dropped: 0 }, 60)).toBe(true);
        expect(complete({ items: 60, dropped: 0 }, 61)).toBe(false);
        expect(complete({ items: 59, dropped: 1 }, 60)).toBe(false);
        expect(complete({}, 60)).toBe(false);
    });
    it('checks every expanded matching item, duplicate options and keys without dropping a question', () => {
        const matching = n => ({ type: 'matching', question: 'Match.', pairs: series(n, i => ({ left: 'Word ' + i, right: 'Meaning ' + i })) });
        const full = prepare({ questions: [matching(12)] }, say);
        expect(full.issue).toBe('');
        expect(full.items).toHaveLength(12);
        full.items.forEach((row, i) => expect(row.options[row.answer[0]]).toBe('Meaning ' + (i + 1)));
        for (const bad of [matching(13), { ...question, options: ['Ice', ' Ice '] },
            { ...question, options: ['a'.repeat(200) + 'A', 'a'.repeat(200) + 'B'], correctAnswer: 0 },
            { ...question, correctAnswer: 'Missing' }, { ...question, type: 'multi-select', correctAnswers: ['Ice', 'Missing'] },
            { ...question, keyWithheld: true }, { ...question, keyCheck: { status: 'stale' } },
            { ...question, passage: 'a'.repeat(501) }, { ...question, question: '' }]) {
            const blocked = prepare({ questions: [question, bad] }, say);
            expect(blocked.issue).toBeTruthy();
            expect(blocked.items).toHaveLength(0);
        }
        const survey = prepare({ questions: [{ type: 'likert', question: 'How was it?' }] }, say);
        expect(survey.issue).toBe('');
        expect(survey.items[0].points).toBe(0);
    });


    it('keeps numeric labels, array positions and entered point totals distinct after shuffling', () => {
        const plan = prepare({ questions: [
            { type: 'mcq', question: 'Position', options: ['1', '2'], correctIndex: '1', points: 4 },
            { type: 'mcq', question: 'Literal', options: ['1', '2'], correctAnswer: '1' },
            { type: 'multi-select', question: 'Which?', options: ['1','2','3'], correctIndices: ['1','2'] },
            { type: 'ordering', question: 'Sequence', items: ['Last', 'First'], correctOrder: [1,0], points: 6 },
            { type: 'short-answer', question: 'Explain', correctAnswer: 'TEACHER_GUIDE' },
            { type: 'mcq', question: 'Poll', options: ['Yes','No'], points: 0 },
        ] }, say);
        const { items } = plan;
        expect(plan.issue).toBe('');
        expect(items.slice(0,5).map(row => row.answer.map(i => row.options[i]).sort())).toEqual([['2'],['1'],['2','3'],['First'],['Last']]);
        expect(items.map(row => row.points)).toEqual([4,1,1,3,3,1,0]);
        expect(plan).toMatchObject({ expanded: [4], manual: [5], points: 13 });
        expect(JSON.stringify(items)).not.toContain('TEACHER_GUIDE');
        expect(items[6].answer).toBeUndefined();
        expect(complete({ items: 7, dropped: 0, quiz: false }, 7)).toBe(false);
        expect(complete({ items: 7, dropped: 0, ok: false }, 7)).toBe(false);
    });

    it('blocks silent omissions, malformed permutations, duplicate positions and nonrepresentable scores', () => {
        const ordered = { type: 'ordering', question: 'Order', items: ['A','B','C'] };
        const questions = [
            { ...question, options: ['Ice','','Rock'] },
            { ...question, type: 'multi-select', correctIndices: [0,0] },
            { ...question, correctIndex: 'not an index' },
            { ...question, points: 101 }, { ...question, points: -2 },
            { ...ordered, points: 2 }, { ...ordered, correctOrder: [0,0,2] },
            { ...ordered, correctOrder: ['A','B'] }, { ...ordered, presentedOrder: [1,2,7] },
            { type: 'matching', question: 'Pairs', pairs: [{left:'a',right:'A'},{left:'b',right:'B'},{left:'c',right:''}] },
            { type: 'relation-mismatch', question: 'Pair', wrongPairIndex:null, pairs:[{left:'a',right:'A'},{left:'b',right:'B'}] },
        ];
        for (const bad of questions) {
            const result = prepare({ questions: [question,bad] }, say);
            expect(result.items, bad.question).toHaveLength(0);
            expect(result.issue).toMatch(/question 2/i);
        }
    });

    it('maps choice, multi-select and short-answer questions and demotes the rest to paragraphs', () => {
        const items = quizToFormItems({ questions: [
            { type: 'mcq', question: 'Which HOWL is about work quality?', options: ['Respect', 'Perseverance', 'Responsibility'], correctAnswer: 'Perseverance', explanation: 'Grading guide' },
            { question: 'Index-form answer', options: [{ text: 'a' }, { text: 'b' }], correctAnswer: 1 },
            { type: 'multi-select', question: 'Pick two', options: ['a', 'b', 'c'], correctAnswers: ['a', 'c'] },
            { type: 'short-answer', question: 'Name one micro-action', correctAnswer: 'ask for feedback' },
            { type: 'fill-blank', question: 'The ___ is high', expectedFill: 'tide' },
            { type: 'numeric-response', question: '3 + 4', correctValue: 7 },
            { type: 'self-explanation', question: 'Explain why' },
            { type: 'mcq', question: 'Too few options', options: ['only'] },
            { question: '' },
            null,
        ] });
        expect(items.map((i) => i.type)).toEqual(['mc', 'mc', 'checkbox', 'short', 'short', 'short', 'paragraph', 'paragraph']);
        expect(items[0]).toEqual({ type: 'mc', prompt: 'Which HOWL is about work quality?', options: ['Respect', 'Perseverance', 'Responsibility'], answer: [1], help: undefined, points: 1 });
        expect(items[1].answer).toEqual([1]);
        expect(items[2].answer).toEqual([0, 2]);
        expect(items[3]).toMatchObject({ prompt: 'Name one micro-action', answer: 'ask for feedback', points: 1 });
        expect(items[4].answer).toBe('tide');
        expect(items[5].answer).toBe('7');
        expect(items[6]).toEqual({ type: 'paragraph', prompt: 'Explain why', help: undefined, points: 0 });
        expect(items[7].type).toBe('paragraph');
        expect(quizToFormItems(null)).toEqual([]);
    });

    it('lists only quizzes with questions from history, newest order preserved', () => {
        const list = formQuizzesFromHistory([
            { id: 1, type: 'quiz', title: 'Tides quiz', data: { questions: [{ question: 'q' }] } },
            { id: 2, type: 'quiz', data: { questions: [] } },
            { id: 3, type: 'simplified', data: 'text' },
            { id: 4, type: 'quiz', meta: 'Grade 6', data: { questions: [{ question: 'q2' }] } },
        ]);
        expect(list.map((q) => q.key)).toEqual(['1', '4']);
        expect(list[1].title).toBe('Grade 6');
        expect(formQuizzesFromHistory(undefined)).toEqual([]);
    });
});

describe('UI wiring pins', () => {
    it('renders the Google Drive group with a setup fallback, and the sink-aware Office export', () => {
        expect(source).toContain('>Google Drive</div>');
        // 0a7ad5f051 i18n: the button labels come from builderText.
        expect(source).toContain('builderText("export_preview.ui.google_doc_send_to_my_drive", "Google Doc (send to my Drive)")');
        expect(source).toContain('builderText("export_preview.ui.google_form_quiz_send_to_my", "Google Form (quiz, send to my Drive)")');
        expect(source).toContain('Connect your Class Mailbox to send documents to your Drive');
        expect(source).toContain('const runOfficeExport = React.useCallback(async (format, sink) => {');
        expect(source).toContain("await runOfficeExport('docx', async (result) => {");
        expect(source).toContain("convert: 'doc'");
        expect(source).toContain("{ a: 'deliverform', title: chosen.title, items, quiz: true }");
        expect(source).toContain('window.__alloOpenMailboxSetup');
        expect(source).toContain('window.AlloModules.DriveDelivery');
    });

    it('ships the same wiring in the built module and its public mirror', () => {
        for (const text of [builtModule, publicModule]) {
            expect(text).toContain('Google Doc (send to my Drive)');
            expect(text).toContain('AlloModules.DriveDelivery');
            expect(text).toContain('deliverform');
        }
        expect(builtModule).toBe(publicModule);
    });

    it('has the host hook that opens the mailbox setup from a module', () => {
        expect(anti).toContain('window.__alloOpenMailboxSetup = () => { try { setMbPanelOpen(true); } catch (_) {} };');
        expect(anti).toContain('delete window.__alloOpenMailboxSetup');
    });
});
