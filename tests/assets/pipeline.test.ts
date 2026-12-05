import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { validateManifest } from '../../scripts/assets/manifest';
import { mergeProvenance, parseProvenance, provenanceEntry } from '../../scripts/assets/provenance';
import { oversized, readMaxBytes, runAssets, type RunOptions } from '../../scripts/assets/run';

/**
 * The whole of `npm run assets` on a throwaway repository root, with originals generated
 * here: a few dozen pixels each, so no real art enters git.
 */

// libvips keeps files it opened by path; on Windows that blocks deleting the temporary root.
sharp.cache(false);

const DEFAULTS = { source: 'Generated for this test', license: 'Test only', generator: 'sharp' };

let root: string;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'fv-assets-'));
  mkdirSync(join(root, 'docs/art/prompts'), { recursive: true });
  mkdirSync(join(root, 'scripts/assets'), { recursive: true });
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true, maxRetries: 5 });
});

function write(path: string, content: string | Uint8Array): void {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), content);
}

function read(path: string): string {
  return readFileSync(join(root, path), 'utf8');
}

/** A transparent PNG with a disc at alpha 250 (never fully opaque, like the generator's) over a faint haze. */
async function disc(size: number, colour: [number, number, number] = [200, 90, 40]): Promise<Uint8Array> {
  const data = new Uint8Array(size * size * 4);
  const r = size * 0.3;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const inside = (x - size / 2) ** 2 + (y - size / 2) ** 2 <= r * r;
      data.set([...colour, inside ? 250 : 12], (y * size + x) * 4);
    }
  }
  return sharp(data, { raw: { width: size, height: size, channels: 4 } }).png().toBuffer();
}

/** An opaque PNG of random noise: it compresses badly, for the size limit. */
async function noise(width: number, height: number): Promise<Uint8Array> {
  const data = new Uint8Array(width * height * 3);
  let s = 12345;
  for (let i = 0; i < data.length; i++) {
    s = (s * 1103515245 + 12345) >>> 0;
    data[i] = s >>> 24;
  }
  return sharp(data, { raw: { width, height, channels: 3 } }).png().toBuffer();
}

function manifest(assets: unknown[]): void {
  write('scripts/assets/manifest.json', JSON.stringify({ version: 1, defaults: DEFAULTS, assets }, null, 2));
  for (const asset of assets as { prompt: string | string[] }[]) {
    for (const p of typeof asset.prompt === 'string' ? [asset.prompt] : asset.prompt) write(p, '# prompt\n');
  }
}

const HELMET = {
  id: 'symbol-helmet',
  family: 'symbol',
  original: 'art-source/symbols/symbol-helmet/symbol-helmet-v1.png',
  date: '2026-11-25',
  prompt: 'docs/art/prompts/symbol-helmet.md',
  rule8: 'none',
};

const ATLAS = {
  id: 'rider-kerb-atlas',
  family: 'rider-atlas',
  date: '2026-11-26',
  prompt: 'docs/art/prompts/rider-kerb-atlas.md',
  rule8: 'none',
  parts: [
    { name: 'head', original: 'art-source/riders/kerb/sheet.png', crop: { x: 0, y: 0, w: 32, h: 32 }, pivot: [0.5, 1] },
    { name: 'torso', original: 'art-source/riders/kerb/sheet.png', crop: { x: 32, y: 0, w: 32, h: 32 }, scale: 2 },
    { name: 'standee', original: 'art-source/riders/kerb/standee.png' },
  ],
};

async function run(options: Partial<RunOptions> = {}) {
  const lines: string[] = [];
  const report = await runAssets({ root, log: (line) => lines.push(line), ...options });
  return { ...report, lines };
}

