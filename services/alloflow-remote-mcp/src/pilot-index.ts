import OAuthProvider, {
  getOAuthApi,
  type OAuthProviderOptions,
} from "@cloudflare/workers-oauth-provider";
import { getContainer } from "@cloudflare/containers";
export { ContainerProxy } from "@cloudflare/containers";
import { createMcpHandler } from "agents/mcp/server";

import {
  handleAuthorizationRequest,
  isTransferAccessConfigured,
  requireTransferPrincipal,
  revalidateAccessGrant,
  validateClientRegistration,
} from "./access-auth";
import { handleDocumentTransfer } from "./document-transfer";
import {
  REMOTE_MCP_VERSION,
  getRemoteCapabilities,
} from "./pilot-capabilities";
import { checkDatabaseReleaseReadiness } from "./database-release";
import {
  PILOT_CHECKPOINT_SCHEMA_VERSION,
  PILOT_DATABASE_SCHEMA_VERSION,
  PILOT_RUNNER_PROTOCOL_VERSION,
  PILOT_SCOPES,
  getPilotConfig,
  pilotReadiness,
  type PilotEnv,
} from "./pilot-env";
import { emitPilotMetric, workerRelease } from "./pilot-telemetry";
import {
  createJobEventsSseResponse,
  executeZeroRetentionPurge,
  mapJobStatusToStage,
} from "./job-events-and-retention";
import {
  PUBLIC_DEMO_LIMITS,
  buildPublicDemoSandboxHeaders,
  consumePublicDemoDailyQuota,
  isPublicDemoEnabled,
  normalizeDemoIpPrefix,
  readBoundedStreamBytes,
  validatePublicDemoRequest,
  verifyTurnstileToken,
} from "./public-demo-sandbox";
import { getInternalJob } from "./job-store";
import {
  cancelRemediation,
  cleanupInstitutionPilot,
} from "./pilot-operations";
import { createServer } from "./pilot-server";
import {
  RemediationContainer,
  boundedPassThroughStream,
  resolvedFallbackModel,
} from "./remediation-container";
export { RemediationContainer };
export { RemediationWorkflow } from "./remediation-workflow";
import {
  assessRunnerCompatibility,
  type RunnerBuildIdentity,
} from "./release-contract";
import { expectedRunnerBuildForModel } from "./runner-release-contract";
import { guardClientRegistration } from "./registration-guard";
import { boundProtocolRequest } from "./request-bounds";
import {
  constantTimeEqual,
  jsonError,
  noStoreHeaders,
} from "./security";

const AUTHORIZATION_SERVER_METADATA_PATH =
  "/.well-known/oauth-authorization-server";
const RELEASE_CANARY_CONTAINER_ID = "release-canary-v1";

function releaseInfo(env: PilotEnv) {
  return {
    workerVersionId: workerRelease(env),
    workerVersionTag: env.CF_VERSION_METADATA?.tag || "local",
    workerVersionTimestamp:
      env.CF_VERSION_METADATA?.timestamp || null,
    databaseSchema: PILOT_DATABASE_SCHEMA_VERSION,
    checkpointSchema: PILOT_CHECKPOINT_SCHEMA_VERSION,
    runnerProtocol: PILOT_RUNNER_PROTOCOL_VERSION,
  };
}

function releaseCanaryAuthorized(
  request: Request,
  env: PilotEnv,
): boolean {
  const authorization = request.headers.get("Authorization") || "";
  const prefix = "Bearer ";
  const secret = env.RELEASE_CANARY_SECRET || "";
  return (
    secret.length >= 32 &&
    authorization.length <= 512 &&
    authorization.startsWith(prefix) &&
    constantTimeEqual(authorization.slice(prefix.length), secret)
  );
}

async function runnerReleaseReadiness(env: PilotEnv): Promise<{
  ok: boolean;
  issues: string[];
  runner: ReturnType<typeof assessRunnerCompatibility>["runner"];
}> {
  if (!env.REMEDIATION_CONTAINER || !env.GEMINI_MODEL) {
    return {
      ok: false,
      issues: ["runner_not_configured"],
      runner: null,
    };
  }
  const expectedBuild = (await expectedRunnerBuildForModel(
    env.GEMINI_MODEL,
    resolvedFallbackModel(env),
  )) satisfies RunnerBuildIdentity;
  const container = getContainer<RemediationContainer>(
    env.REMEDIATION_CONTAINER as DurableObjectNamespace<RemediationContainer>,
    RELEASE_CANARY_CONTAINER_ID,
  );
  const health = await container.probeRunnerHealth();
  return assessRunnerCompatibility(health, expectedBuild);
}

