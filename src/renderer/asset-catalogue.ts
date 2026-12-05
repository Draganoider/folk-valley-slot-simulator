import type { InjuryLevel, RiderId } from '../engine';

/**
 * Which shipped art exists, and which file to use for each thing the scene draws. Pure: it
 * is built from the list of files under `src/assets/` (`textures.ts` gets that list from
 * Vite), so the fallback rules are tested in Node. Every lookup returns null when the art
 * is not there yet, and the scene then draws its placeholder: art arrives piece by piece
 * without the game ever breaking.
 *
 * File names are the asset script's (docs/art/README.md): `symbols/symbol-<id>-<size>.webp`,
 * `scenes/scene-<name>-<width>.webp`, `cards/card-<rider>-<level>[-<injury>][-mild].webp`,
 * `riders/rider-<rider>-atlas.webp` with its frame map `.json`.
 */

/** A held frame's key, as `CardView.heldFrame` gives it. */
export interface HeldFrameKey {
  readonly rider: RiderId;
  readonly level: InjuryLevel;
  readonly injuryId: string | null;
  readonly bloodHidden: boolean;
}

export interface AtlasFiles {
  /** The atlas image's URL. */
  readonly image: string;
  /** The parsed frame map (PixiJS spritesheet JSON). */
  readonly frames: unknown;
}

export interface AssetCatalogue {
  /** The reel symbol `symbol` (`wild` for a wild reel) for a cell `pixels` device pixels wide. */
  symbol(symbol: string, pixels: number): string | null;
  /** The scene plate `name` (`valley-base`, `valley-session`) for a stage `pixels` device pixels wide. */
  scene(name: string, pixels: number): string | null;
  /** The painted held frame for a card; never one with blood when the key says blood is hidden. */
  card(key: HeldFrameKey): string | null;
  riderAtlas(rider: RiderId): AtlasFiles | null;
  /** Every URL the catalogue knows, for preloading. */
  readonly urls: readonly string[];
}

const SIZED = /^(symbols|scenes)\/((?:symbol|scene)-[a-z0-9-]+)-(\d+)\.webp$/;
const CARD = /^cards\/(card-[a-z0-9-]+)\.webp$/;
const RIDER = /^riders\/(rider-[a-z0-9-]+-atlas)\.webp$/;

/** `../assets/symbols/symbol-cone-512.webp` (a glob key) → `symbols/symbol-cone-512.webp`. */
export function assetPath(globKey: string): string {
  const at = globKey.lastIndexOf('assets/');
  return at < 0 ? globKey : globKey.slice(at + 'assets/'.length);
}

/** The card ids to try for a held frame, most specific first (docs/art/README.md). */
export function cardIdsFor(key: HeldFrameKey): readonly string[] {
  const level = key.level === 'patched-up' ? 'patched' : key.level;
  const base = `card-${key.rider}-${level}`;
  const ids = key.injuryId === null ? [base] : [`${base}-${key.injuryId}`, base];
  // Under gore Mild only a card painted for Mild may show (DR-009): a missing `-mild` card
  // falls back to the placeholder, which draws no blood, never to the Full card.
  return key.bloodHidden ? ids.map((id) => `${id}-mild`) : ids;
}

/** The smallest size at least `pixels`, or the largest there is. */
export function pickSize(sizes: ReadonlyMap<number, string>, pixels: number): string | null {
  const ordered = [...sizes.keys()].sort((a, b) => a - b);
  if (ordered.length === 0) return null;
  const fit = ordered.find((size) => size >= pixels) ?? ordered[ordered.length - 1]!;
  return sizes.get(fit)!;
}

/**
 * @param files each shipped file's path relative to `src/assets/`, mapped to its URL
 * @param frameMaps each atlas frame map's path relative to `src/assets/`, mapped to its parsed JSON
 */
export function buildCatalogue(files: { readonly [path: string]: string }, frameMaps: { readonly [path: string]: unknown } = {}): AssetCatalogue {
  const sized = new Map<string, Map<number, string>>();
  const cards = new Map<string, string>();
  const atlases = new Map<string, AtlasFiles>();

  for (const [path, url] of Object.entries(files)) {
    const s = SIZED.exec(path);
    if (s !== null) {
      const id = s[2]!;
      const sizes = sized.get(id) ?? new Map<number, string>();
      sizes.set(Number(s[3]), url);
      sized.set(id, sizes);
      continue;
    }
    const c = CARD.exec(path);
    if (c !== null) {
      cards.set(c[1]!, url);
      continue;
    }
    const r = RIDER.exec(path);
    if (r !== null) {
      // An atlas without its frame map cannot be cut into parts, so it counts as missing.
      const frames = frameMaps[`riders/${r[1]}.json`];
      if (frames !== undefined) atlases.set(r[1]!, { image: url, frames });
    }
  }

  return {
    symbol: (symbol, pixels) => pickSize(sized.get(`symbol-${symbol}`) ?? new Map(), pixels),
    scene: (name, pixels) => pickSize(sized.get(`scene-${name}`) ?? new Map(), pixels),
    card: (key) => {
      for (const id of cardIdsFor(key)) {
        const url = cards.get(id);
        if (url !== undefined) return url;
      }
      return null;
    },
    riderAtlas: (rider) => atlases.get(`rider-${rider}-atlas`) ?? null,
    urls: [...[...sized.values()].flatMap((m) => [...m.values()]), ...cards.values(), ...[...atlases.values()].map((a) => a.image)],
  };
}
