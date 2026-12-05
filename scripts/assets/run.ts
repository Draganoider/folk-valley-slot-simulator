import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import {
  alphaOf,
  FAMILY_SPECS,
  outputPathsOf,
  originalsOf,
  promptsOf,
  qualityOf,
  validateManifest,
  type Asset,
  type Manifest,
} from './manifest';
import { prepareAtlas, prepareImage, type Output } from './prepare';
import { formatJson, mergeProvenance, parseProvenance, provenanceEntry, sameJson, type ProvenanceEntry } from './provenance';

/**
 * `npm run assets`: makes every asset in the manifest whose originals are on this machine,
 * and records what it made in `manifest.lock.json` (the hash of the inputs and of each file
 * written) and in `src/assets/provenance.json`. An asset whose inputs and files still match
 * the lock is left alone, so a run on another machine does not rewrite files byte by byte.
 * `--check` writes nothing and fails when anything is out of date. Originals are local
 * (DR-001), so an asset without them is skipped with a message, never an error: a fresh
 * clone checks the committed files against the lock and the provenance instead.
 */

/** Bump when the processing changes, so every asset is rebuilt on the next run. */
export const PIPELINE_VERSION = 1;

export const DEFAULT_MANIFEST = 'scripts/assets/manifest.json';
export const ASSETS_DIR = 'src/assets';
export const PROVENANCE = 'src/assets/provenance.json';

export interface RunOptions {
  /** The repository root. */
  readonly root: string;
  /** Relative to the root. */
  readonly manifest?: string;
  /** Verify only; write nothing. */
  readonly check?: boolean;
  /** Rebuild even what the lock says is up to date. */
  readonly force?: boolean;
  /** Delete the files, lock and provenance entries of assets no longer in the manifest. */
  readonly prune?: boolean;
  /** Only these asset ids. */
  readonly only?: readonly string[];
  /** The size limit for one file; `tools/ci/config.json`'s `assets.max_bytes` otherwise. */
  readonly maxBytes?: number;
  readonly log?: (line: string) => void;
}

export interface RunReport {
  readonly built: readonly string[];
  readonly upToDate: readonly string[];
  readonly skipped: readonly string[];
  readonly warnings: readonly string[];
  readonly problems: readonly string[];
  readonly ok: boolean;
}

interface LockEntry {
  readonly inputs: string;
  readonly outputs: { readonly [path: string]: string };
}

interface Lock {
  readonly version: 1;
  readonly assets: { readonly [id: string]: LockEntry };
}

export function sha256(bytes: Uint8Array | string): string {
  return createHash('sha256').update(bytes).digest('hex');
}

/** One file over the limit fails its asset; nothing of that asset is written. */
export function oversized(outputs: readonly Output[], maxBytes: number): readonly string[] {
  return outputs
    .filter((o) => o.bytes.byteLength > maxBytes)
    .map((o) => `${o.path} is ${Math.ceil(o.bytes.byteLength / 1024)} KB, over the ${Math.floor(maxBytes / 1024)} KB limit for one file (DR-001); lower "quality", crop, or scale the art down`);
}

/** The size limit CI's `assets` check enforces, read from the same config so the two never disagree. */
export function readMaxBytes(root: string): number {
  const fallback = 1024 * 1024;
  try {
    const config = JSON.parse(readFileSync(join(root, 'tools/ci/config.json'), 'utf8')) as { assets?: { max_bytes?: unknown } };
    const max = config.assets?.max_bytes;
    return typeof max === 'number' && max > 0 ? max : fallback;
  } catch {
    return fallback;
  }
}

/**
 * What decides an asset's pixels: the pipeline version, every setting (with the family's
 * defaults filled in) and the bytes of each original. Provenance fields are left out, so
 * editing a date or a license rewrites the provenance entry without re-encoding the image.
 */
