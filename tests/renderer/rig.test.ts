import { describe, expect, it } from 'vitest';
import { buildRigLibrary, chooseRiderMode, clipIdsFor, resolveClip, rigPath, type RiderRig } from '../../src/renderer/rig/library';
import { apply, samplePose, solveBones } from '../../src/renderer/rig/pose';
import { clampProgress, EASES, sampleOrder, sampleSwap, sampleTrack } from '../../src/renderer/rig/sample';
import type { Clip, Skeleton } from '../../src/renderer/rig/types';
import { missingFrames, validateClip, validateSkeleton } from '../../src/renderer/rig/validate';

/** A shoulder, an upper arm and a forearm reaching for a grip on a bar. */
const ARM: Skeleton = {
  version: 1,
  rider: 'test',
  height: 100,
  artScale: 1,
  bones: [
    { name: 'root', parent: null },
    { name: 'shoulder', parent: 'root', x: 0, y: -100 },
    { name: 'upper', parent: 'shoulder' },
    { name: 'fore', parent: 'upper', y: 30, length: 30 },
    { name: 'hand', parent: 'fore', y: 30 },
    { name: 'bar', parent: 'root', x: 40, y: -70 },
    { name: 'grip', parent: 'bar', rot: 20 },
  ],
  frames: [
    { name: 'arm', box: [10, 30], anchor: [0.5, 0] },
    { name: 'arm-raised', box: [10, 30], anchor: [0.5, 0] },
    { name: 'fist', box: [8, 8], anchor: [0.5, 0.5], shape: 'circle' },
  ],
  slots: [
    { name: 'upper', bone: 'upper', frame: 'arm' },
    { name: 'fore', bone: 'fore', frame: 'arm', tint: 0xcccccc },
    { name: 'hand', bone: 'hand', frame: null },
  ],
  order: ['upper', 'fore', 'hand'],
  ik: [{ name: 'reach', upper: 'upper', lower: 'fore', target: 'grip', bend: 1, align: 'hand', mix: 0 }],
};

function clip(over: Partial<Clip> = {}): Clip {
  return { version: 1, id: 'test', still: 0.5, bones: {}, ...over };
}

const close = (a: number, b: number, digits = 6): void => expect(a).toBeCloseTo(b, digits);

describe('progress', () => {
  it('is clamped to 0..1, with NaN as 0', () => {
    expect(clampProgress(-0.2)).toBe(0);
    expect(clampProgress(1.7)).toBe(1);
    expect(clampProgress(Number.NaN)).toBe(0);
    expect(clampProgress(Infinity)).toBe(1);
    expect(clampProgress(-Infinity)).toBe(0);
    expect(clampProgress(0.25)).toBe(0.25);
  });
});

describe('tracks', () => {
  const track = [[0, 0], [0.5, 10, 'linear'], [1, 30, 'in']] as const;

  it('interpolate between keys with the arriving key\'s ease', () => {
    close(sampleTrack(track, 0.25), 5);
    close(sampleTrack(track, 0.75), 10 + 20 * 0.125);
  });

  it('hold the first and last values outside the keys, and past 0..1', () => {
    expect(sampleTrack([[0.2, 4], [0.8, 8]], 0)).toBe(4);
    expect(sampleTrack([[0.2, 4], [0.8, 8]], 1)).toBe(8);
    expect(sampleTrack(track, -3)).toBe(0);
    expect(sampleTrack(track, 9)).toBe(30);
    expect(sampleTrack(track, Number.NaN)).toBe(0);
  });

  it('give the rest value with no keys', () => {
    expect(sampleTrack(undefined, 0.5, 7)).toBe(7);
    expect(sampleTrack([], 0.5, 1)).toBe(1);
  });

  it('default to the smooth ease', () => {
    close(sampleTrack([[0, 0], [1, 10]], 0.25), 10 * EASES.inOut(0.25));
    close(EASES.inOut(0.5), 0.5);
  });

  it('cut on a step key and jump on two keys at one progress', () => {
    const cut = [[0, 0], [0.6, 50, 'step']] as const;
    expect(sampleTrack(cut, 0.59)).toBe(0);
    expect(sampleTrack(cut, 0.6)).toBe(50);
    const jump = [[0, 0], [0.5, 10, 'linear'], [0.5, 90], [1, 90]] as const;
    expect(sampleTrack(jump, 0.4999)).toBeCloseTo(10, 2);
    expect(sampleTrack(jump, 0.5)).toBe(90);
  });

  it('overshoot with outBack and land on the key', () => {
    expect(Math.max(...[0.6, 0.7, 0.8, 0.9].map(EASES.outBack))).toBeGreaterThan(1);
    close(EASES.outBack(1), 1);
    close(EASES.outBack(0), 0);
  });
});

