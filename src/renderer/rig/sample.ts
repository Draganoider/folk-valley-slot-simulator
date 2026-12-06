import type { Ease, OrderKey, SwapKey, Track } from './types';

/**
 * Sampling a clip's keys at a progress. Pure functions of their arguments: the same progress
 * always gives the same pose, which is what makes turbo, skip and any seek exact (DR-014).
 */

/** Progress as the rig reads it: NaN is 0, and anything outside 0 to 1 is held at the end. */
export function clampProgress(p: number): number {
  if (!Number.isFinite(p)) return p === Infinity ? 1 : 0;
  return Math.min(1, Math.max(0, p));
}

const BACK = 1.70158;

export const EASES: { readonly [E in Ease]: (u: number) => number } = {
  linear: (u) => u,
  in: (u) => u * u * u,
  out: (u) => 1 - (1 - u) ** 3,
  /** Smoothstep: gentle at both ends, so a chain of keys flows. */
  inOut: (u) => u * u * (3 - 2 * u),
  /** Holds the previous value until the key: a cut. */
  step: () => 0,
  /** Overshoots and settles: a snap. */
  outBack: (u) => 1 + (BACK + 1) * (u - 1) ** 3 + BACK * (u - 1) ** 2,
};

export const EASE_NAMES = Object.keys(EASES) as readonly Ease[];

/**
 * A track's value at progress `p`. Before the first key it holds the first value, after the
 * last the last; between two keys the later key's ease shapes the way. No track gives `rest`.
 */
export function sampleTrack(track: Track | undefined, p: number, rest = 0): number {
  if (track === undefined || track.length === 0) return rest;
  const t = clampProgress(p);
  const first = track[0]!;
  if (t <= first[0]) return first[1];
  for (let i = 1; i < track.length; i++) {
    const key = track[i]!;
    if (t < key[0]) {
      const prev = track[i - 1]!;
      const span = key[0] - prev[0];
      const u = span <= 0 ? 1 : (t - prev[0]) / span;
      const ease = EASES[key[2] ?? 'inOut'];
      return prev[1] + (key[1] - prev[1]) * ease(u);
    }
  }
  return track[track.length - 1]![1];
}

/** The value of step keys at `p`: the last key at or before it, or `rest` before the first. */
function stepAt<T>(keys: readonly (readonly [number, T])[] | undefined, p: number, rest: T): T {
  if (keys === undefined) return rest;
  const t = clampProgress(p);
  let value = rest;
  for (const [at, v] of keys) {
    if (at <= t) value = v;
    else break;
  }
  return value;
}

/** The frame a slot shows at `p`: a swap takes effect exactly at its key. */
export function sampleSwap(keys: readonly SwapKey[] | undefined, p: number, rest: string | null): string | null {
  return stepAt(keys, p, rest);
}

/** The draw order at `p`. */
export function sampleOrder(keys: readonly OrderKey[] | undefined, p: number, rest: readonly string[]): readonly string[] {
  return stepAt(keys, p, rest);
}
