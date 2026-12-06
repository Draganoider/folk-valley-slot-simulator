/**
 * The cut-out rig's data (DR-007, DR-015): a skeleton per rider and clips keyed by progress.
 * Both are plain JSON under `src/renderer/rig/data/<rider>/`, checked by `validate.ts` and
 * played by `pose.ts`. Nothing here imports PixiJS or the DOM, so the maths is tested in Node.
 *
 * Coordinates are rig units: one unit is one atlas pixel times the skeleton's `artScale`.
 * The origin is on the ground under the rider, x to the right (the way every rider faces and
 * rides), y down, rotations in degrees clockwise on screen, as in PixiJS.
 */

/** A bone's rest transform relative to its parent. */
export interface BoneDef {
  readonly name: string;
  /** Null for the one root bone. */
  readonly parent: string | null;
  readonly x?: number;
  readonly y?: number;
  /** Degrees. */
  readonly rot?: number;
  readonly sx?: number;
  readonly sy?: number;
  /** How far the bone reaches along its own +y axis: the end an IK chain puts on its target. */
  readonly length?: number;
}

/** How the shape fallback draws a frame when its atlas is missing: a box in rig units. */
export interface FrameDef {
  readonly name: string;
  /** Width and height in rig units. */
  readonly box: readonly [number, number];
  /** The point of the box on the bone, as fractions of the box (the atlas frame's pivot). */
  readonly anchor: readonly [number, number];
  readonly shape?: 'box' | 'circle';
  /**
   * Degrees the art is turned on its bone. 0 for parts painted hanging down the bone's +y;
   * 180 for a part painted pointing up, such as the raised-arm sleeve swap.
   */
  readonly rot?: number;
}

/** Something drawn: an atlas frame on a bone. Slots are drawn in the skeleton's `order`. */
export interface SlotDef {
  readonly name: string;
  readonly bone: string;
  /** The frame shown at rest; null draws nothing until a clip swaps one in. */
  readonly frame: string | null;
  /** The slot's own offset on its bone. */
  readonly x?: number;
  readonly y?: number;
  readonly rot?: number;
  readonly sx?: number;
  readonly sy?: number;
  /** Multiplied into the art, 0xRRGGBB: far limbs reuse near art a shade darker. */
  readonly tint?: number;
  /** The shape fallback's fill. */
  readonly color?: number;
}

/**
 * Two-bone IK: turns `upper` and `lower` so the end of `lower` (its `length` along +y) lands
 * on the `target` bone's origin. Targets are ordinary bones, so a clip keys them like any
 * other, and parenting one to the board or the pedals keeps a foot there.
 */
export interface IkDef {
  readonly name: string;
  readonly upper: string;
  readonly lower: string;
  readonly target: string;
  /** 1 bends the joint one way, -1 the other: knees forward, elbows back. */
  readonly bend: 1 | -1;
  /** A bone under `lower` (a foot, a hand) that takes the target's rotation, so it sits flat on what it stands on. */
  readonly align?: string;
  /** 0 is the keyed pose, 1 the solved one. Default 1; clips may key it. */
  readonly mix?: number;
}

export interface Skeleton {
  readonly version: 1;
  readonly rider: string;
  /** Rig units from the ground to the top of the head at rest: the layer scales the rig to this. */
  readonly height: number;
  /** Rig units per atlas pixel. */
  readonly artScale: number;
  readonly bones: readonly BoneDef[];
  readonly frames: readonly FrameDef[];
  readonly slots: readonly SlotDef[];
  /** Slot names, back to front. */
  readonly order: readonly string[];
  readonly ik: readonly IkDef[];
}

export type Ease = 'linear' | 'in' | 'out' | 'inOut' | 'step' | 'outBack';

/** `[progress, value, ease]`: the ease shapes the segment that arrives at this key. Default `inOut`. */
export type Key = readonly [number, number] | readonly [number, number, Ease];
export type Track = readonly Key[];

export type BoneChannel = 'x' | 'y' | 'rot' | 'sx' | 'sy';

/** A slot swap: from this progress on the slot shows `frame` (null hides it). */
export type SwapKey = readonly [number, string | null];
/** A draw-order change: from this progress on, slots are drawn in this order. */
export type OrderKey = readonly [number, readonly string[]];

/**
 * One animation, keyed by progress 0 to 1 rather than seconds, so the timeline's beat length,
 * turbo and skip decide its speed. `x`, `y` and `rot` keys add to the rest pose; `sx` and
 * `sy` multiply it, so a clip that keys nothing shows the rest pose.
 */
export interface Clip {
  readonly version: 1;
  readonly id: string;
  /** The progress drawn under reduced motion: one still pose instead of the motion. */
  readonly still: number;
  /** Keys 0 and 1 match: the clip can repeat (the idle). */
  readonly loop?: boolean;
  readonly bones: { readonly [bone: string]: { readonly [C in BoneChannel]?: Track } };
  readonly slots?: { readonly [slot: string]: readonly SwapKey[] };
  readonly order?: readonly OrderKey[];
  readonly ik?: { readonly [constraint: string]: Track };
}

/** A 2D affine transform: x' = a·x + c·y + tx, y' = b·x + d·y + ty (PixiJS's Matrix layout). */
export interface Affine {
  readonly a: number;
  readonly b: number;
  readonly c: number;
  readonly d: number;
  readonly tx: number;
  readonly ty: number;
}

/** One slot as drawn at one moment. */
export interface DrawItem {
  readonly slot: string;
  /** The frame to draw; null draws nothing. */
  readonly frame: string | null;
  /** From the slot's frame to rig units (bone world × slot offset). The art scale is applied by the layer. */
  readonly matrix: Affine;
  readonly tint: number;
  readonly color: number;
}

export interface Pose {
  /** Each bone's world transform, in rig units. */
  readonly bones: ReadonlyMap<string, Affine>;
  /** Every slot, back to front. */
  readonly draws: readonly DrawItem[];
}
