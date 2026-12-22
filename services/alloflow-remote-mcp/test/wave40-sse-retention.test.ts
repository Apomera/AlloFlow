import { describe, expect, it, vi } from "vitest";

import {
  JOB_STAGES,
  buildZeroRetentionDeletionReceipt,
  createJobEventsSseResponse,
  executeZeroRetentionPurge,
  formatSseEvent,
  mapJobStatusToStage,
} from "../src/job-events-and-retention";

describe("Wave 40 SSE progress & zero-retention purge", () => {
  it("maps job statuses and run_stage values onto public SSE stages", () => {
    expect(JOB_STAGES).toEqual([
      "queued",
      "extracting",
      "ocr",
      "tagging",
      "verifying",
      "complete",
      "failed",
    ]);
    expect(mapJobStatusToStage("queued", null)).toBe("queued");
    expect(mapJobStatusToStage("running", "starting")).toBe("extracting");
    expect(mapJobStatusToStage("running", "ocr-pass")).toBe("ocr");
    expect(mapJobStatusToStage("running", "pdf-tagging")).toBe("tagging");
    expect(mapJobStatusToStage("running", "verifying")).toBe("verifying");
    expect(mapJobStatusToStage("completed", "completed")).toBe("complete");
    expect(mapJobStatusToStage("failed", "failed")).toBe("failed");
    expect(mapJobStatusToStage("cancelled", "cancelled")).toBe("failed");
    expect(mapJobStatusToStage("deleted", "deleted")).toBe("failed");
  });

  it("formats SSE events safely stripping CR/LF from event names and ids", () => {
    const formatted = formatSseEvent("stage\r\nInjected", { ok: true, step: 1 }, "42\n99");
    expect(formatted).toContain("id: 4299\n");
    expect(formatted).toContain("event: stageInjected\n");
    expect(formatted).toContain('data: {"ok":true,"step":1}\n\n');
  });

  it("streams stage transitions over text/event-stream and closes on terminal stage", async () => {
    const snapshots = [
      { jobId: "job_" + "a".repeat(32), stage: "queued" as const, status: "queued" },
      { jobId: "job_" + "a".repeat(32), stage: "verifying" as const, status: "running" },
      { jobId: "job_" + "a".repeat(32), stage: "complete" as const, status: "completed" },
    ];
    let idx = 0;
    const response = createJobEventsSseResponse({
      jobId: "job_" + "a".repeat(32),
      pollIntervalMs: 250,
      maxDurationMs: 5000,
      getSnapshot: async () => snapshots[Math.min(idx++, snapshots.length - 1)],
    });
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toContain("text/event-stream");
    expect(response.headers.get("Cache-Control")).toContain("no-store");
    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");

    const body = await response.text();
    expect(body).toContain("event: stage");
    expect(body).toContain('"stage":"queued"');
    expect(body).toContain('"stage":"verifying"');
    expect(body).toContain('"stage":"complete"');
  });

  it("produces deterministic SHA-256 deletion receipts and records failed keys honestly", async () => {
    const purgedAt = "2026-12-21T23:00:00.000Z";
    const r1 = await buildZeroRetentionDeletionReceipt({
      jobId: "job_" + "b".repeat(32),
      deletedKeys: ["k2", "k1", "k1"],
      failedKeys: ["k3"],
      purgedAt,
      reason: "explicit_zero_retention_purge",
    });
    const r2 = await buildZeroRetentionDeletionReceipt({
      jobId: "job_" + "b".repeat(32),
      deletedKeys: ["k1", "k2"],
      failedKeys: ["k3"],
      purgedAt,
      reason: "explicit_zero_retention_purge",
    });
    expect(r1.schema).toBe("alloflow.zero_retention_deletion_receipt.v1");
    expect(r1.deletedKeys).toEqual(["k1", "k2"]);
    expect(r1.deletedCount).toBe(2);
    expect(r1.failedKeys).toEqual(["k3"]);
    expect(r1.complianceClaim).toBe(false);
    expect(r1.sha256Digest).toMatch(/^[0-9a-f]{64}$/u);
    expect(r1.sha256Digest).toBe(r2.sha256Digest);

    const del = vi.fn(async (key: string) => {
      if (key === "bad-key") throw new Error("r2_unavailable");
    });
    const purge = await executeZeroRetentionPurge({
      jobId: "job_" + "c".repeat(32),
      bucket: { delete: del },
      keys: ["input/a.pdf", "bad-key", "output/a.pdf", "input/a.pdf"],
      purgedAt,
    });
    expect(del).toHaveBeenCalledTimes(3);
    expect(purge.deletedKeys).toEqual(["input/a.pdf", "output/a.pdf"]);
    expect(purge.failedKeys).toEqual(["bad-key"]);
    expect(purge.deletedCount).toBe(2);
  });
});
