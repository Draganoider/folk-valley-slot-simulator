# `rider-gramps-parts-body-near`

Prompt record for one of Gramps's rig part sheets (DR-015; art-direction section 5, "Parts for animation rigs"; section 7, step 6): the torso and the near limbs (the rider's left side, facing right), with separate feet. The original stays local in `art-source/riders/gramps/` (gitignored, DR-001); the crop list for the `rider-gramps-atlas` manifest entry is `art-source/riders/gramps/parts.json`.

| | |
|---|---|
| Sheet | `art-source/riders/gramps/parts-body-near-v1.png` |
| Parts | `torso`, `arm-upper-near`, `arm-fore-near`, `leg-thigh-near`, `leg-shin-near`, `foot-near` |
| Generator | OpenAI image generation through the Codex CLI (`codex-image` skill), Codex model `gpt-6.1-sol`, low effort |
| Date | 2026-12-06 |
| Injury level (rule 8) | none |

## Review

Checked on magenta at full size: no brands, logos or readable text; pieces separated, complete and in the order asked; joint caps in the covering fabric, bare skin only where the master sheet shows skin; matches the approved master sheet. Codex returned real alpha (subject not fully opaque, as usual; the atlas preparation's clamp fixes it). To check when rigging:

- relative scale between pieces and against the master side view is not reliable: set each part's scale by hand

## References attached

- `art-source/riders/rider-gramps-master/rider-gramps-master-v4b.png` (Gramps's approved master sheet)

## Style block (art-direction section 5, age sentence for Gramps, plus the reference sentence)

```text
STYLE: stylized-realistic digital painting for a browser game, like a high-end painted game key art, not a photograph. Realistic anatomy, proportions and materials (denim, nylon, scuffed plastic, concrete, chrome, rubber), but with painterly brushwork, slightly simplified surfaces, clean readable silhouettes and a subtle warm rim light. Lighting: late-afternoon golden-hour sun from upper left, warm highlights, cool blue-violet shadows. Palette anchors: sun-baked concrete #C9B79C, dusk teal #2F5D62, valley pine green #3E5B3A, sunset orange #E8763A, worn denim blue #3B5878, bruise plum #6B3F5E, bandage white #F2EDE4. All people are fictional adults (mid-50s). No real people, no brand names, no logos, no readable text, no stickers with words. Gear is generic and unbranded.
Keep the painterly digital-painting finish of the attached reference image; do not make it photographic. The attached image is Gramps's approved master character sheet: every piece must match its face, hair, helmet, clothes, colours, wear and vehicle exactly, and its side view sets the proportions.
```

## Prompt (after the style block)

```text
GRAMPS (descriptor block, unchanged in every prompt): an original fictional veteran BMX rider named Gramps, a fit man of about 55 with a solid, sturdy build (broad chest, thick forearms, not skinny, not gaunt, a healthy fuller face) who reads clearly as middle-aged, not elderly and not young: weathered tanned skin, crow's feet and laugh lines from grinning, a few forehead lines, but a firm jaw, upright easy posture and strong forearms, like a 55-year-old who still rides every week. Short neatly trimmed beard, mostly grey with some dark left in it; short grey hair showing at the temples and nape. A warm, knowing grin. Retro open-face BMX helmet: a smooth, deep round shell with no vent holes that covers the ears and the back of the head, a padded rim around the face, three small press studs above the brow and no visor, no chin bar; worn off-white with old scuffs and a faded strap, plain, no stickers. A faded light-blue cut-off denim vest with frayed armholes, worn open over a long-sleeve waffle-knit thermal top in faded sunset orange (#E8763A), sleeves to the wrists. Loose faded olive-khaki canvas work trousers; old-school padded shin guards in worn black strapped over the trousers from knee to ankle; worn brown suede low-top shoes with gum soles, plain, no logos. White athletic tape wrapped around two knuckles of his right hand. His bike: a 20-inch chromoly BMX frame in faded sunset orange (#E8763A) with chipped paint, chrome high-rise bars with black grips, a black padded seat, flat pedals, black tyres with tan gum-wall sidewalls, no stickers, no decals, no text.

SUBJECT: A cut-out parts sheet for a 2D skeletal (cut-out) rig of Gramps from the attached master sheet: the torso and the NEAR limbs (the side facing the viewer; facing right, that is Gramps's LEFT side). Every piece in strict side view facing right, all at the SAME scale as each other and as the master sheet's side view, as if cut from one side-view drawing of Gramps standing upright. Six separate, complete, non-overlapping pieces in a 2 x 3 grid (two columns, three rows), each centred in its cell, with wide empty gaps between them, in this order left to right, top to bottom:
1. torso from neck base to hips: the faded denim cut-off vest worn open over the sunset-orange waffle thermal, no arms attached, the vest's frayed armhole closed over orange thermal fabric at the shoulder, the vest and thermal hems hanging over the hips;
2. near upper arm in the sunset-orange thermal sleeve, hanging straight down; top end rounded orange thermal fabric, bottom end at the elbow orange thermal fabric;
3. near forearm in the sunset-orange thermal sleeve to the wrist, hanging straight down, ending in a gripping hand curled into a loose fist as if around a handlebar grip; top end at the elbow rounded orange thermal fabric;
4. near thigh in the loose olive-khaki canvas work trousers, hanging straight down; both ends rounded khaki fabric, no skin;
5. near shin in khaki trousers with the worn black padded shin guard strapped over it from knee to ankle, hanging straight down, ending at the ankle in the trouser hem; top end at the knee is the rounded top of the shin guard, no skin; no shoe;
6. near foot: the worn brown suede low-top shoe with gum sole, flat on the ground, toe pointing right, with a short rounded khaki trouser-hem cap at the ankle where it tucks under the shin;
JOINT CAPS: every limb piece has a rounded, slightly extended end where it joins the next piece (shoulder, elbow, hip, knee, ankle), so the joints can overlap without gaps when rotated. Each cap is made of whatever covers that joint: the fabric of the sleeve, shirt or trousers where clothing covers it, bare skin only where the body is bare there. Never paint a bare-skin cap under clothing.

LIGHT: neutral flat lighting with only a soft warm key from the upper left, the same on every piece; no cast shadows, no ground plane.
BACKGROUND: fully transparent background (PNG alpha). No labels, no numbers, no text, no guide lines, no outlines around pieces.
SHAPE: square.
USE: parts to be cut out, packed into a sprite atlas and animated in a 2D cut-out rig; scale and pivots are set by hand afterwards, so keep every piece complete and well separated.
```

## The standee

The `standee` part (`art-source/riders/gramps/parts-standee-v1.png`) is not generated: it is the master sheet's front three-quarter figure, keyed out of the flat grey background by a scratch script (colour distance to the local background, flood-filled from the edges so light areas inside the figure stay). Its prompt is the master sheet's, `docs/art/prompts/rider-gramps-master.md`.
