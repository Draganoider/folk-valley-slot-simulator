# `rider-kerb-parts-body-far`

Prompt record for one of Kerb's rig part sheets (DR-015; art-direction section 5, "Parts for animation rigs"; section 7, step 6): the far limbs (the rider's right side) and an alternative near hand. The original stays local in `art-source/riders/kerb/` (gitignored, DR-001); the crop list for the `rider-kerb-atlas` manifest entry is `art-source/riders/kerb/parts.json`.

| | |
|---|---|
| Sheet | `art-source/riders/kerb/parts-body-far-v1.png` |
| Parts | `arm-upper-far`, `arm-fore-far`, `leg-thigh-far`, `leg-shin-far`, `foot-far`, `arm-fore-near-alt` |
| Generator | OpenAI image generation through the Codex CLI (`codex-image` skill), Codex model `gpt-6.1-sol`, low effort |
| Date | 2026-12-06 |
| Injury level (rule 8) | none |

## Review

Checked on magenta at full size: no brands, logos or readable text; pieces separated, complete and in the order asked; joint caps in the covering fabric, bare skin only where the master sheet shows skin; matches the approved master sheet. Codex returned real alpha (subject not fully opaque, as usual; the atlas preparation's clamp fixes it). To check when rigging:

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

SUBJECT: A cut-out parts sheet for a 2D skeletal (cut-out) rig of Kerb from the attached master sheet: the FAR limbs (the side away from the viewer; facing right, that is Kerb's RIGHT side), plus one alternative hand. Every piece in strict side view facing right, all at the SAME scale as each other and as the master sheet's side view, as if cut from one side-view drawing of Kerb standing upright. Six separate, complete, non-overlapping pieces in a 2 x 3 grid (two columns, three rows), each centred in its cell, with wide empty gaps between them, in this order left to right, top to bottom:
1. far upper arm inside the wide mustard t-shirt sleeve, hanging straight down; top end rounded mustard fabric; the sleeve ends just past the elbow, so the bottom end is the sleeve's hem with bare olive skin of the elbow below it;
2. far forearm, bare olive skin, hanging straight down, ending in an open relaxed hand, fingers slightly spread; top end at the elbow a rounded bare-skin cap;
3. far thigh in the ripped black wide-leg jeans, hanging straight down; both ends rounded black denim, no skin, no hole at the knee end;
4. far shin in the black wide-leg jeans, hanging straight down, ending at the ankle in the baggy jean hem; top end at the knee rounded black denim, no skin; no shoe;
5. far foot: the worn off-white canvas high-top shoe, no ankle patch, no logos, flat on the ground, toe pointing right, with a short rounded black denim hem cap at the ankle where it tucks under the shin;
6. a second near forearm, the same as the near forearm but ending in a hand curled into a loose fist;
The far leg is her RIGHT leg, whose jeans have the torn hole at the knee: draw the hole on the far shin's upper end so it shows when the knee bends.
JOINT CAPS: every limb piece has a rounded, slightly extended end where it joins the next piece (shoulder, elbow, hip, knee, ankle), so the joints can overlap without gaps when rotated. Each cap is made of whatever covers that joint: the fabric of the sleeve, shirt or trousers where clothing covers it, bare skin only where the body is bare there. Never paint a bare-skin cap under clothing.

LIGHT: neutral flat lighting with only a soft warm key from the upper left, the same on every piece; no cast shadows, no ground plane.
BACKGROUND: fully transparent background (PNG alpha). No labels, no numbers, no text, no guide lines, no outlines around pieces.
SHAPE: square.
USE: parts to be cut out, packed into a sprite atlas and animated in a 2D cut-out rig; scale and pivots are set by hand afterwards, so keep every piece complete and well separated.
```
