# CDN extraction checkpoint, December 11

The Blueprint and Full Pack storage compactors in AlloFlowANTI.txt matched the existing PureHelpers bodies after removing indentation and the dependency preamble. The host now delegates both operations to that module. This adds no request. The host shrank from 3,671,085 to 3,660,161 bytes including shorter comments.

On mount, persistence waits for the initial restore before accepting empty state as a reset. Plan-only saves and explicit resets still work while PureHelpers loads. Existing runs wait for both functions. If the module never loads, new run changes cannot persist. The prior saved record remains available.

The Canvas Recovery and Firestore Sync loader pins were refreshed and the existing Firestore root edit was mirrored. HostHandlers and ShareSessionSurfaces were regenerated during concurrent work. All three host files matched and the manifest validated 782 assets. Eleven targeted suites passed 110 tests, including all four extraction suites. The host comment budget passed.

## Local startup sample

One isolated Chrome run used the desktop entry bundled in memory with esbuild, local public files, external requests blocked, no service worker, no CSS bundle and a deliberate 700 ms delay for PureHelpers. Both synthetic runs remained intact during the delay and restored as interrupted. No page errors occurred. Main script execution took 123 ms. By 3.66 seconds the splash was gone and 46 local asset requests accounted for 6.81 MB uncompressed, excluding HTML and the main script. This measures a local fixture. It cannot establish a production speedup or time to interaction.

The existing desktop build measured 748.8 KiB gzip against a 740 KiB main JavaScript budget. The concurrency check now recognizes the existing capable-device branch with the same limits. Recheck the size on a fresh release build. The largest startup files in the sample were host_handlers_module.js (954 KB), allo_commands_module.js (771 KB) and view_sidebar_panels_module.js (593 KB). Before moving more handlers, profile which sidebar panels and commands are unused until first interaction.

## Sidebar activity panels

DBQ, Timeline, Concept Sort and Brainstorm now load together on first expansion. Lesson Map and the generator use the same panel registrations. The host supplies CDNModuleGate for loading, retry and rerendering. Source input and shared settings remain in the startup sidebar.

| Artifact | Bytes | Gzip bytes |
| --- | ---: | ---: |
| Previous sidebar | 592,923 | 115,468 |
| Startup sidebar | 544,973 | 107,316 |
| On-demand activities | 49,156 | 10,037 |

The startup sidebar saves 8,152 gzip bytes. Opening one or more of these panels brings the two files to 1,885 gzip bytes above the former total. These are local file measurements with Node gzip. The main JavaScript budget is separate.

Keep editing view_sidebar_panels_source.jsx. Running `node build.js --compile-only=SidebarPanels` compiles both files. Mirror both with `node dev-tools/mirror_deliverables.cjs view_sidebar_panels_module.js view_sidebar_activities_module.js`. Refresh both content pins and the host manifest together. Publish both artifacts with the host.

All 287 tests in ten targeted suites passed. The development build dry run approved 783 assets. Source-pair, pipeline, free-variable and comment checks passed. In isolated Chrome, mounting the registered panels after startup made one request on Timeline and none on the other three. All four rendered without page errors. The test mounted the components directly using the running app's loader.

## HostHandlers and AlloCommands

Keep both available at boot. The first voice command starts recognition from the user's action. Word Sounds checks audio readiness synchronously before sharing. The readiness contract also ships in ModuleScopeExtras and the Word Sounds preview. Removing those copies needs a separate plan for independent loading and failure recovery.

The HostHandlers builder now omits ordinary comments and retains license notices. The AlloCommands builder uses the installed esbuild API directly and compacts whitespace without renaming bindings. AlloCommands now has a build inventory entry and a content hash pin. The generated JavaScript for each module had the same parsed structure before and after excluding source locations, formatting metadata and comments.

| Startup module | Previous bytes | Current bytes | Previous gzip | Current gzip |
| --- | ---: | ---: | ---: | ---: |
| HostHandlers | 953,581 | 892,206 | 272,626 | 243,369 |
| AlloCommands | 771,039 | 637,932 | 166,032 | 152,393 |

Combined reduction was 194,482 bytes or 42,896 gzip bytes. Including the sidebar, the three startup files saved 51,048 gzip bytes before an activity panel opens. This is a file-size comparison. The local Chrome runs differed in machine load and do not establish a startup speed improvement.

The two targeted test runs passed 416 and 133 checks, with overlap in the model-cache suite. The source and host parse checks, pipeline, mirror comparison and 783-asset development build dry run passed. In isolated Chrome, each module loaded once. Ctrl+K opened the palette, searching for quiz returned a result, and Escape closed it. Voice and readiness APIs registered. No microphone, student data or remote services were used. The existing desktop main JavaScript still exceeds its independent budget by 8.8 KiB.

## Resource navigation and teacher notices

The host now requests `view_resource_context_module.js` when a resource opens. It contains the responsive navigation footer, topic and word-list notices, and the fact-check results panel. The host retains the fact-check action and state. Compact Previous and Next controls remain available during loading and failure, with navigation disabled while following a teacher. The new module costs 7,194 bytes at gzip level 9 on first use.

The canonical JSX is `resource_clarity_footer_source.jsx`. It incorporates the newer mobile layout from the host. Use `node build.js --compile-only=ResourceContext` and mirror the output with `node dev-tools/mirror_deliverables.cjs view_resource_context_module.js`. Keep its hash pin, manifest and host mirrors synchronized.

