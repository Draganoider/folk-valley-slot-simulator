# `rider-kerb-parts-vehicle`

Prompt record for one of Kerb's rig part sheets (DR-015; art-direction section 5, "Parts for animation rigs"; section 7, step 6): the vehicle in the pieces that move. The original stays local in `art-source/riders/kerb/` (gitignored, DR-001); the crop list for the `rider-kerb-atlas` manifest entry is `art-source/riders/kerb/parts.json`.

| | |
|---|---|
| Sheet | `art-source/riders/kerb/parts-vehicle-v1.png` |
| Parts | `board-side`, `wheel`, `board-top`, `board-bottom` |
| Generator | OpenAI image generation through the Codex CLI (`codex-image` skill), Codex model `gpt-6.1-sol`, low effort |
| Date | 2026-12-06 |
| Injury level (rule 8) | none |

## Review

Checked on magenta at full size: no brands, logos or readable text; pieces separated, complete and in the order asked; joint caps in the covering fabric, bare skin only where the master sheet shows skin; matches the approved master sheet. Codex returned real alpha (subject not fully opaque, as usual; the atlas preparation's clamp fixes it). To check when rigging:

- wheel drawn much larger than the board's own wheels: scale it to match
- relative scale between pieces and against the master side view is not reliable: set each part's scale by hand

## References attached

- `art-source/riders/rider-kerb-master/rider-kerb-master-v3.png` (Kerb's approved master sheet)

## Style block (art-direction section 5, plus the reference sentence)

```text
STYLE: stylized-realistic digital painting for a browser game, like a high-end painted game key art, not a photograph. Realistic anatomy, proportions and materials (denim, nylon, scuffed plastic, concrete, chrome, rubber), but with painterly brushwork, slightly simplified surfaces, clean readable silhouettes and a subtle warm rim light. Lighting: late-afternoon golden-hour sun from upper left, warm highlights, cool blue-violet shadows. Palette anchors: sun-baked concrete #C9B79C, dusk teal #2F5D62, valley pine green #3E5B3A, sunset orange #E8763A, worn denim blue #3B5878, bruise plum #6B3F5E, bandage white #F2EDE4. All people are fictional adults (mid-20s to 30s). No real people, no brand names, no logos, no readable text, no stickers with words. Gear is generic and unbranded.
Keep the painterly digital-painting finish of the attached reference image; do not make it photographic. The attached image is Kerb's approved master character sheet: every piece must match its face, hair, helmet, clothes, colours, wear and vehicle exactly, and its side view sets the proportions.
```

## Prompt (after the style block)

```text
KERB (descriptor block, unchanged in every prompt): an original fictional street skater named Kerb, a woman about 26 who clearly reads as an adult, olive skin, dark brown hair in a messy high bun with a few loose strands, NO helmet, small wry grin, thick dark eyebrows. Wears an oversized ramp-mustard (#D9A63A) plain t-shirt with no print, sleeves reaching just past the elbows; ripped black wide-leg jeans covering the knees, torn at one knee; worn off-white canvas high-top shoes with no ankle patch, no logos and no stripes. Her skateboard is a plain natural-wood deck with black grip tape, no graphics, no text, silver trucks, off-white wheels.

SUBJECT: Kerb's skateboard from the attached master sheet as rig parts for a 2D cut-out animation, so the wheels can spin and the moving parts can turn. All pieces at the SAME scale as each other, as if cut from one side-view drawing of the skateboard, in the same colours and wear as on the master sheet. 4 separate, complete, non-overlapping pieces in a 2 x 2 grid (two columns, two rows), each centred in its cell, with wide empty gaps between them, in this order left to right, top to bottom:
1. the skateboard in exact side profile, nose to the right, perfectly level: natural-wood deck edge with its kicked nose and tail, black grip tape on top, both silver trucks, NO wheels;
2. one single off-white wheel seen straight from the side, a circle, the same scale as the wheels on the master sheet;
3. the skateboard seen from directly above, nose to the right: the black grip tape with the natural-wood edge showing round it and the eight bolt heads, no graphics;
4. the skateboard seen from directly below, nose to the right: the plain natural-wood underside with no graphics, both silver trucks and all four off-white wheels;
No stickers, no decals, no badges, no text on any piece.

LIGHT: neutral flat lighting with only a soft warm key from the upper left, the same on every piece; no cast shadows, no ground plane.
BACKGROUND: fully transparent background (PNG alpha). No labels, no numbers, no text, no guide lines, no outlines around pieces.
SHAPE: square.
USE: parts to be cut out, packed into a sprite atlas and animated in a 2D cut-out rig; scale and pivots are set by hand afterwards, so keep every piece complete and well separated.
```
