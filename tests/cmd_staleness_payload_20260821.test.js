import { beforeAll, describe, expect, it } from 'vitest';

const lane = await import('../dev-tools/i18n/cmd_staleness_payload_20260821.cjs');

describe('command/staleness localization payload 2026-08-21', () => {
  let payload;
  beforeAll(() => {
    payload = lane.buildPayload();
  }, 120_000);

  it('keeps the 16-key Full Pack/Blueprint lane complete and isolated', () => {
    expect(payload.languagePacks.count).toBe(63);
    expect(payload.fullPackBlueprint.keys).toHaveLength(16);
    expect(payload.fullPackBlueprint.expectedTranslationSlots).toBe(16 * 63);
    const { keys, unresolvedByPack, unresolvedEntries } = payload.fullPackBlueprint;
    for (const [slug, pending] of Object.entries(unresolvedByPack)) {
      expect(payload.languagePacks.slugs).toContain(slug);
      expect(keys).toEqual(expect.arrayContaining(pending));
      expect(new Set(pending).size).toBe(pending.length);
    }
    expect(unresolvedEntries).toBe(Object.values(unresolvedByPack).flat().length);
    expect(unresolvedEntries).toBeLessThanOrEqual(16 * 63);
    expect(payload.fullPackBlueprint.source['cmd.start_blueprint_mode_done_topic']).toBe('Blueprint Mode is open for “');
    expect(payload.fullPackBlueprint.source['cmd.start_blueprint_mode_done_topic2']).toBe('”. Continue with AlloBot to review the resource plan before generating.');
  });

  it('pins the six session plus two tour ratchet delta to 496 eligible-pack entries', () => {
    expect(payload.staleDelta.sessionKeys).toEqual([
      'session.start',
      'session.code',
      'session.teacher_paced',
      'session.student_paced',
      'session.student_paced_desc',
      'session.start_tooltip',
    ]);
    expect(payload.staleDelta.tourKeys).toEqual(['tour.lesson_plan_text', 'tour.utils_text']);
    expect(payload.staleDelta.expectedRatchetIncrease).toBe(8 * 62);
    expect(payload.staleDelta.unresolvedEntries).toBe(8 * 62);
    expect(Object.keys(payload.staleDelta.unresolvedByEligiblePack)).toHaveLength(62);
    expect(payload.languagePacks.stalenessHeld).toEqual(['maay_maay']);
  });

  // 216/214 at the 08-21 snapshot; the 09-20/09-22 cmd manifest re-extraction
  // (79f68c22f, a04259aef) added 81 command keys that are still English in Spanish.
  // Ceilings, not exact counts: each reviewed translation shrinks the worklist (one
  // landed 2026-10-16 while this was re-pinned); only an unreviewed new key grows it.
  it('keeps the current command backlog within 298 and excludes the new P0 keys', () => {
    expect(payload.commandBacklog.referenceSlug).toBe('spanish_castilian');
    expect(payload.commandBacklog.referenceCount).toBeLessThanOrEqual(298);
    expect(payload.commandBacklog.keys).toHaveLength(payload.commandBacklog.referenceCount);
    expect(payload.commandBacklog.keys.some((key) => lane.FULL_PACK_KEYS.includes(key))).toBe(false);
    expect(payload.commandBacklog.allPackIntersectionCount).toBeLessThanOrEqual(296);
    expect(payload.commandBacklog.allPackIntersectionCount).toBeLessThanOrEqual(payload.commandBacklog.referenceCount);
    expect(payload.commandBacklog.unresolvedEntries).toBe(Object.values(payload.commandBacklog.unresolvedByPack).flat().length);
  });

  it('does not expose an apply/write path in the isolated payload module', async () => {
    const fs = await import('node:fs');
    const source = fs.readFileSync('dev-tools/i18n/cmd_staleness_payload_20260821.cjs', 'utf8');
    expect(source).not.toContain('writeFileSync');
    expect(source).not.toContain("public/lang");
  });
});
