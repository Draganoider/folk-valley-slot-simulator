import { originalsOf, promptsOf, type Asset, type ProvenanceDefaults } from './manifest';

/**
 * Entries of `src/assets/provenance.json` (AGENTS.md rule 7, DR-004), made from the manifest
 * so the record of where each file came from is written by the same run that writes the
 * file. The hygiene check `provenance` needs `source` and `license`; the rest is the trail
 * art-direction section 7 asks for.
 */

export interface ProvenanceEntry {
  readonly source: string;
  readonly license: string;
  readonly generator?: string;
  readonly date: string;
  readonly original?: string | readonly string[];
  readonly prompt?: string | readonly string[];
  readonly rule8?: string;
}

export interface ProvenanceDoc {
  readonly [key: string]: unknown;
  readonly assets: { readonly [path: string]: unknown };
}

/** The entry for one file an asset writes, keyed in the manifest by the path relative to `src/assets/`. */
export function provenanceEntry(asset: Asset, defaults: ProvenanceDefaults, path: string): ProvenanceEntry {
  const originals = originalsOf(asset);
  const prompts = promptsOf(asset);
  const generator = asset.generator ?? defaults.generator;
  if (path.endsWith('.json')) {
    // The atlas frame map: data the script derives from the manifest, not art.
    return {
      source: `Frame map of ${path.replace(/\.json$/, '.webp')}, written by the asset script (npm run assets) from scripts/assets/manifest.json`,
      license: 'MIT (DR-004), like the code',
      date: asset.date,
    };
  }
  return {
    source: asset.source ?? defaults.source,
    license: asset.license ?? defaults.license,
    ...(generator === undefined ? {} : { generator }),
    date: asset.date,
    original: originals.length === 1 ? originals[0]! : originals,
    prompt: prompts.length === 1 ? prompts[0]! : prompts,
    rule8: asset.rule8,
  };
}

/** Reads the provenance document, or starts an empty one; throws on a file that is not the expected shape. */
export function parseProvenance(text: string | null): ProvenanceDoc {
  if (text === null) return { assets: {} };
  const doc: unknown = JSON.parse(text.replace(/^﻿/, ''));
  if (typeof doc !== 'object' || doc === null || Array.isArray(doc)) throw new Error('src/assets/provenance.json is not a JSON object');
  const assets = (doc as { assets?: unknown }).assets;
  if (typeof assets !== 'object' || assets === null || Array.isArray(assets)) throw new Error('src/assets/provenance.json has no "assets" object');
  return doc as ProvenanceDoc;
}

/**
 * Sets `updates` and drops `removals`, leaving every other entry as it was (hand-written
 * entries for assets the script does not make, such as audio, are kept). Keys are sorted so
 * the file diffs cleanly.
 */
export function mergeProvenance(
  doc: ProvenanceDoc,
  updates: { readonly [path: string]: ProvenanceEntry },
  removals: readonly string[] = [],
): ProvenanceDoc {
  const assets: { [path: string]: unknown } = { ...doc.assets, ...updates };
  for (const path of removals) delete assets[path];
  const sorted: { [path: string]: unknown } = {};
  for (const key of Object.keys(assets).sort()) sorted[key] = assets[key];
  return { ...doc, assets: sorted };
}

export function formatJson(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

/** Whether two JSON values are the same, ignoring key order. */
export function sameJson(a: unknown, b: unknown): boolean {
  return canonical(a) === canonical(b);
}

function canonical(value: unknown): string {
  return JSON.stringify(value, (_key, v: unknown) => {
    if (typeof v !== 'object' || v === null || Array.isArray(v)) return v;
    const out: { [key: string]: unknown } = {};
    for (const k of Object.keys(v).sort()) out[k] = (v as { [key: string]: unknown })[k];
    return out;
  });
}
