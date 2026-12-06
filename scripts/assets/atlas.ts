import { ATLAS_MAX } from './manifest';

/**
 * Packs a rider's rig parts into one atlas and writes the frame map PixiJS loads as a
 * `Spritesheet` (DR-007). Pure: sharp composes the image from the placements.
 */

export interface PartSize {
  readonly name: string;
  readonly w: number;
  readonly h: number;
}

export interface Placement extends PartSize {
  readonly x: number;
  readonly y: number;
}

export interface Packing {
  readonly width: number;
  readonly height: number;
  readonly placements: readonly Placement[];
}

/** Transparent pixels between parts and around the edge, so filtering never bleeds one part into another. */
export const ATLAS_PADDING = 2;

/**
 * Shelf packing, tallest first, trying every width in steps of 32 and keeping the smallest
 * area (the squarer one on a tie). Deterministic: the same parts always pack the same way.
 * Throws when the parts cannot fit in `max`×`max`.
 */
export function packAtlas(parts: readonly PartSize[], padding = ATLAS_PADDING, max = ATLAS_MAX): Packing {
  if (parts.length === 0) throw new Error('an atlas needs at least one part');
  const order = [...parts].sort((a, b) => b.h - a.h || b.w - a.w || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  const widest = Math.max(...order.map((p) => p.w)) + 2 * padding;
  if (widest > max || Math.max(...order.map((p) => p.h)) + 2 * padding > max) {
    const big = order.find((p) => p.w + 2 * padding > max || p.h + 2 * padding > max)!;
    throw new Error(`the part "${big.name}" is ${big.w}×${big.h}, too big for a ${max}×${max} atlas; scale it down`);
  }

  let best: Packing | null = null;
  for (let width = Math.ceil(widest / 32) * 32; width <= max; width += 32) {
    const packed = shelf(order, Math.min(width, max), padding);
    if (packed.height > max) continue;
    const area = packed.width * packed.height;
    const bestArea = best === null ? Infinity : best.width * best.height;
    if (area < bestArea || (area === bestArea && best !== null && Math.max(packed.width, packed.height) < Math.max(best.width, best.height))) {
      best = packed;
    }
  }
  if (best === null) throw new Error(`the ${parts.length} parts do not fit in a ${max}×${max} atlas; scale them down or split the rig`);
  return best;
}

function shelf(order: readonly PartSize[], width: number, padding: number): Packing {
  const placements: Placement[] = [];
  let x = padding;
  let y = padding;
  let shelfHeight = 0;
  let usedWidth = 0;
  for (const part of order) {
    if (x + part.w + padding > width) {
      y += shelfHeight + padding;
      x = padding;
      shelfHeight = 0;
    }
    placements.push({ ...part, x, y });
    x += part.w + padding;
    usedWidth = Math.max(usedWidth, x);
    shelfHeight = Math.max(shelfHeight, part.h);
  }
  const height = y + shelfHeight + padding;
  // Multiples of 4 suit block-based GPU uploads and WebP's macroblocks.
  return { width: roundUp4(usedWidth), height: roundUp4(height), placements: placements.sort(byName) };
}

function roundUp4(n: number): number {
  return Math.ceil(n / 4) * 4;
}

function byName(a: PartSize, b: PartSize): number {
  return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
}

/** PixiJS 8's spritesheet JSON (the TexturePacker "hash" format), with a per-frame anchor for the rig's pivots. */
export interface FrameMap {
  readonly frames: {
    readonly [name: string]: {
      readonly frame: { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
      readonly rotated: false;
      readonly trimmed: false;
      readonly spriteSourceSize: { readonly x: 0; readonly y: 0; readonly w: number; readonly h: number };
      readonly sourceSize: { readonly w: number; readonly h: number };
      readonly anchor: { readonly x: number; readonly y: number };
    };
  };
  readonly meta: {
    readonly app: string;
    readonly version: string;
    readonly image: string;
    readonly format: 'RGBA8888';
    readonly size: { readonly w: number; readonly h: number };
    readonly scale: 1;
  };
}

export function frameMap(packing: Packing, image: string, pivots: { readonly [name: string]: readonly [number, number] | undefined }): FrameMap {
  const frames: { [name: string]: FrameMap['frames'][string] } = {};
  for (const p of packing.placements) {
    const [ax, ay] = pivots[p.name] ?? [0.5, 0.5];
    frames[p.name] = {
      frame: { x: p.x, y: p.y, w: p.w, h: p.h },
      rotated: false,
      trimmed: false,
      spriteSourceSize: { x: 0, y: 0, w: p.w, h: p.h },
      sourceSize: { w: p.w, h: p.h },
      anchor: { x: ax, y: ay },
    };
  }
  return {
    frames,
    meta: { app: 'folk-valley npm run assets', version: '1', image, format: 'RGBA8888', size: { w: packing.width, h: packing.height }, scale: 1 },
  };
}
