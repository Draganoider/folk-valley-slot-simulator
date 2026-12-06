import type { Clip, Skeleton } from './types';
import { validateClip, validateSkeleton } from './validate';

/**
 * The committed rigs: `data/<rider>/skeleton.json` and `data/<rider>/clips/<clip id>.json`.
 * Pure: `rig-data.ts` hands it the parsed files from Vite, the tests hand it fixtures. A
 * skeleton that fails validation leaves its rider without a rig (the standee or placeholder
 * draws instead); a clip that fails is left out and its beat plays the fallback clip.
 */

export interface RiderRig {
  readonly skeleton: Skeleton;
  readonly clips: ReadonlyMap<string, Clip>;
}

export interface RigLibrary {
  rig(rider: string): RiderRig | null;
  readonly riders: readonly string[];
  /** What was left out and why, one line each. */
  readonly errors: readonly string[];
}

const SKELETON = /^([a-z0-9-]+)\/skeleton\.json$/;
const CLIP = /^([a-z0-9-]+)\/clips\/([a-z0-9-]+)\.json$/;

/** `./data/kerb/skeleton.json` (a glob key) → `kerb/skeleton.json`. */
export function rigPath(globKey: string): string {
  const at = globKey.lastIndexOf('data/');
  return at < 0 ? globKey : globKey.slice(at + 'data/'.length);
}

/** @param files each file's path under `data/`, mapped to its parsed JSON */
export function buildRigLibrary(files: { readonly [path: string]: unknown }): RigLibrary {
  const errors: string[] = [];
  const rigs = new Map<string, RiderRig>();
  const clipFiles = new Map<string, [string, unknown][]>();

  for (const [path, json] of Object.entries(files)) {
    const c = CLIP.exec(path);
    if (c !== null) {
      const list = clipFiles.get(c[1]!) ?? [];
      list.push([c[2]!, json]);
      clipFiles.set(c[1]!, list);
    }
  }

  for (const [path, json] of Object.entries(files)) {
    const s = SKELETON.exec(path);
    if (s === null) continue;
    const rider = s[1]!;
    const checked = validateSkeleton(json);
    if (!checked.ok) {
      errors.push(...checked.errors.map((e) => `${path}: ${e}`));
      continue;
    }
    if (checked.value.rider !== rider) {
      errors.push(`${path}: "rider" is "${checked.value.rider}" in the folder of ${rider}`);
      continue;
    }
    const clips = new Map<string, Clip>();
    for (const [id, clipJson] of (clipFiles.get(rider) ?? []).sort(([a], [b]) => (a < b ? -1 : 1))) {
      const where = `${rider}/clips/${id}.json`;
      const clip = validateClip(clipJson, checked.value);
      if (!clip.ok) errors.push(...clip.errors.map((e) => `${where}: ${e}`));
      else if (clip.value.id !== id) errors.push(`${where}: "id" is "${clip.value.id}", not the file's name`);
      else clips.set(id, clip.value);
    }
    rigs.set(rider, { skeleton: checked.value, clips });
  }

  for (const rider of clipFiles.keys()) {
    if (!rigs.has(rider) && !Object.keys(files).includes(`${rider}/skeleton.json`)) errors.push(`${rider}/clips: clips without a skeleton`);
  }

  return { rig: (rider) => rigs.get(rider) ?? null, riders: [...rigs.keys()].sort(), errors };
}

/** What a rider beat asks the rig to play (`RiderView.clip`). */
export interface ClipRequest {
  readonly kind: 'approach' | 'trick' | 'land' | 'bail';
  readonly id: string;
  readonly progress: number;
  readonly still: boolean;
}

/**
 * The clip ids to try for a beat, best first. A landing may have its own clip per trick
 * (`land-<trick id>`), else the rider's `land`; any beat without a clip plays the idle, and
 * a rig without an idle holds its rest pose.
 */
export function clipIdsFor(request: Pick<ClipRequest, 'kind' | 'id'>): readonly string[] {
  switch (request.kind) {
    case 'approach':
      return ['ride-in', 'idle'];
    case 'land':
      return [`land-${request.id}`, 'land', 'idle'];
    case 'trick':
    case 'bail':
      return [request.id, 'idle'];
  }
}

/** The clip a beat plays and the progress to sample it at; null clip is the rest pose. */
export function resolveClip(rig: RiderRig, request: ClipRequest): { readonly clip: Clip | null; readonly progress: number } {
  for (const id of clipIdsFor(request)) {
    const clip = rig.clips.get(id);
    if (clip !== undefined) return { clip, progress: request.still ? clip.still : request.progress };
  }
  return { clip: null, progress: 0 };
}

export type AtlasState = 'missing' | 'loading' | 'ready' | 'failed';

/**
 * How a rider is drawn:
 * - `rig`: the rig with its atlas art;
 * - `rig-shapes`: the rig with a box per part, while the atlas is missing or loading, so
 *   the clips play (and are tested) before the art lands;
 * - `standee`: the atlas's whole-figure frame, moved as a piece, when there is no rig or
 *   the atlas lacks some of the rig's frames;
 * - `placeholder`: the box-and-circle figure, with neither.
 */
export type RiderMode = 'rig' | 'rig-shapes' | 'standee' | 'placeholder';

export function chooseRiderMode(input: { readonly rig: boolean; readonly atlas: AtlasState; readonly missingFrames: number; readonly standee: boolean }): RiderMode {
  if (input.rig) {
    if (input.atlas !== 'ready') return 'rig-shapes';
    if (input.missingFrames === 0) return 'rig';
    return input.standee ? 'standee' : 'rig-shapes';
  }
  return input.standee ? 'standee' : 'placeholder';
}
