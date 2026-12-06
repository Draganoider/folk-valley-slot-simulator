# Kerb master sheet (`rider-kerb-master`)

Master-sheet candidates for Kerb, made 2026-12-05 for the owner to choose from (DR-008: each rider's master sheet is accepted first, and every later image of the rider is edited from it). Originals: `art-source/riders/rider-kerb-master/rider-kerb-master-vN.png` with `prompt-N.md` beside each; side-by-side contact sheet: `art-source/riders/contact-kerb.png`. `art-source/` is gitignored, so this record is the trail.

**Status:** approved by the owner on 2026-12-06: v3, unchanged. Its descriptor block below (with the round-2 change for that candidate, if any) is Kerb's canon and is pasted into every later prompt for Kerb; the symbol and part-sheet records say where it was adjusted to match an edit.

- **Model:** Codex CLI image tool (`codex-image` skill), `gpt-6.1-sol`, low effort; native 1536 × 1024
- **Date:** 2026-12-05
- **Reference attached:** `art-source/spike/master/kerb-master-01.png`, the spike's Kerb sheet, as the character and style reference
- **Rule 7 review:** no brands, logos or readable text found on any kept candidate; all characters are original. Rule 8: none (no injuries).

## Candidates

| Candidate | Prompt | Review |
|---|---|---|
| v1 | prompt-1 | Very close to the spike sheet; the board is a shade off true profile. |
| v2 | prompt-2 | Hands sit close to the jeans, which is harder to cut for the rig. |
| v3 | prompt-3 | **Approved.** Closest to the spike sheet, so the spike's poses and parts still match her; arms clear of the body; clean expressions. |

- Her shoes have the shape of a generic canvas high-top, with no ankle patch, stripe or lettering (checked at full size).

## Prompt

Sent as one prompt in three parts: the style block (`docs/research/art-direction.md` section 5, verbatim, plus a sentence about the attached reference), the descriptor block, and the sheet layout.

### Style block

```text
STYLE: stylized-realistic digital painting for a browser game, like a high-end painted game key art, not a photograph. Realistic anatomy, proportions and materials (denim, nylon, scuffed plastic, concrete, chrome, rubber), but with painterly brushwork, slightly simplified surfaces, clean readable silhouettes and a subtle warm rim light. Lighting: late-afternoon golden-hour sun from upper left, warm highlights, cool blue-violet shadows. Palette anchors: sun-baked concrete #C9B79C, dusk teal #2F5D62, valley pine green #3E5B3A, sunset orange #E8763A, worn denim blue #3B5878, bruise plum #6B3F5E, bandage white #F2EDE4. All people are fictional adults (mid-20s to 30s). No real people, no brand names, no logos, no readable text, no stickers with words. Gear is generic and unbranded.
Keep the painterly digital-painting finish of the attached reference image; do not make it photographic. The attached image is an earlier sheet of this same character, Kerb: keep her face, hair, costume and skateboard, but follow the new layout below, not the attached one.
```

### Descriptor block

```text
KERB (descriptor block, unchanged in every prompt): an original fictional street skater named Kerb, a woman about 26 who clearly reads as an adult, olive skin, dark brown hair in a messy high bun with a few loose strands, NO helmet, small wry grin, thick dark eyebrows. Wears an oversized ramp-mustard (#D9A63A) plain t-shirt with no print, sleeves reaching just past the elbows; ripped black wide-leg jeans covering the knees, torn at one knee; worn off-white canvas high-top shoes with no ankle patch, no logos and no stripes. Her skateboard is a plain natural-wood deck with black grip tape, no graphics, no text, silver trucks, off-white wheels.
```

### Layout

```text
SUBJECT: Character master reference sheet of Kerb, with her skateboard.
COMPOSITION: One landscape sheet with every element separate, clear empty space between them, nothing overlapping and nothing cropped at the edges, generous margin all round.
- Left 60% of the sheet: three full-body views of Kerb at the same scale, standing on the same baseline, feet fully visible: (1) front view, (2) front three-quarter view, (3) side view facing right, a true profile. A neutral relaxed standing pose with the weight even; arms hanging relaxed slightly away from the torso so the arms, hands and fingers read separately from the body; hands open and visible, not in pockets, holding nothing.
- Right 40%, top: a row of three head-and-shoulders close-ups of the same character at a larger scale, all in three-quarter view, showing three expressions: (a) a big open grin; (b) a wince, as if just scraped an elbow: eyes squeezed, teeth gritted, brow furrowed; (c) dazed but smiling: eyes open and slightly unfocused, eyebrows raised, a lopsided goofy smile, clearly awake and okay. No injuries, no blood, no marks on the face.
- Right 40%, bottom: her skateboard alone in a clean side profile, large, every part fully visible.
LIGHT: soft warm key light from the upper left, the same direction on every view. No cast shadows on the ground or the background, not even a contact shadow under the feet.
BACKGROUND: flat plain light warm grey (#D9D4CC), perfectly even, no gradient, no scenery, no panel borders, no text, no labels, no numbers.
SHAPE: landscape 3:2.
USE: master reference sheet. Every later image of Kerb (rig parts cut from it, reel symbols, held frames, injury cards) is edited from it, so face, costume, colours and vehicle must be identical in every view, with clean edges against the background.
```
