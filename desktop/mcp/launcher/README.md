# @alloflow/remediation-mcp

Universal launcher and one-command host installer for the local-first **AlloFlow Document Accessibility MCP** server (`alloflow-remediation`).

Works across **Antigravity, OpenAI Codex CLI, Claude Code, Cursor, Gemini CLI, VS Code, and Claude Desktop** without cloning the full AlloFlow repository.

## Quick Start

### 1. One-command setup (recommended)

Configure your installed AI host(s) automatically (writes the host's MCP entry and installs the `alloflow-pdf-remediation` skill so the host knows how to run the keyless agent-bridge workflow without manual prompt boilerplate):

```bash
npx -y @alloflow/remediation-mcp setup
```

Or target specific hosts explicitly:

```bash
# Antigravity (creates ~/.gemini/config/plugins/alloflow-remediation with plugin.json, mcp_config.json, and SKILL.md)
npx -y @alloflow/remediation-mcp setup --host antigravity

# OpenAI Codex CLI (adds [mcp_servers.alloflow-remediation] with 30m timeout + installs ~/.agents/skills/alloflow-pdf-remediation)
npx -y @alloflow/remediation-mcp setup --host codex

# Multiple hosts at once
npx -y @alloflow/remediation-mcp setup --host antigravity,codex,cursor,gemini-cli

# Preview changes without writing anything
npx -y @alloflow/remediation-mcp setup --host all --dry-run
```

### 2. Offline / pilot install from a local `.mcpb` file

No GitHub download required—point directly at a local `alloflow-remediation.mcpb` bundle:

```bash
npx -y @alloflow/remediation-mcp setup --host antigravity,codex --bundle /path/to/alloflow-remediation.mcpb
```

### 3. Run directly as an MCP server (stdio or HTTP)

```bash
# Stdio JSON-RPC (default)
npx -y @alloflow/remediation-mcp

# Streamable HTTP (for ChatGPT developer mode or local HTTP hosts)
npx -y @alloflow/remediation-mcp run -- --http=8765
```

### 4. Check your environment

```bash
npx -y @alloflow/remediation-mcp doctor
```

Checks Node.js (`>=22.12.0`), local Java (required for bundled `veraPDF` PDF/UA-1 and `EPUBCheck` validation), cached bundle status, and detected/configured hosts.

### 5. Print config without modifying files / Uninstall

```bash
npx -y @alloflow/remediation-mcp print-config --host codex
npx -y @alloflow/remediation-mcp setup --host antigravity,codex --uninstall
```

## Security & Integrity Guarantees

- **Zero npm runtime dependencies:** Pure Node.js standard library only.
- **SHA-256 verified before extraction:** Downloads only over HTTPS from official GitHub Release URLs (`Apomera/AlloFlow`), verifies `alloflow-remediation.mcpb` against `SHA256SUMS.txt` (or `--sha256`), and extracts via a bounded pure-Node ZIP reader that rejects path traversal (`..`), absolute paths, and symlink entries.
- **No API keys written to host configs:** Always sets `ALLOFLOW_MCP_NO_KEY_FILES=1` and never writes credentials into any config file. Existing host config files receive a `.alloflow.bak` backup before any edit, and unrelated entries are preserved.

## Requirements

- **Node.js 22.12+** on `PATH`
- **Local Java runtime** for independent PDF/UA-1 (`veraPDF`) and EPUB (`EPUBCheck`) validation
- **One-time Chromium download:** after setup, ask your AI host to run `remediation_capabilities` (and `remediation_setup` once if Chromium is missing)
