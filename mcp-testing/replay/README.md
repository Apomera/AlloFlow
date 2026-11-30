# Replay corpus for the remediation pipeline

This folder lets you run the full remediation pipeline on real documents without a model.
Each document's model answers are recorded once. A later run feeds the same answers back,
so you can change the pipeline and see what moved, at no model cost.

The tool is `dev-tools/remediation_replay.cjs`. It runs the real pipeline: the MCP
connector's keyless lane, in headless Chromium, the same code a teacher's run uses.

## What is here

- `manifest.json`: the documents. Each has an id, a shape (form, scan, right-to-left and so
  on), the path of its source PDF, the sha256 that file must have, and its public URL.
- `<id>/answers.jsonl`: the recorded answers, one JSON object per line.
- `<id>/expected.json`: the outcome of the run that made the recording (verdict, scores,
  word coverage, whether a tagged PDF was delivered, the hash of the output HTML).

The source PDFs are not stored in git: `mcp-testing/corpus/*/*.pdf` is ignored. They are
public files. `check` tells you which ones are missing on your machine.

A document with no `answers.jsonl` has not been recorded yet.

## Commands

```
node dev-tools/remediation_replay.cjs check
node dev-tools/remediation_replay.cjs replay <id> [--work <dir>] [--allow-image-drift] [--update-expected]
node dev-tools/remediation_replay.cjs record <id> [--work <dir>] [--answered-by <who>] [--prune-unused] [--update-expected]
```

`check` reads files only and starts no browser. `replay` and `record` start the connector
and a headless browser, and take minutes per document. Run one at a time.

Exit codes: 0 the run replayed and the outcome matches `expected.json`, 1 the outcome
differs, 3 a miss, 2 anything else. The work folder holds `replay-result.json`, the
connector's output files in `output/`, and the logs.

## How a request is matched

Every request the pipeline makes is hashed: its kind, its full prompt text, and the bytes of
each attached page image. A recorded answer is used only for an identical request.

A **miss** is a request with no recorded answer. Replay stops there, cancels the run, and
writes the new prompt to `miss-prompt.txt`. The report says which kind of miss it is:

- `prompt-changed`: the pipeline now asks something different at that point. Either you
  changed that prompt, or an earlier step now produces different HTML, which changes every
  prompt that contains it.
- `images-changed`: the prompt text is the same but a page image is not. This is a different
  page render (another machine or browser version), not a pipeline change. Re-run with
  `--allow-image-drift` to accept the recorded answer anyway.

`unusedAnswers` in the report counts recorded answers the pipeline no longer asks for.

## What replay can and cannot tell you

A change that leaves every prompt alone replays to the end, and the outcome comparison is
exact. That covers the tagged-PDF stage, the delivery checks, the reports and the connector:
all of them run after or around the model calls.

A change that alters a prompt replays only up to that prompt. From there the answers no
longer apply, so a model has to answer the rest: run `record`, which reuses every answer
that still matches and asks only for the new ones. The step number of the first miss tells
you where your change first took effect.

The recorded answers are one model's answers on one day. Replay shows whether the pipeline
does the same thing with them. It does not show that the answers were good.

## Recording

`record` writes each unrecorded request to `<work>/outbox/<n>/` (`prompt.txt`, `meta.json`
and the page images) and waits for `<work>/inbox/<n>.txt`. Whoever answers reads the prompt,
follows its format exactly, and writes the reply to that file. Each answer is appended to
`answers.jsonl` at once, so a stopped recording resumes where it left off.

When the run finishes, `expected.json` is written if the document had none.

After a deliberate pipeline change, run `record` again with `--prune-unused
--update-expected`. It reuses every answer that still matches, asks only for the requests
that changed, drops the answers the pipeline no longer asks for, and accepts the new
outcome. On the first document this meant one new answer out of 14.

Use a new work folder for each run. Request numbers restart at 1, so an old folder's
answered files would be mistaken for this run's.

Pass `--answered-by` so each recorded answer names the model or person that wrote it. An
answer written by the same agent that is changing the pipeline is evidence about how the
pipeline behaves, not an independent quality measurement.