async function enforcePublicClientDiscoveryMetadata(
  request: Request,
  response: Response,
): Promise<Response> {
  if (
    new URL(request.url).pathname !==
      AUTHORIZATION_SERVER_METADATA_PATH ||
    request.method === "OPTIONS" ||
    !response.ok
  ) {
    return response;
  }

  const metadata = (await response.json()) as unknown;
  if (
    metadata === null ||
    typeof metadata !== "object" ||
    Array.isArray(metadata)
  ) {
    return Response.json(
      { ok: false, error: "oauth_metadata_invalid" },
      { status: 500, headers: noStoreHeaders() },
    );
  }

  const headers = new Headers(response.headers);
  headers.set("Content-Type", "application/json");
  return new Response(
    JSON.stringify({
      ...metadata,
      token_endpoint_auth_methods_supported: ["none"],
    }),
    {
      status: response.status,
      statusText: response.statusText,
      headers,
    },
  );
}

function createStatelessHandler(env: PilotEnv) {
  const readiness = pilotReadiness(env);
  const config = readiness.configured ? getPilotConfig(env) : undefined;
  let hostname = config ? new URL(config.origin).hostname : undefined;
  if (!hostname && env.PUBLIC_ORIGIN) {
    try {
      const parsedOrigin = new URL(env.PUBLIC_ORIGIN);
      const isLocal =
        parsedOrigin.hostname === "localhost" ||
        parsedOrigin.hostname === "127.0.0.1";
      if (parsedOrigin.protocol === "https:" || isLocal) {
        hostname = parsedOrigin.hostname;
      }
    } catch {
      hostname = undefined;
    }
  }
  return createMcpHandler(createServer, {
    route: "/mcp",
    legacy: "stateless",
    responseMode: "auto",
    allowedHostnames: hostname ? [hostname] : undefined,
    allowedOriginHostnames: hostname
      ? [hostname, "claude.ai", "claude.com", "chatgpt.com"]
      : undefined,
    onerror(error) {
      console.error(
        JSON.stringify({
          event: "mcp_request_failed",
          errorType: error.name || "Error",
        }),
      );
    },
  });
}

async function publicResponse(
  request: Request,
  env: PilotEnv,
): Promise<Response | undefined> {
  const url = new URL(request.url);
  const baseCapabilities = getRemoteCapabilities(env);
  const transferIdentityReady = isTransferAccessConfigured(env);
  const capabilities = transferIdentityReady
    ? baseCapabilities
    : {
        ...baseCapabilities,
        documentRemediationConfigured: false,
        documentToolsEnabled: false,
        documentIntake: "not-configured" as const,
        note: baseCapabilities.documentRemediationConfigured
          ? "The pilot is fail-closed until a path-scoped Cloudflare Access application audience is configured for browser transfers."
          : baseCapabilities.note,
      };

  if (request.method === "GET" && url.pathname === "/healthz") {
    return Response.json(
      {
        ok: true,
        service: "alloflow-remediation-remote-mcp",
        version: REMOTE_MCP_VERSION,
        release: releaseInfo(env),
        protocol: "mcp-streamable-http",
        protocolState: "stateless",
        documentRemediationConfigured:
          capabilities.documentRemediationConfigured,
        documentToolsEnabled:
          capabilities.documentToolsEnabled,
      },
      { headers: noStoreHeaders() },
    );
  }

  if (
    request.method === "GET" &&
    url.pathname === "/readyz" &&
    !url.search
  ) {
    if (!releaseCanaryAuthorized(request, env)) {
      return Response.json(
        { ok: false, error: "unauthorized" },
        {
          status: 401,
          headers: noStoreHeaders({
            "WWW-Authenticate": 'Bearer realm="release-canary"',
          }),
        },
      );
    }
    const [database, runnerResult] = await Promise.all([
      checkDatabaseReleaseReadiness(env.PILOT_DB),
      runnerReleaseReadiness(env).catch(() => ({
        ok: false,
        issues: ["runner_probe_failed"],
        runner: null,
      })),
    ]);
    const releaseReady = database.ok && runnerResult.ok;
    const releaseIssues = [...database.issues, ...runnerResult.issues];
    emitPilotMetric(env, "release_canary", {
      outcome: releaseReady ? "success" : "failed",
      stage: database.ok ? "runner" : "database",
    });
    return Response.json(
      {
        ok: releaseReady,
        service: "alloflow-remediation-remote-mcp",
        version: REMOTE_MCP_VERSION,
        release: releaseInfo(env),
        database: {
          ok: database.ok,
          schema: database.schema,
          admissionsOpen: database.admissionsOpen,
        },
        runner: runnerResult.runner,
        compatibility: {
          ok: releaseReady,
          issues: releaseIssues,
        },
      },
      {
        status: releaseReady ? 200 : 503,
        headers: noStoreHeaders(),
      },
    );
  }

  if (request.method === "GET" && url.pathname === "/") {
    return Response.json(
      {
        service: "AlloFlow Remediation Remote MCP",
        mcpEndpoint: "/mcp",
        healthEndpoint: "/healthz",
        ...capabilities,
      },
      { headers: noStoreHeaders() },
    );
  }

  if (request.method === "GET" && url.pathname === "/robots.txt") {
    return new Response("User-agent: *\nDisallow: /\n", {
      headers: noStoreHeaders({
        "Content-Type": "text/plain; charset=utf-8",
      }),
    });
  }

  return undefined;
}

