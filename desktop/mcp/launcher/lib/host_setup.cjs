'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { SKILL_NAME } = require('./bundle_manager.cjs');

const SERVER_NAME = 'alloflow-remediation';
const SUPPORTED_HOSTS = Object.freeze([
  'antigravity',
  'codex',
  'gemini-cli',
  'cursor',
  'claude-code',
  'vscode',
  'claude-desktop',
]);

function normalizeAllowedRootsEnv(allowedRoots) {
  const rawItems = Array.isArray(allowedRoots)
    ? allowedRoots
    : (typeof allowedRoots === 'string' && allowedRoots.trim() ? [allowedRoots] : []);
  const out = [];
  const seen = new Set();
  for (const raw of rawItems) {
    if (typeof raw !== 'string') continue;
    for (const part of raw.split(path.delimiter)) {
      const trimmed = part.trim();
      if (!trimmed || /^\$\{user_config\.[^}]+\}$/.test(trimmed)) continue;
      const resolved = path.resolve(trimmed);
      const key = process.platform === 'win32' ? resolved.toLowerCase() : resolved;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(resolved);
    }
  }
  return out.length ? out.join(path.delimiter) : null;
}

function buildServerEnv(bundle, { allowedRoots = null, toolsets = null, javaBin = null } = {}) {
  const env = {
    ALLOFLOW_MCP_ASSETS_DIR: bundle.assetsDir,
    ALLOFLOW_MCP_SKILLS_DIR: bundle.skillsDir,
    ALLOFLOW_MCP_NO_KEY_FILES: '1',
  };
  const normalizedRoots = normalizeAllowedRootsEnv(allowedRoots);
  if (normalizedRoots) {
    env.ALLOFLOW_MCP_ALLOWED_ROOTS = normalizedRoots;
  }
  if (typeof toolsets === 'string' && toolsets.trim()) {
    env.ALLOFLOW_MCP_TOOLSETS = toolsets.trim();
  }
  if (typeof javaBin === 'string' && javaBin.trim()) {
    env.ALLOFLOW_MCP_JAVA_BIN = javaBin.trim();
  }
  return env;
}

function defaultNodeCommand(explicit) {
  if (explicit && String(explicit).trim()) return String(explicit).trim();
  return process.execPath || 'node';
}

function buildStandardMcpEntry(bundle, { allowedRoots = null, toolsets = null, javaBin = null, timeoutMs = null, includeType = false, nodeCommand = null } = {}) {
  const entry = {};
  if (includeType) entry.type = 'stdio';
  entry.command = defaultNodeCommand(nodeCommand);
  entry.args = [bundle.serverEntry];
  entry.env = buildServerEnv(bundle, { allowedRoots, toolsets, javaBin });
  if (timeoutMs !== null) entry.timeout = timeoutMs;
  return entry;
}

function tomlString(value) {
  return JSON.stringify(String(value));
}

function renderCodexTomlBlock(bundle, { allowedRoots = null, toolsets = null, javaBin = null, nodeCommand = null } = {}) {
  const env = buildServerEnv(bundle, { allowedRoots, toolsets, javaBin });
  const lines = [
    `[mcp_servers.${SERVER_NAME}]`,
    `command = ${tomlString(defaultNodeCommand(nodeCommand))}`,
    `args = [${tomlString(bundle.serverEntry)}]`,
    `startup_timeout_sec = 60`,
    `tool_timeout_sec = 1800`,
    '',
    `[mcp_servers.${SERVER_NAME}.env]`,
  ];
  for (const [key, val] of Object.entries(env)) {
    lines.push(`${key} = ${tomlString(val)}`);
  }
  return lines.join('\n') + '\n';
}

