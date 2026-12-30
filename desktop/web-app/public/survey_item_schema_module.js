/*
 * AlloFlow survey item schema — one representation for a survey item, with
 * adapters to the three that already exist.
 *
 * WHY THIS EXISTS
 *
 * A Likert item is currently defined three separate times, incompatibly:
 *
 *   Research Suite (student_analytics_module.js)
 *     { id, text, type: 'likert', labels: [{text, image}], options: [] }
 *     Per-step labels, each able to carry an AI-generated image — the only
 *     one of the three that can serve a pre-reader.
 *
 *   Quiz poll mode (AlloFlowANTI.txt + quiz_mode_strategies.js)
 *     { itemType: 'likert', scale: {steps, lowLabel, highLabel},
 *       options: ['1', '2', ... 'N'] }
 *     ENDPOINTS ONLY. Numeric options are synthesized so the wire format
 *     stays uniform with MCQ. Steps clamped to [3, 7].
 *
 *   Share & Collect mailbox (apps_script/session_mailbox/Code.gs)
 *     { type: 'rating', prompt, minValue, maxValue, labels }
 *     A numeric range, 1-10, labels optional.
 *
 * This module does NOT replace any of them. It gives them a common currency
 * so an instrument authored in one place can be delivered by another, and so
 * the next surface that needs a rating input has something to adopt instead
 * of inventing a fourth shape.
 *
 * THE STEP-COUNT CONFLICT, AND WHY IT IS A PREDICATE
 *
 * Quiz clamps to [3, 7] because 2 steps is degenerate and more than 7 hurts
 * test-retest reliability. The mailbox permits 1-10 because a quick "rate
 * this 1-10" is not research and should not be forced to justify itself.
 * Both are right for their own surface. So the canonical item carries the
 * author's real step count, and `researchValidity()` reports whether it
 * would survive as a measurement instrument. The constraint is asked, not
 * silently applied — a clamp hidden in a converter would quietly rewrite an
 * author's instrument, which is the one thing a schema layer must never do.
 */
