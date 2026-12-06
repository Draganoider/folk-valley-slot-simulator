import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FOLK_VALLEY_CONFIG } from '../../src/engine';
import { buildRigLibrary, resolveClip } from '../../src/renderer/rig/library';
import { samplePose } from '../../src/renderer/rig/pose';

/** The committed rigs, read the way `rig-data.ts` bundles them. */
const DATA = join(import.meta.dirname, '../../src/renderer/rig/data');

function committedFiles(): Record<string, unknown> {
  const files: Record<string, unknown> = {};
  for (const rider of readdirSync(DATA)) {
    files[`${rider}/skeleton.json`] = JSON.parse(readFileSync(join(DATA, rider, 'skeleton.json'), 'utf8'));
    for (const file of readdirSync(join(DATA, rider, 'clips'))) {
      files[`${rider}/clips/${file}`] = JSON.parse(readFileSync(join(DATA, rider, 'clips', file), 'utf8'));
    }
  }
  return files;
}

const library = buildRigLibrary(committedFiles());
const CONFIG = FOLK_VALLEY_CONFIG;

describe('the committed rigs', () => {
  it('all validate', () => {
    expect(library.errors).toEqual([]);
  });

  it('cover every rider', () => {
    expect(library.riders).toEqual(CONFIG.riders.map((r) => r.id).sort());
  });

  describe.each(CONFIG.riders.map((r) => [r.id, r.discipline] as const))('%s (%s)', (rider, discipline) => {
    const rig = library.rig(rider)!;
    const tricks = Object.values(CONFIG.cosmetics.tricks[discipline]).flat();
    const bails = CONFIG.cosmetics.bailAnimations[discipline];

    it('has a ride-in, an idle and a landing', () => {
      for (const id of ['ride-in', 'idle', 'land']) expect(rig.clips.has(id), id).toBe(true);
    });

    it.each(tricks)('has a clip for the trick %s', (trick) => {
      expect(resolveClip(rig, { kind: 'trick', id: trick, progress: 0.5, still: false }).clip?.id).toBe(trick);
    });

    it.each(bails)('has a clip for the bail %s', (bail) => {
      expect(resolveClip(rig, { kind: 'bail', id: bail, progress: 0.5, still: false }).clip?.id).toBe(bail);
    });

    it('poses to finite numbers through every clip', () => {
      for (const clip of rig.clips.values()) {
        for (let i = 0; i <= 20; i++) {
          const pose = samplePose(rig.skeleton, clip, i / 20);
          for (const m of pose.bones.values()) expect([m.a, m.b, m.c, m.d, m.tx, m.ty].every(Number.isFinite), `${clip.id} at ${i / 20}`).toBe(true);
        }
      }
    });

    // Rule 8 (DR-009): a bail clip ends before the impact, so nothing of the rider may reach
    // the ground line at the cut, even with the jump's lift already spent.
    it.each(bails)('keeps the rider off the ground until the cut in %s', (bail) => {
      const clip = rig.clips.get(bail)!;
      for (let i = 0; i <= 20; i++) {
        const pose = samplePose(rig.skeleton, clip, i / 20);
        for (const name of ['head', 'torso', 'hips']) {
          expect(pose.bones.get(name)!.ty, `${name} at ${i / 20}`).toBeLessThan(-30);
        }
      }
    });
  });
});