export function inputsHash(asset: Asset, originals: ReadonlyMap<string, Uint8Array>): string {
  const { date: _date, prompt: _prompt, rule8: _rule8, source: _source, license: _license, generator: _generator, ...settings } = asset;
  const resolved = {
    pipeline: PIPELINE_VERSION,
    settings,
    quality: qualityOf(asset),
    alpha: alphaOf(asset),
    margin: 'margin' in asset && asset.margin !== undefined ? asset.margin : FAMILY_SPECS[asset.family].margin,
    originals: originalsOf(asset).map((path) => {
      const bytes = originals.get(path);
      if (bytes === undefined) throw new Error(`no bytes for ${path}`);
      return [path, sha256(bytes)];
    }),
  };
  return sha256(JSON.stringify(resolved));
}

function readText(path: string): string | null {
  return existsSync(path) ? readFileSync(path, 'utf8') : null;
}

function readLock(path: string): Lock {
  const text = readText(path);
  if (text === null) return { version: 1, assets: {} };
  const lock = JSON.parse(text) as Lock;
  if (lock.version !== 1 || typeof lock.assets !== 'object' || lock.assets === null) throw new Error(`${path} is not a version 1 asset lock`);
  return lock;
}

function sortedObject<T>(entries: { readonly [key: string]: T }): { [key: string]: T } {
  const out: { [key: string]: T } = {};
  for (const key of Object.keys(entries).sort()) out[key] = entries[key]!;
  return out;
}