| Isolated production webpack build | Gzip level 9 | Budget |
| --- | ---: | ---: |
| Main JavaScript | 757,307 bytes (739.6 KiB) | 740 KiB |
| Main CSS | 83,766 bytes (81.8 KiB) | 86 KiB |

The initial JavaScript-only comparison was 762,727 bytes. The final build includes CSS and concurrent changes, leaving 453 bytes of JavaScript headroom. The local check `node dev-tools/check_performance_budget.cjs --build-dir=scratch/allo-js-s3A4bx` passed. The default check still reads the older shared desktop build. No release files were replaced.

All 784 manifest assets validated. In Chrome the production bundle made zero requests for the module on startup. Mounting both views through its loader fetched it once and tapping Next invoked navigation. The ten-suite rerun had 169 passes and one failure in the unrelated STEM key registration check (1,804 unregistered keys across 123 tools). Resource loading, retry, role restrictions, synchronized navigation and mobile layout checks passed.

## Word Sounds readiness

HostHandlers remains the startup owner of WordSoundsReadiness. The preview listens for late registration. Session uploads containing Word Sounds wait for a pending load and reject before writing if the helper remains unavailable. Other resource types skip the wait.

| Delivered file | Previous bytes | Current bytes | Saved at gzip level 9 |
| --- | ---: | ---: | ---: |
| view_word_sounds_preview_module.js | 329,440 | 75,106 | 66,612 |
| module_scope_extras_module.js | 277,870 | 48,368 | 65,249 |

Both downloads together save 483,836 raw bytes and 131,861 compressed bytes. Startup still includes the shared implementation. All three hosts passed manifest validation. Eleven suites passed 253 tests. A local Chromium fixture used the host loader and embedded integrity policy with the three real scripts. Delaying HostHandlers kept the audio check disabled until version 10 registered, then enabled it without a reload. No live services or student records were used.

## Word Sounds core

HostHandlers exposes the readiness core factory. Each app script creates independent state. The loader selects the smaller scripts when the factory and approved assets are available. Early opens and failed downloads use the original standalone scripts.

| Feature | Standalone bytes | Shared bytes | Saved at gzip level 9 |
| --- | ---: | ---: | ---: |
| Player | 1,928,426 | 1,140,560 | 166,433 |
| Setup | 711,563 | 444,992 | 55,758 |
| Direct Instruction | 272,032 | 51,529 | 62,362 |

Removing embedded cores and compacting the generated scripts saves 1,274,940 raw bytes or 284,553 compressed bytes if all three load. Keeping the standalone files adds 1,637,081 bytes of generated assets per desktop copy. The startup HostHandlers addition costs about 206 compressed bytes.

Normal builds generate these files. For targeted updates after changing the standalone scripts, run `node dev-tools/build_word_sounds_shared.cjs`, mirror the three listed outputs with `dev-tools/mirror_deliverables.cjs` and refresh the trusted manifests. Use `--check` to verify the generated files. Core edits also require syncing the embedded copies and rebuilding setup and HostHandlers.

All 329 tests across 14 suites passed, including markup comparisons for 18 activities and printable lesson parity. Local Chromium exercised the actual loader with approved scripts, early opens and simulated failures of all three shared downloads. All three hosts validated 787 assets. The isolated production build in `scratch/allo-js-4wywNy` passed the performance budget at 757,635 compressed JavaScript bytes, leaving 125 bytes of headroom.

## Graph accessibility

Graphing Calculator, Function Grapher, Coordinate Grid, Calculus and Data Plot now share `stem_lab/stem_graph_access.js`. The STEM loader fetches it on demand before running these tools. Standalone harnesses must load it first. Data Plot still waits for the data kernel. The first graph tool adds one request and transfers roughly 0.1–2.2 KB more compressed data. Across all five, the six scripts save 389,957 raw bytes and 109,705 bytes at gzip level 9.

The STEM deep-link generator now emits each canonical id once. All 152 normalized mappings matched the previous table. The manifest checker still reports the pre-existing allowlisted Timeline Studio link without a loadable plugin. All 788 approved assets and the six changed script pins matched across hosts. All 484 tests in 20 suites passed, including keyboard navigation, audio, mute, dependency ordering and retry. Local Chromium used the production loader with hosted and desktop paths, one shared request per run and no page errors. The isolated production build in `scratch/allo-js-kzL7SD` passed at 757,187 compressed JavaScript bytes, leaving 573 bytes of headroom.

## Office export delivery

Document Builder and live slide exports now request the existing document_exporters_module.js on demand. They still wait for the document pipeline, reuse an already registered Office API, and can fall back to the full PDF audit screen if the smaller script fails. Older shells retain their original loader. PDF audit and the standalone exporter still come from the same PDF builder.

On a first export without PDF audit, the requested module drops from 1,995,638 to 238,623 bytes, or 449,983 to 60,217 bytes at gzip level 9. This saves 1,757,015 raw bytes or 389,766 compressed bytes for that request. The document pipeline and format libraries are separate costs. Opening PDF audit afterward still downloads its full screen.

Local Chromium exercised the production loader with hosted and desktop paths, concurrent requests, a failed script and an already-open audit. Synthetic PPTX and ODT files on both paths and a hosted DOCX file contained the visible lesson and excluded teacher-only text. All 151 tests in 14 suites passed. All 788 assets matched the three host manifests. The isolated build in scratch/allo-js-3JvyeP passed with 757,280 compressed JavaScript bytes and 480 bytes of headroom.

