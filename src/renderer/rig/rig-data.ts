import { buildRigLibrary, rigPath, type RigLibrary } from './library';

/**
 * The committed rigs, bundled by Vite at build time: every `data/<rider>/skeleton.json` and
 * `data/<rider>/clips/*.json`. They are small (a clip is a few kilobytes of keys), so they
 * ship with the page and a rider beat never waits for one.
 */

const FILES = import.meta.glob<unknown>(['./data/*/skeleton.json', './data/*/clips/*.json'], { eager: true, import: 'default' });

let shipped: RigLibrary | null = null;

/** The rigs in this build, validated once; anything left out is logged with the reason. */
export function shippedRigs(): RigLibrary {
  if (shipped === null) {
    shipped = buildRigLibrary(Object.fromEntries(Object.entries(FILES).map(([key, json]) => [rigPath(key), json])));
    if (shipped.errors.length > 0) console.warn(`Rig data left out:\n${shipped.errors.join('\n')}`);
  }
  return shipped;
}
