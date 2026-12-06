# `rider-zip-parts-body-far`

Prompt record for one of Zip's rig part sheets (DR-015; art-direction section 5, "Parts for animation rigs"; section 7, step 6): the far limbs (the rider's right side) and an alternative near hand. The original stays local in `art-source/riders/zip/` (gitignored, DR-001); the crop list for the `rider-zip-atlas` manifest entry is `art-source/riders/zip/parts.json`.

| | |
|---|---|
| Sheet | `art-source/riders/zip/parts-body-far-v1.png` |
| Parts | `arm-upper-far`, `arm-fore-far`, `leg-thigh-far`, `leg-shin-far`, `foot-far`, `arm-fore-near-alt` |
| Generator | OpenAI image generation through the Codex CLI (`codex-image` skill), Codex model `gpt-6.1-sol`, low effort |
| Date | 2026-12-06 |
| Injury level (rule 8) | none |

## Review

Checked on magenta at full size: no brands, logos or readable text; pieces separated, complete and in the order asked; joint caps in the covering fabric, bare skin only where the master sheet shows skin; matches the approved master sheet. Codex returned real alpha (subject not fully opaque, as usual; the atlas preparation's clamp fixes it). To check when rigging:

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

SUBJECT: A cut-out parts sheet for a 2D skeletal (cut-out) rig of Zip from the attached master sheet: the FAR limbs (the side away from the viewer; facing right, that is Zip's RIGHT side), plus one alternative hand. Every piece in strict side view facing right, all at the SAME scale as each other and as the master sheet's side view, as if cut from one side-view drawing of Zip standing upright. Six separate, complete, non-overlapping pieces in a 2 x 3 grid (two columns, three rows), each centred in its cell, with wide empty gaps between them, in this order left to right, top to bottom:
1. the far arm: his RIGHT upper arm in the grey hoodie sleeve, hanging straight down; both ends rounded grey fabric;
2. the far arm: his RIGHT forearm in the grey hoodie sleeve to the ribbed cuff, hanging straight down, ending in a gripping hand curled into a loose fist as if around a handlebar grip; top end at the elbow rounded grey fabric;
3. far thigh in the charcoal joggers, hanging straight down; both ends rounded charcoal fabric, no skin;
4. far shin in the charcoal joggers, hanging straight down, ending at the ankle in the elastic jogger cuff; top end at the knee rounded charcoal fabric; no shoe;
5. far foot: the worn grey and white skate shoe, plain, no logos, no stripes, flat on the ground, toe pointing right, with a short rounded charcoal cuff cap at the ankle where it tucks under the shin;
6. a second bare LEFT forearm, pale freckled skin, ending in an open relaxed hand, fingers slightly spread; top end at the elbow a rounded bare-skin cap;
The far arm is his RIGHT arm, which is SLEEVED: the grey hoodie sleeve runs full length to a ribbed cuff at the wrist, so the far upper arm and far forearm are grey fabric with fabric caps at the elbow, and only the hand is skin.
JOINT CAPS: every limb piece has a rounded, slightly extended end where it joins the next piece (shoulder, elbow, hip, knee, ankle), so the joints can overlap without gaps when rotated. Each cap is made of whatever covers that joint: the fabric of the sleeve, shirt or trousers where clothing covers it, bare skin only where the body is bare there. Never paint a bare-skin cap under clothing.

LIGHT: neutral flat lighting with only a soft warm key from the upper left, the same on every piece; no cast shadows, no ground plane.
BACKGROUND: fully transparent background (PNG alpha). No labels, no numbers, no text, no guide lines, no outlines around pieces.
SHAPE: square.
USE: parts to be cut out, packed into a sprite atlas and animated in a 2D cut-out rig; scale and pivots are set by hand afterwards, so keep every piece complete and well separated.
```
