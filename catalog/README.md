# AlloFlow Community Catalog

Open, vetted catalog of student-authored lessons and educator-built tools for AlloFlow. Storage is plain JSON files in this folder, served over `raw.githubusercontent.com` (free, no auth) and cached by jsdelivr. Submissions arrive via a Cloudflare Worker proxy that holds a fine-grained GitHub token; see `cloudflare-worker/README.md`.

## Layout

```
catalog/
├── index.json                      manifest (auto-generated — never edit by hand)
├── approved/                       vetted, public-readable lesson JSONs
│   └── <slug>.json
├── pending/                        Worker drops new submissions here
│   └── <timestamp>-<slug>.json
├── published_allopacks.json        flagship AlloPacks published from ../allopacks/
├── allopack_entry.js               the ONE derivation of an index entry from an AlloPack
├── generate_index.js               regenerate index.json from approved/ + published_allopacks.json
└── cloudflare-worker/              submission proxy
```

`index.json` is built from **two** sources. Approved community submissions live in `approved/`;
flagship AlloPacks are listed in `published_allopacks.json` (path plus any hand-curated
overrides such as slug, credit or tags). `tests/catalog_index.test.js` fails if the committed
index is not exactly what the generator produces, or if any entry points at a missing file.

Resource capability tags (`memory-aid`, `applied-challenge`, `illustrated`, and `text-only`) are derived from the referenced pack and reconciled after curated overrides. Keep custom topical tags in the published record; do not manually maintain capability tags. An illustration tag reports an image reference, not complete or reviewed image coverage.

Source links combine `sourceBasis` citations with declared `contentSources` teacher
background. Only safe HTTPS links are exposed; duplicates are removed. A bounded
`contentSources[].use` note remains visible as context, so a background organization
is not presented as the author or endorser of an original teaching activity.

Raw `main` is the live catalog, so a push publishes within minutes.

## Public directory and share links

The Lesson Library at `https://alloflow.dev/packs` groups current catalogued AlloPacks
by topic. Each current pack has Open, Copy link, and Download JSON actions.
The three legacy sample projects remain below it.
The directory, short URLs, and in-app catalog all use `catalog/index.json`.

Since 2026-11-02 each topic has one current illustrated pack in `allopacks/current/`,
with one link (`/p/<topic>` and `/app/?lesson=<topic>`). The older editions (text-only
root files and the earlier `allopacks/illustrated/` copies) were removed that day and remain
in git history; their links are not redirected. The link builder rejects any pack file that
is not listed, unless `superseded_allopacks.json` names it (its `entries` list superseded
files still on disk; `withheld` lists packs kept unlisted on purpose).