function parseTomlTableHeader(line) {
  const trimmed = String(line || '').trim();
  if (!trimmed.startsWith('[') || trimmed.startsWith('#')) return null;
  const isArrayTable = trimmed.startsWith('[[');
  const start = isArrayTable ? 2 : 1;
  let quote = null;
  let escaped = false;
  let end = -1;
  for (let i = start; i < trimmed.length; i += 1) {
    const ch = trimmed[i];
    if (quote) {
      if (quote === '"' && escaped) { escaped = false; continue; }
      if (quote === '"' && ch === '\\') { escaped = true; continue; }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") { quote = ch; continue; }
    if (ch === ']') {
      if (isArrayTable) {
        if (trimmed[i + 1] === ']') { end = i; break; }
        return null;
      }
      end = i;
      break;
    }
    if (ch === '[') return null;
  }
  if (end < 0) return null;
  const trailing = trimmed.slice(end + (isArrayTable ? 2 : 1)).trim();
  if (trailing && !trailing.startsWith('#')) return null;
  const inner = trimmed.slice(start, end);
  const segments = [];
  let cur = '';
  quote = null;
  escaped = false;
  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i];
    if (quote) {
      if (quote === '"' && escaped) { cur += ch; escaped = false; continue; }
      if (quote === '"' && ch === '\\') { escaped = true; continue; }
      if (ch === quote) { quote = null; continue; }
      cur += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '.') {
      segments.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  segments.push(cur.trim());
  const normalized = segments.filter(Boolean).join('.');
  return normalized ? { isArrayTable, header: normalized } : null;
}

function stripTomlTable(content, tableNames) {
  const targets = Array.from(new Set(tableNames));
  const matchesTarget = (header) => targets.some((t) => header === t || header.startsWith(t + '.'));
  const lines = String(content || '').replace(/\r\n/g, '\n').split('\n');
  const kept = [];
  let skipping = false;
  for (const line of lines) {
    const parsed = parseTomlTableHeader(line);
    if (parsed) {
      skipping = !parsed.isArrayTable && matchesTarget(parsed.header);
      if (skipping) continue;
    }
    if (!skipping) kept.push(line);
  }
  while (kept.length > 0 && kept[kept.length - 1].trim() === '') kept.pop();
  return kept.length ? kept.join('\n') + '\n' : '';
}

function upsertCodexConfigToml(existingContent, bundle, options = {}) {
  const cleaned = stripTomlTable(existingContent, [
    `mcp_servers.${SERVER_NAME}`,
    `mcp_servers.${SERVER_NAME}.env`,
  ]);
  const block = renderCodexTomlBlock(bundle, options);
  if (!cleaned) return block;
  return cleaned.trimEnd() + '\n\n' + block;
}

function removeFromCodexConfigToml(existingContent) {
  return stripTomlTable(existingContent, [
    `mcp_servers.${SERVER_NAME}`,
    `mcp_servers.${SERVER_NAME}.env`,
  ]);
}

const MAX_HOST_CONFIG_BYTES = 4 * 1024 * 1024;

function readBoundedUtf8NoFollow(filePath, maxBytes = MAX_HOST_CONFIG_BYTES) {
  const ls = fs.lstatSync(filePath);
  if (ls.isSymbolicLink() || !ls.isFile() || ls.size > maxBytes) {
    throw new Error('Rejected symlink, non-file, or oversized host config: ' + path.basename(String(filePath)));
  }
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile() || st.size > maxBytes) {
      throw new Error('Rejected non-file or oversized host config after open: ' + path.basename(String(filePath)));
    }
    return fs.readFileSync(fd, 'utf8');
  } finally {
    fs.closeSync(fd);
  }
}

function backupFileIfExists(filePath) {
  if (!fs.existsSync(filePath)) return null;
  const srcStat = fs.lstatSync(filePath);
  if (srcStat.isSymbolicLink() || !srcStat.isFile()) {
    throw new Error('Refusing to back up symlink or non-regular config file: ' + filePath);
  }
  const backupPath = filePath + '.alloflow.bak';
  // Preserve the user's pre-AlloFlow backup on reruns instead of clobbering it.
  if (!fs.existsSync(backupPath)) {
    const raw = readBoundedUtf8NoFollow(filePath);
    const fd = fs.openSync(backupPath, fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_EXCL | (fs.constants.O_NOFOLLOW || 0), 0o600);
    try {
      fs.writeFileSync(fd, raw, 'utf8');
      fs.fsyncSync(fd);
    } finally {
      fs.closeSync(fd);
    }
  }
  return backupPath;
}

