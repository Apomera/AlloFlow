#!/usr/bin/env bash
# deploy.sh — AlloFlow turbo-all deploy in one command.
#
# Usage:
#   1. Stage your source changes:    git add <files-you-want-committed>
#   2. Run the deploy:                ./deploy.sh "Your commit message"
#
# What it does (10 steps plus pre-deploy gates, incl. Step 0.8 which RUNS the
# tests covering the change — every other pre-deploy gate is static analysis):
#   1.  Commits staged changes (skips if nothing staged — useful for re-deploys)
#   2.  Pushes source commit to origin (GitHub)
#   3.  Runs `node build.js --mode=prod --force` (rewrites CDN hash refs)
#   4.  Runs `npm run build` in desktop/web-app/
#   4.5 Builds + verifies desktop when space permits (SKIP_DESKTOP_BUILD=1 skips)
#   5.  Runs `firebase deploy --only hosting`
#   6.  Auto-commits the post-deploy hash refs (the mirror files)
#   7.  Pushes the post-deploy commit to origin
#   8.  Pushes a slim copy of main to the private GitLab backup (warn-only)
#   9.  Optional Cloudflare Workers deploy (opt-in via DEPLOY_WORKERS=1|all|catalog|bug-digest)
#  10.  Reports the live URL + final hash
#
# Aborts on any error. Run `./deploy.sh --help` for details.

set -e          # abort on any error
set -u          # abort on undefined variables
set -o pipefail # abort on pipe failure

# ── Step 0: release.json freshness check (advisory only) ──────────
# Warns if release.json (top-level canonical) was NOT modified in the
# most recent git commit. Pure advisory — never aborts the deploy.
{
  _af_yellow=$'\033[33m'
  _af_green=$'\033[32m'
  _af_reset=$'\033[0m'
  echo ""
  echo "=== Step 0: release.json freshness check ==="
  if git rev-parse --git-dir >/dev/null 2>&1; then
    if git log -1 --name-only --format= 2>/dev/null | grep -q "release.json"; then
      printf "%s✓ release.json was bumped in last commit%s\n" "$_af_green" "$_af_reset"
    else
      printf "%s⚠️  release.json was NOT modified in last commit — did you forget to run bump-link.mjs?%s\n" "$_af_yellow" "$_af_reset"
      printf "%s   (Continuing anyway — Step 0 is advisory only.)%s\n" "$_af_yellow" "$_af_reset"
    fi
  else
    printf "%s⚠️  Not in a git repo; skipping freshness check.%s\n" "$_af_yellow" "$_af_reset"
  fi
  echo "=== end Step 0 ==="
  echo ""
} || true
# === end Step 0 ===

# ── Help ───────────────────────────────────────────────────────────
if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  cat <<EOF
Usage: ./deploy.sh "Commit message describing the source change"

This legacy release command runs only on main. It can push and publish before
hosted checks finish. For a signed Pages release with exact-commit CI checks,
see dev-tools/deploy_verified_candidate.sh --help.

WORKFLOW:
  1. Stage the files you want to commit:
       git add view_foo_module.js AlloFlowANTI.txt desktop/web-app/...
  2. Run the script with your commit message:
       ./deploy.sh "Extract FooView into CDN module"

The script handles: source commit, push, hosted + desktop build staging,
deploy, post-deploy commit (with hash refs), push, and the slim GitLab
backup.

To deploy the hosted app without rebuilding the local desktop artifact:
  SKIP_DESKTOP_BUILD=1 ./deploy.sh "Hosted release"
This skips only Step 4.5 and leaves the existing desktop/app-build unchanged.
Step 4.5 also skips automatically when free disk space is below its estimate
for isolated output + staging + a 512 MiB reserve on each affected volume.
All deployment gates, the hosted build, publishing, and verification still run.

If nothing is staged, the script skips the source commit and just
runs build + deploy + post-deploy. Useful when re-running a deploy
after fixing a build error.

Aborts on any error — your local state is left in a recoverable place.
EOF
  exit 0
fi

# ── Argument validation ────────────────────────────────────────────
if [[ -z "${1:-}" ]]; then
  echo "Error: Commit message required as first argument."
  echo "Usage: ./deploy.sh \"Your commit message here\""
  echo "Run './deploy.sh --help' for details."
  exit 1
fi

COMMIT_MSG="$1"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# ── Verify git repo + branch ───────────────────────────────────────
if ! git rev-parse --git-dir > /dev/null 2>&1; then
  echo "Error: Not in a git repository."
  exit 1
fi

CURRENT_BRANCH=$(git rev-parse --abbrev-ref HEAD)
if [[ "$CURRENT_BRANCH" != "main" ]]; then
  # The push targets main, while the build uses the current working tree.
  echo "Release stopped. This script cannot publish from '$CURRENT_BRANCH'." >&2
  echo "Keep development on staging and use the reviewed release process." >&2
  exit 1
fi

# ── Staged-set snapshot (Step 1 commits exactly this, by name) ─────
# The index is shared by every session in this tree, and the gates below take
# minutes. Step 1 commits only the paths staged NOW (plus the few this script
# stages itself), by pathspec, and refuses if anything else was staged meanwhile.
DEPLOY_TMP="$(mktemp -d)"
trap 'rm -rf "$DEPLOY_TMP"' EXIT
DEPLOY_STAGED="$DEPLOY_TMP/staged.lst"
# Sorted, unquoted path list from a git --name-only style command (-z: no C-quoting).
_af_names() { "$@" -z | tr '\0' '\n' | LC_ALL=C sort -u; }
_af_names git diff --cached --name-only --no-renames > "$DEPLOY_STAGED"
if [[ -s "$DEPLOY_STAGED" ]]; then
  echo "Staged for the source commit ($(wc -l < "$DEPLOY_STAGED") path(s)):"
  sed 's/^/  /' "$DEPLOY_STAGED"
fi

