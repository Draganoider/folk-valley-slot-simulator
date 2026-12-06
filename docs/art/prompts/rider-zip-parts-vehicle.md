# `rider-zip-parts-vehicle`

Prompt record for one of Zip's rig part sheets (DR-015; art-direction section 5, "Parts for animation rigs"; section 7, step 6): the vehicle in the pieces that move. The original stays local in `art-source/riders/zip/` (gitignored, DR-001); the crop list for the `rider-zip-atlas` manifest entry is `art-source/riders/zip/parts.json`.

| | |
|---|---|
| Sheet | `art-source/riders/zip/parts-vehicle-v1.png` |
| Parts | `deck-side`, `wheel`, `deck-top` |
| Generator | OpenAI image generation through the Codex CLI (`codex-image` skill), Codex model `gpt-6.1-sol`, low effort |
| Date | 2026-12-06 |
| Injury level (rule 8) | none |

## Review

Checked on magenta at full size: no brands, logos or readable text; pieces separated, complete and in the order asked; joint caps in the covering fabric, bare skin only where the master sheet shows skin; matches the approved master sheet. Codex returned real alpha (subject not fully opaque, as usual; the atlas preparation's clamp fixes it). To check when rigging:

- its bars piece is drawn front-on and is NOT in the parts list: `bars` comes from parts-bars-v1.png
- bars drawn as a spread T (as on the master sheet) rather than side-on; wheel oversized relative to the deck
- relative scale between pieces and against the master side view is not reliable: set each part's scale by hand

## References attached

- `art-source/riders/rider-zip-master/rider-zip-master-v2.png` (Zip's approved master sheet)

## Style block (art-direction section 5, plus the reference sentence)

```text
STYLE: stylized-realistic digital painting for a browser game, like a high-end painted game key art, not a photograph. Realistic anatomy, proportions and materials (denim, nylon, scuffed plastic, concrete, chrome, rubber), but with painterly brushwork, slightly simplified surfaces, clean readable silhouettes and a subtle warm rim light. Lighting: late-afternoon golden-hour sun from upper left, warm highlights, cool blue-violet shadows. Palette anchors: sun-baked concrete #C9B79C, dusk teal #2F5D62, valley pine green #3E5B3A, sunset orange #E8763A, worn denim blue #3B5878, bruise plum #6B3F5E, bandage white #F2EDE4. All people are fictional adults (mid-20s to 30s). No real people, no brand names, no logos, no readable text, no stickers with words. Gear is generic and unbranded.
Keep the painterly digital-painting finish of the attached reference image; do not make it photographic. The attached image is Zip's approved master character sheet: every piece must match its face, hair, helmet, clothes, colours, wear and vehicle exactly, and its side view sets the proportions.
```

## Prompt (after the style block)

```text
ZIP (descriptor block, unchanged in every prompt): an original fictional scooter rider named Zip, a man about 24 who unmistakably reads as an adult man, never a teenager: broad shoulders, an adult athletic build with muscular arms, a defined jaw, visible ginger stubble along the jaw and upper lip, adult facial proportions. Pale freckled skin, ginger buzz cut, a loud, cocky, proud grin with all his teeth. A matte dusk-teal (#2F5D62) skate-style helmet, plain, no stickers. A plain heather-grey pullover hoodie with no print: the LEFT sleeve is cut off at the shoulder with a raw frayed edge, so his left arm is bare; the right sleeve is full length to the wrist. Charcoal joggers cuffed at the ankle; worn grey and white skate shoes, plain, no logos, no stripes. His scooter: a plain dark stunt scooter, matte gunmetal-black deck and fork, one-piece T-bars with black rubber grips, small solid wheels with metal cores, no graphics, no stickers, no text.

SUBJECT: Zip's stunt scooter from the attached master sheet as rig parts for a 2D cut-out animation, so the wheels can spin and the moving parts can turn. All pieces at the SAME scale as each other, as if cut from one side-view drawing of the stunt scooter, in the same colours and wear as on the master sheet. 4 separate, complete, non-overlapping pieces in a 2 x 2 grid (two columns, two rows), each centred in its cell, with wide empty gaps between them, in this order left to right, top to bottom:
1. the scooter deck alone in exact side profile, front to the right: the matte gunmetal-black deck with its headtube neck at the front and the rear brake over the rear axle; NO wheels, NO fork, NO bars;
2. the fork, bar stem and one-piece T-bars with black rubber grips as one piece in side profile, front to the right, as it sits in the deck's headtube; the T-bar seen side-on; NO wheel;
3. one single small solid scooter wheel with a metal core seen straight from the side, a circle, the same scale as on the master sheet;
4. the scooter deck seen from directly above, front to the right: the black grip-tape top with the headtube at the front and the brake at the back, no graphics;
No stickers, no decals, no badges, no text on any piece.

LIGHT: neutral flat lighting with only a soft warm key from the upper left, the same on every piece; no cast shadows, no ground plane.
BACKGROUND: fully transparent background (PNG alpha). No labels, no numbers, no text, no guide lines, no outlines around pieces.
SHAPE: square.
USE: parts to be cut out, packed into a sprite atlas and animated in a 2D cut-out rig; scale and pivots are set by hand afterwards, so keep every piece complete and well separated.
```
