import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const REPO_ROOT = path.resolve(__dirname, '..');
const Adapters = require('../desktop/mcp/cms_adapters.cjs');
const CLI_PATH = path.join(REPO_ROOT, 'dev-tools/cms_sync_cli.cjs');

let tmpRoot = '';

beforeEach(() => {
  tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-cms-adapters-'));
});

afterEach(() => {
  fs.rmSync(tmpRoot, { recursive: true, force: true });
});

describe('Wave 23: Bar 2 CMS Integration & Round-Trip Adapters', () => {
  describe('Finalsite Resource Manager adapter (planFinalsiteSync)', () => {
    it('detects and disambiguates all 8 duplicate URL collision pairs instead of silently overwriting', () => {
      const manifestHeaders = 'ID,Title,SourceURL,Bytes,SHA256,PublishReady,QualityGate';
      const finalsiteHeaders = 'ResourceID,Title,URL,Bytes,Folder';
      const manifestLines = [manifestHeaders];
      const finalsiteLines = [finalsiteHeaders];

      // Mirror 8 Diligent Community Agenda-vs-Packet URL pairs sharing one URL each.
      for (let i = 1; i <= 8; i += 1) {
        const sharedUrl = `https://pps.diligent.community/document/meeting-${i}.pdf`;
        manifestLines.push(`doc-${i}a,"Board Meeting ${i} Agenda",${sharedUrl},145000,aaaa${i}111bbbb,YES,APPROVED_FOR_PUBLISH`);
        manifestLines.push(`doc-${i}p,"Board Meeting ${i} Packet",${sharedUrl},4820000,cccc${i}222dddd,YES,APPROVED_FOR_PUBLISH`);
        finalsiteLines.push(`fs-${i},"Board Meeting ${i} Posting",${sharedUrl},4820000,/Board/2026`);
      }

      // One clean approved unique match + one unapproved hold match + one unmatched manifest item.
      manifestLines.push('doc-ok,"2026 Family Handbook",https://www.portlandschools.org/resources/handbook.pdf,320000,11112222aaaa,YES,APPROVED_FOR_PUBLISH');
      finalsiteLines.push('fs-ok,"Family Handbook",https://www.portlandschools.org/resources/handbook.pdf,318000,/Families');
      manifestLines.push('doc-hold,"Draft Calendar",https://www.portlandschools.org/resources/calendar.pdf,90000,33334444bbbb,NO,NEEDS_HUMAN_QA');
      finalsiteLines.push('fs-hold,"Calendar",https://www.portlandschools.org/resources/calendar.pdf,90000,/Calendars');
      manifestLines.push('doc-missing,"New Notice",https://www.portlandschools.org/resources/new-notice.pdf,50000,55556666cccc,YES,APPROVED_FOR_PUBLISH');
      finalsiteLines.push('fs-extra,"Legacy Flyer",https://www.portlandschools.org/resources/legacy.pdf,20000,/Archive');

      const plan = Adapters.planFinalsiteSync({
        manifestCsv: manifestLines.join('\r\n'),
        finalsiteCsv: finalsiteLines.join('\r\n'),
        allowedHosts: ['pps.diligent.community', '*.portlandschools.org'],
        remediatedBaseUrl: 'https://accessible.portlandschools.org/docs',
      });

      expect(plan.mode).toBe('dry-run');
      expect(plan.applied).toBe(false);
      expect(plan.liveRequestSent).toBe(false);
      expect(plan.summary.duplicateConflictGroups).toBe(8);
      expect(plan.summary.duplicateConflictCount).toBe(16);
      expect(plan.summary.replaceReadyCount).toBe(1);
      expect(plan.summary.holdNotApprovedCount).toBe(1);
      expect(plan.summary.unmatchedManifestCount).toBe(1);
      expect(plan.summary.unmatchedFinalsiteCount).toBe(1);

      for (const group of plan.duplicateConflicts) {
        expect(group.requiresHumanDisambiguation).toBe(true);
        const agendaHint = group.disambiguationHints.find((h) => h.inferredKind === 'agenda');
        const packetHint = group.disambiguationHints.find((h) => h.inferredKind === 'packet');
        expect(agendaHint).toBeTruthy();
        expect(packetHint).toBeTruthy();
        expect(agendaHint.sizeRank).toBe('smallest_in_group');
        expect(packetHint.sizeRank).toBe('largest_in_group');
        expect(agendaHint.suggestedSlug).not.toBe(packetHint.suggestedSlug);
      }

      const replaceItem = plan.actions.find((a) => a.docId === 'doc-ok');
      expect(replaceItem.action).toBe('REPLACE_READY');
      expect(replaceItem.proposedReplacementUrl).toBe('https://accessible.portlandschools.org/docs/2026-family-handbook');
      expect(plan.planCsv).toContain('"https://accessible.portlandschools.org/docs/2026-family-handbook"');
      const holdItem = plan.actions.find((a) => a.docId === 'doc-hold');
      expect(holdItem.action).toBe('HOLD_NOT_APPROVED');
      expect(holdItem.proposedReplacementUrl).toBe('');
    });

    it('detects Finalsite-side duplicate URL collisions', () => {
      const plan = Adapters.planFinalsiteSync({
        manifestRows: [],
        finalsiteRows: [
          { ResourceID: 'fs-1', Title: 'Agenda PDF', URL: 'https://example.org/shared.pdf', Bytes: 1200 },
          { ResourceID: 'fs-2', Title: 'Packet PDF', URL: 'https://example.org/shared.pdf', Bytes: 9800 },
        ],
      });
      expect(plan.summary.duplicateConflictGroups).toBe(1);
      expect(plan.duplicateConflicts[0].reason).toBe('multiple_finalsite_resources_share_url');
      expect(plan.duplicateConflicts[0].finalsiteCount).toBe(2);
    });

    it('rejects non-HTTPS, forbidden protocols, SSRF private/loopback IPs, creds, ports, and off-allowlist hosts', () => {
      const badUrls = [
        'http://example.org/a.pdf',
        'file:///etc/passwd',
        'javascript:alert(1)',
        'data:text/html,<script>alert(1)</script>',
        'https://localhost/doc.pdf',
        'https://intranet/doc.pdf',
        'https://127.0.0.1/doc.pdf',
        'https://10.0.0.5/doc.pdf',
        'https://172.16.4.2/doc.pdf',
        'https://192.168.1.10/doc.pdf',
        'https://169.254.169.254/latest/meta-data/',
        'https://[::1]/doc.pdf',
        'https://[::ffff:127.0.0.1]/doc.pdf',
        'https://[::ffff:0:7f00:1]/doc.pdf',
        'https://[64:ff9b:1::1]/doc.pdf',
        'https://[fc00::1]/doc.pdf',
        'https://[fe80::1]/doc.pdf',
        'https://[fec0::1]/doc.pdf',
        'https://user:pass@example.org/doc.pdf',
        'https://example.org:8443/doc.pdf',
        'https://evil.example.net/doc.pdf',
      ];
      const manifestRows = badUrls.map((url, idx) => ({
        ID: `bad-${idx}`,
        Title: `Bad ${idx}`,
        SourceURL: url,
        PublishReady: 'YES',
        QualityGate: 'APPROVED_FOR_PUBLISH',
      }));
      const plan = Adapters.planFinalsiteSync({
        manifestRows,
        finalsiteRows: [],
        allowedHosts: ['example.org'],
      });
      expect(plan.summary.blockedInvalidUrlCount).toBe(badUrls.length);
      expect(plan.summary.replaceReadyCount).toBe(0);
      expect(plan.rejectedUrls.length).toBe(badUrls.length);
    });

    it('escapes formula injection in output CSV and guards __proto__ CSV headers', () => {
      const maliciousCsv = [
        'ID,Title,SourceURL,PublishReady,QualityGate,__proto__,constructor',
        '=CMD("calc"),"  +1+1 Budget",https://example.org/b.pdf,YES,APPROVED_FOR_PUBLISH,polluted,polluted',
        '"\t@SUM(A1:A2)","-2 Negative",https://example.org/c.pdf,YES,APPROVED_FOR_PUBLISH,x,y',
      ].join('\r\n');

      const parsed = Adapters.parseCsv(maliciousCsv);
      expect(({}).polluted).toBeUndefined();
      expect(parsed.rows[0].__proto__).toBe(Object.prototype);

      // Verify direct csvEscape preserves and neutralizes leading spaces, tabs, and CR.
      expect(Adapters.csvEscape('  +1+1 Budget')).toBe(`"'  +1+1 Budget"`);
      expect(Adapters.csvEscape('\t@SUM(A1:A2)')).toBe(`"'\t@SUM(A1:A2)"`);
      expect(Adapters.csvEscape('\r=1+1')).toBe(`"'\n=1+1"`);
      expect(Adapters.csvEscape('-2 Negative')).toBe(`"'-2 Negative"`);

      const plan = Adapters.planFinalsiteSync({
        manifestCsv: maliciousCsv,
        finalsiteRows: [
          { ResourceID: 'fs-b', Title: 'Budget', URL: 'https://example.org/b.pdf', Bytes: 100 },
        ],
      });
      expect(plan.planCsv).toContain(`"'=CMD(""calc"")"`);
      expect(plan.planCsv).toContain(`"'+1+1 Budget"`);
      expect(plan.planCsv).toContain(`"'@SUM(A1:A2)"`);
      expect(plan.planCsv).toContain(`"'-2 Negative"`);
    });

    it('supports v9 FINALSITE_UPLOAD_MANIFEST.csv rows via MatchedLiveURL without colliding blank-URL Packets', () => {
      const v9ManifestCsv = [
        'DocSlug,Title,MatchedLiveURL,SharedMeetingPortalURL,MatchStatus,PublishReady,QualityGate,Bytes',
        '803_dec15_agenda,"Dec 15 Board Agenda",https://pps.diligent.community/document/dec15.pdf,,MATCHED_MEETING_AGENDA,YES,APPROVED_FOR_PUBLISH,120000',
        '804_dec15_packet,"Dec 15 Board Packet",,https://pps.diligent.community/document/dec15.pdf,NEEDS_DIRECT_PACKET_URL_FROM_MEETING_PORTAL,YES,APPROVED_FOR_PUBLISH,4500000',
      ].join('\r\n');
      const finalsiteCsv = [
        'ResourceID,Title,URL,Bytes',
        'fs-803,"Dec 15 Meeting",https://pps.diligent.community/document/dec15.pdf,120000',
      ].join('\r\n');

      const plan = Adapters.planFinalsiteSync({
        manifestCsv: v9ManifestCsv,
        finalsiteCsv,
        allowedHosts: ['pps.diligent.community', '*.portlandschools.org'],
        remediatedBaseUrl: 'https://accessible.portlandschools.org/docs',
      });

      expect(plan.summary.duplicateConflictGroups).toBe(0);
      expect(plan.summary.replaceReadyCount).toBe(1);
      expect(plan.summary.blockedInvalidUrlCount).toBe(1);
      const agenda = plan.actions.find((a) => a.docId === '803_dec15_agenda');
      expect(agenda.action).toBe('REPLACE_READY');
      expect(agenda.sourceUrl).toBe('https://pps.diligent.community/document/dec15.pdf');
      expect(agenda.proposedReplacementUrl).toBe('https://accessible.portlandschools.org/docs/803-dec15-agenda');
      const packet = plan.actions.find((a) => a.docId === '804_dec15_packet');
      expect(packet.validationReason).toBe('MISSING_SOURCE_URL');
    });

    it('blocks OCR_DRAFT_NEEDS_PROOFREAD fail-closed across Finalsite, WordPress, and Static Hub adapters', () => {
      const fsPlan = Adapters.planFinalsiteSync({
        manifestRows: [
          { DocSlug: '663_mou', Title: 'PEA MOU', MatchedLiveURL: 'https://example.org/663.pdf', PublishReady: 'YES', QualityGate: 'OCR_DRAFT_NEEDS_PROOFREAD' },
        ],
        finalsiteRows: [
          { ResourceID: 'fs-663', Title: 'PEA MOU', URL: 'https://example.org/663.pdf', Bytes: 12000 },
        ],
      });
      expect(fsPlan.summary.replaceReadyCount).toBe(0);
      expect(fsPlan.summary.holdNotApprovedCount).toBe(1);
      expect(fsPlan.actions[0].action).toBe('HOLD_NOT_APPROVED');

      const wpPlan = Adapters.planWordPressSync({
        siteUrl: 'https://example.org',
        items: [{ id: '663_mou', title: 'PEA MOU', fileName: '663.pdf', qualityGate: 'OCR_DRAFT_NEEDS_PROOFREAD' }],
      });
      expect(wpPlan.summary.mediaPayloadCount).toBe(0);
      expect(wpPlan.blockedItems[0].reason).toBe('QUALITY_GATE_OCR_DRAFT_NEEDS_PROOFREAD');

      const hubPlan = Adapters.planStaticHubDeploy({
        files: [{ id: '663_mou', title: 'PEA MOU', slug: '663-mou', bytes: 12000, qualityGate: 'OCR_DRAFT_NEEDS_PROOFREAD' }],
      });
      expect(hubPlan.summary.deployableCount).toBe(0);
      expect(hubPlan.blockedFiles[0].reason).toBe('QUALITY_GATE_BLOCKED');
    });

    it('fails closed on apply: true with or without credentials', () => {
      expect(() => Adapters.planFinalsiteSync({ apply: true, env: {} })).toThrow(/missing FINALSITE_BASE_URL/i);
      expect(() => Adapters.planFinalsiteSync({
        apply: true,
        env: { FINALSITE_BASE_URL: 'https://cms.example.org', FINALSITE_API_KEY: 'secret-key' },
      })).toThrow(/not enabled/i);
    });
  });

  describe('WordPress REST Media/Posts adapter (planWordPressSync)', () => {
    it('builds dry-run media upload + post rewrite payloads, preserves alt text, and flags stale links', () => {
      const plan = Adapters.planWordPressSync({
        siteUrl: 'https://town.example.org',
        items: [
          {
            id: 'img-1',
            title: '2026 Budget Summary Chart',
            fileName: 'budget-chart.png',
            altText: 'Bar chart showing 2026 FY departmental budget allocations',
            oldUrl: 'https://town.example.org/wp-content/uploads/old-chart.png',
            newUrl: 'https://town.example.org/wp-content/uploads/2026-budget-chart.png',
            sha256: 'abc123def456',
            bytes: 42000,
          },
          {
            id: 'doc-stale',
            title: 'Annual Water Report',
            fileName: 'water.pdf',
            oldUrl: 'https://town.example.org/wp-content/uploads/water-old.pdf',
            expectedSourceHtmlSha256: 'sha-new',
            artifactSourceHtmlSha256: 'sha-old',
          },
        ],
        posts: [
          {
            id: 42,
            title: 'Budget Update',
            content: '<p><img src="https://town.example.org/wp-content/uploads/old-chart.png" alt="Existing chart alt"></p>' +
              '<p><a href="https://town.example.org/wp-content/uploads/water-old.pdf">Water PDF</a></p>' +
              '<p><img src="http://town.example.org/wp-content/uploads/insecure.png" alt="Old"></p>',
          },
        ],
      });

      expect(plan.mode).toBe('dry-run');
      expect(plan.httpPermitted).toBe(false);
      expect(plan.liveRequestSent).toBe(false);
      expect(plan.summary.mediaPayloadCount).toBe(1);
      expect(plan.summary.postRewriteCount).toBe(1);
      expect(plan.summary.blockedItemCount).toBe(1);

      const media = plan.mediaPayloads[0];
      expect(media.endpoint).toBe('https://town.example.org/wp-json/wp/v2/media');
      expect(media.body.alt_text).toBe('Bar chart showing 2026 FY departmental budget allocations');
      expect(media.body.meta.alloflow_needs_human_review).toBe(true);
      expect(media.body.meta.alloflow_compliance_claim).toBe(false);

      const post = plan.postRewritePayloads[0];
      expect(post.endpoint).toBe('https://town.example.org/wp-json/wp/v2/posts/42');
      expect(post.body.content).toContain('src="https://town.example.org/wp-content/uploads/2026-budget-chart.png"');
      expect(post.body.content).toContain('alt="Existing chart alt"');
      // Stale media URL must NOT be rewritten.
      expect(post.body.content).toContain('water-old.pdf');
      expect(post.staleLinksSkipped.some((s) => s.url.includes('water-old.pdf'))).toBe(true);
      expect(post.insecureMediaLinksFound).toContain('http://town.example.org/wp-content/uploads/insecure.png');
    });

    it('refuses apply: true without credentials or on non-HTTPS / private hosts, and never echoes secrets', () => {
      const secret = 'wp-app-pass-super-secret-xyz';
      expect(() => Adapters.planWordPressSync({
        siteUrl: 'https://town.example.org',
        apply: true,
        env: {},
      })).toThrow(/missing explicit credentials/i);

      for (const badHost of ['http://town.example.org', 'https://127.0.0.1', 'https://192.168.0.5', 'https://[::ffff:10.0.0.1]', 'file:///tmp/wp']) {
        expect(() => Adapters.planWordPressSync({
          siteUrl: badHost,
          apply: true,
          env: { WP_USERNAME: 'editor', WP_APP_PASSWORD: secret },
        })).toThrow(/unsafe siteUrl/i);
      }

      const okPlan = Adapters.planWordPressSync({
        siteUrl: 'https://town.example.org',
        apply: true,
        env: { WP_USERNAME: 'editor', WP_APP_PASSWORD: secret },
        items: [],
      });
      expect(okPlan.httpPermitted).toBe(true);
      expect(okPlan.liveRequestSent).toBe(false);
      expect(okPlan.authScheme).toBe('Basic');
      expect(JSON.stringify(okPlan)).not.toContain(secret);
    });

    it('HTML-escapes single-quoted attributes and avoids $-pattern replacement corruption', () => {
      const plan = Adapters.planWordPressSync({
        siteUrl: 'https://town.example.org',
        items: [
          {
            id: 'quote-1',
            title: 'Quote test',
            fileName: 'q.png',
            altText: 'Total $& and $$ savings',
            oldUrl: 'https://town.example.org/wp-content/uploads/q-old.png',
            newUrl: "https://town.example.org/wp-content/uploads/q'new$&.png",
          },
        ],
        posts: [
          {
            id: 77,
            title: 'Post',
            content: `<p><img src='https://town.example.org/wp-content/uploads/q-old.png' alt=''></p><p><a href='https://town.example.org/wp-content/uploads/q-old.png'>Link</a></p>`,
          },
        ],
      });
      const content = plan.postRewritePayloads[0].body.content;
      expect(content).toContain("src='https://town.example.org/wp-content/uploads/q&#39;new$&amp;.png'");
      expect(content).toContain("href='https://town.example.org/wp-content/uploads/q&#39;new$&amp;.png'");
      expect(content).toContain('alt="Total $&amp; and $$ savings"');
    });
  });

  describe('Squarespace / Cloudflare Pages Static Hub adapter (planStaticHubDeploy)', () => {
    it('enforces the exact 25 MiB Cloudflare per-file cap and draftMode noindex/nofollow + robots.txt', () => {
      const cap = Adapters.CLOUDFLARE_MAX_FILE_BYTES;
      expect(cap).toBe(25 * 1024 * 1024);

      const plan = Adapters.planStaticHubDeploy({
        platform: 'cloudflare-pages',
        baseUrl: 'https://docs.example.org',
        // Omit draftMode to verify fail-closed default is true.
        files: [
          { id: 'f1', title: 'Exact Cap PDF', slug: 'handbook', targetPath: '/docs/handbook.pdf', legacyPath: '/old/handbook.pdf', bytes: cap },
          { id: 'f2', title: 'Oversized Packet', slug: 'big-packet', targetPath: '/docs/big.pdf', legacyPath: '/old/big.pdf', bytes: cap + 1 },
          { id: 'f3', title: 'Duplicate Slug Doc', slug: 'handbook', legacyPath: '/old/handbook-2.pdf', bytes: 1024, sha256: 'deadbeef00' },
          { id: 'f4', title: 'Gated Scan', slug: 'scan', bytes: 1024, qualityGate: 'OCR_PENDING' },
          { id: 'f5', title: 'Bad Redirect', slug: 'redir', bytes: 1024, legacyPath: '/ok\r\nEvil: true' },
          { id: 'f6', title: 'Stale Doc', slug: 'stale', bytes: 1024, hasStaleArtifacts: true },
          { id: 'f7', title: 'Needs Reapproval', slug: 'reapprove', bytes: 1024, legalApprovalStatus: 'NEEDS_RE_APPROVAL' },
          { id: 'f8', title: 'Traversal Redirect', slug: 'trav', bytes: 1024, legacyUrl: 'https://docs.example.org/a/../b' },
          { id: 'f9', title: 'Encoded Traversal Redirect', slug: 'enc', bytes: 1024, legacyPath: '/a/%2e%2e/secret' },
          { id: 'f10', title: 'Drive Relative', slug: 'drv', bytes: 1024, legacyPath: 'C:secret.pdf' },
        ],
      });

      expect(plan.draftMode).toBe(true);
      expect(plan.indexable).toBe(false);
      expect(plan.robotsMetaContent).toContain('noindex, nofollow');
      expect(plan.robotsTxt).toContain('Disallow: /');
      expect(plan.headersFile).toContain('X-Robots-Tag: noindex, nofollow');
      expect(plan.summary.deployableCount).toBe(6);
      expect(plan.summary.oversizedCount).toBe(1);
      expect(plan.summary.slugCollisionsResolved).toBe(1);
      expect(plan.summary.rejectedRedirectCount).toBe(4);
      expect(plan.blockedFiles.find((b) => b.id === 'f6').reason).toBe('STALE_OR_NEEDS_RE_APPROVAL');
      expect(plan.blockedFiles.find((b) => b.id === 'f7').reason).toBe('STALE_OR_NEEDS_RE_APPROVAL');
      expect(() => Adapters.planStaticHubDeploy({ apply: true, files: [], env: {} })).toThrow(/missing deployment credentials/i);
      expect(() => Adapters.planStaticHubDeploy({ apply: true, files: [], env: { CLOUDFLARE_API_TOKEN: 'tok' } })).toThrow(/not enabled/i);

      const oversized = plan.blockedFiles.find((b) => b.id === 'f2');
      expect(oversized.reason).toBe('OVERSIZED_EXCEEDS_25_MIB');
      expect(oversized.excessBytes).toBe(1);
      expect(plan.redirectsContent).toContain('/old/handbook.pdf /docs/handbook.pdf 302');
      expect(plan.redirectsContent).not.toContain('/old/big.pdf');
      expect(plan.redirectsContent).not.toContain('Evil:');
    });

    it('supports production indexing when draftMode: false and Squarespace mapping output', () => {
      const plan = Adapters.planStaticHubDeploy({
        platform: 'squarespace',
        draftMode: false,
        files: [
          { id: 'sq-1', title: 'Policy', slug: 'policy', targetPath: '/docs/policy.html', legacyUrl: 'https://example.org/old-policy', bytes: 4096 },
        ],
      });
      expect(plan.draftMode).toBe(false);
      expect(plan.indexable).toBe(true);
      expect(plan.robotsMetaContent).toBe('index, follow');
      expect(plan.robotsTxt).toBe('User-agent: *\nAllow: /\n');
      expect(plan.headersFile).not.toContain('noindex');
      expect(plan.squarespaceMappings).toEqual(['/old-policy -> /docs/policy.html 301']);
    });
  });

  describe('Google Drive / Docs Intake adapter (normalizeDriveIntakeItem)', () => {
    it('normalizes allow-listed Docs, Sheets, Slides, and Drive URLs deterministically with provenance and zero scraping', () => {
      const docId = '1aBcDeFgHiJkLmNoPqRsTuVwXyZ_012345';
      const doc = Adapters.normalizeDriveIntakeItem(
        `https://docs.google.com/a/portlandschools.org/document/u/0/d/${docId}/edit?usp=sharing&ouid=999`,
        { title: 'Board Agenda', requestedBy: 'Staff', purpose: 'Day-2 intake', containsStudentRecords: true }
      );
      expect(doc.kind).toBe('document');
      expect(doc.exportExt).toBe('.docx');
      expect(doc.exportUrl).toBe(`https://docs.google.com/document/d/${docId}/export?format=docx`);
      expect(doc.canonicalShareUrl).toBe(`https://docs.google.com/document/d/${docId}/view`);
      expect(doc.networkCallMade).toBe(false);
      expect(doc.scrapingAttempted).toBe(false);
      expect(doc.fetchMode).toBe('plan_only_no_scrape');
      expect(doc.provenance.sourceSystem).toBe('google_workspace');
      expect(doc.provenance.handlingWarning).toBe('FERPA_RESTRICTED_MANUAL_EXPORT_REQUIRED');
      expect(doc.provenance.needsHumanReview).toBe(true);
      expect(doc.provenance.complianceClaim).toBe(false);

      const sheet = Adapters.normalizeDriveIntakeItem(`https://docs.google.com/spreadsheets/d/${docId}/edit`);
      expect(sheet.exportExt).toBe('.pdf');
      expect(sheet.alternateExports[0].ext).toBe('.xlsx');

      const slide = Adapters.normalizeDriveIntakeItem(`https://docs.google.com/presentation/d/${docId}/edit`);
      expect(slide.exportExt).toBe('.pdf');
      expect(slide.alternateExports[0].ext).toBe('.pptx');

      const driveFile = Adapters.normalizeDriveIntakeItem(`https://drive.google.com/open?id=${docId}`);
      expect(driveFile.kind).toBe('drive_file');
      expect(driveFile.exportExt).toBe('.pdf');
      expect(driveFile.contentTypeSniffRequired).toBe(true);
    });

    it('rejects disallowed hosts, non-HTTPS, credentials, ports, traversal, and malformed IDs', () => {
      const id = '1aBcDeFgHiJkLmNoPqRsTuVwXyZ_012345';
      const invalid = [
        `http://docs.google.com/document/d/${id}/edit`,
        `https://evil-docs.google.com/document/d/${id}/edit`,
        `https://docs.google.com.evil.com/document/d/${id}/edit`,
        `https://drive.usercontent.google.com/uc?id=${id}`,
        `https://user:pass@docs.google.com/document/d/${id}/edit`,
        `https://docs.google.com:8443/document/d/${id}/edit`,
        'https://docs.google.com/document/d/short/edit',
        `https://docs.google.com/document/d/${id}/../secret`,
        `https://docs.google.com/document/d/${id}/%2e%2e/secret`,
        'file:///etc/passwd',
        'file:/etc/passwd',
        'javascript:alert(1)',
      ];
      for (const bad of invalid) {
        expect(() => Adapters.normalizeDriveIntakeItem(bad)).toThrow();
      }
    });
  });

  describe('CLI (dev-tools/cms_sync_cli.cjs)', () => {
    it('supports --help, dry-run JSON commands, formula-safe --out-csv, and fail-closed --apply refusal', () => {
      const helpOut = execFileSync(process.execPath, [CLI_PATH, '--help'], { encoding: 'utf8' });
      expect(helpOut).toContain('finalsite');
      expect(helpOut).toContain('wordpress');
      expect(helpOut).toContain('static-hub');
      expect(helpOut).toContain('drive-plan');

      const manifestPath = path.join(tmpRoot, 'manifest.csv');
      const exportPath = path.join(tmpRoot, 'finalsite.csv');
      const outCsvPath = path.join(tmpRoot, 'plan.csv');
      fs.writeFileSync(manifestPath, 'ID,Title,SourceURL,Bytes,PublishReady,QualityGate\nd1,=Agenda,https://example.org/m.pdf,100,YES,APPROVED_FOR_PUBLISH\nd2,Packet,https://example.org/m.pdf,5000,YES,APPROVED_FOR_PUBLISH\n', 'utf8');
      fs.writeFileSync(exportPath, 'ResourceID,Title,URL,Bytes\nfs1,Meeting,https://example.org/m.pdf,5000\n', 'utf8');

      const fsJson = JSON.parse(execFileSync(process.execPath, [
        CLI_PATH, 'finalsite', '--manifest', manifestPath, '--export', exportPath, '--out-csv', outCsvPath, '--json',
      ], { encoding: 'utf8' }));
      expect(fsJson.ok).toBe(true);
      expect(fsJson.summary.duplicateConflictGroups).toBe(1);
      expect(fs.readFileSync(outCsvPath, 'utf8')).toContain(`"'=Agenda"`);

      // Fail-closed --apply refusal on finalsite and wordpress without creds.
      const fsApply = spawnSync(process.execPath, [CLI_PATH, 'finalsite', '--apply', '--json'], { encoding: 'utf8', env: { ...process.env, FINALSITE_BASE_URL: '', FINALSITE_API_KEY: '' } });
      expect(fsApply.status).not.toBe(0);

      const wpApply = spawnSync(process.execPath, [CLI_PATH, 'wordpress', '--site', 'https://town.example.org', '--apply', '--json'], { encoding: 'utf8', env: { ...process.env, WP_BEARER_TOKEN: '', WP_USERNAME: '', WP_APP_PASSWORD: '' } });
      expect(wpApply.status).not.toBe(0);

      // Fail-closed SSRF refusal on wordpress even with creds present.
      const wpSsrf = spawnSync(process.execPath, [CLI_PATH, 'wordpress', '--site', 'http://127.0.0.1', '--apply', '--json'], { encoding: 'utf8', env: { ...process.env, WP_BEARER_TOKEN: 'dummy-token' } });
      expect(wpSsrf.status).not.toBe(0);

      const filesPath = path.join(tmpRoot, 'files.json');
      fs.writeFileSync(filesPath, JSON.stringify([{ id: 'big', title: 'Big', bytes: Adapters.CLOUDFLARE_MAX_FILE_BYTES + 5 }]), 'utf8');
      const hubJson = JSON.parse(execFileSync(process.execPath, [CLI_PATH, 'static-hub', '--files', filesPath, '--json'], { encoding: 'utf8' }));
      expect(hubJson.draftMode).toBe(true);
      expect(hubJson.summary.oversizedCount).toBe(1);

      const docId = '1aBcDeFgHiJkLmNoPqRsTuVwXyZ_012345';
      const drvJson = JSON.parse(execFileSync(process.execPath, [CLI_PATH, 'drive-plan', '--url', `https://docs.google.com/document/d/${docId}/edit`, '--json'], { encoding: 'utf8' }));
      expect(drvJson.exportExt).toBe('.docx');
      expect(drvJson.networkCallMade).toBe(false);

      const drvBad = spawnSync(process.execPath, [CLI_PATH, 'drive-plan', '--url', `https://evil.example.org/document/d/${docId}/edit`, '--json'], { encoding: 'utf8' });
      expect(drvBad.status).not.toBe(0);

      const fileUriBad = spawnSync(process.execPath, [CLI_PATH, 'finalsite', '--manifest', 'file:/etc/passwd', '--export', exportPath, '--json'], { encoding: 'utf8' });
      expect(fileUriBad.status).not.toBe(0);
    });
  });
});