function defaultHandler() {
  return {
    async fetch(
      request: Request,
      env: PilotEnv,
      _ctx: ExecutionContext,
    ): Promise<Response> {
      try {
        const authorization = await handleAuthorizationRequest(
          request,
          env,
        );
        if (authorization) {
          return authorization;
        }
        const transfer = await handleDocumentTransfer(request, env);
        if (transfer) {
          return transfer;
        }
        const url = new URL(request.url);
        const jobEventsMatch = /^\/jobs\/(job_[0-9a-f]{32})\/events$/u.exec(url.pathname);
        if (request.method === "GET" && jobEventsMatch) {
          const jobId = jobEventsMatch[1];
          if (!pilotReadiness(env).configured || !env.PILOT_DB) {
            return Response.json({ ok: false, error: "pilot_not_configured" }, { status: 503, headers: noStoreHeaders() });
          }
          const principal = await requireTransferPrincipal(request, env);
          let existing;
          try {
            existing = await getInternalJob(env, jobId);
          } catch {
            return Response.json({ ok: false, error: "job_not_found" }, { status: 404, headers: noStoreHeaders() });
          }
          if (existing.institution_id !== principal.institutionId || existing.owner_id !== principal.ownerId) {
            return Response.json({ ok: false, error: "job_not_found" }, { status: 404, headers: noStoreHeaders() });
          }
          return createJobEventsSseResponse({
            jobId,
            signal: request.signal,
            getSnapshot: async () => {
              let row;
              try {
                row = await getInternalJob(env, jobId);
              } catch {
                return null;
              }
              if (row.institution_id !== principal.institutionId || row.owner_id !== principal.ownerId) {
                return null;
              }
              return {
                jobId,
                stage: mapJobStatusToStage(row.status, row.run_stage),
                status: row.status,
                updatedAt: new Date().toISOString(),
              };
            },
          });
        }
        const jobPurgeMatch = /^\/jobs\/(job_[0-9a-f]{32})\/purge$/u.exec(url.pathname);
        if (request.method === "POST" && jobPurgeMatch) {
          const jobId = jobPurgeMatch[1];
          if (!pilotReadiness(env).configured || !env.PILOT_DB || !env.DOCUMENTS) {
            return Response.json({ ok: false, error: "pilot_not_configured" }, { status: 503, headers: noStoreHeaders() });
          }
          const principal = await requireTransferPrincipal(request, env);
          let row;
          try {
            row = await getInternalJob(env, jobId);
          } catch {
            return Response.json({ ok: false, error: "job_not_found" }, { status: 404, headers: noStoreHeaders() });
          }
          if (row.institution_id !== principal.institutionId || row.owner_id !== principal.ownerId) {
            return Response.json({ ok: false, error: "job_not_found" }, { status: 404, headers: noStoreHeaders() });
          }
          const keys = [row.input_key, row.result_key, row.html_key, row.report_key, row.checkpoint_key].filter(
            (k): k is string => typeof k === "string" && k.length > 0,
          );
          const receipt = await executeZeroRetentionPurge({
            jobId,
            bucket: env.DOCUMENTS,
            keys,
            reason: "explicit_zero_retention_purge",
          });
          return Response.json({ ok: true, receipt }, { headers: noStoreHeaders() });
        }
        if (request.method === "POST" && url.pathname === "/demo/remediate") {
          if (!isPublicDemoEnabled(env)) {
            return Response.json(
              { ok: false, error: "not_found" },
              { status: 404, headers: noStoreHeaders() },
            );
          }
          const sandboxHeaders = buildPublicDemoSandboxHeaders();
          const token = request.headers.get("X-Turnstile-Token") || "";
          const attested = request.headers.get("X-No-Student-Data-Attested") === "true";
          const contentLength = Number(request.headers.get("Content-Length") || "0");
          const filename = request.headers.get("X-Demo-Filename") || "document.pdf";
          const remoteIp = request.headers.get("CF-Connecting-IP")?.split(",", 1)[0]?.trim() || null;

          if (!attested) {
            return Response.json({ ok: false, error: "student_data_attestation_required" }, { status: 400, headers: sandboxHeaders });
          }
          if (!token.trim()) {
            return Response.json({ ok: false, error: "turnstile_token_required" }, { status: 403, headers: sandboxHeaders });
          }
          if (!Number.isFinite(contentLength) || contentLength <= 0) {
            return Response.json({ ok: false, error: "empty_pdf_payload" }, { status: 400, headers: sandboxHeaders });
          }
          if (contentLength > PUBLIC_DEMO_LIMITS.maxBytes) {
            return Response.json({ ok: false, error: "demo_file_too_large" }, { status: 413, headers: sandboxHeaders });
          }
          if (!env.PILOT_DB || !env.DCR_RATE_LIMITER) {
            return Response.json({ ok: false, error: "demo_temporarily_unavailable" }, { status: 503, headers: sandboxHeaders });
          }
          const ipKey = `demo:${normalizeDemoIpPrefix(remoteIp)}`;
          try {
            const burst = await env.DCR_RATE_LIMITER.limit({ key: ipKey });
            if (!burst.success) {
              return Response.json({ ok: false, error: "demo_rate_limited" }, { status: 429, headers: sandboxHeaders });
            }
          } catch {
            return Response.json({ ok: false, error: "demo_rate_limit_unavailable" }, { status: 503, headers: sandboxHeaders });
          }
          const verified = await verifyTurnstileToken(token, remoteIp, env.TURNSTILE_SECRET_KEY);
          if (!verified.ok) {
            return Response.json(
              { ok: false, error: verified.reason || "turnstile_rejected" },
              { status: 403, headers: sandboxHeaders },
            );
          }
          let quota: { allowed: boolean; count: number | null };
          try {
            quota = await consumePublicDemoDailyQuota(env.PILOT_DB);
          } catch {
            return Response.json({ ok: false, error: "demo_quota_unavailable" }, { status: 503, headers: sandboxHeaders });
          }
          if (!quota.allowed) {
            return Response.json({ ok: false, error: "daily_demo_quota_exceeded" }, { status: 429, headers: sandboxHeaders });
          }
          let buf: Uint8Array;
          try {
            buf = request.body
              ? await readBoundedStreamBytes(request.body, PUBLIC_DEMO_LIMITS.maxBytes, boundedPassThroughStream)
              : new Uint8Array(0);
          } catch {
            return Response.json({ ok: false, error: "demo_file_too_large" }, { status: 413, headers: sandboxHeaders });
          }
          const precheck = validatePublicDemoRequest({
            contentLength: buf.byteLength,
            filename,
            magicBytes: buf.subarray(0, Math.min(8, buf.length)),
            noStudentDataAttested: attested,
            turnstileToken: token,
            dailyCount: Math.max(0, (quota.count ?? 1) - 1),
          });
          if (!precheck.ok) {
            return Response.json({ ok: false, error: precheck.error }, { status: precheck.status, headers: sandboxHeaders });
          }
          return Response.json(
            {
              ok: true,
              mode: "deterministic_fast_lane_ready",
              limits: PUBLIC_DEMO_LIMITS,
              zeroRetention: true,
              allowAiCalls: false,
              complianceClaim: false,
            },
            { status: 202, headers: sandboxHeaders },
          );
        }
        const publicResult = await publicResponse(request, env);
        if (publicResult) {
          return publicResult;
        }
        return Response.json(
          { ok: false, error: "not_found" },
          { status: 404, headers: noStoreHeaders() },
        );
      } catch (error) {
        return jsonError(error);
      }
    },
  } satisfies ExportedHandler<PilotEnv>;
}