describe('slot swaps and draw order', () => {
  const swaps = [[0.3, 'head-grin'], [0.7, null]] as const;

  it('take effect exactly at their key', () => {
    expect(sampleSwap(swaps, 0.29, 'head-neutral')).toBe('head-neutral');
    expect(sampleSwap(swaps, 0.3, 'head-neutral')).toBe('head-grin');
    expect(sampleSwap(swaps, 0.69, 'head-neutral')).toBe('head-grin');
    expect(sampleSwap(swaps, 0.7, 'head-neutral')).toBeNull();
    expect(sampleSwap(swaps, 5, 'head-neutral')).toBeNull();
    expect(sampleSwap(undefined, 0.5, 'head-neutral')).toBe('head-neutral');
  });

  it('change the order from their key on', () => {
    const rest = ['a', 'b'];
    const keys = [[0.5, ['b', 'a']]] as const;
    expect(sampleOrder(keys, 0.4, rest)).toEqual(['a', 'b']);
    expect(sampleOrder(keys, 0.5, rest)).toEqual(['b', 'a']);
  });
});

describe('validateSkeleton', () => {
  it('accepts a good skeleton', () => {
    expect(validateSkeleton(ARM)).toEqual({ ok: true, value: ARM });
  });

  const broken = (change: (s: Record<string, unknown>) => void): readonly string[] => {
    const copy = structuredClone(ARM) as unknown as Record<string, unknown>;
    change(copy);
    const result = validateSkeleton(copy);
    return result.ok ? [] : result.errors;
  };
  const bones = (s: Record<string, unknown>) => s.bones as Record<string, unknown>[];
  const iks = (s: Record<string, unknown>) => s.ik as Record<string, unknown>[];

  it.each([
    ['a parent listed after its child', (s: Record<string, unknown>) => void bones(s).reverse(), 'listed before'],
    ['a second root', (s: Record<string, unknown>) => void (bones(s)[3]!.parent = null), 'only the first bone'],
    ['a repeated bone', (s: Record<string, unknown>) => void (bones(s)[2]!.name = 'shoulder'), 'appears twice'],
    ['a slot on no bone', (s: Record<string, unknown>) => void ((s.slots as Record<string, unknown>[])[0]!.bone = 'tail'), 'does not exist'],
    ['a slot with an unknown frame', (s: Record<string, unknown>) => void ((s.slots as Record<string, unknown>[])[0]!.frame = 'leg'), 'not in "frames"'],
    ['an order missing a slot', (s: Record<string, unknown>) => void (s.order = ['upper', 'fore']), 'every slot exactly once'],
    ['an IK lower bone that is not the upper\'s child', (s: Record<string, unknown>) => void (iks(s)[0]!.lower = 'hand'), 'child of "upper"'],
    ['an IK target under its own chain', (s: Record<string, unknown>) => void (iks(s)[0]!.target = 'hand'), 'cannot hang under'],
    ['a bad bend', (s: Record<string, unknown>) => void (iks(s)[0]!.bend = 0), '"bend"'],
    ['a non-positive height', (s: Record<string, unknown>) => void (s.height = 0), '"height"'],
  ])('rejects %s', (_, change, message) => {
    const errors = broken(change);
    expect(errors.join('\n')).toContain(message);
  });

  it('asks for the lower bone\'s length in an IK chain', () => {
    const errors = broken((s) => void delete bones(s)[3]!.length);
    expect(errors.join('\n')).toContain('needs a positive "length"');
  });

  it('rejects something that is not a skeleton', () => {
    expect(validateSkeleton(null).ok).toBe(false);
    expect(validateSkeleton({ version: 1 }).ok).toBe(false);
  });
});

describe('validateClip', () => {
  const errorsOf = (c: unknown): string => {
    const result = validateClip(c, ARM);
    return result.ok ? '' : result.errors.join('\n');
  };

  it('accepts a good clip', () => {
    const good = clip({ bones: { upper: { rot: [[0, 0], [1, 90, 'out']] } }, slots: { hand: [[0.5, 'fist']] }, order: [[0.5, ['fore', 'upper', 'hand']]], ik: { reach: [[0, 0], [1, 1]] } });
    expect(validateClip(good, ARM)).toEqual({ ok: true, value: good });
  });

  it.each([
    ['an unknown bone', clip({ bones: { tail: { rot: [[0, 1]] } } }), 'no such bone'],
    ['an unknown channel', clip({ bones: { upper: { spin: [[0, 1]] } as never } }), 'channels are'],
    ['keys out of order', clip({ bones: { upper: { rot: [[0.6, 1], [0.2, 0]] } } }), 'in order of progress'],
    ['a key past 1', clip({ bones: { upper: { rot: [[1.2, 1]] } } }), 'from 0 to 1'],
    ['an unknown ease', clip({ bones: { upper: { rot: [[0, 1, 'bounce' as never]] } } }), 'unknown ease'],
    ['a swap to an unknown frame', clip({ slots: { hand: [[0.2, 'paw']] } }), 'a swap is'],
    ['a swap on an unknown slot', clip({ slots: { tail: [[0.2, null]] } }), 'no such slot'],
    ['an order missing a slot', clip({ order: [[0, ['upper']]] }), 'every slot exactly once'],
    ['an IK mix above 1', clip({ ik: { reach: [[0, 2]] } }), 'from 0 to 1'],
    ['an unknown IK constraint', clip({ ik: { kick: [[0, 1]] } }), 'no such IK'],
    ['a still outside 0..1', clip({ still: 2 }), '"still"'],
    ['a loop that does not close', clip({ loop: true, bones: { upper: { rot: [[0, 0], [1, 10]] } } }), 'looping clip'],
  ])('rejects %s', (_, bad, message) => {
    expect(errorsOf(bad)).toContain(message);
  });
});

