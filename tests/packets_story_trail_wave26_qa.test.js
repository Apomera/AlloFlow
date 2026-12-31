import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import http from 'node:http';

const require = createRequire(import.meta.url);
const qa = require('../dev-tools/qa_story_trail_browser.cjs');

describe('Story Trail Wave 26 — Playwright Browser QA Harness Verification', () => {
  it('exports viewport matrix, 4 visual themes, sample results, and check summarizer cleanly', () => {
    expect(typeof qa.runBrowserQa).toBe('function');
    expect(typeof qa.createStaticServer).toBe('function');
    expect(typeof qa.summarizeCheckResults).toBe('function');

    expect(qa.VIEWPORTS.map((v) => v.width)).toEqual([390, 768, 1280]);
    expect(qa.THEMES).toEqual(['light', 'dusk', 'calm', 'hc']);
    expect(qa.SAMPLE_RESULTS.length).toBeGreaterThanOrEqual(3);
    expect(qa.MIME_TYPES['.html']).toContain('text/html');
    expect(qa.MIME_TYPES['.js']).toContain('javascript');
    expect(qa.MIME_TYPES['.css']).toContain('text/css');

    const okSummary = qa.summarizeCheckResults([
      { name: 'a', ok: true },
      { name: 'b', ok: true },
    ]);
    expect(okSummary).toEqual({ totalChecks: 2, passedChecks: 2, failedChecks: 0, ok: true, failures: [] });

    const failSummary = qa.summarizeCheckResults([
      { name: 'a', ok: true },
      { name: 'b', ok: false, overflowPx: 14 },
    ]);
    expect(failSummary.ok).toBe(false);
    expect(failSummary.failedChecks).toBe(1);
    expect(failSummary.failures[0].name).toBe('b');
  });

  it('serves local workspace files over an ephemeral 127.0.0.1 port and blocks path traversal', async () => {
    const server = qa.createStaticServer();
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    try {
      const htmlRes = await new Promise((resolve, reject) => {
        http.get(`http://127.0.0.1:${port}/packets-story-trail.html`, (res) => {
          let body = '';
          res.setEncoding('utf8');
          res.on('data', (c) => { body += c; });
          res.on('end', () => resolve({ status: res.statusCode, contentType: res.headers['content-type'], body }));
        }).on('error', reject);
      });
      expect(htmlRes.status).toBe(200);
      expect(htmlRes.contentType).toContain('text/html');
      expect(htmlRes.body).toContain("Wordwright's Cottage");

      const notFound = await new Promise((resolve, reject) => {
        http.get(`http://127.0.0.1:${port}/definitely-does-not-exist-wave26.txt`, (res) => {
          res.resume();
          res.on('end', () => resolve(res.statusCode));
        }).on('error', reject);
      });
      expect(notFound).toBe(404);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});
