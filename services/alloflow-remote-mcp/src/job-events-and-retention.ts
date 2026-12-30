export const JOB_STAGES = [
  "queued",
  "extracting",
  "ocr",
  "tagging",
  "verifying",
  "complete",
  "failed",
] as const;

export type JobStage = (typeof JOB_STAGES)[number];

export interface JobProgressSnapshot {
  jobId: string;
  stage: JobStage;
  status: string;
  percent?: number;
  message?: string;
  updatedAt?: string;
}

export interface ZeroRetentionDeletionReceipt {
  schema: "alloflow.zero_retention_deletion_receipt.v1";
  jobId: string;
  deletedKeys: string[];
  deletedCount: number;
  failedKeys: string[];
  purgedAt: string;
  reason: string;
  retentionPolicy: "zero_retention_immediate_purge";
  sha256Digest: string;
  complianceClaim: false;
}

export function mapJobStatusToStage(
  status: string,
  phase?: string | null,
): JobStage {
  const s = String(status || "").trim().toLowerCase();
  const p = String(phase || "").trim().toLowerCase();
  if (s === "completed" || s === "complete" || s === "succeeded") return "complete";
  if (s === "failed" || s === "error" || s === "cancelled" || s === "canceled" || s === "deleted") {
    return "failed";
  }
  if (s === "queued" || s === "pending") return "queued";
  if (/verify|verapdf|audit|validate/.test(p)) return "verifying";
  if (/tag|pdf/.test(p)) return "tagging";
  if (/ocr|scan|transcri/.test(p)) return "ocr";
  if (/extract|read|ingest/.test(p)) return "extracting";
  return "extracting";
}

export function formatSseEvent(
  event: string,
  data: unknown,
  id?: string,
): string {
  const lines: string[] = [];
  if (id) lines.push(`id: ${String(id).replace(/[\r\n]/g, "")}`);
  lines.push(`event: ${String(event || "message").replace(/[\r\n]/g, "")}`);
  const payload = JSON.stringify(data);
  for (const line of payload.split(/\r?\n/)) {
    lines.push(`data: ${line}`);
  }
  return lines.join("\n") + "\n\n";
}

export function createJobEventsSseResponse(options: {
  jobId: string;
  getSnapshot: () => Promise<JobProgressSnapshot | null>;
  pollIntervalMs?: number;
  maxDurationMs?: number;
  keepaliveMs?: number;
  signal?: AbortSignal;
}): Response {
  const encoder = new TextEncoder();
  const pollIntervalMs = Math.max(250, Math.min(15000, options.pollIntervalMs ?? 2000));
  const maxDurationMs = Math.max(1000, Math.min(300000, options.maxDurationMs ?? 120000));
  const keepaliveMs = Math.max(500, Math.min(30000, options.keepaliveMs ?? 15000));

  let closed = false;
  let timer: ReturnType<typeof setInterval> | null = null;
  let kaTimer: ReturnType<typeof setInterval> | null = null;
  let maxTimer: ReturnType<typeof setTimeout> | null = null;
  let lastKey = "";
  let seq = 0;

  const cleanup = () => {
    closed = true;
    if (timer) { clearInterval(timer); timer = null; }
    if (kaTimer) { clearInterval(kaTimer); kaTimer = null; }
    if (maxTimer) { clearTimeout(maxTimer); maxTimer = null; }
  };

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (chunk: string) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          cleanup();
        }
      };

      const pushSnapshot = async () => {
        if (closed) return;
        try {
          const snap = await options.getSnapshot();
          if (!snap) {
            seq += 1;
            send(formatSseEvent("error", { jobId: options.jobId, error: "job_not_found" }, String(seq)));
            cleanup();
            try { controller.close(); } catch { /* noop */ }
            return;
          }
          const key = `${snap.stage}|${snap.status}|${snap.percent ?? ""}|${snap.message ?? ""}`;
          if (key !== lastKey) {
            lastKey = key;
            seq += 1;
            send(formatSseEvent("stage", snap, String(seq)));
          }
          if (snap.stage === "complete" || snap.stage === "failed") {
            cleanup();
            try { controller.close(); } catch { /* noop */ }
          }
        } catch {
          seq += 1;
          send(formatSseEvent("error", { jobId: options.jobId, error: "snapshot_unavailable" }, String(seq)));
          cleanup();
          try { controller.close(); } catch { /* noop */ }
        }
      };

      if (options.signal) {
        if (options.signal.aborted) {
          cleanup();
          try { controller.close(); } catch { /* noop */ }
          return;
        }
        options.signal.addEventListener("abort", () => {
          cleanup();
          try { controller.close(); } catch { /* noop */ }
        }, { once: true });
      }

      await pushSnapshot();
      if (closed) return;

      timer = setInterval(() => {
        void pushSnapshot();
      }, pollIntervalMs);
      kaTimer = setInterval(() => {
        send(": keepalive\n\n");
      }, keepaliveMs);
      maxTimer = setTimeout(() => {
        send(formatSseEvent("timeout", { jobId: options.jobId, message: "Reconnect to resume stage stream." }));
        cleanup();
        try { controller.close(); } catch { /* noop */ }
      }, maxDurationMs);
    },
    cancel() {
      cleanup();
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-store, must-revalidate",
      "Connection": "keep-alive",
      "X-Accel-Buffering": "no",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function buildZeroRetentionDeletionReceipt(options: {
  jobId: string;
  deletedKeys: string[];
  failedKeys?: string[];
  purgedAt?: string;
  reason?: string;
}): Promise<ZeroRetentionDeletionReceipt> {
  const sortedDeleted = Array.from(new Set(options.deletedKeys)).sort();
  const sortedFailed = Array.from(new Set(options.failedKeys || [])).sort();
  const purgedAt = options.purgedAt || new Date().toISOString();
  const reason = String(options.reason || "zero_retention_policy");
  const canonical = JSON.stringify({
    schema: "alloflow.zero_retention_deletion_receipt.v1",
    jobId: options.jobId,
    deletedKeys: sortedDeleted,
    failedKeys: sortedFailed,
    purgedAt,
    reason,
    retentionPolicy: "zero_retention_immediate_purge",
  });
  const sha256Digest = await sha256Hex(canonical);
  return {
    schema: "alloflow.zero_retention_deletion_receipt.v1",
    jobId: options.jobId,
    deletedKeys: sortedDeleted,
    deletedCount: sortedDeleted.length,
    failedKeys: sortedFailed,
    purgedAt,
    reason,
    retentionPolicy: "zero_retention_immediate_purge",
    sha256Digest,
    complianceClaim: false,
  };
}

export async function executeZeroRetentionPurge(options: {
  jobId: string;
  bucket: { delete: (key: string) => Promise<void> };
  keys: string[];
  reason?: string;
  purgedAt?: string;
}): Promise<ZeroRetentionDeletionReceipt> {
  const deletedKeys: string[] = [];
  const failedKeys: string[] = [];
  for (const key of Array.from(new Set(options.keys.filter(Boolean)))) {
    try {
      await options.bucket.delete(key);
      deletedKeys.push(key);
    } catch {
      failedKeys.push(key);
    }
  }
  return buildZeroRetentionDeletionReceipt({
    jobId: options.jobId,
    deletedKeys,
    failedKeys,
    purgedAt: options.purgedAt,
    reason: options.reason || "explicit_purge",
  });
}