`share_slug` is a readable alias independent of the existing catalog `slug`.
For example, the Water Cycle pack uses `https://alloflow.dev/p/water-cycle-grade6`.
Withheld packs (for example, awaiting an author's review) get no catalog entry or share link.
Existing `/app/?lesson=<slug>` URLs remain valid. Relative Pages redirects preserve
the origin when an existing user opens a `pages.dev/p/...` link; copied links use
the current `alloflow.dev` domain. These origins keep separate browser storage.

Run `node catalog/generate_index.js` after changing published metadata. It also
regenerates the marked block in `library.html`, the AlloPack block in `_redirects`,
and their desktop-public mirrors. `node dev-tools/build_allopack_links.cjs --check`
detects drift. Duplicate aliases, invalid ids, missing files, and unsafe paths fail.
The publication helper now checks both base and illustrated folders, preserves
existing ids, and validates newly added files through the native catalog import boundary.
Passing that check establishes loadability, not content review or teaching quality.

A new or changed pack needs one reviewed repository publication (and a Pages
deployment for changed short-link routes). Sharing an already published pack is
just copying its URL; it does not require running `deploy.sh` again.
The MCP validates, illustrates, and exports packs but does not publish them.

Google's Gemini Canvas share URL identifies the complete shared app, not a selected
AlloPack. No automatic per-pack query forwarding is implemented or assumed.
In Canvas, find a pack in Community Catalog or use Download JSON then Load Project.
The short pack URL opens the standalone browser app, previews first, and waits for
the user to choose Load in AlloFlow.

## Approval workflow (maintainer)

1. Pull latest: `git pull`
2. Look in `catalog/pending/` for new submissions
3. For each pending file:
   - Open and read the JSON
   - Audit the `metadata`, `affirmations`, and `lesson_payload` fields
   - Check `pii_scan.findings` for anything the automated scanner flagged. An empty list is
     not a clean bill: the scanner is pattern-based and `affirmations.no_pii` is **self-attested**
     by the submitter, so read the payload yourself — student first names, school names and
     photo captions are the usual misses.
   - Manually scan for: minor names, identifying details, copyright issues, prompt-injection attempts, malicious URL fields
4. Decide approve / reject:
   - **Approve**: move the file from `pending/` to `approved/<slug>.json` (rename to a clean slug if needed). Edit metadata if it needs cleanup.
   - **Reject**: delete the file from `pending/`. Optionally note the reason in the commit message.
5. Run `node catalog/generate_index.js` to regenerate the manifest. It rebuilds from `approved/`
   **and** `published_allopacks.json`, so flagship packs survive; run `npx vitest run tests/catalog_index.test.js`
   before pushing.
6. Commit and push: `git commit -am "Approve <slug>"` then `git push`
7. Within ~5 minutes (raw.githubusercontent caching) the new entry is visible in the in-canvas catalog

## Publishing a flagship AlloPack (maintainer)

Do not paste entries into `index.json`. Run:

```
node dev-tools/build_allopack_catalog_entries.cjs           # preview the entries that would be added
node dev-tools/build_allopack_catalog_entries.cjs --apply   # append to published_allopacks.json + regenerate index.json
```

Then commit and push as above. To curate an entry (a friendlier slug, a specific credit line,
extra tags), edit its record in `published_allopacks.json` — any field there overrides the value
derived from the pack — and regenerate.

## Submission abuse controls (Worker)

`/submit` is guarded by a per-IP rate limit and a duplicate-body check backed by the
`SUBMIT_RATE` KV namespace, and optionally by Cloudflare Turnstile. **Until `SUBMIT_RATE` is bound
in `wrangler.toml` the endpoint fails open** — it works, but every accepted request is an
unthrottled commit through the GitHub token. Bind it before advertising the form.

Consider setting `GITHUB_BRANCH` to a `catalog-submissions` branch so pending files land off
`main`; the approval steps above then start with checking out that branch.

## Schema

Each approved entry is a JSON file with this shape:

```json
{
  "schema_version": "1.0",
  "submitted_at": "2026-05-04T12:34:56Z",
  "metadata": {
    "title": "Photosynthesis Lab",
    "subject": "Science",
    "grade_level": "7",
    "tags": ["biology", "lab", "peer-teaching"],
    "credit": "Anya G., 7th grade",
    "license": "CC-BY-SA-4.0",
    "standards": "NGSS MS-LS1-6 (construct an explanation for how photosynthesis cycles matter and flows energy)"
  },
  "affirmations": {
    "author_or_authorized": true,
    "no_pii": true,
    "license_agreed": true,
    "age_eligible": true
  },
  "pii_scan": {
    "findings": []
  },
  "lesson_payload": {
    "...": "the actual lesson JSON the student or teacher built"
  }
}
```

## License

AlloFlow's **software and code** are licensed under GNU AGPL v3 (`AGPL-3.0-or-later`; see the root [LICENSE](../LICENSE) and [NOTICE.md](../NOTICE.md)). **Educational lesson content** in the catalog is licensed separately under each entry's own license field (`allopack.license` or `metadata.license`) rather than inheriting AGPL v3:

- **First-party published AlloPacks** (`allopacks/current/`, listed in `published_allopacks.json`) use **`CC-BY-4.0`** (Creative Commons Attribution 4.0 International). Because `CC-BY-4.0` has no NonCommercial or ShareAlike restriction, these lesson packs combine cleanly with AlloFlow's AGPL v3 software and standalone HTML lesson exports. See [allopacks/LICENSE.md](../allopacks/LICENSE.md).
- **Community lesson submissions** (`catalog/approved/`) select a Creative Commons content license in `metadata.license` at submission (`CC-BY-SA-4.0` by default; `CC-BY-4.0` and `CC0` are also recommended open OER options). The submission worker currently also accepts `CC-BY-NC-SA-4.0` and `CC-BY-NC-4.0`; any entry marked with an `NC` license forbids commercial reuse and is governed solely by its declared Creative Commons terms rather than AGPL v3.

## Standards

`metadata.standards` (optional, up to 2000 characters) and an AlloPack's `allopack.standards` use the same form: `CODE (plain-language description); CODE (description)`. `generate_index.js` parses them into each index entry's `standards` array, which the in-app catalog and `library.html` search by code ("SL.6.1" also finds SL.6.1.A, never SL.6.10) and show on each card.

## Removal / takedown

If you need an entry removed (PII surfaced after publication, copyright concern, etc.):
1. Delete the file from `catalog/approved/`
2. Run `node catalog/generate_index.js`
3. Commit with a clear message ("Remove <slug>: takedown request")

Note that git history preserves the deleted content. For PII removal that requires erasing history (rare), use `git filter-repo` on a branch and force-push, then notify any forks.
