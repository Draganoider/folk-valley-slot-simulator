# `rider-dot-parts-vehicle`

Prompt record for one of Dot's rig part sheets (DR-015; art-direction section 5, "Parts for animation rigs"; section 7, step 6): the vehicle in the pieces that move. The original stays local in `art-source/riders/dot/` (gitignored, DR-001); the crop list for the `rider-dot-atlas` manifest entry is `art-source/riders/dot/parts.json`.

| | |
|---|---|
| Sheet | `art-source/riders/dot/parts-vehicle-v1.png` |
| Parts | `frame`, `wheel-front`, `wheel-rear`, `peg` |
| Generator | OpenAI image generation through the Codex CLI (`codex-image` skill), Codex model `gpt-6.1-sol`, low effort |
| Date | 2026-12-06 |
| Injury level (rule 8) | none |

## Review

Checked on magenta at full size: no brands, logos or readable text; pieces separated, complete and in the order asked; joint caps in the covering fabric, bare skin only where the master sheet shows skin; matches the approved master sheet. Codex returned real alpha (subject not fully opaque, as usual; the atlas preparation's clamp fixes it). To check when rigging:

- its bars piece is drawn front-on and is NOT in the parts list: `bars` comes from parts-bars-v1.png
- the seat on the frame sits higher than the slammed seat on the master v4b; bars keep some perspective; wheels show the hub, not a distinct end-on peg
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

SUBJECT: Dot's BMX bike from the attached master sheet as rig parts for a 2D cut-out animation, so the wheels can spin and the moving parts can turn. All pieces at the SAME scale as each other, as if cut from one side-view drawing of the BMX bike, in the same colours and wear as on the master sheet. 5 separate, complete, non-overlapping pieces in a 2 x 3 grid (two columns, three rows; the last cell stays empty), each centred in its cell, with wide empty gaps between them, in this order left to right, top to bottom:
1. the bike frame alone in exact side profile, front to the right: the short compact bruise-plum flatland frame with the seat slammed low, the chainring, chain and both crank arms with pedals as on the master sheet; NO wheels, NO fork, NO handlebars, NO pegs;
2. the fork with the stem, chrome bars and black grips as one piece, in side profile, front to the right, as it sits in the frame; NO wheel;
3. the front wheel alone seen straight from the side, a perfect circle: black tyre, spokes, hub, with the near knurled steel peg on the axle seen end-on as a small round disc at the centre;
4. the rear wheel alone seen straight from the side, a perfect circle, the same size: black tyre, spokes, hub with the small rear cog, with the near knurled steel peg on the axle seen end-on as a small round disc at the centre;
5. one knurled steel peg alone in side view, horizontal, as it sticks out from the axle (for the rig to place at the axles when the bike is seen from other angles);
No stickers, no decals, no badges, no text on any piece.

LIGHT: neutral flat lighting with only a soft warm key from the upper left, the same on every piece; no cast shadows, no ground plane.
BACKGROUND: fully transparent background (PNG alpha). No labels, no numbers, no text, no guide lines, no outlines around pieces.
SHAPE: square.
USE: parts to be cut out, packed into a sprite atlas and animated in a 2D cut-out rig; scale and pivots are set by hand afterwards, so keep every piece complete and well separated.
```