# ── Step 0.6: render-path free-variable gate ──────────────────────
# Blocks the deploy if any *_module.js has an undeclared identifier in a hook
# dependency array (the data / onPlayAudio / isEscaped render-crash class that
# hard-crashes WordSoundsModal/TeacherModule on render). set -e aborts the
# deploy on failure. Emergency bypass: SKIP_RENDER_CHECK=1 ./deploy.sh "..."
if [[ "${SKIP_RENDER_CHECK:-0}" != "1" ]]; then
  echo ""
  echo "=== Step 0.6: render-path free-variable gate ==="
  node dev-tools/check_render_refs.cjs --quiet
  echo "  ✓ no render-path free vars in CDN modules."
  node dev-tools/check_free_vars.cjs
  echo "  ✓ no NEW undeclared identifiers in the big sources (the blendedInitial ReferenceError class)."
  node dev-tools/check_quarantine.cjs --paths-only
  echo "  ✓ tests/QUARANTINE.txt has no stale paths (a deleted test must leave the known-failure list, or the blocking CI job silently stops covering it)."
  node dev-tools/check_tdz_render.cjs --quiet
  echo "  ✓ no render-time TDZ in AlloFlowContent (const/let read before its declaration — the useLowQualityVisuals/stopPlayback 'access before initialization' crash class; 2026-07-15)."
  node dev-tools/check_lumen_sweep.cjs --quiet
  echo "  ✓ Lumen wave markers intact (focusIds=7, dataHash=5 — blocks the stale-sweep revert that hit Lumen 5x; 2026-07-16)."
  node dev-tools/check_wrapper_contracts.cjs
  echo "  ✓ host↔module wrapper seams agree on arity (the playSequence deps-in-contentId class; 2026-07-20)."
  node dev-tools/check_module_freshness.cjs
  echo "  ✓ no NEW source/module drift — a *_source.jsx committed without rebuilding its hand-built module DOES NOT SHIP, and every test reads the source, so nothing else can see it (cost four remediation fixes; 2026-07-27)."
  node dev-tools/check_deploy_mirror.cjs --quiet
  echo "  ✓ every root file matches its desktop/web-app/public mirror. The two copies have different consumers — the CDN serves the root copy and the React/Electron build serves the mirror — so drift ships a build where the browser and the desktop app run different code for the same tool, with no symptom until someone compares them. The checker existed and had zero callers in this script: on 2026-08-10 nuclearlab (+6,919 bytes) and titration (+307 bytes) were caught by hand minutes before a deploy, and manipulatives had already shipped drifted in an earlier commit the same way."
  node _check_tool_catalog.cjs
  echo "  ✓ tool catalog ↔ dispatcher branches in sync both ways (a resource type present in one and absent from the other silently drops it from AlloBot autofill / lesson packs, or leaves a catalog entry pointing at a branch that no longer exists; the checker shipped 2026-07 telling you to 'run before deploys' and then had zero callers until 2026-07-27)."
  node dev-tools/check_agent_core_mirrors.cjs
  node dev-tools/sync_static_svg_policy.cjs --check
  echo "  ✓ agent_core_* modules match their hand-copied mirrors. These have NO builder, and the two copies have different consumers: desktop/mcp/alloflow-mcp-stdio.cjs requires the ROOT copy while the web app loads desktop/web-app/public. Drift makes an MCP agent and the teacher's UI disagree about the same blueprint contract — the agent validates against one set of rules and the UI executes under another; 2026-07-28."
  node dev-tools/check_da_clinical_isolation.cjs
  echo "  ✓ Dynamic Assessment supports inherit NO ambient lesson context (topic, vocabulary, standards, roster differentiation, student interests). The DA host passed { isolatedContext: true } into the shared dispatcher from the Phase-4 organizer work onward, under a comment promising it suppressed all of that — and the dispatcher never read the flag, so every DA support silently inherited the open lesson. A confounded support invalidates the modifiability measure; 2026-07-28."
  node dev-tools/check_dead_signals.cjs
  echo "  ✓ no dead signals — every offered gameType is emitted, every persisted ledger field has a writer, every AlloHaven badge requires a producible earn source, and every AlloHaven quest counter is incremented somewhere. Three defects of this shape shipped before the check existed: a '+ Word Scramble' goal whose game had no onGameComplete prop (uncheckable for weeks), a timeOnTask ledger saved AND reported to teachers as engagement.timeOnTaskMinutes while nothing ever wrote it (a fabricated zero beside real numbers), and timelineGame/conceptSortGame seed keys nothing emits. Every other gate passes these: the code parses, renders, persists and reports — it is just permanently empty. Verified by a 5-case mutation battery, because two earlier drafts of this very check were themselves silently permissive; 2026-07-28."
  node dev-tools/check_keyless_map.cjs --quiet
  echo "  ✓ no keyless list children in CDN modules / STEM tools."
  node dev-tools/check_search_queries.cjs
  echo "  ✓ every search-grounded callGemini supplies its own web query (Canvas fetches results client-side, so an omitted query gets regex-scraped from the prompt — Find-standards searched 'main ideas', the timeline searched 'title'; 2026-07-27)."
  node dev-tools/check_stem_render.cjs --quiet
  echo "  ✓ all STEM tools render without throwing (render-phase smoke)."
  node dev-tools/check_sel_render.cjs --quiet
  echo "  ✓ all SEL Hub tools render without throwing (render-phase smoke)."
  node dev-tools/check_module_render.cjs --quiet
  echo "  ✓ curated non-STEM CDN modules render without throwing."
  node dev-tools/check_aria_handler.cjs --quiet
  echo "  ✓ no object-typed aria-labels / unguarded tool-state array-spreads."
  node dev-tools/check_pii_logging.cjs --quiet
  echo "  ✓ no error logging carries what people wrote (bug reports, Copy log and DevTools show it)."
  node dev-tools/check_stem_ratio_claims.cjs
  echo "  ✓ no NEW unreviewed ratio claim in a STEM tool ('about N times', 'N orders of magnitude', 'Nx more'). A ratchet, not a fact-checker: most such claims cite outside facts and cannot be verified mechanically, so the gate only demands that a NEW one is worked out by a person before it is baselined. Three shipped wrong and were found by hand on 2026-09-20 — nuclearLab said its U-238 chain spans '24 orders of magnitude' when its OWN table spans 10^20.9; flightsim said Mach 9.6 is 'about 50 times faster than highway speeds' when the nearest antecedent (SR-71) is ~34x and the X-43 is ~108x, so 50 matched neither reading; nutritionLab said the kidneys filter 'your whole blood volume about 60 times a day' when 60x is the PLASMA figure and stem_tool_anatomy.js already said 40x for blood — two tools contradicting each other on the same physiology. Every other gate passes these: the code parses, renders and tests green, the sentence is just false. 95 claims across 34 tools baselined."
  node dev-tools/scan_hook_order_branches.cjs --quiet
  echo "  ✓ no hooks in conditional view branches of inline tool renders (the minified React #310 class — a stem tool's render(ctx) runs inline in the host, so a hook that only executes on one view branch changes the host's hook count on navigation. Shipped 3x before this gate: swimlab 2026-07-23, firstresponse cprAed metronome + petsLab renderNutrition both caught 2026-08-11. Golden digests render each tool ONCE and structurally cannot see it)."
  node dev-tools/scan_render_scoped_components.cjs --quiet
  echo "  ✓ no per-render component identities (a component DEFINED inside render() is a new function identity every host re-render, so React remounts it and wipes its local useState on ANY toolData write — no crash, no console error, the student just loses their place. 82 stateful across 7 tools + 81 stateless fixed with the stableType() shim 2026-08-11; birdlab species browser was the proven-live case)."
  node dev-tools/scan_group_t_calls.cjs --quiet
  echo "  ✓ no group-level t() calls (an i18n group OBJECT rendered as a React child = fatal crash; the pdf_audit.fidelity regression)."
  node dev-tools/check_plugin_files.cjs --quiet
  echo "  ✓ PLUGIN_FILES ↔ git in sync (no stale-CDN plugins, duplicate entries, or casing 404s — audit B4/B5)."
  node dev-tools/scan_inline_canvas_refs.cjs --quiet
  echo "  ✓ no NEW unguarded inline canvas/engine ref (an INLINE \`ref: function(cv){...}\` has a new identity every render, so React re-runs its setup on EVERY re-render — and these tools push state while animating, so it loops. Shipped 3x: DNA Lab (cv.width= reallocates AND CLEARS the bitmap), Ecosystem (the sim lived in the ref scope and was rebuilt), geometryWorld (a whole THREE engine destroyed/re-created per upd()). No other gate can see it: the code parses, renders once, and only misbehaves on the SECOND render. The 2026-08-11 sweep took 23 findings to 1 — worst was molecule's orbital cloud, re-running a 120,000-attempt Monte Carlo AND starting an ADDITIONAL rAF loop every render, loops accumulating because \`!canvas.isConnected\` only stops them after unmount. Now BLOCKING and baselined (dev-tools/inline_canvas_refs_baseline.json holds the one remaining site, beehive, which already uses setTransform+clearRect so its only cost is realloc churn); a NEW one fails the deploy."
  node dev-tools/check_stem_reachability.cjs --quiet || true
  echo "  ✓ hub reachability audited (ADVISORY: registration + catalogue tile + _pluginOnlyTools entry + lazy-loader file across 3 host mirrors and 3 loader mirrors). treeLab and machineLab both shipped registered, catalogued, mirrored and DEPLOYED while rendering an empty panel, because every other gate calls renderTool() directly and never traverses the hub path that gates it (2026-08-11). ADVISORY on purpose: it also demands a byte-match between the root host module and its flat desktop copy, which drifts routinely while a concurrent session has the root open — blocking on that would stop every deploy in the repo for a condition check_deploy_mirror already reports without blocking."
  node dev-tools/check_tool_contract.cjs --quiet || true
  echo "  ✓ plugin contract audited (ADVISORY: registerTool shape + required fields + ctx-surface conformance; Tool Forge gate, never blocks)."
  node dev-tools/check_forge_contract_sync.cjs --quiet
  echo "  ✓ Tool Forge vendored contract core in sync with dev-tools/forge_contract_core.js (no Tier-1/Tier-2 drift)."
  node dev-tools/check_i18n_fallback.cjs --quiet
  echo "  ✓ no \`__alloT = ctx.t\` fallback-dropping decls (missing keys must fall back to English, not render 'undefined')."
  node dev-tools/check_oss_credits.cjs
  echo "  ✓ OSS attribution intact (every credited library carries a copyright notice in THIRD_PARTY_LICENSES.md + bundled license text; blocks a dependency shipping uncredited; 2026-07-21)."
  node dev-tools/check_retired_paths.cjs --quiet
  echo "  ✓ no retired tree growing back (the pre-rename web-app dir rebuilt itself from the reading-library sync scripts and reached 3,536 tracked files before anyone noticed; the vitest guard that covered it never ran here; 2026-07-26)."
  # Self-healing (2026-07-20): this gate names its own fix — run it instead of
  # aborting. Rebuild and stage the AppStyles source, root CDN module, and public
  # mirror together; staging the app-shell files here left the actual regenerated
  # files dirty and the CDN one release behind (2026-08-22).
  if ! node dev-tools/gen_docsuite_theme.cjs --check; then
    echo "  ⚠ docsuite theme CSS stale — regenerating (the gate's own prescribed fix)…"
    node dev-tools/_apply_docsuite_theme.cjs
    node _build_app_styles_module.js
    git add app_styles_source.jsx app_styles_module.js desktop/web-app/public/app_styles_module.js 2>/dev/null || true
    printf '%s\n' app_styles_source.jsx app_styles_module.js desktop/web-app/public/app_styles_module.js >> "$DEPLOY_STAGED"
    node dev-tools/gen_docsuite_theme.cjs --check
  fi
  echo "  ✓ docsuite theme CSS current (new color utilities in scanned files regenerate the scoped remap — stale block = pastel-in-dark modals; self-healing since 2026-07-20)."
