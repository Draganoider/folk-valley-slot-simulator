import { clampProgress, sampleOrder, sampleSwap, sampleTrack } from './sample';
import type { Affine, BoneDef, Clip, DrawItem, IkDef, Pose, Skeleton } from './types';

/**
 * Solves a skeleton's pose for a clip at a progress: forward kinematics from the keyed bone
 * channels, then each two-bone IK constraint in order, then the slots in draw order. Pure
 * and allocation-light; the Pixi layer copies the result onto sprites.
 */

export const IDENTITY: Affine = { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 };
const DEG = Math.PI / 180;

export function multiply(m: Affine, n: Affine): Affine {
  return {
    a: m.a * n.a + m.c * n.b,
    b: m.b * n.a + m.d * n.b,
    c: m.a * n.c + m.c * n.d,
    d: m.b * n.c + m.d * n.d,
    tx: m.a * n.tx + m.c * n.ty + m.tx,
    ty: m.b * n.tx + m.d * n.ty + m.ty,
  };
}

export function invert(m: Affine): Affine {
  const det = m.a * m.d - m.b * m.c;
  if (det === 0) return IDENTITY;
  return {
    a: m.d / det,
    b: -m.b / det,
    c: -m.c / det,
    d: m.a / det,
    tx: (m.c * m.ty - m.d * m.tx) / det,
    ty: (m.b * m.tx - m.a * m.ty) / det,
  };
}

/** Translation, then rotation (radians), then scale, as PixiJS composes a container's transform. */
export function compose(x: number, y: number, rot: number, sx: number, sy: number): Affine {
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  return { a: cos * sx, b: sin * sx, c: -sin * sy, d: cos * sy, tx: x, ty: y };
}

export function apply(m: Affine, x: number, y: number): [number, number] {
  return [m.a * x + m.c * y + m.tx, m.b * x + m.d * y + m.ty];
}

/** Wraps an angle to (-π, π]. */
function wrap(angle: number): number {
  const turn = 2 * Math.PI;
  let a = angle % turn;
  if (a <= -Math.PI) a += turn;
  if (a > Math.PI) a -= turn;
  return a;
}

interface Local {
  x: number;
  y: number;
  rot: number;
  sx: number;
  sy: number;
}

interface Prepared {
  readonly index: ReadonlyMap<string, number>;
  readonly children: readonly (readonly number[])[];
  readonly parent: readonly number[];
}

const PREPARED = new WeakMap<Skeleton, Prepared>();

function prepare(skeleton: Skeleton): Prepared {
  const cached = PREPARED.get(skeleton);
  if (cached !== undefined) return cached;
  const index = new Map(skeleton.bones.map((b, i) => [b.name, i]));
  const parent = skeleton.bones.map((b) => (b.parent === null ? -1 : (index.get(b.parent) ?? -1)));
  const children: number[][] = skeleton.bones.map(() => []);
  parent.forEach((p, i) => {
    if (p >= 0) children[p]!.push(i);
  });
  const prepared = { index, children, parent };
  PREPARED.set(skeleton, prepared);
  return prepared;
}

function localOf(bone: BoneDef, clip: Clip | null, p: number): Local {
  const tracks = clip?.bones[bone.name];
  return {
    x: (bone.x ?? 0) + sampleTrack(tracks?.x, p),
    y: (bone.y ?? 0) + sampleTrack(tracks?.y, p),
    rot: ((bone.rot ?? 0) + sampleTrack(tracks?.rot, p)) * DEG,
    sx: (bone.sx ?? 1) * sampleTrack(tracks?.sx, p, 1),
    sy: (bone.sy ?? 1) * sampleTrack(tracks?.sy, p, 1),
  };
}

const matrixOf = (l: Local): Affine => compose(l.x, l.y, l.rot, l.sx, l.sy);

/** The rotation a matrix applies, in radians (ignores scale; assumes no shear). */
function angleOf(m: Affine): number {
  return Math.atan2(m.b, m.a);
}

/**
 * The bones' world transforms at progress `p` of `clip` (null: the rest pose). Exposed for
 * the editor, which draws the bones; {@link samplePose} adds the slots.
 */
