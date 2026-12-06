# `rider-kerb-parts-heads`

Prompt record for one of Kerb's rig part sheets (DR-015; art-direction section 5, "Parts for animation rigs"; section 7, step 6): four swappable heads (neutral, grin, wince, dazed but smiling) and the raised-arm sleeve swap. The original stays local in `art-source/riders/kerb/` (gitignored, DR-001); the crop list for the `rider-kerb-atlas` manifest entry is `art-source/riders/kerb/parts.json`.

| | |
|---|---|
| Sheet | `art-source/riders/kerb/parts-heads-v1.png` |
| Parts | `head-neutral`, `head-grin`, `head-wince`, `head-dazed`, `arm-upper-raised`, `arm-fore-raised` |
| Generator | OpenAI image generation through the Codex CLI (`codex-image` skill), Codex model `gpt-6.1-sol`, low effort |
| Date | 2026-12-06 |
| Injury level (rule 8) | none |

## Review

Checked on magenta at full size: no brands, logos or readable text; pieces separated, complete and in the order asked; joint caps in the covering fabric, bare skin only where the master sheet shows skin; matches the approved master sheet. Codex returned real alpha (subject not fully opaque, as usual; the atlas preparation's clamp fixes it). To check when rigging:

- heads lean slightly towards three-quarter rather than strict profile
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

SUBJECT: A cut-out parts sheet for a 2D skeletal (cut-out) rig of Kerb from the attached master sheet: four swappable heads, one per expression, and a raised-arm sleeve swap. Every piece in strict side view facing right, all at the SAME scale as each other and as the master sheet's side view. Each head ends in a short neck stub with a rounded bottom that tucks into the collar, and has no face marks, no injuries. Six separate, complete, non-overlapping pieces in a 2 x 3 grid (two columns, three rows), each centred in its cell, with wide empty gaps between them, in this order left to right, top to bottom:
1. head in side profile facing right, no helmet, the messy high bun, a relaxed neutral face with a small smile;
2. the same head, same profile and size, with a big open grin;
3. the same head, same profile and size, wincing: eyes squeezed, teeth gritted, brow furrowed;
4. the same head, same profile and size, dazed but smiling: eyes open and slightly unfocused, eyebrows raised, a lopsided goofy smile, clearly awake and okay;
5. the near upper arm raised straight up overhead: the wide mustard sleeve falling back toward the shoulder in loose folds, bare olive skin of the upper arm showing below it; top end rounded mustard fabric, bottom end bare skin at the elbow;
6. the matching forearm for the raised arm, pointing straight up, ending in a hand curled into a loose fist;
JOINT CAPS: every limb piece has a rounded, slightly extended end where it joins the next piece (shoulder, elbow, hip, knee, ankle), so the joints can overlap without gaps when rotated. Each cap is made of whatever covers that joint: the fabric of the sleeve, shirt or trousers where clothing covers it, bare skin only where the body is bare there. Never paint a bare-skin cap under clothing.

LIGHT: neutral flat lighting with only a soft warm key from the upper left, the same on every piece; no cast shadows, no ground plane.
BACKGROUND: fully transparent background (PNG alpha). No labels, no numbers, no text, no guide lines, no outlines around pieces.
SHAPE: square.
USE: parts to be cut out, packed into a sprite atlas and animated in a 2D cut-out rig; scale and pivots are set by hand afterwards, so keep every piece complete and well separated.
```