## Browser document pipeline

The host now loads doc_pipeline_browser_module.js for document work. It requests pdf_tagging_module.js on the first call to createTaggedPdf. The standalone doc_pipeline_module.js remains available for headless automation and as a fallback if the browser pipeline fails to load. Keeping all three adds 3,439,151 bytes per packaged copy. The rebuild includes the existing outline translation fix from the source parts.

| Script | Raw bytes | Gzip level 9 |
| --- | ---: | ---: |
| Standalone | 5,167,796 | 1,406,682 |
| Browser pipeline | 3,209,300 | 826,695 |
| Deferred PDF tagging | 229,851 | 65,134 |

Most savings come from compacting generated JavaScript. A document operation that skips tagging saves 579,987 compressed bytes on first load. A tagged PDF still saves 514,853 compressed bytes across both requests. These are local measurements. Actual CDN compression may differ.

Rebuild with node _build_doc_pipeline_module.js. The browser builder in dev-tools/build_doc_pipeline_browser.cjs resolves the tagger's closure and preserves its shared OCR counter. Refresh the browser script pins and host manifests, then use dev-tools/mirror_deliverables.cjs for all three scripts. Check with node _build_doc_pipeline_module.js --check.

All 316 tests in 12 suites passed. All three hosts matched the 790-asset manifest, and the nine desktop copies matched. Local Chromium tested hosted and desktop URLs, standalone fallback, failed tagging download and retry, repeated synthetic PDF tagging with title and zero orphaned leaves, and ODT and PPTX exports without loading tagging. The PDF smoke used fallback fonts. The isolated production build in scratch/allo-js-B8bkWz passed at 757,505 compressed JavaScript bytes with 255 bytes remaining.

## On-demand PDF remediation

The browser pipeline now captures the document, validates the baseline audit and claims the run before requesting pdf_remediation_module.js. The deferred code rechecks ownership after the download and shares live state with the pipeline. It includes extraction, image processing and the main repair loop. Standalone callers keep the complete implementation. The same pipeline build and check commands apply. Include pdf_remediation_module.js in mirror and pin updates alongside the preceding files.

The browser pipeline fell from 3,209,300 to 2,908,796 bytes (826,695 to 742,059 at gzip level 9). First repair adds 311,680 bytes (90,081 compressed). This saves 84,636 compressed bytes without repair and costs an extra 5,445 compressed bytes plus one request with repair. Packaged copies grow by 11,176 bytes each.

All 553 tests in 18 suites and 49 private loader checks passed. The three hosts matched the current 791-asset manifest and all four scripts matched their desktop mirrors. Local Chromium repaired a synthetic PDF with scripted model replies and local PDF.js, axe-core and IBM Equal Access on hosted, desktop, fallback and retry paths. Office exports and PDF tagging skipped repair. Tagging used fallback fonts. The isolated production build in scratch/allo-js-79vh8y passed at 757,593 compressed JavaScript bytes with 167 bytes remaining.

## Word audio on demand

The host now requests word_audio_shard_module.js for index lookups, uncached word clips and WebM conversion. Playable cached clips stay available without the request. The host still accepts a preinstalled AlloWordAudioShards client. Keep the content pin, embedded manifests and three desktop copies aligned when editing the module.

The isolated production build in scratch/allo-js-oX45eE passed at 754,841 gzip bytes, down 2,752 bytes from the prior build and leaving 2,919 bytes of startup headroom. The new module costs one request and 17,924 bytes (4,986 gzip). With that first request the combined gzip size is 2,234 bytes higher than before, excluding the unchanged index and clips.

All 792 assets matched across the three hosts. Local Chromium decoded a 1.193-second WAV for “photosynthesis” after concurrent lookups with one index and one clip fetch on hosted and desktop paths, including retry after a simulated script failure. The offline desktop run used only local requests. Across 203 suites, 2,804 tests passed initially and 17 failed due to browser location, test timeouts or output paths. All 134 tests in the 11 affected suites passed serially with installed Chromium, a 60-second timeout and the two sample lesson output paths redirected into scratch/cdn-1211.

## Quiz, Math and Glossary

Opening any of the three sidebar panels requests view_sidebar_practice_module.js once. Lesson Map uses the same panel registrations. The source editor and shared settings remain in the startup sidebar. The DBQ, Timeline, Concept Sort and Brainstorm script is unchanged.

The startup sidebar fell from 544,973 to 458,780 bytes (106,868 to 90,310 at gzip level 9). The new script is 86,897 bytes (17,936 compressed). The isolated production build in scratch/allo-js-27RLZ5 passed at 754,917 compressed main JavaScript bytes, up 76 with 2,843 remaining. Together the main script and sidebar save 16,482 compressed bytes before expansion. After first use the combined size is 1,454 compressed bytes higher than before.

Keep editing view_sidebar_panels_source.jsx. Running node build.js --compile-only=SidebarPanels rebuilds all three outputs. Mirror changed scripts with dev-tools/mirror_deliverables.cjs and refresh pins and embedded manifests. All 793 assets matched the three hosts. A second compile found no changes. All 546 tests in 24 suites passed, including Lesson Map, assessment authoring, accessibility and glossary controls. Local Chromium mounted the panels with the host loader and gate, verified one shared request on hosted and desktop paths, and recovered from a simulated download failure on retry.

## Test Prep Hub

