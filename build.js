#!/usr/bin/env node
/**
 * AlloFlow Build Script
 * 
 * Transforms AlloFlowANTI.txt → desktop/web-app/src/App.jsx
 * with automatic CDN hash management.
 *
 * Usage:
 *   node build.js --mode=dev     Load modules from local paths (for npm start)
 *   node build.js --mode=dev --shell-only  Regenerate app sources without copying unrelated assets
 *   node build.js --dry-run      Check the current shell and delivered files without regenerating them
 *   node build.js --mode=prod    Load modules from CDN with auto-detected git hash
 *   node build.js --mode=prod --hash=abc1234   Use a specific hash
 *   node build.js --copy-student-shell        Publish the compiled app at public/app/
 *
 * What it does:
 *   1. Reads AlloFlowANTI.txt
 *   2. Finds all loadModule(...) CDN URLs
 *   3. Replaces them with local paths (dev) or hashed CDN URLs (prod)
 *   4. Writes the result to desktop/web-app/src/App.jsx
 */

const fs = require('fs');
const path = require('path');
const { execFileSync, execSync } = require('child_process');
const { createHash } = require('crypto');
const { assertBuiltDelivery, buildManifest: buildBrowserDeliveryManifest, buildHostBlock: buildBrowserDeliveryHostBlock, replaceHostBlock: replaceBrowserDeliveryHostBlock } = require('./dev-tools/build_browser_delivery_manifest.cjs');
const { assertVendorAssets, assertOptionalHost, buildBlock: buildOptionalDeliveryBlock, replaceBlock: replaceOptionalDeliveryBlock } = require('./dev-tools/build_optional_browser_delivery_policy.cjs');
const { assertPrivateLoaderCoverage } = require('./dev-tools/check_private_loader_coverage.cjs');
const { readManifest: readRuntimeGraphManifest, regular: readRuntimeGraphFile, assertRuntimeAssets, assertRuntimeHost,
    buildBlock: buildRuntimeGraphBlock, replaceBlock: replaceRuntimeGraphBlock } = require('./dev-tools/build_runtime_graph_delivery_policy.cjs');

// ── Parse CLI args ──────────────────────────────────────────────
const args = process.argv.slice(2);
const getArg = (name) => {
    const match = args.find(a => a.startsWith(`--${name}=`));
    return match ? match.split('=')[1] : null;
};
const hasFlag = (name) => args.includes(`--${name}`);

const mode = getArg('mode') || 'dev';
const explicitHash = getArg('hash');
const dryRun = hasFlag('dry-run');
const forceFlag = hasFlag('force');

// These commands can launch independent builders or publish a directory before
// the shell reaches its final write guard. Fail before invoking any of them.
if (dryRun && (hasFlag('compile') || getArg('compile-only') !== null || hasFlag('copy-student-shell'))) {
    console.error('--dry-run checks existing files and cannot be combined with --compile, --compile-only or --copy-student-shell.');
    process.exit(1);
}

if (!['dev', 'prod'].includes(mode)) {
    console.error('❌ Invalid mode. Use --mode=dev or --mode=prod');
    process.exit(1);
}

// ── Paths ───────────────────────────────────────────────────────
const ROOT = __dirname;
const SOURCE = path.join(ROOT, 'AlloFlowANTI.txt');
const OUTPUT = path.join(ROOT, 'desktop/web-app', 'src', 'App.jsx');
const BACKUP = path.join(ROOT, 'desktop/web-app', 'src', 'AlloFlowANTI.txt');
const STUDENT_SHELL_BUILD_DIR = path.join(ROOT, 'desktop/web-app', 'build');
const STUDENT_SHELL_PUBLIC_DIR = path.join(ROOT, 'desktop/web-app', 'public', 'app');
const STUDENT_SHELL_CDN_DIR = path.join(ROOT, 'app');
const STUDENT_SHELL_ENTRIES = [
    'index.html',
    'asset-manifest.json',
    'manifest.json',
    'sw.js',
    'qrcode.js',
    'ai_backend_module.js',
    'alloflow_desktop_bridge.js',
    'alloflow_update.js',
    'static',
    'lame.min.js',
    'vendor/vexflow-5.0.0/vexflow.js',
    'vendor/jsonrepair-3.15.0.min.js',
    'vendor/jszip-3.10.1.min.js',
    'vendor/pptxgenjs-3.12.0.bundle.js',
    'vendor/lz-string-1.4.4.min.js',
    'vendor/idb-keyval-6.2.0.umd.min.js',
    'vendor/three-r128/three.min.js',
    'vendor/three-r128/OrbitControls.js',
    // The shell asks for ./vendor/ scripts and ./fonts/; without these Pages answers with HTML.
    'vendor',
    'fonts',
    // Finished sample lesson verified by desktop/web-app/postbuild.js (FINISHED_EXAMPLE).
    'allopacks/current/photosynthesis_grade7.allopack.json',
];
const CLOUDFLARE_MAX_FILE_BYTES = 25 * 1024 * 1024;

function writeWorkspaceFileAtomic(file, content, encoding = 'utf8') {
    const absolute = path.resolve(file);
    const workspacePrefix = path.resolve(ROOT) + path.sep;
    if (!absolute.startsWith(workspacePrefix)) throw new Error(`Refusing to write outside the workspace: ${absolute}`);
    const writeGeneratedAtomic = require('./dev-tools/write_generated_atomic.cjs');
    const payload = Buffer.isBuffer(content) ? content : Buffer.from(String(content), encoding);
    writeGeneratedAtomic(absolute, payload);
}

function publishStudentShell() {
    const sourceIndex = path.join(STUDENT_SHELL_BUILD_DIR, 'index.html');
    if (!fs.existsSync(sourceIndex)) {
        throw new Error('Compiled app not found. Run npm run build in desktop/web-app first.');
    }

    const html = fs.readFileSync(sourceIndex, 'utf8');
    if (!html.includes('<div id="root"></div>') || Buffer.byteLength(html, 'utf8') < 1024
        || !html.includes('./static/js/main.') || !html.includes('./static/css/main.')) {
        throw new Error('Compiled split shell is missing its root or hashed boot assets.');
    }
    const { assertReleaseDigests } = require('./desktop/web-app/postbuild.js');
    assertReleaseDigests(STUDENT_SHELL_BUILD_DIR);
    assertBuiltDelivery({ root: ROOT, buildDir: STUDENT_SHELL_BUILD_DIR });
    assertOptionalHost({ root: ROOT, buildDir: STUDENT_SHELL_BUILD_DIR });
    const runtimeDelivery = assertRuntimeHost({ root: ROOT, buildDir: STUDENT_SHELL_BUILD_DIR });
    if (!/navigator\.serviceWorker\.register\((['"])\.\/sw\.js\1,\s*\{\s*scope:\s*(['"])\.\/\2,\s*updateViaCache:\s*(['"])none\3\s*\}\)/.test(html)) {
        throw new Error('Student shell must have scoped relative service-worker registration before release hashing.');
    }

    const copyNoSymlinks = (srcPath, destPath) => {
        const st = fs.lstatSync(srcPath);
        if (st.isSymbolicLink()) {
            throw new Error('Student shell refuses symlink: ' + path.relative(ROOT, srcPath));
        }
        if (st.isDirectory()) {
            fs.mkdirSync(destPath, { recursive: true });
            for (const item of fs.readdirSync(srcPath, { withFileTypes: true })) {
                copyNoSymlinks(path.join(srcPath, item.name), path.join(destPath, item.name));
            }
        } else if (st.isFile()) {
            fs.mkdirSync(path.dirname(destPath), { recursive: true });
            fs.copyFileSync(srcPath, destPath);
        }
    };

    const replaceDirAtomic = (stagedPath, targetPath) => {
        const existingStat = fs.lstatSync(targetPath, { throwIfNoEntry: false });
        if (existingStat && existingStat.isSymbolicLink()) {
            throw new Error('Student shell target refuses symlink: ' + path.relative(ROOT, targetPath));
        }
        fs.rmSync(targetPath, { recursive: true, force: true });
        // Windows: antivirus or the indexer briefly holds freshly copied files, so renaming the
        // staged folder fails with EPERM/EACCES/EBUSY (two deploys on 2026-11-30). Retry ~30 s.
        for (let attempt = 1; ; attempt++) {
            try { fs.renameSync(stagedPath, targetPath); return; } catch (error) {
                if (!['EPERM', 'EACCES', 'EBUSY'].includes(error && error.code) || attempt >= 60) throw error;
                if (attempt === 1) console.warn('  … ' + path.relative(ROOT, targetPath) + ' is locked (' + error.code + '); retrying the rename');
                Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500);
            }
        }
    };

    fs.mkdirSync(path.dirname(STUDENT_SHELL_PUBLIC_DIR), { recursive: true });
    const publicStage = fs.mkdtempSync(path.join(path.dirname(STUDENT_SHELL_PUBLIC_DIR), '.app-stage-'));
    let cdnStage = null;
    let copiedFiles = 0;

    try {
        const shellEntries = [...new Set([...STUDENT_SHELL_ENTRIES, ...runtimeDelivery.records.map(record => record.asset)])];
        for (const entry of shellEntries) {
            const src = path.join(STUDENT_SHELL_BUILD_DIR, entry);
            if (!fs.existsSync(src)) continue;
            const dest = path.join(publicStage, entry);
            copyNoSymlinks(src, dest);
        }

        const publishedIndex = path.join(publicStage, 'index.html');
        // postbuild normalizes paths BEFORE hashing. Never edit approved HTML here.
        const publishedHtml = fs.readFileSync(publishedIndex, 'utf8');
        if (publishedHtml !== html) throw new Error('Student shell HTML changed while copying the approved release.');

        const publishedSw = path.join(publicStage, 'sw.js');
        let sw = fs.readFileSync(publishedSw, 'utf8');
        if (!sw.includes("const CACHE_NAME = 'alloflow-v") || !sw.includes("keys.filter(k => k.startsWith('alloflow-v') && k !== CACHE_NAME)")) {
            throw new Error('Student shell service-worker cache anchors were not found.');
        }
        sw = sw
            .replace("const CACHE_NAME = 'alloflow-v", "const CACHE_NAME = 'alloflow-student-shell-v")
            .replace("keys.filter(k => k.startsWith('alloflow-v') && k !== CACHE_NAME)", "keys.filter(k => k.startsWith('alloflow-student-shell-v') && k !== CACHE_NAME)");
        fs.writeFileSync(publishedSw, sw, 'utf8');
        assertReleaseDigests(publicStage);
        assertRuntimeAssets({ root: ROOT, buildDir: publicStage });

        const oversized = [];
        const scan = (dir) => {
            for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
                const itemPath = path.join(dir, item.name);
                const st = fs.lstatSync(itemPath);
                if (st.isSymbolicLink()) {
                    throw new Error('Student shell staged output contains symlink: ' + path.relative(ROOT, itemPath));
                }
                if (st.isDirectory()) scan(itemPath);
                else if (st.isFile()) {
                    copiedFiles += 1;
                    if (st.size >= CLOUDFLARE_MAX_FILE_BYTES) {
                        oversized.push(path.relative(ROOT, itemPath));
                    }
                }
            }
        };
        scan(publicStage);
        if (oversized.length) {
            throw new Error('Student shell contains Cloudflare-ineligible files: ' + oversized.join(', '));
        }

        fs.mkdirSync(path.dirname(STUDENT_SHELL_CDN_DIR), { recursive: true });
        cdnStage = fs.mkdtempSync(path.join(path.dirname(STUDENT_SHELL_CDN_DIR), '.app-cdn-stage-'));
        copyNoSymlinks(publicStage, cdnStage);

        replaceDirAtomic(publicStage, STUDENT_SHELL_PUBLIC_DIR);
        replaceDirAtomic(cdnStage, STUDENT_SHELL_CDN_DIR);
    } finally {
        if (fs.existsSync(publicStage)) fs.rmSync(publicStage, { recursive: true, force: true });
        if (cdnStage && fs.existsSync(cdnStage)) fs.rmSync(cdnStage, { recursive: true, force: true });
    }

    console.log('Published student shell: ' + path.relative(ROOT, STUDENT_SHELL_PUBLIC_DIR)
        + ' + ' + path.relative(ROOT, STUDENT_SHELL_CDN_DIR)
        + ' (' + copiedFiles + ' files each, split shell with precached assets)');
}


// ── CDN base (May 12 2026) ──────────────────────────────────────
// Switched from jsdelivr (cdn.jsdelivr.net/gh/Apomera/AlloFlow@<hash>/<file>)
// to Cloudflare Pages because jsdelivr started returning GitHub's "429:
// Too Many Requests" plaintext as response bodies, causing ~30-40 of 127
// modules to [CDN-FAIL] every cold load. Cloudflare Pages serves the files
// directly from its edge network — no GitHub API in the request path, no
// rate-limit cascade. URLs no longer need a @hash because Cloudflare
// invalidates by content automatically when a new commit pushes to main.
const CLOUDFLARE_CDN_BASE = 'https://alloflow-cdn.pages.dev';

