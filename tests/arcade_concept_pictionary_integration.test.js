import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

const read = file => readFileSync(file, 'utf8');
const hosts = ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx'];
// deploy.sh's accepted Git pin, verified against the exact committed module bytes.
// Re-pinned 2026-12-26: commit 0217ae6bad holds the current allohaven_module.js bytes
// (updated in fb71b713b7; prior 4f86b24e85 pin retained in verifiedHavenPins).
const publishedHaven = {
  commit: '0217ae6bada3fcbb6f7f46b870e562b581e24055',
  pin: '0217ae6bada3fcbb6f7f46b870e562b581e24055',
  sha256: '4d874080e983fa255ff7830acf1791bde2ab1f2c0411df7b16a3811779a68225',
};
// The plugin is pinned by content: the first 10 hex of the exact Git LF asset's sha256.
const publishedPlugin = {
  pin: 'e40b16dabc',
  canonicalSha256: 'e40b16dabc30e9742bcc5c50c5621b02c6de01550590317fc845588f82d8d1c2',
};
// Every deploy re-pins the CDN refs to its own commit (deploy.sh step 6). Pins verified against the
// committed module bytes, so a shallow CI checkout that lacks the commit can still check them.
const verifiedHavenPins = [
  // f7879418fa7cb45fb207bbaa74d790bc4acba78e contains these exact Git bytes;
  // the PR's shallow checkout need not contain that earlier deploy commit.
  { pin: 'f7879418fa', sha256: '8961f5c6d47618d8ef09bd5b0e50de1b6a47168b35e8446e269db09737fc9293' },
  { pin: 'a1ef1941860b6ec773f0dca21590ad9434cf2620', sha256: '7185e283cf7649a48730fcaf08f2257663407838c852a72a55cdb53346dbeedb' },
  { pin: '4f86b24e85e15ecebc0674b9c4b9ceff06f12c4b', sha256: '44c17099193a6c96796a1aa3ebf098ea847ab83708e92d61ee2b7853bd2d7877' },
  { pin: publishedHaven.pin, sha256: publishedHaven.sha256 },
  { pin: '4a23d7b91', sha256: '8961f5c6d47618d8ef09bd5b0e50de1b6a47168b35e8446e269db09737fc9293' }, // deploy 2026-10-16
];
function committedHavenHash(pin) {
  if (!/^[0-9a-f]{7,40}$/.test(String(pin || ''))) return null;
  try {
    const bytes = execFileSync('git', ['show', pin + ':allohaven_module.js'], { maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
    return createHash('sha256').update(bytes).digest('hex');
  } catch (_) { return null; }
}
function matchesHavenPin(pin, bytes) {
  const hash = createHash('sha256').update(bytes).digest('hex');
  return pin === hash.slice(0, 10)
    || verifiedHavenPins.some((entry) => entry.pin === pin && entry.sha256 === hash)
    // A later deploy's commit pin: accept it only when that commit holds these exact bytes.
    || committedHavenHash(pin) === hash;
}
function matchesPluginPin(pin, bytes) {
  const lf = bytes.toString('utf8').replace(/\r\n/g, '\n');
  const canonicalHash = createHash('sha256').update(lf).digest('hex');
  return [bytes, lf, lf.replace(/\n/g, '\r\n')].some(source =>
    createHash('sha256').update(source).digest('hex').slice(0, 10) === pin)
    || (pin === publishedPlugin.pin && canonicalHash === publishedPlugin.canonicalSha256);
}

describe('Pictionary production integration', () => {
  it('ships the same solo plugin and arcade provider context in desktop mirrors', () => {
    for (const file of ['arcade_mode_concept_pictionary.js', 'allohaven_module.js']) {
      expect(read('desktop/web-app/public/' + file)).toBe(read(file));
    }
  });

  it('passes vision through each host and arcade context while honoring student AI privacy', () => {
    expect(read('allohaven_module.js')).toContain('callGeminiVision: props.callGeminiVision || null');
    for (const file of hosts) {
      const text = read(file), start = text.indexOf('{(AlloHaven) => React.createElement(AlloHaven, {');
      expect(start, file).toBeGreaterThan(-1);
      const expression = text.slice(start, start + 1200).match(/callGeminiVision:\s*\(([^)]+)\)/)?.[1];
      expect(expression, file).toBeTruthy();
      const configuredVision = () => 'vision';
      const provider = new Function('studentAiFeaturesHidden', 'callGeminiVision', 'return (' + expression + ');');
      expect(provider(false, configuredVision), file).toBe(configuredVision);
      expect(provider(true, configuredVision), file).toBeNull();
    }
  });

  it('binds plugins and the arcade loader to content or byte-verified release pins, retaining retries', () => {
    const pluginBytes = readFileSync('arcade_mode_concept_pictionary.js');
    const havenBytes = readFileSync('allohaven_module.js'), havenPins = [], pluginPins = [];
    for (const file of hosts) {
      const text = read(file);
      const pluginPin = text.match(/mod === 'arcade_mode_concept_pictionary\.js' \? '([0-9a-f]+)' : pluginCdnVersion/)?.[1];
      expect(matchesPluginPin(pluginPin, pluginBytes), file).toBe(true);
      pluginPins.push(pluginPin);
      expect(text.includes("var requestedPluginUrl = pluginCdnBase + mod + '?v=' + modeVersion + retrySuffix"), file).toBe(true);
      expect(text, file).toContain('__alloBrowserDelivery.configureScript(s, requestedPluginUrl)');
      const pin = text.match(/allohaven_module\.js\?v=([0-9a-f]+)/)?.[1];
      expect(matchesHavenPin(pin, havenBytes), file).toBe(true);
      havenPins.push(pin);
    }
    expect(new Set(havenPins).size).toBe(1);
    expect(new Set(pluginPins).size).toBe(1);
  });

  it('binds the plugin pin across Git LF and deployed CRLF bytes without accepting content changes', () => {
    const lf = read('arcade_mode_concept_pictionary.js').replace(/\r\n/g, '\n');
    const crlf = lf.replace(/\n/g, '\r\n');
    for (const published of [lf, crlf]) {
      const pin = createHash('sha256').update(published).digest('hex').slice(0, 10);
      expect(matchesPluginPin(pin, Buffer.from(lf))).toBe(true);
      expect(matchesPluginPin(pin, Buffer.from(crlf))).toBe(true);
      expect(matchesPluginPin(pin, Buffer.from(lf + '\n// changed'))).toBe(false);
    }
    expect(matchesPluginPin('0000000000', Buffer.from(lf))).toBe(false);
    expect(createHash('sha256').update(lf).digest('hex')).toBe(publishedPlugin.canonicalSha256);
    expect(matchesPluginPin(publishedPlugin.pin, Buffer.from(lf))).toBe(true);
    expect(matchesPluginPin(publishedPlugin.pin, Buffer.from(crlf))).toBe(true);
    expect(matchesPluginPin(publishedPlugin.pin, Buffer.from(lf + '\n// changed'))).toBe(false);
  });

  it('rejects wrong release pins or modified module bytes under the accepted Git pin', () => {
    const bytes = readFileSync('allohaven_module.js');
    expect(publishedHaven.commit.startsWith(publishedHaven.pin)).toBe(true);
    expect(matchesHavenPin(publishedHaven.pin, bytes)).toBe(true);
    expect(matchesHavenPin('000000000', bytes)).toBe(false);
    expect(matchesHavenPin(publishedHaven.pin, Buffer.concat([bytes, Buffer.from('\n// changed')]))).toBe(false);
    for (const entry of verifiedHavenPins) {
      expect(matchesHavenPin(entry.pin, Buffer.concat([bytes, Buffer.from('\n// changed')]))).toBe(false);
    }
    // A real commit whose module bytes differ (the one that added the module) is refused.
    expect(matchesHavenPin('d23cf5ff6', bytes)).toBe(false);
  });
});