Removed 22 unreferenced practice-bank declarations and the embedded decompressor. Each embedded bank matched the corresponding full JSON or its leading subset. The release builder checks public lazy registration, URL, count and SHA-256 against the manifest, alongside the existing bank checks. The EPPP preview, guided-review API and other runtime code are unchanged. No question files changed.

Opening the hub now requests 2,848,994 bytes instead of 5,879,668 (536,369 instead of 2,811,863 at gzip level 9). This saves 2,275,494 compressed bytes on that request. The hub was already on demand. Selected bank requests remain separate.

Rebuild with node _build_test_prep_hub_module.js --compile-only and verify with --check. Refresh the content pin and host manifests and mirror test_prep_hub_module.js using dev-tools/mirror_deliverables.cjs.

All 22 banks matched their three desktop copies. Local Chromium exercised the host loader against local fixtures for CDN and desktop URLs, registered all 22 packs, reused them on repeat selection and scored all 11,000 items across 110 batches per path. The desktop run used no external requests. The 143-entry pack manifest and all 793 script assets passed verification. Across 21 suites, 247 tests passed and one in-place QA rebuild was skipped by its existing guard. The isolated production build in scratch/allo-js-9Jc27W passed at 754,922 compressed main JavaScript bytes with 2,838 remaining.

## Guided tours and Help Mode

Moved Help Mode descriptions, styles, tour measurement and spotlight tracking to view_spotlight_tour_source.jsx. The existing Spotlight module now waits for first use by default. Guided Mode and AlloBot still have synchronous access to step definitions and navigation. Rebuild with node _build_view_spotlight_tour_module.js and mirror the generated script through dev-tools/mirror_deliverables.cjs. Refresh the host pin and manifests together.

The three identical hosts dropped from 3,619,405 to 3,602,004 bytes. The Spotlight module (2ea22109) increased from 11,286 to 16,311 gzip bytes. The isolated production build in scratch/allo-js-9ty2lo passed at 752,500 gzip bytes for main JavaScript, saving 2,422 bytes with 5,260 remaining.

All 95 focused tests passed. Local Chromium exercised the host loader and Help Mode effects with hosted and desktop fixtures, including a failed request and successful retry. All 793 asset records matched across hosts. The wider Wave G test still expects the AppStyles content pin 9a68348d where the existing host uses a commit pin. AppStyles was unchanged.
## Voice controls

AlloCommands now owns registration and cleanup for 35 host voice scopes. The 33 extracted controls share a snapshot created on first use per render. Voice Help and the UDL Guide still use their host refs. The existing microphone startup and student-link loading paths remain in place. Rebuild with node _build_allo_commands_module.js, run node dev-tools/mirror_deliverables.cjs allo_commands_module.js and refresh the host content pin and manifests. Local identifiers are compacted with esbuild while top-level bindings and function names are preserved.

Host size dropped from 3,602,004 to 3,533,376 bytes (54,665 lines). The scratch/allo-js-4z35K0 production build passed with main JavaScript at 744,013 gzip bytes, down 8,487 with 13,747 remaining. AlloCommands d315df3e increased from 152,180 to 158,965 gzip bytes. The two files together saved 1,702 gzip bytes at level 9.

Compared all 35 ordered adapter definitions and 33 moved control bodies against the previous host. All 511 tests across 34 suites passed including the IT Coach rerun. Local Chromium loaded the final script once on each of the hosted and desktop paths, dispatched a simulated cancel command to the updated handler and removed the scopes after unmount. No microphone or external service was used. Verified all 793 manifest entries and module mirrors.

## PDF repair monitoring

Moved both idle timers, chunk and batch events and post-repair fidelity work to remediation_modules/pipeline/07_pdf_repair_monitor.js. The host owns React activation and teardown and keeps the shared missing-word helper. The browser pipeline (3c23e71a) and standalone fallback both register the monitor synchronously before repair work starts. No extra script request is needed.

The three hosts dropped from 3,533,376 to 3,492,112 bytes (53,987 lines). The isolated production build in scratch/allo-js-TfTldE passed at 740,763 main JavaScript gzip bytes, saving 3,250 with 16,997 remaining. The on-demand browser pipeline grew from 742,059 to 747,927 gzip bytes. Loading both files costs 2,618 more compressed bytes on a cold cache.

All 479 tests across 21 suites passed. Local Chromium used the host loader and simulated progress events on hosted, desktop and forced standalone fallback paths. Each captured the first chunk, ignored an older run and detached on unmount. The pipeline builder check, desktop mirrors and all three 793-asset manifests passed. Rebuild using node _build_doc_pipeline_module.js and mirror changed scripts with dev-tools/mirror_deliverables.cjs before refreshing content pins and manifests.

## Live Class Mailbox

Moved automatic pack synchronization, teacher and student polling, student payload processing, peer connections and adventure image transfer into mailbox_live_module.js (7b6a58f2). The live teacher or student session triggers the request. The student receiver now reads current callbacks through a stable ref so unrelated renders do not restart polling or peer negotiation. The host keeps one-time resource sends, follow ordering and hosted homework entry. Mirror this script with dev-tools/mirror_deliverables.cjs and refresh its pin and manifests together.

All three hosts now measure 3,452,545 bytes (53,324 lines), down 39,567. The isolated production build in scratch/allo-js-pD8FrW passed at 736,515 gzip bytes for main JavaScript, down 4,248 with 21,245 remaining. The new live script is 47,156 bytes or 11,078 gzip bytes. A cold load of both costs 6,830 extra gzip bytes.

