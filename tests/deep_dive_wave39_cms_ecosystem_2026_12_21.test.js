import { describe, it, expect, afterEach } from 'vitest';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
const REPO_ROOT = path.resolve(__dirname, '..');
const CLI_PATH = path.join(REPO_ROOT, 'dev-tools/cms_sync_cli.cjs');
const Adapters = require('../desktop/mcp/cms_adapters.cjs');

const tempDirs = [];

function makeTempDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-w39-cms-'));
  tempDirs.push(dir);
  return dir;
}

function sha256(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

afterEach(() => {
  while (tempDirs.length > 0) fs.rmSync(tempDirs.pop(), { recursive: true, force: true });
});

describe('Wave 39 Track 39B — Static Hub Rollback, Finalsite Fuzzy-Matcher & Ecosystem Adapters', () => {
  it('supports rollbackStaticHubDeploy (validation, dry-run, unconfirmed block, apply + hash-chained ledger, CLI)', async () => {
    const dir = makeTempDir();
    const ledger = path.join(dir, Adapters.ROLLBACK_LEDGER_FILE);

    // Unsafe projectName / deploymentId rejected
    await expect(Adapters.rollbackStaticHubDeploy({ projectName: 'bad;rm -rf /', deploymentId: 'dep-123' })).rejects.toThrow(/projectName/i);
    await expect(Adapters.rollbackStaticHubDeploy({ projectName: 'my-hub', deploymentId: '../dep' })).rejects.toThrow(/deploymentId/i);

    // Default dry-run
    const dry = await Adapters.rollbackStaticHubDeploy({ projectName: 'pps-showcase', deploymentId: 'dep-abc123' });
    expect(dry.dryRun).toBe(true);
    expect(dry.applied).toBe(false);
    expect(dry.command).toEqual(['wrangler', 'pages', 'deployment', 'rollback', 'dep-abc123', '--project-name', 'pps-showcase']);
    expect(fs.existsSync(ledger)).toBe(false);

    // Unconfirmed live rollback blocked
    await expect(Adapters.rollbackStaticHubDeploy({
      projectName: 'pps-showcase',
      deploymentId: 'dep-abc123',
      rollbackLedgerPath: ledger,
      dryRun: false,
      deployerConfirmed: false,
      deployImpl: async () => ({ url: 'https://prev.example.pages.dev' }),
    })).rejects.toThrow(/deployerConfirmed/i);

    // Live apply with injectable deployImpl records hash-chained rollback ledger & redacts secrets/cookies
    let calls = 0;
    const live = await Adapters.rollbackStaticHubDeploy({
      projectName: 'pps-showcase',
      deploymentId: 'dep-abc123',
      rollbackLedgerPath: ledger,
      dryRun: false,
      deployerConfirmed: true,
      deployImpl: async ({ command }) => {
        calls += 1;
        expect(command).toContain('dep-abc123');
        return { url: 'https://prev.example.pages.dev', cookie: 'CF_LEAK=1', token: 'TOK_LEAK' };
      },
    });
    expect(live.ok).toBe(true);
    expect(live.executed).toBe(true);
    expect(calls).toBe(1);
    const rawLedger = fs.readFileSync(ledger, 'utf8');
    expect(rawLedger).not.toContain('CF_LEAK');
    expect(rawLedger).not.toContain('TOK_LEAK');
    const check = Adapters.verifyRollbackLedger(ledger);
    expect(check.valid).toBe(true);
    expect(check.count).toBe(1);
    expect(check.entries[0].action).toBe('rollback_static_hub');

    // CLI dry-run
    const cli = spawnSync(process.execPath, [CLI_PATH, 'rollback-static-hub', '--project', 'pps-showcase', '--deployment-id', 'dep-abc123', '--json'], {
      encoding: 'utf8',
    });
    expect(cli.status).toBe(0);
    const cliJson = JSON.parse(cli.stdout);
    expect(cliJson.dryRun).toBe(true);
    expect(cliJson.command).toBe('rollback-static-hub');
  });

  it('fuzzy-matches Finalsite export CSV (BOM, quotes, aliases, EXACT_UUID, HIGH_CONFIDENCE, AMBIGUOUS, UNMATCHED, CLI)', () => {
    const dir = makeTempDir();
    const finalsiteCsvText = '\uFEFF' + [
      '"Resource UUID","Title","Resource URL","File Name","Folder"',
      '"uuid-exact-1","Family Handbook","https://district.org/fs/hb.pdf","handbook.pdf","/Families"',
      '"uuid-fuzz-1","Annual Budget Summary 2026","https://district.org/fs/budget-2026.pdf","annual_budget_summary_2026.pdf","/Finance"',
      '"uuid-amb-1","Board Meeting Minutes May","https://district.org/fs/may-a.pdf","board_meeting_may.pdf","/Board"',
      '"uuid-amb-2","Board Meeting Minutes May","https://district.org/fs/may-b.pdf","board_meeting_may.pdf","/Board"',
    ].join('\r\n');

    const manifestRows = [
      { ID: 'doc-1', UUID: 'uuid-exact-1', Title: 'Handbook', TargetURL: 'https://accessible.district.org/hb' },
      { ID: 'doc-2', Title: 'Annual Budget Summary 2026', SourceRelativePath: 'annual_budget_summary_2026.pdf', TargetURL: 'https://accessible.district.org/budget' },
      { ID: 'doc-3', Title: 'Board Meeting Minutes May', SourceRelativePath: 'board_meeting_may.pdf', TargetURL: 'https://accessible.district.org/may' },
      { ID: 'doc-4', Title: 'Totally Unrelated Athletics Roster', SourceRelativePath: 'roster_fall.pdf', TargetURL: 'https://accessible.district.org/roster' },
    ];

    const res = Adapters.matchFinalsiteExportCsv({ manifestRows, finalsiteCsvText });
    expect(res.summary.exactUuidCount).toBe(1);
    expect(res.summary.highConfidenceCount).toBe(1);
    expect(res.summary.ambiguousCount).toBe(1);
    expect(res.summary.unmatchedCount).toBe(1);

    const byId = Object.fromEntries(res.matches.map((m) => [m.docId, m]));
    expect(byId['doc-1'].matchStatus).toBe('EXACT_UUID');
    expect(byId['doc-2'].matchStatus).toBe('HIGH_CONFIDENCE');
    expect(byId['doc-2'].finalsiteUuid).toBe('uuid-fuzz-1');
    // Ambiguous row MUST never auto-claim a match
    expect(byId['doc-3'].matchStatus).toBe('AMBIGUOUS_NEEDS_HUMAN');
    expect(byId['doc-3'].finalsiteUuid).toBe('');
    expect(byId['doc-4'].matchStatus).toBe('UNMATCHED');
    expect(res.replacementCsv).toContain('"EXACT_UUID"');
    expect(res.replacementCsv).toContain('"AMBIGUOUS_NEEDS_HUMAN"');

    // CLI finalsite-match
    const mPath = path.join(dir, 'manifest.csv');
    const ePath = path.join(dir, 'export.csv');
    const outPath = path.join(dir, 'diff.csv');
    fs.writeFileSync(mPath, 'ID,UUID,Title,TargetURL\ndoc-1,uuid-exact-1,Handbook,https://accessible.district.org/hb\n', 'utf8');
    fs.writeFileSync(ePath, finalsiteCsvText, 'utf8');
    const cli = spawnSync(process.execPath, [CLI_PATH, 'finalsite-match', '--manifest', mPath, '--export', ePath, '--out-csv', outPath, '--json'], {
      encoding: 'utf8',
    });
    expect(cli.status).toBe(0);
    const parsed = JSON.parse(cli.stdout);
    expect(parsed.summary.exactUuidCount).toBe(1);
    expect(fs.existsSync(outPath)).toBe(true);
  });

  it('builds plans for all 6 CMS ecosystem adapters with fail-closed gates, SSRF checks & SFTP shell/traversal rejection', () => {
    const approved = { id: 'doc-ok', uuid: 'u-1234', title: 'Public Policy 2026', fileName: 'policy_2026.pdf', sha256: sha256('pdf'), bytes: 1024, qualityGate: 'APPROVED_FOR_PUBLISH' };
    const blockedOcr = { id: 'doc-ocr', title: 'Draft OCR', fileName: 'scan.pdf', qualityGate: 'OCR_DRAFT_NEEDS_PROOFREAD' };
    const blockedQa = { id: 'doc-qa', title: 'Needs QA', fileName: 'qa.pdf', qualityGate: 'NEEDS_HUMAN_QA' };
    const items = [approved, blockedOcr, blockedQa];

    // 1. Apptegy / Thrillshare
    const apptegy = Adapters.buildEcosystemSyncPlan('apptegy', { siteUrl: 'https://district.apptegy.net', organizationId: 'org-1', folderId: 'fld-9', items });
    expect(apptegy.summary.readyCount).toBe(1);
    expect(apptegy.summary.blockedCount).toBe(2);
    expect(apptegy.payloads[0].endpoint).toBe('https://district.apptegy.net/api/documents');
    expect(apptegy.complianceClaim).toBe(false);

    // 2. CivicPlus
    const civic = Adapters.buildEcosystemSyncPlan('civicplus', { siteUrl: 'https://city.civicplus.com', module: 'AgendaCenter', categoryId: 'cat-4', items });
    expect(civic.summary.readyCount).toBe(1);
    expect(civic.payloads[0].endpoint).toContain('/AgendaCenter/UpdateFile/cat-4');

    // 3. Drupal JSON:API
    const drupal = Adapters.buildEcosystemSyncPlan('drupal', { siteUrl: 'https://agency.maine.gov', mediaBundle: 'document', items });
    expect(drupal.summary.readyCount).toBe(1);
    expect(drupal.payloads[0].method).toBe('PATCH');
    expect(drupal.payloads[0].endpoint).toBe('https://agency.maine.gov/jsonapi/media/document/u-1234');

    // 4. Canvas & Blackboard LMS
    const canvas = Adapters.buildEcosystemSyncPlan('canvas', { baseUrl: 'https://school.instructure.com', courseId: 'cs-101', items });
    expect(canvas.payloads[0].endpoint).toBe('https://school.instructure.com/api/v1/courses/cs-101/files');
    const bb = Adapters.buildEcosystemSyncPlan('blackboard', { baseUrl: 'https://bb.maine.edu', courseId: 'BIO202', items });
    expect(bb.payloads[0].endpoint).toBe('https://bb.maine.edu/learn/api/public/v1/courses/BIO202/contents');
    expect(() => Adapters.buildLmsCoursePlan({ platform: 'canvas', baseUrl: 'https://127.0.0.1', courseId: '1', items })).toThrow(/unsafe/i);
    expect(() => Adapters.buildLmsCoursePlan({ platform: 'canvas', baseUrl: 'https://school.instructure.com', courseId: '../admin', items })).toThrow(/courseId/i);

    // 5. SharePoint Graph API
    const sp = Adapters.buildEcosystemSyncPlan('sharepoint', { driveId: 'b!drive12345', folderPath: 'Public/2026', items });
    expect(sp.payloads[0].endpoint).toContain('https://graph.microsoft.com/v1.0/drives/b!drive12345/root:/Public/2026/policy_2026.pdf:/content');
    expect(() => Adapters.buildSharePointGraphPlan({ siteUrl: 'https://evil.example.net', driveId: 'b!drive12345', items })).toThrow(/graph\.microsoft\.com/i);

    // 6. SFTP drop plan (atomic temp-rename + checksums + shell/traversal rejection)
    const sftp = Adapters.buildEcosystemSyncPlan('sftp', { remoteHost: 'sftp.district.org', remoteDir: '/srv/docs', items });
    expect(sftp.sftpBatchCommands).toHaveLength(2);
    expect(sftp.sftpBatchCommands[0]).toMatch(/^put policy_2026\.pdf \/srv\/docs\/\.policy_2026\.pdf\./);
    expect(sftp.sftpBatchCommands[1]).toMatch(/^rename .* \/srv\/docs\/policy_2026\.pdf$/);
    expect(sftp.checksumsSha256).toContain(`${approved.sha256}  policy_2026.pdf`);
    expect(() => Adapters.buildSftpDropPlan({ remoteHost: 'sftp.district.org', remoteDir: '/srv;rm -rf /', items: [approved] })).toThrow(/unsafe/i);
    expect(() => Adapters.buildSftpDropPlan({ remoteHost: 'sftp.district.org', remoteDir: '/srv/$(whoami)', items: [approved] })).toThrow(/unsafe/i);
    expect(() => Adapters.buildSftpDropPlan({ remoteHost: 'sftp.district.org', remoteDir: '/srv/../etc', items: [approved] })).toThrow(/traversal/i);
    expect(() => Adapters.buildSftpDropPlan({ remoteHost: '10.0.0.5', remoteDir: '/srv/docs', items: [approved] })).toThrow(/private/i);
    expect(() => Adapters.buildSftpDropPlan({ remoteHost: 'sftp.district.org', remoteDir: '/srv/docs', items: [{ ...approved, fileName: 'bad`id`.pdf' }] })).toThrow(/fileName/i);

    // Unified registry & CLI dispatch
    expect(Object.keys(Adapters.CMS_ECOSYSTEM_ADAPTERS).sort()).toEqual(['apptegy', 'blackboard', 'canvas', 'civicplus', 'drupal', 'sftp', 'sharepoint']);
    const dir = makeTempDir();
    const itemsPath = path.join(dir, 'items.json');
    fs.writeFileSync(itemsPath, JSON.stringify(items), 'utf8');
    const cli = spawnSync(process.execPath, [CLI_PATH, 'ecosystem-plan', '--platform', 'drupal', '--site', 'https://agency.maine.gov', '--items', itemsPath, '--json'], {
      encoding: 'utf8',
    });
    expect(cli.status).toBe(0);
    const cliJson = JSON.parse(cli.stdout);
    expect(cliJson.platform).toBe('drupal');
    expect(cliJson.summary.readyCount).toBe(1);
    expect(cliJson.summary.blockedCount).toBe(2);
  });
});
