import { createHash } from "node:crypto";
import * as fsp from "node:fs/promises";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@cloudflare/containers", () => ({
  Container: class MockContainer {},
  getContainer: vi.fn(),
}));

vi.mock("@cloudflare/workers-oauth-provider", () => ({
  OAuthError: class OAuthError extends Error {
    constructor(
      readonly code: string,
      readonly description?: string,
    ) {
      super(description ?? code);
    }
  },
}));

vi.mock("cloudflare:workers", () => ({
  WorkflowEntrypoint: class MockWorkflowEntrypoint {},
}));

vi.mock("../src/job-store", async () => {
  const actual =
    await vi.importActual<typeof import("../src/job-store")>("../src/job-store");
  return {
    ...actual,
    getInternalJob: vi.fn(),
  };
});

import { RemediationContainer } from "../src/remediation-container";
import { publicJob } from "../src/pilot-operations";
import { sanitizeRemediationReport } from "../src/remediation-report";
import { htmlObjectMatchesJob } from "../src/document-transfer";
import {
  getInternalJob,
  jobArtifactKeysForAttempt,
  type JobRow,
} from "../src/job-store";
import {
  PILOT_DATABASE_SCHEMA_VERSION,
  REQUIRED_PILOT_ACCEPTANCE_VERSION,
  type PilotEnv,
} from "../src/pilot-env";
import { nowSeconds } from "../src/security";

const require = createRequire(import.meta.url);
const runner = require("../runner/server.cjs") as {
  RunnerError: new (code: string, status: number, retryable?: boolean) => Error & { code: string };
  writeGzipCheckpointTempFile: (
    envelope: unknown,
    options?: Record<string, unknown>,
  ) => Promise<{ tempPath: string; compressedBytes: number; uncompressedBytes: number; sha256: string }>;
  readGzipCheckpointStream: (
    readable: unknown,
    options?: Record<string, unknown>,
  ) => Promise<{ parsed: unknown; compressedBytes: number; uncompressedBytes: number; compressedSha256: string }>;
};

const JOB_ID = "job_0123456789abcdef0123456789abcdef";
const ATTEMPT_ID = `${JOB_ID}:run-1:attempt-1`;
const tempDirs: string[] = [];

afterEach(async () => {
  vi.restoreAllMocks();
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) await fsp.rm(dir, { recursive: true, force: true }).catch(() => {});
  }
});

function sha256Hex(value: string | Uint8Array): string {
  return createHash("sha256").update(value).digest("hex");
}

function sha256Buffer(value: string | Uint8Array): ArrayBuffer {
  const buf = createHash("sha256").update(value).digest();
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
}