Across 27 suites, 497 tests passed including the updated cadence checks. Verified the 794-asset manifests and three module mirrors. Local Chromium used simulated Mailbox responses with the host loader and student polling effects on hosted and desktop URLs. It checked idle loading, automatic retry after an injected failure, callback refresh without reconnection, online recovery and unmount. Teacher roster and peer cleanup used local test fixtures. No external classroom service or student account was used.

## Live session and quiz routing

Moved student snapshot handling and teacher quiz rules into live_session_routing_source.js. Rebuild with node build.js --compile-only=LiveSessionRouting and mirror live_session_routing_module.js with dev-tools/mirror_deliverables.cjs before refreshing the pin and manifests. The host still owns subscriptions, session termination, retry scheduling and writes. Learners request the module on an active snapshot. Teachers request it when the current question has routing rules.

All three hosts measure 3,409,316 bytes (52,755 lines), down 43,229 bytes. The isolated production build in scratch/allo-js-j7pHYB passed at 731,873 gzip bytes for main JavaScript, down 4,642 with 25,887 remaining. The module (94b8d39f) is 18,825 bytes or 7,021 gzip bytes. A cold load of both costs 2,379 extra gzip bytes.

Across 40 targeted suites, 670 tests passed including focused reruns after updating the delivery assertion. Local Chromium exercised the host loader and quiz effect with simulated hosted and desktop requests, question changes during download and an injected network failure. The generated module matched a fresh compile and all three mirrors. The three 795-asset manifests matched. Concurrent work changed the Test Prep Hub, Lesson Map and UI strings manifest records during validation. At final review, unrelated URL versions for Test Prep Hub (082fc906) and Lesson Map (8d0da138) differed from their file hashes (53f77e17 and c46d9d80). This extraction left those URLs untouched.

## Packet exports

Moved Read Along, Vocabulary and Word Sounds draft generation into packet_exports_source.js. Rebuild with node build.js --compile-only=PacketExports and mirror packet_exports_module.js with dev-tools/mirror_deliverables.cjs before refreshing the URL and manifest. Host callbacks and the shared packet page URL resolver remain in place. Read Along now uses putDraft when available. A fresh click can open the tab when browser activation has expired.

Host at sync was 3,387,042 bytes (52,319 lines), down 22,274 bytes and 436 lines. The isolated production build in scratch/allo-js-M9fJxq passed at 727,982 gzip bytes for main JavaScript, down 3,891 with 29,778 remaining. PacketExports (c7205d7c) is 13,008 bytes or 4,941 gzip bytes, a net increase of 1,050 gzip bytes on first export.

321 tests passed across 11 suites with one unrelated shared delivery check failing. The FAQ pin was already 02fc4bd2 versus 2d27a923 on disk. During validation the root Word Sounds take-home loader changed and diverged from public, preventing a global manifest rebuild. The packet pin, integrity entries in all three hosts, and three mirrors passed independent checks. Chromium used the actual loader, IndexedDB and packet draft reader on simulated hosted and desktop origins for all three exports. Verified a failed download, retry with a six-second delay, fresh Open action and isolated tabs with no opener or referrer.

## Shared speech playback

Moved HTML audio playback, prefetch scheduling and Kokoro streaming into the existing TTS script. Browser speech, the public player, session ownership, mute and Stop stay available in the host before module registration. Build with node build.js --compile-only=TTS and mirror tts_module.js using dev-tools/mirror_deliverables.cjs. The final TTS pin 08d2c10a, integrity and three module mirrors matched.

This change removed 285 lines and 13,078 bytes from the then-current host (52,336 lines to 52,051). Concurrent updates brought it to 52,080 lines and 3,377,026 bytes at review. Production budget passed in scratch/allo-js-CPvLdG at 726,626 main gzip bytes before the final callback rename and pin refresh. The previous packet build measured 727,982. The TTS module grew by 3,238 gzip bytes, with no additional script request.

456 tests passed in the final 20-suite run. An extra Piper and Writing Scaffolds suite passed five checks and failed the unrelated French blank cue assertion (phase_k_helpers_source.jsx uses blanc, the test expects espace). Chromium verified the final hosted and desktop loader with a local silent WAV, prefetch sharing, playing state and mute. Concurrent Raptor Hunt root/public changes prevented final global manifest verification.

## Workspace sidebar (December 12)

Moved Guided Mode and navigation, student lobby and checkpoints, and History rendering to view_sidebar_tabs_nav_source.jsx. Create, student saving, panel roles and visibility stay in the host. The existing startup module now exports three more views, each with a retry gate. Rebuild using node _build_view_sidebar_tabs_nav_module.js, which mirrors with the shared helper. Refresh its content pin and embedded manifest after rebuilding.

The host fell from 3,377,052 bytes and 52,080 lines to 3,368,512 bytes and 52,052 lines. Much of the original 29 KB was host data and callbacks. The production build in scratch/allo-js-ZCwsr4 passed at 725,723 gzip bytes for main JavaScript, down 903 against the preceding build. The sidebar grew from 2,846 to 5,940 gzip bytes. The two scripts together cost 2,191 more gzip bytes on a cold load. Prioritize features that can load on demand for the next extraction.