describe('the pose', () => {
  it('is the rest pose with no clip', () => {
    const bones = solveBones(ARM, null, 0.5);
    const fore = bones.get('fore')!;
    expect([fore.tx, fore.ty]).toEqual([0, -70]);
  });

  it('carries a parent\'s rotation to its children', () => {
    const bones = solveBones(ARM, clip({ bones: { upper: { rot: [[0, 90]] } } }), 0);
    const hand = bones.get('hand')!;
    // Rotated 90° clockwise, the arm's +y (down) points to -x.
    close(hand.tx, -60);
    close(hand.ty, -100);
  });

  it('adds keyed offsets to the rest transform and multiplies scales', () => {
    const bones = solveBones(ARM, clip({ bones: { bar: { x: [[0, 10]], sx: [[0, -1]] } } }), 0);
    const bar = bones.get('bar')!;
    expect(bar.tx).toBe(50);
    expect(bar.a).toBe(-1);
  });

  it('puts the end of an IK chain on its target and aligns the hand', () => {
    const reach = clip({ ik: { reach: [[0, 1]] } });
    const bones = solveBones(ARM, reach, 0);
    const fore = bones.get('fore')!;
    const [ex, ey] = apply(fore, 0, 30);
    close(ex, 40, 4);
    close(ey, -70, 4);
    const hand = bones.get('hand')!;
    close(Math.atan2(hand.b, hand.a), (20 * Math.PI) / 180, 4);
    // bend 1 puts the elbow on one side of the shoulder-grip line, -1 on the other.
    const flipped: Skeleton = { ...ARM, ik: [{ ...ARM.ik[0]!, bend: -1 }] };
    const other = solveBones(flipped, reach, 0).get('fore')!;
    const side = (x: number, y: number): number => Math.sign(40 * (y + 100) - 30 * x);
    expect(side(fore.tx, fore.ty)).toBe(-side(other.tx, other.ty));
  });

  it('straightens toward a target out of reach', () => {
    const far = clip({ bones: { bar: { x: [[0, 200]] } }, ik: { reach: [[0, 1]] } });
    const bones = solveBones(ARM, far, 0);
    const [ex] = apply(bones.get('fore')!, 0, 30);
    expect(ex).toBeGreaterThan(59);
  });

  it('blends between the keyed pose and the solved one with the IK mix', () => {
    const half = solveBones(ARM, clip({ ik: { reach: [[0, 0.5]] } }), 0).get('fore')!;
    const none = solveBones(ARM, clip({ ik: { reach: [[0, 0]] } }), 0).get('fore')!;
    const full = solveBones(ARM, clip({ ik: { reach: [[0, 1]] } }), 0).get('fore')!;
    expect([none.tx, none.ty]).toEqual([0, -70]);
    expect(half.tx).not.toBeCloseTo(none.tx, 3);
    expect(half.tx).not.toBeCloseTo(full.tx, 3);
  });

  it('draws the slots in order with their swapped frames and tints', () => {
    const c = clip({ slots: { hand: [[0.5, 'fist']] }, order: [[0.5, ['hand', 'fore', 'upper']]] });
    const before = samplePose(ARM, c, 0.4);
    expect(before.draws.map((d) => [d.slot, d.frame])).toEqual([['upper', 'arm'], ['fore', 'arm'], ['hand', null]]);
    const after = samplePose(ARM, c, 0.5);
    expect(after.draws.map((d) => [d.slot, d.frame])).toEqual([['hand', 'fist'], ['fore', 'arm'], ['upper', 'arm']]);
    expect(after.draws[1]!.tint).toBe(0xcccccc);
  });

  it('is the same for the same progress, and clamped outside 0..1', () => {
    const c = clip({ bones: { upper: { rot: [[0, 0], [1, 120, 'outBack']] } } });
    expect(samplePose(ARM, c, 0.37)).toEqual(samplePose(ARM, c, 0.37));
    expect(samplePose(ARM, c, 3)).toEqual(samplePose(ARM, c, 1));
    expect(samplePose(ARM, c, -1)).toEqual(samplePose(ARM, c, 0));
  });
});

