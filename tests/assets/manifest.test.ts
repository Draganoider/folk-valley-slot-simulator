import { describe, expect, it } from 'vitest';
import { ManifestError, outputPathsOf, targetsOf, validateManifest, type ImageAsset } from '../../scripts/assets/manifest';

const DEFAULTS = { source: 'Generated for this repository', license: 'Original to this repository, MIT (DR-004)' };

function symbol(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: 'symbol-helmet',
    family: 'symbol',
    original: 'art-source/symbols/symbol-helmet/symbol-helmet-v3.png',
    date: '2026-11-25',
    prompt: 'docs/art/prompts/symbol-helmet.md',
    rule8: 'none',
    ...overrides,
  };
}

function atlas(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: 'rider-kerb-atlas',
    family: 'rider-atlas',
    date: '2026-11-26',
    prompt: ['docs/art/prompts/rider-kerb-parts-body.md', 'docs/art/prompts/rider-kerb-parts-board.md'],
    rule8: 'none',
    parts: [
      { name: 'head', original: 'art-source/riders/kerb/parts-body-v1.png', crop: { x: 0, y: 0, w: 627, h: 418 }, pivot: [0.5, 0.9] },
      { name: 'deck', original: 'art-source/riders/kerb/parts-board-v1.png', isolate: true, scale: 0.8 },
    ],
    ...overrides,
  };
}

function manifest(...assets: unknown[]): unknown {
  return { version: 1, defaults: DEFAULTS, assets };
}

function problemsOf(raw: unknown): readonly string[] {
  try {
    validateManifest(raw);
  } catch (error) {
    if (error instanceof ManifestError) return error.problems;
    throw error;
  }
  return [];
}