fi

# ── Step 0.7: CDN-deployability gate ───────────────────────────────
# Guards the two classes that froze alloflow-cdn.pages.dev for 3 days
# (2026-07-03→05 post-mortem): a tracked file over Cloudflare's hard 25 MiB
# per-file limit (the ffmpeg-core.wasm sweep; classic Pages ignores
# .assetsignore), and an npm-11-regenerated root lock that npm 10 — the
# version in Cloudflare's build image — rejects at npm ci (the @emnapi class,
# invisible to local npm 11 checks). Bypass: SKIP_CDN_DEPLOYABLE=1 ./deploy.sh
if [[ "${SKIP_CDN_DEPLOYABLE:-0}" != "1" ]]; then
  echo ""
  echo "=== Step 0.7: CDN-deployability gate (asset size, npm-10 lock, CF Pages file budget) ==="
  node dev-tools/check_cdn_deployable.cjs --quiet
  echo "  ✓ CDN-deployable: no ≥25MiB tracked files; root lock passes npm-10 ci."
  node dev-tools/prune_pages_assets.cjs
  echo "  ✓ Cloudflare Pages file budget clean (kept files under CI/CF 20,000-file limit)."
fi

# ── Step 0.75: host comment budget (ADVISORY) ───────────────────────
# AlloFlowANTI.txt is pasted into Gemini Canvas verbatim, so every comment byte
# ships. Comments are agent-to-agent regression notes and worth keeping, but a
# previous full strip regrew to 336 KB (12.6% of the file, 2026-09-13). This is
# a RATCHET like the __alloT key gate: the total should only go down. To add a
# note, condense or remove another. Re-baseline: node dev-tools/
# check_anti_comment_budget.cjs --update (down) / --allow-increase (up, on purpose).
#
# ADVISORY ONLY since 2026-09-14 — it warns, it never aborts. The ratchet was
# added recently and immediately blocked a full deploy of ten lanes' work: the
# baseline was already exceeded by COMMITTED history (+2,477 B at HEAD, before
# any uncommitted edit), so every deploy failed at this step until somebody
# hand-condensed other people's notes. A byte budget on agent commentary is a
# housekeeping signal, not a reason to withhold a release. Aaron's call.
# Re-arm by restoring the `|| { ... exit 1; }` shape if the budget ever becomes
# something a deploy should genuinely block on.
if [[ "${SKIP_COMMENT_BUDGET:-0}" != "1" ]]; then
  {
    _cb_yellow=$'\033[33m'
    _cb_green=$'\033[32m'
    _cb_reset=$'\033[0m'
    echo ""
    echo "=== Step 0.75: host comment budget (ratchet, advisory) ==="
    if node dev-tools/check_anti_comment_budget.cjs --quiet; then
      printf "%s  ✓ AlloFlowANTI.txt comment bytes are at or under the ratchet baseline.%s\n" "$_cb_green" "$_cb_reset"
    else
      printf "%s  ⚠️  AlloFlowANTI.txt comment budget exceeded — see the figures above.%s\n" "$_cb_yellow" "$_cb_reset"
      printf "%s     Condense a note, or re-baseline deliberately:%s\n" "$_cb_yellow" "$_cb_reset"
      printf "%s       node dev-tools/check_anti_comment_budget.cjs --update --allow-increase%s\n" "$_cb_yellow" "$_cb_reset"
      printf "%s     (Continuing anyway — Step 0.75 is advisory only.)%s\n" "$_cb_yellow" "$_cb_reset"
    fi
    echo "=== end Step 0.75 ==="
  } || true
fi