describe('the rig library', () => {
  const files = {
    'test/skeleton.json': ARM,
    'test/clips/idle.json': clip({ id: 'idle', still: 0 }),
    'test/clips/ride-in.json': clip({ id: 'ride-in', still: 0.9 }),
    'test/clips/land.json': clip({ id: 'land' }),
    'test/clips/wrong-name.json': clip({ id: 'other' }),
    'test/clips/bad.json': clip({ id: 'bad', bones: { tail: { rot: [[0, 1]] } } }),
    'ghost/clips/idle.json': clip({ id: 'idle' }),
    'broken/skeleton.json': { ...ARM, rider: 'broken', order: [] },
  };
  const library = buildRigLibrary(files);

  it('loads valid rigs and clips and reports the rest', () => {
    expect(library.riders).toEqual(['test']);
    expect([...library.rig('test')!.clips.keys()]).toEqual(['idle', 'land', 'ride-in']);
    expect(library.rig('broken')).toBeNull();
    const errors = library.errors.join('\n');
    expect(errors).toContain('broken/skeleton.json');
    expect(errors).toContain('wrong-name.json: "id" is "other"');
    expect(errors).toContain('bad.json: bones.tail');
    expect(errors).toContain('ghost/clips: clips without a skeleton');
  });

  it('turns glob keys into data paths', () => {
    expect(rigPath('./data/kerb/clips/ollie.json')).toBe('kerb/clips/ollie.json');
  });

  it('asks for the right clip per beat, with fallbacks', () => {
    expect(clipIdsFor({ kind: 'approach', id: 'ride-in' })).toEqual(['ride-in', 'idle']);
    expect(clipIdsFor({ kind: 'trick', id: 'ollie' })).toEqual(['ollie', 'idle']);
    expect(clipIdsFor({ kind: 'land', id: 'ollie' })).toEqual(['land-ollie', 'land', 'idle']);
    expect(clipIdsFor({ kind: 'bail', id: 'board-shoots-out' })).toEqual(['board-shoots-out', 'idle']);
  });

  it('plays the clip at its progress, or its still under reduced motion', () => {
    const rig = library.rig('test')!;
    const moving = resolveClip(rig, { kind: 'approach', id: 'ride-in', progress: 0.3, still: false });
    expect([moving.clip?.id, moving.progress]).toEqual(['ride-in', 0.3]);
    const still = resolveClip(rig, { kind: 'approach', id: 'ride-in', progress: 0.3, still: true });
    expect([still.clip?.id, still.progress]).toEqual(['ride-in', 0.9]);
    expect(resolveClip(rig, { kind: 'trick', id: 'kickflip', progress: 0.3, still: false }).clip?.id).toBe('idle');
    expect(resolveClip(rig, { kind: 'land', id: 'kickflip', progress: 0.3, still: false }).clip?.id).toBe('land');
    const bare: RiderRig = { skeleton: ARM, clips: new Map() };
    expect(resolveClip(bare, { kind: 'trick', id: 'kickflip', progress: 0.3, still: false })).toEqual({ clip: null, progress: 0 });
  });

  it('lists the frames an atlas lacks', () => {
    expect(missingFrames(ARM, new Set(['arm', 'fist', 'standee']))).toEqual(['arm-raised']);
  });
});

describe('the rider fallback', () => {
  it.each([
    [{ rig: true, atlas: 'ready', missingFrames: 0, standee: true }, 'rig'],
    [{ rig: true, atlas: 'ready', missingFrames: 2, standee: true }, 'standee'],
    [{ rig: true, atlas: 'ready', missingFrames: 2, standee: false }, 'rig-shapes'],
    [{ rig: true, atlas: 'missing', missingFrames: 0, standee: false }, 'rig-shapes'],
    [{ rig: true, atlas: 'loading', missingFrames: 0, standee: false }, 'rig-shapes'],
    [{ rig: true, atlas: 'failed', missingFrames: 0, standee: false }, 'rig-shapes'],
    [{ rig: false, atlas: 'ready', missingFrames: 0, standee: true }, 'standee'],
    [{ rig: false, atlas: 'ready', missingFrames: 0, standee: false }, 'placeholder'],
    [{ rig: false, atlas: 'missing', missingFrames: 0, standee: false }, 'placeholder'],
  ] as const)('%o draws as %s', (input, mode) => {
    expect(chooseRiderMode(input)).toBe(mode);
  });
});
