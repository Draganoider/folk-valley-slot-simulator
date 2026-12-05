import { INJURY_LEVELS } from '../../src/engine';

/**
 * The asset manifest (`scripts/assets/manifest.json`): which original under `art-source/`
 * each shipped asset is made from, how it is prepared, and what its provenance entry says.
 * Validation is pure, so the rules are tested without images; `run.ts` does the file work.
 */

export const MANIFEST_VERSION = 1;

/** The asset families of docs/research/art-direction.md section 6. */
export const FAMILIES = ['symbol', 'scene', 'scene-portrait', 'card', 'tile', 'rider-atlas'] as const;
export type Family = (typeof FAMILIES)[number];

/** The injury level a reviewer checked the art against (rule 8, DR-009); `none` for no injury. */
export const RULE8_LEVELS = ['none', ...INJURY_LEVELS] as const;
export type Rule8 = (typeof RULE8_LEVELS)[number];

export const QUALITY_MIN = 80;
export const QUALITY_MAX = 88;
/** The largest atlas side (DR-007): every WebGL device the game targets takes 2048. */
export const ATLAS_MAX = 2048;

export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

/** The alpha clamp of art-direction section 5: alpha <= low becomes 0, >= high 255, linear between, then `erode` px off the edge. */
export interface AlphaClean {
  readonly low: number;
  readonly high: number;
  readonly erode: number;
}

/** What a provenance entry says when the asset does not say otherwise. */
export interface ProvenanceDefaults {
  readonly source: string;
  readonly license: string;
  readonly generator?: string;
}

interface AssetBase {
  /** Lowercase kebab case, `<family prefix>-<subject>`, for example `symbol-helmet`. */
  readonly id: string;
  readonly family: Family;
  /** When the original was made, YYYY-MM-DD. */
  readonly date: string;
  /** The committed prompt record(s), `docs/art/prompts/<id>.md`. */
  readonly prompt: string | readonly string[];
  readonly rule8: Rule8;
  readonly source?: string;
  readonly license?: string;
  readonly generator?: string;
  /** WebP quality, 80 to 88; the family's default otherwise. */
  readonly quality?: number;
}

export interface ImageAsset extends AssetBase {
  readonly family: Exclude<Family, 'rider-atlas'>;
  /** The chosen original, a path under `art-source/`. */
  readonly original: string;
  /** A region of the original to use, in its pixels; the whole image otherwise. */
  readonly crop?: Rect;
  /** Transparent families only. */
  readonly alpha?: AlphaClean;
  /** Transparent families only: the empty border kept around the trimmed content, as a fraction of each side. */
  readonly margin?: number;
}

export interface AtlasPart {
  /** The frame's name in the atlas, for example `head-grin` or `forearm-near`. `standee` is a whole neutral figure. */
  readonly name: string;
  readonly original: string;
  readonly crop?: Rect;
  /** The manual scale pass against the master sheet (DR-015), on top of the atlas's own scale. */
  readonly scale?: number;
  /** The joint the part turns about, 0 to 1 across the trimmed part; the centre otherwise. */
  readonly pivot?: readonly [number, number];
  /** Keep only the largest connected piece, dropping the edges of neighbours a grid crop caught. */
  readonly isolate?: boolean;
}

export interface AtlasAsset extends AssetBase {
  readonly family: 'rider-atlas';
  readonly parts: readonly AtlasPart[];
  /** Applied to every part, before each part's own scale. */
  readonly scale?: number;
  readonly alpha?: AlphaClean;
}

export type Asset = ImageAsset | AtlasAsset;

export interface Manifest {
  readonly version: typeof MANIFEST_VERSION;
  readonly defaults: ProvenanceDefaults;
  readonly assets: readonly Asset[];
}

/** How a family is prepared: whether it keeps alpha, its default clean-up, and its id prefix. */
export interface FamilySpec {
  readonly prefix: string;
  readonly transparent: boolean;
  readonly quality: number;
  readonly alpha: AlphaClean | null;
  readonly margin: number;
}

export const FAMILY_SPECS: { readonly [F in Family]: FamilySpec } = {
  symbol: { prefix: 'symbol', transparent: true, quality: 88, alpha: { low: 24, high: 200, erode: 1 }, margin: 0.06 },
  scene: { prefix: 'scene', transparent: false, quality: 80, alpha: null, margin: 0 },
  'scene-portrait': { prefix: 'scene', transparent: false, quality: 80, alpha: null, margin: 0 },
  card: { prefix: 'card', transparent: true, quality: 86, alpha: { low: 24, high: 200, erode: 1 }, margin: 0.03 },
  tile: { prefix: 'tile', transparent: false, quality: 82, alpha: null, margin: 0 },
  // Rig sheets come back with a faint haze over the whole background (art-direction section 5).
  'rider-atlas': { prefix: 'rider', transparent: true, quality: 88, alpha: { low: 64, high: 200, erode: 1 }, margin: 0 },
};

/** One file the pipeline writes, relative to `src/assets/`. */
export interface Target {
  readonly path: string;
  readonly width: number;
  readonly height: number;
}