export function solveBones(skeleton: Skeleton, clip: Clip | null, progress: number): Map<string, Affine> {
  const p = clampProgress(progress);
  const { index, children, parent } = prepare(skeleton);
  const locals = skeleton.bones.map((b) => localOf(b, clip, p));
  const world: Affine[] = new Array<Affine>(skeleton.bones.length);

  const place = (i: number): void => {
    const up = parent[i]!;
    world[i] = up < 0 ? matrixOf(locals[i]!) : multiply(world[up]!, matrixOf(locals[i]!));
  };
  const placeSubtree = (i: number): void => {
    place(i);
    for (const child of children[i]!) placeSubtree(child);
  };
  skeleton.bones.forEach((_, i) => place(i));

  for (const ik of skeleton.ik) {
    const mix = Math.min(1, Math.max(0, sampleTrack(clip?.ik?.[ik.name], p, ik.mix ?? 1)));
    if (mix <= 0) continue;
    solveIk(skeleton, ik, mix, index, parent, locals, world);
    placeSubtree(index.get(ik.upper)!);
    if (ik.align !== undefined) {
      const lower = index.get(ik.lower)!;
      const align = index.get(ik.align)!;
      const target = index.get(ik.target)!;
      // The target's rotation seen from the aligned bone's parent: the local rotation that matches it.
      const parentOfAlign = parent[align]!;
      const relative = multiply(invert(world[parentOfAlign >= 0 ? parentOfAlign : lower]!), world[target]!);
      const keyed = locals[align]!.rot;
      locals[align]!.rot = keyed + wrap(angleOf(relative) - keyed) * mix;
      placeSubtree(align);
    }
  }

  const out = new Map<string, Affine>();
  skeleton.bones.forEach((b, i) => out.set(b.name, world[i]!));
  return out;
}

/**
 * Two-bone IK in the upper bone's parent space, so a flipped or scaled ancestor (a whole-body
 * flip) does not confuse it. Assumes the chain's own bones are unscaled.
 */
function solveIk(skeleton: Skeleton, ik: IkDef, mix: number, index: ReadonlyMap<string, number>, parent: readonly number[], locals: Local[], world: Affine[]): void {
  const u = index.get(ik.upper)!;
  const l = index.get(ik.lower)!;
  const t = index.get(ik.target)!;
  const up = parent[u]!;
  const toParent = up < 0 ? IDENTITY : invert(world[up]!);
  const [tx, ty] = apply(toParent, world[t]!.tx, world[t]!.ty);
  const upper = locals[u]!;
  const lower = locals[l]!;
  const hx = upper.x;
  const hy = upper.y;
  const l1 = Math.hypot(lower.x, lower.y);
  const l2 = skeleton.bones[l]!.length ?? 0;
  if (l1 <= 0 || l2 <= 0) return;

  const reach = Math.hypot(tx - hx, ty - hy);
  const d = Math.min(Math.max(reach, Math.abs(l1 - l2) + 1e-3), l1 + l2 - 1e-3);
  const base = Math.atan2(ty - hy, tx - hx);
  const cosAlpha = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
  const alpha = Math.acos(Math.min(1, Math.max(-1, cosAlpha)));
  const dir1 = base + ik.bend * alpha;
  const kx = hx + l1 * Math.cos(dir1);
  const ky = hy + l1 * Math.sin(dir1);
  const dir2 = Math.atan2(ty - ky, tx - kx);

  // The upper bone's rotation puts its child (the lower bone's origin) on the knee; the
  // lower bone's rotation points its +y axis at the target.
  const upperRot = dir1 - Math.atan2(lower.y, lower.x);
  const lowerRot = dir2 - Math.PI / 2 - upperRot;
  upper.rot += wrap(upperRot - upper.rot) * mix;
  lower.rot += wrap(lowerRot - lower.rot) * mix;
}

/** The whole pose: bones, then every slot in draw order with its frame at `p`. */
export function samplePose(skeleton: Skeleton, clip: Clip | null, progress: number): Pose {
  const p = clampProgress(progress);
  const bones = solveBones(skeleton, clip, p);
  const slots = new Map(skeleton.slots.map((s) => [s.name, s]));
  const frameRot = new Map(skeleton.frames.map((f) => [f.name, (f.rot ?? 0) * DEG]));
  const order = sampleOrder(clip?.order, p, skeleton.order);
  const draws: DrawItem[] = [];
  for (const name of order) {
    const slot = slots.get(name);
    if (slot === undefined) continue;
    const frame = sampleSwap(clip?.slots?.[name], p, slot.frame);
    const turn = frame === null ? 0 : (frameRot.get(frame) ?? 0);
    const offset = compose(slot.x ?? 0, slot.y ?? 0, (slot.rot ?? 0) * DEG + turn, slot.sx ?? 1, slot.sy ?? 1);
    draws.push({
      slot: name,
      frame,
      matrix: multiply(bones.get(slot.bone) ?? IDENTITY, offset),
      tint: slot.tint ?? 0xffffff,
      color: slot.color ?? 0x9ca3af,
    });
  }
  return { bones, draws };
}