# ── Step 0.76: cloud deploy mirror + config parity ────────────────
PENDING_CLOUD_WORKERS=""
if [[ "${SKIP_CLOUD_PARITY:-0}" != "1" ]]; then
  echo ""
  echo "=== Step 0.76: cloud deploy mirror and config parity ==="
  node dev-tools/check_cloud_deploy_parity.cjs
  PENDING_CLOUD_WORKERS=$(node -e "
    const { inspectCloudParity } = require('./dev-tools/check_cloud_deploy_parity.cjs');
    const r = inspectCloudParity();
    const out = [];
    for (const t of (r.pendingTargets || [])) {
      if (t.target === 'cloudflare-catalog-worker') out.push('catalog');
      if (t.target === 'cloudflare-bug-digest-worker') out.push('bug-digest');
    }
    process.stdout.write(out.join(' '));
  " 2>/dev/null || true)
  echo "=== end Step 0.76 ==="
fi

# ── Step 0.8: behavioural gate (tests affected by this change) ─────
# Every gate above this line is STATIC — it reads source, it never RUNS it. That
# is why two ReferenceError crashes (an undeclared __alloT in an SVG aria-label,
# Aquaculture Lab and Logic Lab) reached the live CDN on 2026-08-11, and it is
# the same shape as the note at the top of Step 0.6 about a vitest guard that
# "never ran here".
#
# The blocking 8-shard unit job in .github/workflows/verify.yml is NOT a
# substitute: it judges the commit AFTER the push, while this script publishes to
# Cloudflare Pages in the same run, so the live site can update minutes before CI
# has an opinion. This closes that window without duplicating CI — it runs only
# the tests the change actually touches (vitest --changed + the import graph),
# ~30s on a representative deploy versus many minutes for all 2,236 files.
# Quarantined files are excluded, exactly as run_unit_shard.cjs excludes them.
# Bypass: SKIP_CHANGED_TESTS=1 ./deploy.sh
if [[ "${SKIP_CHANGED_TESTS:-0}" != "1" ]]; then
  echo ""
  echo "=== Step 0.8: behavioural gate (tests affected by this change) ==="
  CHANGED_TESTS_STATUS=0
  node dev-tools/check_changed_tests.cjs || CHANGED_TESTS_STATUS=$?
  if [[ "$CHANGED_TESTS_STATUS" == "2" ]]; then
    echo "  ⚠ check_changed_tests returned code 2 (no complete local import-graph verdict; CI 8-shard suite covers full graph)."
  elif [[ "$CHANGED_TESTS_STATUS" != "0" ]]; then
    exit "$CHANGED_TESTS_STATUS"
  fi
fi

# ── Step 1: Source commit ──────────────────────────────────────────
echo ""
echo "════════════════════════════════════════════"
echo "  AlloFlow Turbo-All Deploy"
echo "════════════════════════════════════════════"
echo ""
echo "=== Step 1: Source commit ==="
SOURCE_COMMITTED=0
LC_ALL=C sort -u -o "$DEPLOY_STAGED" "$DEPLOY_STAGED"
_af_names git diff --cached --name-only --no-renames > "$DEPLOY_TMP/staged_now.lst"
UNEXPECTED_STAGED="$(LC_ALL=C comm -13 "$DEPLOY_STAGED" "$DEPLOY_TMP/staged_now.lst")"
if [[ -n "$UNEXPECTED_STAGED" ]]; then
  echo "  ✗ Refusing to commit: these were staged after deploy.sh started (another session?):"
  printf '%s\n' "$UNEXPECTED_STAGED" | sed 's/^/      /'
  echo "    Unstage them (git restore --staged -- <path>) or commit them yourself, then re-run."
  exit 1
fi
if [[ ! -s "$DEPLOY_TMP/staged_now.lst" ]]; then
  echo "  No staged changes. Skipping source commit."
  echo "  (Will still run build + deploy + post-deploy commit.)"
else
  # A pathspec commit takes each file's DISK content, so a staged path with
  # further unstaged edits would commit more than was staged. Refuse instead.
  tr '\n' '\0' < "$DEPLOY_TMP/staged_now.lst" > "$DEPLOY_TMP/staged_now.nul"
  PARTIAL="$(_af_names git diff --name-only --no-renames | LC_ALL=C comm -12 "$DEPLOY_TMP/staged_now.lst" -)"
  if [[ -n "$PARTIAL" ]]; then
    echo "  ✗ Refusing to commit: staged path(s) also have unstaged edits:"
    printf '%s\n' "$PARTIAL" | sed 's/^/      /'
    echo "    Stage the whole file or restore the unstaged part, then re-run."
    exit 1
  fi
  echo "  Committing $(wc -l < "$DEPLOY_TMP/staged_now.lst") staged path(s) by name with message: \"$COMMIT_MSG\""
  git commit -m "$COMMIT_MSG" --pathspec-from-file="$DEPLOY_TMP/staged_now.nul" --pathspec-file-nul
  SOURCE_COMMITTED=1
  echo "  ✓ Source commit created."
fi

# ── Step 2: Push source commit to origin ──────────────────────────
echo ""
echo "=== Step 2: Push source commit to origin ==="
if [[ $SOURCE_COMMITTED -eq 1 ]]; then
  git push origin main
  echo "  ✓ Pushed source to origin."
else
  echo "  Skipped (no source commit to push)."
fi

# ── Step 3: Run build.js prod ──────────────────────────────────────
echo ""
echo "=== Step 3: Run build.js --mode=prod --force ==="
# Capture the hash build.js will stamp into pluginCdnVersion. build.js uses
# `git rev-parse --short HEAD` (build.js:1262) to set the CDN version, so this
# is the value the deployed AlloFlowANTI.txt SHOULD carry. Step 10 asserts it.
BUILD_HASH=$(git rev-parse --short HEAD)
echo "  Expected pluginCdnVersion (from HEAD): @${BUILD_HASH}"
# Snapshot what is already dirty in the trees Steps 3-4.5 regenerate, so Step 6
# commits only what the build wrote and leaves other sessions' in-flight files.
# Keep this list aligned with build.js COMPILE_PAIRS; the deployment contract
# test checks coverage. Root CDN outputs use the same before/after protection
# as public files, so untouched pre-existing edits stay outside this commit.
POST_MODULES=(
  accessibility_evidence_module.js
  allo_command_context_module.js
  allo_commands_module.js
  alt_text_module.js
  app_styles_module.js
  applied_challenge_module.js
  brand_profile_editor_module.js
  doc_builder_renderer_module.js
  doc_pipeline_module.js
  educator_evaluation_module.js
  export_module.js
  gemini_api_module.js
  guided_mode_config_module.js
  host_handlers_module.js
  hub_plugin_loader_module.js
  image_asset_editor_module.js
  immersive_reader_module.js
  karaoke_encoder_module.js
  lesson_teaching_script_module.js
  live_aac_module.js
  live_session_routing_module.js
  live_share_module.js
  mailbox_lite_codec_module.js
  mailbox_script_source_module.js
  mailbox_transport_module.js
  memory_aid_module.js
  packet_exports_module.js
  persona_ui_module.js
  personas_module.js
  review_document_session_module.js
  semantic_review_module.js
  shared_activity_module.js
  tts_module.js
  udl_chat_module.js
  verification_policy_module.js
  video_studio_host_bridge_module.js
  view_assignment_center_module.js
  view_canvas_recovery_dialog_module.js
  view_cold_path_screens_module.js
  view_resource_context_module.js
  view_cold_path_surfaces_module.js
  view_directions_composer_module.js
  view_directions_result_module.js
  view_end_session_preview_module.js
  view_full_pack_run_module.js
  view_lesson_map_module.js
  view_lesson_teaching_script_module.js
  view_live_session_dock_module.js
  view_pdf_audit_module.js
  view_persona_workspace_module.js
  view_share_session_surfaces_module.js
  view_sidebar_panels_module.js
  view_sidebar_activities_module.js
  view_sidebar_practice_module.js
  view_video_ref_player_module.js
  view_voice_commands_module.js
  word_practice_module.js
)
# ui_strings_core.js / ui_strings_stem.js are derived from ui_strings.js by build.js.
GENERATED_ROOTS=(desktop/web-app/public app ui_strings_core.js ui_strings_stem.js "${POST_MODULES[@]}")
_af_generated_dirty() {
  git status --porcelain=v1 -z -uall --no-renames -- "${GENERATED_ROOTS[@]}" |
  while IFS= read -r -d '' entry; do
    p="${entry:3}"
    if [[ -f "$p" ]]; then printf '%s\t%s\n' "$(git hash-object -- "$p")" "$p"
    else printf 'DELETED\t%s\n' "$p"; fi
  done | LC_ALL=C sort
}
_af_generated_dirty > "$DEPLOY_TMP/generated_pre.tsv"
touch "$DEPLOY_TMP/build_started"
node build.js --mode=prod --force
echo "  ✓ build.js complete."

# ── Step 3.5: Mirror link-distribution files into desktop/web-app/public/ ──
# The 4 link-distribution files (launch.html, changelog.html, release.json,
# releases.json) live at the repo root as source-of-truth (served by GitHub
# Pages). We copy them into desktop/web-app/public/ so the React build picks
# them up and Firebase serves them too. cp -p preserves mtimes.
echo ""
echo "=== Step 3.5: Mirror link-distribution files to desktop/web-app/public/ ==="
for f in launch.html changelog.html release.json releases.json; do
  if [[ -f "$f" ]]; then
    cp -p "$f" "desktop/web-app/public/$f"
    echo "  ✓ mirrored $f"
  else
    echo "  ⚠ $f missing at repo root — skipping"
  fi
done

# ── Step 4: npm run build (desktop/web-app) ──────────────────────
echo ""
echo "=== Step 4: npm run build (desktop/web-app) ==="
# Both web builds (here and Step 4.5) die at Node's default heap with
# "Ineffective mark-compacts near heap limit"; their child processes inherit this.
if [[ "${NODE_OPTIONS:-}" != *max-old-space-size* ]]; then
  export NODE_OPTIONS="${NODE_OPTIONS:+$NODE_OPTIONS }--max-old-space-size=8192"
fi
(cd desktop/web-app && npm run build)
echo "  ✓ npm build complete."

# ── Step 4.5: Stage + verify the desktop app artifact ──────────────
# Build the desktop flavor with its canonical keyless/local environment into an
# isolated BUILD_PATH. This intentionally does not reuse or overwrite the hosted
# build that Firebase consumes. The desktop builder stages atomically and refuses
# to replace the last known-good app-build unless remediation-module parity, the
# hashed asset manifest, and service-worker precache all validate.
echo ""
echo "=== Step 4.5: Build + verify desktop/app-build ==="
if [[ "${SKIP_DESKTOP_BUILD:-0}" == "1" ]]; then
  echo "  Skipped via SKIP_DESKTOP_BUILD=1; existing desktop/app-build was not updated."
else
  DESKTOP_SPACE_STATUS=0
  node dev-tools/check_desktop_build_space.cjs || DESKTOP_SPACE_STATUS=$?
  if [[ "$DESKTOP_SPACE_STATUS" == "2" ]]; then
    echo "  Skipped: insufficient disk space; existing desktop/app-build was not updated."
  else
    if [[ "$DESKTOP_SPACE_STATUS" != "0" ]]; then
      echo "  ⚠ Disk-space estimate unavailable; continuing the normal desktop build."
    fi
    (cd desktop && npm run web:build:isolated && npm run verify:web-build)
    echo "  ✓ desktop/app-build is current and internally consistent."
  fi
fi

# ── Step 5: Firebase deploy ────────────────────────────────────────
# The public repo deliberately ships with YOUR_PROJECT_ID so a normal deploy
# can never target the maintainer demo. District/self-hosted checkouts may set
# projects.default in .firebaserc (or ALLOFLOW_FIREBASE_PROJECT) explicitly.
echo ""
echo "=== Step 5: Firebase deploy ==="
FIREBASE_DEPLOYED=0
FIREBASE_PROJECT="${ALLOFLOW_FIREBASE_PROJECT:-$(node -e "try{const c=JSON.parse(require('fs').readFileSync('./desktop/web-app/.firebaserc','utf8'));process.stdout.write(String(c.projects?.default||''))}catch(_){process.stdout.write('')}")}"
if [[ "${SKIP_FIREBASE_DEPLOY:-0}" == "1" ]]; then
  echo "  Skipped via SKIP_FIREBASE_DEPLOY=1."
elif [[ -z "$FIREBASE_PROJECT" || "$FIREBASE_PROJECT" == "YOUR_PROJECT_ID" ]]; then
  echo "  Skipped: no school-owned Firebase project is configured."
  echo "  Cloudflare /app/ remains the public student shell; the maintainer demo is never used as a fallback."
else
  if [[ ! "$FIREBASE_PROJECT" =~ ^[a-z0-9][a-z0-9-]{4,29}$ ]]; then
    echo "  ✗ Refusing invalid Firebase project ID: $FIREBASE_PROJECT"
    exit 1
  fi
  (cd desktop/web-app && npx --no-install firebase deploy --only hosting --project "$FIREBASE_PROJECT")
  FIREBASE_DEPLOYED=1
  FIREBASE_URL="${ALLOFLOW_FIREBASE_HOST_URL:-https://${FIREBASE_PROJECT}.web.app}"
  echo "  ✓ Firebase deploy complete ($FIREBASE_PROJECT)."
fi

# ── Step 6: Post-deploy commit (hash refs in mirror files) ────────
echo ""
echo "=== Step 6: Post-deploy commit (CDN hash refs) ==="
POST_NAMED=(AlloFlowANTI.txt desktop/web-app/src/AlloFlowANTI.txt desktop/web-app/src/App.jsx)
git add "${POST_NAMED[@]}" 2>/dev/null || true
# Self-cleaning deploys: build.js auto-copies committed roots over the public
# mirrors during Step 3; without this those deterministic copies linger as a
# dirty tree after every deploy. Cloudflare Pages serves the repository root, so
# the generated /app shell must be committed there as well as in Firebase
# Hosting's public tree. Only what Steps 3-4.5 wrote is added: a path that was
# already dirty before the build, and that the build left alone, belongs to
# another session and is reported instead.
_af_generated_dirty > "$DEPLOY_TMP/generated_post.tsv"
LC_ALL=C comm -13 "$DEPLOY_TMP/generated_pre.tsv" "$DEPLOY_TMP/generated_post.tsv" | cut -f2- > "$DEPLOY_TMP/generated.lst"
LC_ALL=C comm -12 "$DEPLOY_TMP/generated_pre.tsv" "$DEPLOY_TMP/generated_post.tsv" | cut -f2- |
while IFS= read -r p; do
  if [[ -f "$p" && "$p" -nt "$DEPLOY_TMP/build_started" ]]; then
    echo "$p" >> "$DEPLOY_TMP/generated.lst"
    echo "  ⚠ $p was already uncommitted before the build; the build rewrote it, so it is included."
  else
    echo "  ↷ leaving $p (uncommitted before the build and untouched by it)."
  fi
done
if [[ -s "$DEPLOY_TMP/generated.lst" ]]; then
  echo "  Build wrote $(wc -l < "$DEPLOY_TMP/generated.lst") file(s) under ${GENERATED_ROOTS[*]}."
  tr '\n' '\0' < "$DEPLOY_TMP/generated.lst" > "$DEPLOY_TMP/generated.nul"
  git add --pathspec-from-file="$DEPLOY_TMP/generated.nul" --pathspec-file-nul
fi
# Commit only this step's paths, by name: the index is shared, so a bare commit
# would also take whatever another session had staged.
{ printf '%s\n' "${POST_NAMED[@]}"; cat "$DEPLOY_TMP/generated.lst"; } | LC_ALL=C sort -u > "$DEPLOY_TMP/post_paths.lst"
_af_names git diff --cached --name-only --no-renames | LC_ALL=C comm -12 "$DEPLOY_TMP/post_paths.lst" - > "$DEPLOY_TMP/post_commit.lst"
POST_COMMITTED=0
if [[ ! -s "$DEPLOY_TMP/post_commit.lst" ]]; then
  echo "  No post-deploy changes. (Hash refs were already current.)"
else
  HASH=$(git rev-parse --short HEAD)
  tr '\n' '\0' < "$DEPLOY_TMP/post_commit.lst" > "$DEPLOY_TMP/post_commit.nul"
  git commit -m "Post-deploy: update CDN hash refs to @${HASH}" --pathspec-from-file="$DEPLOY_TMP/post_commit.nul" --pathspec-file-nul
  POST_COMMITTED=1
  echo "  ✓ Post-deploy commit created (hash @${HASH})."
fi

# ── Step 7: Push post-deploy commit to origin ─────────────────────
echo ""
echo "=== Step 7: Push post-deploy commit to origin ==="
if [[ $POST_COMMITTED -eq 1 ]]; then
  git push origin main
  echo "  ✓ Pushed post-deploy to origin."
else
  echo "  Skipped (no post-deploy commit to push)."
fi

# ── Step 8: Off-site backup (slim copy of main on GitLab) ──────────
# Codeberg's 750 MiB quota refused every push from 2026-10-19, and a failed push here
# exited the script before Step 10 could verify the live site. The backup is now a slim
# copy (dev-tools/push_slim_backup.sh) on a private GitLab project; a failure only warns.
echo ""
echo "=== Step 8: Off-site backup (GitLab, slim) ==="
if [[ "${SKIP_BACKUP:-0}" == "1" ]]; then
  echo "  Skipped (SKIP_BACKUP=1)."
elif bash dev-tools/push_slim_backup.sh; then
  echo "  ✓ Backup is current."
else
  echo "  ⚠ Backup push failed; the deploy itself is unaffected. Rerun: bash dev-tools/push_slim_backup.sh"
fi

# ── Step 9: Optional Cloudflare Workers deploy (opt-in) ────────────
# Default is OFF (DEPLOY_WORKERS=0) so ordinary Pages deploys never mutate live
# Cloudflare Workers unexpectedly. Opt in with:
#   DEPLOY_WORKERS=1 ./deploy.sh "msg"           # deploy changed Worker(s) only
#   DEPLOY_WORKERS=all ./deploy.sh "msg"         # deploy both catalog + bug-digest
#   DEPLOY_WORKERS=catalog ./deploy.sh "msg"     # deploy alloflow-catalog-submit
#   DEPLOY_WORKERS=bug-digest ./deploy.sh "msg"  # deploy alloflow-bug-digest
# Uses dev-tools/cf_worker.cjs (Cloudflare REST API), so it works on Windows ARM64
# where wrangler/workerd cannot run. Automatic CI deploys also live in
# .github/workflows/deploy-cloud-targets.yml.
WORKER_DEPLOY_MODE="${DEPLOY_WORKERS:-${DEPLOY_CLOUD_WORKERS:-0}}"
if [[ "$WORKER_DEPLOY_MODE" != "0" && -n "$WORKER_DEPLOY_MODE" ]]; then
  echo ""
  echo "=== Step 9: Cloudflare Workers deploy (DEPLOY_WORKERS=$WORKER_DEPLOY_MODE) ==="
  case "$WORKER_DEPLOY_MODE" in
    all|catalog|bug-digest|live-share)
      node dev-tools/cf_worker.cjs deploy --worker "$WORKER_DEPLOY_MODE" --yes
      ;;
    1|changed|true)
      if [[ -n "$PENDING_CLOUD_WORKERS" ]]; then
        for _w in $PENDING_CLOUD_WORKERS; do
          node dev-tools/cf_worker.cjs deploy --worker "$_w" --yes
        done
      else
        echo "  ✓ No pending Cloudflare Worker changes detected — skipping Worker upload."
      fi
      ;;
    *)
      echo "  ✗ Unsupported DEPLOY_WORKERS value '$WORKER_DEPLOY_MODE' (expected 0, 1, changed, all, catalog, or bug-digest)." >&2
      exit 1
      ;;
  esac