function stripJsonc(text) {
  let out = '';
  let inString = false;
  let escaped = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];
    if (inString) {
      out += ch;
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') {
      inString = true;
      out += ch;
    } else if (ch === '/' && next === '/') {
      i += 1;
      while (i + 1 < text.length && text[i + 1] !== '\n') i += 1;
    } else if (ch === '/' && next === '*') {
      i += 2;
      while (i + 1 < text.length && !(text[i] === '*' && text[i + 1] === '/')) i += 1;
      i += 1;
    } else {
      out += ch;
    }
  }
  // Remove trailing commas before closing } or ] outside strings.
  let cleaned = '';
  inString = false;
  escaped = false;
  for (let i = 0; i < out.length; i += 1) {
    const ch = out[i];
    if (inString) {
      cleaned += ch;
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') {
      inString = true;
      cleaned += ch;
    } else if (ch === ',') {
      let j = i + 1;
      while (j < out.length && /\s/.test(out[j])) j += 1;
      if (out[j] === '}' || out[j] === ']') continue;
      cleaned += ch;
    } else {
      cleaned += ch;
    }
  }
  return cleaned;
}

function readJsonObjectOrEmpty(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const raw = readBoundedUtf8NoFollow(filePath).replace(/^\uFEFF/, '').trim();
  if (!raw) return {};
  const sanitized = stripJsonc(raw).trim();
  if (!sanitized) return {};
  const parsed = JSON.parse(sanitized, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error(`Expected JSON object in ${filePath}`);
  }
  return parsed;
}

function writeFileSafe(filePath, content, { dryRun = false, backup = true } = {}) {
  if (dryRun) {
    return { path: filePath, action: fs.existsSync(filePath) ? 'would-update' : 'would-create' };
  }
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const existed = fs.existsSync(filePath);
  if (existed) {
    const st = fs.lstatSync(filePath);
    if (st.isSymbolicLink() || !st.isFile()) {
      throw new Error('Refusing to overwrite symlink or non-regular config file: ' + filePath);
    }
  }
  const backupPath = backup ? backupFileIfExists(filePath) : null;
  const tmpPath = filePath + '.alloflow-tmp-' + process.pid + '-' + crypto.randomUUID();
  try {
    const fd = fs.openSync(tmpPath, fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_EXCL | (fs.constants.O_NOFOLLOW || 0), 0o600);
    try {
      fs.writeFileSync(fd, content, 'utf8');
      fs.fsyncSync(fd);
    } finally {
      fs.closeSync(fd);
    }
    fs.renameSync(tmpPath, filePath);
  } catch (err) {
    try { fs.rmSync(tmpPath, { force: true }); } catch (_) {}
    throw err;
  }
  return { path: filePath, action: existed ? 'updated' : 'created', backupPath };
}

function copySkillSafe(bundle, destSkillDir, { dryRun = false } = {}) {
  const destSkillFile = path.join(destSkillDir, 'SKILL.md');
  const srcSkillDir = path.dirname(bundle.skillFile);
  if (dryRun) {
    return { path: destSkillFile, action: fs.existsSync(destSkillFile) ? 'would-update' : 'would-create' };
  }
  fs.mkdirSync(destSkillDir, { recursive: true });
  const existed = fs.existsSync(destSkillFile);
  fs.cpSync(srcSkillDir, destSkillDir, {
    recursive: true,
    filter: (src) => {
      if (/(?:^|[/\\])(?:__pycache__|\.git)(?:$|[/\\])|\.pyc$/i.test(src)) return false;
      try { if (fs.lstatSync(src).isSymbolicLink()) return false; } catch (_) { return false; }
      return true;
    },
  });
  return { path: destSkillFile, action: existed ? 'updated' : 'created' };
}

function buildAntigravityPluginJson(bundle) {
  // Strictly uses official top-level plugin.json fields only.
  return {
    name: SERVER_NAME,
    displayName: 'AlloFlow Document Accessibility',
    version: bundle.version,
    description: 'Local-first WCAG 2.2 AA, PDF/UA-1 & PDF/UA-2, EPUB 3/DAISY/BRF, and accessible narration remediation pipeline with axe-core, IBM Equal Access, EPUBCheck, DAISY Ace, and bundled veraPDF validation.',
    author: {
      name: 'Aaron Pomeranz',
      url: 'https://github.com/Apomera',
    },
    homepage: 'https://apomera.github.io/AlloFlow/remediation.html',
    repository: 'https://github.com/Apomera/AlloFlow',
    suggestedPrompts: [
      'Check remediation capabilities on this machine and run setup if needed',
      'Audit and remediate a local PDF into an original-layout tagged PDF/UA-1 and accessible HTML companion',
      'Validate an existing PDF against PDF/UA-1 with local veraPDF and explain any failed rules',
    ],
  };
}

