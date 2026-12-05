import { describe, expect, it } from 'vitest';
import { assetPath, buildCatalogue, cardIdsFor, pickSize, type HeldFrameKey } from '../../src/renderer/asset-catalogue';

/** What the scene draws when only some of the art has shipped: the file when it exists, the placeholder (null) when not. */

const FILES = {
  'symbols/symbol-helmet-512.webp': '/a/helmet-512.webp',
  'symbols/symbol-helmet-256.webp': '/a/helmet-256.webp',
  'symbols/symbol-cone-256.webp': '/a/cone-256.webp',
  'scenes/scene-valley-base-1920.webp': '/a/base-1920.webp',
  'scenes/scene-valley-base-1280.webp': '/a/base-1280.webp',
  'scenes/scene-valley-base-portrait-1024.webp': '/a/portrait.webp',
  'cards/card-kerb-scuffed.webp': '/a/kerb-scuffed.webp',
  'cards/card-kerb-bleeding.webp': '/a/kerb-bleeding.webp',
  'cards/card-kerb-bleeding-mild.webp': '/a/kerb-bleeding-mild.webp',
  'cards/card-kerb-broken-open-fracture-forearm.webp': '/a/kerb-open.webp',
  'cards/card-zip-patched.webp': '/a/zip-patched.webp',
  'riders/rider-kerb-atlas.webp': '/a/kerb-atlas.webp',
  'riders/rider-dot-atlas.webp': '/a/dot-atlas.webp',
  'tiles/tile-plywood.webp': '/a/plywood.webp',
};
const FRAME_MAPS = { 'riders/rider-kerb-atlas.json': { frames: {}, meta: {} } };

const catalogue = buildCatalogue(FILES, FRAME_MAPS);

function key(overrides: Partial<HeldFrameKey>): HeldFrameKey {
  return { rider: 'kerb', level: 'scuffed', injuryId: null, bloodHidden: false, ...overrides };
}

describe('asset catalogue', () => {
  it('turns a Vite glob key into the path under src/assets', () => {
    expect(assetPath('../assets/symbols/symbol-cone-512.webp')).toBe('symbols/symbol-cone-512.webp');
    expect(assetPath('/src/assets/riders/rider-kerb-atlas.json')).toBe('riders/rider-kerb-atlas.json');
  });

  it('falls back to the placeholder for anything not shipped', () => {
    const empty = buildCatalogue({});
    expect(empty.symbol('helmet', 304)).toBeNull();
    expect(empty.scene('valley-base', 1920)).toBeNull();
    expect(empty.card(key({}))).toBeNull();
    expect(empty.riderAtlas('kerb')).toBeNull();
    expect(empty.urls).toEqual([]);
    expect(catalogue.symbol('kicker', 304)).toBeNull();
    expect(catalogue.scene('valley-session', 1920)).toBeNull();
  });

  it('picks the smallest symbol size that is sharp enough, or the largest there is', () => {
    expect(catalogue.symbol('helmet', 152)).toBe('/a/helmet-256.webp');
    expect(catalogue.symbol('helmet', 304)).toBe('/a/helmet-512.webp');
    expect(catalogue.symbol('helmet', 900)).toBe('/a/helmet-512.webp');
    // Only the small one shipped: still better than the placeholder.
    expect(catalogue.symbol('cone', 304)).toBe('/a/cone-256.webp');
    expect(pickSize(new Map(), 10)).toBeNull();
  });

  it('picks the scene plate by the stage’s device pixels, and keeps the portrait plate apart', () => {
    expect(catalogue.scene('valley-base', 960)).toBe('/a/base-1280.webp');
    expect(catalogue.scene('valley-base', 1920)).toBe('/a/base-1920.webp');
    expect(catalogue.scene('valley-base-portrait', 1080)).toBe('/a/portrait.webp');
  });

  it('finds the held frame for a card, most specific first', () => {
    expect(cardIdsFor(key({ level: 'broken', injuryId: 'open-fracture-forearm' }))).toEqual(['card-kerb-broken-open-fracture-forearm', 'card-kerb-broken']);
    expect(catalogue.card(key({ level: 'broken', injuryId: 'open-fracture-forearm' }))).toBe('/a/kerb-open.webp');
    expect(catalogue.card(key({ level: 'broken', injuryId: 'closed-break' }))).toBeNull();
    expect(catalogue.card(key({ level: 'scuffed', injuryId: 'road-rash' }))).toBe('/a/kerb-scuffed.webp');
    expect(catalogue.card(key({ rider: 'zip', level: 'patched-up' }))).toBe('/a/zip-patched.webp');
    expect(catalogue.card(key({ rider: 'gramps' }))).toBeNull();
  });

  it('under gore Mild shows only a card painted for Mild, never the Full one', () => {
    expect(cardIdsFor(key({ level: 'bleeding', injuryId: 'nosebleed', bloodHidden: true }))).toEqual(['card-kerb-bleeding-nosebleed-mild', 'card-kerb-bleeding-mild']);
    expect(catalogue.card(key({ level: 'bleeding', bloodHidden: true }))).toBe('/a/kerb-bleeding-mild.webp');
    // A Full card exists but no Mild one: the placeholder, which draws no blood.
    expect(catalogue.card(key({ level: 'scuffed', bloodHidden: true }))).toBeNull();
    expect(catalogue.card(key({ rider: 'zip', level: 'patched-up', bloodHidden: true }))).toBeNull();
  });

  it('needs both halves of a rider atlas', () => {
    expect(catalogue.riderAtlas('kerb')).toEqual({ image: '/a/kerb-atlas.webp', frames: FRAME_MAPS['riders/rider-kerb-atlas.json'] });
    // Dot's image shipped without its frame map: the placeholder figure.
    expect(catalogue.riderAtlas('dot')).toBeNull();
    expect(catalogue.riderAtlas('zip')).toBeNull();
  });

  it('lists every usable file for preloading, and ignores files it has no use for', () => {
    expect(catalogue.urls).toContain('/a/helmet-512.webp');
    expect(catalogue.urls).toContain('/a/kerb-atlas.webp');
    expect(catalogue.urls).not.toContain('/a/dot-atlas.webp');
    expect(catalogue.urls).not.toContain('/a/plywood.webp');
  });
});