function createOAuthProvider(env: PilotEnv) {
  const config = getPilotConfig(env);
  const mcp = createStatelessHandler(env);
  const apiHandler = {
    fetch(
      request: Request,
      innerEnv: PilotEnv,
      ctx: ExecutionContext,
    ): Promise<Response> {
      return mcp(request, innerEnv, ctx);
    },
  } satisfies ExportedHandler<PilotEnv>;

  const providerOptions: OAuthProviderOptions<PilotEnv> = {
    apiRoute: `${config.origin}/mcp`,
    apiHandler,
    defaultHandler: defaultHandler(),
    authorizeEndpoint: "/authorize",
    tokenEndpoint: "/token",
    clientRegistrationEndpoint: "/register",
    scopesSupported: [...PILOT_SCOPES],
    accessTokenTTL: 60 * 60,
    refreshTokenTTL: 7 * 24 * 60 * 60,
    clientRegistrationTTL: 30 * 24 * 60 * 60,
    allowImplicitFlow: false,
    allowPlainPKCE: false,
    allowTokenExchangeGrant: false,
    disallowPublicClientRegistration: false,
    clientIdMetadataDocumentEnabled: false,
    resourceMatchOriginOnly: false,
    resourceMetadata: {
      resource: `${config.origin}/mcp`,
      authorization_servers: [config.origin],
      scopes_supported: [...PILOT_SCOPES],
      bearer_methods_supported: ["header"],
      resource_name: "AlloFlow Remediation",
    },
    clientRegistrationCallback({ clientMetadata }) {
      return validateClientRegistration(clientMetadata, env);
    },
    tokenExchangeCallback(options) {
      return revalidateAccessGrant(options, env, (grantId, userId) =>
        getOAuthApi(providerOptions, env).revokeGrant(grantId, userId),
      );
    },
    onError({ code, status }) {
      console.warn(
        JSON.stringify({
          event: "oauth_request_rejected",
          code,
          status,
        }),
      );
    },
  };
  return new OAuthProvider<PilotEnv>(providerOptions);
}