function detectInstalledHosts(homeDir = os.homedir()) {
  const detected = [];
  if (fs.existsSync(path.join(homeDir, '.gemini', 'config'))) detected.push('antigravity');
  if (fs.existsSync(path.join(homeDir, '.codex'))) detected.push('codex');
  if (fs.existsSync(path.join(homeDir, '.gemini', 'settings.json'))) detected.push('gemini-cli');
  if (fs.existsSync(path.join(homeDir, '.cursor'))) detected.push('cursor');
  if (fs.existsSync(path.join(homeDir, '.claude'))) detected.push('claude-code');
  return detected;
}

function configureHost(host, bundle, {
  homeDir = os.homedir(),
  workspaceDir = null,
  allowedRoots = null,
  toolsets = null,
  javaBin = null,
  nodeCommand = null,
  dryRun = false,
} = {}) {
  const changes = [];
  const notes = [];

  if (host === 'antigravity') {
    const pluginDir = path.join(homeDir, '.gemini', 'config', 'plugins', SERVER_NAME);
    const pluginJsonPath = path.join(pluginDir, 'plugin.json');
    const mcpConfigPath = path.join(pluginDir, 'mcp_config.json');
    const skillDir = path.join(pluginDir, 'skills', SKILL_NAME);

    changes.push(writeFileSafe(
      pluginJsonPath,
      JSON.stringify(buildAntigravityPluginJson(bundle), null, 2) + '\n',
      { dryRun, backup: false }
    ));
    changes.push(writeFileSafe(
      mcpConfigPath,
      JSON.stringify({ mcpServers: { [SERVER_NAME]: buildStandardMcpEntry(bundle, { allowedRoots, toolsets, javaBin, nodeCommand }) } }, null, 2) + '\n',
      { dryRun, backup: false }
    ));
    changes.push(copySkillSafe(bundle, skillDir, { dryRun }));
    notes.push('Antigravity loads plugins from ~/.gemini/config/plugins/alloflow-remediation automatically. Restart or toggle in Customizations if already open.');
    return { host, status: dryRun ? 'dry-run' : 'configured', changes, notes };
  }

  if (host === 'codex') {
    const codexConfigPath = path.join(homeDir, '.codex', 'config.toml');
    const existing = fs.existsSync(codexConfigPath) ? readBoundedUtf8NoFollow(codexConfigPath) : '';
    const updated = upsertCodexConfigToml(existing, bundle, { allowedRoots, toolsets, javaBin, nodeCommand });
    changes.push(writeFileSafe(codexConfigPath, updated, { dryRun, backup: true }));
    const skillDir = path.join(homeDir, '.agents', 'skills', SKILL_NAME);
    changes.push(copySkillSafe(bundle, skillDir, { dryRun }));
    notes.push('Codex MCP server configured with tool_timeout_sec = 1800 and skill installed in ~/.agents/skills/' + SKILL_NAME + '.');
    return { host, status: dryRun ? 'dry-run' : 'configured', changes, notes };
  }

  if (host === 'gemini-cli') {
    const settingsPath = path.join(homeDir, '.gemini', 'settings.json');
    const settings = readJsonObjectOrEmpty(settingsPath);
    const mcpServers = (settings.mcpServers && typeof settings.mcpServers === 'object' && !Array.isArray(settings.mcpServers))
      ? { ...settings.mcpServers }
      : {};
    mcpServers[SERVER_NAME] = buildStandardMcpEntry(bundle, { allowedRoots, toolsets, javaBin, nodeCommand, timeoutMs: 1800000 });
    const updated = { ...settings, mcpServers };
    changes.push(writeFileSafe(settingsPath, JSON.stringify(updated, null, 2) + '\n', { dryRun, backup: true }));
    const skillDir = path.join(homeDir, '.gemini', 'skills', SKILL_NAME);
    changes.push(copySkillSafe(bundle, skillDir, { dryRun }));
    notes.push('Gemini CLI configured in ~/.gemini/settings.json with 30-minute tool timeout.');
    return { host, status: dryRun ? 'dry-run' : 'configured', changes, notes };
  }

  if (host === 'cursor') {
    const mcpJsonPath = path.join(homeDir, '.cursor', 'mcp.json');
    const cfg = readJsonObjectOrEmpty(mcpJsonPath);
    const mcpServers = (cfg.mcpServers && typeof cfg.mcpServers === 'object' && !Array.isArray(cfg.mcpServers))
      ? { ...cfg.mcpServers }
      : {};
    mcpServers[SERVER_NAME] = buildStandardMcpEntry(bundle, { allowedRoots, toolsets, javaBin, nodeCommand });
    changes.push(writeFileSafe(mcpJsonPath, JSON.stringify({ ...cfg, mcpServers }, null, 2) + '\n', { dryRun, backup: true }));
    const skillDir = path.join(homeDir, '.cursor', 'skills', SKILL_NAME);
    changes.push(copySkillSafe(bundle, skillDir, { dryRun }));
    notes.push('Cursor configured in ~/.cursor/mcp.json and skill copied to ~/.cursor/skills/' + SKILL_NAME + '.');
    return { host, status: dryRun ? 'dry-run' : 'configured', changes, notes };
  }

  if (host === 'claude-code') {
    const skillDir = path.join(homeDir, '.claude', 'skills', SKILL_NAME);
    changes.push(copySkillSafe(bundle, skillDir, { dryRun }));
    if (workspaceDir) {
      const mcpJsonPath = path.join(path.resolve(workspaceDir), '.mcp.json');
      const cfg = readJsonObjectOrEmpty(mcpJsonPath);
      const mcpServers = (cfg.mcpServers && typeof cfg.mcpServers === 'object' && !Array.isArray(cfg.mcpServers))
        ? { ...cfg.mcpServers }
        : {};
      mcpServers[SERVER_NAME] = buildStandardMcpEntry(bundle, { allowedRoots, toolsets, javaBin, nodeCommand, includeType: true });
      changes.push(writeFileSafe(mcpJsonPath, JSON.stringify({ ...cfg, mcpServers }, null, 2) + '\n', { dryRun, backup: true }));
    }
    const envFlags = Object.entries(buildServerEnv(bundle, { allowedRoots, toolsets, javaBin }))
      .map(([k, v]) => `-e "${k}=${v}"`).join(' ');
    const resolvedNode = defaultNodeCommand(nodeCommand);
    notes.push(`Skill installed in ~/.claude/skills/${SKILL_NAME}. Register globally in Claude Code with: claude mcp add ${SERVER_NAME} ${envFlags} -- "${resolvedNode}" "${bundle.serverEntry}"`);
    return { host, status: dryRun ? 'dry-run' : 'configured', changes, notes };
  }

  if (host === 'vscode') {
    if (!workspaceDir) {
      notes.push('Pass --workspace <path> to write <workspace>/.vscode/mcp.json, or run print-config --host vscode to copy the snippet.');
      return { host, status: 'info-only', changes, notes };
    }
    const mcpJsonPath = path.join(path.resolve(workspaceDir), '.vscode', 'mcp.json');
    const cfg = readJsonObjectOrEmpty(mcpJsonPath);
    const servers = (cfg.servers && typeof cfg.servers === 'object' && !Array.isArray(cfg.servers))
      ? { ...cfg.servers }
      : {};
    servers[SERVER_NAME] = buildStandardMcpEntry(bundle, { allowedRoots, toolsets, javaBin, nodeCommand, includeType: true });
    changes.push(writeFileSafe(mcpJsonPath, JSON.stringify({ ...cfg, servers }, null, 2) + '\n', { dryRun, backup: true }));
    notes.push('VS Code configured in ' + mcpJsonPath + '.');
    return { host, status: dryRun ? 'dry-run' : 'configured', changes, notes };
  }

  if (host === 'claude-desktop') {
    const mcpbHint = bundle.mcpbPath || '(download alloflow-remediation.mcpb from GitHub Releases)';
    notes.push(`Claude Desktop uses one-click MCPB install: open Settings > Extensions and drag in ${mcpbHint}.`);
    return { host, status: 'info-only', changes, notes };
  }

  throw new Error(`Unsupported host "${host}". Supported: ${SUPPORTED_HOSTS.join(', ')}`);
}