describe('npm run assets', () => {
  it('prepares a symbol at both sizes, with clean alpha, and records its provenance', async () => {
    write(HELMET.original, await disc(64));
    manifest([HELMET]);
    const report = await run();
    expect(report.problems).toEqual([]);
    expect(report.built).toEqual(['symbol-helmet']);

    for (const size of [512, 256]) {
      const file = join(root, `src/assets/symbols/symbol-helmet-${size}.webp`);
      const meta = await sharp(file).metadata();
      expect([meta.format, meta.width, meta.height, meta.hasAlpha]).toEqual(['webp', size, size, true]);
      const { data, info } = await sharp(file).raw().toBuffer({ resolveWithObject: true });
      const alpha = (x: number, y: number) => data[(y * info.width + x) * 4 + 3]!;
      // The haze is gone, the corner is fully clear, the centre fully opaque.
      expect(alpha(0, 0)).toBe(0);
      expect(alpha(size / 2, size / 2)).toBe(255);
      // Trimmed and padded to the 6% margin: the disc reaches near the edge but not into the margin.
      expect(alpha(Math.round(size * 0.05), size / 2)).toBe(0);
      expect(alpha(Math.round(size * 0.1), size / 2)).toBe(255);
    }

    const provenance = JSON.parse(read('src/assets/provenance.json'));
    expect(Object.keys(provenance.assets)).toEqual(['symbols/symbol-helmet-256.webp', 'symbols/symbol-helmet-512.webp']);
    expect(provenance.assets['symbols/symbol-helmet-512.webp']).toEqual({
      source: DEFAULTS.source,
      license: DEFAULTS.license,
      generator: 'sharp',
      date: '2026-11-25',
      original: HELMET.original,
      prompt: HELMET.prompt,
      rule8: 'none',
    });
    const lock = JSON.parse(read('scripts/assets/manifest.lock.json'));
    expect(Object.keys(lock.assets['symbol-helmet'].outputs)).toEqual(['symbols/symbol-helmet-256.webp', 'symbols/symbol-helmet-512.webp']);
  });

  it('leaves an up-to-date asset alone, and --check passes', async () => {
    write(HELMET.original, await disc(64));
    manifest([HELMET]);
    await run();
    const before = readFileSync(join(root, 'src/assets/symbols/symbol-helmet-512.webp'));
    const again = await run();
    expect(again.built).toEqual([]);
    expect(again.upToDate).toEqual(['symbol-helmet']);
    expect(readFileSync(join(root, 'src/assets/symbols/symbol-helmet-512.webp'))).toEqual(before);
    expect((await run({ check: true })).ok).toBe(true);
  });

  it('--check fails, writing nothing, when an original or a setting changed', async () => {
    write(HELMET.original, await disc(64));
    manifest([HELMET]);
    await run();
    write(HELMET.original, await disc(64, [10, 200, 10]));
    const changed = await run({ check: true });
    expect(changed.ok).toBe(false);
    expect(changed.problems).toEqual(['symbol-helmet: out of date with its originals or settings; run npm run assets and commit the result']);

    await run();
    manifest([{ ...HELMET, quality: 82 }]);
    expect((await run({ check: true })).problems[0]).toMatch(/out of date/);
  });

  it('rewrites only the provenance when a provenance field changes', async () => {
    write(HELMET.original, await disc(64));
    manifest([HELMET]);
    await run();
    manifest([{ ...HELMET, rule8: 'scuffed', license: 'Something else' }]);
    const check = await run({ check: true });
    expect(check.problems).toEqual([
      'src/assets/provenance.json: the entry for symbols/symbol-helmet-512.webp does not match the manifest; run npm run assets',
      'src/assets/provenance.json: the entry for symbols/symbol-helmet-256.webp does not match the manifest; run npm run assets',
    ]);
    const fixed = await run();
    expect(fixed.built).toEqual([]);
    expect(JSON.parse(read('src/assets/provenance.json')).assets['symbols/symbol-helmet-512.webp']).toMatchObject({ rule8: 'scuffed', license: 'Something else' });
    expect((await run({ check: true })).ok).toBe(true);
  });

  it('skips an asset whose original is not here, so a fresh clone still works', async () => {
    manifest([HELMET]);
    const report = await run();
    expect(report.ok).toBe(true);
    expect(report.skipped).toEqual(['symbol-helmet']);
    expect(report.lines[0]).toBe(`skip  symbol-helmet: ${HELMET.original} not found (originals stay local, so a fresh clone has none)`);
    expect(existsSync(join(root, 'src/assets/provenance.json'))).toBe(false);
    expect(existsSync(join(root, 'scripts/assets/manifest.lock.json'))).toBe(false);
    expect((await run({ check: true })).ok).toBe(true);
  });

  it('checks committed files against the lock when the originals are gone', async () => {
    write(HELMET.original, await disc(64));
    manifest([HELMET]);
    await run();
    rmSync(join(root, 'art-source'), { recursive: true });
    expect((await run({ check: true })).ok).toBe(true);

    // A file replaced by hand no longer matches what the pipeline wrote.
    write('src/assets/symbols/symbol-helmet-256.webp', await sharp(await disc(32)).webp().toBuffer());
    const check = await run({ check: true });
    expect(check.problems).toEqual([
      'symbol-helmet: the files in src/assets/ are not the ones the pipeline last wrote (symbols/symbol-helmet-512.webp, symbols/symbol-helmet-256.webp); rebuild them from the originals with npm run assets',
    ]);
  });

  it('fails a file over the size limit and writes nothing for that asset', async () => {
    write('art-source/scenes/noise.png', await noise(320, 180));
    write(HELMET.original, await disc(64));
    manifest([{ id: 'scene-noise', family: 'scene', original: 'art-source/scenes/noise.png', date: '2026-11-25', prompt: 'docs/art/prompts/scene-noise.md', rule8: 'none' }, HELMET]);
    const report = await run({ maxBytes: 50 * 1024 });
    expect(report.ok).toBe(false);
    expect(report.problems).toHaveLength(2);
    expect(report.problems[0]).toMatch(/^scene-noise: scenes\/scene-noise-1920\.webp is \d+ KB, over the 50 KB limit for one file \(DR-001\)/);
    expect(existsSync(join(root, 'src/assets/scenes'))).toBe(false);
    // The other asset is still made.
    expect(report.built).toEqual(['symbol-helmet']);
    expect(Object.keys(JSON.parse(read('src/assets/provenance.json')).assets)).not.toContain('scenes/scene-noise-1280.webp');
  });

  it('makes an opaque scene plate at its two sizes', async () => {
    write('art-source/scenes/base.png', await noise(167, 94));
    manifest([{ id: 'scene-valley-base', family: 'scene', original: 'art-source/scenes/base.png', date: '2026-11-25', prompt: 'docs/art/prompts/scene.md', rule8: 'none' }]);
    expect((await run()).ok).toBe(true);
    const big = await sharp(join(root, 'src/assets/scenes/scene-valley-base-1920.webp')).metadata();
    const small = await sharp(join(root, 'src/assets/scenes/scene-valley-base-1280.webp')).metadata();
    expect([big.width, big.height, big.hasAlpha, small.width, small.height]).toEqual([1920, 1080, false, 1280, 720]);
  });

  it('packs a rider atlas with a frame map PixiJS can read', async () => {
    const sheet = new Uint8Array(64 * 32 * 4);
    // Two opaque squares in a 2 × 1 grid: 20 px and 10 px across.
    for (let y = 0; y < 32; y++) {
      for (let x = 0; x < 64; x++) {
        const head = x >= 6 && x < 26 && y >= 6 && y < 26;
        const torso = x >= 43 && x < 53 && y >= 11 && y < 21;
        sheet.set([90, 60, 40, head || torso ? 255 : 30], (y * 64 + x) * 4);
      }
    }
    write('art-source/riders/kerb/sheet.png', await sharp(sheet, { raw: { width: 64, height: 32, channels: 4 } }).png().toBuffer());
    write('art-source/riders/kerb/standee.png', await disc(40));
    manifest([ATLAS]);
    const report = await run();
    expect(report.problems).toEqual([]);

    const map = JSON.parse(read('src/assets/riders/rider-kerb-atlas.json'));
    // Each part is trimmed to itself after a one-pixel erosion; the torso is scaled 2×.
    expect(map.frames.head.frame).toMatchObject({ w: 18, h: 18 });
    expect(map.frames.torso.frame).toMatchObject({ w: 16, h: 16 });
    expect(map.frames.head.anchor).toEqual({ x: 0.5, y: 1 });
    expect(map.frames.standee.anchor).toEqual({ x: 0.5, y: 0.5 });
    const meta = await sharp(join(root, 'src/assets/riders/rider-kerb-atlas.webp')).metadata();
    expect([meta.width, meta.height]).toEqual([map.meta.size.w, map.meta.size.h]);
    expect(map.meta.image).toBe('rider-kerb-atlas.webp');

    const provenance = JSON.parse(read('src/assets/provenance.json')).assets;
    expect(provenance['riders/rider-kerb-atlas.webp'].original).toEqual(['art-source/riders/kerb/sheet.png', 'art-source/riders/kerb/standee.png']);
    expect(provenance['riders/rider-kerb-atlas.json']).toMatchObject({ license: 'MIT (DR-004), like the code' });
  });

  it('reports an asset that left the manifest, and --prune removes it', async () => {
    write(HELMET.original, await disc(64));
    manifest([HELMET]);
    await run();
    manifest([]);
    const kept = await run();
    expect(kept.ok).toBe(true);
    expect(kept.warnings[0]).toMatch(/^symbol-helmet is in scripts\/assets\/manifest\.lock\.json but no longer in the manifest/);
    expect((await run({ check: true })).ok).toBe(false);

    const pruned = await run({ prune: true });
    expect(pruned.ok).toBe(true);
    expect(existsSync(join(root, 'src/assets/symbols/symbol-helmet-512.webp'))).toBe(false);
    expect(JSON.parse(read('src/assets/provenance.json')).assets).toEqual({});
    expect(JSON.parse(read('scripts/assets/manifest.lock.json')).assets).toEqual({});
  });

  it('refuses an invalid manifest and a missing prompt record', async () => {
    write('scripts/assets/manifest.json', JSON.stringify({ version: 1, defaults: DEFAULTS, assets: [{ ...HELMET, rule8: 'awful' }] }));
    const invalid = await run();
    expect(invalid.ok).toBe(false);
    expect(invalid.problems[0]).toMatch(/"rule8" must be one of/);

    write(HELMET.original, await disc(64));
    write('scripts/assets/manifest.json', JSON.stringify({ version: 1, defaults: DEFAULTS, assets: [HELMET] }));
    expect((await run()).problems).toEqual([
      'symbol-helmet: the prompt record docs/art/prompts/symbol-helmet.md does not exist; commit the final prompt there (docs/art/README.md)',
    ]);
  });
});