describe('validateManifest', () => {
  it('accepts an empty manifest and one of every family', () => {
    expect(problemsOf(manifest())).toEqual([]);
    const all = manifest(
      symbol(),
      symbol({ id: 'scene-valley-base', family: 'scene', original: 'art-source/scenes/base.png' }),
      symbol({ id: 'scene-valley-base-portrait', family: 'scene-portrait', original: 'art-source/scenes/portrait.png' }),
      symbol({ id: 'card-zip-patched', family: 'card', original: 'art-source/cards/zip.png', rule8: 'patched-up', margin: 0.05 }),
      symbol({ id: 'tile-plywood', family: 'tile', original: 'art-source/ui/plywood.webp' }),
      atlas(),
    );
    expect(problemsOf(all)).toEqual([]);
  });

  it('names every problem at once, with where it is', () => {
    const problems = problemsOf(
      manifest(
        symbol({ id: 'Helmet', quality: 95, rule8: 'gory', date: '25/11/2026' }),
        symbol({ id: 'symbol-cone', original: '../secret.png', prompt: 'prompts/cone.txt' }),
      ),
    );
    expect(problems.join('\n')).toMatch(/assets\[0\] \(Helmet\): "id" must be lowercase kebab case/);
    expect(problems.join('\n')).toMatch(/"quality" must be a whole number from 80 to 88/);
    expect(problems.join('\n')).toMatch(/"rule8" must be one of none, scuffed, bleeding, broken, patched-up/);
    expect(problems.join('\n')).toMatch(/"date" must be a date/);
    expect(problems.join('\n')).toMatch(/assets\[1\] \(symbol-cone\): "original" must be .* under art-source\//);
    expect(problems.join('\n')).toMatch(/"prompt" must be a path/);
    expect(problems).toHaveLength(6);
  });

  it('requires the provenance defaults', () => {
    expect(problemsOf({ version: 1, defaults: { source: ' ' }, assets: [] })).toEqual([
      'defaults.source: must be a non-empty string',
      'defaults.license: must be a non-empty string',
    ]);
    expect(problemsOf({ version: 2, defaults: DEFAULTS, assets: [] })).toEqual(['version: must be 1']);
  });

  it('keeps ids, prefixes and outputs unique', () => {
    expect(problemsOf(manifest(symbol(), symbol()))).toEqual(['assets[1] (symbol-helmet): the id "symbol-helmet" is used twice']);
    expect(problemsOf(manifest(symbol({ id: 'card-helmet' })))).toEqual(['assets[0] (card-helmet): a symbol id starts with "symbol-"']);
    expect(problemsOf(manifest(symbol({ family: 'poster' })))[0]).toMatch(/"family" must be one of/);
  });

  it('keeps alpha and margin to the transparent families', () => {
    expect(problemsOf(manifest(symbol({ id: 'scene-x', family: 'scene', alpha: { low: 24, high: 200, erode: 1 }, margin: 0.1 })))).toEqual([
      'assets[0] (scene-x): a scene is opaque, so it takes no "alpha"',
      'assets[0] (scene-x): a scene is not trimmed, so it takes no "margin"',
    ]);
    expect(problemsOf(manifest(symbol({ alpha: { low: 200, high: 100, erode: 1 } }))).join()).toMatch(/0 <= low < high <= 255/);
    expect(problemsOf(manifest(symbol({ alpha: { low: 64, high: 200, erode: 2 } })))).toEqual([]);
  });

  it('checks a rider atlas part by part', () => {
    const problems = problemsOf(
      manifest(
        atlas({
          parts: [
            { name: 'head', original: 'art-source/a.png', pivot: [0.5, 1.5] },
            { name: 'head', original: 'art-source/a.png', crop: { x: 0, y: 0, w: 0, h: 10 }, isolate: 'yes' },
          ],
        }),
        atlas({ id: 'rider-dot-atlas', parts: [] }),
        atlas({ id: 'rider-zip-atlas', original: 'art-source/a.png' }),
      ),
    );
    expect(problems).toEqual([
      'assets[0] (rider-kerb-atlas) parts[0]: "pivot" must be [x, y], each from 0 to 1',
      'assets[0] (rider-kerb-atlas) parts[1]: the part name "head" is used twice',
      'assets[0] (rider-kerb-atlas) parts[1]: "crop" must be {x, y, w, h} in whole pixels, with w and h above 0',
      'assets[0] (rider-kerb-atlas) parts[1]: "isolate" must be true or false',
      'assets[1] (rider-dot-atlas): "parts" must be a non-empty array',
      'assets[2] (rider-zip-atlas): a rider atlas lists its originals per part, in "parts"',
    ]);
  });

  it('rejects what is not a manifest', () => {
    expect(() => validateManifest([])).toThrow(ManifestError);
    expect(problemsOf({ version: 1, defaults: DEFAULTS })).toEqual(['assets: must be an array']);
  });
});

describe('targets', () => {
  it('follows the resolution targets of art-direction section 6', () => {
    const asset = (family: string, id: string) => ({ ...symbol({ family, id }) }) as unknown as ImageAsset;
    expect(targetsOf(asset('symbol', 'symbol-cone'))).toEqual([
      { path: 'symbols/symbol-cone-512.webp', width: 512, height: 512 },
      { path: 'symbols/symbol-cone-256.webp', width: 256, height: 256 },
    ]);
    expect(targetsOf(asset('scene', 'scene-valley-base')).map((t) => [t.width, t.height])).toEqual([
      [1920, 1080],
      [1280, 720],
    ]);
    expect(targetsOf(asset('scene-portrait', 'scene-valley-base-portrait'))).toEqual([{ path: 'scenes/scene-valley-base-portrait-1024.webp', width: 1024, height: 1536 }]);
    expect(targetsOf(asset('card', 'card-zip-patched'))).toEqual([{ path: 'cards/card-zip-patched.webp', width: 800, height: 1000 }]);
    expect(targetsOf(asset('tile', 'tile-plywood'))).toEqual([{ path: 'tiles/tile-plywood.webp', width: 512, height: 512 }]);
    const valid = validateManifest(manifest(atlas()));
    expect(outputPathsOf(valid.assets[0]!)).toEqual(['riders/rider-kerb-atlas.webp', 'riders/rider-kerb-atlas.json']);
  });
});
