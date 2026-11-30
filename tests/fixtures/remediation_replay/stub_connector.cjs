#!/usr/bin/env node
'use strict';
// A stand-in for the remediation connector's keyless lane, for testing dev-tools/remediation_replay.cjs
// without a browser. It speaks the same four tools over stdio and asks the requests listed in the JSON
// file named by STUB_SCRIPT: { steps: [[{ kind, prompt, images: [base64] }, ...], ...], promptPageChars }.
// Requests in one step are pending together; the next step starts when all of them are answered.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const script = JSON.parse(fs.readFileSync(process.env.STUB_SCRIPT, 'utf8'));
const pageChars = script.promptPageChars || 1000000;
const nonce = crypto.randomUUID();
const NL = String.fromCharCode(10);
const run = { runId: 'arun-' + crypto.randomUUID(), status: 'idle', step: -1, pending: new Map(), answers: [], seq: 0 };

function openStep() {
  run.step++;
  if (run.step >= script.steps.length) {
    run.status = 'completed';
    run.result = {
      verdict: { level: run.answers.every((text) => /\bok\b/.test(text)) ? 'ready' : 'review' },
      verdictReasons: [], afterScore: 80 + run.answers.length, reviewRequired: false, deliveryStatus: 'complete',
      contentCoverage: { matched: run.answers.length, total: run.answers.length, htmlSha256: crypto.createHash('sha256').update(run.answers.join('|')).digest('hex') },
      files: { accessibleHtml: 'stub-accessible.html' }, modelCallsAnswered: run.answers.length,
    };
    return;
  }
  for (const request of script.steps[run.step]) {
    const requestId = 'mreq-' + nonce + '-' + (++run.seq);
    run.pending.set(requestId, { requestId, kind: request.kind, prompt: request.prompt, images: request.images || [] });
  }
}

const tools = {
  pdf_remediate_agent_start(args) {
    if (!fs.existsSync(args.file_path)) throw new Error('no such file');
    fs.writeFileSync(path.join(process.env.ALLOFLOW_MCP_STATE_DIR, 'stub-start.json'), JSON.stringify(args));
    run.status = 'running';
    openStep();
    return { data: { runId: run.runId, status: run.status } };
  },
  remediation_agent_requests(args) {
    const offset = args.prompt_offset || 0;
    const content = [];
    const pendingRequests = [];
    for (const entry of run.pending.values()) {
      if (args.request_id && entry.requestId !== args.request_id) continue;
      entry.images.forEach((data, index) => {
        if (!args.include_images) return;
        // Like the real lane under its response budget: only the first image comes unasked.
        if (args.image_index === undefined ? index !== 0 : index !== args.image_index) return;
        content.push({ type: 'image', data, mimeType: 'image/jpeg', _meta: { alloflowRequestId: entry.requestId, alloflowImageIndex: index } });
      });
      const end = Math.min(entry.prompt.length, offset + pageChars);
      pendingRequests.push({ requestId: entry.requestId, kind: entry.kind, imageCount: entry.images.length,
        promptNextOffset: end < entry.prompt.length ? end : null, prompt: entry.prompt.slice(offset, end) });
    }
    return { data: { runId: run.runId, status: run.status, pendingRequests, result: run.status === 'completed' ? run.result : undefined }, content };
  },
  remediation_agent_respond_batch(args) {
    for (const response of args.responses) {
      if (!run.pending.has(response.request_id)) throw new Error('No pending request ' + response.request_id);
      run.pending.delete(response.request_id);
      run.answers.push(response.text);
    }
    if (run.status === 'running' && run.pending.size === 0) openStep();
    return tools.remediation_agent_requests({ run_id: args.run_id, include_images: false });
  },
  remediation_agent_cancel() {
    run.status = 'cancelled'; run.pending.clear();
    fs.writeFileSync(path.join(process.env.ALLOFLOW_MCP_STATE_DIR, 'stub-cancelled.txt'), 'cancelled');
    return { data: { ok: true, status: run.status } };
  },
};

let buffer = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  buffer += chunk;
  let at;
  while ((at = buffer.indexOf(NL)) >= 0) {
    const line = buffer.slice(0, at); buffer = buffer.slice(at + 1);
    if (!line.trim()) continue;
    const message = JSON.parse(line);
    if (message.id === undefined) continue;
    let result;
    if (message.method === 'initialize') result = { protocolVersion: '2025-06-18', serverInfo: { name: 'stub-connector', version: '0' }, capabilities: {} };
    else {
      try {
        const out = tools[message.params.name](message.params.arguments || {});
        result = { structuredContent: out.data, content: [{ type: 'text', text: JSON.stringify(out.data) }].concat(out.content || []) };
      } catch (error) {
        result = { isError: true, content: [{ type: 'text', text: JSON.stringify({ error: error.message }) }] };
      }
    }
    process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: message.id, result }) + NL);
  }
});