describe('the size limit', () => {
  it('is the hygiene check’s, read from tools/ci/config.json', () => {
    expect(readMaxBytes(root)).toBe(1024 * 1024);
    write('tools/ci/config.json', JSON.stringify({ assets: { max_bytes: 2048 } }));
    expect(readMaxBytes(root)).toBe(2048);
    expect(readMaxBytes(join(__dirname, '../..'))).toBe(1024 * 1024);
  });

  it('flags only the files over it', () => {
    const outputs = [
      { path: 'a.webp', bytes: new Uint8Array(1024) },
      { path: 'b.webp', bytes: new Uint8Array(1025) },
    ];
    expect(oversized(outputs, 1024)).toEqual([expect.stringMatching(/^b\.webp is 2 KB, over the 1 KB limit/)]);
  });
});

describe('provenance entries', () => {
  const asset = validateManifest({ version: 1, defaults: DEFAULTS, assets: [{ ...HELMET, generator: 'Codex CLI image tool, gpt-6.1-sol' }] }).assets[0]!;

  it('takes the asset’s own fields over the defaults', () => {
    expect(provenanceEntry(asset, DEFAULTS, 'symbols/symbol-helmet-512.webp')).toEqual({
      source: DEFAULTS.source,
      license: DEFAULTS.license,
      generator: 'Codex CLI image tool, gpt-6.1-sol',
      date: '2026-11-25',
      original: HELMET.original,
      prompt: HELMET.prompt,
      rule8: 'none',
    });
    const { generator: _generator, ...noGenerator } = DEFAULTS;
    const plain = validateManifest({ version: 1, defaults: noGenerator, assets: [HELMET] }).assets[0]!;
    expect(provenanceEntry(plain, noGenerator, 'x.webp')).not.toHaveProperty('generator');
  });

  it('keeps entries it did not write, and sorts the keys', () => {
    const doc = parseProvenance(JSON.stringify({ comment: 'kept', assets: { 'audio/zz.ogg': { source: 's', license: 'l' }, 'b.webp': { source: 'old', license: 'old' } } }));
    const merged = mergeProvenance(doc, { 'b.webp': provenanceEntry(asset, DEFAULTS, 'b.webp'), 'a.webp': provenanceEntry(asset, DEFAULTS, 'a.webp') }, ['gone.webp']);
    expect(Object.keys(merged.assets)).toEqual(['a.webp', 'audio/zz.ogg', 'b.webp']);
    expect(merged.comment).toBe('kept');
    expect((merged.assets['b.webp'] as { source: string }).source).toBe(DEFAULTS.source);
    expect(Object.keys(mergeProvenance(merged, {}, ['a.webp']).assets)).toEqual(['audio/zz.ogg', 'b.webp']);
  });

  it('starts an empty document and refuses a malformed one', () => {
    expect(parseProvenance(null)).toEqual({ assets: {} });
    expect(parseProvenance('﻿{"assets":{}}')).toEqual({ assets: {} });
    expect(() => parseProvenance('[]')).toThrow(/not a JSON object/);
    expect(() => parseProvenance('{"assets":[]}')).toThrow(/no "assets" object/);
  });
});
