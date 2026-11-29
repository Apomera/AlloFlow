#!/usr/bin/env node
'use strict';

// Read-only audit script (Item 3.4): lists any legacy bug:* keys in the BUG_REPORTS KV namespace
// that do NOT carry a KV expiration timestamp (pre-14-day-retention records).
// Never deletes or mutates anything — prints a plain summary for maintainer review.
//
// Usage:
//   CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... BUG_REPORTS_KV_ID=... node dev-tools/list_legacy_bug_reports.cjs
//   node dev-tools/list_legacy_bug_reports.cjs --dry-run

const accountId = process.env.CLOUDFLARE_ACCOUNT_ID || '';
const namespaceId = process.env.BUG_REPORTS_KV_ID || '';
const apiToken = process.env.CLOUDFLARE_API_TOKEN || '';

async function main() {
  if (process.argv.includes('--dry-run')) {
    console.log('Read-only legacy bug-report KV audit ready. Provide CLOUDFLARE_ACCOUNT_ID, BUG_REPORTS_KV_ID, and CLOUDFLARE_API_TOKEN to list bug:* keys without an expiration.');
    return;
  }
  if (!accountId || !namespaceId || !apiToken) {
    console.error('Missing CLOUDFLARE_ACCOUNT_ID, BUG_REPORTS_KV_ID, or CLOUDFLARE_API_TOKEN. (Read-only script; nothing changed.)');
    process.exit(1);
  }
  let cursor = '';
  let total = 0;
  const legacy = [];
  for (let page = 0; page < 100; page++) {
    const qs = new URLSearchParams({ prefix: 'bug:', limit: '1000' });
    if (cursor) qs.set('cursor', cursor);
    const url = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/storage/kv/namespaces/${encodeURIComponent(namespaceId)}/keys?${qs.toString()}`;
    const res = await fetch(url, { headers: { Authorization: `Bearer ${apiToken}` } });
    if (!res.ok) throw new Error(`Cloudflare KV list failed with HTTP ${res.status}`);
    const body = await res.json();
    const keys = Array.isArray(body.result) ? body.result : [];
    for (const k of keys) {
      total++;
      if (k && !k.expiration) legacy.push({ name: k.name, metadata: k.metadata || null });
    }
    cursor = body.result_info && body.result_info.cursor ? String(body.result_info.cursor) : '';
    if (!cursor) break;
  }
  console.log(`Scanned ${total} bug:* key(s). Legacy non-expiring keys: ${legacy.length}`);
  for (const row of legacy) {
    console.log(`  - ${row.name} (submitted_at: ${row.metadata && row.metadata.submitted_at || 'unknown'})`);
  }
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
