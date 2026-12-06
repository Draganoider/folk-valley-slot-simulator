# `rider-dot-parts-body-near`

Prompt record for one of Dot's rig part sheets (DR-015; art-direction section 5, "Parts for animation rigs"; section 7, step 6): the torso and the near limbs (the rider's left side, facing right), with separate feet. The original stays local in `art-source/riders/dot/` (gitignored, DR-001); the crop list for the `rider-dot-atlas` manifest entry is `art-source/riders/dot/parts.json`.

| | |
|---|---|
| Sheet | `art-source/riders/dot/parts-body-near-v1.png` |
| Parts | `torso`, `arm-upper-near`, `arm-fore-near`, `leg-thigh-near`, `leg-shin-near`, `foot-near` |
| Generator | OpenAI image generation through the Codex CLI (`codex-image` skill), Codex model `gpt-6.1-sol`, low effort |
| Date | 2026-12-06 |
| Injury level (rule 8) | none |

## Review

Checked on magenta at full size: no brands, logos or readable text; pieces separated, complete and in the order asked; joint caps in the covering fabric, bare skin only where the master sheet shows skin; matches the approved master sheet. Codex returned real alpha (subject not fully opaque, as usual; the atlas preparation's clamp fixes it). To check when rigging:

- bare ankle between trouser hem and shoe, matching the master sheet
- relative scale between pieces and against the master side view is not reliable: set each part's scale by hand

## References attached

- `art-source/riders/rider-dot-master/rider-dot-master-v4b.png` (Dot's approved master sheet)

## Style block (art-direction section 5, plus the reference sentence)

```text
STYLE: stylized-realistic digital painting for a browser game, like a high-end painted game key art, not a photograph. Realistic anatomy, proportions and materials (denim, nylon, scuffed plastic, concrete, chrome, rubber), but with painterly brushwork, slightly simplified surfaces, clean readable silhouettes and a subtle warm rim light. Lighting: late-afternoon golden-hour sun from upper left, warm highlights, cool blue-violet shadows. Palette anchors: sun-baked concrete #C9B79C, dusk teal #2F5D62, valley pine green #3E5B3A, sunset orange #E8763A, worn denim blue #3B5878, bruise plum #6B3F5E, bandage white #F2EDE4. All people are fictional adults (mid-20s to 30s). No real people, no brand names, no logos, no readable text, no stickers with words. Gear is generic and unbranded.
Keep the painterly digital-painting finish of the attached reference image; do not make it photographic. The attached image is Dot's approved master character sheet: every piece must match its face, hair, helmet, clothes, colours, wear and vehicle exactly, and its side view sets the proportions.
```

## Prompt (after the style block)

```text
DOT (descriptor block, unchanged in every prompt): an original fictional flatland BMX rider named Dot, a woman about 30 who clearly reads as an adult, deep dark brown skin, clearly darker than medium brown, short locs tied back at the nape under a matte bruise-plum (#6B3F5E) skate-style helmet, plain, no stickers. Precise and calm, with a small composed half-smile. A fitted zip-up track jacket in worn denim blue (#3B5878), completely plain: no stripes, no piping, no logos, sleeves to the wrists. Slim tapered charcoal trousers to the ankle; plain flat-soled off-white canvas low-top shoes, no logos, no stripes. Her bike: a short 20-inch flatland BMX in bruise plum (#6B3F5E) with a compact short frame and the seat slammed low, chrome bars with black grips, black tyres, and four knurled steel pegs, one on each side of the front and rear axles. No stickers, no decals, no text.

SUBJECT: A cut-out parts sheet for a 2D skeletal (cut-out) rig of Dot from the attached master sheet: the torso and the NEAR limbs (the side facing the viewer; facing right, that is Dot's LEFT side). Every piece in strict side view facing right, all at the SAME scale as each other and as the master sheet's side view, as if cut from one side-view drawing of Dot standing upright. Six separate, complete, non-overlapping pieces in a 2 x 3 grid (two columns, three rows), each centred in its cell, with wide empty gaps between them, in this order left to right, top to bottom:
1. torso from neck base to hips: the fitted denim-blue (#3B5878) zip-up track jacket, plain, no stripes, collar up, no arms attached, the shoulder closed denim-blue fabric, the ribbed hem at the hips;
2. near upper arm in the fitted denim-blue jacket sleeve, hanging straight down; both ends rounded denim-blue fabric;
3. near forearm in the denim-blue jacket sleeve to the ribbed cuff at the wrist, hanging straight down, ending in a gripping hand curled into a loose fist as if around a handlebar grip; top end at the elbow rounded denim-blue fabric;
4. near thigh in the slim charcoal trousers, hanging straight down; both ends rounded charcoal fabric, no skin;
5. near shin in the slim tapered charcoal trousers, hanging straight down, ending at the ankle in the trouser hem; top end at the knee rounded charcoal fabric; no shoe;
6. near foot: the plain flat-soled off-white canvas low-top shoe, no logos, flat on the ground, toe pointing right, with a short rounded charcoal hem cap at the ankle where it tucks under the shin;
JOINT CAPS: every limb piece has a rounded, slightly extended end where it joins the next piece (shoulder, elbow, hip, knee, ankle), so the joints can overlap without gaps when rotated. Each cap is made of whatever covers that joint: the fabric of the sleeve, shirt or trousers where clothing covers it, bare skin only where the body is bare there. Never paint a bare-skin cap under clothing.

LIGHT: neutral flat lighting with only a soft warm key from the upper left, the same on every piece; no cast shadows, no ground plane.
BACKGROUND: fully transparent background (PNG alpha). No labels, no numbers, no text, no guide lines, no outlines around pieces.
SHAPE: square.
USE: parts to be cut out, packed into a sprite atlas and animated in a 2D cut-out rig; scale and pivots are set by hand afterwards, so keep every piece complete and well separated.
```

## The standee

The `standee` part (`art-source/riders/dot/parts-standee-v1.png`) is not generated: it is the master sheet's front three-quarter figure, keyed out of the flat grey background by a scratch script (colour distance to the local background, flood-filled from the edges so light areas inside the figure stay). Its prompt is the master sheet's, `docs/art/prompts/rider-dot-master.md`.
