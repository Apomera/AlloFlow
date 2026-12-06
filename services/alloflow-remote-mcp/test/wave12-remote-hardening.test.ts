import { describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";

vi.mock("@cloudflare/containers", () => ({
  Container: class MockContainer {
    env: Record<string, unknown> = {};
    envVars: Record<string, string> = {};
    enableInternet = false;
    setOutboundByHosts = vi.fn(async () => undefined);
    setAllowedHosts = vi.fn(async () => undefined);
    containerFetch = vi.fn();
    destroy = vi.fn(async () => undefined);
  },
  getContainer: vi.fn(),
}));

import { expectedRunnerBuildForModel } from "../src/runner-release-contract";
import { RemediationContainer, resolvedFallbackModel } from "../src/remediation-container";
import { getRemoteCapabilities } from "../src/pilot-capabilities";
import { REQUIRED_PILOT_ACCEPTANCE_VERSION, type PilotEnv } from "../src/pilot-env";

function basePilotEnv(overrides: Partial<PilotEnv> = {}): PilotEnv {
  return {
    PILOT_ENABLED: "true",
    PUBLIC_ORIGIN: "https://mcp.district.example",
    INSTITUTION_ID: "district_opaque_01",
    CHATGPT_REDIRECT_URI: "https://chatgpt.com/connector/oauth/callback_123",
    PILOT_ACCEPTANCE_VERSION: REQUIRED_PILOT_ACCEPTANCE_VERSION,
    ACCESS_AUTHORIZATION_URL: "https://district.cloudflareaccess.com/authorize",
    ACCESS_TOKEN_URL: "https://district.cloudflareaccess.com/token",
    ACCESS_JWKS_URL: "https://district.cloudflareaccess.com/jwks",
    ACCESS_ISSUER: "https://district.cloudflareaccess.com/issuer",
    ACCESS_CLIENT_ID: "public-client-id",
    ACCESS_CLIENT_SECRET: "0123456789abcdef0123456789abcdef",
    GEMINI_API_KEY: "test-gemini-key-0123456789abcdef",
    GEMINI_MODEL: "gemini-2.5-flash",
    GEMINI_FALLBACK_MODEL: "gemini-2.5-flash-lite",
    RELEASE_CANARY_SECRET: "0123456789abcdef0123456789abcdef0123456789abcdef",
    RUNNER_AUTH_SECRET: "0123456789abcdef0123456789abcdef0123456789abcdef",
    TRANSFER_ACCESS_AUDIENCE: "0".repeat(64),
    OAUTH_KV: {} as KVNamespace,
    PILOT_DB: {} as D1Database,
    DOCUMENTS: {} as R2Bucket,
    REMEDIATION_WORKFLOW: {} as Workflow<{ jobId: string }>,
    REMEDIATION_CONTAINER: {} as PilotEnv["REMEDIATION_CONTAINER"],
    DCR_RATE_LIMITER: {
      limit: vi.fn(async () => ({ success: true })),
    } as unknown as RateLimit,
    ...overrides,
  };
}

describe("Wave 12 Remote MCP hardening", () => {
  it("hashes fallbackModel into expectedRunnerBuildForModel and defaults to primary when omitted", async () => {
    const primaryOnly = await expectedRunnerBuildForModel("gemini-2.5-flash");
    const explicitSame = await expectedRunnerBuildForModel("gemini-2.5-flash", "gemini-2.5-flash");
    const distinctFallback = await expectedRunnerBuildForModel("gemini-2.5-flash", "gemini-2.5-flash-lite");

    expect(primaryOnly.modelConfigSha256).toBe(explicitSame.modelConfigSha256);
    expect(primaryOnly.checkpointEngineSha256).toBe(explicitSame.checkpointEngineSha256);
    expect(distinctFallback.modelConfigSha256).not.toBe(primaryOnly.modelConfigSha256);
    expect(distinctFallback.checkpointEngineSha256).not.toBe(primaryOnly.checkpointEngineSha256);
    expect(resolvedFallbackModel({ GEMINI_MODEL: "gemini-2.5-flash", GEMINI_FALLBACK_MODEL: "gemini-2.5-flash-lite" } as PilotEnv)).toBe("gemini-2.5-flash-lite");
    expect(resolvedFallbackModel({ GEMINI_MODEL: "gemini-2.5-flash" } as PilotEnv)).toBe("gemini-2.5-flash");
  });

  it("destroys the canary container in finally on both probe success and probe failure", async () => {
    const container = new RemediationContainer({} as never, basePilotEnv() as never) as unknown as RemediationContainer & {
      env: PilotEnv;
      containerFetch: ReturnType<typeof vi.fn>;
      destroy: ReturnType<typeof vi.fn>;
    };
    (container as { env: unknown }).env = basePilotEnv();
    container.containerFetch.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true, status: "ready" }), { status: 200 }),
    );

    const healthy = await container.probeRunnerHealth();
    expect(healthy).toEqual({ ok: true, status: "ready" });
    expect(container.destroy).toHaveBeenCalledTimes(1);

    container.containerFetch.mockRejectedValueOnce(new Error("boom"));
    await expect(container.probeRunnerHealth()).rejects.toThrow("boom");
    expect(container.destroy).toHaveBeenCalledTimes(2);
  });

  it("reports accurate local companion tool count (47) and independent PDF/UA validation (true)", () => {
    const caps = getRemoteCapabilities(basePilotEnv());
    expect(caps.localCompanion.advertisedTools).toBe(47);
    expect(caps.remediationCoverage.independentPdfUaValidation).toBe(true);
  });

  it("document-transfer accepts empty browser MIME for .pdf and uses host-agnostic copy", () => {
    const src = fs.readFileSync(
      path.resolve(import.meta.dirname, "..", "src", "document-transfer.ts"),
      "utf8",
    );
    expect(src).toMatch(/file\.type === "" && \/\\\.pdf\$\/i\.test\(file\.name \|\| ""\)/);
    expect(src).not.toMatch(/Return to Claude|Ask Claude/i);
  });
});