function uninstallHost(host, { homeDir = os.homedir(), workspaceDir = null, dryRun = false } = {}) {
  const changes = [];
  const removePath = (target) => {
    if (!fs.existsSync(target)) return;
    if (dryRun) {
      changes.push({ path: target, action: 'would-remove' });
      return;
    }
    fs.rmSync(target, { recursive: true, force: true });
    changes.push({ path: target, action: 'removed' });
  };
  const removeJsonKey = (filePath, sectionKey) => {
    if (!fs.existsSync(filePath)) return;
    const cfg = readJsonObjectOrEmpty(filePath);
    if (!cfg[sectionKey] || typeof cfg[sectionKey] !== 'object' || !(SERVER_NAME in cfg[sectionKey])) return;
    const nextSection = { ...cfg[sectionKey] };
    delete nextSection[SERVER_NAME];
    const nextCfg = { ...cfg, [sectionKey]: nextSection };
    changes.push(writeFileSafe(filePath, JSON.stringify(nextCfg, null, 2) + '\n', { dryRun, backup: true }));
  };

  if (host === 'antigravity') {
    removePath(path.join(homeDir, '.gemini', 'config', 'plugins', SERVER_NAME));
  } else if (host === 'codex') {
    const codexConfigPath = path.join(homeDir, '.codex', 'config.toml');
    if (fs.existsSync(codexConfigPath)) {
      const existing = readBoundedUtf8NoFollow(codexConfigPath);
      const cleaned = removeFromCodexConfigToml(existing);
      if (cleaned !== existing) {
        changes.push(writeFileSafe(codexConfigPath, cleaned, { dryRun, backup: true }));
      }
    }
    removePath(path.join(homeDir, '.agents', 'skills', SKILL_NAME));
  } else if (host === 'gemini-cli') {
    removeJsonKey(path.join(homeDir, '.gemini', 'settings.json'), 'mcpServers');
    removePath(path.join(homeDir, '.gemini', 'skills', SKILL_NAME));
  } else if (host === 'cursor') {
    removeJsonKey(path.join(homeDir, '.cursor', 'mcp.json'), 'mcpServers');
    removePath(path.join(homeDir, '.cursor', 'skills', SKILL_NAME));
  } else if (host === 'claude-code') {
    removePath(path.join(homeDir, '.claude', 'skills', SKILL_NAME));
    if (workspaceDir) removeJsonKey(path.join(path.resolve(workspaceDir), '.mcp.json'), 'mcpServers');
  } else if (host === 'vscode') {
    if (workspaceDir) removeJsonKey(path.join(path.resolve(workspaceDir), '.vscode', 'mcp.json'), 'servers');
  } else if (host === 'claude-desktop') {
    // Managed in Claude Desktop Settings > Extensions.
  } else {
    throw new Error(`Unsupported host "${host}". Supported: ${SUPPORTED_HOSTS.join(', ')}`);
  }

  return { host, status: dryRun ? 'dry-run' : 'uninstalled', changes };
}