fi

# ── Step 10: Post-deploy verification ─────────────────────────────
# The deploy is already live by now, so this step NEVER undoes anything — it
# tells you whether the deploy is actually serving the bits you just built, and
# surfaces issues you'd otherwise only find by hand-curling. Four checks:
#   (1) Hash consistency  — root AlloFlowANTI.txt pluginCdnVersion == @BUILD_HASH
#                            == the desktop/web-app/src mirror, and is a real
#                            commit. Catches build.js-didn't-rewrite / drift.   [HARD]
#   (2) Firebase host      — verify an explicitly configured school-owned host, or confirm it was intentionally skipped.
#   (3) CDN modules        — alloflow-cdn.pages.dev key modules → 200 (HARD) and
#                            md5 == local root module (FRESHNESS — soft warning,
#                            Cloudflare Pages rebuilds async ~1-2 min after push).
#   (4) veraPDF artifacts  — the configured validator route must contain the real
#                            validator boot/handshake markers, and its CLI JAR
#                            must be a plausible ZIP/JAR rather than the HTTP-200
#                            SPA fallback. Both probes bypass edge caches.       [HARD]
# HARD failures make the script exit 1 (so a "successful" deploy that didn't
# actually land is loud). Skip with SKIP_POST_VERIFY=1 (e.g. offline re-deploys).
PV_FAIL=0
PV_WARN=0
PV_DETAILS=""
if [[ "${SKIP_POST_VERIFY:-0}" == "1" ]]; then
  echo ""
  echo "=== Step 10: Post-deploy verification (SKIPPED via SKIP_POST_VERIFY=1) ==="
