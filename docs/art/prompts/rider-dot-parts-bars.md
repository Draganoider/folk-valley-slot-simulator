# `rider-dot-parts-bars`

Prompt record for one of Dot's rig part sheets (DR-015; art-direction section 5, "Parts for animation rigs"; section 7, step 6): a replacement `bars` piece (fork, stem and bars) in true side profile, made because the vehicle sheet drew the bars front-on, as a T. The original stays local in `art-source/riders/dot/` (gitignored, DR-001); the crop list for the `rider-dot-atlas` manifest entry is `art-source/riders/dot/parts.json`.

| | |
|---|---|
| Sheet | `art-source/riders/dot/parts-bars-v1.png` |
| Parts | `bars` |
| Generator | OpenAI image generation through the Codex CLI (`codex-image` skill), Codex model `gpt-6.1-sol`, low effort |
| Date | 2026-12-06 |
| Injury level (rule 8) | none |

## Review

Checked on magenta at full size: no brands, logos or readable text; pieces separated, complete and in the order asked; joint caps in the covering fabric, bare skin only where the master sheet shows skin; matches the approved master sheet. Codex returned real alpha (subject not fully opaque, as usual; the atlas preparation's clamp fixes it). To check when rigging:

- true side profile; plum fork, chrome bar
- relative scale between pieces and against the master side view is not reliable: set each part's scale by hand

## References attached

- `art-source/riders/rider-dot-master/rider-dot-master-v4b.png` (Dot's approved master sheet)
- `art-source/riders/dot/parts-vehicle-v1.png` (the earlier vehicle sheet, for scale, colours and finish)

## Style block (art-direction section 5, plus the reference sentence)

```text
STYLE: stylized-realistic digital painting for a browser game, like a high-end painted game key art, not a photograph. Realistic anatomy, proportions and materials (denim, nylon, scuffed plastic, concrete, chrome, rubber), but with painterly brushwork, slightly simplified surfaces, clean readable silhouettes and a subtle warm rim light. Lighting: late-afternoon golden-hour sun from upper left, warm highlights, cool blue-violet shadows. Palette anchors: sun-baked concrete #C9B79C, dusk teal #2F5D62, valley pine green #3E5B3A, sunset orange #E8763A, worn denim blue #3B5878, bruise plum #6B3F5E, bandage white #F2EDE4. All people are fictional adults (mid-20s to 30s). No real people, no brand names, no logos, no readable text, no stickers with words. Gear is generic and unbranded.
Keep the painterly digital-painting finish of the attached reference image; do not make it photographic. The attached image is Dot's approved master character sheet: every piece must match its face, hair, helmet, clothes, colours, wear and vehicle exactly, and its side view sets the proportions.
```

## Prompt (after the style block)

```text
DOT (descriptor block, unchanged in every prompt): an original fictional flatland BMX rider named Dot, a woman about 30 who clearly reads as an adult, deep dark brown skin, clearly darker than medium brown, short locs tied back at the nape under a matte bruise-plum (#6B3F5E) skate-style helmet, plain, no stickers. Precise and calm, with a small composed half-smile. A fitted zip-up track jacket in worn denim blue (#3B5878), completely plain: no stripes, no piping, no logos, sleeves to the wrists. Slim tapered charcoal trousers to the ankle; plain flat-soled off-white canvas low-top shoes, no logos, no stripes. Her bike: a short 20-inch flatland BMX in bruise plum (#6B3F5E) with a compact short frame and the seat slammed low, chrome bars with black grips, black tyres, and four knurled steel pegs, one on each side of the front and rear axles. No stickers, no decals, no text.

SUBJECT: One replacement rig part for Dot's BMX bike from the attached master sheet: the flatland BMX's fork, stem and chrome bars as ONE piece, seen in TRUE SIDE PROFILE from the bike's left side, front to the right, exactly as they would look on the master sheet's side view of the bike with the bars pointing straight ahead: the fork is one straight bruise-plum (#6B3F5E) leg seen from the side, ending at the bottom in the dropout where the front axle goes; above it the steerer and the stem clamp; the bar rises from the stem as a single upright tube (both halves of the bar line up behind each other, so it reads as one tube, NOT as a wide T or V), with the crossbar seen end-on as a short stub; at the top the near black grip is seen end-on or nearly end-on, a short cylinder pointing at the viewer. The bar is NOT spread out sideways. No wheel. The second attached image is the earlier part sheet: its bars piece is wrong because it is drawn front-on; draw this replacement at the same scale as that sheet's frame or deck, in the same colours, chrome, wear and painting style. A single complete piece, centred, upright, with wide empty space around it. No stickers, no decals, no badges, no text.
VARIANTS: make 2 variants as separate images, both strictly side-on.

LIGHT: neutral flat lighting with only a soft warm key from the upper left, the same on every piece; no cast shadows, no ground plane.
BACKGROUND: fully transparent background (PNG alpha). No labels, no numbers, no text, no guide lines, no outlines around pieces.
SHAPE: portrait 2:3.
USE: parts to be cut out, packed into a sprite atlas and animated in a 2D cut-out rig; scale and pivots are set by hand afterwards, so keep every piece complete and well separated.
```

The run returned 2 variants, saved as `parts-bars-v1.png` and `parts-bars-v2.png`; v1 is used in `parts.json` and v2 is a near-identical alternative. The pivot and the `front-axle` joint in `parts.json` were measured on v1.