function formatHostConfigSnippet(host, bundle, { allowedRoots = null, toolsets = null, javaBin = null, nodeCommand = null } = {}) {
  if (host === 'codex') {
    return renderCodexTomlBlock(bundle, { allowedRoots, toolsets, javaBin, nodeCommand });
  }
  if (host === 'antigravity') {
    return JSON.stringify({
      pluginJson: buildAntigravityPluginJson(bundle),
      mcpConfig: { mcpServers: { [SERVER_NAME]: buildStandardMcpEntry(bundle, { allowedRoots, toolsets, javaBin, nodeCommand }) } },
    }, null, 2) + '\n';
  }
  if (host === 'gemini-cli') {
    return JSON.stringify({
      mcpServers: { [SERVER_NAME]: buildStandardMcpEntry(bundle, { allowedRoots, toolsets, javaBin, nodeCommand, timeoutMs: 1800000 }) },
    }, null, 2) + '\n';
  }
  if (host === 'vscode') {
    return JSON.stringify({
      servers: { [SERVER_NAME]: buildStandardMcpEntry(bundle, { allowedRoots, toolsets, javaBin, nodeCommand, includeType: true }) },
    }, null, 2) + '\n';
  }
  if (host === 'cursor' || host === 'claude-code') {
    return JSON.stringify({
      mcpServers: { [SERVER_NAME]: buildStandardMcpEntry(bundle, { allowedRoots, toolsets, javaBin, nodeCommand, includeType: host === 'claude-code' }) },
    }, null, 2) + '\n';
  }
  if (host === 'claude-desktop') {
    return `Drag ${bundle.mcpbPath || 'alloflow-remediation.mcpb'} into Claude Desktop > Settings > Extensions.\n`;
  }
  throw new Error(`Unsupported host "${host}". Supported: ${SUPPORTED_HOSTS.join(', ')}`);
}

