import { describe, expect, it } from "vitest";

import {
  PILOT_TOOL_NAMES,
  REMOTE_MCP_VERSION,
  WTPDF_PROFILES,
  getRemoteCapabilities,
} from "../src/pilot-capabilities";

describe("remote capability contract", () => {
  it("versions and advertises the complete accepted-pilot tool surface", () => {
    expect(REMOTE_MCP_VERSION).toBe("0.3.0");
    expect(WTPDF_PROFILES).toEqual(["wt1a", "wt1r"]);
    expect(PILOT_TOOL_NAMES).toEqual([
      "remediation_capabilities",
      "create_document_upload",
      "start_remediation",
      "get_remediation_status",
      "get_remediation_report",
      "get_remediation_result",
      "cancel_remediation",
      "delete_remediation",
    ]);
    const caps = getRemoteCapabilities({});
    expect(caps.remediationCoverage.wtpdfProfiles).toEqual(["wt1a", "wt1r"]);
    expect(caps.remediationCoverage.iso32005Normalization).toBe(true);
    expect(caps.remediationCoverage.independentPdfUaValidation).toBe(true);
  });
});