474 tests passed across 23 suites including the focused rerun. One skipped. One unrelated Venn Diagram check expects a raw item after the bullet, while view_renderers_source.jsx renders resolveOutlineText. All three hosts matched the current 796-asset manifest and the sidebar mirrors matched c886102d. View prop and whitespace checks passed. Local Chromium used the host pane, loader, gate, generated sidebar and fixture child views on hosted and desktop origins. Verified Create during loading, retry after a forced failure, History, group actions, Guided Mode return and student checkpoint deferral.

## Hub plugin delivery (December 12)

The host retains synchronous catalogs, aliases, dependency declarations, content pins and delivery policy. HubPluginLoader handles script requests, retries, dependency ordering and SEL and Arcade batches. Opening STEAM alone does not fetch the loader. Rebuild with node build.js --compile-only=HubPluginLoader and mirror hub_plugin_loader_module.js with dev-tools/mirror_deliverables.cjs.

Host size dropped from 3,368,642 bytes and 52,053 lines to 3,357,436 bytes and 51,835 lines. Production main in scratch/allo-js-Ay0wde passed the budget at 724,747 gzip bytes, down 976 from the preceding build. The deferred module adds 2,003 gzip bytes on first use. All three hosts and 797 assets matched after sync. Later concurrent edits to Raptor Hunt and Space Station caused unrelated root/public differences. HubPluginLoader still matched c5c28451 in all mirrors.

202 focused tests passed. Three pre-existing assertions fail on the Pictionary and AlloHaven pins and the glossary URL literal (shared Word Sounds URL fallback). Five Playwright recovery and integrity cases passed. Local Chromium with real scripts and fixture registries verified concurrent requests, arithmeticStudio, SEL Zones and support files, all six Arcade files and recovery after an aborted loader request on simulated CDN and desktop paths.

## Mailbox Lite codec (December 12)

Moved Lite validation and message encoding and decoding to mailbox_lite_codec_source.js. The host retains routing, key import, authenticated encryption and transport. Each bridge shares initialization and clears a rejected promise to permit retry. Leaving the session cancels queued transmission. Rebuild with node build.js --compile-only=MailboxLiteCodec and mirror mailbox_lite_codec_module.js with dev-tools/mirror_deliverables.cjs.

The host fell from 3,357,436 bytes and 51,835 lines to 3,340,175 bytes and 51,610 lines. Production main in scratch/allo-js-w7XqUu passed at 721,896 gzip bytes, down 2,851. The codec adds 3,351 gzip bytes on first Lite use. All three hosts match. Pin 6c4a5521 and codec integrity matched all copies. Full asset validation encountered unrelated Raptor Hunt and Space Station root/public differences.

325 tests passed in 14 suites. The old and extracted codecs read each other's encrypted lesson and poll fixtures. Local Chromium used the production loader with simulated hosted and desktop origins. Verified Full Mailbox skips codec loading, concurrent Lite calls share one download, blocked and altered scripts prevent transmission and both allow a clean retry. No live sessions used.

## Mailbox transport (December 12)

Moved HTTP requests, timeouts, retry policy and multipart downloads into mailbox_transport_source.js. The host keeps the synchronous queue, contact timestamp, link handling, bridge and Lite routing. Rebuild via node build.js --compile-only=MailboxTransport and mirror mailbox_transport_module.js using dev-tools/mirror_deliverables.cjs.

The host fell from 3,340,175 bytes and 51,610 lines to 3,333,958 bytes and 51,489 lines. Production main in scratch/allo-js-zBIUkl passed at 721,221 gzip bytes, down 675. Transport costs 1,424 gzip bytes on first use. Hosts and module mirrors matched the a556aedd pin. Full asset validation found an unrelated root/public difference in stem_lab/stem_tool_circuit.js.

478 checks passed across 24 suites including the parity rerun. Local Chromium with simulated hosted and desktop delivery and intercepted mailbox responses verified blocked and altered script recovery, transient server retry, six-part pack assembly, and encrypted Lite round trips. No live sessions used.

## Voice Commands view (December 12)

Moved the guide, 33 screen-specific sets of commands and hints, and floating voice dock into view_voice_commands_source.jsx. The host selects the screen, dispatches commands, keeps voice confirmation inline, and supplies stop and cancel controls during loading and failure. The inline gate accepts a renderPending callback. Rebuild via node build.js --compile-only=VoiceCommandsView and mirror view_voice_commands_module.js with dev-tools/mirror_deliverables.cjs.

Host size dropped from 3,333,958 bytes and 51,489 lines to 3,307,150 bytes and 51,161 lines. Production main in scratch/allo-js-9c8LIQ passed at 717,676 gzip bytes, down 3,545. The new view adds 4,555 gzip bytes on demand. All hosts matched the 800-asset manifest and all mirrors matched 0ab73fa4.

190 focused tests passed after the integration rerun. The existing coverage audit detected zero commands in the minified registry with both original and current sources. No baseline change. 114 comparisons of rendered markup excluding classes passed. Chromium with mocked voice actions and the real gate and module verified confirmation, Cancel, Stop, Pause, help, command selection, delayed downloads, altered script rejection and retry using simulated hosted and desktop paths.

## Karaoke encoder (December 12)

KaraokeEncoder defers PCM encoding, stereo downmixing, resampling and the serialized MP3 queue. The host snapshots played URLs immediately and keeps record ownership and persistence. It preserves the original take if the module wait exceeds four seconds or conversion fails. Rebuild with node build.js --compile-only=KaraokeEncoder and mirror karaoke_encoder_module.js with dev-tools/mirror_deliverables.cjs.