function inspectConfiguredHosts(homeDir = os.homedir(), workspaceDir = null) {
  const hasJsonEntry = (filePath, sectionKey) => {
    try {
      if (!fs.existsSync(filePath)) return false;
      const cfg = readJsonObjectOrEmpty(filePath);
      return !!(cfg[sectionKey] && typeof cfg[sectionKey] === 'object' && SERVER_NAME in cfg[sectionKey]);
    } catch (_) {
      return false;
    }
  };
  const claudeBaseDir = process.platform === 'win32'
    ? path.join(process.env.APPDATA || path.join(homeDir, 'AppData', 'Roaming'), 'Claude')
    : process.platform === 'darwin'
      ? path.join(homeDir, 'Library', 'Application Support', 'Claude')
      : path.join(homeDir, '.config', 'Claude');
  const claudeDesktopPaths = [path.join(claudeBaseDir, 'claude_desktop_config.json')];
  const claudeExtDirs = [
    path.join(claudeBaseDir, 'Claude Extensions', SERVER_NAME),
    path.join(claudeBaseDir, 'extensions', SERVER_NAME),
  ];
  const hasClaudeDesktopExtension = () => {
    for (const dir of claudeExtDirs) {
      if (fs.existsSync(dir)) return true;
    }
    const extRoot = path.join(claudeBaseDir, 'Claude Extensions');
    try {
      if (fs.existsSync(extRoot)) {
        for (const ent of fs.readdirSync(extRoot, { withFileTypes: true })) {
          if (ent.isDirectory() && ent.name.toLowerCase().includes(SERVER_NAME)) return true;
        }
      }
    } catch (_) {}
    return false;
  };
  const hasCodexEntry = (filePath) => {
    try {
      if (!fs.existsSync(filePath)) return false;
      const lines = readBoundedUtf8NoFollow(filePath).replace(/\r\n/g, '\n').split('\n');
      return lines.some((line) => {
        const parsed = parseTomlTableHeader(line);
        return !!(parsed && !parsed.isArrayTable && parsed.header === `mcp_servers.${SERVER_NAME}`);
      });
    } catch (_) {
      return false;
    }
  };
  return {
    antigravity: fs.existsSync(path.join(homeDir, '.gemini', 'config', 'plugins', SERVER_NAME, 'mcp_config.json')),
    codex: hasCodexEntry(path.join(homeDir, '.codex', 'config.toml')),
    'gemini-cli': hasJsonEntry(path.join(homeDir, '.gemini', 'settings.json'), 'mcpServers'),
    cursor: hasJsonEntry(path.join(homeDir, '.cursor', 'mcp.json'), 'mcpServers'),
    'claude-code': fs.existsSync(path.join(homeDir, '.claude', 'skills', SKILL_NAME, 'SKILL.md'))
      || (workspaceDir ? hasJsonEntry(path.join(path.resolve(workspaceDir), '.mcp.json'), 'mcpServers') : false),
    vscode: workspaceDir ? hasJsonEntry(path.join(path.resolve(workspaceDir), '.vscode', 'mcp.json'), 'servers') : false,
    'claude-desktop': claudeDesktopPaths.some((p) => hasJsonEntry(p, 'mcpServers')) || hasClaudeDesktopExtension(),
  };
}

module.exports = {
  SERVER_NAME,
  SUPPORTED_HOSTS,
  defaultNodeCommand,
  buildServerEnv,
  buildStandardMcpEntry,
  buildAntigravityPluginJson,
  renderCodexTomlBlock,
  upsertCodexConfigToml,
  removeFromCodexConfigToml,
  detectInstalledHosts,
  inspectConfiguredHosts,
  configureHost,
  uninstallHost,
  formatHostConfigSnippet,
};
