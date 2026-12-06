# Art: how an asset gets into the game

Generated art goes from a local original to a compressed file the game loads in four steps:
choose the original, add it to the manifest, run `npm run assets`, commit. The why is in
[`../research/art-direction.md`](../research/art-direction.md) (sections 5 to 8) and
DR-001, DR-004, DR-008 and DR-015 in [`../PLAN.md`](../PLAN.md).

| Where | What |
|---|---|
| `art-source/` | Originals, prompts kept with them, rejected variants. Ignored by git (DR-001): it exists only on the machine that made the art |
| [`../../scripts/assets/manifest.json`](../../scripts/assets/manifest.json) | One entry per shipped asset: its original, its family, its settings and its provenance fields. Edited by hand |
| [`../../scripts/assets/manifest.lock.json`](../../scripts/assets/) | What the script last made: the hash of each asset's inputs and of each file it wrote. Written by the script; commit it with the files |
| [`prompts/`](prompts/) | The final prompt of each shipped asset, one Markdown record per asset id |
| `src/assets/` | The shipped WebP files and `provenance.json`, both written by the script |

## Adding or replacing an asset

1. **Generate and review** as art-direction section 7 says: no brand, logo, readable text or
   real person (rule 7), the injury inside rule 8 and the do-not-show list, the style
   block's look, the rider matching their master sheet. Keep the chosen original in
   `art-source/<family>/<id>/<id>-vN.png`.
2. **Commit the prompt record** as `docs/art/prompts/<id>.md`: the full prompt, the
   reference images attached, the model and the date, like
   [`prompts/injury-open-fracture.md`](prompts/injury-open-fracture.md). The script refuses
   an asset whose record is missing, because the original never leaves your machine and
   the record is the only trail.
3. **Add the manifest entry** (fields below).
4. **Run `npm run assets`.** It prepares every asset whose original is on this machine,
   writes the files under `src/assets/`, their entries in `src/assets/provenance.json` and
   the lock, and fails any file over 1 MB. An asset whose inputs have not changed is left
   alone, so running it again is cheap and never rewrites someone else's files.
5. **Look at the result in the game** (`npm run dev`): the scene picks the file up by its
   name (below) with no code change.
6. **Commit** the files, `provenance.json`, the lock, the manifest and the prompt record
   together. `python tools/ci/hygiene.py` checks formats, sizes and provenance;
   `npm run assets -- --check` checks that nothing is out of date.

`npm run assets -- --help` lists the options: `--check` writes nothing and fails when a
file, the lock or a provenance entry is out of date; `--only id1,id2` limits a run;
`--force` rebuilds regardless of the lock; `--prune` deletes the files of assets that
left the manifest.

**Without the originals** (a fresh clone, CI), every asset is skipped with a message and
nothing fails. `--check` then still verifies that each committed file is the one the lock
says the script wrote, and that its provenance entry matches the manifest. Rebuilding an
asset needs its original, so whoever replaces art needs the original on their machine.

## The manifest

```json
{
  "version": 1,
  "defaults": {
    "source": "Generated for this repository with OpenAI image generation through the Codex CLI, alpha-cleaned, resized and compressed by the asset script (npm run assets)",
    "license": "Original to this repository, MIT (DR-004)",
    "generator": "Codex CLI image tool"
  },
  "assets": [
    {
      "id": "symbol-helmet",
      "family": "symbol",
      "original": "art-source/symbols/symbol-helmet/symbol-helmet-v3.png",
      "date": "2026-11-25",
      "prompt": "docs/art/prompts/symbol-helmet.md",
      "rule8": "none"
    },
    {
      "id": "rider-kerb-atlas",
      "family": "rider-atlas",
      "date": "2026-12-06",
      "prompt": ["docs/art/prompts/rider-kerb-parts-body.md", "docs/art/prompts/rider-kerb-parts-board.md"],
      "rule8": "none",
      "scale": 0.5,
      "parts": [
        { "name": "head-grin", "original": "art-source/riders/kerb/parts-body-v2.png", "crop": { "x": 0, "y": 0, "w": 627, "h": 418 }, "isolate": true, "pivot": [0.55, 0.9] },
        { "name": "standee", "original": "art-source/riders/kerb/master-v1-cutout.png" }
      ]
    }
  ]
}
```

Every asset has:

| Field | Meaning |
|---|---|
| `id` | Lowercase kebab case, starting with the family's prefix: `symbol-`, `scene-`, `card-`, `tile-`, `rider-`. It names the output files |
| `family` | `symbol`, `scene`, `scene-portrait`, `card`, `tile` or `rider-atlas` (table below) |
| `original` | The chosen original under `art-source/` (`.png`, `.webp` or `.jpg`). A rider atlas lists one per part instead |
| `date` | When the original was made, YYYY-MM-DD |
| `prompt` | The prompt record, or a list of them |
| `rule8` | The injury level the reviewer checked: `none`, `scuffed`, `bleeding`, `broken` or `patched-up` (the engine's levels, DR-009), so an audit of injury art is a search |
| `source`, `license`, `generator` | Override the defaults for this asset, for example the models of a DR-016 open-fracture card |

Optional settings: `quality` (WebP quality, 80 to 88), `crop` (`{x, y, w, h}` in the
original's pixels), and for transparent families `alpha` (`{low, high, erode}`, the
clamp) and `margin` (the empty border kept around the trimmed content, a fraction of each
side). Changing a setting or the original rebuilds the asset; changing only a provenance
field rewrites its provenance entries without re-encoding.

## What the script does to each family

| Family | Files in `src/assets/` | Preparation |
|---|---|---|
| `symbol` | `symbols/<id>-512.webp`, `symbols/<id>-256.webp` | Alpha clamp 24/200 and 1 px erosion, trim, 6% margin, fit, quality 88 |
| `scene` | `scenes/<id>-1920.webp` (1920 × 1080), `scenes/<id>-1280.webp` | Opaque; scaled to cover and centred, so a little overhang is lost; quality 80 |
| `scene-portrait` | `scenes/<id>-1024.webp` (1024 × 1536) | As `scene`, one size: a phone screen never needs more |
| `card` | `cards/<id>.webp` (800 × 1000) | Alpha clamp 24/200 and erosion, trim, 3% margin, fit, quality 86 |
| `tile` | `tiles/<id>.webp` (512 × 512) | Opaque; stretched, never cropped, so a seamless tile stays seamless (generate tiles square) |
| `rider-atlas` | `riders/<id>.webp` (at most 2048 × 2048) and `riders/<id>.json` | Each part: cut by `crop`, alpha clamp 64/200 (rig sheets carry a haze) and erosion, `isolate` keeps only the largest connected piece (drops a neighbour a grid crop caught), trim, then `scale` (the atlas's times the part's: DR-015's scale pass). Parts are shelf-packed with 2 px of padding; the JSON is a PixiJS spritesheet whose frames carry each part's `pivot` as the anchor |

Every file is WebP at alpha quality 90 and the encoder's highest effort, and fails the run
if over the hygiene check's limit (`assets.max_bytes` in `tools/ci/config.json`, 1 MB). The
atlas frame map gets a provenance entry of its own, licensed like the code.

## Names the game looks for

The renderer ([`src/renderer/asset-catalogue.ts`](../../src/renderer/asset-catalogue.ts))
uses a file as soon as it exists and draws its placeholder until then, so art can land one
asset at a time:

| What | Asset id | Notes |
|---|---|---|
| A reel symbol | `symbol-<symbol id>`, for example `symbol-helmet`, `symbol-grip-tape`; `symbol-wild` for a wild reel | The 256 or 512 file, by the screen's pixel density |
| The scene plate | `scene-valley-base`; `scene-valley-session` during a Session (the base plate if it is missing) | The 1280 or 1920 file. `scene-valley-base-portrait` is made but not drawn yet: the stage has no portrait layout |
| A held frame (DR-015) | `card-<rider>-<level>` or, more specific, `card-<rider>-<level>-<injury id>`; level is `scuffed`, `bleeding`, `broken` or `patched` | Under gore Mild only a card whose id ends in `-mild` is shown; there is no fallback to the Full card |
| A rider | `rider-<rider>-atlas` | The parts the rider's rig names (below), by part name; a part named `standee` (a whole neutral figure) is drawn for a rider the rig cannot draw. Until the atlas ships, the rig draws a box per part |

**Gore Mild.** The Mild setting hides blood on every card, so a card shows under Mild only
if it was made for Mild: `card-kerb-scuffed-mild`, `card-kerb-patched-mild` and so on. When
the reviewer finds a Full card has no blood, the Mild entry can point at the same original;
that decision is then written in the manifest, not assumed by the code.

## Rider rigs: parts, skeleton and clips

Riders move as cut-out rigs (DR-007, DR-015): painted parts in an atlas, a skeleton that
places them, and clips that move the skeleton. The runtime is in
[`src/renderer/rig/`](../../src/renderer/rig/) and its
[README section](../../src/renderer/README.md#the-riders-rigs-dr-015-dr-017) says how a rider beat
picks and plays a clip. A rig and its clips are JSON under
`src/renderer/rig/data/<rider>/`, committed like code: they hold no art.

### The parts

Each rider has four part sheets (body near, body far, heads, vehicle) generated against
their master sheet, in strict side view facing right, plus a standee cut from the master.
The part names the skeletons use are:

| Part | What |
|---|---|
| `torso` | Neck base to hips; its pivot is the hip centre |
| `head-neutral`, `head-grin`, `head-wince`, `head-dazed` | Swappable expressions; pivot at the base of the neck stub |
| `arm-upper-near`, `arm-fore-near`, `arm-upper-far`, `arm-fore-far` | Arms hanging straight down; pivots at the shoulder and the elbow. The far limbs are drawn a shade darker |
| `arm-fore-near-alt` | The near forearm with the other hand (open or fist), swapped in by clips |
| `arm-upper-raised`, `arm-fore-raised` | The near arm painted pointing up, so a raised arm's sleeve hangs right; the skeleton turns these frames 180° on their bones |
| `leg-thigh-*`, `leg-shin-*`, `foot-*` | Near and far legs; pivots at the hip, the knee and the ankle. The foot is its own part, so it stays flat on the deck or the pedal |
| Skate | `board-side`, `board-top`, `board-bottom` (the faces a flip shows) and one `wheel` |
| BMX | `frame` (with cranks and pedals; pivot at the rear axle), `bars` (fork, stem and bars; pivot at the head tube's top), `wheel-front`, `wheel-rear` |
| Scooter | `deck-side` (pivot at the rear axle), `bars` (pivot at the head tube), `wheel`, `deck-top` |

### The scale pass

The generator keeps no scale between sheets, so each part gets its own `scale` in the
manifest entry, set so its size in the atlas is its size in the rig times 1.5 (the
skeleton's `artScale` is 1/1.5, so a rig unit is 1.5 atlas pixels: enough for the 130-pixel
rider at twice the device density). Limbs are sized by length (a thigh 52 units, a forearm
40), heads by height (40), feet by length (30), vehicles by measured points (a BMX's rear axle
to head tube is 0.85 of its wheelbase; a wheel is 58 units across). Pivots in the manifest
are fractions of the trimmed part, not of the crop. The vehicles' joints (axles, pedals,
the head tube) are measured on the sheet and written into the skeleton.

### The skeleton

`skeleton.json`: `bones` (each with its parent, listed parent first, and a rest offset and
rotation), `frames` (every part name the rig uses, with a box and anchor that the shape
fallback draws until the atlas ships), `slots` (what is drawn on which bone, its rest frame
and tint), `order` (slots back to front: far limbs, the vehicle, the near leg, torso, head,
near arm) and `ik` (two-bone chains: legs to foot targets on the board, pedals or deck; arms
to grip targets on the bars). IK targets are ordinary bones, so a clip keys them like any
other, and a clip can fade a chain off with its `ik` track (feet leaving the board in a
kickflip, hands letting go in a barspin). The units are rig units, y down, rotations in
degrees clockwise; the origin is on the ground under the rider, who faces right.

### Clips

`clips/<id>.json`: keys by **progress** (0 to 1 of the beat), never seconds. Each bone may key
`x`, `y`, `rot` (added to the rest pose) and `sx`, `sy` (multiplied), as `[progress, value,
ease]` with `linear`, `in`, `out`, `inOut` (the default), `step` or `outBack`; the ease
shapes the way into its key. `slots` swap frames (a grin on landing, a wince in a bail, the
raised arm) at their key's progress; `order` changes the draw order; `ik` fades chains;
`still` is the pose shown under reduced motion. Each rider needs `ride-in`, `idle` (looping),
`land` (or `land-<trick id>`), one clip per trick id of their discipline and one per bail
animation in [`folk-valley-config.ts`](../../src/engine/folk-valley-config.ts):
`tests/renderer/rig-data.test.ts` fails when one is missing.

Rule 8 for clips: **a bail clip ends before the impact.** Its progress 1 is the frame before
contact; the scene cuts to the flash there and the painted held frame takes over. Keep the
body clear of the ground through the whole clip (the test checks the head, torso and hips),
and show no contact, no landing on the body and no injury: the clip is the slip and the fall,
the held frame is the result.

### Making and tuning a clip

1. `npm run dev` and open `/rig-editor.html`. Pick the rider and the clip (or copy an existing
   clip's file under a new id to start from it).
2. Scrub to a progress, drag joints to pose (Shift-drag moves the root and IK targets), pick
   the ease first; each drag writes a key there. Play it at the beat's length (the trick beat
   is 900 ms, turbo shortens it).
3. Copy the JSON into `src/renderer/rig/data/<rider>/clips/<id>.json`; `npm test` checks it.
4. `/rig-editor.html?sheet=<rider>` shows every clip as a row of poses for a last look. Without
   the rider's atlas on your machine the editor draws boxes, which is enough to time a clip
   but not to judge overlaps; build the atlas with `npm run assets` first for that.
