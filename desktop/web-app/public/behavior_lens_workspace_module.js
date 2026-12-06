// behavior_lens_workspace_module.js
// Pure student-workspace lifecycle helpers for BehaviorLens.
(function () {
    if (typeof window === 'undefined') return;
    window.AlloModules = window.AlloModules || {};
    if (window.AlloModules.BehaviorLensWorkspace) return;

    function createHydrationGuard() {
        var generation = 0;
        var identity = null;
        return {
            begin: function (nextIdentity) {
                var previousIdentity = identity;
                identity = nextIdentity;
                generation += 1;
                return {
                    identity: nextIdentity,
                    generation: generation,
                    changed: previousIdentity !== null && previousIdentity !== nextIdentity
                };
            },
            isCurrent: function (token) {
                return !!token && token.generation === generation && token.identity === identity;
            }
        };
    }

    function emptyStudentProfile() {
        return {
            interests: '', strengths: '', triggers: '',
            goals: '', accommodations: '', notes: ''
        };
    }

    function normalizeWorkspace(data) {
        var source = data && typeof data === 'object' && !Array.isArray(data) ? data : {};
        var profile = source.studentProfile && typeof source.studentProfile === 'object' && !Array.isArray(source.studentProfile)
            ? source.studentProfile : {};
        var normalizedBehaviors = normalizeTargetBehaviors(source.targetBehaviors, source.abcEntries);
        var normalizedAbc = normalizeAbcEntries(source.abcEntries, { targetBehaviors: normalizedBehaviors });
        var normalizedObservations = normalizeObservationSessions(source.observationSessions, { targetBehaviors: normalizedBehaviors });
        var toolStateReport = { dropped: [] };
        return {
            version: WORKSPACE_VERSION,
            isPracticeMode: source.isPracticeMode === true,
            practiceScenarioName: boundedText(source.practiceScenarioName, 240),
            practiceReturnStudent: boundedText(source.practiceReturnStudent, 240),
            abcEntries: normalizedAbc.items,
            observationSessions: normalizedObservations.items,
            sessionNotes: Array.isArray(source.sessionNotes) ? (sanitizeJsonValue(source.sessionNotes.slice(0, 2000), { maxBytes: 512 * 1024, maxArrayLength: 2000 }) || []) : [],
            teamNotes: Array.isArray(source.teamNotes) ? (sanitizeJsonValue(source.teamNotes.slice(0, 2000), { maxBytes: 512 * 1024, maxArrayLength: 2000 }) || []) : [],
            studentProfile: Object.assign(emptyStudentProfile(), sanitizeJsonObject(profile, 64 * 1024)),
            sessionHistory: Array.isArray(source.sessionHistory) ? (sanitizeJsonValue(source.sessionHistory.slice(0, 2000), { maxBytes: 512 * 1024, maxArrayLength: 2000 }) || []) : [],
            designPhases: Array.isArray(source.designPhases) ? (sanitizeJsonValue(source.designPhases.slice(0, 100), { maxBytes: 64 * 1024 }) || []) : [],
            activityRegistry: sanitizeJsonObject(source.activityRegistry, 256 * 1024),
            activeDesign: sanitizeJsonValue(source.activeDesign, { maxBytes: 64 * 1024 }),
            workflowTrack: boundedText(source.workflowTrack, 100) || null,
            workflowSubSteps: sanitizeJsonObject(source.workflowSubSteps, 128 * 1024),
            graphExport: sanitizeJsonValue(source.graphExport, { maxBytes: 128 * 1024 }),
            effectSizeResults: sanitizeJsonValue(source.effectSizeResults, { maxBytes: 128 * 1024 }),
            aiAnalysis: sanitizeJsonValue(source.aiAnalysis, { maxBytes: 256 * 1024 }),
            fullSummary: boundedText(source.fullSummary, 50000),
            dismissedAlerts: normalizeStringArray(source.dismissedAlerts, 5000, 160),
            visitedPanels: normalizeStringArray(source.visitedPanels, 5000, 160),
            favorites: Array.isArray(source.favorites) ? normalizeStringArray(source.favorites, 100, 160) : null,
            userRole: boundedText(source.userRole, 80) || null,
            targetBehaviors: normalizedBehaviors,
            toolState: normalizeToolState(source.toolState, toolStateReport),
            deletedAbcEntries: normalizeDeletedAbcEntries(source.deletedAbcEntries, normalizedBehaviors),
            auditLog: normalizeAuditLog(source.auditLog),
            workflowDiagnostics: normalizeWorkflowDiagnostics(source.workflowDiagnostics),
            normalizationReport: {
                abcEntries: normalizedAbc.report,
                observationSessions: normalizedObservations.report,
                toolState: toolStateReport
            },
            savedAt: normalizeIsoTimestamp(source.savedAt),
            revision: workspaceRevision(source)
        };
    }

    function hasWorkspaceData(data) {
        return !!(data && typeof data === 'object' && (
            Array.isArray(data.abcEntries) || Array.isArray(data.observationSessions) ||
            Array.isArray(data.sessionHistory) || Array.isArray(data.sessionNotes) ||
            Array.isArray(data.teamNotes) || !!data.studentProfile
        ));
    }

    function parseStoredArray(value) {
        if (!value) return [];
        var parsed = JSON.parse(value, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
        return Array.isArray(parsed) ? parsed : [];
    }

    function parseDirtyMarker(value) {
        if (!value) return null;
        var parsed;
        try { parsed = JSON.parse(value, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (_) { return null; }
        if (!parsed || typeof parsed !== 'object' || parsed.pending !== true) return null;
        return {
            pending: true,
            revision: normalizeRevision(parsed.revision),
            savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : null,
            snapshotId: typeof parsed.snapshotId === 'string' ? parsed.snapshotId : null
        };
    }

    function sameWorkspaceEdit(left, right) {
        if (!left || !right) return false;
        var leftSnapshotId = typeof left.snapshotId === 'string' && left.snapshotId ? left.snapshotId : null;
        var rightSnapshotId = typeof right.snapshotId === 'string' && right.snapshotId ? right.snapshotId : null;
        if (leftSnapshotId || rightSnapshotId) {
            return !!leftSnapshotId && leftSnapshotId === rightSnapshotId;
        }
        return (left.savedAt || null) === (right.savedAt || null);
    }

    // Same saved data, ignoring when and by which tab it was written. A tab that only
    // opened a student re-saved it under a new snapshot id, and the other tab took that
    // for a conflicting edit (its later saves went to a side draft).
    function stableStringify(value) {
        if (value === null || typeof value !== 'object') return JSON.stringify(value === undefined ? null : value);
        if (Array.isArray(value)) return '[' + value.map(stableStringify).join(',') + ']';
        return '{' + Object.keys(value).sort().filter(function (key) { return value[key] !== undefined; }).map(function (key) {
            return JSON.stringify(key) + ':' + stableStringify(value[key]);
        }).join(',') + '}';
    }
    // Visit times and diagnostics change when a tool is opened, not when data does.
    var VOLATILE_WORKSPACE_KEYS = { snapshotId: true, savedAt: true, revision: true, activityRegistry: true, workflowDiagnostics: true };
    function sameWorkspaceContent(left, right) {
        if (!left || !right || typeof left !== 'object' || typeof right !== 'object') return false;
        var strip = function (workspace) {
            var out = {};
            Object.keys(workspace).forEach(function (key) { if (!VOLATILE_WORKSPACE_KEYS[key]) out[key] = workspace[key]; });
            return out;
        };
        try { return stableStringify(strip(left)) === stableStringify(strip(right)); } catch (_) { return false; }
    }

    function sameWorkspaceSnapshot(left, right) {
        return sameWorkspaceEdit(left, right) &&
            workspaceRevision(left) === workspaceRevision(right);
    }

    function findLatestTabDraft(storage, prefix) {
        if (!storage || !prefix || typeof storage.getItem !== 'function' ||
            typeof storage.key !== 'function' || typeof storage.length !== 'number') return null;
        var latest = null;
        for (var index = 0; index < storage.length; index += 1) {
            var key = storage.key(index);
            if (!key || key.indexOf(prefix) !== 0) continue;
            try {
                var parsed = JSON.parse(storage.getItem(key), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
                if (!hasWorkspaceData(parsed)) continue;
                var timestamp = Date.parse(parsed.savedAt || '') || 0;
                if (!latest || timestamp >= latest.timestamp) {
                    latest = { key: key, workspace: parsed, timestamp: timestamp };
                }
            } catch (_) {}
        }
        return latest;
    }

    var WORKSPACE_VERSION = 4;
    var LOCAL_STORAGE_SAFETY_BYTES = 4 * 1024 * 1024;
    var WORKSPACE_WARNING_BYTES = 2 * 1024 * 1024;
    var LOCAL_WORKSPACE_SAVE_DELAY_MS = 300;
    var COLLECTION_DEFAULT_PAGE_SIZE = 50;
    var COLLECTION_MAX_PAGE_SIZE = 100;
    // A full backup must load back: at 4 MB, a 5,000-entry student's own backup was refused.
    var MAX_WORKSPACE_IMPORT_BYTES = 16 * 1024 * 1024;
    var MAX_SHARED_WORKSPACE_IMPORT_BYTES = 1024 * 1024;
    var WORKSPACE_ARRAY_LIMITS = {
        abcEntries: 5000,
        observationSessions: 1000,
        sessionNotes: 500,
        teamNotes: 500,
        sessionHistory: 1000,
        designPhases: 100,
        favorites: 100,
        dismissedAlerts: 5000,
        visitedPanels: 5000,
        targetBehaviors: 100,
        deletedAbcEntries: 250,
        auditLog: 1000,
        workflowDiagnostics: 1000
    };
    var MAX_TARGET_BEHAVIORS = 100;
    var MAX_DELETED_ABC_ENTRIES = 250;
    var MAX_AUDIT_EVENTS = 1000;
    var MAX_WORKFLOW_DIAGNOSTICS = 1000;
    var MAX_TOOL_STATE_BYTES = 2 * 1024 * 1024;
    var MAX_TOOL_STATE_ARRAY = 10000;
    var MAX_TOOL_STATE_STRING = 100000;

    function paginateCollection(items, requestedPageIndex, requestedPageSize, options) {
        options = options || {};
        var collection = Array.isArray(items) ? items : [];
        var configuredMaximum = Math.floor(Number(options.maxPageSize));
        var maxPageSize = Number.isFinite(configuredMaximum) && configuredMaximum > 0
            ? configuredMaximum : COLLECTION_MAX_PAGE_SIZE;
        var configuredDefault = Math.floor(Number(options.defaultPageSize));
        var defaultPageSize = Number.isFinite(configuredDefault) && configuredDefault > 0
            ? Math.min(configuredDefault, maxPageSize)
            : Math.min(COLLECTION_DEFAULT_PAGE_SIZE, maxPageSize);
        var numericPageSize = Math.floor(Number(requestedPageSize));
        var pageSize = Number.isFinite(numericPageSize) && numericPageSize > 0
            ? Math.min(numericPageSize, maxPageSize) : defaultPageSize;
        var totalItems = collection.length;
        var pageCount = Math.max(1, Math.ceil(totalItems / pageSize));
        var numericPageIndex = Math.floor(Number(requestedPageIndex));
        var pageIndex = Number.isFinite(numericPageIndex) && numericPageIndex >= 0
            ? Math.min(numericPageIndex, pageCount - 1) : 0;
        var startOffset = totalItems > 0 ? pageIndex * pageSize : 0;
        var endOffset = Math.min(startOffset + pageSize, totalItems);
        return {
            items: collection.slice(startOffset, endOffset),
            totalItems: totalItems,
            pageIndex: pageIndex,
            pageNumber: pageIndex + 1,
            pageSize: pageSize,
            pageCount: pageCount,
            startIndex: totalItems > 0 ? startOffset + 1 : 0,
            endIndex: endOffset,
            hasPrevious: pageIndex > 0,
            hasNext: pageIndex < pageCount - 1
        };
    }

    function boundedText(value, maxLength) {
        if (value == null) return '';
        var text = String(value).replace(/\u0000/g, '').trim();
        var limit = Math.max(0, Number(maxLength) || 0);
        return limit ? text.slice(0, limit) : text;
    }

    function normalizeStringArray(values, maximumItems, maximumLength) {
        if (!Array.isArray(values)) return [];
        var seen = Object.create(null);
        var result = [];
        values.slice(0, maximumItems || values.length).forEach(function (value) {
            var text = boundedText(value, maximumLength || 200);
            if (!text || seen[text]) return;
            seen[text] = true;
            result.push(text);
        });
        return result;
    }

    function normalizeToken(value) {
        var text = boundedText(value, 500).toLowerCase();
        if (text.normalize) text = text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').normalize('NFC');
        return text.replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/\s+/g, ' ');
    }

    function stableHash(value) {
        var text;
        try { text = typeof value === 'string' ? value : JSON.stringify(value); }
        catch (_) { text = String(value == null ? '' : value); }
        var hash = 2166136261;
        for (var index = 0; index < text.length; index += 1) {
            hash ^= text.charCodeAt(index);
            hash = Math.imul(hash, 16777619);
        }
        return ('00000000' + (hash >>> 0).toString(16)).slice(-8);
    }

    function canonicalBehaviorId(label) {
        var token = normalizeToken(label);
        var slug = token.replace(/\s+/g, '-').slice(0, 40) || 'unclassified';
        return 'behavior-' + slug + '-' + stableHash(token).slice(0, 6);
    }

    function normalizeIsoTimestamp(value) {
        if (typeof value !== 'string' && typeof value !== 'number' && !(value instanceof Date)) return null;
        var date = value instanceof Date ? new Date(value.getTime()) : new Date(value);
        return Number.isFinite(date.getTime()) ? date.toISOString() : null;
    }

    function normalizeTimezoneOffset(value) {
        if (value == null || (typeof value !== 'number' && typeof value !== 'string') || String(value).trim() === '') return null;
        var numeric = Number(value);
        return Number.isFinite(numeric) && numeric >= -840 && numeric <= 840 ? Math.round(numeric) : null;
    }

    function localDayKey(value, timezoneOffset) {
        var iso = normalizeIsoTimestamp(value);
        if (!iso) return null;
        var date = new Date(iso);
        var offset = normalizeTimezoneOffset(timezoneOffset);
        if (offset == null) {
            var year = date.getFullYear();
            var month = String(date.getMonth() + 1).padStart(2, '0');
            var day = String(date.getDate()).padStart(2, '0');
            return year + '-' + month + '-' + day;
        }
        var shifted = new Date(date.getTime() - offset * 60000);
        return shifted.getUTCFullYear() + '-' + String(shifted.getUTCMonth() + 1).padStart(2, '0') + '-' + String(shifted.getUTCDate()).padStart(2, '0');
    }

    function parseLocalDateBoundary(value, endExclusive) {
        var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ''));
        if (!match) return null;
        var date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
        if (!Number.isFinite(date.getTime()) || date.getFullYear() !== Number(match[1]) || date.getMonth() !== Number(match[2]) - 1 || date.getDate() !== Number(match[3])) return null;
        if (endExclusive) date.setDate(date.getDate() + 1);
        return date;
    }

    function normalizeTargetBehavior(value, index) {
        var source = value && typeof value === 'object' && !Array.isArray(value) ? value : { label: value };
        var label = boundedText(source.label || source.name, 240);
        if (!label) return null;
        var id = boundedText(source.id, 120) || canonicalBehaviorId(label);
        return {
            id: id,
            label: label,
            operationalDefinition: boundedText(source.operationalDefinition || source.definition, 4000),
            aliases: normalizeStringArray(source.aliases, 50, 240),
            active: source.active !== false,
            measurement: boundedText(source.measurement, 120) || null,
            createdAt: normalizeIsoTimestamp(source.createdAt),
            updatedAt: normalizeIsoTimestamp(source.updatedAt),
            order: strictFiniteNumber(source.order) !== null ? strictFiniteNumber(source.order) : index
        };
    }

    function normalizeTargetBehaviors(values, entries) {
        var result = [];
        var seenIds = Object.create(null);
        var seenLabels = Object.create(null);
        var seenAliases = Object.create(null);
        function add(value, fromEntry) {
            if (result.length >= MAX_TARGET_BEHAVIORS) return;
            var normalized = normalizeTargetBehavior(value, result.length);
            if (!normalized) return;
            var key = normalizeToken(normalized.label);
            if (seenIds[normalized.id] || seenLabels[key]) return;
            // A label that is another target's alias is that target: "bolted" (an alias of
            // Elopement) came back as its own target on every reload and was counted apart. A
            // target someone defined (with a definition or aliases of its own) is kept.
            if (seenAliases[key] && (fromEntry || (!normalized.operationalDefinition && !normalized.aliases.length))) return;
            seenIds[normalized.id] = true;
            seenLabels[key] = true;
            normalized.aliases.forEach(function (alias) { var token = normalizeToken(alias); if (token) seenAliases[token] = true; });
            result.push(normalized);
        }
        (Array.isArray(values) ? values : []).slice(0, MAX_TARGET_BEHAVIORS).forEach(function (value) { add(value, false); });
        (Array.isArray(entries) ? entries : []).slice(0, 5000).forEach(function (entry) {
            if (!entry || typeof entry !== 'object') return;
            var label = boundedText(entry.behavior, 240);
            if (label) add({ id: boundedText(entry.behaviorId, 120) || canonicalBehaviorId(label), label: label }, true);
        });
        return result;
    }

    function buildBehaviorLookup(targetBehaviors) {
        var byId = Object.create(null);
        var byToken = Object.create(null);
        (Array.isArray(targetBehaviors) ? targetBehaviors : []).forEach(function (behavior) {
            if (!behavior || !behavior.id) return;
            byId[behavior.id] = behavior;
            [behavior.label].concat(behavior.aliases || []).forEach(function (label) {
                var token = normalizeToken(label);
                if (token && !byToken[token]) byToken[token] = behavior;
            });
        });
        return { byId: byId, byToken: byToken };
    }

    // Built once per targets list (state lists are replaced, never changed in place). It was
    // rebuilt for every entry: with 40 free-text targets, opening the Overview on 3,000 entries
    // took over a second.
    var behaviorLookupCache = typeof WeakMap === 'function' ? new WeakMap() : null;
    function behaviorLookupFor(targetBehaviors) {
        if (!behaviorLookupCache || !Array.isArray(targetBehaviors)) return buildBehaviorLookup(targetBehaviors);
        var cached = behaviorLookupCache.get(targetBehaviors);
        if (!cached) { cached = buildBehaviorLookup(targetBehaviors); behaviorLookupCache.set(targetBehaviors, cached); }
        return cached;
    }

    function resolveCanonicalBehavior(value, targetBehaviors) {
        var entry = value && typeof value === 'object' ? value : { behavior: value };
        var label = boundedText(entry.behavior || entry.label, 240);
        var lookup = behaviorLookupFor(targetBehaviors);
        var behavior = entry.behaviorId && lookup.byId[entry.behaviorId]
            ? lookup.byId[entry.behaviorId] : lookup.byToken[normalizeToken(label)];
        if (behavior) return { id: behavior.id, label: behavior.label, defined: true };
        return { id: boundedText(entry.behaviorId, 120) || canonicalBehaviorId(label), label: label || 'Unclassified', defined: false };
    }

    function strictFiniteNumber(value) {
        if (value == null || typeof value === 'boolean' || typeof value === 'object') return null;
        if (typeof value === 'string' && !value.trim()) return null;
        var numeric = Number(value);
        return Number.isFinite(numeric) ? numeric : null;
    }

    function normalizeIntensity(value) {
        var numeric = strictFiniteNumber(value);
        return numeric !== null && numeric >= 1 && numeric <= 5 ? numeric : null;
    }

    function normalizeDurationSeconds(value) {
        var numeric = strictFiniteNumber(value);
        return numeric !== null && numeric >= 0 && numeric <= 86400 ? numeric : null;
    }

    function sanitizeJsonValue(value, options, depth) {
        options = options || {};
        depth = depth || 0;
        if (depth > (options.maxDepth || 8)) return null;
        var output;
        if (value == null || typeof value === 'boolean') output = value;
        else if (typeof value === 'number') output = Number.isFinite(value) ? value : null;
        else if (typeof value === 'string') output = value.slice(0, options.maxStringLength || 20000);
        else if (Array.isArray(value)) {
            output = value.slice(0, options.maxArrayLength || 1000).map(function (item) {
                return sanitizeJsonValue(item, options, depth + 1);
            });
        } else if (typeof value !== 'object') {
            return null;
        } else {
            output = {};
            Object.keys(value).slice(0, options.maxObjectKeys || 500).forEach(function (key) {
                if (key === '__proto__' || key === 'prototype' || key === 'constructor') return;
                output[key] = sanitizeJsonValue(value[key], options, depth + 1);
            });
        }
        if (options.maxBytes && depth === 0) {
            try { if (utf8ByteLength(JSON.stringify(output)) > options.maxBytes) return null; }
            catch (_) { return null; }
        }
        return output;
    }

    function sanitizeJsonObject(value, maxBytes) {
        if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
        var normalized = sanitizeJsonValue(value, { maxBytes: maxBytes || 128 * 1024 });
        return normalized && typeof normalized === 'object' && !Array.isArray(normalized) ? normalized : {};
    }

    function normalizeAbcEntry(value, options) {
        options = options || {};
        if (!value || typeof value !== 'object' || Array.isArray(value)) return { ok: false, entry: null, issues: ['invalid-record'] };
        var issues = [];
        var antecedent = boundedText(value.antecedent, 4000);
        var behaviorText = boundedText(value.behavior, 4000);
        var consequence = boundedText(value.consequence, 4000);
        if (!antecedent) issues.push('missing-antecedent');
        if (!behaviorText) issues.push('missing-behavior');
        if (!consequence) issues.push('missing-consequence');
        var occurredAt = normalizeIsoTimestamp(value.occurredAt || value.timestamp || value.date);
        if (!occurredAt) issues.push('invalid-timestamp');
        var intensity = normalizeIntensity(value.intensity);
        if (value.intensity != null && value.intensity !== '' && intensity == null) issues.push('invalid-intensity');
        if (intensity == null) issues.push('missing-intensity');
        var timezoneOffset = normalizeTimezoneOffset(value.timezoneOffset);
        var behavior = resolveCanonicalBehavior({ behavior: behaviorText, behaviorId: value.behaviorId }, options.targetBehaviors);
        var seed = [occurredAt || '', antecedent, behaviorText, consequence, options.index || 0].join('|');
        return {
            ok: true,
            issues: issues,
            entry: {
                id: boundedText(value.id, 160) || 'abc-' + stableHash(seed),
                timestamp: occurredAt,
                occurredAt: occurredAt,
                recordedAt: normalizeIsoTimestamp(value.recordedAt) || occurredAt,
                timezoneOffset: timezoneOffset,
                localDate: occurredAt ? (timezoneOffset == null && parseLocalDateBoundary(value.localDate) ? value.localDate : localDayKey(occurredAt, timezoneOffset)) : null,
                antecedent: antecedent,
                antecedentId: boundedText(value.antecedentId, 120) || (antecedent ? 'antecedent-' + stableHash(normalizeToken(antecedent)) : null),
                behavior: behaviorText,
                behaviorId: behavior.id,
                consequence: consequence,
                consequenceId: boundedText(value.consequenceId, 120) || (consequence ? 'consequence-' + stableHash(normalizeToken(consequence)) : null),
                setting: boundedText(value.setting, 2000),
                intensity: intensity,
                duration: normalizeDurationSeconds(value.duration),
                phase: boundedText(value.phase, 120) || null,
                notes: boundedText(value.notes, 10000),
                observer: boundedText(value.observer, 240),
                source: boundedText(value.source, 80).toLowerCase() || 'unknown',
                observationSessionId: boundedText(value.observationSessionId, 160) || null,
                student: boundedText(value.student, 240) || null,
                function: boundedText(value.function, 120) || null,
                tags: normalizeStringArray(value.tags, 50, 160),
                metadata: sanitizeJsonObject(value.metadata, 32 * 1024)
            }
        };
    }

    function normalizeAbcEntries(values, options) {
        var items = [];
        var issueCounts = Object.create(null);
        var dropped = 0;
        (Array.isArray(values) ? values : []).forEach(function (value, index) {
            var result = normalizeAbcEntry(value, Object.assign({}, options || {}, { index: index }));
            if (!result.ok || !result.entry) { dropped += 1; return; }
            result.issues.forEach(function (issue) { issueCounts[issue] = (issueCounts[issue] || 0) + 1; });
            items.push(result.entry);
        });
        return { items: items, report: { inputCount: Array.isArray(values) ? values.length : 0, outputCount: items.length, droppedCount: dropped, issueCounts: issueCounts } };
    }

    function normalizeObservationSession(value, options) {
        options = options || {};
        if (!value || typeof value !== 'object' || Array.isArray(value)) return { ok: false, session: null, issues: ['invalid-record'] };
        var issues = [];
        var occurredAt = normalizeIsoTimestamp(value.occurredAt || value.timestamp || value.date);
        if (!occurredAt) issues.push('invalid-timestamp');
        var timezoneOffset = normalizeTimezoneOffset(value.timezoneOffset);
        var behavior = resolveCanonicalBehavior({ behavior: value.behavior || value.targetBehavior, behaviorId: value.behaviorId }, options.targetBehaviors);
        var duration = normalizeDurationSeconds(value.duration);
        if (duration == null) issues.push('missing-duration');
        var seed = [occurredAt || '', value.method || '', duration || '', options.index || 0].join('|');
        return {
            ok: true,
            issues: issues,
            session: {
                id: boundedText(value.id, 160) || 'obs-' + stableHash(seed),
                timestamp: occurredAt,
                occurredAt: occurredAt,
                recordedAt: normalizeIsoTimestamp(value.recordedAt) || occurredAt,
                timezoneOffset: timezoneOffset,
                localDate: occurredAt ? (timezoneOffset == null && parseLocalDateBoundary(value.localDate) ? value.localDate : localDayKey(occurredAt, timezoneOffset)) : null,
                method: boundedText(value.method, 80).toLowerCase() || 'unknown',
                duration: duration,
                behavior: boundedText(value.behavior || value.targetBehavior, 4000),
                behaviorId: (value.behaviorId || boundedText(value.behavior || value.targetBehavior, 4000)) ? behavior.id : null,
                phase: boundedText(value.phase, 120) || null,
                observer: boundedText(value.observer, 240),
                source: boundedText(value.source, 80).toLowerCase() || 'unknown',
                notes: boundedText(value.notes, 10000),
                data: sanitizeJsonObject(value.data, 128 * 1024)
            }
        };
    }

    function normalizeObservationSessions(values, options) {
        var items = [];
        var issueCounts = Object.create(null);
        var dropped = 0;
        (Array.isArray(values) ? values : []).forEach(function (value, index) {
            var result = normalizeObservationSession(value, Object.assign({}, options || {}, { index: index }));
            if (!result.ok || !result.session) { dropped += 1; return; }
            result.issues.forEach(function (issue) { issueCounts[issue] = (issueCounts[issue] || 0) + 1; });
            items.push(result.session);
        });
        return { items: items, report: { inputCount: Array.isArray(values) ? values.length : 0, outputCount: items.length, droppedCount: dropped, issueCounts: issueCounts } };
    }

    // Saved tool data, tool by tool. It was sanitized as one object: over 512 KB the whole
    // object came back {}, so every tool's saved work for the student was dropped on the
    // next load (and the next save made that permanent), and lists over 1,000 items or
    // texts over 20,000 characters were cut without a word. Each tool is now kept or left
    // out on its own, largest first, and what was left out is reported.
    function normalizeToolState(value, report) {
        if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
        var sized = [];
        Object.keys(value).slice(0, 500).forEach(function (key) {
            if (key === '__proto__' || key === 'prototype' || key === 'constructor') return;
            var item = sanitizeJsonValue(value[key], { maxArrayLength: MAX_TOOL_STATE_ARRAY, maxStringLength: MAX_TOOL_STATE_STRING });
            var bytes;
            try { bytes = utf8ByteLength(JSON.stringify(item === undefined ? null : item)) + utf8ByteLength(key) + 4; } catch (_) { return; }
            sized.push({ key: key, item: item, bytes: bytes, dropped: false });
        });
        var total = sized.reduce(function (sum, entry) { return sum + entry.bytes; }, 2);
        var dropped = [];
        sized.slice().sort(function (a, b) { return b.bytes - a.bytes; }).forEach(function (entry) {
            if (total <= MAX_TOOL_STATE_BYTES) return;
            entry.dropped = true; dropped.push(entry.key); total -= entry.bytes;
        });
        var result = {};
        sized.forEach(function (entry) { if (!entry.dropped) result[entry.key] = entry.item; });
        if (report && typeof report === 'object') report.dropped = dropped;
        return result;
    }

    function normalizeDeletedAbcEntries(values, targetBehaviors) {
        var result = [];
        (Array.isArray(values) ? values : []).slice(0, MAX_DELETED_ABC_ENTRIES).forEach(function (item, index) {
            var source = item && item.entry ? item : { entry: item };
            var normalized = normalizeAbcEntry(source.entry, { targetBehaviors: targetBehaviors, index: index });
            if (!normalized.ok || !normalized.entry) return;
            result.push({
                entry: normalized.entry,
                deletedAt: normalizeIsoTimestamp(source.deletedAt) || normalized.entry.recordedAt,
                deletedBy: boundedText(source.deletedBy, 240),
                reason: boundedText(source.reason, 500),
                auditId: boundedText(source.auditId, 160) || null
            });
        });
        return result;
    }

    function normalizeAuditLog(values) {
        var result = [];
        (Array.isArray(values) ? values : []).slice(0, MAX_AUDIT_EVENTS).forEach(function (event, index) {
            if (!event || typeof event !== 'object' || Array.isArray(event)) return;
            var timestamp = normalizeIsoTimestamp(event.timestamp);
            var action = boundedText(event.action, 80);
            if (!timestamp || !action) return;
            result.push({
                id: boundedText(event.id, 160) || 'audit-' + stableHash(timestamp + '|' + action + '|' + index),
                timestamp: timestamp,
                action: action,
                entityType: boundedText(event.entityType, 80) || 'workspace',
                entityId: boundedText(event.entityId, 160) || null,
                actor: boundedText(event.actor, 240),
                summary: boundedText(event.summary, 1000),
                metadata: sanitizeJsonObject(event.metadata, 16 * 1024)
            });
        });
        return result;
    }

    function normalizeWorkflowDiagnostics(values) {
        var result = [];
        (Array.isArray(values) ? values : []).slice(0, MAX_WORKFLOW_DIAGNOSTICS).forEach(function (event, index) {
            if (!event || typeof event !== 'object' || Array.isArray(event)) return;
            var timestamp = normalizeIsoTimestamp(event.timestamp);
            var action = boundedText(event.action, 80);
            if (!timestamp || !action) return;
            result.push({
                id: boundedText(event.id, 160) || 'diagnostic-' + stableHash(timestamp + '|' + action + '|' + index),
                timestamp: timestamp,
                action: action,
                toolId: boundedText(event.toolId, 120) || null,
                durationMs: (function () { var dMs = strictFiniteNumber(event.durationMs); return dMs !== null && dMs >= 0 ? Math.round(dMs) : null; })(),
                outcome: boundedText(event.outcome, 80) || null
            });
        });
        return result;
    }

    function summarizeIntensity(entries) {
        var distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        var sum = 0;
        var ratedCount = 0;
        var totalCount = Array.isArray(entries) ? entries.length : 0;
        (Array.isArray(entries) ? entries : []).forEach(function (entry) {
            var value = normalizeIntensity(entry && entry.intensity);
            if (value == null) return;
            sum += value;
            ratedCount += 1;
            distribution[Math.round(value)] += 1;
        });
        return {
            mean: ratedCount ? sum / ratedCount : null,
            sum: sum,
            ratedCount: ratedCount,
            missingCount: totalCount - ratedCount,
            totalCount: totalCount,
            distribution: distribution
        };
    }

    function groupByCanonicalBehavior(entries, targetBehaviors) {
        var groups = Object.create(null);
        (Array.isArray(entries) ? entries : []).forEach(function (entry) {
            var behavior = resolveCanonicalBehavior(entry, targetBehaviors);
            if (!groups[behavior.id]) groups[behavior.id] = { id: behavior.id, label: behavior.label, defined: behavior.defined, count: 0, entries: [] };
            groups[behavior.id].count += 1;
            groups[behavior.id].entries.push(entry);
        });
        return Object.keys(groups).map(function (id) {
            var group = groups[id];
            group.intensity = summarizeIntensity(group.entries);
            return group;
        }).sort(function (left, right) { return right.count - left.count || left.label.localeCompare(right.label); });
    }

    function groupByLocalDay(entries) {
        var groups = Object.create(null);
        (Array.isArray(entries) ? entries : []).forEach(function (entry) {
            var key = entry && entry.localDate || localDayKey(entry && (entry.occurredAt || entry.timestamp), entry && entry.timezoneOffset);
            if (!key) return;
            if (!groups[key]) groups[key] = [];
            groups[key].push(entry);
        });
        return Object.keys(groups).sort().map(function (date) {
            return { date: date, count: groups[date].length, entries: groups[date], intensity: summarizeIntensity(groups[date]) };
        });
    }

    function filterByDateRange(items, options) {
        options = options || {};
        var from = options.from instanceof Date ? options.from : parseLocalDateBoundary(options.from, false);
        var toExclusive = options.toExclusive instanceof Date ? options.toExclusive : parseLocalDateBoundary(options.to, true);
        return (Array.isArray(items) ? items : []).filter(function (item) {
            var iso = normalizeIsoTimestamp(item && (item.occurredAt || item.timestamp || item.date));
            if (!iso) return false;
            var date = new Date(iso);
            return (!from || date >= from) && (!toExclusive || date < toExclusive);
        });
    }

    function matchesObservationScope(item, options) {
        if (!item) return false;
        if (Object.prototype.hasOwnProperty.call(options, 'phase')) {
            var expected = boundedText(options.phase, 120) || 'Unassigned';
            if ((boundedText(item.phase, 120) || 'Unassigned') !== expected) return false;
        }
        if (options.behaviorId) {
            var counters = item.data && item.data.counters;
            if (Array.isArray(counters) && counters.length) {
                if (!counters.some(function (counter) {
                    return counter && typeof counter === 'object' && (counter.behaviorId === options.behaviorId || resolveCanonicalBehavior({ behavior: counter.label }, options.targetBehaviors).id === options.behaviorId);
                })) return false;
            } else if (item.behaviorId && item.behaviorId !== options.behaviorId) return false;
        }
        return true;
    }

    function summarizeExposure(observationSessions, options) {
        options = options || {};
        var seconds = 0;
        var sessionCount = 0;
        (Array.isArray(observationSessions) ? observationSessions : []).forEach(function (session) {
            if (!matchesObservationScope(session, options)) return;
            var duration = normalizeDurationSeconds(session && session.duration);
            if (duration == null || duration <= 0) return;
            seconds += duration;
            sessionCount += 1;
        });
        return { seconds: seconds, minutes: seconds / 60, hours: seconds / 3600, sessionCount: sessionCount };
    }

    // The time an observation session covered: it is stamped when saved, so it ran
    // from (stamp - duration) to the stamp. A minute of slack either side absorbs the
    // save delay. A session without a valid stamp and duration covers no known time.
    // The stretches a session observed, when its recorder kept them. Without them a session was
    // read as the stretch just before its time stamp: paused for half an hour, or saved long after
    // it ended, an incident while observing fell outside and one during the pause was counted.
    function observationSpans(session) {
        var saved = session && session.data && Array.isArray(session.data.spans) ? session.data.spans : null;
        var slack = 60000;
        var spans = (saved || []).map(function (span) {
            var start = Date.parse(span && span.start), end = Date.parse(span && span.end);
            return Number.isFinite(start) && Number.isFinite(end) && end >= start ? { id: session && session.id, start: start - slack, end: end + slack } : null;
        }).filter(Boolean);
        if (spans.length) return spans;
        var legacy = legacyObservationWindow(session);
        return legacy ? [legacy] : [];
    }

    function observationWindow(session) {
        var spans = observationSpans(session);
        if (!spans.length) return null;
        var minStart = spans[0].start, maxEnd = spans[0].end;
        for (var i = 1; i < spans.length; i += 1) {
            if (spans[i].start < minStart) minStart = spans[i].start;
            if (spans[i].end > maxEnd) maxEnd = spans[i].end;
        }
        return { id: session && session.id, start: minStart, end: maxEnd };
    }

    function legacyObservationWindow(session) {
        var iso = normalizeIsoTimestamp(session && (session.occurredAt || session.timestamp || session.date));
        var duration = normalizeDurationSeconds(session && session.duration);
        if (!iso || duration == null || duration <= 0) return null;
        var end = Date.parse(iso), slack = 60000;
        return { id: session && session.id, start: end - duration * 1000 - slack, end: end + slack };
    }

    // Incidents per observed hour counts only incidents that happened DURING the
    // observed time (inside a session's window, or linked to that session). It used to
    // divide every logged note by timed-session hours: an ABC log records incidents
    // whenever they happen, so a week of notes over one 10-minute session read "120
    // per observed hour", which the progress report printed as an exposure-adjusted
    // rate. An observed span with no incident inside it still reads 0 (an observed
    // zero); callers report how many logged incidents fell outside observed time.
    function calculateIncidentRate(entries, observationSessions, options) {
        options = options || {};
        var inScope = (Array.isArray(entries) ? entries : []).filter(function (entry) {
            if (!matchesObservationScope(entry, options)) return false;
            if (options.behaviorId && entry && entry.behaviorId !== options.behaviorId) return false;
            return true;
        });
        var sessions = (Array.isArray(observationSessions) ? observationSessions : []).filter(function (session) {
            var duration = normalizeDurationSeconds(session && session.duration);
            return matchesObservationScope(session, options) && duration != null && duration > 0;
        });
        // A session with no valid time cannot hold an incident, so its minutes stay out
        // of the denominator too; they are reported as untimed.
        var timed = sessions.filter(function (session) { return !!observationWindow(session); });
        var windows = timed.reduce(function (all, session) { return all.concat(observationSpans(session)); }, []);
        var ids = Object.create(null);
        timed.forEach(function (session) { if (session && session.id) ids[session.id] = true; });
        var observed = inScope.filter(function (entry) {
            if (entry && entry.observationSessionId && ids[entry.observationSessionId]) return true;
            var at = Date.parse(entry && (entry.occurredAt || entry.timestamp || entry.date));
            if (!Number.isFinite(at)) return false;
            return windows.some(function (w) { return at >= w.start && at <= w.end; });
        }).length;
        var exposure = summarizeExposure(timed, options);
        var rateAvailable = exposure.hours > 0;
        return {
            incidents: inScope.length,
            observedIncidents: observed,
            loggedIncidents: inScope.length,
            outsideObservation: inScope.length - observed,
            untimedSessions: sessions.length - timed.length,
            exposure: exposure,
            perObservedHour: rateAvailable ? observed / exposure.hours : null,
            denominatorAvailable: exposure.hours > 0,
            rateAvailable: rateAvailable
        };
    }

    function summarizePhases(entries, observationSessions, options) {
        options = options || {};
        var phases = Object.create(null);
        (Array.isArray(entries) ? entries : []).forEach(function (entry) {
            if (!matchesObservationScope(entry, options)) return;
            var phase = boundedText(entry && entry.phase, 120) || 'Unassigned';
            if (!phases[phase]) phases[phase] = [];
            phases[phase].push(entry);
        });
        (Array.isArray(observationSessions) ? observationSessions : []).forEach(function (session) {
            if (!matchesObservationScope(session, options)) return;
            var phase = boundedText(session && session.phase, 120) || 'Unassigned';
            if (!phases[phase]) phases[phase] = [];
        });
        return Object.keys(phases).map(function (phase) {
            var rate = calculateIncidentRate(phases[phase], observationSessions, Object.assign({}, options, { phase: phase }));
            return { phase: phase, count: phases[phase].length, intensity: summarizeIntensity(phases[phase]), rate: rate };
        }).sort(function (left, right) { return right.count - left.count; });
    }

    function inspectAbcData(entries, targetBehaviors, observationSessions) {
        var normalized = normalizeAbcEntries(entries, { targetBehaviors: targetBehaviors });
        var issueCounts = normalized.report.issueCounts;
        var undefinedBehaviors = groupByCanonicalBehavior(normalized.items, targetBehaviors).filter(function (group) { return !group.defined; });
        var exposure = summarizeExposure(observationSessions);
        return {
            recordCount: normalized.items.length,
            droppedCount: normalized.report.droppedCount,
            issueCounts: issueCounts,
            missingIntensityCount: issueCounts['missing-intensity'] || 0,
            invalidTimestampCount: issueCounts['invalid-timestamp'] || 0,
            incompleteAbcCount: normalized.items.filter(function (entry) { return !entry.antecedent || !entry.behavior || !entry.consequence; }).length,
            undefinedBehaviorCount: undefinedBehaviors.length,
            undefinedBehaviors: undefinedBehaviors.slice(0, 20).map(function (group) { return { id: group.id, label: group.label, count: group.count }; }),
            exposure: exposure,
            denominatorAvailable: exposure.hours > 0
        };
    }

    // What an analysis was run on, as a reload loads it. A reload turns the entries' free-text
    // behavior labels into targets (and fills in ids and local days), so every analysis made
    // before one read as out of date after it.
    // About 0.1 s at 5,000 entries, asked on every render that changes any AI input: kept per
    // entries array (state arrays are replaced, never changed in place).
    var fingerprintCache = typeof WeakMap === 'function' ? new WeakMap() : null;
    function dataFingerprint(entries, targetBehaviors) {
        var list = Array.isArray(entries) ? entries : [];
        var cached = fingerprintCache && list === entries ? fingerprintCache.get(list) : null;
        if (cached && cached.targets === targetBehaviors) return cached.value;
        var targets = normalizeTargetBehaviors(targetBehaviors || [], list);
        var value = legacyDataFingerprint(normalizeAbcEntries(list, { targetBehaviors: targets }).items, targets);
        if (fingerprintCache && list === entries) fingerprintCache.set(list, { targets: targetBehaviors, value: value });
        return value;
    }

    function legacyDataFingerprint(entries, targetBehaviors) {
        var relevant = (Array.isArray(entries) ? entries : []).map(function (entry) {
            return [entry && entry.id, entry && (entry.occurredAt || entry.timestamp), entry && entry.antecedentId, entry && entry.behaviorId, entry && entry.consequenceId, entry && normalizeIntensity(entry.intensity), entry && entry.phase, entry && entry.antecedent, entry && entry.behavior, entry && entry.consequence, entry && entry.setting, entry && entry.notes, entry && entry.duration, entry && entry.timezoneOffset, entry && entry.localDate, entry && entry.observationSessionId];
        }).sort(function (left, right) { return String(left[0] || '').localeCompare(String(right[0] || '')); });
        return 'bl-data-' + stableHash([relevant, normalizeTargetBehaviors(targetBehaviors || [], []).sort(function (left, right) { return left.id.localeCompare(right.id); })]);
    }

    function selectStratifiedEntries(entries, maximum) {
        // Oldest first; entries with no date go last (they sorted as 1970, so the sample always began with one).
        var when = function (entry) { var time = Date.parse(entry && (entry.occurredAt || entry.timestamp) || ''); return Number.isFinite(time) ? time : Infinity; };
        var sorted = (Array.isArray(entries) ? entries : []).slice().sort(function (left, right) {
            var a = when(left), b = when(right);
            return a === b ? 0 : a < b ? -1 : 1;
        });
        var limit = Math.max(1, Math.floor(Number(maximum) || 20));
        if (sorted.length <= limit) return { entries: sorted, strategy: 'complete', totalCount: sorted.length, sampleCount: sorted.length };
        var selected = [];
        var seen = Object.create(null);
        for (var index = 0; index < limit; index += 1) {
            var position = Math.round(index * (sorted.length - 1) / (limit - 1));
            var entry = sorted[position];
            var key = entry && entry.id || String(position);
            if (seen[key]) continue;
            seen[key] = true;
            selected.push(entry);
        }
        return { entries: selected, strategy: 'stratified-across-date-range', totalCount: sorted.length, sampleCount: selected.length };
    }

    function createAnalysisProvenance(entries, sample, now, targetBehaviors) {
        var values = Array.isArray(entries) ? entries : [];
        var timestamps = values.map(function (entry) { return normalizeIsoTimestamp(entry && (entry.occurredAt || entry.timestamp)); }).filter(Boolean).sort();
        var selected = sample && Array.isArray(sample.entries) ? sample : selectStratifiedEntries(values, 20);
        return {
            generatedAt: normalizeIsoTimestamp(now) || new Date().toISOString(),
            sourceFingerprint: dataFingerprint(values, targetBehaviors),
            totalEntries: values.length,
            sampleCount: selected.sampleCount,
            sampleStrategy: selected.strategy,
            dateFrom: timestamps.length ? timestamps[0] : null,
            dateTo: timestamps.length ? timestamps[timestamps.length - 1] : null,
            sampledEntryIds: selected.entries.map(function (entry) { return entry && entry.id; }).filter(Boolean)
        };
    }

    function isAnalysisStale(analysis, entries, targetBehaviors) {
        var saved = analysis && analysis.provenance && analysis.provenance.sourceFingerprint;
        if (!saved || saved === dataFingerprint(entries, targetBehaviors)) return false;
        // Saved before 2026-09-24, fingerprinted with the targets of the moment.
        return saved !== legacyDataFingerprint(entries, targetBehaviors) && saved !== legacyDataFingerprint(entries, []);
    }

    function createAuditEvent(action, options) {
        options = options || {};
        var timestamp = normalizeIsoTimestamp(options.timestamp) || new Date().toISOString();
        return {
            id: boundedText(options.id, 160) || 'audit-' + stableHash(timestamp + '|' + action + '|' + (options.entityId || '')),
            timestamp: timestamp,
            action: boundedText(action, 80),
            entityType: boundedText(options.entityType, 80) || 'workspace',
            entityId: boundedText(options.entityId, 160) || null,
            actor: boundedText(options.actor, 240),
            summary: boundedText(options.summary, 1000),
            metadata: sanitizeJsonObject(options.metadata, 16 * 1024)
        };
    }

    function appendBounded(items, value, maximum) {
        return [value].concat(Array.isArray(items) ? items : []).slice(0, Math.max(1, maximum || 1000));
    }

    function softDeleteAbcEntries(entries, deletedEntries, ids, options) {
        options = options || {};
        var idSet = Object.create(null);
        (Array.isArray(ids) ? ids : [ids]).forEach(function (id) { if (id != null) idSet[String(id)] = true; });
        var kept = [];
        var removed = [];
        (Array.isArray(entries) ? entries : []).forEach(function (entry) {
            if (!entry || !idSet[String(entry.id)]) { kept.push(entry); return; }
            removed.push({ entry: entry, deletedAt: normalizeIsoTimestamp(options.deletedAt) || new Date().toISOString(), deletedBy: boundedText(options.deletedBy, 240), reason: boundedText(options.reason, 500), auditId: boundedText(options.auditId, 160) || null });
        });
        return { entries: kept, deletedEntries: removed.concat(Array.isArray(deletedEntries) ? deletedEntries : []).slice(0, MAX_DELETED_ABC_ENTRIES), removed: removed };
    }

    function restoreDeletedAbcEntry(entries, deletedEntries, id) {
        var restored = null;
        var remaining = [];
        (Array.isArray(deletedEntries) ? deletedEntries : []).forEach(function (item) {
            if (!restored && item && item.entry && String(item.entry.id) === String(id)) restored = item.entry;
            else remaining.push(item);
        });
        if (!restored) return { entries: Array.isArray(entries) ? entries : [], deletedEntries: remaining, restored: null };
        var withoutDuplicate = (Array.isArray(entries) ? entries : []).filter(function (entry) { return !entry || String(entry.id) !== String(restored.id); });
        return { entries: [restored].concat(withoutDuplicate), deletedEntries: remaining, restored: restored };
    }

    function utf8ByteLength(value) {
        var text = String(value == null ? '' : value);
        if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(text).length;
        var bytes = 0;
        for (var index = 0; index < text.length; index += 1) {
            var code = text.charCodeAt(index);
            if (code < 0x80) bytes += 1;
            else if (code < 0x800) bytes += 2;
            else if (code >= 0xD800 && code <= 0xDBFF && index + 1 < text.length) {
                index += 1;
                bytes += 4;
            } else bytes += 3;
        }
        return bytes;
    }

    function localStorageByteLength(value) {
        return String(value == null ? '' : value).length * 2;
    }

    function formatByteSize(bytes) {
        var value = Number(bytes) || 0;
        if (value < 1024) return Math.round(value) + ' B';
        if (value < 1024 * 1024) return (value / 1024).toFixed(value < 10 * 1024 ? 1 : 0) + ' KB';
        return (value / (1024 * 1024)).toFixed(1) + ' MB';
    }

    function createWorkspacePersistenceScheduler(options) {
        options = options || {};
        if (typeof options.persist !== 'function') throw new Error('A workspace persistence callback is required');
        var parsedDelay = strictFiniteNumber(options.delayMs);
        var delayMs = parsedDelay !== null && parsedDelay >= 0
            ? parsedDelay : LOCAL_WORKSPACE_SAVE_DELAY_MS;
        var setTimeoutFn = typeof options.setTimeout === 'function' ? options.setTimeout : setTimeout;
        var clearTimeoutFn = typeof options.clearTimeout === 'function' ? options.clearTimeout : clearTimeout;
        var keyForValue = typeof options.keyForValue === 'function' ? options.keyForValue : function () { return 'workspace'; };
        var onError = typeof options.onError === 'function' ? options.onError : null;
        var pendingByKey = new Map();
        var timerHandle = null;

        function clearScheduledTimer() {
            if (timerHandle == null) return;
            clearTimeoutFn(timerHandle);
            timerHandle = null;
        }
        function flush(context) {
            clearScheduledTimer();
            var flushContext = context && typeof context === 'object' ? context : {};
            var results = [];
            var errors = [];
            Array.from(pendingByKey.entries()).forEach(function (entry) {
                var key = entry[0];
                var value = entry[1];
                try {
                    var result = options.persist(value, flushContext);
                    pendingByKey.delete(key);
                    results.push({ key: key, value: result });
                } catch (error) {
                    errors.push({ key: key, error: error });
                    if (onError) { try { onError(error, value, flushContext); } catch (_) {} }
                }
            });
            return { ok: errors.length === 0, flushedCount: results.length, failedCount: errors.length,
                pendingCount: pendingByKey.size, results: results, errors: errors };
        }
        function schedule(value) {
            var rawKey = keyForValue(value);
            if (rawKey == null || rawKey === '') throw new Error('A workspace persistence key is required');
            var key = String(rawKey);
            pendingByKey.set(key, value);
            clearScheduledTimer();
            timerHandle = setTimeoutFn(function () { timerHandle = null; flush({ reason: 'delay' }); }, delayMs);
            return { key: key, pendingCount: pendingByKey.size };
        }
        function cancel(key) {
            if (arguments.length === 0) pendingByKey.clear();
            else pendingByKey.delete(String(key));
            if (pendingByKey.size === 0) clearScheduledTimer();
            return pendingByKey.size;
        }
        return Object.freeze({ schedule: schedule, flush: flush, cancel: cancel,
            hasPending: function () { return pendingByKey.size > 0; },
            pendingCount: function () { return pendingByKey.size; },
            pendingValues: function () { return Array.from(pendingByKey.values()); } });
    }

    function flushWorkspacePersistence(scheduler, context) {
        if (!scheduler || typeof scheduler.flush !== 'function') throw new Error('BehaviorLens persistence is unavailable.');
        var result = scheduler.flush(context);
        if (!result || !result.ok) {
            throw result && result.errors && result.errors[0] && result.errors[0].error
                || new Error('Pending BehaviorLens work could not be saved.');
        }
        return result;
    }

    function createLocalWorkspaceWritePlan(options) {
        options = options || {};
        var workspace = options.workspace && typeof options.workspace === 'object'
            ? options.workspace : {};
        var operations = [];
        var addSet = function (key, value) {
            if (key) operations.push({ key: key, value: value, remove: false });
        };
        var dirtyKey = options.dirtyKey;
        var suppressDirtyMark = !!options.suppressDirtyMark;
        if (!suppressDirtyMark && dirtyKey) {
            var dirtyMarker = {
                pending: true,
                revision: workspaceRevision(workspace),
                savedAt: workspace.savedAt || null
            };
            if (typeof workspace.snapshotId === 'string' && workspace.snapshotId) {
                dirtyMarker.snapshotId = workspace.snapshotId;
            }
            addSet(dirtyKey, JSON.stringify(dirtyMarker));
        }
        var workspaceJson = JSON.stringify(workspace);
        addSet(options.workspaceKey, workspaceJson);
        if (options.abcKey) addSet(options.abcKey, JSON.stringify(options.abcEntries || []));
        if (options.observationKey) addSet(options.observationKey, JSON.stringify(options.observationSessions || []));
        if (suppressDirtyMark && dirtyKey) operations.push({ key: dirtyKey, value: null, remove: true });
        return {
            workspace: workspace,
            workspaceBytes: utf8ByteLength(workspaceJson),
            operations: operations
        };
    }

    function assessLocalStorageWrite(storage, plan, options) {
        options = options || {};
        if (!storage || !plan || !Array.isArray(plan.operations) ||
            typeof storage.getItem !== 'function' || typeof storage.key !== 'function' ||
            typeof storage.length !== 'number') return null;
        var safetyBytes = Number(options.safetyBytes) || LOCAL_STORAGE_SAFETY_BYTES;
        var warningBytes = Number(options.warningBytes) || Math.floor(safetyBytes * 0.8);
        var workspaceWarningBytes = Number(options.workspaceWarningBytes) || WORKSPACE_WARNING_BYTES;
        var values = Object.create(null);
        var projectedBytes = 0;
        try {
            for (var index = 0; index < storage.length; index += 1) {
                var key = storage.key(index);
                if (key == null) continue;
                var value = storage.getItem(key);
                values[key] = value;
                projectedBytes += localStorageByteLength(key) + localStorageByteLength(value);
            }
            plan.operations.forEach(function (operation) {
                if (!operation || !operation.key) return;
                if (Object.prototype.hasOwnProperty.call(values, operation.key)) {
                    projectedBytes -= localStorageByteLength(operation.key) + localStorageByteLength(values[operation.key]);
                    delete values[operation.key];
                }
                if (!operation.remove) {
                    values[operation.key] = operation.value;
                    projectedBytes += localStorageByteLength(operation.key) + localStorageByteLength(operation.value);
                }
            });
        } catch (_) {
            return null;
        }
        projectedBytes = Math.max(0, projectedBytes);
        var level = null;
        var reason = null;
        if (projectedBytes >= safetyBytes) {
            level = 'critical';
            reason = 'projected-total';
        } else if (projectedBytes >= warningBytes) {
            level = 'warning';
            reason = 'projected-total';
        } else if (plan.workspaceBytes >= workspaceWarningBytes) {
            level = 'warning';
            reason = 'large-workspace';
        }
        return {
            level: level,
            reason: reason,
            projectedBytes: projectedBytes,
            safetyBytes: safetyBytes,
            workspaceBytes: plan.workspaceBytes,
            usageRatio: safetyBytes > 0 ? projectedBytes / safetyBytes : 0
        };
    }

    // Parse complete records before splitting rows so quoted notes round-trip.
    // Each kept row carries rowNumber (hidden), its row in the spreadsheet counting blank rows,
    // so an error can name the row a teacher sees.
    function parseCsvRows(text) {
        text = String(text || '').replace(/^\uFEFF/, '');
        var rows = [], row = [], field = '', quoted = false, closed = false, rowNumber = 0;
        function keep() {
            rowNumber += 1;
            if (rowNumber > 50000) throw new Error('CSV exceeds the 50,000-row safety limit.');
            if (!row.some(function (value) { return value.trim() !== ''; })) return;
            Object.defineProperty(row, 'rowNumber', { value: rowNumber, enumerable: false });
            rows.push(row);
        }
        for (var index = 0; index < text.length; index += 1) {
            var char = text[index];
            if (quoted) {
                if (char === '"' && text[index + 1] === '"') { field += '"'; index += 1; }
                else if (char === '"') { quoted = false; closed = true; }
                else field += char;
            } else if (char === ',' || char === '\n' || char === '\r') {
                row.push(field); field = ''; closed = false;
                if (char !== ',') {
                    if (char === '\r' && text[index + 1] === '\n') index += 1;
                    keep();
                    row = [];
                }
            } else if (char === '"') {
                if (field.trim() || closed) throw new Error('Unexpected quote in CSV field.');
                field = ''; quoted = true;
            } else {
                if (closed && char.trim()) throw new Error('Unexpected text after a quoted CSV field.');
                if (!closed) field += char;
            }
        }
        if (quoted) throw new Error('A quoted CSV field is not closed.');
        row.push(field);
        keep();
        return rows;
    }

    function validateWorkspaceImport(data, options) {
        options = options || {};
        var maxBytes = (typeof options.maxBytes === 'number' && Number.isFinite(options.maxBytes) && options.maxBytes > 0)
            ? options.maxBytes : MAX_WORKSPACE_IMPORT_BYTES;
        var sourceBytes = (typeof options.sourceBytes === 'number' && Number.isFinite(options.sourceBytes) && options.sourceBytes >= 0)
            ? options.sourceBytes : NaN;
        var errors = [];
        var warnings = [];
        if (!data || typeof data !== 'object' || Array.isArray(data)) {
            return { ok: false, error: 'The file must contain one BehaviorLens workspace object.', errors: ['invalid-object'], warnings: [] };
        }
        if (!Number.isFinite(sourceBytes)) {
            try { sourceBytes = utf8ByteLength(JSON.stringify(data)); }
            catch (_) { sourceBytes = maxBytes + 1; }
        }
        if (sourceBytes > maxBytes) errors.push('Workspace file exceeds the ' + formatByteSize(maxBytes) + ' import limit.');

        var recognized = false;
        Object.keys(WORKSPACE_ARRAY_LIMITS).forEach(function (field) {
            if (!Object.prototype.hasOwnProperty.call(data, field)) return;
            recognized = true;
            if (!Array.isArray(data[field])) {
                errors.push(field + ' must be an array.');
            } else if (data[field].length > WORKSPACE_ARRAY_LIMITS[field]) {
                if (['abcEntries', 'observationSessions', 'sessionHistory', 'sessionNotes', 'teamNotes'].includes(field)) {
                    warnings.push(field + ' contains ' + data[field].length + ' records. All records will be retained; export regular backups for this large workspace.');
                } else errors.push(field + ' exceeds the limit of ' + WORKSPACE_ARRAY_LIMITS[field] + ' items.');
            }
        });
        ['studentProfile', 'activityRegistry', 'workflowSubSteps'].forEach(function (field) {
            if (!Object.prototype.hasOwnProperty.call(data, field)) return;
            recognized = true;
            if (!data[field] || typeof data[field] !== 'object' || Array.isArray(data[field])) {
                errors.push(field + ' must be an object.');
            }
        });
        if (Object.prototype.hasOwnProperty.call(data, 'student')) {
            if (typeof data.student !== 'string' || data.student.length > 200) {
                errors.push('student must be a name no longer than 200 characters.');
            }
        }
        if (!recognized) errors.push('No recognized BehaviorLens workspace data was found.');
        if (!errors.length && sourceBytes >= Math.floor(maxBytes * 0.75)) {
            warnings.push('This workspace is close to the safe browser import limit.');
        }
        return {
            ok: errors.length === 0,
            error: errors.length ? errors[0] : null,
            errors: errors,
            warnings: warnings,
            sourceBytes: sourceBytes,
            maxBytes: maxBytes
        };
    }

    function validateSharedWorkspaceImport(data, options) {
        options = options || {};
        var maxBytes = (typeof options.maxBytes === 'number' && Number.isFinite(options.maxBytes) && options.maxBytes > 0)
            ? options.maxBytes : MAX_SHARED_WORKSPACE_IMPORT_BYTES;
        var sourceBytes = (typeof options.sourceBytes === 'number' && Number.isFinite(options.sourceBytes) && options.sourceBytes >= 0)
            ? options.sourceBytes : NaN;
        var errors = [];
        if (!data || typeof data !== 'object' || Array.isArray(data)) {
            return { ok: false, error: 'The file must contain one BehaviorLens shared snapshot.', errors: ['invalid-object'] };
        }
        if (!Number.isFinite(sourceBytes)) {
            try { sourceBytes = utf8ByteLength(JSON.stringify(data)); }
            catch (_) { sourceBytes = maxBytes + 1; }
        }
        if (sourceBytes > maxBytes) errors.push('Shared snapshot exceeds the ' + formatByteSize(maxBytes) + ' import limit.');
        if (!['bcba', 'teacher', 'parent'].includes(data.role)) {
            errors.push('Shared snapshot role must be bcba, teacher, or parent.');
        }
        if (typeof data.student !== 'string' || !data.student.trim() || data.student.length > 200) {
            errors.push('Shared snapshot must include a student name no longer than 200 characters.');
        }
        var arrayLimits = {
            abcEntries: 5000,
            observationSessions: 1000,
            sessionHistory: 1000,
            strengths: 100,
            strategies: 100,
            topBehaviors: 100
        };
        var recognized = false;
        Object.keys(arrayLimits).forEach(function (field) {
            if (!Object.prototype.hasOwnProperty.call(data, field)) return;
            recognized = true;
            if (!Array.isArray(data[field])) errors.push(field + ' must be an array.');
            else if (data[field].length > arrayLimits[field]) errors.push(field + ' exceeds the limit of ' + arrayLimits[field] + ' items.');
        });
        ['profile', 'summary'].forEach(function (field) {
            if (!Object.prototype.hasOwnProperty.call(data, field)) return;
            recognized = true;
            if (!data[field] || typeof data[field] !== 'object' || Array.isArray(data[field])) {
                errors.push(field + ' must be an object.');
            }
        });
        ['aiAnalysis', 'progress', 'totalEntries', 'avgIntensity'].forEach(function (field) {
            if (Object.prototype.hasOwnProperty.call(data, field)) recognized = true;
        });
        if (!recognized) errors.push('No recognized shared BehaviorLens data was found.');
        return {
            ok: errors.length === 0,
            error: errors.length ? errors[0] : null,
            errors: errors,
            sourceBytes: sourceBytes,
            maxBytes: maxBytes
        };
    }

    function persistLocalWorkspace(options) {
        options = options || {};
        var storage = options.storage;
        if (!storage || typeof storage.setItem !== 'function') {
            throw new Error('Browser workspace storage is unavailable');
        }
        var plan = createLocalWorkspaceWritePlan(options);
        var capacity = assessLocalStorageWrite(storage, plan, options.capacityOptions);
        // The plan preserves crash consistency: establish a dirty marker first,
        // replace the authoritative workspace next, then clean only at the end.
        plan.operations.forEach(function (operation) {
            if (operation.remove) {
                if (typeof storage.removeItem === 'function') storage.removeItem(operation.key);
            } else {
                storage.setItem(operation.key, operation.value);
            }
        });
        return {
            workspace: plan.workspace,
            workspaceBytes: plan.workspaceBytes,
            capacity: capacity
        };
    }

    function acknowledgeCloudWorkspace(options) {
        options = options || {};
        var storage = options.storage;
        if (!storage || typeof storage.getItem !== 'function' || typeof storage.setItem !== 'function') {
            throw new Error('Browser workspace storage is unavailable');
        }
        if (!options.workspaceKey) throw new Error('A local workspace key is required');
        var acknowledgedSource = options.workspace && typeof options.workspace === 'object' ? options.workspace : {};
        var currentWorkspace = null;
        var currentRaw = storage.getItem(options.workspaceKey);
        if (currentRaw) {
            currentWorkspace = JSON.parse(currentRaw, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
            if (!currentWorkspace || typeof currentWorkspace !== 'object' || Array.isArray(currentWorkspace)) {
                throw new Error('The saved browser workspace is invalid');
            }
        }
        var dirtyMarker = options.dirtyKey ? parseDirtyMarker(storage.getItem(options.dirtyKey)) : null;
        var acknowledgedRevision = normalizeRevision(options.revision);
        var staleCurrent = !!(currentWorkspace && !sameWorkspaceEdit(currentWorkspace, acknowledgedSource));
        var staleDirty = !!(dirtyMarker && !sameWorkspaceEdit(dirtyMarker, acknowledgedSource));
        var newerLocalRevision = !!(currentWorkspace && workspaceRevision(currentWorkspace) > acknowledgedRevision);
        if (staleCurrent || staleDirty || newerLocalRevision) {
            return { applied: false, stale: true, currentWorkspace: currentWorkspace,
                dirtyMarker: dirtyMarker, revision: acknowledgedRevision };
        }
        var metadata = { revision: acknowledgedRevision };
        if (typeof options.updatedAt === 'string') metadata.updatedAt = options.updatedAt;
        var acknowledgedWorkspace = Object.assign({}, acknowledgedSource, metadata);
        var persistenceResult = persistLocalWorkspace({ storage: storage, workspaceKey: options.workspaceKey,
            dirtyKey: options.dirtyKey, workspace: acknowledgedWorkspace, suppressDirtyMark: true,
            capacityOptions: options.capacityOptions });
        return { applied: true, stale: false, workspace: acknowledgedWorkspace,
            revision: acknowledgedRevision, capacity: persistenceResult.capacity };
    }

    function normalizeRevision(value) {
        var numeric = Number(value);
        return Number.isInteger(numeric) && numeric >= 0 ? numeric : 0;
    }

    function workspaceRevision(data) {
        return normalizeRevision(data && data.revision);
    }

    // The account's roster, merged inside the save (entries from this browser first, then the
    // others by id). Each save replaced the whole list, so the first student opened in a new
    // browser overwrote every other browser's students.
    var MAX_CLOUD_ROSTER = 1000;
    function mergeRosterEntries(local, remote) {
        var result = [];
        var seen = Object.create(null);
        [local, remote].forEach(function (list) {
            (Array.isArray(list) ? list : []).forEach(function (entry) {
                if (result.length >= MAX_CLOUD_ROSTER || !entry || typeof entry !== 'object') return;
                var id = boundedText(entry.id, 120);
                if (!id || !boundedText(entry.name, 240) || seen[id]) return;
                seen[id] = true;
                result.push(entry);
            });
        });
        return result;
    }

    async function commitCloudWorkspace(options) {
        options = options || {};
        if (typeof options.runTransaction !== 'function') {
            var unavailable = new Error('Firestore transactions are unavailable');
            unavailable.code = 'behavior-lens/transaction-unavailable';
            throw unavailable;
        }
        if (!options.docRef) throw new Error('A Behavior Lens cloud document reference is required');
        var expectedRevision = normalizeRevision(options.expectedRevision);
        return options.runTransaction(options.firestore, async function (transaction) {
            if (!transaction || typeof transaction.get !== 'function' || typeof transaction.set !== 'function') {
                throw new Error('Firestore transaction adapter is invalid');
            }
            var remoteSnap = await transaction.get(options.docRef);
            var exists = !!(remoteSnap && typeof remoteSnap.exists === 'function' && remoteSnap.exists());
            var remote = exists && typeof remoteSnap.data === 'function' ? remoteSnap.data() : null;
            var remoteRevision = workspaceRevision(remote);
            if (!options.force && !options.isRoster && remoteRevision !== expectedRevision) {
                return {
                    ok: false,
                    conflict: {
                        expectedRevision: expectedRevision,
                        remoteRevision: remoteRevision,
                        remoteSavedAt: remote && (remote.updatedAt || remote.savedAt) || null
                    }
                };
            }
            var nextRevision = remoteRevision + 1;
            var updatedAt = typeof options.now === 'string' ? options.now : new Date().toISOString();
            var data = options.data || {};
            if (options.isRoster && remote && Array.isArray(remote.roster)) data = Object.assign({}, data, { roster: mergeRosterEntries(data.roster, remote.roster) });
            var payload = Object.assign({}, data, {
                revision: nextRevision,
                updatedAt: updatedAt,
                _uid: options.userId
            });
            transaction.set(options.docRef, payload, { merge: true });
            return { ok: true, revision: nextRevision, updatedAt: updatedAt, payload: payload };
        });
    }

    async function loadStudentWorkspace(options) {
        options = options || {};
        var guard = options.guard;
        var token = options.token;
        var isCurrent = function () { return !!guard && guard.isCurrent(token); };
        if (!isCurrent()) return { source: 'stale', stale: true };

        var storage = options.storage;
        var parsedWorkspace = null;
        var dirtyMarker = null;
        var localReadError = null;
        if (storage && typeof storage.getItem === 'function') {
            try {
                var savedWorkspace = storage.getItem(options.workspaceKey);
                if (savedWorkspace) {
                    var parsed = JSON.parse(savedWorkspace, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
                    if (parsed && typeof parsed === 'object') parsedWorkspace = parsed;
                }
                dirtyMarker = options.dirtyKey ? parseDirtyMarker(storage.getItem(options.dirtyKey)) : null;
            } catch (error) {
                localReadError = error;
            }
        }
        if (!isCurrent()) return { source: 'stale', stale: true };

        var tabDraft = options.tabDraftPrefix
            ? findLatestTabDraft(storage, options.tabDraftPrefix) : null;
        if (tabDraft && parsedWorkspace && !sameWorkspaceSnapshot(tabDraft.workspace, parsedWorkspace)) {
            return {
                source: 'local-tab-conflict',
                workspace: tabDraft.workspace,
                otherWorkspace: parsedWorkspace,
                pendingLocalResolution: true,
                tabDraftKey: tabDraft.key,
                conflict: {
                    currentSavedAt: tabDraft.workspace.savedAt || null,
                    otherSavedAt: parsedWorkspace.savedAt || null
                },
                error: localReadError
            };
        }

        // A dirty local workspace represents edits that were never confirmed by
        // a successful cloud transaction. Preserve it across reloads and compare
        // revisions before allowing a cloud-first hydration to replace it.
        if (dirtyMarker && parsedWorkspace) {
            var dirtyCloudData = null;
            if (options.shouldLoadCloud && typeof options.loadFromCloud === 'function') {
                try {
                    dirtyCloudData = await options.loadFromCloud(options.loadKey);
                } catch (error) {
                    dirtyCloudData = null;
                }
            }
            if (!isCurrent()) return { source: 'stale', stale: true };
            var localRevision = workspaceRevision(parsedWorkspace);
            if (hasWorkspaceData(dirtyCloudData)) {
                var remoteRevision = workspaceRevision(dirtyCloudData);
                if (remoteRevision !== localRevision) {
                    return {
                        source: 'local-cloud-conflict',
                        workspace: parsedWorkspace,
                        remoteWorkspace: dirtyCloudData,
                        pendingCloudSync: true,
                        conflict: {
                            localRevision: localRevision,
                            remoteRevision: remoteRevision,
                            localSavedAt: dirtyMarker.savedAt || parsedWorkspace.savedAt || null,
                            remoteSavedAt: dirtyCloudData.updatedAt || dirtyCloudData.savedAt || null
                        }
                    };
                }
            }
            return {
                source: 'local-workspace',
                workspace: parsedWorkspace,
                remoteWorkspace: dirtyCloudData,
                pendingCloudSync: true,
                error: localReadError
            };
        }

        if (options.shouldLoadCloud && typeof options.loadFromCloud === 'function') {
            try {
                var cloudData = await options.loadFromCloud(options.loadKey);
                if (!isCurrent()) return { source: 'stale', stale: true };
                if (hasWorkspaceData(cloudData)) return { source: 'cloud', workspace: cloudData, error: localReadError };
            } catch (error) {
                if (!isCurrent()) return { source: 'stale', stale: true };
            }
        }

        if (!isCurrent()) return { source: 'stale', stale: true };
        if (parsedWorkspace) return { source: 'local-workspace', workspace: parsedWorkspace };
        if (!storage || typeof storage.getItem !== 'function') return { source: 'empty', error: localReadError };
        if (localReadError) return { source: 'empty', error: localReadError };
        try {
            var savedAbc = storage.getItem(options.abcKey) ||
                (options.legacyAbcKey && options.abcKey !== options.legacyAbcKey ? storage.getItem(options.legacyAbcKey) : null);
            var savedObservations = storage.getItem(options.observationKey) ||
                (options.legacyObservationKey && options.observationKey !== options.legacyObservationKey ? storage.getItem(options.legacyObservationKey) : null);
            if (!isCurrent()) return { source: 'stale', stale: true };
            return {
                source: savedAbc || savedObservations ? 'local-legacy' : 'empty',
                abcEntries: parseStoredArray(savedAbc),
                observationSessions: parseStoredArray(savedObservations)
            };
        } catch (error) {
            return { source: 'empty', error: error };
        }
    }
    function emptyBipDocument() {
        return {
            version: 1,
            status: 'draft',
            teamOwner: '',
            reviewDate: '',
            updatedAt: null,
            targetBehaviors: [],
            interviewSummary: '',
            hypothesis: {
                functionLabel: '',
                settingEvents: '',
                antecedent: '',
                behavior: '',
                consequence: '',
                teamConfirmed: false,
                notes: ''
            },
            replacementBehavior: {
                skill: '',
                teachingPlan: '',
                promptFading: ''
            },
            antecedentStrategies: [],
            reinforcementPlan: {
                reinforcers: '',
                schedule: '',
                responseToReplacement: ''
            },
            responseProtocol: '',
            crisisSteps: [],
            goals: [],
            sources: {}
        };
    }

    function normalizeBipDocument(value) {
        var base = emptyBipDocument();
        if (!value || typeof value !== 'object' || Array.isArray(value)) return base;
        var hyp = value.hypothesis && typeof value.hypothesis === 'object' ? value.hypothesis : {};
        var rep = value.replacementBehavior && typeof value.replacementBehavior === 'object' ? value.replacementBehavior : {};
        var reinf = value.reinforcementPlan && typeof value.reinforcementPlan === 'object' ? value.reinforcementPlan : {};
        var status = ['draft', 'active', 'review_due', 'archived'].indexOf(value.status) !== -1 ? value.status : 'draft';
        var rawGoals = Array.isArray(value.goals) ? value.goals.slice(0, 40) : [];
        var goals = rawGoals.map(function (g, i) {
            if (typeof g === 'string') {
                var txt = boundedText(g, 800);
                return txt ? { id: 'bip-goal-' + i, text: txt, targetCriteria: '', reviewDate: '' } : null;
            }
            if (!g || typeof g !== 'object') return null;
            var text = boundedText(g.text || g.goal || g.statement, 800);
            if (!text) return null;
            return {
                id: boundedText(g.id, 120) || ('bip-goal-' + i),
                text: text,
                targetCriteria: boundedText(g.targetCriteria || g.measurable, 300),
                reviewDate: boundedText(g.reviewDate || g.timeBound, 40)
            };
        }).filter(Boolean);
        var sources = {};
        if (value.sources && typeof value.sources === 'object' && !Array.isArray(value.sources)) {
            Object.keys(value.sources).slice(0, 30).forEach(function (k) {
                if (k === '__proto__' || k === 'prototype' || k === 'constructor') return;
                var entry = value.sources[k];
                if (entry && typeof entry === 'object') {
                    sources[k] = {
                        toolId: boundedText(entry.toolId, 80),
                        updatedAt: normalizeIsoTimestamp(entry.updatedAt)
                    };
                }
            });
        }
        return {
            version: 1,
            status: status,
            teamOwner: boundedText(value.teamOwner, 200),
            reviewDate: boundedText(value.reviewDate, 40),
            updatedAt: normalizeIsoTimestamp(value.updatedAt),
            targetBehaviors: normalizeStringArray(value.targetBehaviors, 30, 300),
            interviewSummary: boundedText(value.interviewSummary, 4000),
            hypothesis: {
                functionLabel: boundedText(hyp.functionLabel, 120),
                settingEvents: boundedText(hyp.settingEvents, 1000),
                antecedent: boundedText(hyp.antecedent, 1000),
                behavior: boundedText(hyp.behavior, 1000),
                consequence: boundedText(hyp.consequence, 1000),
                teamConfirmed: hyp.teamConfirmed === true,
                notes: boundedText(hyp.notes, 2000)
            },
            replacementBehavior: {
                skill: boundedText(rep.skill, 800),
                teachingPlan: boundedText(rep.teachingPlan, 2000),
                promptFading: boundedText(rep.promptFading, 1000)
            },
            antecedentStrategies: normalizeStringArray(value.antecedentStrategies, 60, 500),
            reinforcementPlan: {
                reinforcers: boundedText(reinf.reinforcers, 1000),
                schedule: boundedText(reinf.schedule, 600),
                responseToReplacement: boundedText(reinf.responseToReplacement, 1000)
            },
            responseProtocol: boundedText(value.responseProtocol, 2000),
            crisisSteps: normalizeStringArray(value.crisisSteps, 40, 500),
            goals: goals,
            sources: sources
        };
    }

    function mergeBipDocumentPatch(current, patch, sourceToolId) {
        var base = normalizeBipDocument(current);
        if (!patch || typeof patch !== 'object' || Array.isArray(patch)) return base;
        var now = new Date().toISOString();
        var next = Object.assign({}, base, {
            hypothesis: Object.assign({}, base.hypothesis),
            replacementBehavior: Object.assign({}, base.replacementBehavior),
            reinforcementPlan: Object.assign({}, base.reinforcementPlan),
            antecedentStrategies: base.antecedentStrategies.slice(),
            crisisSteps: base.crisisSteps.slice(),
            targetBehaviors: base.targetBehaviors.slice(),
            goals: base.goals.slice(),
            sources: Object.assign({}, base.sources),
            updatedAt: now
        });
        var toolId = boundedText(sourceToolId, 80) || 'bipdoc';
        var mark = function (section) { next.sources[section] = { toolId: toolId, updatedAt: now }; };
        if (patch.status !== undefined) { next.status = patch.status; mark('meta'); }
        if (patch.teamOwner !== undefined) { next.teamOwner = patch.teamOwner; mark('meta'); }
        if (patch.reviewDate !== undefined) { next.reviewDate = patch.reviewDate; mark('meta'); }
        if (patch.interviewSummary !== undefined) { next.interviewSummary = patch.interviewSummary; mark('interviewSummary'); }
        if (patch.responseProtocol !== undefined) { next.responseProtocol = patch.responseProtocol; mark('responseProtocol'); }
        if (Array.isArray(patch.targetBehaviors)) { next.targetBehaviors = patch.targetBehaviors; mark('targetBehaviors'); }
        if (patch.hypothesis && typeof patch.hypothesis === 'object') {
            next.hypothesis = Object.assign({}, next.hypothesis, patch.hypothesis);
            mark('hypothesis');
        }
        if (patch.replacementBehavior && typeof patch.replacementBehavior === 'object') {
            next.replacementBehavior = Object.assign({}, next.replacementBehavior, patch.replacementBehavior);
            mark('replacementBehavior');
        }
        if (patch.reinforcementPlan && typeof patch.reinforcementPlan === 'object') {
            next.reinforcementPlan = Object.assign({}, next.reinforcementPlan, patch.reinforcementPlan);
            mark('reinforcementPlan');
        }
        if (Array.isArray(patch.antecedentStrategies)) {
            next.antecedentStrategies = Array.from(new Set(patch.antecedentStrategies.filter(Boolean)));
            mark('antecedentStrategies');
        }
        if (Array.isArray(patch.crisisSteps)) {
            next.crisisSteps = Array.from(new Set(patch.crisisSteps.filter(Boolean)));
            mark('crisisSteps');
        }
        if (Array.isArray(patch.goals)) {
            next.goals = patch.goals;
            mark('goals');
        }
        return normalizeBipDocument(next);
    }

    // Aggregates the student's explicit bipDocument with records saved in individual
    // planning tools (supportStrategies, replacementPlans, antecedentMods, crisisPlan,
    // smartGoals, hypothesisBoxes, fbaInterviews, targetBehaviors) into one live plan.
    function buildCanonicalBipDocument(toolState, targetBehaviors, aiAnalysis) {
        var ts = toolState && typeof toolState === 'object' ? toolState : {};
        var doc = normalizeBipDocument(ts.bipDocument);
        var targets = (Array.isArray(targetBehaviors) ? targetBehaviors : [])
            .filter(function (tb) { return tb && tb.active !== false && boundedText(tb.label, 200); })
            .map(function (tb) { return boundedText(tb.label, 200) + (boundedText(tb.operationalDefinition, 300) ? ': ' + boundedText(tb.operationalDefinition, 300) : ''); });
        if (!doc.targetBehaviors.length && targets.length) doc.targetBehaviors = targets;

        var hb = ts.hypothesisBoxes && typeof ts.hypothesisBoxes === 'object' ? ts.hypothesisBoxes : null;
        if (hb) {
            var cleanBox = function (val, placeholder) {
                var s = boundedText(val, 1000);
                return s && s !== placeholder ? s : '';
            };
            if (!doc.hypothesis.settingEvents) doc.hypothesis.settingEvents = cleanBox(hb.setting, 'Describe the setting or context...');
            if (!doc.hypothesis.antecedent) doc.hypothesis.antecedent = cleanBox(hb.antecedent, 'What triggers the behavior?');
            if (!doc.hypothesis.behavior) doc.hypothesis.behavior = cleanBox(hb.behavior, 'What does the behavior look like?');
            if (!doc.hypothesis.consequence) doc.hypothesis.consequence = cleanBox(hb.consequence, 'What happens after?');
            if (!doc.hypothesis.functionLabel) doc.hypothesis.functionLabel = cleanBox(hb.function, 'What need does it serve?');
        }
        if (!doc.hypothesis.functionLabel && aiAnalysis && boundedText(aiAnalysis.hypothesizedFunction, 120) && !/^unknown$/i.test(String(aiAnalysis.hypothesizedFunction || '').trim())) {
            doc.hypothesis.functionLabel = boundedText(aiAnalysis.hypothesizedFunction, 120) + ' (AI draft - confirm with team)';
        }

        var repPlans = Array.isArray(ts.replacementPlans) ? ts.replacementPlans : [];
        if (repPlans.length) {
            var firstRep = repPlans[0];
            if (!doc.replacementBehavior.skill && boundedText(firstRep.replacement, 800)) {
                doc.replacementBehavior.skill = boundedText(firstRep.replacement, 800);
            }
            if (!doc.replacementBehavior.teachingPlan && boundedText(firstRep.teachingStrategy, 2000)) {
                doc.replacementBehavior.teachingPlan = boundedText(firstRep.teachingStrategy, 2000);
            }
            if (!doc.reinforcementPlan.reinforcers && boundedText(firstRep.reinforcement, 1000)) {
                doc.reinforcementPlan.reinforcers = boundedText(firstRep.reinforcement, 1000);
            }
        }

        var mergedAntecedents = doc.antecedentStrategies.slice();
        (Array.isArray(ts.antecedentMods) ? ts.antecedentMods : []).forEach(function (m) {
            var line = m && boundedText(m.change, 400);
            if (line) {
                var label = (boundedText(m.setting, 120) ? '[' + boundedText(m.setting, 120) + '] ' : '') + line;
                if (mergedAntecedents.indexOf(label) === -1) mergedAntecedents.push(label);
            }
        });
        (Array.isArray(ts.supportStrategies) ? ts.supportStrategies : []).forEach(function (s) {
            var line = s && boundedText(s.strategy, 400);
            if (line && mergedAntecedents.indexOf(line) === -1) mergedAntecedents.push(line);
            if (!doc.teamOwner && s && boundedText(s.owner, 200)) doc.teamOwner = boundedText(s.owner, 200);
            if (!doc.reviewDate && s && boundedText(s.reviewDate, 40)) doc.reviewDate = boundedText(s.reviewDate, 40);
        });
        doc.antecedentStrategies = mergedAntecedents.slice(0, 60);

        if (!doc.crisisSteps.length && ts.crisisPlan && typeof ts.crisisPlan === 'object') {
            var steps = [];
            ['prevention', 'deescalation', 'emergency'].forEach(function (tier) {
                var tObj = ts.crisisPlan[tier];
                var action = tObj && boundedText(tObj.staffActions, 400);
                if (action) steps.push(tier.charAt(0).toUpperCase() + tier.slice(1) + ': ' + action);
            });
            if (steps.length) doc.crisisSteps = steps;
        }

        if (!doc.goals.length && Array.isArray(ts.smartGoals) && ts.smartGoals.length) {
            doc.goals = ts.smartGoals.slice(0, 20).map(function (g, i) {
                var text = boundedText(g && (g.text || g.goal || g.statement || [g.specific, g.measurable, g.timeBound].filter(Boolean).join(' ')), 800);
                return text ? { id: boundedText(g && g.id, 120) || ('smart-' + i), text: text, targetCriteria: boundedText(g && g.measurable, 300), reviewDate: boundedText(g && g.timeBound, 40) } : null;
            }).filter(Boolean);
        }

        if (!doc.interviewSummary && Array.isArray(ts.fbaInterviews) && ts.fbaInterviews.length) {
            var parts = ts.fbaInterviews.slice(0, 6).map(function (iv) {
                if (!iv || typeof iv !== 'object') return '';
                var role = boundedText(iv.respondentRole, 40) || 'team';
                var bits = [
                    boundedText(iv.settingEvents, 240) ? 'Setting events: ' + boundedText(iv.settingEvents, 240) : '',
                    boundedText(iv.triggers, 240) ? 'Triggers: ' + boundedText(iv.triggers, 240) : '',
                    boundedText(iv.aftermath, 240) ? 'After: ' + boundedText(iv.aftermath, 240) : '',
                    boundedText(iv.whatHelps, 240) ? 'Helps: ' + boundedText(iv.whatHelps, 240) : ''
                ].filter(Boolean);
                return bits.length ? (role.charAt(0).toUpperCase() + role.slice(1) + ' interview: ' + bits.join('; ')) : '';
            }).filter(Boolean);
            if (parts.length) doc.interviewSummary = parts.join('\n');
        }

        return normalizeBipDocument(doc);
    }

    function normalizeDbrRatings(values, targetBehaviors) {
        var result = [];
        var targets = Array.isArray(targetBehaviors) ? targetBehaviors : [];
        (Array.isArray(values) ? values : []).slice(0, 1000).forEach(function (item, idx) {
            if (!item || typeof item !== 'object') return;
            var rawRating = Number(item.rating);
            if (!Number.isFinite(rawRating)) return;
            var clamped = Math.max(0, Math.min(10, Math.round(rawRating)));
            var occurredAt = normalizeIsoTimestamp(item.occurredAt || item.timestamp) || new Date().toISOString();
            var localDate = boundedText(item.localDate, 20) || localDayKey(new Date(occurredAt));
            var targetId = boundedText(item.targetId, 120) || '';
            var matched = targetId ? targets.find(function (t) { return t && t.id === targetId; }) : null;
            var targetLabel = boundedText(item.targetLabel || (matched && matched.label), 200) || 'Daily target behavior';
            var dim = ['academic_engagement', 'respectful_behavior', 'disruptive_behavior', 'target_behavior'].indexOf(item.dimension) !== -1
                ? item.dimension : 'target_behavior';
            result.push({
                id: boundedText(item.id, 120) || ('dbr-' + stableHash(occurredAt + '|' + targetLabel + '|' + idx)),
                occurredAt: occurredAt,
                localDate: localDate,
                periodLabel: boundedText(item.periodLabel, 80) || 'Class period',
                targetId: targetId,
                targetLabel: targetLabel,
                rating: clamped,
                dimension: dim,
                phase: boundedText(item.phase, 80) || 'Intervention',
                notes: boundedText(item.notes, 500)
            });
        });
        result.sort(function (a, b) { return String(a.occurredAt).localeCompare(String(b.occurredAt)); });
        return result;
    }

    function summarizeDbrSeries(ratings, targetId) {
        var normalized = normalizeDbrRatings(ratings);
        var filtered = targetId
            ? normalized.filter(function (r) { return r.targetId === targetId || r.targetLabel === targetId; })
            : normalized;
        if (!filtered.length) {
            return { points: [], count: 0, mean: null, min: null, max: null, latest: null, trend: 'none' };
        }
        var sum = filtered.reduce(function (acc, r) { return acc + r.rating; }, 0);
        var mean = Math.round((sum / filtered.length) * 10) / 10;
        var min = filtered.reduce(function (m, r) { return Math.min(m, r.rating); }, 10);
        var max = filtered.reduce(function (m, r) { return Math.max(m, r.rating); }, 0);
        var latest = filtered[filtered.length - 1];
        var trend = 'none';
        if (filtered.length >= 4) {
            var half = Math.floor(filtered.length / 2);
            var firstMean = filtered.slice(0, half).reduce(function (a, r) { return a + r.rating; }, 0) / half;
            var secondSlice = filtered.slice(half);
            var secondMean = secondSlice.reduce(function (a, r) { return a + r.rating; }, 0) / secondSlice.length;
            if (secondMean - firstMean >= 0.75) trend = 'up';
            else if (firstMean - secondMean >= 0.75) trend = 'down';
            else trend = 'flat';
        }
        return { points: filtered, count: filtered.length, mean: mean, min: min, max: max, latest: latest, trend: trend };
    }

    function normalizeFbaInterviews(values) {
        var result = [];
        (Array.isArray(values) ? values : []).slice(0, 100).forEach(function (item, idx) {
            if (!item || typeof item !== 'object') return;
            var role = ['staff', 'family', 'student'].indexOf(item.respondentRole) !== -1 ? item.respondentRole : 'staff';
            var createdAt = normalizeIsoTimestamp(item.createdAt || item.updatedAt) || new Date().toISOString();
            result.push({
                id: boundedText(item.id, 120) || ('iv-' + stableHash(createdAt + '|' + role + '|' + idx)),
                respondentRole: role,
                respondentLabel: boundedText(item.respondentLabel, 120),
                interviewer: boundedText(item.interviewer, 120),
                interviewDate: boundedText(item.interviewDate, 40) || localDayKey(new Date(createdAt)),
                strengths: boundedText(item.strengths, 1500),
                settingEvents: boundedText(item.settingEvents, 1500),
                triggers: boundedText(item.triggers, 1500),
                behaviorDescription: boundedText(item.behaviorDescription, 1500),
                aftermath: boundedText(item.aftermath, 1500),
                whatHelps: boundedText(item.whatHelps, 1500),
                preferredBreaks: boundedText(item.preferredBreaks, 1000),
                createdAt: createdAt,
                updatedAt: normalizeIsoTimestamp(item.updatedAt) || createdAt
            });
        });
        result.sort(function (a, b) { return String(b.updatedAt).localeCompare(String(a.updatedAt)); });
        return result;
    }

    function stripIdentifiersForHandoff(text, namesToStrip) {
        var out = boundedText(text, 4000);
        if (!out) return '';
        var nameCandidates = [];
        var seenNames = Object.create(null);
        var addCandidate = function (raw) {
            var nm = boundedText(raw, 160);
            if (!nm || nm.length < 2) return;
            var key = nm.toLowerCase();
            if (seenNames[key]) return;
            seenNames[key] = true;
            nameCandidates.push(nm);
        };
        (Array.isArray(namesToStrip) ? namesToStrip : []).forEach(function (rawName) {
            var full = boundedText(rawName, 160);
            if (!full) return;
            addCandidate(full);
            full.split(/[\s,;/]+/).forEach(function (part) {
                var cleanPart = part.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
                if (cleanPart.length >= 2) addCandidate(cleanPart);
            });
        });
        nameCandidates.sort(function (a, b) { return b.length - a.length; });
        try {
            var redactor = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.IdentifierRedaction;
            if (redactor && typeof redactor.scrubIdentifiers === 'function') {
                var res = redactor.scrubIdentifiers(out, {
                    names: nameCandidates,
                    studentName: nameCandidates[0] || '',
                    studentPlaceholder: '[Student]'
                });
                if (typeof res === 'string') out = res;
                else if (res && typeof res.text === 'string') out = res.text;
            }
        } catch (_) {}
        nameCandidates.forEach(function (nm) {
            var escaped = nm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            var nonSpaced = /[\u3040-\u30FF\u3400-\u9FFF\u0E00-\u0E7F\u0E80-\u0EFF\u1780-\u17FF]/.test(nm);
            var re = nonSpaced
                ? new RegExp(escaped, 'giu')
                : new RegExp('(?<![\\p{L}\\p{N}_])' + escaped + '(?![\\p{L}\\p{N}_])', 'giu');
            out = out.replace(re, '[Student]');
        });
        out = out.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[EMAIL]');
        out = out.replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[SSN]');
        out = out.replace(/(?:\+?1[-.\s]?)?(?:\(\d{3}\)|\d{3})[-.\s]\d{3}[-.\s]\d{4}\b/g, '[PHONE]');
        out = out.replace(/\b\d{4}-\d{1,2}-\d{1,2}\b/g, '[DATE]');
        out = out.replace(/\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b/g, '[DATE]');
        out = out.replace(/\b(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2}(?:st|nd|rd|th)?(?:,\s*\d{2,4})?\b/gi, '[DATE]');
        out = out.replace(/\b(?:student|pupil|state|iep|ssid)\s*(?:id|#)?\s*[:#-]?\s*[A-Z0-9-]{4,18}\b/gi, '[ID]');
        out = out.replace(/\b\d{1,5}\s+[A-Za-z0-9.\s]{2,32}\s+(?:St(?:reet)?|Ave(?:nue)?|Rd|Road|Dr(?:ive)?|Ln|Lane|Blvd|Ct|Court|Way|Pl|Place)\b/gi, '[ADDRESS]');
        return out;
    }

    // De-identified classroom UDL accommodation preset for AlloFlow lesson tools.
    // Strips student names, codenames, private labels, dates, and incident logs.
    function buildClassroomAccommodationsPreset(bipDocument, namesToStrip) {
        var doc = normalizeBipDocument(bipDocument);
        var strip = function (val) { return stripIdentifiersForHandoff(val, namesToStrip); };
        var antecedentSupports = doc.antecedentStrategies.map(strip).filter(Boolean);
        var replacementCue = strip(doc.replacementBehavior.skill);
        var teachingCue = strip(doc.replacementBehavior.teachingPlan);
        var responseCue = strip(doc.responseProtocol);
        var reinforcerCue = strip(doc.reinforcementPlan.reinforcers);
        var lines = [];
        if (antecedentSupports.length) {
            lines.push('Classroom Prevention Supports: ' + antecedentSupports.join('; '));
        }
        if (replacementCue) {
            lines.push('Replacement Skill Cue: ' + replacementCue + (teachingCue ? ' (' + teachingCue + ')' : ''));
        }
        if (reinforcerCue) {
            lines.push('Positive Reinforcement: ' + reinforcerCue);
        }
        if (responseCue) {
            lines.push('Calm Adult Response: ' + responseCue);
        }
        return {
            version: 1,
            source: 'behavior-lens-deidentified',
            antecedentSupports: antecedentSupports,
            replacementCue: replacementCue,
            teachingCue: teachingCue,
            reinforcerCue: reinforcerCue,
            responseCue: responseCue,
            summaryText: lines.join('\n'),
            generatedAt: new Date().toISOString()
        };
    }

    // Clinical-to-clinical transfer payload for SensitiveWorkspace.transfer('report-writer', payload).
    // Uses [Student] placeholder and strips private labels/names before generating report chunks.
    function buildReportWriterBehaviorTransfer(bipDocument, stats, namesToStrip) {
        var doc = normalizeBipDocument(bipDocument);
        var strip = function (val) { return stripIdentifiersForHandoff(val, namesToStrip); };
        var st = stats && typeof stats === 'object' ? stats : {};
        var factChunks = [];
        var addChunk = function (field, value) {
            var v = strip(value);
            if (!v) return;
            factChunks.push({
                id: 'bl-chunk-' + stableHash(field + '|' + v),
                type: 'background',
                source: 'BehaviorLens (FBA/BIP)',
                field: field,
                value: v
            });
        };
        if (doc.targetBehaviors.length) addChunk('Target Behaviors', doc.targetBehaviors.join('; '));
        if (doc.hypothesis.functionLabel) {
            addChunk('Hypothesized Function', doc.hypothesis.functionLabel + (doc.hypothesis.teamConfirmed ? ' (Team confirmed)' : ' (Draft)'));
        }
        if (doc.hypothesis.antecedent || doc.hypothesis.consequence) {
            addChunk('ABC Pattern', ['Trigger: ' + (doc.hypothesis.antecedent || 'Not specified'), 'Maintaining consequence: ' + (doc.hypothesis.consequence || 'Not specified')].join(' | '));
        }
        if (doc.replacementBehavior.skill) addChunk('Replacement Behavior', doc.replacementBehavior.skill + (doc.replacementBehavior.teachingPlan ? ' — ' + doc.replacementBehavior.teachingPlan : ''));
        if (doc.antecedentStrategies.length) addChunk('Antecedent Accommodations', doc.antecedentStrategies.join('; '));
        if (doc.reinforcementPlan.reinforcers) addChunk('Reinforcement Plan', doc.reinforcementPlan.reinforcers + (doc.reinforcementPlan.schedule ? ' (' + doc.reinforcementPlan.schedule + ')' : ''));
        if (doc.goals.length) addChunk('Behavior Goals', doc.goals.map(function (g) { return g.text; }).join('; '));
        if (st.abcCount > 0 || st.dbrCount > 0) {
            addChunk('Progress Data Summary', [
                st.abcCount > 0 ? st.abcCount + ' ABC observations' : '',
                st.obsCount > 0 ? st.obsCount + ' timed observation sessions' : '',
                st.dbrCount > 0 ? st.dbrCount + ' Direct Behavior Ratings (mean ' + st.dbrMean + '/10)' : ''
            ].filter(Boolean).join('; '));
        }

        var secLines = ['Behavioral Assessment & Support Plan Summary (De-identified Draft)'];
        if (doc.targetBehaviors.length) secLines.push('Target Behavior(s): ' + strip(doc.targetBehaviors.join('; ')) + '.');
        if (doc.hypothesis.functionLabel) {
            secLines.push('Hypothesized Function: ' + strip(doc.hypothesis.functionLabel) + (doc.hypothesis.teamConfirmed ? ' (confirmed by school team).' : ' (draft pending team review).'));
        }
        if (doc.replacementBehavior.skill) {
            secLines.push('Replacement Skill: [Student] is being taught to ' + strip(doc.replacementBehavior.skill) + (doc.replacementBehavior.teachingPlan ? ' via ' + strip(doc.replacementBehavior.teachingPlan) : '') + '.');
        }
        if (doc.antecedentStrategies.length) {
            secLines.push('Classroom Prevention & Antecedent Supports: ' + strip(doc.antecedentStrategies.join('; ')) + '.');
        }
        if (doc.reinforcementPlan.reinforcers) {
            secLines.push('Reinforcement Plan: ' + strip(doc.reinforcementPlan.reinforcers) + (doc.reinforcementPlan.schedule ? ' (' + strip(doc.reinforcementPlan.schedule) + ')' : '') + '.');
        }
        if (doc.goals.length) {
            secLines.push('Behavioral Goals: ' + strip(doc.goals.map(function (g) { return g.text; }).join('; ')) + '.');
        }
        if (doc.reviewDate) {
            secLines.push('Planned Review Date: ' + strip(doc.reviewDate) + '.');
        }

        return {
            version: 1,
            source: 'behavior-lens',
            targetSectionName: 'Behavioral Assessment & Support Plan',
            factChunks: factChunks,
            prePopulatedSection: secLines.join('\n\n'),
            summary: {
                status: doc.status,
                abcCount: Number(st.abcCount) || 0,
                obsCount: Number(st.obsCount) || 0,
                dbrCount: Number(st.dbrCount) || 0
            },
            generatedAt: new Date().toISOString()
        };
    }

    window.AlloModules.BehaviorLensWorkspace = Object.freeze({
        stripIdentifiersForHandoff: stripIdentifiersForHandoff,
        buildClassroomAccommodationsPreset: buildClassroomAccommodationsPreset,
        buildReportWriterBehaviorTransfer: buildReportWriterBehaviorTransfer,
        emptyBipDocument: emptyBipDocument,
        normalizeBipDocument: normalizeBipDocument,
        mergeBipDocumentPatch: mergeBipDocumentPatch,
        buildCanonicalBipDocument: buildCanonicalBipDocument,
        normalizeDbrRatings: normalizeDbrRatings,
        summarizeDbrSeries: summarizeDbrSeries,
        normalizeFbaInterviews: normalizeFbaInterviews,
        createHydrationGuard: createHydrationGuard,
        emptyStudentProfile: emptyStudentProfile,
        normalizeWorkspace: normalizeWorkspace,
        sameWorkspaceContent: sameWorkspaceContent,
        normalizeRevision: normalizeRevision,
        workspaceRevision: workspaceRevision,
        parseDirtyMarker: parseDirtyMarker,
        sameWorkspaceEdit: sameWorkspaceEdit,
        sameWorkspaceSnapshot: sameWorkspaceSnapshot,
        findLatestTabDraft: findLatestTabDraft,
        WORKSPACE_VERSION: WORKSPACE_VERSION,
        MAX_TARGET_BEHAVIORS: MAX_TARGET_BEHAVIORS,
        MAX_DELETED_ABC_ENTRIES: MAX_DELETED_ABC_ENTRIES,
        MAX_AUDIT_EVENTS: MAX_AUDIT_EVENTS,
        MAX_WORKFLOW_DIAGNOSTICS: MAX_WORKFLOW_DIAGNOSTICS,
        MAX_TOOL_STATE_BYTES: MAX_TOOL_STATE_BYTES,
        MAX_WORKSPACE_IMPORT_BYTES: MAX_WORKSPACE_IMPORT_BYTES,
        MAX_SHARED_WORKSPACE_IMPORT_BYTES: MAX_SHARED_WORKSPACE_IMPORT_BYTES,
        LOCAL_WORKSPACE_SAVE_DELAY_MS: LOCAL_WORKSPACE_SAVE_DELAY_MS,
        COLLECTION_DEFAULT_PAGE_SIZE: COLLECTION_DEFAULT_PAGE_SIZE,
        COLLECTION_MAX_PAGE_SIZE: COLLECTION_MAX_PAGE_SIZE,
        paginateCollection: paginateCollection,
        boundedText: boundedText,
        normalizeToken: normalizeToken,
        stableHash: stableHash,
        canonicalBehaviorId: canonicalBehaviorId,
        normalizeIsoTimestamp: normalizeIsoTimestamp,
        normalizeTimezoneOffset: normalizeTimezoneOffset,
        localDayKey: localDayKey,
        parseLocalDateBoundary: parseLocalDateBoundary,
        normalizeTargetBehaviors: normalizeTargetBehaviors,
        resolveCanonicalBehavior: resolveCanonicalBehavior,
        normalizeIntensity: normalizeIntensity,
        normalizeAbcEntry: normalizeAbcEntry,
        normalizeAbcEntries: normalizeAbcEntries,
        normalizeObservationSession: normalizeObservationSession,
        normalizeObservationSessions: normalizeObservationSessions,
        normalizeToolState: normalizeToolState,
        summarizeIntensity: summarizeIntensity,
        observationWindow: observationWindow,
        observationSpans: observationSpans,
        groupByCanonicalBehavior: groupByCanonicalBehavior,
        groupByLocalDay: groupByLocalDay,
        filterByDateRange: filterByDateRange,
        summarizeExposure: summarizeExposure,
        calculateIncidentRate: calculateIncidentRate,
        summarizePhases: summarizePhases,
        inspectAbcData: inspectAbcData,
        dataFingerprint: dataFingerprint,
        legacyDataFingerprint: legacyDataFingerprint,
        selectStratifiedEntries: selectStratifiedEntries,
        createAnalysisProvenance: createAnalysisProvenance,
        isAnalysisStale: isAnalysisStale,
        createAuditEvent: createAuditEvent,
        appendBounded: appendBounded,
        softDeleteAbcEntries: softDeleteAbcEntries,
        restoreDeletedAbcEntry: restoreDeletedAbcEntry,
        utf8ByteLength: utf8ByteLength,
        formatByteSize: formatByteSize,
        createWorkspacePersistenceScheduler: createWorkspacePersistenceScheduler,
        flushWorkspacePersistence: flushWorkspacePersistence,
        createLocalWorkspaceWritePlan: createLocalWorkspaceWritePlan,
        assessLocalStorageWrite: assessLocalStorageWrite,
        parseCsvRows: parseCsvRows,
        validateWorkspaceImport: validateWorkspaceImport,
        validateSharedWorkspaceImport: validateSharedWorkspaceImport,
        persistLocalWorkspace: persistLocalWorkspace,
        acknowledgeCloudWorkspace: acknowledgeCloudWorkspace,
        commitCloudWorkspace: commitCloudWorkspace,
        mergeRosterEntries: mergeRosterEntries,
        hasWorkspaceData: hasWorkspaceData,
        loadStudentWorkspace: loadStudentWorkspace
    });
})();