describe("Wave 13 Remote MCP completed_with_review, telemetry, and streaming checkpoints", () => {
  it("surfaces runStage, throttleWaitUntil, htmlAvailable, and schema version 8", () => {
    expect(PILOT_DATABASE_SCHEMA_VERSION).toBe(8);
    const now = nowSeconds();
    const keys = jobArtifactKeysForAttempt(
      { id: JOB_ID, institution_id: "inst_1" },
      2,
    );
    expect(keys.htmlKey).toBe(
      `tenant/inst_1/output/${JOB_ID}/attempt-2/accessible.html`,
    );

    const reviewJob: JobRow = {
      id: JOB_ID,
      upload_id: "upl_0123456789abcdef0123456789abcdef",
      institution_id: "inst_1",
      owner_id: "owner_1",
      workflow_id: "wf_1",
      status: "completed",
      input_key: null,
      result_key: null,
      report_key: keys.reportKey,
      html_key: keys.htmlKey,
      result_content_type: "text/html; charset=utf-8",
      result_size_bytes: null,
      result_sha256: null,
      html_size_bytes: 512,
      html_sha256: "cd".repeat(32),
      before_score: 40,
      after_score: 88,
      target_score: 95,
      fix_passes: 2,
      effort_profile: "standard",
      ocr_language: "",
      polish_passes: 0,
      auto_continue_rounds: 0,
      auto_continue_rounds_run: 0,
      report_size_bytes: 300,
      report_sha256: "ef".repeat(32),
      error_code: null,
      attempt_id: ATTEMPT_ID,
      attempt_number: 2,
      heartbeat_at: now,
      lease_expires_at: null,
      run_stage: "completed",
      throttle_wait_until: now + 60,
      verification_state: "review-required",
      checkpoint_seq: null,
      checkpoint_key: null,
      checkpoint_sha256: null,
      checkpoint_size_bytes: null,
      checkpoint_stage: null,
      checkpoint_schema: null,
      checkpoint_input_sha256: null,
      checkpoint_options_sha256: null,
      checkpoint_engine_sha256: null,
      checkpoint_created_at: null,
      created_at: now - 100,
      updated_at: now,
      started_at: now - 90,
      completed_at: now,
      output_expires_at: now + 3600,
      downloaded_at: null,
      deleted_at: null,
    };

    const view = publicJob(reviewJob);
    expect(view.status).toBe("completed_with_review");
    expect(view.resultAvailable).toBe(false);
    expect(view.htmlAvailable).toBe(true);
    expect(view.reportAvailable).toBe(true);
    expect(view.runStage).toBe("completed");
    expect(view.throttleWaitUntil).toBeTruthy();
    expect(view.requiresReview).toBe(true);
  });

  it("validates PUT /output/accessible.html in storageOutbound with R2 SHA-256 verification", async () => {
    const html = "<!doctype html><html lang='en'><body><main><h1>Review</h1></main></body></html>";
    const digestHex = sha256Hex(html);
    const digestBuf = sha256Buffer(html);
    const htmlKey = `tenant/inst_1/output/${JOB_ID}/attempt-1/accessible.html`;
    const runningJob = {
      id: JOB_ID,
      status: "running",
      attempt_id: ATTEMPT_ID,
      lease_expires_at: nowSeconds() + 300,
      html_key: htmlKey,
    } as unknown as JobRow;
    vi.mocked(getInternalJob).mockResolvedValue(runningJob);

    const putSpy = vi.fn(async (_key: string, body: ReadableStream<Uint8Array>) => {
      const reader = body.getReader();
      let total = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
      }
      return {
        size: total,
        checksums: { sha256: digestBuf },
      };
    });
    const env = {
      DOCUMENTS: {
        put: putSpy,
        head: vi.fn(),
        delete: vi.fn(),
      } as unknown as R2Bucket,
    } as unknown as PilotEnv;

    const req = new Request("http://r2.internal/output/accessible.html", {
      method: "PUT",
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Content-Length": String(Buffer.byteLength(html, "utf8")),
        "X-AlloFlow-Job-Id": JOB_ID,
        "X-AlloFlow-SHA256": digestHex,
      },
      body: html,
    });
    const res = await RemediationContainer.outboundHandlers.jobStorage(
      req,
      env,
      {
        containerId: "ctr_1",
        className: "RemediationContainer",
        params: { jobId: JOB_ID, attemptId: ATTEMPT_ID },
      },
    );
    expect(res.status).toBe(201);
    expect(putSpy).toHaveBeenCalledOnce();
    expect(
      htmlObjectMatchesJob(
        { html_size_bytes: Buffer.byteLength(html, "utf8"), html_sha256: digestHex },
        {
          size: Buffer.byteLength(html, "utf8"),
          httpMetadata: { contentType: "text/html; charset=utf-8" },
          checksums: { sha256: digestBuf },
        },
      ),
    ).toBe(true);
  });

  it("sanitizes review-only accessible_html reports and strips unknown fields", () => {
    const htmlSha = "ab".repeat(32);
    const sanitized = sanitizeRemediationReport(
      {
        schema: 1,
        jobId: JOB_ID,
        status: "succeeded",
        options: {
          targetScore: 95,
          fixPasses: 2,
          polishPasses: 0,
          taggedPdf: true,
          autoContinue: false,
          validateUa: false,
          maxRunMinutes: 20,
        },
        summary: {
          beforeScore: 42,
          afterScore: 87,
          estimatedMinimumScore: null,
          integrityCoverage: 92,
          aiVerificationIncomplete: false,
          activeContentScanVerified: true,
          activeContentDetected: false,
          distributionLevel: "review",
          verificationState: "review-required",
          verificationHtmlBound: true,
          taggedPdfDelivery: "review-required",
          taggedPdfExportMode: "original_layout",
          remainingAxeViolations: 0,
          remainingEqualAccessFailures: 0,
          auditCoverage: {
            configuredAuditorCap: 5,
            requestedAuditors: 3,
            completedAuditors: 3,
            sliced: false,
          },
          leakedText: "secret-student-name",
        },
        artifact: {
          kind: "accessible_html",
          contentType: "text/html; charset=utf-8",
          size: 4096,
          sha256: htmlSha,
        },
        pdfUaValidation: {
          status: "not_run",
          reason: "tagged_pdf_withheld_for_review",
        },
      },
      {
        jobId: JOB_ID,
        resultSizeBytes: null,
        resultSha256: null,
        htmlSizeBytes: 4096,
        htmlSha256: htmlSha,
        targetScore: 95,
        fixPasses: 2,
        effortProfile: "standard",
        ocrLanguage: "",
        polishPasses: 0,
        autoContinueRounds: 0,
        autoContinueRoundsRun: 0,
        beforeScore: 42,
        afterScore: 87,
      },
    );

    expect(sanitized.artifact).toEqual({
      kind: "accessible_html",
      contentType: "text/html; charset=utf-8",
      size: 4096,
      sha256: htmlSha,
    });
    expect(sanitized.summary.reviewRequired).toBe(true);
    expect(sanitized.summary.taggedPdfDelivery).toBe("review-required");
    expect(sanitized.pdfUaValidation).toEqual({
      status: "not_run",
      reason: "tagged_pdf_withheld_for_review",
    });
    expect(JSON.stringify(sanitized)).not.toContain("secret-student-name");
  });

  it("streams checkpoint JSON without calling monolithic JSON.stringify on the root envelope", async () => {
    const dir = await fsp.mkdtemp(path.join(os.tmpdir(), "alloflow-w13-stream-"));
    tempDirs.push(dir);
    const envelope = {
      schema: 1,
      sequence: 1,
      stage: "primary",
      nested: {
        omitted: undefined,
        arr: [1, undefined, NaN, true, false, null, "emoji-😀-quote-\"-slash-\\"],
        toJsonObj: { toJSON: () => ({ ok: 42 }) },
      },
    };
    const expectedJson = JSON.stringify(envelope);
    const written = await runner.writeGzipCheckpointTempFile(envelope, {
      tempDir: dir,
      chunkChars: 12,
    });
    expect(written.uncompressedBytes).toBe(Buffer.byteLength(expectedJson, "utf8"));

    const fs = await import("node:fs");
    const restored = await runner.readGzipCheckpointStream(
      fs.createReadStream(written.tempPath),
      {
        expectedCompressedBytes: written.compressedBytes,
        expectedSha256: written.sha256,
      },
    );
    expect(JSON.stringify(restored.parsed)).toBe(expectedJson);

    // Circular objects fail closed with checkpoint_snapshot_invalid.
    const cyclic: Record<string, unknown> = { a: 1 };
    cyclic.self = cyclic;
    await expect(
      runner.writeGzipCheckpointTempFile(cyclic, { tempDir: dir }),
    ).rejects.toMatchObject({ code: "checkpoint_snapshot_invalid" });

    // Oversized envelopes abort early with checkpoint_snapshot_too_large.
    await expect(
      runner.writeGzipCheckpointTempFile(
        { big: "x".repeat(4096) },
        { tempDir: dir, maxUncompressedBytes: 512, chunkChars: 64 },
      ),
    ).rejects.toMatchObject({ code: "checkpoint_snapshot_too_large" });
  });

  it("uses 180s outbound timeout in geminiOutbound and schedules 5-min cron + 300ms cpu limit in example config", async () => {
    const containerSrc = await fsp.readFile(
      path.resolve(import.meta.dirname, "..", "src", "remediation-container.ts"),
      "utf8",
    );
    expect(containerSrc).toContain("GEMINI_OUTBOUND_TIMEOUT_MS = 180_000");

    const wranglerExample = await fsp.readFile(
      path.resolve(import.meta.dirname, "..", "wrangler.pilot.example.jsonc"),
      "utf8",
    );
    expect(wranglerExample).toContain('"*/5 * * * *"');
    expect(wranglerExample).toContain('"cpu_ms": 300');

    const dockerfile = await fsp.readFile(
      path.resolve(import.meta.dirname, "..", "runner", "Dockerfile"),
      "utf8",
    );
    expect(dockerfile).toContain("fonts-crosextra-tinos");
    expect(dockerfile).toContain("tesseract-ocr-spa");
    expect(dockerfile).toContain("tesseract-ocr-ara");
  });
});
