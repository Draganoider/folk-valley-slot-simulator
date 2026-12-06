# `rider-zip-parts-bars`

Prompt record for one of Zip's rig part sheets (DR-015; art-direction section 5, "Parts for animation rigs"; section 7, step 6): a replacement `bars` piece (fork, stem and bars) in true side profile, made because the vehicle sheet drew the bars front-on, as a T. The original stays local in `art-source/riders/zip/` (gitignored, DR-001); the crop list for the `rider-zip-atlas` manifest entry is `art-source/riders/zip/parts.json`.

| | |
|---|---|
| Sheet | `art-source/riders/zip/parts-bars-v1.png` |
| Parts | `bars` |
| Generator | OpenAI image generation through the Codex CLI (`codex-image` skill), Codex model `gpt-6.1-sol`, low effort |
| Date | 2026-12-06 |
| Injury level (rule 8) | none |

## Review

Checked on magenta at full size: no brands, logos or readable text; pieces separated, complete and in the order asked; joint caps in the covering fabric, bare skin only where the master sheet shows skin; matches the approved master sheet. Codex returned real alpha (subject not fully opaque, as usual; the atlas preparation's clamp fixes it). To check when rigging:

- true side profile; the T-bar's grip is seen end-on on top of the stem
- relative scale between pieces and against the master side view is not reliable: set each part's scale by hand

## References attached

- `art-source/riders/rider-zip-master/rider-zip-master-v2.png` (Zip's approved master sheet)
- `art-source/riders/zip/parts-vehicle-v1.png` (the earlier vehicle sheet, for scale, colours and finish)

## Style block (art-direction section 5, plus the reference sentence)

```text
STYLE: stylized-realistic digital painting for a browser game, like a high-end painted game key art, not a photograph. Realistic anatomy, proportions and materials (denim, nylon, scuffed plastic, concrete, chrome, rubber), but with painterly brushwork, slightly simplified surfaces, clean readable silhouettes and a subtle warm rim light. Lighting: late-afternoon golden-hour sun from upper left, warm highlights, cool blue-violet shadows. Palette anchors: sun-baked concrete #C9B79C, dusk teal #2F5D62, valley pine green #3E5B3A, sunset orange #E8763A, worn denim blue #3B5878, bruise plum #6B3F5E, bandage white #F2EDE4. All people are fictional adults (mid-20s to 30s). No real people, no brand names, no logos, no readable text, no stickers with words. Gear is generic and unbranded.
Keep the painterly digital-painting finish of the attached reference image; do not make it photographic. The attached image is Zip's approved master character sheet: every piece must match its face, hair, helmet, clothes, colours, wear and vehicle exactly, and its side view sets the proportions.
```

## Prompt (after the style block)

```text
ZIP (descriptor block, unchanged in every prompt): an original fictional scooter rider named Zip, a man about 24 who unmistakably reads as an adult man, never a teenager: broad shoulders, an adult athletic build with muscular arms, a defined jaw, visible ginger stubble along the jaw and upper lip, adult facial proportions. Pale freckled skin, ginger buzz cut, a loud, cocky, proud grin with all his teeth. A matte dusk-teal (#2F5D62) skate-style helmet, plain, no stickers. A plain heather-grey pullover hoodie with no print: the LEFT sleeve is cut off at the shoulder with a raw frayed edge, so his left arm is bare; the right sleeve is full length to the wrist. Charcoal joggers cuffed at the ankle; worn grey and white skate shoes, plain, no logos, no stripes. His scooter: a plain dark stunt scooter, matte gunmetal-black deck and fork, one-piece T-bars with black rubber grips, small solid wheels with metal cores, no graphics, no stickers, no text.

SUBJECT: One replacement rig part for Zip's stunt scooter from the attached master sheet: the stunt scooter's fork, bar stem and one-piece T-bars as ONE piece, seen in TRUE SIDE PROFILE from the scooter's left side, front to the right, exactly as they would look on the master sheet's side view of the scooter with the bars pointing straight ahead: at the bottom the fork seen from the side (one leg visible, ending in the dropout where the front axle goes), above it the compression clamp, then the long straight vertical bar stem in matte gunmetal-black; at the top, the T-bar's crossbar points straight at the viewer, so it appears only as the near black rubber grip seen END-ON: a short round cylinder with its end cap facing the viewer, sitting on top of the stem. NOT a T shape: the crossbar must not extend left and right. No wheel. The second attached image is the earlier part sheet: its bars piece is wrong because it is drawn front-on; draw this replacement at the same scale as that sheet's frame or deck, in the same colours, chrome, wear and painting style. A single complete piece, centred, upright, with wide empty space around it. No stickers, no decals, no badges, no text.
VARIANTS: make 2 variants as separate images, both strictly side-on.

LIGHT: neutral flat lighting with only a soft warm key from the upper left, the same on every piece; no cast shadows, no ground plane.
BACKGROUND: fully transparent background (PNG alpha). No labels, no numbers, no text, no guide lines, no outlines around pieces.
SHAPE: portrait 2:3.
USE: parts to be cut out, packed into a sprite atlas and animated in a 2D cut-out rig; scale and pivots are set by hand afterwards, so keep every piece complete and well separated.
```

The run returned 2 variants, saved as `parts-bars-v1.png` and `parts-bars-v2.png`; v1 is used in `parts.json` and v2 is a near-identical alternative. The pivot and the `front-axle` joint in `parts.json` were measured on v1.
