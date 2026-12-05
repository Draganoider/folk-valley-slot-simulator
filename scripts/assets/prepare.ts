import sharp from 'sharp';
import { ATLAS_PADDING, frameMap, packAtlas, type FrameMap } from './atlas';
import { cleanAlpha, contentBounds, cropRgba, fitInside, largestComponent, type Rgba } from './image-ops';
import { alphaOf, atlasPaths, FAMILY_SPECS, marginOf, qualityOf, targetsOf, type AtlasAsset, type ImageAsset, type Rect } from './manifest';

/**
 * The image work of `npm run assets`, with sharp (libvips): decode, clean, trim, pad,
 * resize, pack and encode. Returns bytes; `run.ts` decides what is written.
 */

/** Alpha quality and effort from art-direction section 7: alpha near-lossless, the encoder's slowest, smallest setting. */
export const WEBP_ALPHA_QUALITY = 90;
export const WEBP_EFFORT = 6;

export interface Output {
  /** Relative to `src/assets/`. */
  readonly path: string;
  readonly bytes: Uint8Array;
}

/** Reads an original as RGBA, cut to `crop` when given. */
export async function readRgba(file: Uint8Array, crop?: Rect): Promise<Rgba> {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const image: Rgba = { data: new Uint8Array(data.buffer, data.byteOffset, data.byteLength), width: info.width, height: info.height };
  return crop === undefined ? image : cropRgba(image, crop);
}

function fromRgba(image: Rgba): ReturnType<typeof sharp> {
  return sharp(image.data, { raw: { width: image.width, height: image.height, channels: 4 } });
}

/** Clean alpha and trim to content; throws when nothing is left. */
function cleanAndTrim(image: Rgba, asset: ImageAsset | AtlasAsset, what: string, isolate = false): Rgba {
  const clean = alphaOf(asset);
  const clamped = clean === null ? image : cleanAlpha(image, clean);
  const cleaned = isolate ? largestComponent(clamped) : clamped;
  const bounds = contentBounds(cleaned);
  if (bounds === null) throw new Error(`${what} is fully transparent after the alpha clamp; check the original or lower "alpha.low"`);
  return cropRgba(cleaned, bounds);
}

/** Every target file of a single-image asset. */
export async function prepareImage(asset: ImageAsset, original: Uint8Array): Promise<readonly Output[]> {
  const spec = FAMILY_SPECS[asset.family];
  const quality = qualityOf(asset);
  const image = await readRgba(original, asset.crop);
  const outputs: Output[] = [];

  if (spec.transparent) {
    const content = cleanAndTrim(image, asset, asset.id);
    for (const target of targetsOf(asset)) {
      const place = fitInside(content.width, content.height, target.width, target.height, marginOf(asset));
      const bytes = await fromRgba(content)
        .resize(place.w, place.h, { fit: 'fill', kernel: 'lanczos3' })
        .extend({
          top: place.y,
          left: place.x,
          bottom: target.height - place.y - place.h,
          right: target.width - place.x - place.w,
          background: { r: 0, g: 0, b: 0, alpha: 0 },
        })
        .webp({ quality, alphaQuality: WEBP_ALPHA_QUALITY, effort: WEBP_EFFORT })
        .toBuffer();
      outputs.push({ path: target.path, bytes });
    }
    return outputs;
  }

  for (const target of targetsOf(asset)) {
    // Scenes fill the frame and lose what overhangs; tiles are stretched, never cropped, so a seamless tile stays seamless.
    const bytes = await fromRgba(image)
      .removeAlpha()
      .resize(target.width, target.height, { fit: asset.family === 'tile' ? 'fill' : 'cover', position: 'centre', kernel: 'lanczos3' })
      .webp({ quality, effort: WEBP_EFFORT })
      .toBuffer();
    outputs.push({ path: target.path, bytes });
  }
  return outputs;
}

/** A rider's atlas image and its frame map. `originals` maps each part's original path to its bytes. */
export async function prepareAtlas(asset: AtlasAsset, originals: ReadonlyMap<string, Uint8Array>): Promise<readonly Output[]> {
  const decoded = new Map<string, Rgba>();
  const parts: { name: string; image: Rgba }[] = [];
  for (const part of asset.parts) {
    let source = decoded.get(part.original);
    if (source === undefined) {
      const file = originals.get(part.original);
      if (file === undefined) throw new Error(`${asset.id}: no bytes for ${part.original}`);
      source = await readRgba(file);
      decoded.set(part.original, source);
    }
    const region = part.crop === undefined ? source : cropRgba(source, part.crop);
    const trimmed = cleanAndTrim(region, asset, `${asset.id} part "${part.name}"`, part.isolate === true);
    const scale = (asset.scale ?? 1) * (part.scale ?? 1);
    if (scale === 1) {
      parts.push({ name: part.name, image: trimmed });
      continue;
    }
    const w = Math.max(1, Math.round(trimmed.width * scale));
    const h = Math.max(1, Math.round(trimmed.height * scale));
    const { data } = await fromRgba(trimmed).resize(w, h, { fit: 'fill', kernel: 'lanczos3' }).raw().toBuffer({ resolveWithObject: true });
    parts.push({ name: part.name, image: { data: new Uint8Array(data.buffer, data.byteOffset, data.byteLength), width: w, height: h } });
  }

  const packing = packAtlas(parts.map((p) => ({ name: p.name, w: p.image.width, h: p.image.height })), ATLAS_PADDING);
  const byName = new Map(parts.map((p) => [p.name, p.image]));
  const image = await sharp({ create: { width: packing.width, height: packing.height, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(
      packing.placements.map((p) => {
        const part = byName.get(p.name)!;
        return { input: Buffer.from(part.data.buffer, part.data.byteOffset, part.data.byteLength), raw: { width: part.width, height: part.height, channels: 4 as const }, left: p.x, top: p.y };
      }),
    )
    .webp({ quality: qualityOf(asset), alphaQuality: WEBP_ALPHA_QUALITY, effort: WEBP_EFFORT })
    .toBuffer();

  const paths = atlasPaths(asset);
  const pivots = Object.fromEntries(asset.parts.map((p) => [p.name, p.pivot]));
  const map: FrameMap = frameMap(packing, paths.image.slice(paths.image.lastIndexOf('/') + 1), pivots);
  return [
    { path: paths.image, bytes: image },
    { path: paths.frames, bytes: new TextEncoder().encode(`${JSON.stringify(map, null, 2)}\n`) },
  ];
}
