import { Assets, Spritesheet, Texture, type SpritesheetData } from 'pixi.js';
import type { RiderId } from '../engine';
import { assetPath, buildCatalogue, type AssetCatalogue } from './asset-catalogue';

/**
 * Loads the shipped art for the scene. Vite lists every file under `src/assets/` at build
 * time, so the catalogue knows what exists without a request; a file that is not there is
 * simply absent, and the scene draws its placeholder. Textures load on first use, in the
 * background: a lookup returns null until its texture is ready, then `onReady` asks the scene
 * to draw again. Nothing here can change an outcome (rule 4): it only picks pictures.
 */

const FILES = import.meta.glob<string>('../assets/**/*.webp', { eager: true, query: '?url', import: 'default' });
const FRAME_MAPS = import.meta.glob<unknown>('../assets/riders/*.json', { eager: true, import: 'default' });

function byAssetPath<T>(glob: { readonly [key: string]: T }): { [path: string]: T } {
  return Object.fromEntries(Object.entries(glob).map(([key, value]) => [assetPath(key), value]));
}

/** The catalogue of the art in this build. */
export function shippedCatalogue(): AssetCatalogue {
  return buildCatalogue(byAssetPath(FILES), byAssetPath(FRAME_MAPS));
}

type Slot<T> = T | 'loading' | 'failed';

export class TextureStore {
  private readonly textures = new Map<string, Slot<Texture>>();
  private readonly sheets = new Map<RiderId, Slot<Spritesheet>>();
  private destroyed = false;

  constructor(
    readonly catalogue: AssetCatalogue,
    private readonly onReady: () => void,
  ) {}

  /** The texture at `url` if it has loaded; starts loading it otherwise. Null for no art. */
  texture(url: string | null): Texture | null {
    if (url === null) return null;
    const slot = this.textures.get(url);
    if (slot instanceof Texture) return slot;
    if (slot === undefined) {
      this.textures.set(url, 'loading');
      Assets.load<Texture>(url).then(
        (texture) => this.settle(() => this.textures.set(url, texture)),
        (error: unknown) => this.fail(url, error, () => this.textures.set(url, 'failed')),
      );
    }
    return null;
  }

  /** A named frame of a rider's atlas, once loaded; null when the rider has no atlas or no such frame. */
  frame(rider: RiderId, name: string): Texture | null {
    const slot = this.sheets.get(rider);
    if (slot instanceof Spritesheet) return slot.textures[name] ?? null;
    if (slot === undefined) {
      const atlas = this.catalogue.riderAtlas(rider);
      if (atlas === null) {
        this.sheets.set(rider, 'failed');
        return null;
      }
      this.sheets.set(rider, 'loading');
      Assets.load<Texture>(atlas.image)
        .then(async (texture) => {
          const sheet = new Spritesheet(texture, atlas.frames as SpritesheetData);
          await sheet.parse();
          return sheet;
        })
        .then(
          (sheet) => this.settle(() => this.sheets.set(rider, sheet)),
          (error: unknown) => this.fail(atlas.image, error, () => this.sheets.set(rider, 'failed')),
        );
    }
    return null;
  }

  /** Stops calling back: the scene is gone. Loaded textures stay in Pixi's cache for the next scene. */
  destroy(): void {
    this.destroyed = true;
  }

  private settle(store: () => void): void {
    store();
    if (!this.destroyed) this.onReady();
  }

  private fail(url: string, error: unknown, store: () => void): void {
    store();
    // A failed load keeps the placeholder; the game plays on.
    console.warn(`Art could not load, the placeholder stays: ${url}`, error);
  }
}
