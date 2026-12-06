import { describe, expect, it } from 'vitest';
import { packAtlas, frameMap } from '../../scripts/assets/atlas';
import { clampAlpha, contentBounds, cropRgba, erodeAlpha, fitInside, largestComponent, type Rgba } from '../../scripts/assets/image-ops';

/** An image from a grid of alpha values; colour is a fixed grey. */
function alphaImage(rows: readonly (readonly number[])[]): Rgba {
  const height = rows.length;
  const width = rows[0]!.length;
  const data = new Uint8Array(width * height * 4);
  rows.forEach((row, y) =>
    row.forEach((a, x) => {
      data.set([128, 128, 128, a], (y * width + x) * 4);
    }),
  );
  return { data, width, height };
}

function alphas(image: Rgba): number[][] {
  const out: number[][] = [];
  for (let y = 0; y < image.height; y++) {
    const row: number[] = [];
    for (let x = 0; x < image.width; x++) row.push(image.data[(y * image.width + x) * 4 + 3]!);
    out.push(row);
  }
  return out;
}

describe('alpha clean-up', () => {
  it('clamps the generator haze to 0 and its never-opaque subject to 255', () => {
    const image = alphaImage([[0, 10, 24, 25, 112, 199, 200, 245, 255]]);
    expect(alphas(clampAlpha(image, 24, 200))).toEqual([[0, 0, 0, 1, 128, 254, 255, 255, 255]]);
    // The colour is left alone, and the input is not changed.
    expect(clampAlpha(image, 24, 200).data[0]).toBe(128);
    expect(image.data[7]).toBe(10);
  });

  it('erodes one pixel off every alpha edge, the image border included', () => {
    const image = alphaImage([
      [255, 255, 255, 255, 0],
      [255, 255, 255, 255, 0],
      [255, 255, 255, 255, 0],
      [255, 255, 255, 255, 0],
    ]);
    expect(alphas(erodeAlpha(image, 1))).toEqual([
      [0, 0, 0, 0, 0],
      [0, 255, 255, 0, 0],
      [0, 255, 255, 0, 0],
      [0, 0, 0, 0, 0],
    ]);
    expect(alphas(erodeAlpha(image, 0))).toEqual(alphas(image));
  });

  it('finds the content and crops to it', () => {
    const image = alphaImage([
      [0, 0, 0, 0],
      [0, 0, 9, 0],
      [0, 7, 0, 0],
      [0, 0, 0, 0],
    ]);
    const bounds = contentBounds(image);
    expect(bounds).toEqual({ x: 1, y: 1, w: 2, h: 2 });
    expect(alphas(cropRgba(image, bounds!))).toEqual([
      [0, 9],
      [7, 0],
    ]);
    expect(contentBounds(alphaImage([[0, 0]]))).toBeNull();
    expect(() => cropRgba(image, { x: 3, y: 0, w: 2, h: 1 })).toThrow(RangeError);
  });

  it('keeps only the largest connected piece when asked', () => {
    const image = alphaImage([
      [9, 0, 0, 0, 0],
      [0, 0, 5, 5, 0],
      [0, 0, 5, 0, 5],
      [0, 0, 0, 0, 0],
    ]);
    // The diagonal joins the right-hand piece (8-connected); the lone corner pixel goes.
    expect(alphas(largestComponent(image))).toEqual([
      [0, 0, 0, 0, 0],
      [0, 0, 5, 5, 0],
      [0, 0, 5, 0, 5],
      [0, 0, 0, 0, 0],
    ]);
  });

  it('fits content inside the safe margin, centred, in whole pixels', () => {
    // A square symbol in a 512 cell with 6% margins: 451 px, centred.
    expect(fitInside(1000, 1000, 512, 512, 0.06)).toEqual({ x: 30, y: 30, w: 451, h: 451 });
    // A wide subject in a portrait card is limited by the width.
    expect(fitInside(400, 100, 800, 1000, 0)).toEqual({ x: 0, y: 400, w: 800, h: 200 });
  });
});

describe('atlas packing', () => {
  const parts = [
    { name: 'torso', w: 300, h: 420 },
    { name: 'head', w: 200, h: 240 },
    { name: 'forearm', w: 90, h: 260 },
    { name: 'shin', w: 120, h: 400 },
    { name: 'hand', w: 80, h: 80 },
  ];

  it('places every part inside the atlas without overlap, padded', () => {
    const packing = packAtlas(parts, 2, 2048);
    expect(packing.placements.map((p) => p.name)).toEqual(['forearm', 'hand', 'head', 'shin', 'torso']);
    expect(packing.width % 4).toBe(0);
    expect(packing.height % 4).toBe(0);
    for (const a of packing.placements) {
      expect(a.x).toBeGreaterThanOrEqual(2);
      expect(a.y).toBeGreaterThanOrEqual(2);
      expect(a.x + a.w + 2).toBeLessThanOrEqual(packing.width);
      expect(a.y + a.h + 2).toBeLessThanOrEqual(packing.height);
      for (const b of packing.placements) {
        if (a === b) continue;
        const apart = a.x + a.w + 2 <= b.x || b.x + b.w + 2 <= a.x || a.y + a.h + 2 <= b.y || b.y + b.h + 2 <= a.y;
        expect(apart, `${a.name} and ${b.name} overlap`).toBe(true);
      }
    }
    // Same parts in another order, same atlas.
    expect(packAtlas([...parts].reverse(), 2, 2048)).toEqual(packing);
  });

  it('refuses parts that cannot fit in 2048 × 2048', () => {
    expect(() => packAtlas([{ name: 'plate', w: 2100, h: 10 }])).toThrow(/"plate" is 2100×10, too big/);
    const many = Array.from({ length: 20 }, (_, i) => ({ name: `p${i}`, w: 1000, h: 1000 }));
    expect(() => packAtlas(many)).toThrow(/do not fit in a 2048×2048 atlas/);
    expect(() => packAtlas([])).toThrow(/at least one part/);
  });

  it('writes a PixiJS spritesheet frame map with each pivot as the anchor', () => {
    const packing = packAtlas([{ name: 'head', w: 10, h: 20 }], 2, 2048);
    const map = frameMap(packing, 'rider-kerb-atlas.webp', { head: [0.5, 0.9] });
    expect(map.frames.head).toEqual({
      frame: { x: 2, y: 2, w: 10, h: 20 },
      rotated: false,
      trimmed: false,
      spriteSourceSize: { x: 0, y: 0, w: 10, h: 20 },
      sourceSize: { w: 10, h: 20 },
      anchor: { x: 0.5, y: 0.9 },
    });
    expect(map.meta).toMatchObject({ image: 'rider-kerb-atlas.webp', size: { w: packing.width, h: packing.height }, scale: 1 });
    expect(frameMap(packing, 'x.webp', {}).frames.head!.anchor).toEqual({ x: 0.5, y: 0.5 });
  });
});