// ── Module definitions ──────────────────────────────────────────
// Each module: { name, filename, cdnTemplate }
const MODULES = [
    { name: 'DirectionsComposer', filename: 'view_directions_composer_module.js', cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow' },
    { name: 'PersonaWorkspace', filename: 'view_persona_workspace_module.js', cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow' },
    {
        name: 'EducatorEvaluation',
        filename: 'educator_evaluation_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        // School Rewards & Store (2026-09-02): listed so the deploy stamps its
        // URL from the file's content hash instead of a hand pin in ANTI.
        name: 'SchoolRewards',
        filename: 'school_rewards_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AlloData',
        filename: 'allo_data_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ToolCatalog',
        filename: 'tool_catalog_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'SubmissionCrypto',
        filename: 'submission_crypto_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AlloCrypto',
        filename: 'allo_crypto_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'LessonFileEnvelope',
        filename: 'lesson_file_envelope_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'LessonFileHandoff',
        filename: 'lesson_file_handoff_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },    {
        name: 'DeviceAccessCode',
        filename: 'device_access_code_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'SpeechSetup',
        filename: 'speech_setup_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AlloDeviceVault',
        filename: 'allo_device_vault_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },    {
        name: 'AlloRecoveryVaultIntegration',
        filename: 'allo_recovery_vault_integration_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'SensitiveWorkspace',
        filename: 'sensitive_workspace_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'SubmissionInbox',
        filename: 'view_submission_inbox_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'SeatingChart',
        filename: 'seating_chart_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'FirestoreSync',
        filename: 'firestore_sync_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'SafetyChecker',
        filename: 'safety_checker_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'Fluency',
        filename: 'fluency_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'PromptsLibraryModule',
        filename: 'prompts_library_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AnnotationSuiteModule',
        filename: 'annotation_suite_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'TextPipelineHelpersModule',
        filename: 'text_pipeline_helpers_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AdaptiveControllerModule',
        filename: 'adaptive_controller_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'StandardsContext',
        filename: 'standards_context_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'InstructionalContext',
        filename: 'instructional_context_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'GenerationMatrix',
        filename: 'generation_matrix_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'StandardsProvider',
        filename: 'standards_provider_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'LearningWebRegistry',
        filename: 'learning_web_registry_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        // Unified, accessible 2D Learning Web surface. The host lazy-loads this
        // module only when Explore is opened; the registry remains the durable
        // project-scoped source of graph snapshots.
        name: 'LearningWebExplorer',
        filename: 'learning_web_explorer_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'QuestionBoardContract',
        filename: 'question_board_contract_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'QuestionBoardTransport',
        filename: 'question_board_transport_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'QuestionBoardView',
        filename: 'question_board_view_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AgentCoreContracts',
        filename: 'agent_core_contracts_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AgentCoreBlueprintService',
        filename: 'agent_core_blueprint_service_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AgentCoreUIAdapter',
        filename: 'agent_core_ui_adapter_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'UdlChatModule',
        filename: 'udl_chat_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AdventureRubric',
        filename: 'adventure_rubric_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'PersonaRigor',
        filename: 'persona_rigor_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'SocraticRigor',
        filename: 'socratic_rigor_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AdventureHandlersModule',
        filename: 'adventure_handlers_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'GlossaryHelpersModule',
        filename: 'glossary_helpers_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ViewRenderersModule',
        filename: 'view_renderers_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AudioHelpersModule',
        filename: 'audio_helpers_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'KaraokeAudioStoreModule',
        filename: 'karaoke_audio_store_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'WordTimingModule',
        filename: 'word_timing_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'SessionTransportModule',
        filename: 'session_transport_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ReadAloudAudioServiceModule',
        filename: 'read_aloud_audio_service_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ReadAloudArtifactContractModule',
        filename: 'read_aloud_artifact_contract_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ReadAloudArtifactAudioModule',
        filename: 'read_aloud_artifact_audio_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'PersonaSessionArtifactModule',
        filename: 'persona_session_artifact_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'GenerationHelpersModule',
        filename: 'generation_helpers_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AlloQuestContract',
        filename: 'allo_quest_contract_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'MiscHandlersModule',
        filename: 'misc_handlers_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'PureHelpersModule',
        filename: 'pure_helpers_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'MathHelpersModule',
        filename: 'math_helpers_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'MathManipulativeGraderModule',
        filename: 'math_manipulative_grader_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'CmapHandlersModule',
        filename: 'concept_map_handlers_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'GenDispatcherModule',
        filename: 'generate_dispatcher_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'PhaseKHelpersModule',
        filename: 'phase_k_helpers_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'PhaseNHelpersModule',
        filename: 'phase_n_misc_helpers_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'PhaseOHandlersModule',
        filename: 'phase_o_misc_handlers_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AdventureSessionHandlersModule',
        filename: 'adventure_session_handlers_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'TextUtilityHelpersModule',
        filename: 'text_utility_helpers_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ViewDbqModule',
        filename: 'view_dbq_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ViewTimelineModule',
        filename: 'view_timeline_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ViewGlossaryModule',
        filename: 'view_glossary_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ViewOutlineModule',
        filename: 'view_outline_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ViewFaqModule',
        filename: 'view_faq_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ViewSentenceFramesModule',
        filename: 'view_sentence_frames_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ViewBrainstormModule',
        filename: 'view_brainstorm_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ViewImageModule',
        filename: 'view_image_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ViewAnalysisModule',
        filename: 'view_analysis_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ViewQuizModule',
        filename: 'view_quiz_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ViewSimplifiedModule',
        filename: 'view_simplified_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ViewMathModule',
        filename: 'view_math_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'LessonTeachingScriptModule',
        filename: 'lesson_teaching_script_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'LessonTeachingResearchModule',
        filename: 'lesson_teaching_research_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'LessonTeachingScriptHostModule',
        filename: 'lesson_teaching_script_host_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ViewLessonTeachingScriptModule',
        filename: 'view_lesson_teaching_script_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ViewLessonPlanModule',
        filename: 'view_lesson_plan_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ViewAlignmentReportModule',
        filename: 'view_alignment_report_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ViewWordSoundsPreviewModule',
        filename: 'view_word_sounds_preview_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ViewGeminiBridgeModule',
        filename: 'view_gemini_bridge_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ViewConceptSortModule',
        filename: 'view_concept_sort_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ViewPersonaChatModule',
        filename: 'view_persona_chat_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ViewSpotlightTourModule',
        filename: 'view_spotlight_tour_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ViewProjectSettingsModule',
        filename: 'view_project_settings_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ViewLaunchPadModule',
        filename: 'view_launch_pad_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ViewAdventureModule',
        filename: 'view_adventure_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ExportHandlersModule',
        filename: 'export_handlers_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'LargeFileModule',
        filename: 'large_file_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'KeyConceptMapModule',
        filename: 'key_concept_map_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'UtilsPure',
        filename: 'utils_pure_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'MiscComponents',
        filename: 'misc_components_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'RemediationAudio',
        filename: 'remediation_audio_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'StemLab',
        filename: 'stem_lab/stem_lab_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'DiagnosisEligibility',
        filename: 'stem_lab/stem_tool_eligibility.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'MaineSldPractice',
        filename: 'maine_sld_practice_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'WordSoundsModal',
        filename: 'word_sounds_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'VoiceCommandsView',
        filename: 'view_voice_commands_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'KaraokeEncoder',
        filename: 'karaoke_encoder_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'MailboxTransport',
        filename: 'mailbox_transport_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'MailboxLiteCodec',
        filename: 'mailbox_lite_codec_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'HubPluginLoader',
        filename: 'hub_plugin_loader_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'PacketExports',
        filename: 'packet_exports_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'LiveSessionRouting',
        filename: 'live_session_routing_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'MailboxLive',
        filename: 'mailbox_live_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'MailboxScriptSource',
        filename: 'mailbox_script_source_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'BehaviorLensWorkspace',
        filename: 'behavior_lens_workspace_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'BehaviorLens',
        filename: 'behavior_lens_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'BehaviorLensLearning',
        filename: 'behavior_lens_learning_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AlloSheetTransferAdapter',
        filename: 'allo_sheet/transfer_adapter.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AlloSheetHostBridge',
        filename: 'allo_sheet/host_bridge.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ReportWriter',
        filename: 'report_writer_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'CinematicStudio',
        filename: 'cinematic_studio_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AlloStudio',
        filename: 'studio_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'BrandProfile',
        filename: 'brand_profile_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'BrandProfileEditor',
        filename: 'brand_profile_editor_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'StudentAnalytics',
        filename: 'student_analytics_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'SymbolStudio',
        filename: 'symbol_studio_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AlloHaven',
        filename: 'allohaven_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'Voice',
        filename: 'voice_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'GamesBundle',
        filename: 'games_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'SelHub',
        filename: 'sel_hub/sel_hub_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'Advisory',
        filename: 'packets_sel_scope_sequence.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AlloPediaK3',
        filename: 'allopedia_k3_articles.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'CommunityCatalog',
        filename: 'catalog_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ReadingLibrary',
        filename: 'reading_library_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'LexicalGraph',
        filename: 'lexical_graph_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'LinguaPractice',
        filename: 'lingua_practice_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'TestPrepHub',
        filename: 'test_prep_hub_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'TimelineStudio',
        filename: 'timeline_studio_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AccessibilityEvidence',
        filename: 'accessibility_evidence_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AccessibilityLab',
        filename: 'accessibility_lab_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AuditRemediator',
        filename: 'audit_remediator_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'QuizModeStrategies',
        filename: 'quiz_mode_strategies.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'QuizAIHelpers',
        filename: 'quiz_ai_helpers.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'QuizLiveAggregators',
        filename: 'quiz_live_aggregators.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'QuickStartWizard',
        filename: 'quickstart_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AlloBot',
        filename: 'allobot_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'TeacherModule',
        filename: 'teacher_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'StoryForge',
        filename: 'story_forge_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'LitLab',
        filename: 'story_stage_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'MindMap',
        filename: 'mind_map_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        // Shared ConceptGraph format + spine + adapters (acg/v1). No loadModule()
        // call in AlloFlowANTI.txt — Throughline lazy-loads it from the CDN at
        // click time; this entry just gets it copied to desktop/web-app/public.
        name: 'ConceptGraphEngine',
        filename: 'concept_graph_engine_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        // Orbitable WebGL 3D renderer for acg/v1 (lazy-loaded by Throughline's
        // "View in 3D"; lazy-loads three.js itself, falls back to the outline).
        name: 'ConceptGraph3D',
        filename: 'concept_graph_3d_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        // Method-of-loci 3D walk for the 'Memory Palace' organizer (lazy-loaded
        // by view_renderers; shares the three.js download with ConceptGraph3D).
        name: 'MemoryPalace',
        filename: 'memory_palace_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        // Gemini primitive-assembly sculptures (p3d/1) — lazy sidecar of the
        // Memory Palace / AlloHaven 3D walks.
        name: 'Prim3D',
        filename: 'prim3d_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        // Shared 3D Print Lab inspection, estimation and private handoff contract.
        name: 'PrintableModel',
        filename: 'printable_model_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        // Reusable WebXR layer (allovr/1) — feature-detected Enter-VR + rig +
        // controllers + locomotion + comfort vignette + grab, for any three.js
        // STEM scene. Lazy sidecar (loaded only when a headset is present).
        name: 'AlloVR',
        filename: 'allo_vr_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        // Giant primitive landmarks (landmark/1) — one per room in the 3D worlds;
        // renders via Prim3D at building scale. Lazy sidecar of the haven walk.
        name: 'Landmark',
        filename: 'landmark_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        // CC0 collectibles catalog + GLTFLoader (glblib/1) — the shop lane, with
        // a Prim3D fallback so items render before any .glb asset exists.
        name: 'GlbLibrary',
        filename: 'glb_library_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'VisualPanelModule',
        filename: 'visual_panel_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'WordSoundsSetupModule',
        filename: 'word_sounds_setup_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'WordPractice',
        filename: 'word_practice_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AdventureModule',
        filename: 'adventure_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'TimelineRevisionModule',
        filename: 'timeline_revision_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'StudentInteractionModule',
        filename: 'student_interaction_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'MathFluency',
        filename: 'math_fluency_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        // Math Studio — the former STEM Lab Create tab, math-owned
        // (docs/math_create_migration_plan.md).
        name: 'MathCreate',
        filename: 'math_create_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'UIModalsModule',
        filename: 'ui_modals_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'UIFontLibrary',
        filename: 'ui_font_library_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'VoiceConfig',
        filename: 'voice_config_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'CanvasTips',
        filename: 'canvas_tips_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'KokoroOfferModal',
        filename: 'view_kokoro_offer_modal_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ConfirmDialog',
        filename: 'view_confirm_dialog_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'PromptDialog',
        filename: 'view_prompt_dialog_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'HintsModal',
        filename: 'view_hints_modal_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'XPModal',
        filename: 'view_xp_modal_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'StorybookExportModal',
        filename: 'view_storybook_export_modal_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'InfoModal',
        filename: 'view_info_modal_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'VideoLibrary',
        filename: 'view_video_library_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'VideoRefPlayer',
        filename: 'view_video_ref_player_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'SessionModal',
        filename: 'view_session_modal_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'LiveSessionDockView',
        filename: 'view_live_session_dock_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'FullPackRunView',
        filename: 'view_full_pack_run_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'LessonMapView',
        filename: 'view_lesson_map_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'LiveShareView',
        filename: 'live_share_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ShareSessionSurfaces',
        filename: 'view_share_session_surfaces_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'VideoStudioHostBridgeView',
        filename: 'video_studio_host_bridge_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AlloCommands',
        filename: 'allo_commands_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'HostHandlers',
        filename: 'host_handlers_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AlloCommandContext',
        filename: 'allo_command_context_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'CanvasRecoveryDialogView',
        filename: 'view_canvas_recovery_dialog_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ColdPathSurfaces',
        filename: 'view_cold_path_surfaces_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ResourceContext',
        filename: 'view_resource_context_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ColdPathScreens',
        filename: 'view_cold_path_screens_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'EndSessionPreview',
        filename: 'view_end_session_preview_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AssignmentCenter',
        filename: 'view_assignment_center_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'DirectionsResult',
        filename: 'view_directions_result_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'SocraticChat',
        filename: 'view_socratic_chat_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'GlobalLevelUpModal',
        filename: 'view_global_level_up_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'HeaderBar',
        filename: 'view_header_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'GuidedModeBanner',
        filename: 'view_guided_mode_banner_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'LiveLessonRun',
        filename: 'view_live_lesson_run_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'StudentJoinPanel',
        filename: 'view_student_join_panel_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'StudentSaveAdventurePanel',
        filename: 'view_student_save_adventure_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'SidebarTabsNav',
        filename: 'view_sidebar_tabs_nav_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'UDLGuideButton',
        filename: 'view_udl_guide_button_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'TeacherHistoryTab',
        filename: 'view_teacher_history_tab_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'HistoryPanel',
        filename: 'view_history_panel_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'FabStack',
        filename: 'view_fab_stack_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'StudyTimerModal',
        filename: 'view_study_timer_modal_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'EducatorHubModal',
        filename: 'view_educator_hub_modal_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'VisualSupportsModal',
        filename: 'view_visual_supports_modal_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'LearningHubModal',
        filename: 'view_learning_hub_modal_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'OpenGrooveCore',
        filename: 'music_studio/open_groove_core.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'OpenGrooveScheduler',
        filename: 'music_studio/open_groove_scheduler.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'OpenGrooveAudio',
        filename: 'music_studio/open_groove_audio.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'OpenGrooveStudio',
        filename: 'music_studio/open_groove_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ClozeInteractionPanel',
        filename: 'view_cloze_interaction_panel_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'LabelPositions',
        filename: 'label_positions_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'UILanguageSelector',
        filename: 'ui_language_selector_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AudioBanks',
        filename: 'audio_banks_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'WordAudioShardClient',
        filename: 'word_audio_shard_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'VerificationPolicy',
        filename: 'verification_policy_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ReviewDocumentSession',
        filename: 'review_document_session_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'SemanticReview',
        filename: 'semantic_review_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'DocBuilderRenderer',
        filename: 'doc_builder_renderer_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'PdfAuditView',
        filename: 'view_pdf_audit_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'DocumentExportersModule',
        filename: 'document_exporters_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ModuleScopeExtras',
        filename: 'module_scope_extras_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ExportPreviewView',
        filename: 'view_export_preview_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'MiscModals',
        filename: 'view_misc_modals_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'GeminiBridge',
        filename: 'view_gemini_bridge_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'MiscPanels',
        filename: 'view_misc_panels_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'OwnSources',
        filename: 'own_sources_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AppStyles',
        filename: 'app_styles_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'LiveAac',
        filename: 'live_aac_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'SharedActivity',
        filename: 'shared_activity_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'GuidedModeConfig',
        filename: 'guided_mode_config_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'UIPolish',
        filename: 'ui_polish_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'SidebarPanels',
        filename: 'view_sidebar_panels_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'SidebarActivities',
        filename: 'view_sidebar_activities_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'SidebarPractice',
        filename: 'view_sidebar_practice_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ImmersiveReaderModule',
        filename: 'immersive_reader_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'PersonaUIModule',
        filename: 'persona_ui_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'DocPipelineModule',
        filename: 'doc_pipeline_browser_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'PdfTagging',
        filename: 'pdf_tagging_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'PdfRemediation',
        filename: 'pdf_remediation_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ContentEngineModule',
        filename: 'content_engine_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'GeminiAPI',
        filename: 'gemini_api_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'TTS',
        filename: 'tts_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'Personas',
        filename: 'personas_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'Export',
        filename: 'export_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'LivePolling',
        filename: 'live_polling_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'NoteTakingTemplatesModule',
        filename: 'note_taking_templates_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AnchorChartsModule',
        filename: 'anchor_charts_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ImageAssetEditorModule',
        filename: 'image_asset_editor_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AltTextModule',
        filename: 'alt_text_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'MemoryAidModule',
        filename: 'memory_aid_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ResourceReadAloudModule',
        filename: 'resource_read_aloud_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'StudioResponseModule',
        filename: 'studio_response_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'AppliedChallengeModule',
        filename: 'applied_challenge_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ConceptPictionaryModule',
        filename: 'concept_pictionary_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'PoetTree',
        filename: 'poet_tree_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'PdCore',
        filename: 'pd_core_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ConceptQuestEngineModule',
        filename: 'concept_quest_engine.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ConceptQuestSoloModule',
        filename: 'concept_quest_solo_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'ConceptQuestTeacherModule',
        filename: 'concept_quest_teacher_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    },
    {
        name: 'EscapeRoomModule',
        filename: 'escape_room_module.js',
        cdnBase: 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow'
    }
];

// Plugin files loaded via the setTimeout plugin loader (not loadModule)
// build.js updates their CDN hash in the pluginCdnBase variable
const PLUGIN_FILES = [
    'allo_provenance_module.js',
    'error_reporter_module.js',
    'sped_timelines_module.js',
    'standards_snapshots/ma-science-grade-5.js',
    'standards_snapshots/ccss-math.js',
    'standards_snapshots/ccss-ela.js',
    'ai_backend_module.js',
    'psychometric_probes.json',
    'psychometric_math_probes.json',
    'psychometric_literacy_probes.json',
    'kokoro_tts_loader.js',
    'kokoro_fast_tts_loader.js',
    'piper_tts_loader.js',
    'liblouis_braille_loader.js',
    'sre_loader.js',
    'mathlive_loader.js',
    'data_kernel_loader.js',
    'phonics_g2p_loader.js',
    'translate_loader.js',
    'dictionary_loader.js',
    // The offline English word bank (Packets' AlloVocabBank). The glossary's built-in
    // dictionary loads it on demand; unlisted, the loader refused it and the app fell back
    // to the dictionary loader's core shards only (no extended words, phrases or checks).
    'packets_vocab_bank_en.js',
    'sd_turbo_loader.js',
    'word_sounds_phonemes_en.js',
    'word_sounds_pronunciations.js',
    // The reader's English syllable table, loaded on demand by the syllable
    // editor. Unlisted, it was not on the approved delivery list and the
    // loader refused it (tests/plugin_loader_files_are_approved.test.js).
    'syllable_table_en.js',
    // Main-stress add-on for that table (~20 KB gzip): the glossary bolds the
    // stressed syllable without word_sounds_pronunciations.js.
    'syllable_stress_en.js',
    'packet_check_builder.js',
    // Packets helpers the main app loads on demand: the results reader (submission
    // inbox, Word Sounds), the check directions (student analytics), and the audio
    // kit with its MP3 encoder (Word Sounds). Unlisted, the loader refused all four
    // (tests/plugin_loader_files_are_approved.test.js).
    'packets_results_reader.js',
    'packets_check_directions.js',
    'packets_audio_kit.js',
    'lame.min.js',
    // AlloHaven Arcade modes are lazy-loaded with pluginCdnBase. Keep local
    // desktop builds self-contained so live classroom activities do not depend
    // on the public CDN (and so a freshly built palace can be QA'd before push).
    'arcade_mode_sage_launcher.js',
    'arcade_mode_boss_encounter.js',
    'arcade_mode_realm_builder.js',
    'arcade_mode_concept_atlas.js',
    'arcade_mode_modelun.js',
    'arcade_mode_concept_pictionary.js',
    'stem_lab/stem_tool_machinelab.js',
    'stem_lab/stem_tool_arccity.js',
    'stem_lab/stem_tool_dna.js',
    'stem_lab/stem_tool_unitconvert.js',
    'stem_lab/stem_tool_logiclab.js',
    'stem_lab/stem_tool_cellular.js',
    'stem_lab/stem_tool_accesslens.js',
    'stem_lab/stem_tool_alphafold.js',
    'stem_lab/stem_data_cellatlas_muraro.js',
    'stem_lab/stem_tool_cellatlas.js',
    'stem_lab/stem_tool_datalab.js',
    'stem_lab/stem_tool_simshelf.js',
    'stem_lab/stem_tool_circuitshelf.js',
    'stem_lab/stem_tool_moleculeshelf.js',
    'stem_lab/stem_tool_particlelab3d.js',
    'stem_lab/stem_tool_zoomgallery.js',
    'stem_lab/stem_tool_timeline.js',
    'stem_lab/stem_tool_scaleexplorer.js',
    'stem_lab/stem_tool_probability.js',
    'stem_lab/stem_tool_calculus.js',
    'stem_lab/stem_tool_galaxy.js',
    'stem_lab/stem_tool_datastudio.js',
    'stem_lab/stem_tool_dataplot.js',
    'stem_lab/stem_tool_geo.js',
    'stem_lab/stem_tool_gisstudio.js',
    'stem_lab/stem_tool_fractions.js',
    'stem_lab/stem_tool_manipulatives.js',
    'stem_lab/stem_tool_money.js',
    'stem_lab/stem_tool_coordgrid.js',
    'stem_lab/stem_tool_angles.js',
    'stem_lab/stem_tool_archstudio.js',
    'stem_lab/stem_tool_geometryworld.js',
    'stem_lab/stem_tool_geometryworld_builder.js',
    'stem_lab/geometry_print_package.js',
    'stem_lab/stem_tool_freeforms.js',
    'stem_lab/stem_tool_geologyexplorer.js',
    'stem_lab/stem_tool_cyberdefense.js',
    'stem_lab/stem_tool_physics.js',
    'stem_lab/stem_tool_watercycle.js',
    'stem_lab/water_worlds_kernel.js',
    'stem_lab/water_worlds_view.js',
    'stem_lab/stem_tool_weathersystems.js',
    'stem_lab/stem_tool_rocks.js',
    'stem_lab/stem_tool_dissection.js',
    'stem_lab/stem_tool_behaviorlab.js',
    'stem_lab/stem_tool_schoolbehaviortoolkit.js',
    'stem_lab/stem_tool_anatomy.js',
    'stem_lab/stem_tool_decomposer.js',
    'stem_lab/stem_tool_companionplanting.js',
    'stem_lab/stem_tool_treelab.js',
    'stem_lab/stem_tool_aquarium.js',
    'stem_lab/stem_tool_ecosystem.js',
    'stem_lab/stem_tool_molecule.js',
    'stem_lab/stem_tool_solarsystem.js',
    'stem_lab/stem_tool_universe.js',
    'stem_lab/stem_tool_economicslab.js',
    'stem_lab/stem_tool_graphcalc.js',
    'stem_lab/stem_tool_algebracas.js',  // lowercase = the git filename (camelCase never got its CDN hash bumped — audit B5 casing)
    'stem_lab/stem_tool_circuit.js',
    'stem_lab/stem_tool_magnetism.js',
    'stem_lab/stem_tool_a11yauditor.js',
    'stem_lab/stem_tool_worldbuilder.js',
    'stem_lab/stem_data_skyschool_geo.js',
    'stem_lab/stem_tool_flightsim.js',
    // atcTower entry moved to the catch-up batch below; the on-disk + git filename is LOWERCASE
    // stem_tool_atctower.js (a camelCase entry 404s on case-sensitive CDNs — audit B5, 2026-06-28).
    'stem_lab/stem_tool_music.js',
    'stem_lab/stem_tool_citylab.js',
    'stem_lab/stem_tool_climateExplorer.js',
    'stem_lab/stem_tool_renewables.js',
    'stem_lab/stem_tool_pets.js',
    'stem_lab/stem_tool_fireecology.js',
    'stem_lab/stem_tool_stewardship.js',
    'stem_lab/stem_tool_fieldjourneys.js',
    'stem_lab/stem_tool_moonmission.js',
    'stem_lab/stem_tool_beehive.js',
    'stem_lab/stem_tool_butterfly.js',
    'stem_lab/stem_tool_coralreef.js',
    'stem_lab/stem_tool_spacecolony.js',
    'stem_lab/stem_tool_spacestation.js',
    'stem_lab/stem_tool_coasterlab.js',
    'stem_lab/stem_tool_spaceexplorer.js',
    'stem_lab/stem_tool_areamodel.js',
    'stem_lab/stem_tool_artstudio.js',
    'stem_lab/stem_tool_sourcebook.js',
    'stem_lab/stem_tool_openbim.js',
    'stem_lab/stem_tool_wheelandfire.js',
    'stem_lab/stem_tool_brainatlas.js',
    'stem_lab/stem_tool_cell.js',
    'stem_lab/stem_tool_chembalance.js',
    'stem_lab/stem_tool_coding.js',
    'stem_lab/stem_tool_trajectorycomputing.js',
    'stem_lab/stem_tool_epidemic.js',
    'stem_lab/stem_tool_funcgrapher.js',
    'stem_lab/stem_tool_heatlab.js',
    'stem_lab/stem_tool_nuclearlab.js',
    'stem_lab/stem_tool_parentinglab.js',
    'stem_lab/stem_tool_lawnavigator.js',
    'stem_lab/stem_tool_eligibility.js',
    'stem_lab/stem_tool_papertrail.js',
    'stem_lab/stem_tool_gamestudio.js',
    'stem_lab/stem_tool_geosandbox.js',
    'stem_lab/stem_tool_printlab.js',
    'stem_lab/stem_tool_inequality.js',
    'stem_lab/stem_tool_lifeskills.js',
    'stem_lab/stem_tool_echolocation.js',
    'stem_lab/stem_tool_multtable.js',
    'stem_lab/stem_tool_numberline.js',
    'stem_lab/stem_tool_arithmetic.js',
    'stem_lab/stem_tool_ratios.js',
    'stem_lab/stem_tool_areaperimeter.js',
    'stem_lab/stem_tool_timeschedule.js',
    'stem_lab/stem_tool_platetectonics.js',
    'stem_lab/stem_tool_punnett.js',
    'stem_lab/stem_tool_semiconductor.js',
    'stem_lab/stem_tool_titration.js',
    'stem_lab/stem_tool_volume.js',
    'stem_lab/stem_tool_wave.js',
    'stem_lab/stem_tool_oratory.js',
    'stem_lab/stem_tool_singing.js',
    'stem_lab/stem_tool_applab.js',
    'stem_lab/stem_tool_migration.js',
    'stem_lab/stem_tool_echotrainer.js',
    'stem_lab/stem_tool_bakingscience.js',
    'stem_lab/stem_tool_allobotsage.js',
    'stem_lab/stem_tool_skatelab.js',
    'stem_lab/stem_tool_statslab.js',
    'stem_lab/stem_tool_optics.js',
    'stem_lab/stem_tool_perception.js',
    'stem_lab/perception_gallery.js',
    'stem_lab/perception_gallery_scene.js',
    'stem_lab/perception_walk.js',
    'stem_lab/perception_walk_scene.js',
    'stem_lab/stem_tool_astronomy.js',
    'stem_lab/stem_tool_bridgelab.js',
    'stem_lab/stem_tool_microbiology.js',
    // Catch-up batch (Apr 30 2026): tools that were live in AlloFlowANTI/App.jsx
    // toolModules array but missing here, so build.js couldn't bump their CDN
    // hash. Fixed alongside the atcTower casing + playlab/throwlab full wiring.
    'stem_lab/stem_tool_atctower.js',  // lowercase = the on-disk + git filename (camelCase 404s on case-sensitive CDNs — audit B5)
    'stem_lab/stem_tool_throwlab.js',
    'stem_lab/stem_tool_playlab.js',
    'stem_lab/stem_tool_assessmentliteracy.js',
    'stem_lab/stem_tool_autorepair.js',
    'stem_lab/stem_tool_bikelab.js',
    'stem_lab/stem_tool_evolab.js',
    'stem_lab/stem_tool_firstresponse.js',
    'stem_lab/stem_tool_learning_lab.js',
    'stem_lab/stem_tool_consciousness.js',
    'stem_lab/stem_tool_organismid.js',
    'stem_lab/stem_tool_llm_literacy.js',
    'stem_lab/stem_tool_nutritionlab.js',
    'stem_lab/stem_tool_kitchenlab.js',
    'stem_lab/stem_tool_cephalopodlab.js',
    'stem_lab/stem_tool_roadready.js',
    'stem_lab/stem_tool_typingpractice.js',
    'stem_lab/stem_tool_weldlab.js',
    'stem_lab/stem_tool_birdlab.js',
    'stem_lab/stem_tool_raptorhunt.js',
    'stem_lab/stem_tool_swimlab.js',
    'stem_lab/stem_tool_printingpress.js',
    'stem_lab/stem_tool_aquaculture.js',
    'stem_lab/stem_tool_fisherlab.js',
    // dinolab + lumen are live tools (referenced in toolModules) but were missing here, so build.js
    // never bumped their CDN hash → Cloudflare served stale code (audit B4, 2026-06-28).
    'stem_lab/stem_tool_dinolab.js',
    'stem_lab/stem_tool_lumen.js',
    'stem_lab/stem_tool_forge.js',  // Tool Forge — teacher-gated plugin-authoring harness (Phase A; go-live is Aaron's call)
    'sel_hub/sel_safety_layer.js',  // MUST load before any sel_tool_*.js
    'sel_hub/sel_standards_alignment.js',  // standards alignment data + helper used by sel_tool_*.js About views
    'sel_hub/sel_tool_zones.js', 'sel_hub/sel_tool_emotions.js',
    'sel_hub/sel_tool_coping.js', 'sel_hub/sel_tool_mindfulness.js',
    'sel_hub/sel_tool_somaticreset.js',
    'sel_hub/sel_tool_social.js',
    'sel_hub/sel_tool_perspective.js',
    'sel_hub/sel_tool_decisions.js',
    'sel_hub/sel_tool_conflict.js',
    'sel_hub/sel_tool_advocacy.js',
    'sel_hub/sel_tool_howl.js',
    'sel_hub/sel_tool_landplace.js',
    'sel_hub/sel_tool_quietquestions.js',
    'sel_hub/sel_tool_careconstellations.js',
    'sel_hub/sel_tool_orientations.js',
    'sel_hub/sel_tool_onepageprofile.js',
    'sel_hub/sel_tool_maps.js',
    'sel_hub/sel_tool_path.js',
    'sel_hub/sel_tool_ecomap.js',
    'sel_hub/sel_tool_circlesofsupport.js',
    'sel_hub/sel_tool_genogram.js',
    'sel_hub/sel_tool_windowoftolerance.js',
    'sel_hub/sel_tool_stressbucket.js',
    'sel_hub/sel_tool_viastrengths.js',
    'sel_hub/sel_tool_wheeloflife.js',
    'sel_hub/sel_tool_thoughtrecord.js',
    'sel_hub/sel_tool_costbenefit.js',
    'sel_hub/sel_tool_tipp.js',
    'sel_hub/sel_tool_dearman.js',
    'sel_hub/sel_tool_valuescommittedaction.js',
    'sel_hub/sel_tool_sfbt.js',
    'sel_hub/sel_tool_behavioralactivation.js',
    'sel_hub/sel_tool_careercompass.js',
    'sel_hub/sel_tool_perma.js',
    'sel_hub/sel_tool_motivationalinterviewing.js',
    'sel_hub/sel_tool_crewprotocols.js',
    'sel_hub/sel_tool_griefloss.js',
    'sel_hub/sel_tool_anxietytoolkit.js',
    'sel_hub/sel_tool_sleep.js',
    'sel_hub/sel_tool_sensoryregulation.js',
    'sel_hub/sel_tool_traumapsychoed.js',
    'sel_hub/sel_tool_bodystory.js',
    'sel_hub/sel_tool_sourcesofstrength.js',
    'sel_hub/sel_tool_bigfeelings.js',
    'sel_hub/sel_tool_healthyrelationships.js',
    'sel_hub/sel_tool_substancepsychoed.js',
    'sel_hub/sel_tool_identitysupport.js',
    'sel_hub/sel_tool_disabilityvoices.js',
    'sel_hub/sel_tool_strengths.js',
    'sel_hub/sel_tool_goals.js',
    'sel_hub/sel_tool_community.js',
    'sel_hub/sel_tool_teamwork.js',
    'sel_hub/sel_tool_journal.js',
    'sel_hub/sel_tool_safety.js',
    'sel_hub/sel_tool_restorativecircle.js',
    'sel_hub/sel_tool_civicaction.js',
    'sel_hub/sel_tool_ethicalreasoning.js',
    'sel_hub/sel_tool_cultureexplorer.js',
    'sel_hub/sel_tool_growthmindset.js',
    'sel_hub/sel_tool_transitions.js',
    'sel_hub/sel_tool_friendship.js',
    'sel_hub/sel_tool_compassion.js',
    'sel_hub/sel_tool_upstander.js',
    'sel_hub/sel_tool_conflicttheater.js',
    'sel_hub/sel_tool_crisiscompanion.js',
    'sel_hub/sel_tool_digitalwellbeing.js',
    'sel_hub/sel_tool_execfunction.js',
    'sel_hub/sel_tool_peersupport.js',
    'sel_hub/sel_tool_selfadvocacy.js',
    'sel_hub/sel_tool_sociallab.js',
    'sel_hub/sel_tool_practicejourneys.js',
    'sel_hub/sel_tool_voicedetective.js'
];

// Companion-window/runtime assets are not JS modules, so they must be copied as
// folders into desktop/web-app/public for clean builds and CDN deployments.
const COMPANION_ASSET_DIRS = [
    'allo_sheet',
    'alphafold_explorer',
    'circuit_shelf',
    'mathlive-assets',
    'molecule_shelf',
    'sre-assets',
    'sim_shelf',
    'immersive_geometry',
    'life_skills_safety',
    'life_skills_repair',
    'life_skills_kitchen',
    'life_skills_outing',
    'stem_lab/kitchen_studio',
      'stem_lab/assets/astronomy',
      'stem_lab/assets/anatomy/body-surface',
    'vendor/three-r128',
    'life_skills_laundry',
    'life_skills_transit',
    'apps_script/educator_evaluation_share',
    'apps_script/school_rewards',
    'export_labels',
    'timeline_studio',
    'verapdf',
    'zoom_gallery'
];

// ── Source → Module compilation ─────────────────────────────────
// Each pair below describes a *_source.jsx ↔ *_module.js mapping. The compiler
// reads source, wraps it in the module's specific IIFE + registration, writes
// the module file (+ copies to desktop/web-app/public), and syntax-checks it.
//
// Currently implemented for doc_pipeline only (source has no JSX — a simple
// cat+wrap). JSX-bearing modules (games, teacher, etc.) need Babel and will
// be added in a follow-up pass.
//
// Runs automatically at the start of `--mode=prod` so the dirty-tree guard
// below will catch any compilation-produced changes that weren't committed.
// Run `node build.js --compile` standalone to just do the compile step.
// Lazy-loaded Babel handle — only required if a JSX-bearing pair is compiled.
// Keeps the common --mode=prod path fast when no JSX modules are enrolled yet.
let _babel = null;
function getBabel() {
    if (_babel) return _babel;
    try { _babel = require('@babel/core'); }
    catch (e) { console.error('❌ @babel/core is required for JSX compilation but is not installed.'); process.exit(1); }
    return _babel;
}

function compileJsx(src) {
    const babel = getBabel();
    const r = babel.transformSync(src, {
        plugins: ['@babel/plugin-transform-react-jsx'], // classic runtime → React.createElement output
        configFile: false,
        babelrc: false,
    });
    return r.code;
}

function simplePureCompilePair(name, fileBase, guardKey, opts = {}) {
    const ssrLine = opts && opts.ssrGuard ? 'if(typeof window==="undefined")return;\n' : '';
    return {
        name,
        srcPath: path.join(ROOT, fileBase + '_source.jsx'),
        modPath: path.join(ROOT, fileBase + '_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app', 'public', fileBase + '_module.js'),
        wrap(src) {
            return (
                '(function(){"use strict";\n'
                + ssrLine
                + 'if(window.AlloModules&&window.AlloModules.' + guardKey + '){console.log("[CDN] ' + guardKey + ' already loaded, skipping"); return;}\n'
                + src.trim() + '\n'
                + '})();\n'
            );
        },
    };
}

const COMPILE_PAIRS = [
    {
        name: 'VoiceCommandsView',
        srcPath: path.join(ROOT, 'view_voice_commands_source.jsx'),
        modPath: path.join(ROOT, 'view_voice_commands_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app/public/view_voice_commands_module.js'),
        wrap(src) {
            return getEsbuild().transformSync(src, { loader: 'jsx', minify: true, target: 'es2020', charset: 'utf8', legalComments: 'inline' }).code;
        },
    },
    {
        name: 'KaraokeEncoder',
        srcPath: path.join(ROOT, 'karaoke_encoder_source.js'),
        modPath: path.join(ROOT, 'karaoke_encoder_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app/public/karaoke_encoder_module.js'),
        wrap(src) {
            return getEsbuild().transformSync(src, { minify: true, target: 'es2020', charset: 'utf8', legalComments: 'inline' }).code;
        },
    },
    {
        name: 'MailboxTransport',
        srcPath: path.join(ROOT, 'mailbox_transport_source.js'),
        modPath: path.join(ROOT, 'mailbox_transport_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app/public/mailbox_transport_module.js'),
        wrap(src) {
            return getEsbuild().transformSync(src, { minify: true, target: 'es2020', charset: 'utf8', legalComments: 'inline' }).code;
        },
    },
    {
        name: 'MailboxLiteCodec',
        srcPath: path.join(ROOT, 'mailbox_lite_codec_source.js'),
        modPath: path.join(ROOT, 'mailbox_lite_codec_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app/public/mailbox_lite_codec_module.js'),
        wrap(src) {
            return getEsbuild().transformSync(src, { minify: true, target: 'es2020', charset: 'utf8', legalComments: 'inline' }).code;
        },
    },
    {
        name: 'HubPluginLoader',
        srcPath: path.join(ROOT, 'hub_plugin_loader_source.js'),
        modPath: path.join(ROOT, 'hub_plugin_loader_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app/public/hub_plugin_loader_module.js'),
        wrap(src) {
            return getEsbuild().transformSync(src, { minify: true, target: 'es2020', charset: 'utf8', legalComments: 'inline' }).code;
        },
    },
    {
        name: 'PacketExports',
        srcPath: path.join(ROOT, 'packet_exports_source.js'),
        modPath: path.join(ROOT, 'packet_exports_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app/public/packet_exports_module.js'),
        wrap(src) {
            return getEsbuild().transformSync(src, { minify: true, target: 'es2020', charset: 'utf8', legalComments: 'inline' }).code;
        },
    },
    {
        name: 'LiveSessionRouting',
        srcPath: path.join(ROOT, 'live_session_routing_source.js'),
        modPath: path.join(ROOT, 'live_session_routing_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app/public/live_session_routing_module.js'),
        wrap(src) {
            return getEsbuild().transformSync(src, { minify: true, target: 'es2020', charset: 'utf8', legalComments: 'inline' }).code;
        },
    },
    // Rebuild the shared recognition privacy guard with both command surfaces.
    ...['udl_chat', 'allo_commands'].map(name => ({
        name: name === 'udl_chat' ? 'UdlChat' : 'AlloCommands',
        srcPath: path.join(ROOT, name + '_source.jsx'),
        modPath: path.join(ROOT, name + '_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app/public', name + '_module.js'),
        wrap() {
            execFileSync(process.execPath, [path.join(ROOT, '_build_' + name + '_module.js')], { cwd: ROOT, stdio: 'inherit' });
            return fs.readFileSync(path.join(ROOT, name + '_module.js'), 'utf8');
        },
    })),
    {
        name: 'LessonTeachingScript',
        srcPath: path.join(ROOT, 'lesson_teaching_script_source.jsx'),
        modPath: path.join(ROOT, 'lesson_teaching_script_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app/public/lesson_teaching_script_module.js'),
        wrap() {
            execFileSync(process.execPath, [path.join(ROOT, '_build_lesson_teaching_script_module.js')], { cwd: ROOT, stdio: 'inherit' });
            return fs.readFileSync(path.join(ROOT, 'lesson_teaching_script_module.js'), 'utf8');
        },
    },
    {
        name: 'LessonTeachingScriptView',
        srcPath: path.join(ROOT, 'view_lesson_teaching_script_source.jsx'),
        modPath: path.join(ROOT, 'view_lesson_teaching_script_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app/public/view_lesson_teaching_script_module.js'),
        wrap() {
            execFileSync(process.execPath, [path.join(ROOT, '_build_view_lesson_teaching_script_module.js')], { cwd: ROOT, stdio: 'inherit' });
            return fs.readFileSync(path.join(ROOT, 'view_lesson_teaching_script_module.js'), 'utf8');
        },
    },
    {
        name: 'SidebarPanels',
        srcPath: path.join(ROOT, 'view_sidebar_panels_source.jsx'),
        modPath: path.join(ROOT, 'view_sidebar_panels_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app/public/view_sidebar_panels_module.js'),
        wrap(src) { return require('./_build_view_sidebar_panels_module.js').buildSidebarPanelsModule(src); },
    },
    {
        name: 'SidebarActivities',
        srcPath: path.join(ROOT, 'view_sidebar_panels_source.jsx'),
        modPath: path.join(ROOT, 'view_sidebar_activities_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app/public/view_sidebar_activities_module.js'),
        wrap(src) { return require('./_build_view_sidebar_panels_module.js').buildSidebarActivitiesModule(src); },
    },
    {
        name: 'SidebarPractice',
        srcPath: path.join(ROOT, 'view_sidebar_panels_source.jsx'),
        modPath: path.join(ROOT, 'view_sidebar_practice_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app/public/view_sidebar_practice_module.js'),
        wrap(src) { return require('./_build_view_sidebar_panels_module.js').buildSidebarPracticeModule(src); },
    },
    {
        name: 'PersonaWorkspace',
        srcPath: path.join(ROOT, 'view_persona_workspace_source.jsx'),
        modPath: path.join(ROOT, 'view_persona_workspace_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app/public/view_persona_workspace_module.js'),
        wrap(src) { return require('./_build_view_persona_workspace_module.js').buildPersonaWorkspaceModule(src); },
    },
    {
        name: 'DirectionsComposer',
        srcPath: path.join(ROOT, 'view_directions_composer_source.jsx'),
        modPath: path.join(ROOT, 'view_directions_composer_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app/public/view_directions_composer_module.js'),
        wrap() {
            return require('./_build_view_directions_composer_module.js').build();
        },
    },
    {
        name: 'EducatorEvaluation',
        srcPath: path.join(ROOT, 'educator_evaluation_source.jsx'),
        modPath: path.join(ROOT, 'educator_evaluation_module.js'),
        publicPath: path.join(ROOT, 'desktop', 'web-app', 'public', 'educator_evaluation_module.js'),
        wrap() {
            execFileSync(process.execPath, [path.join(ROOT, '_build_educator_evaluation_module.js')], {
                cwd: ROOT,
                stdio: 'inherit',
            });
            return fs.readFileSync(path.join(ROOT, 'educator_evaluation_module.js'), 'utf8');
        },
    },
    {
        // ── view_pdf_audit ── Added 2026-08-15. This module was edited, "verified" with
        // `node build.js --compile`, and the compile silently never touched it: PdfAuditView
        // appears in this file's CDN module registry (~line 1024) but was absent from
        // COMPILE_PAIRS, and COMPILE_PAIRS is the ONLY thing build.js compiles. Nothing in
        // build.js, deploy.sh or package.json invoked _build_view_pdf_audit_module.js, so it
        // was a manual step nobody documented. The failure is silent in the worst way: a deploy
        // still rewrites this module's CDN hash refs, so the file shows up as modified in the
        // commit while its COMPILED CONTENT is stale. Same execFileSync shape as
        // EducatorEvaluation above — the standalone builder writes both the root module and the
        // desktop/web-app/public mirror itself; we read the result back so compileSources can
        // still diff it and syntax-check it like every other pair.
        name: 'PdfAuditView',
        srcPath: path.join(ROOT, 'view_pdf_audit_source.jsx'),
        modPath: path.join(ROOT, 'view_pdf_audit_module.js'),
        publicPath: path.join(ROOT, 'desktop', 'web-app', 'public', 'view_pdf_audit_module.js'),
        wrap() {
            execFileSync(process.execPath, [path.join(ROOT, '_build_view_pdf_audit_module.js')], {
                cwd: ROOT,
                stdio: 'inherit',
            });
            return fs.readFileSync(path.join(ROOT, 'view_pdf_audit_module.js'), 'utf8');
        },
    },
    {
        name: 'ImageAssetEditor',
        srcPath: path.join(ROOT, 'image_asset_editor_source.jsx'),
        modPath: path.join(ROOT, 'image_asset_editor_module.js'),
        publicPath: path.join(ROOT, 'desktop', 'web-app', 'public', 'image_asset_editor_module.js'),
        wrap() {
            execFileSync(process.execPath, [path.join(ROOT, '_build_image_asset_editor_module.js')], {
                cwd: ROOT,
                stdio: 'inherit',
            });
            return fs.readFileSync(path.join(ROOT, 'image_asset_editor_module.js'), 'utf8');
        },
    },
    {
        name: 'AltText',
        srcPath: path.join(ROOT, 'alt_text_source.jsx'),
        modPath: path.join(ROOT, 'alt_text_module.js'),
        publicPath: path.join(ROOT, 'desktop', 'web-app', 'public', 'alt_text_module.js'),
        wrap() {
            execFileSync(process.execPath, [path.join(ROOT, '_build_alt_text_module.js')], {
                cwd: ROOT,
                stdio: 'inherit',
            });
            return fs.readFileSync(path.join(ROOT, 'alt_text_module.js'), 'utf8');
        },
    },
    {
        name: 'MemoryAid',
        srcPath: path.join(ROOT, 'memory_aid_source.jsx'),
        modPath: path.join(ROOT, 'memory_aid_module.js'),
        publicPath: path.join(ROOT, 'desktop', 'web-app', 'public', 'memory_aid_module.js'),
        wrap() {
            execFileSync(process.execPath, [path.join(ROOT, '_build_memory_aid_module.js')], {
                cwd: ROOT,
                stdio: 'inherit',
            });
            return fs.readFileSync(path.join(ROOT, 'memory_aid_module.js'), 'utf8');
        },
    },
    {
        name: 'AppliedChallenge',
        srcPath: path.join(ROOT, 'applied_challenge_source.jsx'),
        modPath: path.join(ROOT, 'applied_challenge_module.js'),
        publicPath: path.join(ROOT, 'desktop', 'web-app', 'public', 'applied_challenge_module.js'),
        wrap() {
            execFileSync(process.execPath, [path.join(ROOT, '_build_applied_challenge_module.js')], { cwd: ROOT, stdio: 'inherit' });
            return fs.readFileSync(path.join(ROOT, 'applied_challenge_module.js'), 'utf8');
        },
    },
    simplePureCompilePair('AccessibilityEvidence', 'accessibility_evidence', 'AccessibilityEvidenceModule', { ssrGuard: true }),
    {
        name: 'WordPractice',
        srcPath: path.join(ROOT, 'word_practice_core.js'),
        modPath: path.join(ROOT, 'word_practice_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app/public/word_practice_module.js'),
        wrap() { return require('./_build_word_practice_module.js').buildWordPracticeModule(); },
    },
    simplePureCompilePair('VerificationPolicy', 'verification_policy', 'VerificationPolicyModule'),
    simplePureCompilePair('ReviewDocumentSession', 'review_document_session', 'ReviewDocumentSessionModule', { ssrGuard: true }),
    simplePureCompilePair('SemanticReview', 'semantic_review', 'SemanticReviewModule'),
    simplePureCompilePair('DocBuilderRenderer', 'doc_builder_renderer', 'DocBuilderRendererModule'),
    {
        name: 'DocPipeline',
        srcPath: path.join(ROOT, 'doc_pipeline_source.jsx'),
        modPath: path.join(ROOT, 'doc_pipeline_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app', 'public', 'doc_pipeline_module.js'),
        wrap(src) {
            // Delegate to the SAME wrapper _build_doc_pipeline_module.js uses, so a
            // module compiled by this deploy path is byte-identical to one compiled by
            // the per-module build script (tests/doc_pipeline_build_parity.test.js pins
            // exactly that). When remediation_modules/pipeline_manifest.cjs is present,
            // assemble and atomically sync doc_pipeline_source.jsx from the ordered
            // modular parts (falling back to doc_pipeline_source.jsx only if absent).
            const pipelineManifestPath = path.join(ROOT, 'remediation_modules', 'pipeline_manifest.cjs');
            const effectiveSrc = fs.existsSync(pipelineManifestPath)
                ? require(pipelineManifestPath).syncDocPipelineSource(ROOT).source
                : src;
            return require('./_build_simple_iife_module.js').wrapSimpleIife({
                source: effectiveSrc,
                guardKey: 'DocPipelineModule',
                footer: fs.readFileSync(path.join(ROOT, 'remediation_review_helpers.js'), 'utf-8'),
            });
        },
    },
    {
        // ── persona_ui ── JSX-bearing module, verified zero-diff vs deployed module.js after
        // the April 2026 WCAG back-port (slate-500→600 + text-[10px]→[11px]). First JSX module
        // onboarded to Phase 2 auto-compile. To add more modules, verify `dev-tools/phase2_diff_audit.js`
        // reports PERFECT for that module after any needed source back-ports, then add an
        // entry here with the module's specific wrapper.
        name: 'PersonaUI',
        srcPath: path.join(ROOT, 'persona_ui_source.jsx'),
        modPath: path.join(ROOT, 'persona_ui_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app', 'public', 'persona_ui_module.js'),
        wrap(src) {
            const compiled = compileJsx(src);
            return (
                '(function() {\n'
                + "'use strict';\n"
                + '  // WCAG 2.2 AA: Accessibility CSS\n'
                + '  if (!document.getElementById("persona-ui-module-a11y")) { var _s = document.createElement("style"); _s.id = "persona-ui-module-a11y"; _s.textContent = "@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; } }"; document.head.appendChild(_s); }\n'
                + "if (window.AlloModules && window.AlloModules.PersonaUIModule) { console.log('[CDN] PersonaUIModule already loaded, skipping'); return; }\n"
                + compiled
                + '\n})();\n'
            );
        },
    },
    {
        // ── gemini_api ── Pure HTTP wrappers for Gemini text/vision/image-edit calls.
        // Factory pattern: createGeminiAPI({apiKey, GEMINI_MODELS, fetchWithExponentialBackoff,
        // optimizeImage, warnLog, debugLog, _isCanvasEnv, getAbortSignal}) -> {callGemini,
        // callGeminiImageEdit, callGeminiVision}. No React state, no module-level mutable state.
        name: 'GeminiAPI',
        srcPath: path.join(ROOT, 'gemini_api_source.jsx'),
        modPath: path.join(ROOT, 'gemini_api_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app', 'public', 'gemini_api_module.js'),
        wrap(src) {
            // gemini_api_source.jsx is PURE JS (no JSX). Running it through
            // compileJsx (Babel) re-printed the source into a different ~804-line
            // form that DRIFTED from the canonical 686-line raw-wrap produced by
            // _build_gemini_api_module.js (→ _build_simple_iife) on EVERY build —
            // so the two builders fought and gemini_api had to be re-minified by
            // hand on consecutive deploys (@3271ffd0, @8bc35926). Raw-wrap it
            // BYTE-FOR-BYTE like _build_simple_iife (and like DocPipeline above)
            // so both builders produce identical bytes and the drift is now
            // structurally impossible. Keep this matching _build_simple_iife.
            return (
                '(function(){"use strict";\n'
                + 'if(window.AlloModules&&window.AlloModules.GeminiAPI){console.log("[CDN] GeminiAPI already loaded, skipping"); return;}\n'
                + src.trim() + '\n'
                + '})();\n'
            );
        },
    },
    {
        // ── tts ── Text-to-speech orchestration: fetchTTSBytes + callTTS + callTTSDirect.
        // Factory pattern: createTTS({state, apiKey, GEMINI_MODELS, AVAILABLE_VOICES,
        // _isCanvasEnv, pcmToWav, languageToTTSCode, isGlobalMuted, warnLog, debugLog,
        // getLeveledTextLanguage, getCurrentUiLanguage, getAiUserConfig, getAi,
        // setShowKokoroOfferModal}) -> {fetchTTSBytes, callTTS, callTTSDirect}.
        // Module-level state (queue/botQueue/urlCache/rateLimitedUntil) passed by reference
        // so window.__clearAlloTtsCacheForWord in monolith can still touch the same cache.
        name: 'TTS',
        srcPath: path.join(ROOT, 'tts_source.jsx'),
        modPath: path.join(ROOT, 'tts_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app', 'public', 'tts_module.js'),
        wrap(src) {
            const compiled = compileJsx(src);
            return (
                '(function() {\n'
                + "'use strict';\n"
                + "if (window.AlloModules && window.AlloModules.TTS) { console.log('[CDN] TTS already loaded, skipping'); return; }\n"
                + compiled
                + '\n})();\n'
            );
        },
    },
    {
        // ── personas ── Historical character interview subsystem (16 handlers).
        // Pairs with persona_ui_module.js (which handles presentational components).
        // Factory: createPersonas({liveRef, warnLog, debugLog, cleanJson, safeJsonParse,
        // fisherYatesShuffle, SafetyContentChecker}) -> {16 handlers}.
        // liveRef pattern: component updates liveRef.current every render with state,
        // setters, refs, and component-scoped helpers (callImagen, addToast, etc.).
        // window.callGemini / window.callGeminiImageEdit used directly (avoids closure
        // capture of fallback if Personas module loads before GeminiAPI module).
        name: 'Personas',
        srcPath: path.join(ROOT, 'personas_source.jsx'),
        modPath: path.join(ROOT, 'personas_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app', 'public', 'personas_module.js'),
        wrap(src) {
            const compiled = compileJsx(src);
            return (
                '(function() {\n'
                + "'use strict';\n"
                + "if (window.AlloModules && window.AlloModules.Personas) { console.log('[CDN] Personas already loaded, skipping'); return; }\n"
                + compiled
                + '\n})();\n'
            );
        },
    },
    {
        // ── export ── Export pipeline (8 handlers): JSON bundles (language pack,
        // research, profiles), standards-compliant packages (QTI, IMS), slide decks
        // (PPTX via window.PptxGenJS), flashcard HTML, adventure storybook (HTML
        // print window). Skipped: handleExport / handleExportPDF /
        // executeExportFromPreview / generateExportAudio — tightly coupled to the
        // preview-modal iframe system.
        // Factory: createExport({liveRef, warnLog, debugLog, escapeXml, generateUUID})
        // -> {8 handlers}. Inline helpers: getDefaultTitle, cleanTextForPptx.
        // window.callGemini accessed directly from inside handleExportStorybook.
        name: 'Export',
        srcPath: path.join(ROOT, 'export_source.jsx'),
        modPath: path.join(ROOT, 'export_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app', 'public', 'export_module.js'),
        wrap(src) {
            const compiled = compileJsx(src);
            return (
                '(function() {\n'
                + "'use strict';\n"
                + "if (window.AlloModules && window.AlloModules.Export) { console.log('[CDN] Export already loaded, skipping'); return; }\n"
                + compiled
                + '\n})();\n'
            );
        },
    },
    {
        // Brand Settings editor UI (consumes window.AlloModules.BrandProfile).
        // Registers window.AlloModules.BrandProfileEditor (a React component),
        // opened from the Educator Hub via CDNModuleGate.
        name: 'BrandProfileEditor',
        srcPath: path.join(ROOT, 'brand_profile_editor_source.jsx'),
        modPath: path.join(ROOT, 'brand_profile_editor_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app', 'public', 'brand_profile_editor_module.js'),
        wrap(src) {
            const compiled = compileJsx(src);
            return (
                '(function() {\n'
                + "'use strict';\n"
                + "if (window.AlloModules && window.AlloModules.BrandProfileEditor) { console.log('[CDN] BrandProfileEditor already loaded, skipping'); return; }\n"
                + compiled
                + '\n})();\n'
            );
        },
    },
    {
        name: 'AppStyles',
        srcPath: path.join(ROOT, 'app_styles_source.jsx'),
        modPath: path.join(ROOT, 'app_styles_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app', 'public', 'app_styles_module.js'),
        wrap(src) { return require('./_build_app_styles_module.js').buildAppStylesModule(src); },
    },
    {
        name: 'LiveAac',
        srcPath: path.join(ROOT, 'live_aac_source.jsx'),
        modPath: path.join(ROOT, 'live_aac_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app', 'public', 'live_aac_module.js'),
        wrap(src) { return require('./_build_live_aac_module.js').buildLiveAacModule(src); },
    },
    {
        name: 'SharedActivity',
        srcPath: path.join(ROOT, 'shared_activity_source.jsx'),
        modPath: path.join(ROOT, 'shared_activity_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app', 'public', 'shared_activity_module.js'),
        wrap(src) { return require('./_build_shared_activity_module.js').buildSharedActivityModule(src); },
    },
    {
        name: 'GuidedModeConfig',
        srcPath: path.join(ROOT, 'guided_mode_config_source.jsx'),
        modPath: path.join(ROOT, 'guided_mode_config_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app', 'public', 'guided_mode_config_module.js'),
        wrap(src) { return require('./_build_guided_mode_config_module.js').buildGuidedModeConfigModule(src); },
    },
    {
        name: 'MailboxScriptSource',
        srcPath: path.join(ROOT, 'apps_script', 'session_mailbox', 'Code.gs'),
        modPath: path.join(ROOT, 'mailbox_script_source_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app', 'public', 'mailbox_script_source_module.js'),
        wrap(src) { return require('./_build_mailbox_script_source_module.js').buildMailboxScriptSourceModule(src); },
    },
    {
        name: 'LiveSessionDockView',
        srcPath: path.join(ROOT, 'view_live_session_dock_source.jsx'),
        modPath: path.join(ROOT, 'view_live_session_dock_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app/public/view_live_session_dock_module.js'),
        wrap(src) { return require('./_build_first_wave_view_modules.js').buildFirstWaveModule('LiveSessionDockView', src); },
    },
    {
        name: 'FullPackRunView',
        srcPath: path.join(ROOT, 'view_full_pack_run_source.jsx'),
        modPath: path.join(ROOT, 'view_full_pack_run_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app/public/view_full_pack_run_module.js'),
        wrap(src) { return require('./_build_first_wave_view_modules.js').buildFirstWaveModule('FullPackRunView', src); },
    },
    {
        name: 'LessonMapView',
        srcPath: path.join(ROOT, 'view_lesson_map_source.jsx'),
        modPath: path.join(ROOT, 'view_lesson_map_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app/public/view_lesson_map_module.js'),
        wrap(src) { return require('./_build_first_wave_view_modules.js').buildFirstWaveModule('LessonMapView', src); },
    },
    {
        name: 'LiveShareView',
        srcPath: path.join(ROOT, 'live_share_source.jsx'),
        modPath: path.join(ROOT, 'live_share_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app/public/live_share_module.js'),
        wrap(src) { return require('./_build_first_wave_view_modules.js').buildFirstWaveModule('LiveShareView', src); },
    },
    {
        name: 'ShareSessionSurfaces',
        srcPath: path.join(ROOT, 'view_share_session_surfaces_source.jsx'),
        modPath: path.join(ROOT, 'view_share_session_surfaces_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app/public/view_share_session_surfaces_module.js'),
        wrap(src) { return require('./_build_first_wave_view_modules.js').buildFirstWaveModule('ShareSessionSurfaces', src); },
    },
    {
        name: 'VideoStudioHostBridgeView',
        srcPath: path.join(ROOT, 'video_studio_host_bridge_source.jsx'),
        modPath: path.join(ROOT, 'video_studio_host_bridge_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app/public/video_studio_host_bridge_module.js'),
        wrap(src) { return require('./_build_first_wave_view_modules.js').buildFirstWaveModule('VideoStudioHostBridgeView', src); },
    },
    {
        name: 'HostHandlers',
        srcPath: path.join(ROOT, 'host_handlers_source.jsx'),
        modPath: path.join(ROOT, 'host_handlers_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app/public/host_handlers_module.js'),
        wrap(src) { return require('./_build_first_wave_view_modules.js').buildFirstWaveModule('HostHandlers', src); },
    },
    {
        name: 'AlloCommandContext',
        srcPath: path.join(ROOT, 'allo_command_context_source.js'),
        modPath: path.join(ROOT, 'allo_command_context_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app/public/allo_command_context_module.js'),
        wrap(src) { return require('./_build_first_wave_view_modules.js').buildFirstWaveModule('AlloCommandContext', src); },
    },
    {
        name: 'CanvasRecoveryDialogView',
        srcPath: path.join(ROOT, 'view_canvas_recovery_dialog_source.jsx'),
        modPath: path.join(ROOT, 'view_canvas_recovery_dialog_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app/public/view_canvas_recovery_dialog_module.js'),
        wrap(src) { return require('./_build_first_wave_view_modules.js').buildFirstWaveModule('CanvasRecoveryDialogView', src); },
    },
    {
        name: 'ColdPathSurfaces',
        srcPath: path.join(ROOT, 'view_cold_path_surfaces_source.jsx'),
        modPath: path.join(ROOT, 'view_cold_path_surfaces_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app/public/view_cold_path_surfaces_module.js'),
        wrap(src) { return require('./_build_first_wave_view_modules.js').buildFirstWaveModule('ColdPathSurfaces', src); },
    },
    {
        name: 'ResourceContext',
        srcPath: path.join(ROOT, 'resource_clarity_footer_source.jsx'),
        modPath: path.join(ROOT, 'view_resource_context_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app/public/view_resource_context_module.js'),
        wrap(src) { return require('./_build_first_wave_view_modules.js').buildFirstWaveModule('ResourceContext', src); },
    },
    {
        name: 'ColdPathScreens',
        srcPath: path.join(ROOT, 'view_cold_path_screens_source.jsx'),
        modPath: path.join(ROOT, 'view_cold_path_screens_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app/public/view_cold_path_screens_module.js'),
        wrap(src) { return require('./_build_first_wave_view_modules.js').buildFirstWaveModule('ColdPathScreens', src); },
    },
    {
        name: 'VideoRefPlayer',
        srcPath: path.join(ROOT, 'view_video_ref_player_source.jsx'),
        modPath: path.join(ROOT, 'view_video_ref_player_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app', 'public', 'view_video_ref_player_module.js'),
        wrap(src) { return require('./_build_view_video_ref_player_module.js').buildVideoRefPlayerModule(src); },
    },
    {
        name: 'EndSessionPreview',
        srcPath: path.join(ROOT, 'view_end_session_preview_source.jsx'),
        modPath: path.join(ROOT, 'view_end_session_preview_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app', 'public', 'view_end_session_preview_module.js'),
        wrap(src) { return require('./_build_view_end_session_preview_module.js').buildEndSessionPreviewModule(src); },
    },
    {
        name: 'AssignmentCenter',
        srcPath: path.join(ROOT, 'view_assignment_center_source.jsx'),
        modPath: path.join(ROOT, 'view_assignment_center_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app', 'public', 'view_assignment_center_module.js'),
        wrap(src) { return require('./_build_view_assignment_center_module.js').buildAssignmentCenterModule(src); },
    },
    {
        name: 'DirectionsResult',
        srcPath: path.join(ROOT, 'view_directions_result_source.jsx'),
        modPath: path.join(ROOT, 'view_directions_result_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app', 'public', 'view_directions_result_module.js'),
        wrap(src) { return require('./_build_view_directions_result_module.js').buildDirectionsResultModule(src); },
    },
    {
        // ── immersive_reader ── Reading overlays (Focus/Speed/Bionic/Crawl/Karaoke)
        // + toolbar. JSX-bearing. Unlike the Babel-compiled pairs above, this module
        // is built with esbuild (--jsx=transform) via the canonical builder in
        // _build_immersive_reader_module.js, whose preamble injects the React-hook
        // aliases, lazy lucide-icon shims, and window.AlloLanguageContext binding.
        // Both this pair and that script's CLI call the SAME buildImmersiveReaderModule()
        // so they can never drift (cf. the gemini_api double-builder incident).
        // Onboarded 2026-07-07 after the FocusReaderOverlay `studentTakeTick is not
        // defined` crash — now covered by check_free_vars + this compile/dirty-tree guard.
        name: 'ImmersiveReader',
        srcPath: path.join(ROOT, 'immersive_reader_source.jsx'),
        modPath: path.join(ROOT, 'immersive_reader_module.js'),
        publicPath: path.join(ROOT, 'desktop/web-app', 'public', 'immersive_reader_module.js'),
        wrap(src) {
            return require('./_build_immersive_reader_module.js').buildImmersiveReaderModule(src);
        },
    },
];

// ── Uncompiled-source report (2026-08-15) ────────────────────────────────────
// COMPILE_PAIRS is the ONLY thing build.js compiles: `--compile` and
// `--mode=prod` (deploy.sh Step 3) both run exactly this list and nothing else.
// A *_source.jsx outside it is never rebuilt by ANY automated step — nothing in
// build.js, deploy.sh or package.json invokes its _build_* script. So editing
// such a source and deploying ships the PREVIOUS module, and it is silent in the
// worst way: the deploy still rewrites that module's CDN hash refs, so the file
// appears as "modified" in the commit while its compiled content is stale.
//
// This does NOT close the gap — 100+ sources sit outside the list, and spawning
// a builder per module on every deploy is its own problem. It makes the gap
// LOUD, so the next person cannot mistake "the build said OK" for "my file was
// built". Advisory only: it must never fail a build.
function reportUncompiledSources() {
    try {
        const listed = new Set(COMPILE_PAIRS.map(p => path.basename(p.srcPath)));
        const files = fs.readdirSync(ROOT);
        const orphans = files.filter(f => /_source\.jsx$/.test(f)).filter(f => {
            const mod = f.replace(/_source\.jsx$/, '_module.js');
            return !listed.has(f) && files.includes(mod) && files.includes('_build_' + mod);
        });
        if (!orphans.length) return;
        console.log('');
        console.log('  ⚠ ' + orphans.length + ' source(s) have a generated module AND a _build_ script but are NOT in COMPILE_PAIRS.');
        console.log('    build.js never rebuilds these. Editing one and deploying ships the OLD module.');
        console.log('    Build by hand:  node _build_<module>.js');
        const show = orphans.slice(0, 8);
        for (const f of show) console.log('      · ' + f);
        if (orphans.length > show.length) console.log('      · …and ' + (orphans.length - show.length) + ' more');
    } catch (_) { /* reporting must never break a build */ }
}
let _esbuild = null;
function getEsbuild() {
    if (_esbuild) return _esbuild;
    try { _esbuild = require('esbuild'); }
    catch (e) { console.error('❌ esbuild is required for --minify but is not installed.'); process.exit(1); }
    return _esbuild;
}

function resolveMinifyMode() {
    const arg = getArg('minify');
    const raw = arg !== null ? arg : (hasFlag('minify') ? 'whitespace' : (process.env.ALLOFLOW_MINIFY_MODULES || ''));
    const norm = String(raw || '').trim().toLowerCase();
    if (!norm || norm === '0' || norm === 'false' || norm === 'off' || norm === 'none') return '';
    if (norm === 'full' || norm === 'all') return 'full';
    return 'whitespace';
}

function minifyCompiledJs(code, minifyMode) {
    if (!minifyMode) return code;
    const esbuild = getEsbuild();
    const opts = minifyMode === 'full'
        ? { loader: 'js', minify: true, legalComments: 'none' }
        : { loader: 'js', minifyWhitespace: true, minifyIdentifiers: false, minifySyntax: false, legalComments: 'none' };
    return esbuild.transformSync(code, opts).code;
}

function compileSources(onlyNames = null) {
    const minifyMode = resolveMinifyMode();
    const results = [];
    for (const pair of COMPILE_PAIRS) {
        if (onlyNames && !onlyNames.has(pair.name.toLowerCase())) continue;
        if (!fs.existsSync(pair.srcPath)) {
            results.push({ name: pair.name, status: 'skipped', reason: 'source not found' });
            continue;
        }
        const src = fs.readFileSync(pair.srcPath, 'utf-8');
        let compiled;
        try {
            compiled = pair.wrap(src);
            if (minifyMode) compiled = minifyCompiledJs(compiled, minifyMode);
        } catch (e) {
            results.push({ name: pair.name, status: 'error', reason: 'wrap failed: ' + e.message });
            continue;
        }
        const existing = fs.existsSync(pair.modPath) ? fs.readFileSync(pair.modPath, 'utf-8') : null;
        // Match existing file's line endings so recompiling an unchanged source
        // produces no diff (on Windows, committed files typically use CRLF).
        const useCRLF = existing && existing.includes('\r\n');
        const finalOutput = useCRLF ? compiled.replace(/(?<!\r)\n/g, '\r\n') : compiled;
        const changed = existing !== finalOutput;
        if (changed) {
            writeWorkspaceFileAtomic(pair.modPath, finalOutput, 'utf-8');
        }
        // Syntax-check the output before mirroring so we fail loudly on any regression.
        try {
            execFileSync(process.execPath, ['-c', pair.modPath], { stdio: 'pipe' });
        } catch (e) {
            results.push({ name: pair.name, status: 'syntax-error', reason: (e.stderr && e.stderr.toString()) || e.message });
            continue;
        }
        if (pair.publicPath) {
            const publicExisting = fs.existsSync(pair.publicPath) ? fs.readFileSync(pair.publicPath, 'utf-8') : null;
            if (changed || publicExisting !== finalOutput) {
                if (!fs.existsSync(path.dirname(pair.publicPath))) {
                    fs.mkdirSync(path.dirname(pair.publicPath), { recursive: true });
                }
                writeWorkspaceFileAtomic(pair.publicPath, finalOutput, 'utf-8');
            }
        }
        if (pair.name === 'DocPipeline') require('./dev-tools/build_doc_pipeline_browser.cjs').sync();
        results.push({ name: pair.name, status: changed ? 'compiled' : 'unchanged', bytes: compiled.length });
    }
    return results;
}

function syncMailboxScriptArtifacts() {
    try {
        execFileSync(process.execPath, [path.join(ROOT, 'dev-tools', 'embed_mailbox_script.cjs')], {
            cwd: ROOT,
            stdio: 'inherit',
        });
    } catch (error) {
        console.error('Mailbox script source synchronization failed: ' + error.message);
        process.exit(1);
    }
}

// Publish the postbuild output into the Cloudflare Pages public tree without
// duplicating the hundreds of megabytes of teaching assets already served there.
if (hasFlag('copy-student-shell')) {
    try {
        publishStudentShell();
        process.exit(0);
    } catch (error) {
        console.error('Student shell publish failed: ' + error.message);
        process.exit(1);
    }
}
const compileOnlyArg = getArg('compile-only');
if (compileOnlyArg !== null) {
    const requested = compileOnlyArg.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
    const known = new Set(COMPILE_PAIRS.map(p => p.name.toLowerCase()));
    const unknown = requested.filter(n => !known.has(n));
    if (!requested.length || unknown.length) {
        console.error('Unknown or empty --compile-only target(s): ' + (unknown.join(', ') || '(none)'));
        process.exit(1);
    }
    // Rebuild every sidebar output from the same JSX file.
    const sidebar = ['sidebarpanels', 'sidebaractivities', 'sidebarpractice'];
    if (sidebar.some(name => requested.includes(name))) requested.push(...sidebar);
    const results = compileSources(new Set(requested));
    let hadError = false;
    for (const r of results) {
        const icon = r.status === 'compiled' ? '🔧' : r.status === 'unchanged' ? '✓' : '❌';
        console.log(`  ${icon} ${r.name}: ${r.status}${r.reason ? ' — ' + r.reason : ''}${r.bytes ? ' (' + r.bytes + ' bytes)' : ''}`);
        if (r.status === 'error' || r.status === 'syntax-error' || r.status === 'skipped') hadError = true;
    }
    process.exit(hadError ? 1 : 0);
}
// Keep the generated module, validation metadata, and public source mirror
// synchronized with canonical Code.gs before every compile or application build.
// The installer body intentionally stays out of the startup host; desktop keeps
// the same generated module locally for offline use.
if (!dryRun) syncMailboxScriptArtifacts();
// Standalone compile mode — run just the compilation step and exit.
if (args.includes('--compile')) {
    console.log('── Compiling source modules ──');
    const results = compileSources();
    let hadError = false;
    for (const r of results) {
        const icon = r.status === 'compiled' ? '🔧' : r.status === 'unchanged' ? '✓' : r.status === 'skipped' ? '↩️' : '❌';
        console.log(`  ${icon} ${r.name}: ${r.status}${r.reason ? ' — ' + r.reason : ''}${r.bytes ? ' (' + r.bytes + ' bytes)' : ''}`);
        if (r.status === 'error' || r.status === 'syntax-error') hadError = true;
    }
    reportUncompiledSources();
    process.exit(hadError ? 1 : 0);
}

// ── Read source ─────────────────────────────────────────────────
if (!fs.existsSync(SOURCE)) {
    console.error(`❌ Source file not found: ${SOURCE}`);
    process.exit(1);
}

// Some compiler wrappers write files themselves. A preview must use the
// existing outputs, including when the production dirty-tree check will fail.
if (mode === 'prod' && !dryRun) {
    console.log('── Compiling source modules ──');
    const compileResults = compileSources();
    // Same advisory in the PROD path — this is the one deploy.sh Step 3 runs, so it is
    // where a stale-but-shipped module actually reaches users.
    reportUncompiledSources();
    for (const r of compileResults) {
        const icon = r.status === 'compiled' ? '🔧' : r.status === 'unchanged' ? '✓' : r.status === 'skipped' ? '↩️' : '❌';
        console.log(`  ${icon} ${r.name}: ${r.status}${r.reason ? ' — ' + r.reason : ''}`);
    }
    if (compileResults.some(r => r.status === 'error' || r.status === 'syntax-error')) {
        console.error('❌ Compilation failed. Aborting build.');
        process.exit(1);
    }
    console.log('');
}

if (mode === 'prod') {
    // ── Module registry contract check ────────────────────────────────
    // Verifies every `window.AlloModules.X` consumer in AlloFlowANTI.txt
    // has at least one CDN module that registers X. Catches the bug class
    // surfaced 2026-05-10 (Teacher Dashboard 10 components silently
    // unregistered, GeminiBridgeView deleted-but-consumed, etc.).
    console.log('── Verifying window.AlloModules.X consumer/producer contract ──');
    try {
        execSync('node dev-tools/verify_module_registry.cjs --quiet', { cwd: ROOT, stdio: 'inherit' });
        console.log('  ✓ All consumers resolved.\n');
    } catch (e) {
        console.error('❌ Module registry verification failed. Aborting build.');
        console.error('   Run `npm run verify:registry` for the full report.');
        process.exit(1);
    }
}

let content = fs.readFileSync(SOURCE, 'utf-8');
const originalContent = content;

// ── Regex to match loadModule calls with CDN or local URLs ──────
// Matches: loadModule('StemLab', 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow@HASH/stem_lab_module.js')
// Also matches local paths like: loadModule('StemLab', './stem_lab_module.js')
const LOAD_MODULE_RE = /loadModule\(\s*'([^']+)'\s*,\s*'([^']+)'\s*\)/g;

// ── Get git hash for prod mode ──────────────────────────────────
let gitHash = null;
if (mode === 'prod') {
    try {
        if (explicitHash && !/^[a-f0-9]{7,40}$/.test(explicitHash)) throw new Error('--hash must be a hexadecimal commit ID');
        gitHash = execFileSync('git', ['rev-parse', '--verify', `${explicitHash || 'HEAD'}^{commit}`], { cwd: ROOT, encoding: 'utf-8' }).trim();
        if (!/^[a-f0-9]{40}$/.test(gitHash)) throw new Error('Git did not return a full commit ID');
        console.log(`📌 Resolved release commit: ${gitHash}`);
    } catch (e) {
        console.error('❌ Could not resolve a full release commit: ' + e.message);
        process.exit(1);
    }

    // ── Dirty-tree guard: block prod builds with uncommitted module files ──
    // The CDN serves files from the committed hash. If module files have
    // uncommitted changes, the CDN URLs will point to old code.
    if (!forceFlag) {
        try {
            const gitStatusRaw = execFileSync('git', ['status', '--porcelain=v1', '-z', '--no-renames'], {
                cwd: ROOT,
                env: { ...process.env, GIT_OPTIONAL_LOCKS: '0' },
                encoding: 'utf-8',
                maxBuffer: 16 * 1024 * 1024,
            });
            if (gitStatusRaw) {
                const allManagedFiles = MODULES.map(m => m.filename).concat(PLUGIN_FILES);
                const dirtyModules = [];
                gitStatusRaw.split('\0').filter(Boolean).forEach(entry => {
                    const filePath = entry.slice(3);
                    allManagedFiles.forEach(mf => {
                        if (filePath === mf || filePath.endsWith('/' + mf) || filePath.endsWith('\\' + mf)) {
                            dirtyModules.push(filePath);
                        }
                    });
                });
                if (dirtyModules.length > 0) {
                    console.error('');
                    console.error('❌ UNCOMMITTED MODULE FILES DETECTED — CDN will serve stale code!');
                    dirtyModules.forEach(f => console.error(`   Modified: ${f}`));
                    console.error('');
                    console.error('   The CDN hash @' + gitHash + ' does NOT contain these changes.');
                    console.error('   You MUST commit + push before running build.js --mode=prod.');
                    console.error('   Or use --force to skip this check.');
                    console.error('');
                    process.exit(1);
                }
            }
        } catch (e) {
            // git status failed — warn but don't block
            console.warn('⚠️  Could not check git status for uncommitted files: ' + e.message);
        }
    } else {
        console.warn('⚠️  --force flag: skipping uncommitted file check');
    }

    // ── Stale hash guard: block when explicit hash misses newer module commits ──
    // If you pass --hash=abc123 but modules were updated AFTER that commit,
    // the CDN will serve stale code. This catches exactly the bug where
    // `build.js --mode=prod --hash=OLD` skips a fix committed later.
    if (explicitHash && !forceFlag) {
        try {
            const allManagedFiles = MODULES.map(m => m.filename).concat(PLUGIN_FILES);
            const newerCommits = execFileSync(
                'git', ['log', '--oneline', `${gitHash}..HEAD`, '--', ...allManagedFiles],
                { cwd: ROOT, encoding: 'utf-8' }
            ).trim();
            if (newerCommits) {
                const lines = newerCommits.split('\n');
                console.error('');
                console.error('⚠️  STALE HASH — module files were updated AFTER @' + explicitHash + ':');
                lines.forEach(l => console.error('   ' + l));
                console.error('');
                console.error('   The CDN at @' + explicitHash + ' will serve OUTDATED module code.');
                console.error('   Run without --hash to auto-detect HEAD, or use --force to override.');
                console.error('');
                process.exit(1);
            }
        } catch (e) {
            console.warn('⚠️  Could not check for stale hash: ' + e.message);
        }
    }

    // ── Module shrink guard: block if any managed module lost significant content vs HEAD ──
    // Protects against the failure mode where `git add -A` bundles a stale local copy of a
    // module file that is behind the remote version, silently reverting ~100s of lines of work.
    // This happened on 2026-04-13 when af4f52f silently dropped ~900 lines from doc_pipeline_source.jsx.
    if (!forceFlag) {
        const SHRINK_THRESHOLD_LINES = 200; // refuse a prod build if any module lost >200 lines vs HEAD
        try {
            const allManagedFiles = MODULES.map(m => m.filename).concat(PLUGIN_FILES);
            const shrunk = [];
            for (const rel of allManagedFiles) {
                const abs = path.join(ROOT, rel);
                if (!fs.existsSync(abs)) continue;
                try {
                    const headContent = execFileSync('git', ['show', `HEAD:${rel}`], {
                        cwd: ROOT,
                        encoding: 'utf-8',
                        maxBuffer: 64 * 1024 * 1024,
                    });
                    const headLines = headContent.split('\n').length;
                    const currentLines = fs.readFileSync(abs, 'utf-8').split('\n').length;
                    const loss = headLines - currentLines;
                    if (loss > SHRINK_THRESHOLD_LINES) {
                        shrunk.push({ file: rel, headLines, currentLines, loss });
                    }
                } catch (fileErr) {
                    // File may be new / not in HEAD (git exit 128) — skip only that case
                    if (fileErr.status !== 128) throw fileErr;
                }
            }
            if (shrunk.length > 0) {
                console.error('');
                console.error('❌ MODULE SHRINK GUARD — One or more module files lost significant content vs HEAD:');
                shrunk.forEach(s => console.error(`   ${s.file}: ${s.headLines} lines in HEAD → ${s.currentLines} lines now (lost ${s.loss} lines)`));
                console.error('');
                console.error('   This often indicates a stale local copy clobbered the authoritative one.');
                console.error('   Investigate: compare your local file to HEAD (git diff HEAD -- <file>).');
                console.error('   If the shrink is intentional, re-run with --force to override this check.');
                console.error('');
                process.exit(1);
            }
        } catch (e) {
            console.warn('⚠️  Could not run module shrink guard: ' + e.message);
        }
    } else {
        console.warn('⚠️  --force flag: skipping module shrink guard');
    }
}

// ── Transform URLs ──────────────────────────────────────────────
let replacementCount = 0;

// Contract modules pinned by content hash (see EXCEPTION note below).
const CONTENT_HASH_PINNED = new Set([
    'view_sidebar_tabs_nav_module.js',
    'view_voice_commands_module.js',
    'karaoke_encoder_module.js',
    'mailbox_transport_module.js',
    'mailbox_lite_codec_module.js',
    'mailbox_script_source_module.js',
    'hub_plugin_loader_module.js',
    'packet_exports_module.js',
    'live_session_routing_module.js',
    'live_aac_module.js',
    'symbol_studio_module.js',
    'mailbox_live_module.js',
    'view_spotlight_tour_module.js',
    'test_prep_hub_module.js',
    'reading_library_module.js',
    'allopedia_k3_articles.js',
    'sel_hub/sel_hub_module.js',
    'packets_sel_scope_sequence.js',
    'note_taking_templates_module.js',
    'view_sidebar_panels_module.js',
    'view_sidebar_activities_module.js',
    'view_sidebar_practice_module.js',
    'studio_response_module.js',
    'maine_sld_practice_module.js',
    'admin_hub_module.js',
    'host_handlers_module.js',
    'teacher_module.js',
    'view_lesson_map_module.js',
    'view_quiz_module.js',
    'view_math_module.js',
    'math_helpers_module.js',
    'math_manipulative_grader_module.js',
    'utils_pure_module.js',
    'view_sentence_frames_module.js',
    'visual_panel_module.js',
    'view_image_module.js',
    'stem_lab/stem_lab_module.js',
    'allo_commands_module.js',
    'allo_command_context_module.js',
    'view_canvas_recovery_dialog_module.js',
    'view_cold_path_surfaces_module.js',
    'view_cold_path_screens_module.js',
    'view_resource_context_module.js',
    'student_interaction_module.js',
    'view_student_join_panel_module.js',
    'view_student_save_adventure_module.js',
    'view_socratic_chat_module.js',
    'karaoke_audio_store_module.js',
    'word_timing_module.js',
    'session_transport_module.js',
    // tts + phase_k joined 2026-07-20: the karaoke resilience gate asserts
    // content-hash pins for the whole read-aloud runtime, but every deploy
    // restamped these two to the git hash and re-broke the gate.
    'tts_module.js',
    'phase_k_helpers_module.js',
    'read_aloud_audio_service_module.js',
    'read_aloud_artifact_contract_module.js',
    'read_aloud_artifact_audio_module.js',
    'persona_session_artifact_module.js',
    'persona_rigor_module.js',
    'socratic_rigor_module.js',
    'export_module.js',
    'view_export_preview_module.js',
    'document_exporters_module.js',
    'view_pdf_audit_module.js',
    'doc_pipeline_browser_module.js',
    'pdf_tagging_module.js',
    'pdf_remediation_module.js',
    'word_audio_shard_module.js',
    'view_storybook_export_modal_module.js',
    'personas_module.js',
    'view_persona_chat_module.js',
    'firestore_sync_module.js',
    'view_faq_module.js',
    'immersive_reader_module.js',
    'view_simplified_module.js',
    'view_live_session_dock_module.js',
    'view_full_pack_run_module.js',
    'view_share_session_surfaces_module.js',
    'video_studio_host_bridge_module.js',
    // 2026-12-14: resource_wave_f/g_clarity assert a content pin; each deploy restamped it to the git hash.
    'app_styles_module.js',
]);
const _contentHashCache = {};
function contentHashPin(filename) {
    if (!CONTENT_HASH_PINNED.has(filename)) return null;
    if (!_contentHashCache[filename]) {
        try {
            _contentHashCache[filename] = createHash('sha256').update(fs.readFileSync(path.join(ROOT, filename))).digest('hex').slice(0, 8);
        } catch (e) {
            console.warn(`  ⚠️  content-hash pin failed for ${filename} (${e.message}); falling back to git hash`);
            _contentHashCache[filename] = '';
        }
    }
    return _contentHashCache[filename] || null;
}
content = content.replace(LOAD_MODULE_RE, (match, moduleName, currentUrl) => {
    const moduleDef = MODULES.find(m => m.name === moduleName);
    if (!moduleDef) {
        // Not one of our managed modules — leave unchanged
        return match;
    }

    let newUrl;
    if (mode === 'dev') {
        // Point to local file for hot-reloading during development
        newUrl = `./${moduleDef.filename}`;
    } else {
        // Production: Cloudflare Pages serves from its edge network, which caches
        // by filename and can serve a STALE copy of large stable-named files — the
        // 1.9MB doc_pipeline_module.js got stuck across deploys while small modules
        // refreshed. Append the deploy hash as a cache-buster so every deploy is a
        // NEW URL the edge has never cached → always fresh. (The earlier "Cloudflare
        // auto-invalidates by content" assumption was false for the big file.)
        // moduleDef.cdnBase (legacy jsdelivr URL) is left in the MODULES table
        // but unused; kept for diff readability if we ever need to switch back.
        // EXCEPTION: student-facing contract modules pin by CONTENT hash
        // (sha256-8 of the generated file) — tests/student_accessibility_
        // contracts.test.js asserts host tags match the file, so a stale edge
        // can never serve an old student module the host doesn't expect, and
        // unchanged files keep a stable (cacheable) URL across deploys.
        newUrl = `${CLOUDFLARE_CDN_BASE}/${moduleDef.filename}?v=${contentHashPin(moduleDef.filename) || gitHash}`;
    }

    replacementCount++;
    const oldShort = currentUrl.length > 60 ? '...' + currentUrl.slice(-50) : currentUrl;
    const newShort = newUrl.length > 60 ? '...' + newUrl.slice(-50) : newUrl;
    console.log(`  ✏️  ${moduleName}: ${oldShort}`);
    console.log(`  →  ${newShort}`);

    return `loadModule('${moduleName}', '${newUrl}')`;
});

// ── Transform plugin loader CDN base ────────────────────────────
// Matches either the legacy jsdelivr URL OR the new Cloudflare Pages URL,
// so re-running build.js after the May 12 2026 CDN switch still works.
//   var pluginCdnBase = 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow@HASH/'
//   var pluginCdnBase = 'https://alloflow-cdn.pages.dev/'
//   var pluginCdnBase = './'   (dev mode)
const PLUGIN_CDN_RE = /var\s+pluginCdnBase\s*=\s*'[^']*'/;
const PLUGIN_VERSION_RE = /var\s+pluginCdnVersion\s*=\s*'[^']*'/;
let pluginReplaced = false;

if (mode === 'dev') {
    // In dev mode, plugins load from local paths
    content = content.replace(PLUGIN_CDN_RE, () => {
        pluginReplaced = true;
        console.log('  ✏️  pluginCdnBase: → local (./)');
        return "var pluginCdnBase = './'";
    });
} else {
    content = content.replace(PLUGIN_CDN_RE, () => {
        pluginReplaced = true;
        const newBase = `${CLOUDFLARE_CDN_BASE}/`;
        console.log(`  ✏️  pluginCdnBase: → Cloudflare Pages (${CLOUDFLARE_CDN_BASE})`);
        return `var pluginCdnBase = '${newBase}'`;
    });
}

content = content.replace(PLUGIN_VERSION_RE, () => {
    const version = mode === 'dev' ? String(Date.now()) : gitHash;
    console.log(`  ✏️  pluginCdnVersion: → ${version}`);
    return `var pluginCdnVersion = '${version}'`;
});

// Plugin data listed in pluginContentPins is pinned by CONTENT hash (sha256-8, as
// contentHashPin): an unchanged multi-megabyte file keeps one cacheable URL across
// deploys, and any change is a new URL (the app service worker caches pinned URLs).
const PLUGIN_CONTENT_PINS_RE = /var pluginContentPins = \{[^}]*\}/;
if (!PLUGIN_CONTENT_PINS_RE.test(content)) {
    console.warn('⚠️  pluginContentPins not found; plugin data files fall back to pluginCdnVersion.');
}
content = content.replace(PLUGIN_CONTENT_PINS_RE, (block) => block.replace(/'([^']+)': '[^']*'/g, (entry, file) => {
    const pin = createHash('sha256').update(fs.readFileSync(path.join(ROOT, file))).digest('hex').slice(0, 8);
    console.log(`  ✏️  ${file}: content pin → ${pin}`);
    return `'${file}': '${pin}'`;
}));