/**
 * The files an image asset becomes (art-direction section 6). A rider atlas becomes
 * `riders/<id>.webp` and its frame map `riders/<id>.json`, sized by packing.
 */
export function targetsOf(asset: ImageAsset): readonly Target[] {
  const { id } = asset;
  switch (asset.family) {
    case 'symbol':
      return [
        { path: `symbols/${id}-512.webp`, width: 512, height: 512 },
        { path: `symbols/${id}-256.webp`, width: 256, height: 256 },
      ];
    case 'scene':
      return [
        { path: `scenes/${id}-1920.webp`, width: 1920, height: 1080 },
        { path: `scenes/${id}-1280.webp`, width: 1280, height: 720 },
      ];
    case 'scene-portrait':
      // Phones get one size: a portrait screen is small, so it never needs the 1920 plate's width.
      return [{ path: `scenes/${id}-1024.webp`, width: 1024, height: 1536 }];
    case 'card':
      return [{ path: `cards/${id}.webp`, width: 800, height: 1000 }];
    case 'tile':
      return [{ path: `tiles/${id}.webp`, width: 512, height: 512 }];
  }
}

export function atlasPaths(asset: AtlasAsset): { readonly image: string; readonly frames: string } {
  return { image: `riders/${asset.id}.webp`, frames: `riders/${asset.id}.json` };
}

/** Every path an asset writes, relative to `src/assets/`. */
export function outputPathsOf(asset: Asset): readonly string[] {
  if (asset.family === 'rider-atlas') {
    const p = atlasPaths(asset);
    return [p.image, p.frames];
  }
  return targetsOf(asset).map((t) => t.path);
}

export function originalsOf(asset: Asset): readonly string[] {
  if (asset.family !== 'rider-atlas') return [asset.original];
  return [...new Set(asset.parts.map((p) => p.original))];
}

export function promptsOf(asset: Asset): readonly string[] {
  return typeof asset.prompt === 'string' ? [asset.prompt] : asset.prompt;
}

export function qualityOf(asset: Asset): number {
  return asset.quality ?? FAMILY_SPECS[asset.family].quality;
}

export function alphaOf(asset: Asset): AlphaClean | null {
  return FAMILY_SPECS[asset.family].transparent ? (asset.alpha ?? FAMILY_SPECS[asset.family].alpha) : null;
}

export function marginOf(asset: ImageAsset): number {
  return asset.margin ?? FAMILY_SPECS[asset.family].margin;
}

// ------------------------------------------------------------------------------ validation

export class ManifestError extends Error {
  constructor(readonly problems: readonly string[]) {
    super(`The asset manifest has ${problems.length} problem(s):\n${problems.map((p) => `  - ${p}`).join('\n')}`);
    this.name = 'ManifestError';
  }
}

const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const ORIGINAL = /^art-source\/[^\\]+\.(?:png|webp|jpe?g)$/i;
const PROMPT = /^docs\/art\/prompts\/[^\\]+\.md$/;

type Raw = { readonly [key: string]: unknown };