else
  echo ""
  echo "=== Step 10: Post-deploy verification ==="

  FIREBASE_URL="${FIREBASE_URL:-}"
  CDN_BASE="https://alloflow-cdn.pages.dev"
  # Modules most worth confirming reached the CDN (pipeline-critical first).
  # lame.min.js: karaoke MP3 encoder — served from the REPO ROOT; if it goes
  # missing, Pages returns index.html with HTTP 200 and every karaoke capture
  # silently stores WAV instead of MP3 (2026-07-09 incident).
  CDN_MODULES=(doc_pipeline_module.js view_pdf_audit_module.js view_export_preview_module.js gemini_api_module.js app/index.html app/sw.js lame.min.js)
  CDN_RETRIES="${POST_VERIFY_CDN_RETRIES:-4}"   # freshness re-checks (Cloudflare lag)
  CDN_WAIT="${POST_VERIFY_CDN_WAIT:-20}"        # seconds between freshness re-checks
  POST_VERIFY_CACHE_BUST="${POST_VERIFY_CACHE_BUST:-${BUILD_HASH}-$(date +%s)}"

  pv_fail() { PV_FAIL=$((PV_FAIL+1)); PV_DETAILS="${PV_DETAILS}\n  ✗ $1"; printf "  \033[31m✗ %s\033[0m\n" "$1"; }
  pv_warn() { PV_WARN=$((PV_WARN+1)); PV_DETAILS="${PV_DETAILS}\n  ⚠ $1"; printf "  \033[33m⚠ %s\033[0m\n" "$1"; }
  pv_ok()   { printf "  \033[32m✓ %s\033[0m\n" "$1"; }

  # ── Check 1: hash consistency (local, deterministic) ──
  echo "  [1/4] Hash consistency…"
  ROOT_VER=$(grep -m1 "var pluginCdnVersion = " AlloFlowANTI.txt 2>/dev/null | sed -E "s/.*'([^']*)'.*/\1/" || true)
  MIRROR_VER=$(grep -m1 "var pluginCdnVersion = " desktop/web-app/src/AlloFlowANTI.txt 2>/dev/null | sed -E "s/.*'([^']*)'.*/\1/" || true)
  if [[ -z "${ROOT_VER:-}" ]]; then
    pv_fail "could not read pluginCdnVersion from AlloFlowANTI.txt"
  elif [[ ! "$ROOT_VER" =~ ^[a-f0-9]{7,40}$ ]]; then
    pv_fail "pluginCdnVersion @${ROOT_VER} is not a valid hexadecimal commit hash"
  else
    # build.js stamps the full sha; BUILD_HASH is --short. Compare the commits, not the spellings.
    ROOT_COMMIT=$(git rev-parse --verify --quiet "${ROOT_VER}^{commit}" 2>/dev/null || true)
    BUILD_COMMIT=$(git rev-parse --verify --quiet "${BUILD_HASH}^{commit}" 2>/dev/null || true)
    if [[ -n "$ROOT_COMMIT" && "$ROOT_COMMIT" == "$BUILD_COMMIT" ]]; then
      pv_ok "pluginCdnVersion @${ROOT_VER} matches the built hash"
    else
      pv_fail "pluginCdnVersion @${ROOT_VER} != built hash @${BUILD_HASH} (build.js may not have rewritten refs)"
    fi
    if [[ "$MIRROR_VER" == "$ROOT_VER" ]]; then
      pv_ok "desktop/web-app/src mirror agrees (@${MIRROR_VER})"
    else
      pv_fail "mirror pluginCdnVersion @${MIRROR_VER:-<empty>} != root @${ROOT_VER} (root/mirror drift)"
    fi
    if git cat-file -e "${ROOT_VER}^{commit}" 2>/dev/null; then
      pv_ok "@${ROOT_VER} is a real commit in history"
    else
      pv_fail "@${ROOT_VER} is not a commit in this repo (garbage hash)"
    fi
  fi

  # ── Check 2: Firebase host reachable when a school-owned target deployed ──
  if [[ "$FIREBASE_DEPLOYED" == "1" && -n "$FIREBASE_URL" ]]; then
    echo "  [2/4] Firebase host ($FIREBASE_URL)…"
    FB_RESP=$(curl -s --connect-timeout 15 --max-time 60 --proto =https --proto-redir =https -o /dev/null -w "%{http_code} %{size_download}" "$FIREBASE_URL" 2>/dev/null || echo "000 0")
    FB_CODE=${FB_RESP%% *}; FB_SIZE=${FB_RESP##* }
    if [[ "$FB_CODE" == "200" && "${FB_SIZE:-0}" -gt 1000 ]]; then
      pv_ok "host returned 200 (${FB_SIZE} bytes)"
    else
      pv_fail "host returned HTTP ${FB_CODE}, ${FB_SIZE} bytes (expected 200 + >1KB)"
    fi
  else
    echo "  [2/4] Firebase host (not configured)…"
    pv_ok "Firebase intentionally skipped; no maintainer/demo project was touched"
  fi

  # ── Check 3: CDN modules reachable (HARD) + fresh (soft, retried) ──
  echo "  [3/4] CDN modules ($CDN_BASE)…"
  STALE=()
  for mod in "${CDN_MODULES[@]}"; do
    [[ -f "$mod" ]] || { pv_warn "local $mod missing — skipping CDN check"; continue; }
    if ! git cat-file -e "HEAD:$mod" 2>/dev/null; then
      pv_warn "$mod not committed in HEAD — skipping CDN hash check"
      continue
    fi
    # Compare against the COMMITTED module (what Cloudflare builds from), NOT the working tree —
    # a generated module can re-drift locally (e.g. a duplicate registration block), which would
    # make a genuinely-fresh CDN copy look "stale". HEAD is what was pushed, so it's the truth.
    LOCAL_MD5=$(git show "HEAD:$mod" 2>/dev/null | md5sum | awk '{print $1}')
    TMP=$(mktemp "$DEPLOY_TMP/verify.XXXXXX")
    HCODE=$(curl -sL --connect-timeout 15 --max-time 60 --proto =https --proto-redir =https -o "$TMP" -w "%{http_code}" "$CDN_BASE/$mod?v=$BUILD_HASH" 2>/dev/null || echo "000")
    if [[ "$HCODE" != "200" || ! -s "$TMP" ]]; then
      pv_fail "$mod → HTTP ${HCODE} / empty (CDN unreachable or misconfigured)"
      rm -f "$TMP"; continue
    fi
    CDN_MD5=$(md5sum "$TMP" | awk '{print $1}'); rm -f "$TMP"
    if [[ "$CDN_MD5" == "$LOCAL_MD5" ]]; then
      pv_ok "$mod reachable + fresh (md5 matches local)"
    else
      pv_ok "$mod reachable (200) — content not yet propagated"
      STALE+=("$mod")
    fi
  done
  # Retry only the stale ones — Cloudflare Pages builds async after the push.
  attempt=0
  while [[ ${#STALE[@]} -gt 0 && $attempt -lt $CDN_RETRIES ]]; do
    attempt=$((attempt+1))
    echo "  … ${#STALE[@]} module(s) still propagating; re-checking in ${CDN_WAIT}s (attempt ${attempt}/${CDN_RETRIES})"
    sleep "$CDN_WAIT"
    STILL=()
    for mod in "${STALE[@]}"; do
      # Compare against the COMMITTED module (what Cloudflare builds from), NOT the working tree —
      # a generated module can re-drift locally (e.g. a duplicate registration block), which would
      # make a genuinely-fresh CDN copy look "stale". HEAD is what was pushed, so it's the truth.
      LOCAL_MD5=$(git show "HEAD:$mod" 2>/dev/null | md5sum | awk '{print $1}')
      TMP=$(mktemp "$DEPLOY_TMP/verify.XXXXXX")
      curl -sL --connect-timeout 15 --max-time 60 --proto =https --proto-redir =https -H "Cache-Control: no-cache, no-store" -o "$TMP" "$CDN_BASE/$mod?v=${BUILD_HASH}-r${attempt}" 2>/dev/null || true
      CDN_MD5=$(md5sum "$TMP" | awk '{print $1}'); rm -f "$TMP"
      if [[ "$CDN_MD5" == "$LOCAL_MD5" ]]; then
        pv_ok "$mod now fresh (md5 matches local)"
      else
        STILL+=("$mod")
      fi
    done
    STALE=("${STILL[@]+"${STILL[@]}"}")
  done
  if [[ ${#STALE[@]} -gt 0 ]]; then
    pv_warn "${#STALE[@]} module(s) still stale after ${CDN_RETRIES} retries: ${STALE[*]}"
    echo "    (Cloudflare Pages can take a few min. Re-check later with:)"
    # -sL matters: Pages 308-redirects .html to extensionless, and a bare -s
    # reads an EMPTY body (md5 d41d8cd9…) — a healthy deploy looks stale.
    echo "    for m in ${STALE[*]}; do curl -sL \"$CDN_BASE/\$m\" | md5sum; git show \"HEAD:\$m\" | md5sum; done"
  fi

  # ── Check 4: veraPDF runtime artifacts (HARD) ──
  # Cloudflare Pages serves index.html for unknown paths with HTTP 200. Status
  # alone therefore cannot tell a working validator/JAR from the SPA fallback.
  # Use the same HTML route opened by the PDF audit UI. Every retry uses a new
  # query plus no-cache headers so an earlier edge object cannot hide an asset
  # missing from the commit that was just deployed.
  echo "  [4/4] veraPDF runtime artifacts ($CDN_BASE)…"
  VERAPDF_VALIDATOR_ROUTE="verapdf/verapdf_validator.html"
  VERAPDF_CLI_JAR_ROUTE="verapdf/verapdf-cli.jar"
  VERA_HTML_VALID=0
  VERA_JAR_VALID=0
  VERA_HTML_REASON="not checked"
  VERA_JAR_REASON="not checked"
  VERAPDF_ATTEMPT=0
  while [[ $VERAPDF_ATTEMPT -le $CDN_RETRIES ]]; do
    VERA_QUERY="${POST_VERIFY_CACHE_BUST}-${VERAPDF_ATTEMPT}"

    if [[ $VERA_HTML_VALID -ne 1 ]]; then
      VERA_HTML_TMP=$(mktemp "$DEPLOY_TMP/verify.XXXXXX")
      VERA_HTML_CODE=$(curl -sSL --connect-timeout 15 --max-time 60 --proto =https --proto-redir =https -H "Cache-Control: no-cache, no-store" -H "Pragma: no-cache" -o "$VERA_HTML_TMP" -w "%{http_code}" "$CDN_BASE/$VERAPDF_VALIDATOR_ROUTE?verify=$VERA_QUERY" 2>/dev/null || echo "000")
      if [[ "$VERA_HTML_CODE" != "200" || ! -s "$VERA_HTML_TMP" ]]; then
        VERA_HTML_REASON="HTTP ${VERA_HTML_CODE} / empty"
      elif ! grep -Fq "Independent PDF/UA validator" "$VERA_HTML_TMP" || ! grep -Fq "type: 'verapdf-ready'" "$VERA_HTML_TMP" || ! grep -Fq "boot();" "$VERA_HTML_TMP"; then
        VERA_HTML_REASON="HTTP 200 without validator identity/ready/boot markers (likely SPA fallback)"
      else
        VERA_HTML_VALID=1
      fi
      rm -f "$VERA_HTML_TMP"
    fi

    if [[ $VERA_JAR_VALID -ne 1 ]]; then
      VERA_JAR_TMP=$(mktemp "$DEPLOY_TMP/verify.XXXXXX")
      VERA_JAR_HEADERS=$(mktemp "$DEPLOY_TMP/verify.XXXXXX")
      VERA_JAR_CODE=$(curl -sSL --connect-timeout 15 --max-time 60 --proto =https --proto-redir =https -H "Cache-Control: no-cache, no-store" -H "Pragma: no-cache" -D "$VERA_JAR_HEADERS" -o "$VERA_JAR_TMP" -w "%{http_code}" "$CDN_BASE/$VERAPDF_CLI_JAR_ROUTE?verify=$VERA_QUERY" 2>/dev/null || echo "000")
      VERA_JAR_TYPE=$(awk 'BEGIN { IGNORECASE=1 } /^content-type:/ { value=$0 } END { sub(/\r$/, "", value); sub(/^[^:]*:[[:space:]]*/, "", value); print tolower(value) }' "$VERA_JAR_HEADERS")
      VERA_JAR_SIZE=$(wc -c < "$VERA_JAR_TMP" | tr -d '[:space:]')
      VERA_JAR_MAGIC=$(od -An -tx1 -N4 "$VERA_JAR_TMP" 2>/dev/null | tr -d '[:space:]')
      if [[ "$VERA_JAR_CODE" != "200" || ! -s "$VERA_JAR_TMP" ]]; then
        VERA_JAR_REASON="HTTP ${VERA_JAR_CODE} / empty"
      elif [[ "$VERA_JAR_TYPE" == text/html* || "$VERA_JAR_TYPE" == text/plain* ]]; then
        VERA_JAR_REASON="content-type ${VERA_JAR_TYPE} (likely SPA fallback)"
      elif [[ "$VERA_JAR_MAGIC" != "504b0304" || "${VERA_JAR_SIZE:-0}" -lt 1000000 ]]; then
        VERA_JAR_REASON="not a plausible JAR (magic=${VERA_JAR_MAGIC:-<empty>}, bytes=${VERA_JAR_SIZE:-0}, type=${VERA_JAR_TYPE:-<missing>})"
      else
        VERA_JAR_VALID=1
      fi
      rm -f "$VERA_JAR_TMP" "$VERA_JAR_HEADERS"
    fi

    if [[ $VERA_HTML_VALID -eq 1 && $VERA_JAR_VALID -eq 1 ]]; then break; fi
    if [[ $VERAPDF_ATTEMPT -lt $CDN_RETRIES ]]; then
      echo "  … veraPDF artifacts still propagating; re-checking in ${CDN_WAIT}s (attempt $((VERAPDF_ATTEMPT+1))/${CDN_RETRIES})"
      sleep "$CDN_WAIT"
    fi
    VERAPDF_ATTEMPT=$((VERAPDF_ATTEMPT+1))
  done
  if [[ $VERA_HTML_VALID -eq 1 ]]; then pv_ok "$VERAPDF_VALIDATOR_ROUTE is the validator (identity + ready/boot markers present)"; else pv_fail "$VERAPDF_VALIDATOR_ROUTE: $VERA_HTML_REASON"; fi
  if [[ $VERA_JAR_VALID -eq 1 ]]; then pv_ok "$VERAPDF_CLI_JAR_ROUTE is a real JAR (PK magic + >1MB)"; else pv_fail "$VERAPDF_CLI_JAR_ROUTE: $VERA_JAR_REASON"; fi
fi

# ── Done ───────────────────────────────────────────────────────────
HASH_FINAL=$(git rev-parse --short HEAD)
echo ""
echo "════════════════════════════════════════════"
if [[ $PV_FAIL -gt 0 ]]; then
  echo "  ✗ Deploy ran, but post-deploy verification FAILED ($PV_FAIL issue(s))"
elif [[ $PV_WARN -gt 0 ]]; then
  echo "  ✓ Deploy complete (with $PV_WARN warning(s) — see above)"
else
  echo "  ✓ Deploy complete + verified"
fi
echo "════════════════════════════════════════════"
echo ""
if [[ "$FIREBASE_DEPLOYED" == "1" && -n "$FIREBASE_URL" ]]; then
  echo "  Live URL:  $FIREBASE_URL"
else
  echo "  Live URL:  https://alloflow-cdn.pages.dev/app/"
fi
echo "  Hash:      @${HASH_FINAL}"
echo "  GitHub:    https://github.com/Apomera/AlloFlow"
echo "  Backup:    https://gitlab.com/aaron.pomeranz/alloflow-backup (private, slim)"
if [[ -n "$PV_DETAILS" ]]; then
  printf "\n  Verification notes:%b\n" "$PV_DETAILS"
fi
echo ""
if [[ $PV_FAIL -gt 0 ]]; then
  exit 1
fi