if (pluginReplaced) {
    replacementCount++;
    console.log(`  📦 Plugin files managed: ${PLUGIN_FILES.join(', ')}`);
}

// ── Summary ─────────────────────────────────────────────────────
if (replacementCount === 0) {
    console.warn('⚠️  No loadModule() calls were matched. Check AlloFlowANTI.txt for the expected pattern.');
} else {
    console.log(`\n✅ Replaced ${replacementCount} module URL(s) for ${mode.toUpperCase()} mode`);
}

// Finalize only after the generated public copies have been synchronized.
// Shell-only/dry-run builds must already have identical public bytes.
// --force never relaxes byte or commit approval.
function finalizeBrowserDeliveryHost(writeOutput) {
    // Compilation and mirror synchronization happen earlier. Never approve
    // stale generated loaders merely because their old bytes can be hashed.
    assertPrivateLoaderCoverage({ root: ROOT });
    if (dryRun || hasFlag('shell-only')) {
        require('./dev-tools/build_word_sounds_shared.cjs').run(true);
        require('./dev-tools/build_doc_pipeline_browser.cjs').sync(true);
    }
    const manifest = buildBrowserDeliveryManifest({
        root: ROOT, fallbackCommit: mode === 'prod' ? gitHash : null, versioned: hasFlag('versioned-modules')
    });
    content = replaceBrowserDeliveryHostBlock(content, buildBrowserDeliveryHostBlock(manifest));
    const vendors = assertVendorAssets({ root: ROOT });
    content = replaceOptionalDeliveryBlock(content, buildOptionalDeliveryBlock(vendors.catalog));
    const runtimes = assertRuntimeAssets({ root: ROOT });
    content = replaceRuntimeGraphBlock(content, buildRuntimeGraphBlock(runtimes.manifest, ROOT));
    console.log(`🔐 Browser delivery: ${Object.keys(manifest.assets).length} scripts approved (${manifest.releaseId})`);
    if (!writeOutput) return;
    writeWorkspaceFileAtomic(OUTPUT, content, 'utf-8');
    writeWorkspaceFileAtomic(BACKUP, content, 'utf-8');
    if (mode === 'prod') writeWorkspaceFileAtomic(SOURCE, content, 'utf-8');
    console.log(`📄 Written: ${path.relative(ROOT, OUTPUT)} and ${path.relative(ROOT, BACKUP)}`);
}