Host size fell from 3,307,150 bytes and 51,161 lines to 3,303,665 bytes and 51,095 lines. Production main in scratch/allo-js-rX9Eg9 passed at 717,294 gzip bytes, down 382. The optional encoder adds 869 gzip bytes. All three hosts and encoder copies matched pin 78170bd0. Full validation encountered unrelated Raptor Hunt and Space Station root/public differences.

275 focused tests passed across 16 suites including the two updated host fixture reruns. Local Chromium used synthetic audio, the actual module loader, audio helpers and LAME with simulated hosted and desktop origins. Verified MP3 bypass, concurrent 22.05 kHz mono and 48 kHz stereo WAV conversion, immediate URL revocation, non-silent decoded MP3 output and exact original WAV fallback on aborted, corrupted and delayed module requests.

## Lesson Map workspace actions (December 12)

Moved the example import, fluency launches, viewer navigation, studio shortcuts, chat and Blueprint actions into LessonMapView.createWorkspaceActions. The host passes current state on each render and still owns generation, history, sharing and stores. Rebuild with node build.js --compile-only=LessonMapView and mirror view_lesson_map_module.js via dev-tools/mirror_deliverables.cjs.

Host size fell from 3,303,665 bytes and 51,095 lines to 3,296,334 bytes and 50,989 lines. Production main in scratch/allo-js-B4NvaA passed at 716,317 gzip bytes, down 977. Lesson Map grew from 149,246 to 151,088 gzip bytes. Loading both costs 865 more gzip bytes with no extra request.

432 tests passed across 19 suites. View props and whitespace checks passed. Before and after prop keys and callback traces matched. Local Chromium used the actual gate and module, fixture host state and bundled Photosynthesis example on simulated hosted and desktop origins. Confirmed import, fluency history and viewer navigation, map return and recovery from an altered script. Hosts and module mirrors match 617c5e25. Full manifest validation found an unrelated root/public mismatch for stem_lab/stem_tool_circuit.js.

## December 12 — local regression checks

Run `npm run verify:extractions:preflight` with project dependencies, desktop React dependencies and Playwright Chromium installed. This checks JSX parsing, view props, the focused extraction smoke test and the full embedded delivery manifest. It does not publish or update assets. A failure outside the extraction set still matters for release.

Use `npm run verify:extractions` alone for Hub Plugin Loader, Mailbox Lite Codec, Mailbox Transport, Karaoke Encoder, Voice Commands and Lesson Map. It rebuilds in memory, checks mirrors, manifest records and pins, and runs the host loader in Chromium with intercepted hosted and desktop requests. It checks rejection of altered Lesson Map bytes, retry, module registration, concurrent requests, a math fluency launch and voice stop. The fixture supplies URLs and callbacks and disables fallback. Actual CDN headers, caches, Canvas embedding and a complete app boot need separate checks.

For the broader feature tests run this from the repository root.

```sh
node node_modules/vitest/vitest.mjs run --pool=threads --maxWorkers=1 --testTimeout=60000 tests/lesson_map tests/fast_wins_ux_and_p2p_adventure.test.js tests/audit_fairness_2026_12_09.test.js tests/blueprint_archive.test.js tests/math_fluency_probe_reachability.test.js tests/browser_delivery_loaders.test.js tests/assessment_center_math_probe_loop.test.js tests/voice_platform_accessibility.test.js tests/host_voice_scopes.test.js tests/allo_commands_plan.test.js tests/voice_access_host_integration.test.js tests/creator_delivery_voice_scopes.test.js tests/read_this_page_voice_controller.test.js tests/karaoke_tts_review_runtime.test.js tests/karaoke_audio_store_resilience.test.js tests/classroom_host_audio_integration.test.js tests/read_aloud_host_retention_resume.test.js tests/read_aloud_audio_service.test.js tests/readalong_recording_retry.test.js tests/mailbox_lite.test.js tests/mailbox_session_bridge.test.js tests/mailbox_inflight_limit.test.js tests/mailbox_poll_cadence.test.js tests/class_mailbox.test.js tests/mailbox_live_runtime.test.js tests/live_session_routing.test.js tests/live_session_reliability.test.js tests/stem_plugin_dependency_order.test.js tests/own_source_controls_load_timing.test.js tests/sel_lazy_load.test.js tests/stem_tool_manifest.test.js tests/sel_tool_manifest.test.js
```

Validation passed for both origins, 71 views, 801 manifest assets and 868 tests in 44 files. The initial Space Station mirror mismatch cleared on the final combined run. The initial process pool timed out on two workers, so the command above uses a single thread.

## December 12 — seven extraction targets

This pass reduced AlloFlowANTI.txt from 51,144 to 50,548 lines and from 3,306,432 to 3,259,824 bytes at sync. The reduction is 596 lines and 46,608 source bytes. Other work can change the live checkout size.

- SidebarPanels (fb89e540) now renders output annotation controls, the empty workspace, generation progress and the save form. The host retains the resource heading, Documents and Maximize, save dialog focus trap, state, validation and persistence. Progress text remains visible while its panel loads. The four views share the existing module request.
- TourRuntime (5223155e) handles section navigation data, geometry tracking and help bot placement. Guided Mode and voice still have the synchronous step definitions.
- HubPluginLoader (47d706ae) handles registry selection, queued requests and batch activation. Catalogs, dependencies and first-click lookup stay local.
- Desktop speech recognition now installs from desktop/web-app/src/localSpeechRecognition.js before React renders. It stays in the app bundle to avoid a network race with feature detection. No native recognizer is replaced.

