import type { AlphaClean, Rect } from './manifest';

/**
 * Pixel operations on raw RGBA buffers (4 bytes a pixel, rows top to bottom). Pure, so the
 * alpha clean-up of art-direction section 5 is tested on a few hand-made pixels; sharp does
 * the decoding, resizing and encoding around them.
 */

export interface Rgba {
  readonly data: Uint8Array;
  readonly width: number;
  readonly height: number;
}

/** Alpha <= low becomes 0, >= high becomes 255, linear in between. Fixes the generator's never-opaque subjects and faint haze. */
export function clampAlpha(image: Rgba, low: number, high: number): Rgba {
  const data = Uint8Array.from(image.data);
  const span = high - low;
  for (let i = 3; i < data.length; i += 4) {
    const a = data[i]!;
    data[i] = a <= low ? 0 : a >= high ? 255 : Math.round(((a - low) / span) * 255);
  }
  return { ...image, data };
}

/** Takes `px` pixels off every alpha edge (a 3×3 minimum, `px` times), removing the matting's colour fringe. */
export function erodeAlpha(image: Rgba, px: number): Rgba {
  const { width, height } = image;
  let data = Uint8Array.from(image.data);
  for (let pass = 0; pass < px; pass++) {
    const next = Uint8Array.from(data);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let min = 255;
        for (let dy = -1; dy <= 1 && min > 0; dy++) {
          const yy = y + dy;
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx;
            // Outside the image counts as transparent, so content touching the border is eroded too.
            const a = yy < 0 || yy >= height || xx < 0 || xx >= width ? 0 : data[(yy * width + xx) * 4 + 3]!;
            if (a < min) min = a;
          }
        }
        next[(y * width + x) * 4 + 3] = min;
      }
    }
    data = next;
  }
  return { ...image, data };
}

export function cleanAlpha(image: Rgba, clean: AlphaClean): Rgba {
  return erodeAlpha(clampAlpha(image, clean.low, clean.high), clean.erode);
}

/** The smallest rectangle holding every pixel with alpha above 0; null when the image is empty. */
export function contentBounds(image: Rgba): Rect | null {
  const { data, width, height } = image;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3]! > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  return maxX < 0 ? null : { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

export function cropRgba(image: Rgba, rect: Rect): Rgba {
  const { x, y, w, h } = rect;
  if (x < 0 || y < 0 || w <= 0 || h <= 0 || x + w > image.width || y + h > image.height) {
    throw new RangeError(`crop ${x},${y} ${w}×${h} is outside the ${image.width}×${image.height} image`);
  }
  const data = new Uint8Array(w * h * 4);
  for (let row = 0; row < h; row++) {
    const from = ((y + row) * image.width + x) * 4;
    data.set(image.data.subarray(from, from + w * 4), row * w * 4);
  }
  return { data, width: w, height: h };
}

/**
 * Where content of `w`×`h` goes inside a `targetW`×`targetH` canvas with `margin` (a fraction
 * of each side) kept empty: scaled to fit, centred. Whole pixels, so the output is stable.
 */
export function fitInside(w: number, h: number, targetW: number, targetH: number, margin: number): Rect {
  const innerW = Math.max(1, Math.round(targetW * (1 - 2 * margin)));
  const innerH = Math.max(1, Math.round(targetH * (1 - 2 * margin)));
  const scale = Math.min(innerW / w, innerH / h);
  const rw = Math.max(1, Math.min(innerW, Math.round(w * scale)));
  const rh = Math.max(1, Math.min(innerH, Math.round(h * scale)));
  return { x: Math.floor((targetW - rw) / 2), y: Math.floor((targetH - rh) / 2), w: rw, h: rh };
}

/**
 * Keeps only the largest connected piece of content (alpha above 0, 8-connected) and clears
 * the rest. A part cut from a generated sheet by a grid crop often catches the edge of its
 * neighbour; this drops it, so the part trims to itself.
 */
export function largestComponent(image: Rgba): Rgba {
  const { width, height } = image;
  const data = Uint8Array.from(image.data);
  const label = new Int32Array(width * height);
  const stack: number[] = [];
  let best = 0;
  let bestSize = 0;
  let next = 0;
  for (let start = 0; start < label.length; start++) {
    if (label[start] !== 0 || data[start * 4 + 3] === 0) continue;
    next++;
    let size = 0;
    label[start] = next;
    stack.push(start);
    while (stack.length > 0) {
      const p = stack.pop()!;
      size++;
      const px = p % width;
      const py = (p - px) / width;
      for (let dy = -1; dy <= 1; dy++) {
        const yy = py + dy;
        if (yy < 0 || yy >= height) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const xx = px + dx;
          if (xx < 0 || xx >= width) continue;
          const q = yy * width + xx;
          if (label[q] === 0 && data[q * 4 + 3] !== 0) {
            label[q] = next;
            stack.push(q);
          }
        }
      }
    }
    if (size > bestSize) {
      bestSize = size;
      best = next;
    }
  }
  for (let p = 0; p < label.length; p++) if (label[p] !== best) data[p * 4 + 3] = 0;
  return { ...image, data };
}