// ── Write output ────────────────────────────────────────────────
if (dryRun) {
    finalizeBrowserDeliveryHost(false);
    console.log('\n🔍 Dry run — checked existing outputs without regeneration, no files written.');
} else {
    // Ensure output directory exists
    const outDir = path.dirname(OUTPUT);
    if (!fs.existsSync(outDir)) {
        console.error(`❌ Output directory not found: ${outDir}`);
        process.exit(1);
    }

    // NOTE: SW stamping moved to postbuild.js (runs AFTER CRA build copies public/sw.js → build/sw.js)

    if (hasFlag('shell-only')) {
        finalizeBrowserDeliveryHost(true);
        console.log('📄 Shell-only build complete; module copies unchanged.');
        process.exit(0);
    }

    // ── Auto-copy module files to desktop/web-app/public/ ──
    const PUBLIC_DIR = path.join(ROOT, 'desktop/web-app', 'public');
    // OneDrive can intermittently reject an overwrite of an unchanged file
    // with ERROR_UNKNOWN. Avoid needless writes (and hundreds of opportunities
    // for that race) while still copying every generated artifact that differs.
    const copyFileIfChanged = (src, dest) => {
        if (fs.existsSync(dest)) {
            try {
                const srcStat = fs.statSync(src);
                const destStat = fs.statSync(dest);
                if (srcStat.size === destStat.size) {
                    const srcBytes = fs.readFileSync(src);
                    const destBytes = fs.readFileSync(dest);
                    if (srcBytes.equals(destBytes)) return false;
                }
            } catch (_) {
                // Fall through to the canonical copy so a real read error is
                // surfaced with the source and destination paths.
            }
        }
        writeWorkspaceFileAtomic(dest, fs.readFileSync(src));
        return true;
    };
    // Accessibility Lab uses a same-origin axe-core build first so audits work
    // offline and under restrictive content-security policies.
    const axeCoreSource = path.join(ROOT, 'node_modules', 'axe-core', 'axe.min.js');
    const axeCoreDest = path.join(PUBLIC_DIR, 'vendor', 'axe-core', 'axe.min.js');
    if (fs.existsSync(axeCoreSource)) {
        fs.mkdirSync(path.dirname(axeCoreDest), { recursive: true });
        fs.copyFileSync(axeCoreSource, axeCoreDest);
    }
    // Copy only reviewed runtime paths during a normal build. A failed root
    // hash cannot replace a valid public asset, and no model is downloaded.
    const runtimeManifest = readRuntimeGraphManifest(ROOT);
    const runtimePaths = [];
    for (const record of Object.values(runtimeManifest.assets)) {
        if (!record.path) continue;
        const bytes = readRuntimeGraphFile(ROOT, record.path);
        if (bytes.length !== record.bytes || createHash('sha384').update(bytes).digest('hex') !== record.sha384) {
            throw new Error('Reviewed runtime source bytes differ before copying: ' + record.path);
        }
        runtimePaths.push(record.path);
    }
    // The app boots from ui_strings_core.js and loads ui_strings_stem.js with STEAM Lab.
    // Both are derived from ui_strings.js, which stays the full source of truth.
    require('./dev-tools/build_ui_strings_split.cjs').run();
    const modulesToCopy = [
        ...require('./dev-tools/build_word_sounds_shared.cjs').run(),
        // Root-level modules
        ...MODULES.map(m => m.filename),
        ...new Set(runtimePaths),
        'doc_pipeline_module.js', // Standalone pipeline for the headless desktop runtime.
        'word_sounds_module.js',
        'teacher_module.js',
        'classroom-import.html',
        'docs/google_classroom_import.md',
        'docs/google_classroom_oauth_verification.md',
        'docs/google_workspace_connections.md',
        'classroom_import_config.js',
        'classroom_import_service.js',
        'classroom_import_app.js',
        'ui_strings.js',
        'ui_strings_boot.js',
        'ui_strings_studios.js',
        'ui_strings_core.js',
        'ui_strings_stem.js',
        ...Array.from({ length: 12 }, (_, i) => `ui_strings_stem.p${i + 1}.js`),
        'qrcode.js',
        'concept_quest_engine.js',
        'escape_room_module.js',
        // stem_lab hub and Lumen support modules
        'stem_lab/stem_lab_module.js',
        'stem_lab/stem_lumen_evidence.js',
        'stem_lab/stem_lumen_documents.js',
        'stem_lab/stem_lumen_study.js',
        // BirdLab and Raptor Lab load these shared 3D companions on demand.
        'stem_lab/avian_feather_art.js',
        'stem_lab/avian_woodland_birds.js',
        'stem_lab/stem_sim_assets.js',
        'stem_lab/stem_sim_meadow.js',
        'stem_lab/stem_graph_access.js',
        'stem_lab/raptor_distance_model.js',
        'stem_lab/raptor_distance_evidence.js',
        'stem_lab/raptor_distance_investigations.js',
        'stem_lab/raptor_distance_fieldwork.js',
        'stem_lab/raptor_distance_results.js',
        'stem_lab/raptor_distance_match.js',
        'stem_lab/raptor_distance_signal.js',
        'stem_lab/raptor_distance_scene.js',
        'stem_lab/raptor_distance_study.js',
        'stem_lab/birdlab_3d_bird.js',
        'stem_lab/birdlab_3d_habitat.js',
        'stem_lab/birdlab_3d_wildlife.js',
        'stem_lab/birdlab_3d_mammals.js',
        'stem_lab/birdlab_3d_engine.js',
        // Coral Reef Survey Lab loads its 3D dive companions on demand.
        'stem_lab/reef_3d_habitat.js',
        'stem_lab/reef_3d_engine.js',
        'stem_lab/reef_3d_species.js',
        'stem_lab/reef_3d_explore.js',
        // Lazy-loaded visual coding runtime (self-hosted for offline/CSP use)
        'stem_lab/blockly_runtime.bundle.js'
    ];
    let copyCount = 0;
    modulesToCopy.forEach(f => {
        const src = path.join(ROOT, f);
        const isSubdir = f.includes('/');
        const destDir = isSubdir ? path.join(PUBLIC_DIR, path.dirname(f)) : PUBLIC_DIR;
        const dest = path.join(destDir, path.basename(f));
        // stem_lab_module.js goes to BOTH public/ and public/stem_lab/.
        //
        // The desktop app loads './stem_lab/stem_lab_module.js' (see
        // desktop/web-app/src/App.jsx), so the subdirectory copy is the one it
        // actually executes. This step used to write ONLY the public-root copy,
        // which no loader references, leaving the live desktop file to be
        // hand-mirrored with cp. It drifted: the desktop app was running a host
        // module 249 lines behind root, missing StemLab.makeOrbitViewer, so
        // Bridge Lab quietly fell back to its 2D elevation on desktop while the
        // CDN build (which serves the repo-root stem_lab/) was fine.
        // The public-root copy is kept so anything still resolving the old path
        // does not break.
        const finalDests = f === 'stem_lab/stem_lab_module.js'
            ? [path.join(PUBLIC_DIR, 'stem_lab_module.js'), dest]
            : [dest];
        if (fs.existsSync(src)) {
            finalDests.forEach((finalDest) => {
                if (!fs.existsSync(path.dirname(finalDest))) fs.mkdirSync(path.dirname(finalDest), { recursive: true });
                copyFileIfChanged(src, finalDest);
            });
            copyCount++;
        }
    });
    // Copy all stem_tool plugin files
    PLUGIN_FILES.forEach(f => {
        const src = path.join(ROOT, f);
        const dest = path.join(PUBLIC_DIR, f);
        if (fs.existsSync(src)) {
            if (!fs.existsSync(path.dirname(dest))) fs.mkdirSync(path.dirname(dest), { recursive: true });
            copyFileIfChanged(src, dest);
            copyCount++;
        }
    });
    let assetDirCopyCount = 0;
    COMPANION_ASSET_DIRS.forEach(d => {
        const src = path.join(ROOT, d);
        const dest = path.join(PUBLIC_DIR, d);
        if (fs.existsSync(src)) {
            fs.rmSync(dest, { recursive: true, force: true });
            fs.mkdirSync(path.dirname(dest), { recursive: true });
            fs.cpSync(src, dest, { recursive: true });
            assetDirCopyCount++;
        }
    });
    console.log(`📦 Auto-copied ${copyCount} module/plugin files and ${assetDirCopyCount} companion asset folders to desktop/web-app/public/`);

    finalizeBrowserDeliveryHost(true);

    // Show next steps
    console.log('\n── Next Steps ──');
    if (mode === 'dev') {
        console.log('  Run: cd desktop/web-app && npm start');
        console.log('  ⚠️  Make sure stem_lab_module.js and word_sounds_module.js');
        console.log('     are available in desktop/web-app/public/ or served locally.');
    } else {
        console.log('  1. cd desktop/web-app && npm run build');
        console.log('  2. npx firebase deploy --only hosting');
        console.log(`  3. Commit updated AlloFlowANTI.txt with hash @${gitHash}`);
    }
}