(function registerSurveyItemSchema(root, factory) {
    const api = factory();
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    if (root && typeof root === 'object') {
        root.AlloModules = root.AlloModules || {};
        // The loader asserts AlloModules[<name>] is set after a fetch; missing
        // this is what makes a healthy module report as a failed load.
        root.AlloModules.SurveyItemSchema = api;
    }
})(typeof window === 'object' && window ? window : (typeof globalThis === 'object' && globalThis ? globalThis : null), function createSurveyItemSchema() {
    'use strict';

    const VERSION = 'alloflow-survey-item/v1';

    // Research's own reliability window, from quiz_mode_strategies.js.
    const RESEARCH_MIN_STEPS = 3;
    const RESEARCH_MAX_STEPS = 7;
    // A single Likert tick is not reliable enough to drive a decision; the
    // router already refuses aggregations shorter than this.
    const RESEARCH_MIN_ITEMS = 2;

    const TYPES = Object.freeze(['likert', 'choice', 'freetext', 'numeric']);
    const MAX_STEPS = 50;
    const MAX_CELLS = 50;
    const MAX_INSTRUMENT_ITEMS = 200;
    const MAX_IMAGE_DATA_CHARS = 750 * 1024;
    const hasOwn = Object.prototype.hasOwnProperty;

    function own(obj, key) {
        return isObject(obj) && hasOwn.call(obj, key) ? obj[key] : undefined;
    }

    function safeInt(value) {
        if (typeof value === 'number') return Number.isFinite(value) ? Math.trunc(value) : NaN;
        if (typeof value === 'string') {
            const trimmed = value.trim();
            if (!/^[+-]?\d+$/.test(trimmed)) return NaN;
            return parseInt(trimmed, 10);
        }
        return NaN;
    }

    function safeNum(value) {
        if (typeof value === 'number') return Number.isFinite(value) ? value : NaN;
        if (typeof value === 'string') {
            const trimmed = value.trim();
            if (!trimmed) return NaN;
            const parsed = Number(trimmed);
            return Number.isFinite(parsed) ? parsed : NaN;
        }
        return NaN;
    }

    function text(value, limit) {
        if (value === null || value === undefined) return '';
        let raw = '';
        if (typeof value === 'string') raw = value;
        else if (typeof value === 'number' || typeof value === 'boolean') raw = String(value);
        else return '';
        const maxLen = limit || 240;
        const bounded = raw.length > maxLen * 4 ? raw.slice(0, maxLen * 4) : raw;
        return bounded.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen);
    }

    function isObject(value) {
        return value !== null && typeof value === 'object' && !Array.isArray(value);
    }

    function safeRasterDataUrl(raw) {
        if (typeof raw !== 'string') return null;
        const trimmed = raw.trim();
        if (!trimmed || trimmed.length > MAX_IMAGE_DATA_CHARS) return null;
        if (/[\r\n]/.test(trimmed)) return null;
        return /^data:image\/(?:png|jpe?g|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/i.test(trimmed) ? trimmed : null;
    }

    // A cell is a label or an option: text plus an optional image data URL.
    // Accepts a bare string because the Research Suite editor tolerates one.
    function cell(value) {
        if (typeof value === 'string') return { text: text(value, 120), image: null };
        if (!isObject(value)) return { text: '', image: null };
        const rawText = own(value, 'text') != null ? own(value, 'text') : own(value, 'label');
        return {
            text: text(rawText, 120),
            image: safeRasterDataUrl(own(value, 'image'))
        };
    }

    // Likert labels are POSITIONAL — index i is step i+1 — so a blank one is
    // meaningful data ("Quiz never stored a middle label") and must keep its
    // slot. Options are a list, where an empty entry is just noise.
    function cells(value, keepEmpty) {
        const out = (Array.isArray(value) ? value.slice(0, MAX_CELLS) : []).map(cell);
        return keepEmpty ? out : out.filter((c) => c.text || c.image);
    }

    /**
     * The canonical item.
     *
     * { id, text, type, steps, labels[], options[], min, max, required }
     *
     * `labels` are per-step for a likert; `options` are the choices for a
     * choice item. Both are cells, so an image survives wherever the target
     * surface can carry one.
     */
    function normalizeItem(raw, index) {
        const source = isObject(raw) ? raw : {};
        const rawType = own(source, 'type');
        const type = TYPES.indexOf(rawType) >= 0 ? rawType : 'likert';
        const safeIndex = (Number.isInteger(index) && index >= 0) ? index : 0;
        const rawText = own(source, 'text') != null ? own(source, 'text') : own(source, 'prompt');
        const rawId = text(own(source, 'id'), 60);
        const safeId = (rawId && rawId !== '__proto__' && rawId !== 'constructor' && rawId !== 'prototype')
            ? rawId
            : ('q' + (safeIndex + 1));
        const item = {
            id: safeId,
            text: text(rawText, 400),
            type: type,
            required: own(source, 'required') === true
        };
        if (type === 'likert') {
            const labels = cells(own(source, 'labels'), true);
            const declared = safeInt(own(source, 'steps'));
            // Labels are the stronger signal: if an author wrote five of them,
            // the scale has five steps whatever a stale `steps` field says.
            const rawSteps = labels.length >= 2 ? labels.length
                : (isFinite(declared) && declared >= 2 ? declared : 5);
            item.steps = Math.min(MAX_STEPS, Math.max(2, rawSteps));
            item.labels = labels;
        } else if (type === 'choice') {
            item.options = cells(own(source, 'options'));
        } else if (type === 'numeric') {
            const min = safeNum(own(source, 'min'));
            const max = safeNum(own(source, 'max'));
            item.min = isFinite(min) ? min : null;
            item.max = isFinite(max) ? max : null;
        }
        return item;
    }

    function normalizeInstrument(raw) {
        const list = Array.isArray(raw) ? raw.slice(0, MAX_INSTRUMENT_ITEMS) : (raw == null ? [] : [raw]);
        return list.map(normalizeItem).filter((item) => item.text);
    }

    /**
     * Would this survive as a measurement instrument? Reports rather than
     * enforces, so a non-research rating is not forced to justify itself.
     */
    function researchValidity(items) {
        const list = normalizeInstrument(items);
        const problems = [];
        const likert = list.filter((item) => item.type === 'likert');
        for (const item of likert) {
            if (item.steps < RESEARCH_MIN_STEPS) {
                problems.push({ id: item.id, code: 'steps-too-few', detail: item.steps + ' steps; 2 or fewer is degenerate' });
            } else if (item.steps > RESEARCH_MAX_STEPS) {
                problems.push({ id: item.id, code: 'steps-too-many', detail: item.steps + ' steps hurts test-retest reliability' });
            }
            if (item.labels.length && item.labels.length !== item.steps) {
                problems.push({ id: item.id, code: 'label-count-mismatch', detail: item.labels.length + ' labels for ' + item.steps + ' steps' });
            }
        }
        // The rule the router already enforces defensively: one tick is not a
        // measurement. This is about the SCALE, so only likert items count.
        if (likert.length && likert.length < RESEARCH_MIN_ITEMS) {
            problems.push({ id: null, code: 'single-item-scale', detail: 'a single Likert item is not reliable enough to drive a decision' });
        }
        for (const item of list) {
            if (item.type === 'numeric' && item.min !== null && item.max !== null && item.min > item.max) {
                problems.push({ id: item.id, code: 'inverted-numeric-bounds', detail: 'min (' + item.min + ') is greater than max (' + item.max + ')' });
            }
        }
        return { ok: problems.length === 0, problems: problems, itemCount: list.length, likertCount: likert.length };
    }

    // ── Research Suite (student_analytics_module.js) ──
    // The richest of the three: per-step labels carrying images. Canonical
    // form is a superset, so this round-trips without loss.
    function fromResearchSuite(questions) {
        return normalizeInstrument((Array.isArray(questions) ? questions.slice(0, MAX_INSTRUMENT_ITEMS) : []).map((q) => {
            const source = isObject(q) ? q : {};
            const rawType = own(source, 'type');
            const kind = rawType === 'mcq' ? 'choice'
                : (rawType === 'freetext' || rawType === 'numeric') ? rawType
                : 'likert';
            const opts = own(source, 'options');
            const lbls = own(source, 'labels');
            return {
                id: own(source, 'id'),
                text: own(source, 'text'),
                type: kind,
                required: own(source, 'required') === true,
                steps: kind === 'likert' ? own(source, 'steps') : undefined,
                labels: kind === 'likert' ? lbls : undefined,
                options: kind === 'choice' ? (Array.isArray(opts) && opts.length ? opts : lbls) : undefined,
                min: kind === 'numeric' ? own(source, 'min') : undefined,
                max: kind === 'numeric' ? own(source, 'max') : undefined
            };
        }));
    }

    function toResearchSuite(items) {
        return normalizeInstrument(items).map((item) => {
            const out = { id: item.id, text: item.text, type: item.type === 'choice' ? 'mcq' : item.type };
            if (item.type === 'likert') {
                out.labels = item.labels.length ? item.labels.map((c) => ({ text: c.text, image: c.image })) : defaultLabels(item.steps);
                out.options = [];
            } else if (item.type === 'choice') {
                out.labels = [];
                out.options = item.options.map((c) => ({ text: c.text, image: c.image }));
            } else {
                out.labels = [];
                out.options = [];
            }
            return out;
        });
    }

    const FIVE = Object.freeze(['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree']);
    function defaultLabels(steps) {
        if (steps === 5) return FIVE.map((t) => ({ text: t, image: null }));
        const out = [];
        for (let i = 1; i <= steps; i += 1) out.push({ text: String(i), image: null });
        return out;
    }

    // ── Quiz poll mode ──
    // Endpoints only, and numeric options synthesized to match MCQ's wire
    // format. Middle labels and images have nowhere to live here, so
    // conversion is lossy IN THIS DIRECTION and says so rather than
    // pretending otherwise.
    function toQuizItems(items) {
        return normalizeInstrument(items).map((item) => {
            if (item.type === 'likert') {
                const steps = item.steps;
                const options = [];
                for (let i = 1; i <= steps; i += 1) options.push(String(i));
                return {
                    itemType: 'likert',
                    question: item.text,
                    scale: {
                        steps: steps,
                        lowLabel: (item.labels[0] && item.labels[0].text) || 'Strongly disagree',
                        highLabel: (item.labels[steps - 1] && item.labels[steps - 1].text) || 'Strongly agree'
                    },
                    options: options
                };
            }
            return {
                itemType: 'opinion-mcq',
                question: item.text,
                options: (item.options || []).map((c) => c.text)
            };
        });
    }

    function fromQuizItems(questions) {
        return normalizeInstrument((Array.isArray(questions) ? questions.slice(0, MAX_INSTRUMENT_ITEMS) : []).map((q) => {
            const source = isObject(q) ? q : {};
            if (own(source, 'itemType') === 'likert') {
                const rawScale = own(source, 'scale');
                const scale = isObject(rawScale) ? rawScale : {};
                const parsedSteps = safeInt(own(scale, 'steps'));
                const steps = Math.min(MAX_STEPS, Math.max(2, isFinite(parsedSteps) && parsedSteps >= 2 ? parsedSteps : 5));
                // Only the endpoints were ever stored, so the middle comes
                // back blank rather than invented.
                const labels = [];
                for (let i = 0; i < steps; i += 1) {
                    if (i === 0) labels.push({ text: text(own(scale, 'lowLabel'), 120), image: null });
                    else if (i === steps - 1) labels.push({ text: text(own(scale, 'highLabel'), 120), image: null });
                    else labels.push({ text: '', image: null });
                }
                return { id: own(source, 'id'), text: own(source, 'question') || own(source, 'text'), type: 'likert', steps: steps, labels: labels };
            }
            return { id: own(source, 'id'), text: own(source, 'question') || own(source, 'text'), type: 'choice', options: own(source, 'options') };
        }));
    }

    // ── Share & Collect mailbox ──
    // The mailbox hosts a real multi-item survey activity (Code.gs v13), so a
    // whole instrument travels as ONE activity with one submission across all
    // items. The earlier adapter here split an instrument into N single-prompt
    // activities — retired before it ever shipped, which is the point of a
    // schema layer: the transport grew the right shape instead.
    const MAILBOX_MAX_ACTIVITIES = 8;
    const MAILBOX_MAX_SURVEY_ITEMS = 12;

    function toMailboxActivities(items, options) {
        const opts = isObject(options) ? options : {};
        const list = normalizeInstrument(items);
        const wireItems = list.map((item) => {
            const entry = { type: item.type, text: item.text, required: item.required === true };
            if (item.type === 'likert') {
                entry.steps = item.steps;
                // The mailbox stores plain strings, so images do not survive
                // this hop. `lossy` below names that.
                entry.labels = item.labels.map((c) => c.text);
            } else if (item.type === 'choice') {
                entry.options = item.options.map((c) => ({ label: c.text }));
            } else if (item.type === 'numeric') {
                if (item.min !== null) entry.min = item.min;
                if (item.max !== null) entry.max = item.max;
            }
            return entry;
        });
        const rawIdentity = own(opts, 'identityMode');
        const activity = {
            type: 'survey',
            prompt: text(own(opts, 'prompt'), 240) || 'A few quick questions',
            // Identity is a privacy decision the server refuses to default, so
            // this adapter will not invent one either.
            identityMode: typeof rawIdentity === 'string' ? text(rawIdentity, 60) : '',
            items: wireItems.slice(0, MAILBOX_MAX_SURVEY_ITEMS)
        };
        const droppedImages = list.some((item) => (item.labels || []).some((c) => c.image) || (item.options || []).some((c) => c.image));
        return {
            activities: [activity],
            overflow: Math.max(0, wireItems.length - MAILBOX_MAX_SURVEY_ITEMS),
            lossy: droppedImages ? ['label-images'] : []
        };
    }

    function mailboxOptionLabel(o) {
        if (typeof o === 'string') return o;
        const lbl = own(o, 'label');
        return lbl != null ? lbl : own(o, 'text');
    }

    function fromMailboxActivity(activity) {
        const source = isObject(activity) ? activity : {};
        const sType = own(source, 'type');
        if (sType === 'survey') {
            // The server generated the item ids; keep them so answers can be
            // joined back to the instrument.
            const rawItems = own(source, 'items');
            return normalizeInstrument((Array.isArray(rawItems) ? rawItems.slice(0, MAX_INSTRUMENT_ITEMS) : []).map((item) => {
                const it = isObject(item) ? item : {};
                const rawOpts = own(it, 'options');
                return {
                    id: own(it, 'id'),
                    text: own(it, 'text'),
                    type: own(it, 'type'),
                    required: own(it, 'required') === true,
                    steps: own(it, 'steps'),
                    labels: own(it, 'labels'),
                    options: Array.isArray(rawOpts) ? rawOpts.slice(0, MAX_CELLS).map(mailboxOptionLabel) : undefined,
                    min: own(it, 'min'),
                    max: own(it, 'max')
                };
            }));
        }
        if (sType === 'rating') {
            const min = safeInt(own(source, 'minValue'));
            const max = safeInt(own(source, 'maxValue'));
            const lo = isFinite(min) ? min : 1;
            const hi = isFinite(max) ? max : 5;
            const rawLabels = own(source, 'labels');
            return normalizeItem({
                id: own(source, 'activityId'),
                text: own(source, 'prompt'),
                type: 'likert',
                steps: Math.min(MAX_STEPS, Math.max(2, hi - lo + 1)),
                labels: Array.isArray(rawLabels) && rawLabels.length ? rawLabels : undefined
            }, 0);
        }
        if (sType === 'availability' || sType === 'signup') {
            const rawOpts = own(source, 'options');
            return normalizeItem({ id: own(source, 'activityId'), text: own(source, 'prompt'), type: 'choice', options: (Array.isArray(rawOpts) ? rawOpts.slice(0, MAX_CELLS) : []).map(mailboxOptionLabel) }, 0);
        }
        return normalizeItem({ id: own(source, 'activityId'), text: own(source, 'prompt'), type: 'freetext' }, 0);
    }

    // ── Multilingual Async District Family & Climate Survey Engine ──
    // Closes the Qualtrics swap + PPS Title VI vital-document family engagement
    // gap with 4 editable district templates across 12 PPS languages (including
    // RTL Arabic), offline self-contained respondent HTML export, zero-PII batch
    // aggregation, demographic crosstabs with FERPA n < 10 small-cell
    // suppression, formula-injection-guarded CSV export, and zero-script
    // printable Board / Principal summary reports.

    const DISTRICT_SURVEY_SCHEMA_VERSION = 'alloflow-district-survey-response/v1';
    const SMALL_CELL_SUPPRESSION_THRESHOLD = 10;
    const SUPPRESSED_CELL_LABEL = '<10 (suppressed)';

    const PPS_SURVEY_LANGUAGES = Object.freeze([
        Object.freeze({ code: 'en', englishName: 'English', nativeName: 'English', dir: 'ltr' }),
        Object.freeze({ code: 'es', englishName: 'Spanish', nativeName: 'Español', dir: 'ltr' }),
        Object.freeze({ code: 'fr', englishName: 'French', nativeName: 'Français', dir: 'ltr' }),
        Object.freeze({ code: 'pt', englishName: 'Portuguese', nativeName: 'Português', dir: 'ltr' }),
        Object.freeze({ code: 'ar', englishName: 'Arabic', nativeName: 'العربية', dir: 'rtl' }),
        Object.freeze({ code: 'so', englishName: 'Somali', nativeName: 'Soomaali', dir: 'ltr' }),
        Object.freeze({ code: 'ln', englishName: 'Lingala', nativeName: 'Lingála', dir: 'ltr' }),
        Object.freeze({ code: 'rw', englishName: 'Kinyarwanda', nativeName: 'Ikinyarwanda', dir: 'ltr' }),
        Object.freeze({ code: 'vi', englishName: 'Vietnamese', nativeName: 'Tiếng Việt', dir: 'ltr' }),
        Object.freeze({ code: 'zh', englishName: 'Chinese (Simplified)', nativeName: '中文', dir: 'ltr' }),
        Object.freeze({ code: 'km', englishName: 'Khmer', nativeName: 'ភាសាខ្មែរ', dir: 'ltr' }),
        Object.freeze({ code: 'uk', englishName: 'Ukrainian', nativeName: 'Українська', dir: 'ltr' }),
    ]);

    const PPS_LANGUAGE_CODES = Object.freeze(PPS_SURVEY_LANGUAGES.map((l) => l.code));
    const PPS_LANGUAGE_MAP = Object.freeze(PPS_SURVEY_LANGUAGES.reduce((acc, lang) => {
        acc[lang.code] = lang;
        return acc;
    }, Object.create(null)));

    // 5-point Likert labels ordered Strongly Agree (5) -> Strongly Disagree (1)
    const DISTRICT_LIKERT_VALUES = Object.freeze([5, 4, 3, 2, 1]);
    const DISTRICT_LIKERT_LABELS = Object.freeze({
        en: ['Strongly Agree', 'Agree', 'Neutral', 'Disagree', 'Strongly Disagree'],
        es: ['Totalmente de acuerdo', 'De acuerdo', 'Neutral', 'En desacuerdo', 'Totalmente en desacuerdo'],
        fr: ['Tout à fait d’accord', 'D’accord', 'Neutre', 'Pas d’accord', 'Pas du tout d’accord'],
        pt: ['Concordo totalmente', 'Concordo', 'Neutro', 'Discordo', 'Discordo totalmente'],
        ar: ['أوافق بشدة', 'أوافق', 'محايد', 'لا أوافق', 'لا أوافق بشدة'],
        so: ['Aad ayaan u raacsanahay', 'Waan raacsanahay', 'Dhexdhexaad', 'Ma raacsani', 'Aad ayaan uga soo horjeedaa'],
        ln: ['Nandimi mpenza', 'Nandimi', 'Na katikati', 'Nandimi te', 'Nandimi ata moke te'],
        rw: ['Ndabyemera cyane', 'Ndabyemera', 'Nta ruhande mbogamiyeho', 'Simbyemera', 'Simbyemera na gato'],
        vi: ['Hoàn toàn đồng ý', 'Đồng ý', 'Trung lập', 'Không đồng ý', 'Hoàn toàn không đồng ý'],
        zh: ['非常同意', '同意', '中立', '不同意', '非常不同意'],
        km: ['យល់ស្របយ៉ាងខ្លាំង', 'យល់ស្រប', 'អព្យាក្រឹត', 'មិនយល់ស្រប', 'មិនយល់ស្របយ៉ាងខ្លាំង'],
        uk: ['Повністю погоджуюся', 'Погоджуюся', 'Нейтрально', 'Не погоджуюся', 'Зовсім не погоджуюся'],
    });

    const DISTRICT_UI_STRINGS = Object.freeze({
        en: {
            skipToSurvey: 'Skip to survey questions',
            languageLabel: 'Survey Language',
            privacyTitle: 'Zero PII — Anonymous Family Survey',
            privacyBody: 'Zero PII — no name or student ID required. Your answers are never sent to a server automatically. Groups with fewer than 10 responses are suppressed in reports to protect privacy.',
            demoHeading: 'Optional Background Questions (Anonymous)',
            demoHint: 'All demographic questions are optional and help the district understand whether every community is supported equitably.',
            questionsHeading: 'Survey Questions',
            optionalTag: 'Optional',
            commentPlaceholder: 'Share anonymous feedback (do not write student names or contact information)...',
            printBilingual: 'Print Bilingual Paper Form',
            downloadJson: 'Download Anonymous Response Receipt (.json)',
            downloadCsv: 'Download Anonymous Response Receipt (.csv)',
            resetForm: 'Clear Answers',
            receiptSaved: 'Anonymous response receipt downloaded. Please return the file to your school or district drop-off.',
            pleaseAnswerOne: 'Please answer at least one survey question before downloading your receipt.',
            bilingualPrintHeader: 'Bilingual Paper Survey Form (Zero PII — Do Not Write Names)',
            scaleHint: 'Select one option per statement.',
            answeredCount: 'Questions answered',
        },
        es: {
            skipToSurvey: 'Ir a las preguntas de la encuesta',
            languageLabel: 'Idioma de la encuesta',
            privacyTitle: 'Cero PII — Encuesta familiar anónima',
            privacyBody: 'Sin datos personales (cero PII): no se requiere nombre ni número de estudiante. Sus respuestas no se envían automáticamente a ningún servidor. Los grupos con menos de 10 respuestas se suprimen en los informes.',
            demoHeading: 'Preguntas demográficas opcionales (Anónimas)',
            demoHint: 'Todas las preguntas demográficas son opcionales y ayudan al distrito a garantizar apoyo equitativo para cada comunidad.',
            questionsHeading: 'Preguntas de la encuesta',
            optionalTag: 'Opcional',
            commentPlaceholder: 'Comparta comentarios anónimos (no escriba nombres de estudiantes ni datos de contacto)...',
            printBilingual: 'Imprimir formulario bilingüe en papel',
            downloadJson: 'Descargar recibo de respuesta anónima (.json)',
            downloadCsv: 'Descargar recibo de respuesta anónima (.csv)',
            resetForm: 'Borrar respuestas',
            receiptSaved: 'Se descargó el recibo de respuesta anónima. Entregue el archivo en el punto de recepción escolar o distrital.',
            pleaseAnswerOne: 'Responda al menos una pregunta antes de descargar su recibo.',
            bilingualPrintHeader: 'Formulario bilingüe en papel (Cero PII — No escriba nombres)',
            scaleHint: 'Seleccione una opción para cada afirmación.',
            answeredCount: 'Preguntas respondidas',
        },
        fr: {
            skipToSurvey: 'Aller aux questions du sondage',
            languageLabel: 'Langue du sondage',
            privacyTitle: 'Zéro donnée personnelle — Sondage familial anonyme',
            privacyBody: 'Zéro donnée personnelle (PII) : aucun nom ni numéro d’élève requis. Vos réponses ne sont jamais envoyées automatiquement à un serveur. Les groupes de moins de 10 réponses sont masqués dans les rapports.',
            demoHeading: 'Questions démographiques facultatives (Anonymes)',
            demoHint: 'Toutes les questions démographiques sont facultatives et aident le district à soutenir chaque communauté équitablement.',
            questionsHeading: 'Questions du sondage',
            optionalTag: 'Facultatif',
            commentPlaceholder: 'Partagez un commentaire anonyme (n’écrivez aucun nom d’élève ni coordonnée)...',
            printBilingual: 'Imprimer le formulaire papier bilingue',
            downloadJson: 'Télécharger le reçu de réponse anonyme (.json)',
            downloadCsv: 'Télécharger le reçu de réponse anonyme (.csv)',
            resetForm: 'Effacer les réponses',
            receiptSaved: 'Reçu de réponse anonyme téléchargé. Veuillez remettre le fichier à votre école ou au district.',
            pleaseAnswerOne: 'Veuillez répondre à au moins une question avant de télécharger votre reçu.',
            bilingualPrintHeader: 'Formulaire papier bilingue (Zéro PII — N’écrivez aucun nom)',
            scaleHint: 'Sélectionnez une réponse par énoncé.',
            answeredCount: 'Questions répondues',
        },
        pt: {
            skipToSurvey: 'Ir para as perguntas da pesquisa',
            languageLabel: 'Idioma da pesquisa',
            privacyTitle: 'Zero PII — Pesquisa familiar anônima',
            privacyBody: 'Zero dados pessoais (PII): não é necessário informar nome nem matrícula do estudante. Suas respostas não são enviadas automaticamente a nenhum servidor. Grupos com menos de 10 respostas são ocultados nos relatórios.',
            demoHeading: 'Perguntas demográficas opcionais (Anônimas)',
            demoHint: 'Todas as perguntas demográficas são opcionais e ajudam o distrito a oferecer apoio equitativo a todas as famílias.',
            questionsHeading: 'Perguntas da pesquisa',
            optionalTag: 'Opcional',
            commentPlaceholder: 'Compartilhe comentários anônimos (não escreva nomes de alunos nem dados de contato)...',
            printBilingual: 'Imprimir formulário bilíngue em papel',
            downloadJson: 'Baixar comprovante de resposta anônima (.json)',
            downloadCsv: 'Baixar comprovante de resposta anônima (.csv)',
            resetForm: 'Limpar respostas',
            receiptSaved: 'Comprovante de resposta anônima baixado. Envie ou entregue o arquivo à escola ou ao distrito.',
            pleaseAnswerOne: 'Responda a pelo menos uma pergunta antes de baixar seu comprovante.',
            bilingualPrintHeader: 'Formulário bilíngue em papel (Zero PII — Não escreva nomes)',
            scaleHint: 'Selecione uma opção para cada afirmação.',
            answeredCount: 'Perguntas respondidas',
        },
        ar: {
            skipToSurvey: 'انتقل إلى أسئلة الاستبيان',
            languageLabel: 'لغة الاستبيان',
            privacyTitle: 'بدون أي بيانات شخصية — استبيان عائلي مجهول الهوية',
            privacyBody: 'بدون بيانات تعريف شخصية — لا يُطلب الاسم أو الرقم التعريفي للطالب. لا يتم إرسال إجاباتك تلقائياً إلى أي خادم. تُحجب المجموعات التي يقل عددها عن 10 استجابات في التقارير لحماية الخصوصية.',
            demoHeading: 'أسئلة ديموغرافية اختيارية (مجهولة الهوية)',
            demoHint: 'جميع الأسئلة الديموغرافية اختيارية وتساعد المنطقة التعليمية على دعم جميع العائلات بعدالة.',
            questionsHeading: 'أسئلة الاستبيان',
            optionalTag: 'اختياري',
            commentPlaceholder: 'شارك ملاحظاتك دون ذكر اسمك (يُرجى عدم كتابة أسماء الطلاب أو معلومات الاتصال)...',
            printBilingual: 'طباعة نموذج ورقي ثنائي اللغة',
            downloadJson: 'تنزيل إيصال الاستجابة المجهول (.json)',
            downloadCsv: 'تنزيل إيصال الاستجابة المجهول (.csv)',
            resetForm: 'مسح الإجابات',
            receiptSaved: 'تم تنزيل إيصال الاستجابة المجهول. يُرجى تسليم الملف إلى المدرسة أو المنطقة التعليمية.',
            pleaseAnswerOne: 'يُرجى الإجابة على سؤال واحد على الأقل قبل تنزيل الإيصال.',
            bilingualPrintHeader: 'نموذج استبيان ورقي ثنائي اللغة (بدون بيانات شخصية — لا تكتب الأسماء)',
            scaleHint: 'اختر إجابة واحدة لكل عبارة.',
            answeredCount: 'الأسئلة المجاب عنها',
        },
        so: {
            skipToSurvey: 'U gudub su’aalaha sahanka',
            languageLabel: 'Luqadda sahanka',
            privacyTitle: 'Xog Shakhsiyeed La’aan — Sahan Qoys oo Qarsoodi ah',
            privacyBody: 'Xog shakhsiyeed looma baahna (Zero PII) — magac ama lambarka ardayga lama rabo. Jawaabahaaga si toos ah looguma diro server. Kooxaha ka yar 10 jawaabood waa la qariyaa si loo ilaaliyo asturnaanta.',
            demoHeading: 'Su’aalaha Macluumaadka Guud ee Ikhtiyaariga ah (Qarsoodi)',
            demoHint: 'Dhammaan su’aalahaan waa ikhtiyaari waxayna ka caawiyaan degmada in qoys walba si siman loo taageero.',
            questionsHeading: 'Su’aalaha Sahanka',
            optionalTag: 'Ikhtiyaari',
            commentPlaceholder: 'La wadaag faallo qarsoodi ah (ha qorin magacyada ardayda ama xogta xiriirka)...',
            printBilingual: 'Daabac Foomka Warqadda ee Laba-Luqadlaha ah',
            downloadJson: 'Soo degso Rasiidhka Jawaabta Qarsoodiga ah (.json)',
            downloadCsv: 'Soo degso Rasiidhka Jawaabta Qarsoodiga ah (.csv)',
            resetForm: 'Tirtir jawaabaha',
            receiptSaved: 'Rasiidhka jawaabta qarsoodiga ah waa la soo dejiyay. Fadlan u gee dugsigaaga ama degmada.',
            pleaseAnswerOne: 'Fadlan ka jawaab ugu yaraan hal su’aal ka hor inta aadan soo dejisan rasiidhka.',
            bilingualPrintHeader: 'Foomka Sahanka Warqadda ee Laba-Luqadlaha ah (Ha qorin magacyo)',
            scaleHint: 'Dooro hal jawaab bayaan kasta.',
            answeredCount: 'Su’aalaha laga jawaabay',
        },
        ln: {
            skipToSurvey: 'Kende na mituna ya bolukiluki',
            languageLabel: 'Monoko ya bolukiluki',
            privacyTitle: 'Sango ya moto te — Bolukiluki ya libota na sekele',
            privacyBody: 'Sango ya moto te (Zero PII) — nkombo to nimero ya mwana esengami te. Biyano na yo etindami na serveur te. Bituluku oyo ezali na biyano na nse ya 10 ebombami na balapolo mpo na kobatela sekele.',
            demoHeading: 'Mituna ya kopona na bolingo na yo (Na sekele)',
            demoHint: 'Mituna nyonso oyo ezali ya kopona mpe esalisaka etuka esunga mabota nyonso ndenge moko.',
            questionsHeading: 'Mituna ya Bolukiluki',
            optionalTag: 'Ya kopona',
            commentPlaceholder: 'Koma makanisi na yo na sekele (kokoma bankombo ya bana to nimero ya telefone te)...',
            printBilingual: 'Bimisa lokasa ya minoko mibale',
            downloadJson: 'Zwa mokanda ya biyano na sekele (.json)',
            downloadCsv: 'Zwa mokanda ya biyano na sekele (.csv)',
            resetForm: 'Longola biyano',
            receiptSaved: 'Mokanda ya biyano na sekele ezwami. Pesa fisyé yango na eteyelo to na etuka.',
            pleaseAnswerOne: 'Pesa eyano ata na motuna moko liboso ya kozwa mokanda na yo.',
            bilingualPrintHeader: 'Lokasa ya bolukiluki ya minoko mibale (Kokoma nkombo te)',
            scaleHint: 'Pona eyano moko mpo na liloba mokomoko.',
            answeredCount: 'Mituna oyo epesameli biyano',
        },
        rw: {
            skipToSurvey: 'Jya ku bibazo by’ubushakashatsi',
            languageLabel: 'Ururimi rw’ubushakashatsi',
            privacyTitle: 'Nta makuru bwite — Ubushakashatsi bw’imiryango mu ibanga',
            privacyBody: 'Nta makuru bwite asabwa (Zero PII) — nta izina cyangwa nomero y’umunyeshuri bisabwa. Ibisubizo byawe ntibyoherezwa kuri seriveri. Amatsinda afite ibisubizo biri munsi ya 10 ahishwa muri raporo kubera ibanga.',
            demoHeading: 'Ibibazo by’inyongera ku mwirondoro rusange (Mu ibanga)',
            demoHint: 'Ibi bibazo byose ni ubushake kandi bifasha akarere kumenya niba buri muryango ufashwa neza.',
            questionsHeading: 'Ibibazo by’ubushakashatsi',
            optionalTag: 'Ubushake',
            commentPlaceholder: 'Tanga igitekerezo mu ibanga (ntiwandike amazina y’abanyeshuri cyangwa telefone)...',
            printBilingual: 'Capa ifishi y’impapuro mu ndimi ebyiri',
            downloadJson: 'Kuramo inyemezabigwi y’ibisubizo mu ibanga (.json)',
            downloadCsv: 'Kuramo inyemezabigwi y’ibisubizo mu ibanga (.csv)',
            resetForm: 'Siba ibisubizo',
            receiptSaved: 'Inyemezabigwi y’ibisubizo mu ibanga yakuwemo. Ohereza cyangwa ushyikirize ishuri iyi dosiye.',
            pleaseAnswerOne: 'Subiza nibura ikibazo kimwe mbere yo gukuramo inyemezabigwi.',
            bilingualPrintHeader: 'Ifishi y’impapuro mu ndimi ebyiri (Nta makuru bwite — Ntiwandike amazina)',
            scaleHint: 'Hitamo igisubizo kimwe kuri buri nteruro.',
            answeredCount: 'Ibibazo byasubijwe',
        },
        vi: {
            skipToSurvey: 'Chuyển đến câu hỏi khảo sát',
            languageLabel: 'Ngôn ngữ khảo sát',
            privacyTitle: 'Không thu thập PII — Khảo sát gia đình ẩn danh',
            privacyBody: 'Không thu thập thông tin cá nhân (Zero PII) — không cần tên hoặc mã học sinh. Câu trả lời không tự động gửi lên máy chủ. Các nhóm có dưới 10 phản hồi sẽ được ẩn trong báo cáo để bảo vệ quyền riêng tư.',
            demoHeading: 'Câu hỏi nhân khẩu học tùy chọn (Ẩn danh)',
            demoHint: 'Tất cả câu hỏi nhân khẩu học đều là tùy chọn và giúp học khu hỗ trợ công bằng cho mọi cộng đồng.',
            questionsHeading: 'Câu hỏi khảo sát',
            optionalTag: 'Tùy chọn',
            commentPlaceholder: 'Chia sẻ góp ý ẩn danh (không ghi tên học sinh hoặc thông tin liên hệ)...',
            printBilingual: 'In biểu mẫu giấy song ngữ',
            downloadJson: 'Tải biên nhận phản hồi ẩn danh (.json)',
            downloadCsv: 'Tải biên nhận phản hồi ẩn danh (.csv)',
            resetForm: 'Xóa câu trả lời',
            receiptSaved: 'Đã tải xuống biên nhận phản hồi ẩn danh. Vui lòng gửi tệp này cho trường hoặc học khu.',
            pleaseAnswerOne: 'Vui lòng trả lời ít nhất một câu hỏi trước khi tải biên nhận.',
            bilingualPrintHeader: 'Biểu mẫu khảo sát giấy song ngữ (Không ghi tên cá nhân)',
            scaleHint: 'Chọn một mức độ cho mỗi câu.',
            answeredCount: 'Số câu đã trả lời',
        },
        zh: {
            skipToSurvey: '跳至调查问题',
            languageLabel: '调查语言',
            privacyTitle: '零个人身份信息 — 匿名家庭调查',
            privacyBody: '零个人身份信息（Zero PII）——无需填写姓名或学生编号。您的回答不会自动发送到任何服务器。为保护隐私，少于10份回复的分组将在报告中隐藏。',
            demoHeading: '可选背景问题（匿名）',
            demoHint: '所有背景问题均为可选项，用于帮助学区了解各社区是否获得公平支持。',
            questionsHeading: '调查问题',
            optionalTag: '可选',
            commentPlaceholder: '分享匿名意见（请勿填写学生姓名或联系方式）……',
            printBilingual: '打印双语纸质问卷',
            downloadJson: '下载匿名回复回执 (.json)',
            downloadCsv: '下载匿名回复回执 (.csv)',
            resetForm: '清除回答',
            receiptSaved: '已下载匿名回复回执。请将该文件提交给您的学校或学区。',
            pleaseAnswerOne: '下载回执前请至少回答一个调查问题。',
            bilingualPrintHeader: '双语纸质调查表（零个人身份信息——请勿写姓名）',
            scaleHint: '每项陈述请选择一个选项。',
            answeredCount: '已回答问题',
        },
        km: {
            skipToSurvey: 'រំលងទៅសំណួរស្ទង់មតិ',
            languageLabel: 'ភាសាស្ទង់មតិ',
            privacyTitle: 'គ្មានព័ត៌មានផ្ទាល់ខ្លួន — ការស្ទង់មតិគ្រួសារអនាមិក',
            privacyBody: 'គ្មានព័ត៌មានផ្ទាល់ខ្លួន (Zero PII) — មិនចាំបាច់សរសេរឈ្មោះ ឬលេខសម្គាល់សិស្សឡើយ។ ចម្លើយរបស់អ្នកមិនត្រូវបានផ្ញើទៅម៉ាស៊ីនមេដោយស្វ័យប្រវត្តិទេ។ ក្រុមដែលមានចម្លើយតិចជាង 10 ត្រូវបានលាក់ក្នុងរបាយការណ៍ដើម្បីការពារឯកជនភាព។',
            demoHeading: 'សំណួរព័ត៌មានទូទៅតាមជម្រើស (អនាមិក)',
            demoHint: 'សំណួរទាំងអស់នេះគឺជាជម្រើស ហើយជួយមណ្ឌលសិក្សាធានាការគាំទ្រស្មើភាពគ្នាសម្រាប់គ្រប់សហគមន៍។',
            questionsHeading: 'សំណួរស្ទង់មតិ',
            optionalTag: 'តាមជម្រើស',
            commentPlaceholder: 'ចែករំលែកមតិយោបល់អនាមិក (សូមកុំសរសេរឈ្មោះសិស្ស ឬលេខទំនាក់ទំនង)...',
            printBilingual: 'បោះពុម្ពទម្រង់ក្រដាសពីរភាសា',
            downloadJson: 'ទាញយកបង្កាន់ដៃចម្លើយអនាមិក (.json)',
            downloadCsv: 'ទាញយកបង្កាន់ដៃចម្លើយអនាមិក (.csv)',
            resetForm: 'លុបចម្លើយ',
            receiptSaved: 'បានទាញយកបង្កាន់ដៃចម្លើយអនាមិក។ សូមប្រគល់ឯកសារនេះទៅសាលារៀន ឬមណ្ឌលសិក្សារបស់អ្នក។',
            pleaseAnswerOne: 'សូមឆ្លើយយ៉ាងហោចណាស់មួយសំណួរមុនពេលទាញយកបង្កាន់ដៃ។',
            bilingualPrintHeader: 'ទម្រង់ស្ទង់មតិក្រដាសពីរភាសា (គ្មានព័ត៌មានផ្ទាល់ខ្លួន — កុំសរសេរឈ្មោះ)',
            scaleHint: 'សូមជ្រើសរើសជម្រើសមួយសម្រាប់ឃ្លានីមួយៗ។',
            answeredCount: 'សំណួរដែលបានឆ្លើយ',
        },
        uk: {
            skipToSurvey: 'Перейти до запитань опитування',
            languageLabel: 'Мова опитування',
            privacyTitle: 'Без персональних даних — Анонімне сімейне опитування',
            privacyBody: 'Без персональних даних (Zero PII) — ім’я чи номер учня не потрібні. Ваші відповіді не надсилаються автоматично на жоден сервер. Групи менше 10 відповідей приховуються у звітах для захисту конфіденційності.',
            demoHeading: 'Необов’язкові демографічні запитання (Анонімно)',
            demoHint: 'Усі демографічні запитання є необов’язковими та допомагають округу рівномірно підтримувати кожну громаду.',
            questionsHeading: 'Запитання опитування',
            optionalTag: 'Необов’язково',
            commentPlaceholder: 'Поділіться анонімним відгуком (не вказуйте імен учнів чи контактних даних)...',
            printBilingual: 'Друкувати двомовну паперову форму',
            downloadJson: 'Завантажити анонімну квитанцію відповіді (.json)',
            downloadCsv: 'Завантажити анонімну квитанцію відповіді (.csv)',
            resetForm: 'Очистити відповіді',
            receiptSaved: 'Анонімну квитанцію відповіді завантажено. Передайте файл до школи або освітнього округу.',
            pleaseAnswerOne: 'Будь ласка, дайте відповідь хоча б на одне запитання перед завантаженням квитанції.',
            bilingualPrintHeader: 'Двомовна паперова анкета (Без персональних даних — не пишіть імен)',
            scaleHint: 'Оберіть один варіант для кожного твердження.',
            answeredCount: 'Запитань із відповідями',
        },
    });

    const DISTRICT_DEMOGRAPHIC_DIMENSIONS = Object.freeze([
        {
            key: 'schoolLevel',
            labels: {
                en: 'School Level (Optional)',
                es: 'Nivel escolar (Opcional)',
                fr: 'Niveau scolaire (Facultatif)',
                pt: 'Nível escolar (Opcional)',
                ar: 'المرحلة الدراسية (اختياري)',
                so: 'Heerka Dugsiga (Ikhtiyaari)',
                ln: 'Eteni ya eteyelo (Ya kopona)',
                rw: 'Icyiciro cy’ishuri (Ubushake)',
                vi: 'Cấp học (Tùy chọn)',
                zh: '学校阶段（可选）',
                km: 'កម្រិតសាលារៀន (តាមជម្រើស)',
                uk: 'Рівень школи (Необов’язково)',
            },
            options: [
                { value: 'elementary', labels: { en: 'Elementary (Pre-K–5)', es: 'Primaria (Pre-K–5)', fr: 'Élémentaire (Pre-K–5)', pt: 'Fundamental I (Pre-K–5)', ar: 'الابتدائية (روضة–الصف 5)', so: 'Dugsiga Hoose (Pre-K–5)', ln: 'Eteyelo ya ebandeli (Pre-K–5)', rw: 'Amashuri abanza (Pre-K–5)', vi: 'Tiểu học (Pre-K–5)', zh: '小学 (Pre-K–5)', km: 'បឋមសិក្សា (Pre-K–5)', uk: 'Початкова школа (Pre-K–5)' } },
                { value: 'middle', labels: { en: 'Middle School (6–8)', es: 'Escuela intermedia (6–8)', fr: 'Collège (6–8)', pt: 'Ensino Fundamental II (6–8)', ar: 'المرحلة الإعدادية (6–8)', so: 'Dugsiga Dhexe (6–8)', ln: 'Eteyelo ya katikati (6–8)', rw: 'Icyiciro rusange (6–8)', vi: 'Trung học cơ sở (6–8)', zh: '初中 (6–8)', km: 'អនុវិទ្យាល័យ (6–8)', uk: 'Середня школа (6–8)' } },
                { value: 'high', labels: { en: 'High School (9–12)', es: 'Escuela secundaria (9–12)', fr: 'Lycée (9–12)', pt: 'Ensino Médio (9–12)', ar: 'المرحلة الثانوية (9–12)', so: 'Dugsiga Sare (9–12)', ln: 'Eteyelo ya likolo (9–12)', rw: 'Amashuri yisumbuye (9–12)', vi: 'Trung học phổ thông (9–12)', zh: '高中 (9–12)', km: 'វិទ្យាល័យ (9–12)', uk: 'Старша школа (9–12)' } },
                { value: 'multi', labels: { en: 'Multiple Schools', es: 'Varias escuelas', fr: 'Plusieurs écoles', pt: 'Várias escolas', ar: 'أكثر من مدرسة', so: 'Dugsiyo badan', ln: 'Biteyelo mingi', rw: 'Amashuri menshi', vi: 'Nhiều trường', zh: '多所学校', km: 'សាលាច្រើន', uk: 'Кілька шкіл' } },
                { value: 'prefer_not_to_say', labels: { en: 'Prefer not to say', es: 'Prefiero no decirlo', fr: 'Je préfère ne pas répondre', pt: 'Prefiro não informar', ar: 'أفضّل عدم الإجابة', so: 'Waxaan doorbidayaa inaanan sheegin', ln: 'Nalingi koloba te', rw: 'Sinshaka kubivuga', vi: 'Không muốn nêu', zh: '不愿透露', km: 'មិនចង់បញ្ជាក់', uk: 'Волію не вказувати' } },
            ],
        },
        {
            key: 'gradeBand',
            labels: {
                en: 'Grade Band (Optional)',
                es: 'Rango de grados (Opcional)',
                fr: 'Tranche de niveaux (Facultatif)',
                pt: 'Faixa de séries (Opcional)',
                ar: 'الفئة الصفية (اختياري)',
                so: 'Kooxda Fasallada (Ikhtiyaari)',
                ln: 'Bituluku ya kelasi (Ya kopona)',
                rw: 'Ibyiciro by’imyaka (Ubushake)',
                vi: 'Nhóm lớp (Tùy chọn)',
                zh: '年级段（可选）',
                km: 'កម្រិតថ្នាក់ (តាមជម្រើស)',
                uk: 'Вікова група класів (Необов’язково)',
            },
            options: [
                { value: 'pk_2', labels: { en: 'Pre-K – Grade 2', es: 'Pre-K – 2.º grado', fr: 'Pre-K – 2e année', pt: 'Pre-K – 2.º ano', ar: 'الروضة – الصف 2', so: 'Pre-K – Fasalka 2', ln: 'Pre-K – Kelasi 2', rw: 'Pre-K – Umwaka wa 2', vi: 'Pre-K – Lớp 2', zh: '学前班 – 2年级', km: 'មត្តេយ្យ – ថ្នាក់ទី 2', uk: 'Дошкільний – 2 клас' } },
                { value: 'g3_5', labels: { en: 'Grades 3 – 5', es: 'Grados 3 – 5', fr: '3e – 5e année', pt: '3.º – 5.º ano', ar: 'الصفوف 3 – 5', so: 'Fasallada 3 – 5', ln: 'Kelasi 3 – 5', rw: 'Imyaka ya 3 – 5', vi: 'Lớp 3 – 5', zh: '3 – 5年级', km: 'ថ្នាក់ទី 3 – 5', uk: '3 – 5 класи' } },
                { value: 'g6_8', labels: { en: 'Grades 6 – 8', es: 'Grados 6 – 8', fr: '6e – 8e année', pt: '6.º – 8.º ano', ar: 'الصفوف 6 – 8', so: 'Fasallada 6 – 8', ln: 'Kelasi 6 – 8', rw: 'Imyaka ya 6 – 8', vi: 'Lớp 6 – 8', zh: '6 – 8年级', km: 'ថ្នាក់ទី 6 – 8', uk: '6 – 8 класи' } },
                { value: 'g9_12', labels: { en: 'Grades 9 – 12', es: 'Grados 9 – 12', fr: '9e – 12e année', pt: '9.º – 12.º ano', ar: 'الصفوف 9 – 12', so: 'Fasallada 9 – 12', ln: 'Kelasi 9 – 12', rw: 'Imyaka ya 9 – 12', vi: 'Lớp 9 – 12', zh: '9 – 12年级', km: 'ថ្នាក់ទី 9 – 12', uk: '9 – 12 класи' } },
                { value: 'prefer_not_to_say', labels: { en: 'Prefer not to say', es: 'Prefiero no decirlo', fr: 'Je préfère ne pas répondre', pt: 'Prefiro não informar', ar: 'أفضّل عدم الإجابة', so: 'Waxaan doorbidayaa inaanan sheegin', ln: 'Nalingi koloba te', rw: 'Sinshaka kubivuga', vi: 'Không muốn nêu', zh: '不愿透露', km: 'មិនចង់បញ្ជាក់', uk: 'Волію не вказувати' } },
            ],
        },
        {
            key: 'homeLanguage',
            labels: {
                en: 'Home Language (Optional)',
                es: 'Idioma en el hogar (Opcional)',
                fr: 'Langue parlée à la maison (Facultatif)',
                pt: 'Idioma falado em casa (Opcional)',
                ar: 'اللغة المستخدمة في المنزل (اختياري)',
                so: 'Luqadda Guriga (Ikhtiyaari)',
                ln: 'Monoko ya ndako (Ya kopona)',
                rw: 'Ururimi ruvugwa mu rugo (Ubushake)',
                vi: 'Ngôn ngữ tại nhà (Tùy chọn)',
                zh: '家庭语言（可选）',
                km: 'ភាសាប្រើនៅផ្ទះ (តាមជម្រើស)',
                uk: 'Мова спілкування вдома (Необов’язково)',
            },
            options: PPS_SURVEY_LANGUAGES.map((l) => ({
                value: l.code,
                labels: PPS_LANGUAGE_CODES.reduce((m, c) => {
                    m[c] = l.code === 'en' ? 'English' : (l.nativeName + ' (' + l.englishName + ')');
                    return m;
                }, {}),
            })).concat([
                { value: 'other', labels: { en: 'Other language', es: 'Otro idioma', fr: 'Autre langue', pt: 'Outro idioma', ar: 'لغة أخرى', so: 'Luqad kale', ln: 'Monoko mosusu', rw: 'Urindi rurimi', vi: 'Ngôn ngữ khác', zh: '其他语言', km: 'ភាសាផ្សេងទៀត', uk: 'Інша мова' } },
                { value: 'prefer_not_to_say', labels: { en: 'Prefer not to say', es: 'Prefiero no decirlo', fr: 'Je préfère ne pas répondre', pt: 'Prefiro não informar', ar: 'أفضّل عدم الإجابة', so: 'Waxaan doorbidayaa inaanan sheegin', ln: 'Nalingi koloba te', rw: 'Sinshaka kubivuga', vi: 'Không muốn nêu', zh: '不愿透露', km: 'មិនចង់បញ្ជាក់', uk: 'Волію не вказувати' } },
            ]),
        },
        {
            key: 'programSubgroup',
            labels: {
                en: 'Multilingual / IEP Program Subgroup (Optional)',
                es: 'Programa multilingüe / IEP (Opcional)',
                fr: 'Programme multilingue / IEP (Facultatif)',
                pt: 'Programa multilíngue / IEP (Opcional)',
                ar: 'برنامج متعددي اللغات / التعليم الفردي IEP (اختياري)',
                so: 'Barnaamijka Luqadaha Badan / IEP (Ikhtiyaari)',
                ln: 'Programɛ ya minoko mingi / IEP (Ya kopona)',
                rw: 'Gahunda y’indimi nyinshi / IEP (Ubushake)',
                vi: 'Chương trình Đa ngữ / IEP (Tùy chọn)',
                zh: '多语学习 / IEP 计划分组（可选）',
                km: 'កម្មវិធីពហុភាសា / IEP (តាមជម្រើស)',
                uk: 'Багатомовна програма / IEP (Необов’язково)',
            },
            options: [
                { value: 'ml_esl', labels: { en: 'Multilingual Learner / ESOL', es: 'Estudiante multilingüe / ESOL', fr: 'Apprenant multilingue / ESOL', pt: 'Estudante multilíngue / ESOL', ar: 'متعلم متعدد اللغات / ESOL', so: 'Baraha Luqadaha Badan / ESOL', ln: 'Moyekoli ya minoko mingi / ESOL', rw: 'Umwigishwa w’indimi nyinshi / ESOL', vi: 'Học sinh đa ngữ / ESOL', zh: '多语学习者 / ESOL', km: 'សិស្សពហុភាសា / ESOL', uk: 'Багатомовний учень / ESOL' } },
                { value: 'iep_504', labels: { en: 'IEP / 504 Plan', es: 'Plan IEP / 504', fr: 'Plan IEP / 504', pt: 'Plano IEP / 504', ar: 'خطة التعليم الفردي IEP / 504', so: 'Qorshaha IEP / 504', ln: 'Mibeko ya IEP / 504', rw: 'Gahunda ya IEP / 504', vi: 'Kế hoạch IEP / 504', zh: 'IEP / 504 计划', km: 'ផែនការ IEP / 504', uk: 'План IEP / 504' } },
                { value: 'both_ml_iep', labels: { en: 'Both Multilingual & IEP/504', es: 'Multilingüe e IEP/504', fr: 'Multilingue et IEP/504', pt: 'Multilíngue e IEP/504', ar: 'متعدد اللغات وخطة IEP/504 معاً', so: 'Labadaba Luqadaha Badan iyo IEP/504', ln: 'Minoko mingi mpe IEP/504', rw: 'Indimi nyinshi na IEP/504 byombi', vi: 'Cả Đa ngữ và IEP/504', zh: '同时参与多语和 IEP/504', km: 'ទាំងពហុភាសា និង IEP/504', uk: 'Багатомовна програма та IEP/504' } },
                { value: 'general', labels: { en: 'General Education', es: 'Educación general', fr: 'Enseignement général', pt: 'Educação geral', ar: 'التعليم العام', so: 'Waxbarashada Guud', ln: 'Boyekoli ya banso', rw: 'Uburezi rusange', vi: 'Giáo dục phổ thông', zh: '普通教育', km: 'ការអប់រំទូទៅ', uk: 'Загальна освіта' } },
                { value: 'prefer_not_to_say', labels: { en: 'Prefer not to say', es: 'Prefiero no decirlo', fr: 'Je préfère ne pas répondre', pt: 'Prefiro não informar', ar: 'أفضّل عدم الإجابة', so: 'Waxaan doorbidayaa inaanan sheegin', ln: 'Nalingi koloba te', rw: 'Sinshaka kubivuga', vi: 'Không muốn nêu', zh: '不愿透露', km: 'មិនចង់បញ្ជាក់', uk: 'Волію не вказувати' } },
            ],
        },
    ]);

    const DISTRICT_SURVEY_TEMPLATES = Object.freeze([
        {
            id: 'family-engagement',
            category: 'Family Engagement',
            title: {
                en: 'Annual Family Engagement & Communication Survey',
                es: 'Encuesta anual de participación y comunicación familiar',
                fr: 'Sondage annuel sur l’engagement et la communication des familles',
                pt: 'Pesquisa anual de engajamento e comunicação com as famílias',
                ar: 'الاستبيان السنوي لمشاركة الأسرة والتواصل المدرسي',
                so: 'Sahanka Sannadlaha ah ee Ka-qaybgalka iyo Isgaarsiinta Qoyska',
                ln: 'Bolukiluki ya mbula na mbula mpo na kosangana mpe bosololi ya mabota',
                rw: 'Ubushakashatsi ngarukamwaka ku bufatanye n’itumanaho n’imiryango',
                vi: 'Khảo sát thường niên về gắn kết và giao tiếp với gia đình',
                zh: '年度家庭参与及沟通调查',
                km: 'ការស្ទង់មតិប្រចាំឆ្នាំអំពីការចូលរួម និងការទំនាក់ទំនងគ្រួសារ',
                uk: 'Щорічне опитування щодо залучення та комунікації з родинами',
            },
            intro: {
                en: 'Help us strengthen school-to-home communication and welcoming family partnerships across Portland Public Schools. Zero PII — no name or student ID required.',
                es: 'Ayúdenos a fortalecer la comunicación entre la escuela y el hogar y la colaboración con las familias. Cero PII: no se requiere nombre ni identificación estudiantil.',
                fr: 'Aidez-nous à renforcer la communication entre l’école et la maison ainsi que les partenariats avec les familles. Zéro PII : aucun nom ni identifiant requis.',
                pt: 'Ajude-nos a fortalecer a comunicação entre a escola e a casa e a parceria com as famílias. Zero PII: não é necessário nome nem número do aluno.',
                ar: 'ساعدنا في تعزيز التواصل بين المدرسة والمنزل وبناء شراكات مرحّبة مع العائلات. بدون بيانات شخصية — لا يُطلب الاسم أو رقم الطالب.',
                so: 'Naga caawi inaan xoojino xiriirka dugsiga iyo guriga iyo iskaashiga qoysaska. Xog shakhsiyeed looma baahna — magac ama aqoonsi arday lama rabo.',
                ln: 'Salisa biso tokolisa bosololi kati na eteyelo mpe ndako mpe boyokani na mabota. Sango ya moto te — nkombo to nimero ya mwana esengami te.',
                rw: 'Dufashe guteza imbere itumanaho hagati y’ishuri n’urugo n’ubufatanye bw’imiryango. Nta makuru bwite — nta izina cyangwa nomero y’umunyeshuri bisabwa.',
                vi: 'Hãy giúp chúng tôi tăng cường giao tiếp giữa nhà trường và gia đình. Không thu thập PII — không cần tên hoặc mã học sinh.',
                zh: '请帮助我们加强家校沟通与家庭合作。零个人身份信息——无需姓名或学号。',
                km: 'សូមជួយយើងពង្រឹងការទំនាក់ទំនងរវាងសាលារៀន និងគ្រួសារ។ គ្មានព័ត៌មានផ្ទាល់ខ្លួន — មិនចាំបាច់ឈ្មោះ ឬលេខសម្គាល់សិស្សឡើយ។',
                uk: 'Допоможіть нам покращити зв’язок між школою та домом і партнерство з родинами. Без персональних даних — ім’я чи номер учня не потрібні.',
            },
            questions: [
                {
                    id: 'fe_q1',
                    type: 'likert',
                    text: {
                        en: 'My child’s school communicates clearly with our family in a language we understand.',
                        es: 'La escuela de mi hijo/a se comunica claramente con nuestra familia en un idioma que entendemos.',
                        fr: 'L’école de mon enfant communique clairement avec notre famille dans une langue que nous comprenons.',
                        pt: 'A escola do meu filho se comunica claramente com nossa família em um idioma que entendemos.',
                        ar: 'تتواصل مدرسة طفلي بوضوح مع عائلتنا بلغة نفهمها.',
                        so: 'Dugsiga ilmahaygu wuxuu si cad ula xiriiraa qoyskeenna isagoo adeegsanaya luqad aan fahanno.',
                        ln: 'Eteyelo ya mwana na ngai esololaka polele na libota na biso na monoko oyo toyebi.',
                        rw: 'Ishuri ry’umwana wanjye rivugana natwe neza mu rurimi twumva.',
                        vi: 'Trường của con tôi giao tiếp rõ ràng với gia đình chúng tôi bằng ngôn ngữ chúng tôi hiểu.',
                        zh: '孩子所在的学校能用我们理解的语言与我们家庭清晰沟通。',
                        km: 'សាលារៀនរបស់កូនខ្ញុំទំនាក់ទំនងយ៉ាងច្បាស់លាស់ជាមួយគ្រួសារយើងជាភាសាដែលយើងយល់។',
                        uk: 'Школа моєї дитини чітко спілкується з нашою родиною зрозумілою нам мовою.',
                    },
                },
                {
                    id: 'fe_q2',
                    type: 'likert',
                    text: {
                        en: 'Staff members welcome my family and respect our culture and background.',
                        es: 'El personal escolar recibe bien a mi familia y respeta nuestra cultura y origen.',
                        fr: 'Le personnel accueille chaleureusement ma famille et respecte notre culture et nos origines.',
                        pt: 'A equipe escolar acolhe minha família e respeita nossa cultura e origem.',
                        ar: 'يرحّب موظفو المدرسة بعائلتي ويحترمون ثقافتنا وخلفيتنا.',
                        so: 'Shaqaalaha dugsigu waxay soo dhaweeyaan qoyskayga waxayna ixtiraamaan dhaqankeenna.',
                        ln: 'Basali ya eteyelo bayambaka libota na ngai malamu mpe batosaka mimeseno na biso.',
                        rw: 'Abakozi b’ishuri bakira neza umuryango wanjye kandi bakubaha umuco n’inkomoko yacu.',
                        vi: 'Nhân viên nhà trường chào đón gia đình tôi và tôn trọng văn hóa, nguồn gốc của chúng tôi.',
                        zh: '教职员工热情欢迎我的家庭，并尊重我们的文化和背景。',
                        km: 'បុគ្គលិកសាលាស្វាគមន៍គ្រួសារខ្ញុំ និងគោរពវប្បធម៌ និងប្រវត្តិរបស់យើង។',
                        uk: 'Працівники школи привітно зустрічають мою родину та поважають нашу культуру й походження.',
                    },
                },
                {
                    id: 'fe_q3',
                    type: 'likert',
                    text: {
                        en: 'I know how to contact my child’s teachers or school leaders when I have questions.',
                        es: 'Sé cómo comunicarme con los maestros o líderes escolares cuando tengo preguntas.',
                        fr: 'Je sais comment contacter les enseignants ou la direction de l’école lorsque j’ai des questions.',
                        pt: 'Sei como entrar em contato com os professores ou a direção da escola quando tenho dúvidas.',
                        ar: 'أعرف كيف أتواصل مع معلمي طفلي أو إدارة المدرسة عندما تكون لديّ أسئلة.',
                        so: 'Waan aqaan sida loola xiriiro macallimiinta ama maamulka dugsiga marka aan su’aalo qabo.',
                        ln: 'Nayebi ndenge ya kosolola na balakisi to bakambi ya eteyelo soki nazali na mituna.',
                        rw: 'Nzi uko navugana n’abarimu cyangwa abayobozi b’ishuri iyo mfite ibibazo.',
                        vi: 'Tôi biết cách liên hệ với giáo viên hoặc ban giám hiệu khi tôi có câu hỏi.',
                        zh: '当我遇到问题时，我知道如何联系孩子的老师或学校领导。',
                        km: 'ខ្ញុំដឹងពីរបៀបទាក់ទងគ្រូ ឬអ្នកដឹកនាំសាលានៅពេលខ្ញុំមានសំណួរ។',
                        uk: 'Я знаю, як зв’язатися з учителями чи керівництвом школи, коли в мене виникають запитання.',
                    },
                },
                {
                    id: 'fe_q4',
                    type: 'likert',
                    text: {
                        en: 'The school provides helpful information about my child’s learning progress and goals.',
                        es: 'La escuela ofrece información útil sobre el progreso y las metas de aprendizaje de mi hijo/a.',
                        fr: 'L’école fournit des informations utiles sur les progrès et les objectifs d’apprentissage de mon enfant.',
                        pt: 'A escola fornece informações úteis sobre o progresso e as metas de aprendizagem do meu filho.',
                        ar: 'تقدّم المدرسة معلومات مفيدة حول تقدم طفلي الدراسي وأهدافه التعليمية.',
                        so: 'Dugsigu wuxuu bixiyaa macluumaad waxtar leh oo ku saabsan horumarka iyo yoolalka waxbarasho ee ilmahayga.',
                        ln: 'Eteyelo epesaka sango ya malonga mpo na bokoli mpe mikano ya boyekoli ya mwana na ngai.',
                        rw: 'Ishuri ritanga amakuru afasha ku iterambere n’intego zo kwiga z’umwana wanjye.',
                        vi: 'Nhà trường cung cấp thông tin hữu ích về tiến độ học tập và mục tiêu của con tôi.',
                        zh: '学校提供有关孩子学习进展和目标的实用信息。',
                        km: 'សាលារៀនផ្តល់ព័ត៌មានមានប្រយោជន៍អំពីវឌ្ឍនភាព និងគោលដៅសិក្សារបស់កូនខ្ញុំ។',
                        uk: 'Школа надає корисну інформацію про успіхи та навчальні цілі моєї дитини.',
                    },
                },
                {
                    id: 'fe_q5',
                    type: 'likert',
                    text: {
                        en: 'Our family has meaningful opportunities to share input on school decisions and events.',
                        es: 'Nuestra familia tiene oportunidades significativas para opinar sobre decisiones y eventos escolares.',
                        fr: 'Notre famille dispose de réelles occasions de donner son avis sur les décisions et activités de l’école.',
                        pt: 'Nossa família tem oportunidades significativas para opinar sobre decisões e eventos da escola.',
                        ar: 'تتوفر لعائلتنا فرص حقيقية لمشاركة آرائنا في قرارات المدرسة وفعالياتها.',
                        so: 'Qoyskeennu wuxuu haystaa fursado macno leh oo uu fikrad ugu darsado go’aannada iyo dhacdooyinka dugsiga.',
                        ln: 'Libota na biso ezali na mabaku ya solosolo ya kopesa makanisi na mikano mpe misala ya eteyelo.',
                        rw: 'Umuryango wacu ufite amahirwe afatika yo gutanga ibitekerezo ku byemezo n’ibikorwa by’ishuri.',
                        vi: 'Gia đình chúng tôi có cơ hội thiết thực để đóng góp ý kiến cho các quyết định và sự kiện của trường.',
                        zh: '我们家庭有切实的机会就学校决策和活动发表意见。',
                        km: 'គ្រួសារយើងមានឱកាសសំខាន់ៗក្នុងការផ្តល់មតិយោបល់លើការសម្រេចចិត្ត និងព្រឹត្តិការណ៍សាលា។',
                        uk: 'Наша родина має реальні можливості висловлювати свою думку щодо шкільних рішень і заходів.',
                    },
                },
                {
                    id: 'fe_open',
                    type: 'freetext',
                    text: {
                        en: 'Optional: What is one way our school can improve communication or family engagement?',
                        es: 'Opcional: ¿De qué manera puede nuestra escuela mejorar la comunicación o participación familiar?',
                        fr: 'Facultatif : Comment notre école peut-elle améliorer la communication ou l’engagement des familles ?',
                        pt: 'Opcional: De que forma nossa escola pode melhorar a comunicação ou o engajamento familiar?',
                        ar: 'اختياري: ما الطريقة الأفضل التي يمكن لمدرستنا من خلالها تحسين التواصل أو مشاركة العائلات؟',
                        so: 'Ikhtiyaari: Waa maxay hal hab oo dugsigeennu ku wanaajin karo isgaarsiinta ama ka-qaybgalka qoyska?',
                        ln: 'Ya kopona: Lolenge nini eteyelo na biso ekoki kobongisa bosololi to kosangana ya mabota?',
                        rw: 'Ubushake: Ni ubuhe buryo bumwe ishuri ryacu ryanoza itumanaho cyangwa ubufatanye n’imiryango?',
                        vi: 'Tùy chọn: Nhà trường có thể cải thiện giao tiếp hoặc sự gắn kết gia đình bằng cách nào?',
                        zh: '可选：我们学校可以通过哪一种方式改进沟通或家庭参与？',
                        km: 'តាមជម្រើស៖ តើសាលារបស់យើងអាចកែលម្អការទំនាក់ទំនង ឬការចូលរួមរបស់គ្រួសារតាមវិធីណាមួយ?',
                        uk: 'Необов’язково: Як наша школа може покращити комунікацію або залучення родин?',
                    },
                },
            ],
        },
        {
            id: 'school-climate',
            category: 'School Climate & Safety',
            title: {
                en: 'School Climate, Safety & Belonging Survey',
                es: 'Encuesta de clima escolar, seguridad y sentido de pertenencia',
                fr: 'Sondage sur le climat scolaire, la sécurité et le sentiment d’appartenance',
                pt: 'Pesquisa sobre clima escolar, segurança e pertencimento',
                ar: 'استبيان المناخ المدرسي والسلامة والشعور بالانتماء',
                so: 'Sahanka Jawiga Dugsiga, Amniga iyo Dareenka Lahaanshaha',
                ln: 'Bolukiluki ya bokengi, boboto mpe koyoka esengo na eteyelo',
                rw: 'Ubushakashatsi ku mibereho myiza, umutekano n’ubusabane ku ishuri',
                vi: 'Khảo sát về môi trường học đường, an toàn và sự gắn kết',
                zh: '校园氛围、安全与归属感调查',
                km: 'ការស្ទង់មតិអំពីបរិយាកាសសាលា សុវត្ថិភាព និងអារម្មណ៍ជាផ្នែកមួយ',
                uk: 'Опитування щодо шкільного клімату, безпеки та відчуття приналежності',
            },
            intro: {
                en: 'Share your perspective on student safety, belonging, fairness, and emotional well-being. Zero PII — no name or student ID required.',
                es: 'Comparta su opinión sobre la seguridad, el sentido de pertenencia, la equidad y el bienestar estudiantil. Cero PII: no se requiere nombre ni identificación.',
                fr: 'Partagez votre point de vue sur la sécurité, le sentiment d’appartenance, l’équité et le bien-être des élèves. Zéro PII : aucun nom requis.',
                pt: 'Compartilhe sua visão sobre segurança, pertencimento, justiça e bem-estar dos alunos. Zero PII: não é necessário nome nem matrícula.',
                ar: 'شاركنا رأيك حول سلامة الطلاب وانتمائهم وعدالة القواعد ورفاههم النفسي. بدون بيانات شخصية — لا يُطلب الاسم أو رقم الطالب.',
                so: 'La wadaag aragtidaada ku saabsan amniga, dareenka lahaanshaha, caddaaladda iyo fayo-qabka ardayda. Xog shakhsiyeed looma baahna.',
                ln: 'Pesa makanisi na yo mpo na bokengi, kozala na esika, bosembo mpe bolamu ya bana. Sango ya moto te — nkombo esengami te.',
                rw: 'Tanga igitekerezo ku mutekano, ubusabane, ubutabera n’imibereho myiza y’abanyeshuri. Nta makuru bwite asabwa.',
                vi: 'Chia sẻ góc nhìn của bạn về sự an toàn, cảm giác thuộc về, công bằng và sức khỏe tinh thần của học sinh. Không thu thập PII.',
                zh: '请分享您对学生安全、归属感、公平性及身心健康的看法。零个人身份信息——无需姓名或学号。',
                km: 'ចែករំលែកទស្សនៈរបស់អ្នកអំពីសុវត្ថិភាព អារម្មណ៍ជាផ្នែកមួយ ភាពយុត្តិធម៌ និងសុខុមាលភាពសិស្ស។ គ្មានព័ត៌មានផ្ទាល់ខ្លួន។',
                uk: 'Поділіться своєю думкою про безпеку, приналежність, справедливість і добробут учнів. Без персональних даних.',
            },
            questions: [
                {
                    id: 'sc_q1',
                    type: 'likert',
                    text: {
                        en: 'My child feels physically and emotionally safe at school.',
                        es: 'Mi hijo/a se siente física y emocionalmente seguro/a en la escuela.',
                        fr: 'Mon enfant se sent en sécurité physiquement et émotionnellement à l’école.',
                        pt: 'Meu filho se sente física e emocionalmente seguro na escola.',
                        ar: 'يشعر طفلي بالأمان الجسدي والعاطفي في المدرسة.',
                        so: 'Ilmahaygu wuxuu dugsiga ka dareemaa amni jireed iyo mid maskaxeed.',
                        ln: 'Mwana na ngai ayokaka bokengi ya nzoto mpe ya motema na eteyelo.',
                        rw: 'Umwana wanjye yumva afite umutekano ku mubiri no mu marangamutima ku ishuri.',
                        vi: 'Con tôi cảm thấy an toàn về thể chất và tinh thần tại trường.',
                        zh: '我的孩子在学校感到身心安全。',
                        km: 'កូនខ្ញុំមានអារម្មណ៍សុវត្ថិភាពទាំងផ្លូវកាយ និងផ្លូវចិត្តនៅសាលារៀន។',
                        uk: 'Моя дитина почувається фізично та емоційно в безпеці у школі.',
                    },
                },
                {
                    id: 'sc_q2',
                    type: 'likert',
                    text: {
                        en: 'My child feels a strong sense of belonging and is valued by adults at school.',
                        es: 'Mi hijo/a siente un fuerte sentido de pertenencia y es valorado/a por los adultos en la escuela.',
                        fr: 'Mon enfant ressent un fort sentiment d’appartenance et se sent valorisé par les adultes à l’école.',
                        pt: 'Meu filho sente um forte pertencimento e é valorizado pelos adultos da escola.',
                        ar: 'يشعر طفلي بانتماء قوي وبأنه محل تقدير من البالغين في المدرسة.',
                        so: 'Ilmahaygu wuxuu dareemaa lahaansho xooggan waxaana qiimeeya dadka waaweyn ee dugsiga.',
                        ln: 'Mwana na ngai ayokaka ete azali na esika na ye mpe bato mikolo ya eteyelo bapesaka ye valɛrɛ.',
                        rw: 'Umwana wanjye yumva afite ubusabane bukomeye kandi ahabwa agaciro n’abakuru ku ishuri.',
                        vi: 'Con tôi cảm thấy gắn bó mạnh mẽ và được các thầy cô, nhân viên nhà trường trân trọng.',
                        zh: '我的孩子在学校有强烈的归属感，并受到教职员工的重视。',
                        km: 'កូនខ្ញុំមានអារម្មណ៍ជាផ្នែកមួយយ៉ាងខ្លាំង និងត្រូវបានមនុស្សពេញវ័យនៅសាលាឱ្យតម្លៃ។',
                        uk: 'Моя дитина відчуває приналежність і повагу з боку дорослих у школі.',
                    },
                },
                {
                    id: 'sc_q3',
                    type: 'likert',
                    text: {
                        en: 'School rules and discipline practices are fair, respectful, and consistent.',
                        es: 'Las reglas escolares y prácticas disciplinarias son justas, respetuosas y consistentes.',
                        fr: 'Les règles scolaires et pratiques disciplinaires sont justes, respectueuses et cohérentes.',
                        pt: 'As regras escolares e práticas disciplinares são justas, respeitosas e consistentes.',
                        ar: 'قواعد المدرسة وإجراءات الانضباط عادلة ومحترِمة ومتسقة.',
                        so: 'Shuruucda dugsiga iyo hab-dhaqanka anshaxu waa kuwo caddaalad, ixtiraam iyo joogto ah.',
                        ln: 'Mibeko mpe ndenge ya kobongisa etamboli na eteyelo ezali ya sembo, ya botosi mpe ya kokokana.',
                        rw: 'Amategeko y’ishuri n’uburyo bwo gukosora imyitwarire bikorwa mu butabera, icyubahiro n’uburinganire.',
                        vi: 'Nội quy và kỷ luật của nhà trường công bằng, tôn trọng và nhất quán.',
                        zh: '学校规章和纪律管理公平、尊重学生且一致。',
                        km: 'ច្បាប់សាលា និងការអនុវត្តវិន័យមានភាពយុត្តិធម៌ គោរព និងស្មើភាពគ្នា។',
                        uk: 'Шкільні правила та дисциплінарні підходи є справедливими, шанобливими й послідовними.',
                    },
                },
                {
                    id: 'sc_q4',
                    type: 'likert',
                    text: {
                        en: 'Adults at school respond promptly and effectively to bullying or safety concerns.',
                        es: 'Los adultos en la escuela responden de manera rápida y eficaz ante el acoso o inquietudes de seguridad.',
                        fr: 'Les adultes à l’école réagissent rapidement et efficacement face au harcèlement ou aux problèmes de sécurité.',
                        pt: 'Os adultos da escola respondem de forma rápida e eficaz a casos de bullying ou preocupações de segurança.',
                        ar: 'يستجيب البالغون في المدرسة بسرعة وفعالية للتنمر أو لمخاوف السلامة.',
                        so: 'Dadka waaweyn ee dugsigu waxay si degdeg ah oo wax ku ool ah uga jawaabaan cagajuglaynta ama walaacyada amniga.',
                        ln: 'Bato mikolo ya eteyelo basalaka nokinoki mpe malamu mpo na kosilisa minyoko to makambo ya bokengi.',
                        rw: 'Abakuru ku ishuri basubiza vuba kandi neza ku kibazo cy’ubushotoranyi cyangwa umutekano.',
                        vi: 'Thầy cô và nhân viên nhà trường phản hồi kịp thời, hiệu quả trước tình trạng bắt nạt hoặc lo ngại an toàn.',
                        zh: '学校教职员工能够及时、有效地应对霸凌或安全问题。',
                        km: 'មនុស្សពេញវ័យនៅសាលាឆ្លើយតបបានឆាប់រហ័ស និងមានប្រសិទ្ធភាពចំពោះការសម្លុត ឬកង្វល់សុវត្ថិភាព។',
                        uk: 'Дорослі в школі швидко та ефективно реагують на булінг або питання безпеки.',
                    },
                },
                {
                    id: 'sc_q5',
                    type: 'likert',
                    text: {
                        en: 'The school supports students’ social-emotional well-being and mental health.',
                        es: 'La escuela apoya el bienestar socioemocional y la salud mental de los estudiantes.',
                        fr: 'L’école soutient le bien-être socio-émotionnel et la santé mentale des élèves.',
                        pt: 'A escola apoia o bem-estar socioemocional e a saúde mental dos estudantes.',
                        ar: 'تدعم المدرسة الرفاه الاجتماعي والعاطفي والصحة النفسية للطلاب.',
                        so: 'Dugsigu wuxuu taageeraa fayo-qabka bulsho-dareen iyo caafimaadka maskaxda ee ardayda.',
                        ln: 'Eteyelo esungaka bolamu ya motema, boyokani mpe bokolongono ya makanisi ya bana.',
                        rw: 'Ishuri rishyigikira imibereho myiza y’amarangamutima n’ubuzima bwo mu mutwe bw’abanyeshuri.',
                        vi: 'Nhà trường hỗ trợ sức khỏe tinh thần và phát triển cảm xúc-xã hội của học sinh.',
                        zh: '学校支持学生的社交情感福祉和心理健康。',
                        km: 'សាលារៀនគាំទ្រសុខុមាលភាពសង្គម-អារម្មណ៍ និងសុខភាពផ្លូវចិត្តរបស់សិស្ស។',
                        uk: 'Школа підтримує соціально-емоційний добробут і психічне здоров’я учнів.',
                    },
                },
                {
                    id: 'sc_open',
                    type: 'freetext',
                    text: {
                        en: 'Optional: What would make our school feel safer and more welcoming for every student?',
                        es: 'Opcional: ¿Qué haría que nuestra escuela se sintiera más segura y acogedora para cada estudiante?',
                        fr: 'Facultatif : Que faudrait-il pour rendre notre école plus sûre et accueillante pour chaque élève ?',
                        pt: 'Opcional: O que tornaria nossa escola mais segura e acolhedora para todos os estudantes?',
                        ar: 'اختياري: ما الذي يجعل مدرستنا أكثر أماناً وترحيباً لكل طالب؟',
                        so: 'Ikhtiyaari: Maxaa ka dhigi lahaa dugsigeenna mid ammaan badan oo soo dhaweeya arday kasta?',
                        ln: 'Ya kopona: Nini ekoki kosala ete eteyelo na biso ezala na bokengi mpe boboto mingi mpo na mwana nyonso?',
                        rw: 'Ubushake: Ni iki cyatuma ishuri ryacu rirushaho kugira umutekano no kwakira neza buri munyeshuri?',
                        vi: 'Tùy chọn: Điều gì sẽ giúp trường học an toàn và thân thiện hơn cho mọi học sinh?',
                        zh: '可选：哪些措施可以让我们的学校对每位学生都更安全、更有归属感？',
                        km: 'តាមជម្រើស៖ តើអ្វីដែលនឹងធ្វើឱ្យសាលារបស់យើងមានសុវត្ថិភាព និងភាពកក់ក្តៅជាងមុនសម្រាប់សិស្សគ្រប់រូប?',
                        uk: 'Необов’язково: Що зробило б нашу школу безпечнішою та привітнішою для кожного учня?',
                    },
                },
            ],
        },
        {
            id: 'title1-multilingual',
            category: 'Title I & Multilingual Access',
            title: {
                en: 'Title I / Multilingual Family Input Survey',
                es: 'Encuesta de opinión familiar de Título I y programas multilingües',
                fr: 'Sondage des familles — Titre I et soutien multilingue',
                pt: 'Pesquisa de contribuição das famílias — Título I e multilíngue',
                ar: 'استبيان آراء العائلات لبرامج التايتل الأول ومتعددي اللغات',
                so: 'Sahanka Fikirka Qoysaska ee Title I iyo Luqadaha Badan',
                ln: 'Bolukiluki ya makanisi ya mabota mpo na Title I mpe minoko mingi',
                rw: 'Ubushakashatsi ku bitekerezo by’imiryango kuri Title I n’indimi nyinshi',
                vi: 'Khảo sát ý kiến gia đình về Chương trình Title I và Đa ngữ',
                zh: 'Title I 与多语家庭意见调查',
                km: 'ការស្ទង់មតិយោបល់គ្រួសារកម្មវិធី Title I និងពហុភាសា',
                uk: 'Опитування родин щодо програм Title I та багатомовної підтримки',
            },
            intro: {
                en: 'Your voice guides how Title I academic supports and Title VI language access services serve families. Zero PII — no name or student ID required.',
                es: 'Su voz guía cómo los apoyos académicos de Título I y los servicios lingüísticos sirven a las familias. Cero PII: no se requiere nombre ni identificación.',
                fr: 'Votre avis oriente les soutiens scolaires Titre I et les services d’accès linguistique pour les familles. Zéro PII : aucun nom requis.',
                pt: 'Sua opinião orienta como os apoios acadêmicos do Título I e os serviços de acesso linguístico atendem às famílias. Zero PII: não é necessário nome.',
                ar: 'توجّه آراؤكم كيفية تقديم الدعم الأكاديمي في برنامج Title I وخدمات الترجمة والوصول اللغوي للعائلات. بدون بيانات شخصية.',
                so: 'Codkaagu wuxuu hagaa sida taageerada waxbarashada ee Title I iyo adeegyada luqaddu ugu adeegaan qoysaska. Xog shakhsiyeed looma baahna.',
                ln: 'Mongongo na yo esalisaka ndenge ya kopesa lisungi ya boyekoli ya Title I mpe mosala ya kobongola minoko. Sango ya moto te.',
                rw: 'Ibitekerezo byanyu biyobora uko ubufasha bwa Title I na serivisi z’indimi bifasha imiryango. Nta makuru bwite asabwa.',
                vi: 'Ý kiến của quý vị định hướng cách hỗ trợ học tập Title I và dịch vụ ngôn ngữ phục vụ các gia đình. Không thu thập PII.',
                zh: '您的意见将指导 Title I 学业支持和语言服务如何更好地服务家庭。零个人身份信息——无需姓名或学号。',
                km: 'មតិរបស់អ្នកដឹកនាំរបៀបដែលកម្មវិធីគាំទ្រសិក្សា Title I និងសេវាភាសាបម្រើគ្រួសារ។ គ្មានព័ត៌មានផ្ទាល់ខ្លួន។',
                uk: 'Ваш голос допомагає визначити, як академічна підтримка Title I та мовні послуги допомагають родинам. Без персональних даних.',
            },
            questions: [
                {
                    id: 'tm_q1',
                    type: 'likert',
                    text: {
                        en: 'Translation and interpretation services are easy for our family to access when needed.',
                        es: 'Los servicios de traducción e interpretación son fáciles de obtener para nuestra familia cuando los necesitamos.',
                        fr: 'Les services de traduction et d’interprétation sont faciles d’accès pour notre famille en cas de besoin.',
                        pt: 'Os serviços de tradução e interpretação são fáceis de acessar para nossa família quando necessário.',
                        ar: 'يسهل على عائلتنا الحصول على خدمات الترجمة التحريرية والشفهية عند الحاجة.',
                        so: 'Adeegyada turjumaadda qoraalka iyo afka way u fududahay qoyskeenna marka aan u baahanno.',
                        ln: 'Misala ya kobongola makomi mpe maloba ezali mpasi te mpo na libota na biso ntango tosengeli na yango.',
                        rw: 'Serivisi z’ubusemuzi n’ihinduranyandiko zorohereza umuryango wacu kuzibona igihe zikenewe.',
                        vi: 'Gia đình tôi dễ dàng tiếp cận dịch vụ biên dịch và phiên dịch khi cần.',
                        zh: '在需要时，我们家庭可以方便地获得笔译和口译服务。',
                        km: 'សេវាបកប្រែភាសា និងអ្នកបកប្រែផ្ទាល់មាត់ងាយស្រួលសម្រាប់គ្រួសារយើងប្រើប្រាស់នៅពេលត្រូវការ។',
                        uk: 'Послуги письмового та усного перекладу є легкодоступними для нашої родини за потреби.',
                    },
                },
                {
                    id: 'tm_q2',
                    type: 'likert',
                    text: {
                        en: 'Our family receives clear updates about Title I academic supports and multilingual learning goals.',
                        es: 'Nuestra familia recibe información clara sobre los apoyos académicos de Título I y las metas de aprendizaje multilingüe.',
                        fr: 'Notre famille reçoit des informations claires sur les soutiens scolaires Titre I et les objectifs multilingues.',
                        pt: 'Nossa família recebe informações claras sobre os apoios do Título I e as metas de aprendizagem multilíngue.',
                        ar: 'تتلقى عائلتنا تحديثات واضحة حول دعم Title I الأكاديمي وأهداف التعلم متعدد اللغات.',
                        so: 'Qoyskeennu wuxuu helaa warbixin cad oo ku saabsan taageerada Title I iyo yoolalka barashada luqadaha badan.',
                        ln: 'Libota na biso ezwaka sango ya polele mpo na lisungi ya Title I mpe mikano ya boyekoli ya minoko mingi.',
                        rw: 'Umuryango wacu uhabwa amakuru asobanutse ku bufasha bwa Title I n’intego zo kwiga indimi nyinshi.',
                        vi: 'Gia đình tôi nhận được thông tin rõ ràng về hỗ trợ học tập Title I và mục tiêu học đa ngữ.',
                        zh: '我们家庭能及时收到关于 Title I 学业支持和多语学习目标的清晰更新。',
                        km: 'គ្រួសារយើងទទួលបានព័ត៌មានច្បាស់លាស់អំពីការគាំទ្រសិក្សា Title I និងគោលដៅសិក្សាពហុភាសា។',
                        uk: 'Наша родина отримує чіткі оновлення щодо академічної підтримки Title I та багатомовних навчальних цілей.',
                    },
                },
                {
                    id: 'tm_q3',
                    type: 'likert',
                    text: {
                        en: 'School staff value our home language as a strength for my child’s learning.',
                        es: 'El personal escolar valora nuestro idioma del hogar como una fortaleza para el aprendizaje de mi hijo/a.',
                        fr: 'Le personnel scolaire valorise notre langue maternelle comme un atout pour l’apprentissage de mon enfant.',
                        pt: 'A equipe escolar valoriza nosso idioma de casa como um ponto forte para a aprendizagem do meu filho.',
                        ar: 'يقدّر موظفو المدرسة لغتنا المنزلية باعتبارها نقطة قوة في تعلّم طفلي.',
                        so: 'Shaqaalaha dugsigu waxay u qiimeeyaan luqadda gurigeenna inay tahay awood waxbarasho oo u fiican ilmahayga.',
                        ln: 'Basali ya eteyelo batalaka monoko ya ndako na biso lokola makasi mpo na boyekoli ya mwana na ngai.',
                        rw: 'Abakozi b’ishuri baha agaciro ururimi tuvuga mu rugo nk’imbaraga zifasha umwana wanjye kwiga.',
                        vi: 'Nhân viên nhà trường coi trọng ngôn ngữ gia đình như một thế mạnh cho việc học của con tôi.',
                        zh: '学校教职员工将我们的家庭语言视为孩子学习的优势。',
                        km: 'បុគ្គលិកសាលាឱ្យតម្លៃភាសាផ្ទះរបស់យើងជាចំណុចខ្លាំងសម្រាប់ការសិក្សារបស់កូនខ្ញុំ។',
                        uk: 'Працівники школи цінують нашу рідну мову як перевагу для навчання моєї дитини.',
                    },
                },
                {
                    id: 'tm_q4',
                    type: 'likert',
                    text: {
                        en: 'Family workshops and conferences are scheduled at accessible times with language support.',
                        es: 'Los talleres familiares y conferencias se programan en horarios accesibles y con apoyo lingüístico.',
                        fr: 'Les ateliers et rencontres familiales ont lieu à des horaires accessibles avec un soutien linguistique.',
                        pt: 'As oficinas e reuniões familiares são agendadas em horários acessíveis e com apoio linguístico.',
                        ar: 'تُعقد ورش العمل والاجتماعات العائلية في أوقات مناسبة مع توفر الدعم اللغوي.',
                        so: 'Aqoon-is-weydaarsiyada iyo shirarka qoyska waxaa la qabtaa waqtiyo ku habboon iyadoo taageero luqadeed la heli karo.',
                        ln: 'Mayangani mpe bokutani ya mabota esalemaka na ngonga ya malamu mpe na lisungi ya monoko.',
                        rw: 'Amahugurwa n’inama z’ababyeyi bitegurwa mu masaha yoroheye bose kandi hakaboneka ubufasha bw’indimi.',
                        vi: 'Các buổi hội thảo và họp phụ huynh được sắp xếp vào thời gian thuận tiện và có hỗ trợ ngôn ngữ.',
                        zh: '家庭工作坊和家长会安排在方便的时间，并提供语言支持。',
                        km: 'សិក្ខាសាលា និងកិច្ចប្រជុំគ្រួសារត្រូវបានរៀបចំនៅពេលវេលាងាយស្រួល ដោយមានការគាំទ្រផ្នែកភាសា។',
                        uk: 'Сімейні семінари та зустрічі проводяться у зручний час із мовною підтримкою.',
                    },
                },
                {
                    id: 'tm_q5',
                    type: 'likert',
                    text: {
                        en: 'Title I and multilingual resources are helping my child grow in reading, math, and language.',
                        es: 'Los recursos de Título I y multilingües están ayudando a mi hijo/a a avanzar en lectura, matemáticas e idioma.',
                        fr: 'Les ressources Titre I et multilingues aident mon enfant à progresser en lecture, mathématiques et langue.',
                        pt: 'Os recursos do Título I e multilíngues estão ajudando meu filho a evoluir em leitura, matemática e idioma.',
                        ar: 'تساعد موارد Title I والموارد متعددة اللغات طفلي على التقدم في القراءة والرياضيات واللغة.',
                        so: 'Khayraadka Title I iyo luqadaha badan waxay ilmahayga ka caawinayaan horumarka akhriska, xisaabta iyo luqadda.',
                        ln: 'Bisaleli ya Title I mpe minoko mingi ezali kosalisa mwana na ngai akola na kotanga, matematiki mpe monoko.',
                        rw: 'Ibikoresho bya Title I n’indimi nyinshi birafasha umwana wanjye gutera imbere mu gusoma, imibare n’ururimi.',
                        vi: 'Các nguồn lực Title I và đa ngữ đang giúp con tôi tiến bộ về đọc hiểu, toán học và ngôn ngữ.',
                        zh: 'Title I 和多语资源正在帮助我的孩子在阅读、数学和语言方面取得进步。',
                        km: 'ធនធាន Title I និងពហុភាសាកំពុងជួយកូនខ្ញុំរីកចម្រើនផ្នែកអំណាន គណិតវិទ្យា និងភាសា។',
                        uk: 'Ресурси Title I та багатомовні програми допомагають моїй дитині зростати в читанні, математиці та мові.',
                    },
                },
                {
                    id: 'tm_open',
                    type: 'freetext',
                    text: {
                        en: 'Optional: What additional Title I or multilingual family supports would be most helpful?',
                        es: 'Opcional: ¿Qué apoyos adicionales de Título I o multilingües serían más útiles para su familia?',
                        fr: 'Facultatif : Quels soutiens supplémentaires Titre I ou multilingues seraient les plus utiles ?',
                        pt: 'Opcional: Que apoios adicionais do Título I ou multilíngues seriam mais úteis para sua família?',
                        ar: 'اختياري: ما الدعم الإضافي من برنامج Title I أو الدعم اللغوي الأكثر فائدة لعائلتكم؟',
                        so: 'Ikhtiyaari: Taageerooyin dheeraad ah oo Title I ama luqadaha badan ah kuwee ugu waxtarka badan qoyskaaga?',
                        ln: 'Ya kopona: Lisungi nini mosusu ya Title I to ya minoko mingi ekoki kosalisa libota na yo mingi?',
                        rw: 'Ubushake: Ni ubuhe bufasha bundi bwa Title I cyangwa bw’indimi bwarushaho gufasha umuryango wanyu?',
                        vi: 'Tùy chọn: Gia đình bạn thấy hỗ trợ bổ sung nào của Title I hoặc đa ngữ là hữu ích nhất?',
                        zh: '可选：哪些额外的 Title I 或多语家庭支持对您最有帮助？',
                        km: 'តាមជម្រើស៖ តើការគាំទ្របន្ថែមអ្វីខ្លះនៃ Title I ឬពហុភាសាដែលមានប្រយោជន៍បំផុតសម្រាប់គ្រួសារអ្នក?',
                        uk: 'Необов’язково: Яка додаткова підтримка Title I або мовна підтримка була б найкориснішою для вашої родини?',
                    },
                },
            ],
        },
        {
            id: 'fy28-budget',
            category: 'District Budget Priorities',
            title: {
                en: 'FY28 Community Budget Priorities Survey',
                es: 'Encuesta comunitaria de prioridades presupuestarias FY28',
                fr: 'Sondage communautaire sur les priorités budgétaires FY28',
                pt: 'Pesquisa comunitária de prioridades orçamentárias FY28',
                ar: 'استبيان أولويات الميزانية المجتمعية للسنة المالية FY28',
                so: 'Sahanka Mudnaanta Miisaaniyadda Bulshada ee FY28',
                ln: 'Bolukiluki ya makambo ya liboso ya budget ya etuka FY28',
                rw: 'Ubushakashatsi ku byihutirwa mu ngengo y’imari y’umuryango FY28',
                vi: 'Khảo sát ưu tiên ngân sách cộng đồng năm tài chính FY28',
                zh: 'FY28 社区预算优先事项调查',
                km: 'ការស្ទង់មតិអាទិភាពថវិកាសហគមន៍ FY28',
                uk: 'Опитування громади щодо пріоритетів бюджету FY28',
            },
            intro: {
                en: 'Share your priorities to inform the Portland Public Schools FY28 budget proposal. Zero PII — no name or student ID required.',
                es: 'Comparta sus prioridades para orientar la propuesta presupuestaria FY28 del distrito. Cero PII: no se requiere nombre ni identificación.',
                fr: 'Partagez vos priorités pour éclairer la proposition budgétaire FY28 du district. Zéro PII : aucun nom ni identifiant requis.',
                pt: 'Compartilhe suas prioridades para orientar a proposta orçamentária FY28 do distrito. Zero PII: não é necessário nome nem matrícula.',
                ar: 'شارك أولوياتك للمساهمة في إعداد مقترح ميزانية FY28 للمنطقة التعليمية. بدون بيانات شخصية — لا يُطلب الاسم أو رقم الطالب.',
                so: 'La wadaag mudnaantaada si loogu haggo qorshaha miisaaniyadda FY28 ee degmada. Xog shakhsiyeed looma baahna.',
                ln: 'Pesa makanisi na yo mpo na kopona makambo ya liboso ya budget ya FY28. Sango ya moto te — nkombo esengami te.',
                rw: 'Tanga ibyo ubona byihutirwa kugira ngo biyobore umushinga w’ingengo y’imari FY28. Nta makuru bwite asabwa.',
                vi: 'Chia sẻ các ưu tiên của bạn để đóng góp cho đề xuất ngân sách FY28 của học khu. Không thu thập PII.',
                zh: '请分享您的优先事项，为学区 FY28 预算提案提供参考。零个人身份信息——无需姓名或学号。',
                km: 'ចែករំលែកអាទិភាពរបស់អ្នកដើម្បីជាព័ត៌មានសម្រាប់សំណើថវិកា FY28 របស់មណ្ឌលសិក្សា។ គ្មានព័ត៌មានផ្ទាល់ខ្លួន។',
                uk: 'Поділіться своїми пріоритетами для формування бюджетної пропозиції FY28 освітнього округу. Без персональних даних.',
            },
            questions: [
                {
                    id: 'bp_q1',
                    type: 'likert',
                    text: {
                        en: 'Expanding multilingual educators, interpreters, and family liaisons should be a top FY28 priority.',
                        es: 'Ampliar educadores multilingües, intérpretes y enlaces familiares debe ser una prioridad principal de FY28.',
                        fr: 'L’augmentation des éducateurs multilingues, interprètes et agents de liaison familiale doit être une priorité FY28.',
                        pt: 'Ampliar educadores multilíngues, intérpretes e mediadores familiares deve ser uma prioridade principal de FY28.',
                        ar: 'يجب أن يكون توسيع المعلمين متعددي اللغات والمترجمين ومنسقي الأسرة أولوية رئيسية في FY28.',
                        so: 'Kordhinta macallimiinta luqadaha badan, turjubaannada iyo xiriiriyayaasha qoyska waa inay noqotaa mudnaanta koowaad ee FY28.',
                        ln: 'Kobakisa balakisi ya minoko mingi, babongoli maloba mpe basungi ya mabota esengeli kozala likambo ya liboso ya FY28.',
                        rw: 'Kongera abarimu b’indimi nyinshi, abasemuzi n’abahuzabikorwa b’imiryango bikwiye kuba ku isonga muri FY28.',
                        vi: 'Mở rộng đội ngũ giáo viên đa ngữ, phiên dịch viên và điều phối viên gia đình nên là ưu tiên hàng đầu của FY28.',
                        zh: '增加多语教师、口译员和家庭联络员应作为 FY28 的首要优先事项。',
                        km: 'ការពង្រីកគ្រូពហុភាសា អ្នកបកប្រែ និងអ្នកសម្របសម្រួលគ្រួសារគួរតែជាអាទិភាពកំពូលរបស់ FY28។',
                        uk: 'Розширення штату багатомовних педагогів, перекладачів і фахівців із роботи з родинами має бути головним пріоритетом FY28.',
                    },
                },
                {
                    id: 'bp_q2',
                    type: 'likert',
                    text: {
                        en: 'Investing in smaller class sizes and direct classroom instructional staff should be prioritized.',
                        es: 'Debe priorizarse invertir en clases más pequeñas y personal docente directo en el aula.',
                        fr: 'Il convient de prioriser des classes plus petites et davantage de personnel enseignant en classe.',
                        pt: 'Investir em turmas menores e em profissionais de ensino direto em sala de aula deve ser priorizado.',
                        ar: 'يجب إعطاء الأولوية لتقليل أحجام الفصول والاستثمار في الكوادر التعليمية المباشرة داخل الصف.',
                        so: 'Maalgelinta fasallo yaryar iyo shaqaalaha waxbaridda tooska ah ee fasalka waa in la mudnaansiiyaa.',
                        ln: 'Kokomisa bakelasi mike mpe kobakisa balakisi na kati ya kelasi esengeli kozala na esika ya liboso.',
                        rw: 'Gushora imari mu kugabanya umubare w’abanyeshuri mu ishuri no kongera abarimu bikwiye gushyirwa imbere.',
                        vi: 'Cần ưu tiên đầu tư giảm sĩ số lớp học và tăng cường đội ngũ giảng dạy trực tiếp trên lớp.',
                        zh: '应优先投入资金缩小班级规模并充实一线课堂教学人员。',
                        km: 'គួរតែផ្តល់អាទិភាពលើការកាត់បន្ថយចំនួនសិស្សក្នុងថ្នាក់ និងបុគ្គលិកបង្រៀនផ្ទាល់ក្នុងថ្នាក់។',
                        uk: 'Слід пріоритетно інвестувати у зменшення наповнюваності класів і безпосередній педагогічний персонал.',
                    },
                },
                {
                    id: 'bp_q3',
                    type: 'likert',
                    text: {
                        en: 'Funding student mental health counselors, social workers, and safety supports should be prioritized.',
                        es: 'Debe priorizarse financiar consejeros de salud mental, trabajadores sociales y apoyos de seguridad estudiantil.',
                        fr: 'Le financement des conseillers en santé mentale, travailleurs sociaux et soutiens de sécurité doit être priorisé.',
                        pt: 'O financiamento de conselheiros de saúde mental, assistentes sociais e apoios de segurança deve ser priorizado.',
                        ar: 'يجب إعطاء الأولوية لتمويل مرشدي الصحة النفسية والأخصائيين الاجتماعيين ودعم السلامة الطلابية.',
                        so: 'Maalgelinta la-taliyayaasha caafimaadka maskaxda, shaqaalaha bulshada iyo taageerada amniga ardayda waa in la mudnaansiiyaa.',
                        ln: 'Kofuta bapesi-toli ya bokolongono ya makanisi, basali ya lisungi mpe bokengi ya bana esengeli kozala ya liboso.',
                        rw: 'Gutera inkunga abajyanama mu buzima bwo mu mutwe, abashinzwe imibereho myiza n’umutekano w’abanyeshuri bikwiye gushyirwa imbere.',
                        vi: 'Cần ưu tiên ngân sách cho chuyên viên tâm lý học đường, nhân viên công tác xã hội và hỗ trợ an toàn.',
                        zh: '应优先资助学生心理健康辅导员、社工和校园安全支持。',
                        km: 'គួរតែផ្តល់អាទិភាពលើថវិកាសម្រាប់អ្នកប្រឹក្សាសុខភាពផ្លូវចិត្ត បុគ្គលិកសង្គមកិច្ច និងការគាំទ្រសុវត្ថិភាពសិស្ស។',
                        uk: 'Слід пріоритетно фінансувати шкільних психологів, соціальних працівників і програми безпеки учнів.',
                    },
                },
                {
                    id: 'bp_q4',
                    type: 'likert',
                    text: {
                        en: 'Upgrading school facilities, accessible learning technology, and STEM/arts programs should be prioritized.',
                        es: 'Debe priorizarse modernizar instalaciones escolares, tecnología educativa accesible y programas de STEM y artes.',
                        fr: 'La modernisation des bâtiments scolaires, des technologies accessibles et des programmes STEM/arts doit être priorisée.',
                        pt: 'Atualizar instalações escolares, tecnologia educacional acessível e programas de STEM e artes deve ser priorizado.',
                        ar: 'يجب إعطاء الأولوية لتحديث المباني المدرسية والتقنيات التعليمية الميسّرة وبرامج العلوم والفنون.',
                        so: 'Casriyeynta dhismayaasha dugsiyada, tignoolajiyada waxbarasho ee la heli karo iyo barnaamijyada STEM/farshaxanka waa in la mudnaansiiyaa.',
                        ln: 'Kobongisa bandako ya eteyelo, bisaleli ya tekinolozi mpe misala ya STEM/ntoki esengeli kozala ya liboso.',
                        rw: 'Kuvugurura inyubako z’amashuri, ikoranabuhanga ribereye bose na gahunda za STEM/ubugeni bikwiye gushyirwa imbere.',
                        vi: 'Cần ưu tiên nâng cấp cơ sở vật chất trường học, công nghệ học tập dễ tiếp cận và các chương trình STEM/nghệ thuật.',
                        zh: '应优先升级校园设施、无障碍学习技术以及 STEM 与艺术项目。',
                        km: 'គួរតែផ្តល់អាទិភាពលើការកែលម្អអគារសាលា បច្ចេកវិទ្យាសិក្សាដែលអាចប្រើបាន និងកម្មវិធី STEM/សិល្បៈ។',
                        uk: 'Слід пріоритетно оновлювати шкільні приміщення, доступні освітні технології та програми STEM і мистецтва.',
                    },
                },
                {
                    id: 'bp_q5',
                    type: 'likert',
                    text: {
                        en: 'The district’s FY28 budget process provides clear, accessible ways for families to share priorities.',
                        es: 'El proceso presupuestario FY28 del distrito ofrece formas claras y accesibles para que las familias compartan sus prioridades.',
                        fr: 'Le processus budgétaire FY28 du district offre aux familles des moyens clairs et accessibles de partager leurs priorités.',
                        pt: 'O processo orçamentário FY28 do distrito oferece meios claros e acessíveis para as famílias compartilharem prioridades.',
                        ar: 'يوفر مسار ميزانية FY28 في المنطقة التعليمية طرقاً واضحة وميسّرة للعائلات لمشاركة أولوياتها.',
                        so: 'Habraaca miisaaniyadda FY28 ee degmadu wuxuu siiyaa qoysaska habab cad oo sahlan oo ay ku wadaagaan mudnaantooda.',
                        ln: 'Nzela ya kosala budget ya FY28 epesaka mabota lolenge ya polele mpe ya pete ya kopesa makanisi na bango.',
                        rw: 'Uburyo bwo gutegura ingengo y’imari FY28 butanga inzira zisobanutse kandi zoroheye imiryango gutanga ibyifuzo.',
                        vi: 'Quy trình lập ngân sách FY28 của học khu tạo điều kiện rõ ràng, dễ tiếp cận để gia đình đóng góp ưu tiên.',
                        zh: '学区的 FY28 预算流程为家庭提供了清晰、便利的渠道来表达优先事项。',
                        km: 'ដំណើរការថវិកា FY28 របស់មណ្ឌលសិក្សាផ្តល់មធ្យោបាយច្បាស់លាស់ និងងាយស្រួលសម្រាប់គ្រួសារចែករំលែកអាទិភាព។',
                        uk: 'Процес формування бюджету FY28 надає родинам зрозумілі й доступні способи поділитися своїми пріоритетами.',
                    },
                },
                {
                    id: 'bp_open',
                    type: 'freetext',
                    text: {
                        en: 'Optional: What FY28 budget priority matters most to your family and school community?',
                        es: 'Opcional: ¿Qué prioridad presupuestaria de FY28 importa más a su familia y comunidad escolar?',
                        fr: 'Facultatif : Quelle priorité budgétaire FY28 compte le plus pour votre famille et votre communauté scolaire ?',
                        pt: 'Opcional: Qual prioridade do orçamento FY28 é mais importante para sua família e comunidade escolar?',
                        ar: 'اختياري: ما أولوية ميزانية FY28 الأكثر أهمية لعائلتك ومجتمع مدرستك؟',
                        so: 'Ikhtiyaari: Mudnaanta miisaaniyadda FY28 tee ugu muhiimsan qoyskaaga iyo bulshada dugsigaaga?',
                        ln: 'Ya kopona: Likambo nini ya budget ya FY28 ezali na ntina mingi mpo na libota mpe eteyelo na yo?',
                        rw: 'Ubushake: Ni ikihe cyihutirwa mu ngengo y’imari FY28 gifite akamaro kanini ku muryango n’ishuri ryanyu?',
                        vi: 'Tùy chọn: Ưu tiên ngân sách FY28 nào quan trọng nhất đối với gia đình và cộng đồng trường học của bạn?',
                        zh: '可选：哪一项 FY28 预算优先事项对您的家庭和学校社区最重要？',
                        km: 'តាមជម្រើស៖ តើអាទិភាពថវិកា FY28 ណាមួយដែលសំខាន់បំផុតសម្រាប់គ្រួសារ និងសហគមន៍សាលារបស់អ្នក?',
                        uk: 'Необов’язково: Який пріоритет бюджету FY28 є найважливішим для вашої родини та шкільної громади?',
                    },
                },
            ],
        },
    ]);

    function escapeHtml(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function safeJsonForScript(obj) {
        return JSON.stringify(obj)
            .replace(/</g, '\\u003c')
            .replace(/>/g, '\\u003e')
            .replace(/&/g, '\\u0026')
            .replace(/\u2028/g, '\\u2028')
            .replace(/\u2029/g, '\\u2029');
    }

    /**
     * Formula-injection-guarded RFC-4180 CSV cell encoder.
     * Neutralizes leading =, +, -, @, tab, or CR (including after leading spaces)
     * so Excel / Google Sheets cannot execute untrusted formulas.
     */
    function escapeCsvCell(value) {
        let str = value == null ? '' : String(value);
        str = str.replace(/\u0000/g, '');
        if (/^[\t\r]/.test(str) || /^\s*[=+\-@]/.test(str)) {
            str = "'" + str;
        }
        if (/[",\r\n]/.test(str)) {
            return '"' + str.replace(/"/g, '""') + '"';
        }
        return str;
    }

    function normalizeDistrictLang(code) {
        const raw = String(code || 'en').trim().toLowerCase().slice(0, 10);
        return hasOwn.call(PPS_LANGUAGE_MAP, raw) ? raw : 'en';
    }

    function localizedValue(mapOrStr, langCode) {
        if (typeof mapOrStr === 'string') return mapOrStr;
        if (!isObject(mapOrStr)) return '';
        const lang = normalizeDistrictLang(langCode);
        const val = own(mapOrStr, lang);
        if (typeof val === 'string' && val.trim()) return val;
        const enVal = own(mapOrStr, 'en');
        return typeof enVal === 'string' ? enVal : '';
    }

    function cloneDistrictSurveyTemplate(templateOrId) {
        let base = null;
        if (typeof templateOrId === 'string') {
            base = DISTRICT_SURVEY_TEMPLATES.find((t) => t.id === templateOrId) || DISTRICT_SURVEY_TEMPLATES[0];
        } else if (isObject(templateOrId)) {
            const matched = DISTRICT_SURVEY_TEMPLATES.find((t) => t.id === own(templateOrId, 'id'));
            base = matched || DISTRICT_SURVEY_TEMPLATES[0];
        } else {
            base = DISTRICT_SURVEY_TEMPLATES[0];
        }
        const src = isObject(templateOrId) ? templateOrId : base;
        const rawTitle = own(src, 'title');
        const rawIntro = own(src, 'intro');
        const titleMap = {};
        const introMap = {};
        PPS_LANGUAGE_CODES.forEach((code) => {
            if (typeof rawTitle === 'string' && code === 'en') titleMap[code] = text(rawTitle, 200) || base.title[code];
            else if (isObject(rawTitle) && typeof own(rawTitle, code) === 'string' && own(rawTitle, code).trim()) titleMap[code] = text(own(rawTitle, code), 200);
            else titleMap[code] = base.title[code];

            if (typeof rawIntro === 'string' && code === 'en') introMap[code] = text(rawIntro, 500) || base.intro[code];
            else if (isObject(rawIntro) && typeof own(rawIntro, code) === 'string' && own(rawIntro, code).trim()) introMap[code] = text(own(rawIntro, code), 500);
            else introMap[code] = base.intro[code];
        });
        const rawQuestions = Array.isArray(own(src, 'questions')) && own(src, 'questions').length
            ? own(src, 'questions').slice(0, 40)
            : base.questions;
        const questions = rawQuestions.map((q, idx) => {
            const qSrc = isObject(q) ? q : {};
            const baseQ = base.questions.find((item) => item.id === own(qSrc, 'id')) || null;
            const qType = own(qSrc, 'type') === 'freetext' ? 'freetext' : 'likert';
            const rawId = text(own(qSrc, 'id'), 48).replace(/[^a-zA-Z0-9_-]/g, '');
            const qId = (rawId && rawId !== '__proto__' && rawId !== 'constructor' && rawId !== 'prototype') ? rawId : ('q' + (idx + 1));
            const rawText = own(qSrc, 'text');
            const textMap = {};
            PPS_LANGUAGE_CODES.forEach((code) => {
                if (isObject(rawText) && typeof own(rawText, code) === 'string' && own(rawText, code).trim()) {
                    textMap[code] = text(own(rawText, code), 400);
                } else if (typeof rawText === 'string' && rawText.trim() && code === 'en') {
                    textMap[code] = text(rawText, 400);
                } else if (baseQ && baseQ.text && baseQ.text[code]) {
                    textMap[code] = baseQ.text[code];
                } else {
                    textMap[code] = typeof rawText === 'string' ? text(rawText, 400) : (isObject(rawText) ? text(own(rawText, 'en'), 400) : '');
                }
            });
            return { id: qId, type: qType, text: textMap };
        }).filter((q) => q.text.en);

        return {
            id: text(own(src, 'id'), 60) || base.id,
            category: text(own(src, 'category'), 80) || base.category,
            districtName: text(own(src, 'districtName'), 120) || 'Portland Public Schools',
            title: titleMap,
            intro: introMap,
            questions: questions,
        };
    }

    /**
     * Converts a district family survey template into canonical SurveyItemSchema
     * items (in the requested language) so Research Suite, Quiz, and Mailbox
     * can consume or validate it directly.
     */
    function fromDistrictSurveyTemplate(templateOrId, langCode) {
        const lang = normalizeDistrictLang(langCode);
        const tpl = cloneDistrictSurveyTemplate(templateOrId);
        const likertLabels = (DISTRICT_LIKERT_LABELS[lang] || DISTRICT_LIKERT_LABELS.en).slice().reverse();
        return normalizeInstrument(tpl.questions.map((q) => {
            if (q.type === 'likert') {
                return {
                    id: q.id,
                    text: localizedValue(q.text, lang),
                    type: 'likert',
                    steps: 5,
                    labels: likertLabels,
                    required: false,
                };
            }
            return {
                id: q.id,
                text: localizedValue(q.text, lang),
                type: 'freetext',
                required: false,
            };
        }));
    }

    /**
     * Exports a completely offline, self-contained, zero-PII, 12-language
     * respondent HTML survey form with strict CSP, zero external URLs, instant
     * RTL switching for Arabic, accessible fieldset radios, bilingual paper-form
     * @media print layout, and anonymous .json / .csv receipt downloads.
     */
    function buildDistrictSurveyHtml(templateOrConfig, options) {
        const opts = isObject(options) ? options : {};
        const survey = cloneDistrictSurveyTemplate(templateOrConfig);
        if (typeof own(opts, 'districtName') === 'string' && own(opts, 'districtName').trim()) {
            survey.districtName = text(own(opts, 'districtName'), 120);
        }
        const defaultLang = normalizeDistrictLang(own(opts, 'defaultLang') || 'en');
        const defaultMeta = PPS_LANGUAGE_MAP[defaultLang] || PPS_LANGUAGE_MAP.en;
        const defaultUi = DISTRICT_UI_STRINGS[defaultLang] || DISTRICT_UI_STRINGS.en;

        const payload = {
            schemaVersion: DISTRICT_SURVEY_SCHEMA_VERSION,
            defaultLang: defaultLang,
            districtName: survey.districtName,
            templateId: survey.id,
            title: survey.title,
            intro: survey.intro,
            languages: PPS_SURVEY_LANGUAGES,
            ui: DISTRICT_UI_STRINGS,
            likertValues: DISTRICT_LIKERT_VALUES,
            likertLabels: DISTRICT_LIKERT_LABELS,
            demographics: DISTRICT_DEMOGRAPHIC_DIMENSIONS,
            questions: survey.questions,
        };

        const langOptionsHtml = PPS_SURVEY_LANGUAGES.map((l) => (
            '<option value="' + escapeHtml(l.code) + '"' + (l.code === defaultLang ? ' selected' : '') + '>'
            + escapeHtml(l.nativeName + ' — ' + l.englishName + (l.dir === 'rtl' ? ' (RTL)' : ''))
            + '</option>'
        )).join('');

        const langPillsHtml = PPS_SURVEY_LANGUAGES.map((l) => (
            '<button type="button" class="lang-pill" data-lang="' + escapeHtml(l.code) + '" aria-pressed="' + (l.code === defaultLang ? 'true' : 'false') + '">'
            + escapeHtml(l.nativeName) + '</button>'
        )).join('');

        const demoFieldsHtml = DISTRICT_DEMOGRAPHIC_DIMENSIONS.map((dim) => {
            const optsHtml = dim.options.map((opt) => (
                '<option value="' + escapeHtml(opt.value) + '">' + escapeHtml(localizedValue(opt.labels, defaultLang)) + '</option>'
            )).join('');
            return '<div class="demo-field">'
                + '<label for="demo-' + escapeHtml(dim.key) + '" data-demo-label="' + escapeHtml(dim.key) + '">'
                + escapeHtml(localizedValue(dim.labels, defaultLang))
                + '</label>'
                + '<select id="demo-' + escapeHtml(dim.key) + '" name="demo_' + escapeHtml(dim.key) + '" data-demo-select="' + escapeHtml(dim.key) + '">'
                + '<option value="">—</option>'
                + optsHtml
                + '</select>'
                + '<div class="print-only print-demo-opts" data-print-demo="' + escapeHtml(dim.key) + '"></div>'
                + '</div>';
        }).join('');

        const likertDefaultLabels = DISTRICT_LIKERT_LABELS[defaultLang] || DISTRICT_LIKERT_LABELS.en;
        const questionsHtml = survey.questions.map((q, idx) => {
            const qNum = idx + 1;
            const qText = localizedValue(q.text, defaultLang);
            const qEnText = localizedValue(q.text, 'en');
            if (q.type === 'likert') {
                const radiosHtml = DISTRICT_LIKERT_VALUES.map((val, sIdx) => {
                    const inputId = 'q-' + q.id + '-' + val;
                    return '<label class="likert-choice" for="' + escapeHtml(inputId) + '">'
                        + '<input type="radio" id="' + escapeHtml(inputId) + '" name="ans_' + escapeHtml(q.id) + '" value="' + val + '" data-qid="' + escapeHtml(q.id) + '">'
                        + '<span class="likert-num" aria-hidden="true">' + val + '</span>'
                        + '<span class="likert-text" data-likert-idx="' + sIdx + '">' + escapeHtml(likertDefaultLabels[sIdx] || String(val)) + '</span>'
                        + '</label>';
                }).join('');
                return '<fieldset class="q-card" data-qcard="' + escapeHtml(q.id) + '">'
                    + '<legend class="q-legend">'
                    + '<span class="q-num">' + qNum + '.</span> '
                    + '<span class="q-prompt" data-qtext="' + escapeHtml(q.id) + '">' + escapeHtml(qText) + '</span>'
                    + '<span class="print-only q-en-sub" data-qen="' + escapeHtml(q.id) + '">' + escapeHtml(qEnText) + '</span>'
                    + '</legend>'
                    + '<div class="likert-grid" role="radiogroup" aria-label="' + escapeHtml(qText) + '">' + radiosHtml + '</div>'
                    + '</fieldset>';
            }
            return '<fieldset class="q-card" data-qcard="' + escapeHtml(q.id) + '">'
                + '<legend class="q-legend">'
                + '<span class="q-num">' + qNum + '.</span> '
                + '<span class="q-prompt" data-qtext="' + escapeHtml(q.id) + '">' + escapeHtml(qText) + '</span>'
                + '<span class="print-only q-en-sub" data-qen="' + escapeHtml(q.id) + '">' + escapeHtml(qEnText) + '</span>'
                + '</legend>'
                + '<textarea id="open-' + escapeHtml(q.id) + '" name="ans_' + escapeHtml(q.id) + '" data-open-qid="' + escapeHtml(q.id) + '" rows="3" maxlength="1000" aria-label="' + escapeHtml(qText) + '" placeholder="' + escapeHtml(defaultUi.commentPlaceholder) + '"></textarea>'
                + '<div class="print-only print-lines" aria-hidden="true"></div>'
                + '</fieldset>';
        }).join('');

        return '<!DOCTYPE html>\n'
            + '<html lang="' + escapeHtml(defaultLang) + '" dir="' + escapeHtml(defaultMeta.dir) + '">\n'
            + '<head>\n'
            + '<meta charset="UTF-8">\n'
            + '<meta name="viewport" content="width=device-width, initial-scale=1.0">\n'
            + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; object-src \'none\'; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; img-src data:; form-action \'none\'; base-uri \'none\';">\n'
            + '<title>' + escapeHtml(localizedValue(survey.title, defaultLang)) + ' — ' + escapeHtml(survey.districtName) + '</title>\n'
            + '<style>\n'
            + ':root{--bg:#f8fafc;--card:#ffffff;--ink:#0f172a;--muted:#475569;--brand:#1e3a8a;--brand-soft:#eff6ff;--border:#cbd5e1;--ok:#166534;--ok-bg:#dcfce7;--focus:#2563eb;}\n'
            + '*{box-sizing:border-box;}\n'
            + 'body{margin:0;padding:1rem;background:var(--bg);color:var(--ink);font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;line-height:1.5;}\n'
            + '.skip-link{position:absolute;left:-9999px;top:0;background:var(--brand);color:#fff;padding:.6rem 1rem;border-radius:6px;z-index:100;}\n'
            + '.skip-link:focus{left:1rem;top:1rem;}\n'
            + '.wrap{max-width:860px;margin:0 auto;}\n'
            + 'header.hero{background:var(--brand);color:#fff;padding:1.25rem 1.5rem;border-radius:14px;margin-bottom:1rem;}\n'
            + '.district-tag{font-size:.78rem;font-weight:800;letter-spacing:.05em;text-transform:uppercase;opacity:.9;}\n'
            + 'header.hero h1{margin:.25rem 0 .4rem;font-size:1.45rem;line-height:1.25;}\n'
            + 'header.hero p{margin:0;font-size:.94rem;opacity:.95;}\n'
            + '.lang-bar{background:var(--card);border:1px solid var(--border);border-radius:12px;padding:.9rem 1rem;margin-bottom:1rem;}\n'
            + '.lang-row{display:flex;flex-wrap:wrap;gap:.65rem;align-items:center;justify-content:space-between;margin-bottom:.6rem;}\n'
            + '.lang-row label{font-weight:800;font-size:.9rem;}\n'
            + '.lang-row select{min-height:44px;padding:.45rem .75rem;border:1.5px solid #94a3b8;border-radius:8px;font-size:.92rem;background:#fff;color:var(--ink);}\n'
            + '.lang-pills{display:flex;flex-wrap:wrap;gap:.38rem;}\n'
            + '.lang-pill{min-height:36px;padding:.3rem .65rem;border:1px solid var(--border);border-radius:999px;background:#fff;color:var(--ink);font-weight:700;font-size:.8rem;cursor:pointer;}\n'
            + '.lang-pill[aria-pressed="true"]{background:var(--brand);color:#fff;border-color:var(--brand);}\n'
            + '.privacy-box{background:var(--ok-bg);border:1.5px solid #86efac;color:var(--ok);border-radius:12px;padding:.85rem 1rem;margin-bottom:1rem;}\n'
            + '.privacy-box strong{display:block;font-size:.95rem;margin-bottom:.2rem;}\n'
            + '.privacy-box p{margin:0;font-size:.86rem;}\n'
            + 'section.panel{background:var(--card);border:1px solid var(--border);border-radius:12px;padding:1.1rem 1.25rem;margin-bottom:1rem;}\n'
            + 'section.panel h2{margin:0 0 .35rem;font-size:1.1rem;color:var(--brand);}\n'
            + '.hint{margin:0 0 .85rem;color:var(--muted);font-size:.86rem;}\n'
            + '.demo-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:.8rem;}\n'
            + '.demo-field label{display:block;font-weight:700;font-size:.85rem;margin-bottom:.3rem;}\n'
            + '.demo-field select{width:100%;min-height:44px;padding:.45rem .65rem;border:1px solid #94a3b8;border-radius:8px;background:#fff;color:var(--ink);font-size:.88rem;}\n'
            + 'fieldset.q-card{border:1px solid var(--border);border-radius:10px;padding:.95rem 1rem;margin:0 0 .85rem;background:#fff;}\n'
            + 'legend.q-legend{font-weight:800;font-size:.96rem;padding:0 .3rem;color:var(--ink);}\n'
            + '.q-num{color:var(--brand);}\n'
            + '.likert-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:.45rem;margin-top:.65rem;}\n'
            + '.likert-choice{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:.3rem;min-height:66px;padding:.5rem .35rem;border:1.5px solid var(--border);border-radius:9px;cursor:pointer;background:#f8fafc;font-size:.78rem;font-weight:700;}\n'
            + '.likert-choice:has(input:checked){border-color:var(--brand);background:var(--brand-soft);color:var(--brand);}\n'
            + '.likert-choice input{width:20px;height:20px;accent-color:var(--brand);cursor:pointer;}\n'
            + '.likert-num{font-size:.72rem;color:var(--muted);font-weight:800;}\n'
            + 'textarea{width:100%;padding:.65rem;border:1px solid #94a3b8;border-radius:8px;font-family:inherit;font-size:.9rem;margin-top:.5rem;resize:vertical;}\n'
            + '.actions{display:flex;flex-wrap:wrap;gap:.6rem;align-items:center;margin-top:1rem;}\n'
            + '.btn{min-height:44px;padding:.6rem 1.05rem;border-radius:8px;font-weight:800;font-size:.88rem;cursor:pointer;border:1.5px solid transparent;}\n'
            + '.btn-primary{background:var(--brand);color:#fff;}\n'
            + '.btn-secondary{background:#fff;color:var(--brand);border-color:var(--brand);}\n'
            + '.btn-muted{background:#f1f5f9;color:#334155;border-color:#cbd5e1;}\n'
            + '.status-msg{margin-top:.75rem;padding:.7rem .9rem;border-radius:8px;font-weight:700;font-size:.88rem;display:none;}\n'
            + '.status-msg.show{display:block;}\n'
            + '.status-msg.ok{background:var(--ok-bg);color:var(--ok);border:1px solid #86efac;}\n'
            + '.status-msg.warn{background:#fef3c7;color:#92400e;border:1px solid #fcd34d;}\n'
            + ':focus-visible{outline:3px solid var(--focus);outline-offset:2px;}\n'
            + '@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important;}}\n'
            + '@media (forced-colors: active){body,header.hero,.lang-bar,.privacy-box,section.panel,fieldset.q-card,.likert-choice,.status-msg{background:Canvas!important;color:CanvasText!important;border:1px solid CanvasText!important;box-shadow:none!important;forced-color-adjust:auto!important;}button,select,textarea,.btn,.lang-pill{border:1px solid ButtonText!important;color:ButtonText!important;}.lang-pill[aria-pressed="true"],.likert-choice:has(input:checked),.btn-primary{background:Highlight!important;color:HighlightText!important;border-color:Highlight!important;forced-color-adjust:none!important;}:focus-visible{outline:3px solid Highlight!important;outline-offset:2px!important;}}\n'
            + '.print-only{display:none;}\n'
            + '@media (max-width:640px){.likert-grid{grid-template-columns:1fr;}.likert-choice{flex-direction:row;justify-content:flex-start;text-align:start;min-height:46px;padding:.5rem .75rem;}}\n'
            + '@media print{\n'
            + '  body{background:#fff;padding:0;font-size:11pt;}\n'
            + '  .no-print,.lang-bar,.actions,.skip-link{display:none!important;}\n'
            + '  .print-only{display:block!important;}\n'
            + '  header.hero{background:#fff!important;color:#0f172a!important;border:2px solid #0f172a;border-radius:0;padding:.75rem 1rem;}\n'
            + '  .privacy-box{background:#fff!important;color:#0f172a!important;border:1.5px solid #0f172a;}\n'
            + '  section.panel,fieldset.q-card{border:1px solid #334155;break-inside:avoid;}\n'
            + '  .demo-field select,textarea{display:none!important;}\n'
            + '  .print-demo-opts{font-size:9.5pt;color:#1e293b;margin-top:.2rem;}\n'
            + '  .q-en-sub{font-size:9.5pt;font-weight:500;color:#334155;margin-top:.2rem;direction:ltr;text-align:left;}\n'
            + '  body.lang-en .q-en-sub{display:none!important;}\n'
            + '  .likert-grid{grid-template-columns:repeat(5,1fr)!important;gap:.25rem;}\n'
            + '  .likert-choice{min-height:38px;padding:.25rem;background:#fff!important;border:1px solid #64748b;}\n'
            + '  .print-lines{height:58px;border-bottom:1px solid #475569;margin-top:.4rem;}\n'
            + '}\n'
            + '</style>\n'
            + '</head>\n'
            + '<body>\n'
            + '<a class="skip-link" id="skip-link" href="#survey-main">' + escapeHtml(defaultUi.skipToSurvey) + '</a>\n'
            + '<div class="wrap">\n'
            + '<div class="print-only" id="print-bilingual-banner" style="font-weight:800;font-size:10pt;margin-bottom:.5rem;border-bottom:1px solid #0f172a;padding-bottom:.25rem;">' + escapeHtml(defaultUi.bilingualPrintHeader) + '</div>\n'
            + '<header class="hero">\n'
            + '<div class="district-tag">' + escapeHtml(survey.districtName) + '</div>\n'
            + '<h1 id="survey-title">' + escapeHtml(localizedValue(survey.title, defaultLang)) + '</h1>\n'
            + '<p id="survey-intro">' + escapeHtml(localizedValue(survey.intro, defaultLang)) + '</p>\n'
            + '<p class="print-only" style="margin-top:.35rem;font-size:9.5pt;direction:ltr;text-align:left;">' + escapeHtml(localizedValue(survey.title, 'en')) + '</p>\n'
            + '</header>\n'
            + '<div class="lang-bar no-print" role="region" aria-label="Language switcher">\n'
            + '<div class="lang-row">\n'
            + '<label for="lang-select" id="lang-label">' + escapeHtml(defaultUi.languageLabel) + '</label>\n'
            + '<select id="lang-select">' + langOptionsHtml + '</select>\n'
            + '</div>\n'
            + '<div class="lang-pills" id="lang-pills" role="group" aria-label="Quick language buttons">' + langPillsHtml + '</div>\n'
            + '</div>\n'
            + '<div class="privacy-box" role="note">\n'
            + '<strong id="privacy-title">' + escapeHtml(defaultUi.privacyTitle) + '</strong>\n'
            + '<p id="privacy-body">' + escapeHtml(defaultUi.privacyBody) + '</p>\n'
            + '</div>\n'
            + '<main id="survey-main">\n'
            + '<form id="district-survey-form" novalidate>\n'
            + '<section class="panel" aria-labelledby="demo-heading">\n'
            + '<h2 id="demo-heading">' + escapeHtml(defaultUi.demoHeading) + '</h2>\n'
            + '<p class="hint" id="demo-hint">' + escapeHtml(defaultUi.demoHint) + '</p>\n'
            + '<div class="demo-grid">' + demoFieldsHtml + '</div>\n'
            + '</section>\n'
            + '<section class="panel" aria-labelledby="questions-heading">\n'
            + '<h2 id="questions-heading">' + escapeHtml(defaultUi.questionsHeading) + '</h2>\n'
            + '<p class="hint" id="scale-hint">' + escapeHtml(defaultUi.scaleHint) + '</p>\n'
            + questionsHtml + '\n'
            + '<div class="actions no-print">\n'
            + '<button type="button" class="btn btn-primary" id="btn-download-json">' + escapeHtml(defaultUi.downloadJson) + '</button>\n'
            + '<button type="button" class="btn btn-secondary" id="btn-download-csv">' + escapeHtml(defaultUi.downloadCsv) + '</button>\n'
            + '<button type="button" class="btn btn-secondary" id="btn-print-bilingual">' + escapeHtml(defaultUi.printBilingual) + '</button>\n'
            + '<button type="button" class="btn btn-muted" id="btn-reset">' + escapeHtml(defaultUi.resetForm) + '</button>\n'
            + '</div>\n'
            + '<div id="status-msg" class="status-msg" role="status" aria-live="polite"></div>\n'
            + '</section>\n'
            + '</form>\n'
            + '</main>\n'
            + '</div>\n'
            + '<script id="survey-payload" type="application/json">' + safeJsonForScript(payload) + '</script>\n'
            + '<script>\n'
            + '(function(){\n'
            + '  "use strict";\n'
            + '  var data = JSON.parse(document.getElementById("survey-payload").textContent);\n'
            + '  var currentLang = data.defaultLang || "en";\n'
            + '  var langSelect = document.getElementById("lang-select");\n'
            + '  var statusEl = document.getElementById("status-msg");\n'
            + '  function pick(map, lang){ return (map && map[lang]) || (map && map.en) || ""; }\n'
            + '  function escCsv(val){\n'
            + '    var s = String(val == null ? "" : val).replace(/\\u0000/g, "");\n'
            + '    if (/^[\\t\\r]/.test(s) || /^\\s*[=+\\-@]/.test(s)) s = "\'" + s;\n'
            + '    return /[",\\r\\n]/.test(s) ? \'"\' + s.replace(/"/g, \'""\') + \'"\' : s;\n'
            + '  }\n'
            + '  function showStatus(msg, isWarn){\n'
            + '    statusEl.textContent = msg;\n'
            + '    statusEl.className = "status-msg show " + (isWarn ? "warn" : "ok");\n'
            + '  }\n'
            + '  function applyLanguage(code){\n'
            + '    var langObj = data.languages.find(function(l){ return l.code === code; }) || data.languages[0];\n'
            + '    currentLang = langObj.code;\n'
            + '    document.documentElement.lang = currentLang;\n'
            + '    document.documentElement.dir = langObj.dir === "rtl" ? "rtl" : "ltr";\n'
            + '    document.body.classList.toggle("lang-en", currentLang === "en");\n'
            + '    langSelect.value = currentLang;\n'
            + '    document.querySelectorAll(".lang-pill").forEach(function(btn){\n'
            + '      btn.setAttribute("aria-pressed", btn.getAttribute("data-lang") === currentLang ? "true" : "false");\n'
            + '    });\n'
            + '    var ui = data.ui[currentLang] || data.ui.en;\n'
            + '    document.getElementById("skip-link").textContent = ui.skipToSurvey;\n'
            + '    document.getElementById("lang-label").textContent = ui.languageLabel;\n'
            + '    document.getElementById("privacy-title").textContent = ui.privacyTitle;\n'
            + '    document.getElementById("privacy-body").textContent = ui.privacyBody;\n'
            + '    document.getElementById("demo-heading").textContent = ui.demoHeading;\n'
            + '    document.getElementById("demo-hint").textContent = ui.demoHint;\n'
            + '    document.getElementById("questions-heading").textContent = ui.questionsHeading;\n'
            + '    document.getElementById("scale-hint").textContent = ui.scaleHint;\n'
            + '    document.getElementById("btn-download-json").textContent = ui.downloadJson;\n'
            + '    document.getElementById("btn-download-csv").textContent = ui.downloadCsv;\n'
            + '    document.getElementById("btn-print-bilingual").textContent = ui.printBilingual;\n'
            + '    document.getElementById("btn-reset").textContent = ui.resetForm;\n'
            + '    document.getElementById("print-bilingual-banner").textContent = ui.bilingualPrintHeader + " (" + langObj.nativeName + " / English)";\n'
            + '    document.getElementById("survey-title").textContent = pick(data.title, currentLang);\n'
            + '    document.getElementById("survey-intro").textContent = pick(data.intro, currentLang);\n'
            + '    data.demographics.forEach(function(dim){\n'
            + '      var lbl = document.querySelector("[data-demo-label=\'" + dim.key + "\']");\n'
            + '      if (lbl) lbl.textContent = pick(dim.labels, currentLang);\n'
            + '      var sel = document.querySelector("[data-demo-select=\'" + dim.key + "\']");\n'
            + '      if (sel){\n'
            + '        dim.options.forEach(function(opt){\n'
            + '          var optEl = sel.querySelector("option[value=\'" + opt.value + "\']");\n'
            + '          if (optEl) optEl.textContent = pick(opt.labels, currentLang);\n'
            + '        });\n'
            + '      }\n'
            + '      var pr = document.querySelector("[data-print-demo=\'" + dim.key + "\']");\n'
            + '      if (pr){\n'
            + '        pr.textContent = dim.options.map(function(o){ return "[ ] " + pick(o.labels, currentLang); }).join("   ");\n'
            + '      }\n'
            + '    });\n'
            + '    var scaleLabels = data.likertLabels[currentLang] || data.likertLabels.en;\n'
            + '    document.querySelectorAll("[data-likert-idx]").forEach(function(el){\n'
            + '      var idx = Number(el.getAttribute("data-likert-idx"));\n'
            + '      if (scaleLabels[idx]) el.textContent = scaleLabels[idx];\n'
            + '    });\n'
            + '    data.questions.forEach(function(q){\n'
            + '      var promptEl = document.querySelector("[data-qtext=\'" + q.id + "\']");\n'
            + '      if (promptEl) promptEl.textContent = pick(q.text, currentLang);\n'
            + '      var openEl = document.querySelector("[data-open-qid=\'" + q.id + "\']");\n'
            + '      if (openEl) openEl.placeholder = ui.commentPlaceholder;\n'
            + '    });\n'
            + '  }\n'
            + '  function collectReceipt(){\n'
            + '    var demographics = {};\n'
            + '    data.demographics.forEach(function(dim){\n'
            + '      var sel = document.querySelector("[data-demo-select=\'" + dim.key + "\']");\n'
            + '      demographics[dim.key] = (sel && sel.value) ? sel.value : "prefer_not_to_say";\n'
            + '    });\n'
            + '    var answers = {};\n'
            + '    var comments = {};\n'
            + '    var answered = 0;\n'
            + '    data.questions.forEach(function(q){\n'
            + '      if (q.type === "likert"){\n'
            + '        var checked = document.querySelector("input[name=\'ans_" + q.id + "\']:checked");\n'
            + '        if (checked){ answers[q.id] = Number(checked.value); answered += 1; }\n'
            + '      } else {\n'
            + '        var ta = document.querySelector("[data-open-qid=\'" + q.id + "\']");\n'
            + '        var val = ta ? String(ta.value || "").trim().slice(0, 1000) : "";\n'
            + '        if (val){ comments[q.id] = val; answered += 1; }\n'
            + '      }\n'
            + '    });\n'
            + '    var now = new Date();\n'
            + '    var yyyy = now.getFullYear();\n'
            + '    var mm = String(now.getMonth() + 1).padStart(2, "0");\n'
            + '    var dd = String(now.getDate()).padStart(2, "0");\n'
            + '    return {\n'
            + '      answered: answered,\n'
            + '      record: {\n'
            + '        schemaVersion: data.schemaVersion,\n'
            + '        templateId: data.templateId,\n'
            + '        language: currentLang,\n'
            + '        submittedDate: yyyy + "-" + mm + "-" + dd,\n'
            + '        demographics: demographics,\n'
            + '        answers: answers,\n'
            + '        comments: comments\n'
            + '      }\n'
            + '    };\n'
            + '  }\n'
            + '  function triggerDownload(filename, mime, content){\n'
            + '    var blob = new Blob([content], { type: mime });\n'
            + '    var url = URL.createObjectURL(blob);\n'
            + '    var a = document.createElement("a");\n'
            + '    a.href = url; a.download = filename;\n'
            + '    document.body.appendChild(a); a.click(); a.remove();\n'
            + '    setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);\n'
            + '  }\n'
            + '  langSelect.addEventListener("change", function(){ applyLanguage(langSelect.value); });\n'
            + '  document.getElementById("lang-pills").addEventListener("click", function(e){\n'
            + '    var btn = e.target.closest("button[data-lang]");\n'
            + '    if (btn) applyLanguage(btn.getAttribute("data-lang"));\n'
            + '  });\n'
            + '  document.getElementById("btn-download-json").addEventListener("click", function(){\n'
            + '    var ui = data.ui[currentLang] || data.ui.en;\n'
            + '    var res = collectReceipt();\n'
            + '    if (!res.answered){ showStatus(ui.pleaseAnswerOne, true); return; }\n'
            + '    triggerDownload("anonymous-survey-receipt-" + data.templateId + ".json", "application/json;charset=utf-8", JSON.stringify(res.record, null, 2));\n'
            + '    showStatus(ui.receiptSaved, false);\n'
            + '  });\n'
            + '  document.getElementById("btn-download-csv").addEventListener("click", function(){\n'
            + '    var ui = data.ui[currentLang] || data.ui.en;\n'
            + '    var res = collectReceipt();\n'
            + '    if (!res.answered){ showStatus(ui.pleaseAnswerOne, true); return; }\n'
            + '    var rec = res.record;\n'
            + '    var qIds = data.questions.filter(function(q){ return q.type === "likert"; }).map(function(q){ return q.id; });\n'
            + '    var openIds = data.questions.filter(function(q){ return q.type === "freetext"; }).map(function(q){ return q.id; });\n'
            + '    var headers = ["schemaVersion","templateId","language","submittedDate","schoolLevel","gradeBand","homeLanguage","programSubgroup"].concat(qIds).concat(openIds);\n'
            + '    var row = [rec.schemaVersion, rec.templateId, rec.language, rec.submittedDate, rec.demographics.schoolLevel, rec.demographics.gradeBand, rec.demographics.homeLanguage, rec.demographics.programSubgroup].concat(qIds.map(function(id){ return rec.answers[id] != null ? rec.answers[id] : ""; })).concat(openIds.map(function(id){ return rec.comments[id] != null ? rec.comments[id] : ""; }));\n'
            + '    var csv = headers.map(escCsv).join(",") + "\\r\\n" + row.map(escCsv).join(",") + "\\r\\n";\n'
            + '    triggerDownload("anonymous-survey-receipt-" + data.templateId + ".csv", "text/csv;charset=utf-8", csv);\n'
            + '    showStatus(ui.receiptSaved, false);\n'
            + '  });\n'
            + '  document.getElementById("btn-print-bilingual").addEventListener("click", function(){ window.print(); });\n'
            + '  document.getElementById("btn-reset").addEventListener("click", function(){\n'
            + '    document.getElementById("district-survey-form").reset();\n'
            + '    statusEl.className = "status-msg";\n'
            + '    statusEl.textContent = "";\n'
            + '  });\n'
            + '  applyLanguage(currentLang);\n'
            + '})();\n'
            + '</script>\n'
            + '</body>\n'
            + '</html>\n';
    }

    // ── Zero-PII Anonymous Response Parser (JSON / CSV) ──
    const DEMO_VALID_VALUES = Object.freeze(DISTRICT_DEMOGRAPHIC_DIMENSIONS.reduce((acc, dim) => {
        acc[dim.key] = new Set(dim.options.map((o) => o.value));
        return acc;
    }, Object.create(null)));

    function sanitizeDemographicValue(dimKey, raw) {
        const val = String(raw == null ? '' : raw).trim().toLowerCase();
        const allowed = DEMO_VALID_VALUES[dimKey];
        if (!allowed) return 'prefer_not_to_say';
        return allowed.has(val) ? val : 'prefer_not_to_say';
    }

    function normalizeAnonymousResponseRecord(raw, template) {
        if (!isObject(raw)) return null;
        const tpl = cloneDistrictSurveyTemplate(template || own(raw, 'templateId') || 'family-engagement');
        const rawDemo = isObject(own(raw, 'demographics')) ? own(raw, 'demographics') : raw;
        const demographics = {
            schoolLevel: sanitizeDemographicValue('schoolLevel', own(rawDemo, 'schoolLevel')),
            gradeBand: sanitizeDemographicValue('gradeBand', own(rawDemo, 'gradeBand')),
            homeLanguage: sanitizeDemographicValue('homeLanguage', own(rawDemo, 'homeLanguage')),
            programSubgroup: sanitizeDemographicValue('programSubgroup', own(rawDemo, 'programSubgroup')),
        };
        const rawAnswers = isObject(own(raw, 'answers')) ? own(raw, 'answers') : raw;
        const answers = Object.create(null);
        let validAnswerCount = 0;
        tpl.questions.forEach((q) => {
            if (q.type !== 'likert') return;
            const n = safeInt(own(rawAnswers, q.id));
            if (Number.isInteger(n) && n >= 1 && n <= 5) {
                answers[q.id] = n;
                validAnswerCount += 1;
            }
        });
        // Also accept any additional likert keys present in rawAnswers when custom questions are used
        if (isObject(own(raw, 'answers'))) {
            Object.keys(own(raw, 'answers')).slice(0, 60).forEach((k) => {
                if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
                if (hasOwn.call(answers, k)) return;
                const n = safeInt(own(rawAnswers, k));
                if (Number.isInteger(n) && n >= 1 && n <= 5) {
                    answers[k] = n;
                    validAnswerCount += 1;
                }
            });
        }
        if (validAnswerCount === 0) return null;
        return {
            schemaVersion: DISTRICT_SURVEY_SCHEMA_VERSION,
            templateId: text(own(raw, 'templateId'), 60) || tpl.id,
            language: normalizeDistrictLang(own(raw, 'language') || demographics.homeLanguage || 'en'),
            demographics: demographics,
            answers: answers,
        };
    }

    function parseCsvRows(csvText) {
        const rows = [];
        let row = [];
        let field = '';
        let inQuotes = false;
        const src = String(csvText == null ? '' : csvText).replace(/^\uFEFF/, '');
        for (let i = 0; i < src.length; i += 1) {
            const ch = src[i];
            if (inQuotes) {
                if (ch === '"') {
                    if (src[i + 1] === '"') { field += '"'; i += 1; }
                    else inQuotes = false;
                } else {
                    field += ch;
                }
            } else if (ch === '"') {
                inQuotes = true;
            } else if (ch === ',') {
                row.push(field);
                field = '';
            } else if (ch === '\r' || ch === '\n') {
                if (ch === '\r' && src[i + 1] === '\n') i += 1;
                row.push(field);
                if (row.some((cell) => String(cell).trim() !== '')) rows.push(row);
                row = [];
                field = '';
            } else {
                field += ch;
            }
        }
        if (field.length > 0 || row.length > 0) {
            row.push(field);
            if (row.some((cell) => String(cell).trim() !== '')) rows.push(row);
        }
        return rows;
    }

    function parseAnonymousSurveyPayload(rawInput, templateOrConfig) {
        const tpl = cloneDistrictSurveyTemplate(templateOrConfig);
        const accepted = [];
        let skipped = 0;
        const pushRecord = (item) => {
            const norm = normalizeAnonymousResponseRecord(item, tpl);
            if (norm) accepted.push(norm);
            else skipped += 1;
        };
        if (Array.isArray(rawInput)) {
            rawInput.slice(0, 5000).forEach(pushRecord);
            return { records: accepted, skipped: skipped };
        }
        if (isObject(rawInput)) {
            if (Array.isArray(own(rawInput, 'responses'))) {
                own(rawInput, 'responses').slice(0, 5000).forEach(pushRecord);
            } else {
                pushRecord(rawInput);
            }
            return { records: accepted, skipped: skipped };
        }
        if (typeof rawInput !== 'string' || !rawInput.trim()) {
            return { records: [], skipped: 0 };
        }
        const trimmed = rawInput.trim().replace(/^\uFEFF/, '');
        if (trimmed[0] === '{' || trimmed[0] === '[') {
            try {
                const parsed = JSON.parse(trimmed, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
                return parseAnonymousSurveyPayload(parsed, tpl);
            } catch (_) {
                return { records: [], skipped: 1 };
            }
        }
        const rows = parseCsvRows(trimmed);
        if (rows.length < 2) return { records: [], skipped: rows.length };
        const headers = rows[0].map((h) => String(h || '').trim());
        for (let r = 1; r < rows.length && r <= 5000; r += 1) {
            const cellsRow = rows[r];
            const obj = Object.create(null);
            for (let c = 0; c < headers.length; c += 1) {
                const key = headers[c];
                if (!key || key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
                obj[key] = cellsRow[c] != null ? cellsRow[c] : '';
            }
            pushRecord(obj);
        }
        return { records: accepted, skipped: skipped };
    }

    // ── Deterministic Synthetic 60-Family Sample PPS Cohort ──
    function generateSamplePpsCohort(templateOrId) {
        const tpl = cloneDistrictSurveyTemplate(templateOrId);
        const likertIds = tpl.questions.filter((q) => q.type === 'likert').map((q) => q.id);
        let seed = 20280417;
        for (let i = 0; i < tpl.id.length; i += 1) seed = ((seed * 31) + tpl.id.charCodeAt(i)) >>> 0;
        const nextRand = () => {
            seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
            return seed / 4294967296;
        };
        // Realistic PPS 60-family cohort with both unsuppressed (n >= 10) and
        // intentionally small (<10) cells to demonstrate FERPA suppression.
        const schoolLevels = [
            ...Array(22).fill('elementary'),
            ...Array(16).fill('middle'),
            ...Array(15).fill('high'),
            ...Array(5).fill('multi'),            // n = 5 -> suppressed!
            ...Array(2).fill('prefer_not_to_say'), // n = 2 -> suppressed!
        ];
        const gradeBands = [
            ...Array(14).fill('pk_2'),
            ...Array(15).fill('g3_5'),
            ...Array(16).fill('g6_8'),
            ...Array(13).fill('g9_12'),
            ...Array(2).fill('prefer_not_to_say'), // n = 2 -> suppressed!
        ];
        const homeLanguages = [
            ...Array(24).fill('en'),
            ...Array(12).fill('es'),
            ...Array(10).fill('ar'),
            ...Array(6).fill('fr'),               // n = 6 -> suppressed!
            ...Array(4).fill('pt'),               // n = 4 -> suppressed!
            ...Array(4).fill('so'),               // n = 4 -> suppressed!
        ];
        const programSubgroups = [
            ...Array(26).fill('general'),
            ...Array(18).fill('ml_esl'),
            ...Array(11).fill('iep_504'),
            ...Array(5).fill('both_ml_iep'),      // n = 5 -> suppressed!
        ];

        const cohort = [];
        for (let i = 0; i < 60; i += 1) {
            const schoolLevel = schoolLevels[i];
            const gradeBand = gradeBands[i];
            const homeLanguage = homeLanguages[i];
            const programSubgroup = programSubgroups[i];
            const answers = {};
            const baseBias = programSubgroup === 'general' ? 0.25 : (programSubgroup === 'ml_esl' ? -0.15 : -0.1);
            likertIds.forEach((qId, qIdx) => {
                const r = nextRand() + baseBias - (qIdx === 4 ? 0.12 : 0);
                let score;
                if (r >= 0.72) score = 5;
                else if (r >= 0.32) score = 4;
                else if (r >= 0.16) score = 3;
                else if (r >= 0.06) score = 2;
                else score = 1;
                answers[qId] = score;
            });
            cohort.push({
                schemaVersion: DISTRICT_SURVEY_SCHEMA_VERSION,
                templateId: tpl.id,
                language: homeLanguage,
                submittedDate: '2026-12-15',
                demographics: {
                    schoolLevel: schoolLevel,
                    gradeBand: gradeBand,
                    homeLanguage: homeLanguage,
                    programSubgroup: programSubgroup,
                },
                answers: answers,
            });
        }
        return cohort;
    }

    // ── Aggregator & Demographic Crosstab Engine with FERPA n < 10 Suppression ──
    function computeLikertStats(scores, threshold, forceSuppress) {
        const n = scores.length;
        const suppressed = forceSuppress === true || n < threshold;
        if (suppressed) {
            return {
                n: n,
                displayN: SUPPRESSED_CELL_LABEL,
                suppressed: true,
                mean: null,
                favorableCount: null,
                favorablePct: null,
                neutralCount: null,
                neutralPct: null,
                unfavorableCount: null,
                unfavorablePct: null,
                distribution: null,
                displayFavorable: SUPPRESSED_CELL_LABEL,
                displayMean: SUPPRESSED_CELL_LABEL,
            };
        }
        const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        let sum = 0;
        for (let i = 0; i < n; i += 1) {
            const v = scores[i];
            counts[v] += 1;
            sum += v;
        }
        const favorableCount = counts[5] + counts[4];
        const neutralCount = counts[3];
        const unfavorableCount = counts[2] + counts[1];
        const round1 = (num) => Math.round(num * 10) / 10;
        const mean = Math.round((sum / n) * 100) / 100;
        const favorablePct = round1((favorableCount / n) * 100);
        const neutralPct = round1((neutralCount / n) * 100);
        const unfavorablePct = round1((unfavorableCount / n) * 100);
        return {
            n: n,
            displayN: String(n),
            suppressed: false,
            mean: mean,
            favorableCount: favorableCount,
            favorablePct: favorablePct,
            neutralCount: neutralCount,
            neutralPct: neutralPct,
            unfavorableCount: unfavorableCount,
            unfavorablePct: unfavorablePct,
            distribution: {
                5: { count: counts[5], pct: round1((counts[5] / n) * 100) },
                4: { count: counts[4], pct: round1((counts[4] / n) * 100) },
                3: { count: counts[3], pct: round1((counts[3] / n) * 100) },
                2: { count: counts[2], pct: round1((counts[2] / n) * 100) },
                1: { count: counts[1], pct: round1((counts[1] / n) * 100) },
            },
            displayFavorable: favorablePct.toFixed(1) + '%',
            displayMean: mean.toFixed(2),
        };
    }

    function aggregateDistrictSurveyResponses(rawResponses, templateOrConfig, options) {
        const opts = isObject(options) ? options : {};
        const tpl = cloneDistrictSurveyTemplate(templateOrConfig);
        const rawThresh = safeInt(own(opts, 'suppressionThreshold'));
        // Enforce a floor of at least SMALL_CELL_SUPPRESSION_THRESHOLD (10) unless
        // explicitly overridden above 10; never allow lowering privacy below 10.
        const threshold = (Number.isInteger(rawThresh) && rawThresh >= SMALL_CELL_SUPPRESSION_THRESHOLD)
            ? rawThresh
            : SMALL_CELL_SUPPRESSION_THRESHOLD;

        const parsed = parseAnonymousSurveyPayload(rawResponses, tpl);
        const records = parsed.records;
        const totalResponses = records.length;
        const overallSuppressed = totalResponses < threshold;
        const likertQuestions = tpl.questions.filter((q) => q.type === 'likert');

        const overallItems = likertQuestions.map((q) => {
            const scores = [];
            records.forEach((rec) => {
                const v = own(rec.answers, q.id);
                if (Number.isInteger(v) && v >= 1 && v <= 5) scores.push(v);
            });
            const stats = computeLikertStats(scores, threshold, overallSuppressed);
            return Object.assign({
                id: q.id,
                text: localizedValue(q.text, 'en'),
                localizedText: q.text,
            }, stats);
        });

        const unsuppressedOverall = overallItems.filter((it) => !it.suppressed && it.mean !== null);
        const overallMean = unsuppressedOverall.length
            ? Math.round((unsuppressedOverall.reduce((s, it) => s + it.mean, 0) / unsuppressedOverall.length) * 100) / 100
            : null;
        const overallFavorablePct = unsuppressedOverall.length
            ? Math.round((unsuppressedOverall.reduce((s, it) => s + it.favorablePct, 0) / unsuppressedOverall.length) * 10) / 10
            : null;

        const langCounts = Object.create(null);
        records.forEach((rec) => {
            const lc = normalizeDistrictLang(rec.language);
            langCounts[lc] = (langCounts[lc] || 0) + 1;
        });
        const languageParticipation = Object.keys(langCounts).map((code) => {
            const cnt = langCounts[code];
            const meta = PPS_LANGUAGE_MAP[code] || { code: code, englishName: code, nativeName: code, dir: 'ltr' };
            const suppressed = cnt < threshold;
            return {
                code: code,
                label: meta.englishName,
                nativeName: meta.nativeName,
                n: cnt,
                suppressed: suppressed,
                displayN: suppressed ? SUPPRESSED_CELL_LABEL : String(cnt),
            };
        }).sort((a, b) => b.n - a.n || a.code.localeCompare(b.code));

        let suppressedSubgroupCount = 0;
        const crosstabs = Object.create(null);
        DISTRICT_DEMOGRAPHIC_DIMENSIONS.forEach((dim) => {
            const buckets = Object.create(null);
            records.forEach((rec) => {
                const val = sanitizeDemographicValue(dim.key, rec.demographics[dim.key]);
                if (!buckets[val]) buckets[val] = [];
                buckets[val].push(rec);
            });
            const groups = [];
            dim.options.forEach((opt) => {
                const groupRecs = buckets[opt.value];
                if (!groupRecs || !groupRecs.length) return;
                const groupN = groupRecs.length;
                const groupSuppressed = groupN < threshold;
                if (groupSuppressed) suppressedSubgroupCount += 1;
                const groupItems = likertQuestions.map((q) => {
                    const scores = [];
                    groupRecs.forEach((rec) => {
                        const v = own(rec.answers, q.id);
                        if (Number.isInteger(v) && v >= 1 && v <= 5) scores.push(v);
                    });
                    const stats = computeLikertStats(scores, threshold, groupSuppressed);
                    return Object.assign({
                        itemId: q.id,
                        questionText: localizedValue(q.text, 'en'),
                    }, stats);
                });
                const validMeans = groupItems.filter((it) => !it.suppressed && it.mean !== null);
                groups.push({
                    groupKey: opt.value,
                    groupLabel: localizedValue(opt.labels, 'en'),
                    n: groupN,
                    suppressed: groupSuppressed,
                    displayN: groupSuppressed ? SUPPRESSED_CELL_LABEL : String(groupN),
                    overallMean: !groupSuppressed && validMeans.length
                        ? Math.round((validMeans.reduce((s, it) => s + it.mean, 0) / validMeans.length) * 100) / 100
                        : null,
                    overallFavorablePct: !groupSuppressed && validMeans.length
                        ? Math.round((validMeans.reduce((s, it) => s + it.favorablePct, 0) / validMeans.length) * 10) / 10
                        : null,
                    displayFavorable: (!groupSuppressed && validMeans.length)
                        ? (Math.round((validMeans.reduce((s, it) => s + it.favorablePct, 0) / validMeans.length) * 10) / 10).toFixed(1) + '%'
                        : SUPPRESSED_CELL_LABEL,
                    items: groupItems,
                });
            });
            crosstabs[dim.key] = {
                key: dim.key,
                label: localizedValue(dim.labels, 'en').replace(/\s*\(Optional\)$/i, ''),
                groups: groups,
            };
        });

        return {
            schemaVersion: DISTRICT_SURVEY_SCHEMA_VERSION,
            templateId: tpl.id,
            surveyTitle: localizedValue(tpl.title, 'en'),
            districtName: tpl.districtName,
            totalResponses: totalResponses,
            skippedRows: parsed.skipped,
            suppressionThreshold: threshold,
            overallSuppressed: overallSuppressed,
            displayTotalResponses: overallSuppressed ? SUPPRESSED_CELL_LABEL : String(totalResponses),
            overallMean: overallMean,
            overallFavorablePct: overallFavorablePct,
            suppressedSubgroupCount: suppressedSubgroupCount,
            languageParticipation: languageParticipation,
            items: overallItems,
            crosstabs: crosstabs,
        };
    }

    function buildDemographicCrosstabCsv(aggregation) {
        const agg = isObject(aggregation) ? aggregation : aggregateDistrictSurveyResponses([], 'family-engagement');
        const headers = [
            'Section',
            'Dimension',
            'Subgroup',
            'Question_ID',
            'Question_Text',
            'Response_N',
            'Favorable_Pct',
            'Neutral_Pct',
            'Unfavorable_Pct',
            'Mean_Score_1_to_5',
            'Privacy_Status',
        ];
        const lines = [headers.map(escapeCsvCell).join(',')];

        (agg.items || []).forEach((item) => {
            const sup = item.suppressed === true;
            lines.push([
                'Overall',
                'All Respondents',
                'All Families',
                item.id,
                item.text,
                sup ? SUPPRESSED_CELL_LABEL : String(item.n),
                sup ? SUPPRESSED_CELL_LABEL : (item.favorablePct.toFixed(1) + '%'),
                sup ? SUPPRESSED_CELL_LABEL : (item.neutralPct.toFixed(1) + '%'),
                sup ? SUPPRESSED_CELL_LABEL : (item.unfavorablePct.toFixed(1) + '%'),
                sup ? SUPPRESSED_CELL_LABEL : item.mean.toFixed(2),
                sup ? ('Suppressed (n < ' + agg.suppressionThreshold + ')') : 'Reported',
            ].map(escapeCsvCell).join(','));
        });

        DISTRICT_DEMOGRAPHIC_DIMENSIONS.forEach((dim) => {
            const tab = agg.crosstabs && agg.crosstabs[dim.key];
            if (!tab || !Array.isArray(tab.groups)) return;
            tab.groups.forEach((grp) => {
                (grp.items || []).forEach((cellItem) => {
                    const sup = grp.suppressed === true || cellItem.suppressed === true;
                    lines.push([
                        'Demographic Crosstab',
                        tab.label,
                        grp.groupLabel,
                        cellItem.itemId,
                        cellItem.questionText,
                        sup ? SUPPRESSED_CELL_LABEL : String(cellItem.n),
                        sup ? SUPPRESSED_CELL_LABEL : (cellItem.favorablePct.toFixed(1) + '%'),
                        sup ? SUPPRESSED_CELL_LABEL : (cellItem.neutralPct.toFixed(1) + '%'),
                        sup ? SUPPRESSED_CELL_LABEL : (cellItem.unfavorablePct.toFixed(1) + '%'),
                        sup ? SUPPRESSED_CELL_LABEL : cellItem.mean.toFixed(2),
                        sup ? ('Suppressed (n < ' + agg.suppressionThreshold + ')') : 'Reported',
                    ].map(escapeCsvCell).join(','));
                });
            });
        });

        return lines.join('\r\n') + '\r\n';
    }

    /**
     * Generates a zero-script, zero-external-URL printable Board / Principal
     * Summary Report HTML document with FERPA small-cell suppression enforced.
     */
    function buildDistrictBoardSummaryHtml(aggregation, options) {
        const opts = isObject(options) ? options : {};
        const agg = isObject(aggregation) ? aggregation : aggregateDistrictSurveyResponses([], 'family-engagement');
        const reportDate = text(own(opts, 'reportDate'), 40) || new Date().toISOString().slice(0, 10);
        const district = text(own(opts, 'districtName'), 120) || agg.districtName || 'Portland Public Schools';

        const overallRowsHtml = (agg.items || []).map((item) => {
            if (item.suppressed) {
                return '<tr>'
                    + '<td>' + escapeHtml(item.text) + '</td>'
                    + '<td class="num"><span class="badge-sup">' + escapeHtml(SUPPRESSED_CELL_LABEL) + '</span></td>'
                    + '<td class="num"><span class="badge-sup">' + escapeHtml(SUPPRESSED_CELL_LABEL) + '</span></td>'
                    + '<td class="num"><span class="badge-sup">' + escapeHtml(SUPPRESSED_CELL_LABEL) + '</span></td>'
                    + '<td class="num"><span class="badge-sup">' + escapeHtml(SUPPRESSED_CELL_LABEL) + '</span></td>'
                    + '</tr>';
            }
            const barWidth = Math.max(0, Math.min(100, Math.round(item.favorablePct)));
            return '<tr>'
                + '<td>' + escapeHtml(item.text) + '</td>'
                + '<td class="num">' + escapeHtml(String(item.n)) + '</td>'
                + '<td class="num">'
                + '<strong>' + escapeHtml(item.favorablePct.toFixed(1) + '%') + '</strong>'
                + '<div class="bar-track" aria-hidden="true"><div class="bar-fill" style="width:' + barWidth + '%"></div></div>'
                + '</td>'
                + '<td class="num">' + escapeHtml(item.neutralPct.toFixed(1) + '%') + '</td>'
                + '<td class="num">' + escapeHtml(item.mean.toFixed(2)) + ' / 5.00</td>'
                + '</tr>';
        }).join('');

        const crosstabSectionsHtml = DISTRICT_DEMOGRAPHIC_DIMENSIONS.map((dim) => {
            const tab = agg.crosstabs && agg.crosstabs[dim.key];
            if (!tab || !tab.groups || !tab.groups.length) return '';
            const rowsHtml = tab.groups.map((grp) => {
                if (grp.suppressed) {
                    return '<tr>'
                        + '<th scope="row">' + escapeHtml(grp.groupLabel) + '</th>'
                        + '<td class="num"><span class="badge-sup">' + escapeHtml(SUPPRESSED_CELL_LABEL) + '</span></td>'
                        + '<td class="num"><span class="badge-sup">' + escapeHtml(SUPPRESSED_CELL_LABEL) + '</span></td>'
                        + '<td class="num"><span class="badge-sup">' + escapeHtml(SUPPRESSED_CELL_LABEL) + '</span></td>'
                        + '</tr>';
                }
                return '<tr>'
                    + '<th scope="row">' + escapeHtml(grp.groupLabel) + '</th>'
                    + '<td class="num">' + escapeHtml(String(grp.n)) + '</td>'
                    + '<td class="num"><strong>' + escapeHtml(grp.displayFavorable) + '</strong></td>'
                    + '<td class="num">' + escapeHtml(grp.overallMean != null ? grp.overallMean.toFixed(2) + ' / 5.00' : SUPPRESSED_CELL_LABEL) + '</td>'
                    + '</tr>';
            }).join('');
            return '<section class="card">'
                + '<h2>Demographic Crosstab: ' + escapeHtml(tab.label) + '</h2>'
                + '<table><thead><tr>'
                + '<th scope="col">Subgroup</th>'
                + '<th scope="col" class="num">Responses (n)</th>'
                + '<th scope="col" class="num">Avg. Favorable %</th>'
                + '<th scope="col" class="num">Avg. Mean (1–5)</th>'
                + '</tr></thead><tbody>' + rowsHtml + '</tbody></table>'
                + '</section>';
        }).join('');

        const langChipsHtml = (agg.languageParticipation || []).map((lp) => (
            '<span class="lang-chip">' + escapeHtml(lp.label + ' (' + lp.nativeName + '): ' + lp.displayN) + '</span>'
        )).join(' ');

        return '<!DOCTYPE html>\n'
            + '<html lang="en">\n'
            + '<head>\n'
            + '<meta charset="UTF-8">\n'
            + '<meta name="viewport" content="width=device-width, initial-scale=1.0">\n'
            + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; object-src \'none\'; style-src \'unsafe-inline\'; img-src data:; form-action \'none\'; base-uri \'none\';">\n'
            + '<title>Board &amp; Principal Summary — ' + escapeHtml(agg.surveyTitle) + '</title>\n'
            + '<style>\n'
            + '*{box-sizing:border-box;}\n'
            + 'body{margin:0;padding:1.25rem;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#0f172a;background:#f8fafc;line-height:1.45;}\n'
            + '.sheet{max-width:960px;margin:0 auto;}\n'
            + 'header{background:#1e3a8a;color:#fff;padding:1.25rem 1.5rem;border-radius:12px;margin-bottom:1rem;}\n'
            + 'header .kicker{font-size:.75rem;font-weight:800;text-transform:uppercase;letter-spacing:.05em;opacity:.9;}\n'
            + 'header h1{margin:.25rem 0;font-size:1.4rem;}\n'
            + 'header p{margin:0;font-size:.86rem;opacity:.92;}\n'
            + '.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:.75rem;margin-bottom:1rem;}\n'
            + '.kpi{background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:.85rem 1rem;}\n'
            + '.kpi strong{display:block;font-size:1.35rem;color:#1e3a8a;}\n'
            + '.kpi span{font-size:.78rem;color:#475569;font-weight:700;}\n'
            + '.privacy-banner{background:#dcfce7;border:1px solid #86efac;color:#166534;border-radius:10px;padding:.75rem 1rem;margin-bottom:1rem;font-size:.84rem;font-weight:700;}\n'
            + '.card{background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:1rem 1.15rem;margin-bottom:1rem;break-inside:avoid;}\n'
            + '.card h2{margin:0 0 .65rem;font-size:1.05rem;color:#1e3a8a;}\n'
            + 'table{width:100%;border-collapse:collapse;font-size:.86rem;}\n'
            + 'th,td{padding:.55rem .6rem;border-bottom:1px solid #e2e8f0;text-align:left;vertical-align:top;}\n'
            + 'thead th{background:#f1f5f9;color:#334155;font-weight:800;}\n'
            + '.num{text-align:right;white-space:nowrap;}\n'
            + '.bar-track{width:110px;height:7px;background:#e2e8f0;border-radius:999px;margin-left:auto;margin-top:4px;overflow:hidden;}\n'
            + '.bar-fill{height:100%;background:#2563eb;}\n'
            + '.badge-sup{display:inline-block;padding:.15rem .45rem;border-radius:6px;background:#fef3c7;color:#92400e;font-size:.76rem;font-weight:800;border:1px solid #fcd34d;}\n'
            + '.lang-chip{display:inline-block;margin:.2rem .35rem .2rem 0;padding:.25rem .55rem;border-radius:999px;background:#eff6ff;color:#1e3a8a;font-size:.78rem;font-weight:700;border:1px solid #bfdbfe;}\n'
            + 'footer{font-size:.76rem;color:#475569;text-align:center;margin-top:1.25rem;}\n'
            + ':focus-visible{outline:3px solid #2563eb;outline-offset:2px;}\n'
            + '@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important;}}\n'
            + '@media (forced-colors: active){body,header,.kpi,.privacy-banner,.card,.badge-sup,.lang-chip{background:Canvas!important;color:CanvasText!important;border:1px solid CanvasText!important;box-shadow:none!important;forced-color-adjust:auto!important;}:focus-visible{outline:3px solid Highlight!important;outline-offset:2px!important;}}\n'
            + '@media print{body{background:#fff;padding:0;-webkit-print-color-adjust:exact;print-color-adjust:exact;}header{background:#1e3a8a!important;color:#fff!important;}}\n'
            + '</style>\n'
            + '</head>\n'
            + '<body>\n'
            + '<div class="sheet">\n'
            + '<header>\n'
            + '<div class="kicker">' + escapeHtml(district) + ' · Board &amp; Principal Summary Report</div>\n'
            + '<h1>' + escapeHtml(agg.surveyTitle) + '</h1>\n'
            + '<p>Report Date: ' + escapeHtml(reportDate) + ' · Zero-PII Anonymous Aggregation · Offline Zero-Script Artifact</p>\n'
            + '</header>\n'
            + '<div class="privacy-banner">FERPA Privacy Protection Active: All demographic cells with fewer than ' + escapeHtml(String(agg.suppressionThreshold)) + ' responses are automatically suppressed (' + escapeHtml(SUPPRESSED_CELL_LABEL) + '). Zero student names, IDs, or personal identifiers are stored.</div>\n'
            + '<div class="kpis">\n'
            + '<div class="kpi"><strong>' + escapeHtml(agg.displayTotalResponses) + '</strong><span>Anonymous Responses</span></div>\n'
            + '<div class="kpi"><strong>' + escapeHtml(agg.overallFavorablePct != null ? agg.overallFavorablePct.toFixed(1) + '%' : SUPPRESSED_CELL_LABEL) + '</strong><span>Overall Favorable (Agree / Strongly Agree)</span></div>\n'
            + '<div class="kpi"><strong>' + escapeHtml(agg.overallMean != null ? agg.overallMean.toFixed(2) + ' / 5.00' : SUPPRESSED_CELL_LABEL) + '</strong><span>Overall Mean Score</span></div>\n'
            + '<div class="kpi"><strong>' + escapeHtml(String(agg.suppressedSubgroupCount)) + '</strong><span>Subgroups Privacy-Suppressed (n &lt; ' + escapeHtml(String(agg.suppressionThreshold)) + ')</span></div>\n'
            + '</div>\n'
            + '<section class="card">\n'
            + '<h2>Overall Question Summary</h2>\n'
            + '<table><thead><tr>'
            + '<th scope="col">Survey Question</th>'
            + '<th scope="col" class="num">n</th>'
            + '<th scope="col" class="num">Favorable %</th>'
            + '<th scope="col" class="num">Neutral %</th>'
            + '<th scope="col" class="num">Mean</th>'
            + '</tr></thead><tbody>' + overallRowsHtml + '</tbody></table>\n'
            + '</section>\n'
            + '<section class="card">\n'
            + '<h2>Survey Response Languages Represented</h2>\n'
            + '<div>' + (langChipsHtml || '<span class="badge-sup">No responses loaded</span>') + '</div>\n'
            + '</section>\n'
            + crosstabSectionsHtml + '\n'
            + '<footer>Generated offline by AlloFlow Multilingual District Family &amp; Climate Survey Engine · Zero external network calls · Zero scripts</footer>\n'
            + '</div>\n'
            + '</body>\n'
            + '</html>\n';
    }

    const DistrictFamilySurvey = Object.freeze({
        SCHEMA_VERSION: DISTRICT_SURVEY_SCHEMA_VERSION,
        SMALL_CELL_SUPPRESSION_THRESHOLD: SMALL_CELL_SUPPRESSION_THRESHOLD,
        SUPPRESSED_CELL_LABEL: SUPPRESSED_CELL_LABEL,
        LANGUAGES: PPS_SURVEY_LANGUAGES,
        LANGUAGE_CODES: PPS_LANGUAGE_CODES,
        LIKERT_VALUES: DISTRICT_LIKERT_VALUES,
        LIKERT_LABELS: DISTRICT_LIKERT_LABELS,
        UI_STRINGS: DISTRICT_UI_STRINGS,
        DEMOGRAPHIC_DIMENSIONS: DISTRICT_DEMOGRAPHIC_DIMENSIONS,
        TEMPLATES: DISTRICT_SURVEY_TEMPLATES,
        normalizeLang: normalizeDistrictLang,
        localizedValue: localizedValue,
        cloneTemplate: cloneDistrictSurveyTemplate,
        fromTemplate: fromDistrictSurveyTemplate,
        escapeHtml: escapeHtml,
        escapeCsvCell: escapeCsvCell,
        buildSurveyHtml: buildDistrictSurveyHtml,
        parseAnonymousPayload: parseAnonymousSurveyPayload,
        generateSamplePpsCohort: generateSamplePpsCohort,
        aggregateResponses: aggregateDistrictSurveyResponses,
        buildCrosstabCsv: buildDemographicCrosstabCsv,
        buildBoardSummaryHtml: buildDistrictBoardSummaryHtml,
    });

    (function injectSurveySchemaA11yCss() {
        try {
            if (typeof document === 'undefined') return;
            var host = document.head || document.documentElement;
            if (!host || typeof host.appendChild !== 'function' || document.getElementById('allo-survey-schema-a11y-css')) return;
            var st = document.createElement('style');
            st.id = 'allo-survey-schema-a11y-css';
            st.textContent = [
                '[data-allo-survey] :is(button, a, input, select, textarea, [tabindex]):focus-visible { outline: 3px solid #2563eb; outline-offset: 2px; }',
                '@media (prefers-reduced-motion: reduce) { [data-allo-survey], [data-allo-survey] * { animation: none !important; transition: none !important; scroll-behavior: auto !important; } }',
                '@media (forced-colors: active) { [data-allo-survey] { background: Canvas !important; color: CanvasText !important; border: 1px solid CanvasText !important; forced-color-adjust: auto !important; } [data-allo-survey] :is(button, a, input, select, textarea, [tabindex]):focus-visible { outline: 3px solid Highlight !important; outline-offset: 2px !important; } [data-allo-survey] :is(button[aria-pressed="true"], [role="tab"][aria-selected="true"]) { background: Highlight !important; color: HighlightText !important; border-color: Highlight !important; forced-color-adjust: none !important; } }'
            ].join('\n');
            host.appendChild(st);
        } catch (_) {}
    })();

    return Object.freeze({
        VERSION,
        TYPES,
        RESEARCH_MIN_STEPS,
        RESEARCH_MAX_STEPS,
        RESEARCH_MIN_ITEMS,
        MAILBOX_MAX_ACTIVITIES,
        MAILBOX_MAX_SURVEY_ITEMS,
        normalizeItem,
        normalizeInstrument,
        researchValidity,
        fromResearchSuite,
        toResearchSuite,
        fromQuizItems,
        toQuizItems,
        fromMailboxActivity,
        toMailboxActivities,
        PPS_SURVEY_LANGUAGES,
        DISTRICT_SURVEY_TEMPLATES,
        SMALL_CELL_SUPPRESSION_THRESHOLD,
        SUPPRESSED_CELL_LABEL,
        fromDistrictSurveyTemplate,
        buildDistrictSurveyHtml,
        parseAnonymousSurveyPayload,
        generateSamplePpsCohort,
        aggregateDistrictSurveyResponses,
        buildDemographicCrosstabCsv,
        buildDistrictBoardSummaryHtml,
        escapeCsvCell,
        DistrictFamilySurvey
    });
});