function isObject(value: unknown): value is Raw {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Checks the parsed manifest and returns it typed, or throws a `ManifestError` listing every problem. */
export function validateManifest(raw: unknown): Manifest {
  const problems: string[] = [];
  const say = (where: string, what: string) => problems.push(`${where}: ${what}`);

  if (!isObject(raw)) throw new ManifestError(['the manifest is not a JSON object']);
  if (raw.version !== MANIFEST_VERSION) say('version', `must be ${MANIFEST_VERSION}`);

  const defaults = raw.defaults;
  if (!isObject(defaults)) say('defaults', 'must be an object with "source" and "license"');
  else {
    for (const key of ['source', 'license'] as const) {
      if (!nonEmpty(defaults[key])) say(`defaults.${key}`, 'must be a non-empty string');
    }
    if (defaults.generator !== undefined && !nonEmpty(defaults.generator)) say('defaults.generator', 'must be a non-empty string when given');
  }

  if (!Array.isArray(raw.assets)) {
    say('assets', 'must be an array');
    throw new ManifestError(problems);
  }

  const ids = new Set<string>();
  const outputs = new Map<string, string>();
  raw.assets.forEach((entry: unknown, i: number) => {
    const at = `assets[${i}]`;
    if (!isObject(entry)) return say(at, 'must be an object');
    const where = typeof entry.id === 'string' ? `${at} (${entry.id})` : at;
    const before = problems.length;
    checkAsset(entry, where, say);
    if (problems.length > before) return;
    const asset = entry as unknown as Asset;
    if (ids.has(asset.id)) say(where, `the id "${asset.id}" is used twice`);
    ids.add(asset.id);
    for (const path of outputPathsOf(asset)) {
      const other = outputs.get(path);
      if (other !== undefined && other !== asset.id) say(where, `writes ${path}, which ${other} also writes`);
      outputs.set(path, asset.id);
    }
  });

  if (problems.length > 0) throw new ManifestError(problems);
  return raw as unknown as Manifest;
}

function nonEmpty(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

function inRange(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

function checkAsset(a: Raw, where: string, say: (where: string, what: string) => void): void {
  const family = a.family;
  if (typeof family !== 'string' || !(FAMILIES as readonly string[]).includes(family)) {
    say(where, `"family" must be one of ${FAMILIES.join(', ')}`);
    return;
  }
  const spec = FAMILY_SPECS[family as Family];

  if (typeof a.id !== 'string' || !KEBAB.test(a.id)) say(where, '"id" must be lowercase kebab case');
  else if (!a.id.startsWith(`${spec.prefix}-`)) say(where, `a ${family} id starts with "${spec.prefix}-"`);

  if (typeof a.date !== 'string' || !DATE.test(a.date) || Number.isNaN(Date.parse(a.date))) say(where, '"date" must be a date, YYYY-MM-DD');
  const prompts = typeof a.prompt === 'string' ? [a.prompt] : Array.isArray(a.prompt) && a.prompt.length > 0 ? a.prompt : null;
  if (prompts === null || !prompts.every((p) => typeof p === 'string' && PROMPT.test(p))) {
    say(where, '"prompt" must be a path, or a list of paths, under docs/art/prompts/ ending in .md');
  }
  if (typeof a.rule8 !== 'string' || !(RULE8_LEVELS as readonly string[]).includes(a.rule8)) say(where, `"rule8" must be one of ${RULE8_LEVELS.join(', ')}`);
  for (const key of ['source', 'license', 'generator'] as const) {
    if (a[key] !== undefined && !nonEmpty(a[key])) say(where, `"${key}" must be a non-empty string when given`);
  }
  if (a.quality !== undefined && !(inRange(a.quality, QUALITY_MIN, QUALITY_MAX) && Number.isInteger(a.quality))) {
    say(where, `"quality" must be a whole number from ${QUALITY_MIN} to ${QUALITY_MAX}`);
  }

  if (a.alpha !== undefined) {
    if (!spec.transparent) say(where, `a ${family} is opaque, so it takes no "alpha"`);
    else checkAlpha(a.alpha, where, say);
  }

  if (family === 'rider-atlas') {
    if ('original' in a) say(where, 'a rider atlas lists its originals per part, in "parts"');
    if (a.scale !== undefined && !inRange(a.scale, 0.01, 4)) say(where, '"scale" must be a number from 0.01 to 4');
    if (!Array.isArray(a.parts) || a.parts.length === 0) {
      say(where, '"parts" must be a non-empty array');
      return;
    }
    const names = new Set<string>();
    a.parts.forEach((part: unknown, j: number) => {
      const pw = `${where} parts[${j}]`;
      if (!isObject(part)) return say(pw, 'must be an object');
      if (typeof part.name !== 'string' || !KEBAB.test(part.name)) say(pw, '"name" must be lowercase kebab case');
      else if (names.has(part.name)) say(pw, `the part name "${part.name}" is used twice`);
      else names.add(part.name);
      checkOriginal(part.original, pw, say);
      if (part.crop !== undefined) checkRect(part.crop, pw, say);
      if (part.scale !== undefined && !inRange(part.scale, 0.01, 4)) say(pw, '"scale" must be a number from 0.01 to 4');
      if (part.isolate !== undefined && typeof part.isolate !== 'boolean') say(pw, '"isolate" must be true or false');
      if (part.pivot !== undefined) {
        const p = part.pivot;
        if (!Array.isArray(p) || p.length !== 2 || !p.every((v) => inRange(v, 0, 1))) say(pw, '"pivot" must be [x, y], each from 0 to 1');
      }
    });
    return;
  }

  if ('parts' in a) say(where, `only a rider atlas has "parts"`);
  checkOriginal(a.original, where, say);
  if (a.crop !== undefined) checkRect(a.crop, where, say);
  if (a.margin !== undefined) {
    if (!spec.transparent) say(where, `a ${family} is not trimmed, so it takes no "margin"`);
    else if (!inRange(a.margin, 0, 0.25)) say(where, '"margin" must be a fraction from 0 to 0.25');
  }
}

function checkOriginal(value: unknown, where: string, say: (where: string, what: string) => void): void {
  if (typeof value !== 'string' || !ORIGINAL.test(value) || value.split('/').includes('..')) {
    say(where, '"original" must be a .png, .webp or .jpg path under art-source/, with forward slashes');
  }
}

function checkRect(value: unknown, where: string, say: (where: string, what: string) => void): void {
  const ok =
    isObject(value) &&
    (['x', 'y'] as const).every((k) => Number.isInteger(value[k]) && (value[k] as number) >= 0) &&
    (['w', 'h'] as const).every((k) => Number.isInteger(value[k]) && (value[k] as number) > 0);
  if (!ok) say(where, '"crop" must be {x, y, w, h} in whole pixels, with w and h above 0');
}

function checkAlpha(value: unknown, where: string, say: (where: string, what: string) => void): void {
  const ok =
    isObject(value) &&
    inRange(value.low, 0, 254) &&
    inRange(value.high, 1, 255) &&
    (value.low as number) < (value.high as number) &&
    Number.isInteger(value.erode) &&
    inRange(value.erode, 0, 8);
  if (!ok) say(where, '"alpha" must be {low, high, erode} with 0 <= low < high <= 255 and erode a whole number from 0 to 8');
}