export async function runAssets(options: RunOptions): Promise<RunReport> {
  const { root, check = false, force = false, prune = false } = options;
  const log = options.log ?? ((line: string) => console.log(line));
  const manifestRel = options.manifest ?? DEFAULT_MANIFEST;
  const manifestPath = join(root, manifestRel);
  const lockPath = manifestPath.replace(/\.json$/, '.lock.json');
  const assetsDir = join(root, ASSETS_DIR);
  const provenancePath = join(root, PROVENANCE);

  const built: string[] = [];
  const upToDate: string[] = [];
  const skipped: string[] = [];
  const warnings: string[] = [];
  const problems: string[] = [];
  const finish = (): RunReport => ({ built, upToDate, skipped, warnings, problems, ok: problems.length === 0 });

  const manifestText = readText(manifestPath);
  if (manifestText === null) {
    problems.push(`${manifestRel} does not exist`);
    return finish();
  }
  let manifest: Manifest;
  try {
    manifest = validateManifest(JSON.parse(manifestText));
  } catch (error) {
    problems.push(error instanceof Error ? error.message : String(error));
    return finish();
  }

  const maxBytes = options.maxBytes ?? readMaxBytes(root);
  const lock = readLock(lockPath);
  const provenanceText = readText(provenancePath);
  const provenance = parseProvenance(provenanceText);
  const nextLock: { [id: string]: LockEntry } = { ...lock.assets };
  const provenanceUpdates: { [path: string]: ProvenanceEntry } = {};
  const provenanceRemovals: string[] = [];

  const wanted = options.only === undefined ? null : new Set(options.only);
  if (wanted !== null) {
    for (const id of wanted) if (!manifest.assets.some((a) => a.id === id)) problems.push(`--only ${id}: no asset has that id`);
  }

  for (const asset of manifest.assets) {
    if (wanted !== null && !wanted.has(asset.id)) continue;
    const id = asset.id;
    for (const prompt of promptsOf(asset)) {
      if (!existsSync(join(root, prompt))) problems.push(`${id}: the prompt record ${prompt} does not exist; commit the final prompt there (docs/art/README.md)`);
    }

    const outputs = outputPathsOf(asset);
    const present = outputs.filter((p) => existsSync(join(assetsDir, p)));
    const entry = lock.assets[id];
    const matchesLock =
      entry !== undefined &&
      outputs.every((p) => present.includes(p) && entry.outputs[p] === sha256(readFileSync(join(assetsDir, p))));
    const recordProvenance = (paths: readonly string[]) => {
      for (const path of paths) provenanceUpdates[path] = provenanceEntry(asset, manifest.defaults, path);
    };

    const missing = originalsOf(asset).filter((p) => !existsSync(join(root, p)));
    if (missing.length > 0) {
      skipped.push(id);
      log(`skip  ${id}: ${missing.join(', ')} not found (originals stay local, so a fresh clone has none)`);
      if (present.length > 0) {
        if (!matchesLock) {
          const message = `${id}: the files in ${ASSETS_DIR}/ are not the ones the pipeline last wrote (${outputs.join(', ')}); rebuild them from the originals with npm run assets`;
          (check ? problems : warnings).push(message);
        }
        recordProvenance(present);
      }
      continue;
    }

    const originals = new Map(originalsOf(asset).map((p) => [p, new Uint8Array(readFileSync(join(root, p)))] as const));
    const inputs = inputsHash(asset, originals);
    if (!force && entry !== undefined && matchesLock && entry.inputs === inputs) {
      upToDate.push(id);
      log(`ok    ${id}: up to date`);
      recordProvenance(outputs);
      continue;
    }
    if (check) {
      problems.push(`${id}: out of date with its originals or settings; run npm run assets and commit the result`);
      continue;
    }

    let produced: readonly Output[];
    try {
      produced = asset.family === 'rider-atlas' ? await prepareAtlas(asset, originals) : await prepareImage(asset, originals.get(asset.original)!);
    } catch (error) {
      problems.push(`${id}: ${error instanceof Error ? error.message : String(error)}`);
      continue;
    }
    const big = oversized(produced, maxBytes);
    if (big.length > 0) {
      problems.push(...big.map((m) => `${id}: ${m}`));
      continue;
    }
    for (const output of produced) {
      const file = join(assetsDir, output.path);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, output.bytes);
    }
    nextLock[id] = { inputs, outputs: sortedObject(Object.fromEntries(produced.map((o) => [o.path, sha256(o.bytes)]))) };
    built.push(id);
    log(`built ${id}: ${produced.map((o) => `${o.path} (${Math.ceil(o.bytes.byteLength / 1024)} KB)`).join(', ')}`);
    recordProvenance(produced.map((o) => o.path));
  }

  // Assets that left the manifest: their files, lock and provenance entries.
  if (wanted === null) {
    const ids = new Set(manifest.assets.map((a) => a.id));
    for (const [id, entry] of Object.entries(lock.assets)) {
      if (ids.has(id)) continue;
      const files = Object.keys(entry.outputs);
      if (prune && !check) {
        for (const path of files) rmSync(join(assetsDir, path), { force: true });
        provenanceRemovals.push(...files);
        delete nextLock[id];
        log(`prune ${id}: removed ${files.join(', ')}`);
      } else {
        const message = `${id} is in ${manifestRel.replace(/\.json$/, '.lock.json')} but no longer in the manifest; npm run assets -- --prune removes ${files.join(', ')}`;
        (check ? problems : warnings).push(message);
      }
    }
  }

  if (check) {
    for (const [path, expected] of Object.entries(provenanceUpdates)) {
      if (!sameJson(provenance.assets[path], expected)) problems.push(`${PROVENANCE}: the entry for ${path} does not match the manifest; run npm run assets`);
    }
  } else {
    const merged = mergeProvenance(provenance, provenanceUpdates, provenanceRemovals);
    const text = formatJson(merged);
    const hasEntries = Object.keys(merged.assets).length > 0;
    if ((provenanceText !== null || hasEntries) && text !== provenanceText?.replace(/\r\n/g, '\n')) {
      mkdirSync(dirname(provenancePath), { recursive: true });
      writeFileSync(provenancePath, text);
      log(`wrote ${PROVENANCE}`);
    }
    const lockOut: Lock = { version: 1, assets: sortedObject(nextLock) };
    const lockText = formatJson(lockOut);
    const oldLockText = readText(lockPath);
    if ((oldLockText !== null || Object.keys(nextLock).length > 0) && lockText !== oldLockText?.replace(/\r\n/g, '\n')) {
      writeFileSync(lockPath, lockText);
      log(`wrote ${manifestRel.replace(/\.json$/, '.lock.json')}`);
    }
  }

  for (const w of warnings) log(`warn  ${w}`);
  return finish();
}