The expanded preflight checks eight generated modules, including the real workspace gates on both fixture origins. The feature runs covered 1,349 tests across 76 files, including simulated speech and silence, saved-file privacy, reduced motion and student waiting screens. The isolated production compile in scratch/allo-js-zcoO7E succeeded with all three extraction pins and the speech code. Its main JS was 714,826 gzip bytes. Other asset records changed during the compile, so this scratch output is for verification only.

Final combined preflight passed for release c913a30570ea, with 71 views, 801 assets and both Chromium fixtures. Concurrent source control updates advanced SidebarPanels to fd173828. The shared host then measured 50,556 lines and 3,260,841 bytes.

## December 12 — six additional extraction targets

Host size changed from 50,635 lines and 3,266,083 bytes to 50,086 lines and 3,228,900 bytes on the shared checkout. The pass removed 549 host lines. Concurrent pin changes also affect byte counts.

- Analysis and Lesson Plan bundle shared_bilingual_field.jsx. Analysis and Simplified bundle shared_source_references.jsx. Rebuild both consumers of a changed fragment. This duplicates some code to keep the first render synchronous without a new request. The reader exposes its parser for the host callback.
- ReadAloudAudioService prepares resource segments and handles glossary lookup and preparation. The host keeps resource identity, playback and persistence. Internal fallback enumeration for non-adapted resources waits for the service.
- Studio builds design and export actions with current host services. SidebarPanels provides the catalog groups, search, role labels and visibility selector.
- LiveLessonRun builds walkthrough controls for each render. LearningWebRegistry builds scoped graph snapshots and alignment records. Navigation state, timers and the private Blueprint projection stay in the host.

Eight module files and their 24 copies were synchronized. A single-worker run passed 679 tests in 52 suites. The reader release check and npm run verify:extractions:preflight passed, including both Chromium fixtures, 15 module checks, 71 views and all 801 manifest records at b239214556e6. No live deployment.

### December 12 — AlloBot accessories and Adventure dice

Moved view-based accessory selection and scoped dice styles into the existing modules, removing 142 host lines and 5,614 bytes. Preserved direct accessory props and the separate startup workaround for disabled controls. All 1,184 accessory comparisons matched and 199 tests passed across 11 suites.

Extended both Chromium fixtures to render the Word Sounds accessory, check 20 dice faces and 3D styles, and verify stylesheet removal. Full extraction preflight passed at 81f3e75d1f48 with 17 modules, 71 views and 801 manifest records. No deployment.

### December 12 — text splitting, workspace tabs, Help Mode and Lingua

The host went from 49,945 lines and 3,223,738 bytes to 49,636 lines and 3,205,775 bytes. UtilsPure now splits text, SidebarTabsNav renders the mobile tabs, TourRuntime renders the Help banner and LinguaPractice formats records. The host keeps the Help exit fallback and limits each teacher ledger to 200 entries. Splitting requires the core UtilsPure module to be ready.

All 12 module copies matched. The first single-worker run passed 423 of 424 tests. After updating the tour source assertion, all 70 tests in five rerun suites passed. Extraction preflight passed at 3b70c6cbdc25 with 71 views, 20 modules, both UTF-8 Chromium fixtures and 801 manifest records. No deployment.

### December 12 — AlloSheet, Reading Ruler and School Rewards

The host went from 49,636 lines and 3,205,775 bytes to 49,174 lines and 3,176,800 bytes. Eight AlloSheet callers share transfer feedback. MiscComponents installs the ruler listeners, with the host retaining layout timing and cleanup. The teacher panel builds the recognition worksheet on demand from codenames, rewards and the device log.

All nine copies matched and 185 tests passed across ten suites. After a concurrent Space Station refresh finished, the full extraction preflight passed at 9ec282aa7138 with both Chromium fixtures, 23 modules, 71 views and 801 manifest records. No deployment.

### December 12 — annotations, Reading Library and math fluency

Moved annotation layers, reading history actions and math score formatting into their existing modules. The host keeps sidebar deletion permissions, score validation and assessment writes. This removed 201 lines and 12,795 bytes. The latest host after concurrent pin updates measured 48,973 lines and 3,163,941 bytes.

All nine copies matched and 305 tests passed across 24 suites. Hosted and desktop Chromium checks covered drawing, role-based deletion, duplicate saves and passage attribution. Full preflight passed at f692c236d170 with 26 modules, 71 views and 801 manifest records. No deployment.

### December 12 — final cleanup and disabled controls

Shared icon registration, 13 view wrappers and 10 lazy setters. Moved the drag surface into Socratic Chat. Startup and Help Mode now preserve native disabled controls. Chromium checked pointer help without activation and mouse and touch dragging. This pass removed 247 lines. Concurrent changes brought the shared host to 48,728 lines and 3,152,508 bytes.

The assigned-practice session synchronized Word Sounds. All four loader copies matched 3a2511dc1b and all three hosts matched. Updated the Letter Trace test to check generated HTML in memory and the start-screen assertion to accommodate assigned controls. The combined run passed 231 tests in 23 suites. After the final loader update all 94 take-home tests passed again. Preflight passed at ef2392a4a0ee with both Chromium fixtures, 27 modules, 71 views and 801 assets. No deployment.