const worker = {
  async fetch(
    request: Request,
    env: PilotEnv,
    ctx: ExecutionContext,
  ): Promise<Response> {
    try {
      request = await boundProtocolRequest(request);
    } catch (error) {
      return jsonError(error);
    }

    const readiness = pilotReadiness(env);

    if (!readiness.enabled) {
      const publicResult = await publicResponse(request, env);
      if (publicResult) {
        return publicResult;
      }
      const handler = createStatelessHandler(env);
      return handler(request, env, ctx);
    }

    if (!readiness.configured) {
      const publicResult = await publicResponse(request, env);
      if (publicResult) {
        return publicResult;
      }
      return Response.json(
        { ok: false, error: "pilot_not_configured" },
        { status: 503, headers: noStoreHeaders() },
      );
    }

    if (!isTransferAccessConfigured(env)) {
      const publicResult = await publicResponse(request, env);
      if (publicResult) {
        return publicResult;
      }
      return Response.json(
        {
          ok: false,
          error: "pilot_transfer_identity_not_configured",
        },
        { status: 503, headers: noStoreHeaders() },
      );
    }

    const registrationGuard = await guardClientRegistration(request, env);
    if (registrationGuard) {
      return registrationGuard;
    }

    let oauthResponse: Response;
    try {
      oauthResponse = await createOAuthProvider(env).fetch(
        request,
        env,
        ctx,
      );
    } catch (error) {
      return jsonError(error);
    }
    return enforcePublicClientDiscoveryMetadata(
      request,
      oauthResponse,
    );
  },

  scheduled(
    _controller: ScheduledController,
    env: PilotEnv,
    ctx: ExecutionContext,
  ): void {
    if (!pilotReadiness(env).configured) {
      console.warn(
        JSON.stringify({ event: "pilot_cleanup_skipped" }),
      );
      return;
    }
    const startedAt = Date.now();
    ctx.waitUntil(
      Promise.allSettled([
        createOAuthProvider(env).purgeExpiredData(env, {
          batchSize: 50,
        }),
        cleanupInstitutionPilot(env),
      ]).then(([oauthResult, pilotResult]) => {
        if (oauthResult.status === "rejected") {
          console.error(
            JSON.stringify({
              event: "oauth_cleanup_failed",
              errorType:
                oauthResult.reason instanceof Error
                  ? oauthResult.reason.name
                  : "UnknownError",
            }),
          );
        }
        if (pilotResult.status === "rejected") {
          emitPilotMetric(env, "pilot_cleanup_failed", {
            outcome: "failed",
            durationMs: Date.now() - startedAt,
          });
          return;
        }
        const pilot = pilotResult.value;
        emitPilotMetric(env, "pilot_cleanup_complete", {
          outcome:
            oauthResult.status === "fulfilled"
              ? "complete"
              : "pilot_only",
          durationMs: Date.now() - startedAt,
        });
        if (oauthResult.status === "fulfilled") {
          const oauth = oauthResult.value;
          console.info(
            JSON.stringify({
              event: "pilot_cleanup_complete",
              oauth: {
                grantsPurged: oauth.grantsPurged,
                tokensPurged: oauth.tokensPurged,
              },
              pilot,
            }),
          );
        }
      }),
    );
  },
} satisfies ExportedHandler<PilotEnv>;

export default worker;
