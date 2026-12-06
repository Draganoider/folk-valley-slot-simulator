# Dot master sheet (`rider-dot-master`)

Master-sheet candidates for Dot, made 2026-12-05 for the owner to choose from (DR-008: each rider's master sheet is accepted first, and every later image of the rider is edited from it). Originals: `art-source/riders/rider-dot-master/rider-dot-master-vN.png` with `prompt-N.md` beside each; side-by-side contact sheet: `art-source/riders/contact-dot.png`. `art-source/` is gitignored, so this record is the trail.

**Status:** approved by the owner on 2026-12-06: v4, then its bike edited into a short flatland frame with a slammed seat (`rider-dot-master-v4b.png`; v4 kept). The bars in the bike view are drawn a little front-on; the rig's bars part is drawn in side profile. Its descriptor block below (with the round-2 change for that candidate, if any) is Dot's canon and is pasted into every later prompt for Dot; the symbol and part-sheet records say where it was adjusted to match an edit.

- **Model:** Codex CLI image tool (`codex-image` skill), `gpt-6.1-sol`, low effort; native 1536 × 1024
- **Date:** 2026-12-05
- **Reference attached:** `art-source/trial/rider-01.png` (the trial's painted BMX sheet), as a style reference only
- **Rule 7 review:** no brands, logos or readable text found on any kept candidate; all characters are original. Rule 8: none (no injuries).

## Candidates

| Candidate | Prompt | Review |
|---|---|---|
| v1 | prompt-1 | Clean and consistent, but skin reads medium brown rather than dark brown; smooth pegs. |
| v2 | prompt-2 | Same skin-tone miss as v1. |
| v3 | prompt-3 | Same skin-tone miss as v1. |
| v4 | prompt-4 (deeper skin tone) | **Approved.** Matches the brief's dark brown skin; knurled pegs; clear expressions. |
| v5 | prompt-5 (deeper skin tone) | Right skin tone, but the handlebars are drawn end-on in the bike view. |

- Every candidate drew the bike as a standard street BMX with a high seat rather than a short flatland frame; v4b fixes it on the approved sheet. Pegs are present on both axles.

## Prompt

Sent as one prompt in three parts: the style block (`docs/research/art-direction.md` section 5, verbatim, plus a sentence about the attached reference), the descriptor block, and the sheet layout.

### Style block

```text
STYLE: stylized-realistic digital painting for a browser game, like a high-end painted game key art, not a photograph. Realistic anatomy, proportions and materials (denim, nylon, scuffed plastic, concrete, chrome, rubber), but with painterly brushwork, slightly simplified surfaces, clean readable silhouettes and a subtle warm rim light. Lighting: late-afternoon golden-hour sun from upper left, warm highlights, cool blue-violet shadows. Palette anchors: sun-baked concrete #C9B79C, dusk teal #2F5D62, valley pine green #3E5B3A, sunset orange #E8763A, worn denim blue #3B5878, bruise plum #6B3F5E, bandage white #F2EDE4. All people are fictional adults (mid-20s to 30s). No real people, no brand names, no logos, no readable text, no stickers with words. Gear is generic and unbranded.
Keep the painterly digital-painting finish of the attached reference image; do not make it photographic. The attached image is a style reference only: do not copy its character, clothes, vehicle or layout.
```

### Descriptor block

```text
DOT (descriptor block, unchanged in every prompt): an original fictional flatland BMX rider named Dot, a woman about 30 who clearly reads as an adult, dark brown skin, short locs tied back at the nape under a matte bruise-plum (#6B3F5E) skate-style helmet, plain, no stickers. Precise and calm, with a small composed half-smile. A fitted zip-up track jacket in worn denim blue (#3B5878), completely plain: no stripes, no piping, no logos, sleeves to the wrists. Slim tapered charcoal trousers to the ankle; plain flat-soled off-white canvas low-top shoes, no logos, no stripes. Her bike: a short 20-inch flatland BMX in bruise plum (#6B3F5E) with a compact frame, chrome bars with black grips, black tyres, and four knurled steel pegs, one on each side of the front and rear axles. No stickers, no decals, no text.
```

Round-2 candidates changed one phrase of the descriptor after the first three were reviewed:

- prompt-4: "dark brown skin" → "deep dark brown skin, clearly darker than medium brown"
- prompt-5: "dark brown skin" → "deep dark brown skin, clearly darker than medium brown"

### Layout

```text
SUBJECT: Character master reference sheet of Dot, with her flatland BMX bike.
COMPOSITION: One landscape sheet with every element separate, clear empty space between them, nothing overlapping and nothing cropped at the edges, generous margin all round.
- Left 60% of the sheet: three full-body views of Dot at the same scale, standing on the same baseline, feet fully visible: (1) front view, (2) front three-quarter view, (3) side view facing right, a true profile. A neutral relaxed standing pose with the weight even; arms hanging relaxed slightly away from the torso so the arms, hands and fingers read separately from the body; hands open and visible, not in pockets, holding nothing.
- Right 40%, top: a row of three head-and-shoulders close-ups of the same character at a larger scale, all in three-quarter view, showing three expressions: (a) a big open grin; (b) a wince, as if just scraped an elbow: eyes squeezed, teeth gritted, brow furrowed; (c) dazed but smiling: eyes open and slightly unfocused, eyebrows raised, a lopsided goofy smile, clearly awake and okay. No injuries, no blood, no marks on the face.
- Right 40%, bottom: her flatland BMX bike alone in a clean side profile, large, every part fully visible.
LIGHT: soft warm key light from the upper left, the same direction on every view. No cast shadows on the ground or the background, not even a contact shadow under the feet.
BACKGROUND: flat plain light warm grey (#D9D4CC), perfectly even, no gradient, no scenery, no panel borders, no text, no labels, no numbers.
SHAPE: landscape 3:2.
USE: master reference sheet. Every later image of Dot (rig parts cut from it, reel symbols, held frames, injury cards) is edited from it, so face, costume, colours and vehicle must be identical in every view, with clean edges against the background.
```

## Edits

Follow-up edits (`codex-image.sh edit`, resuming the candidate's own Codex session), applied to the approved v4 only, after the owner's review, giving v4b.

```text
Edit this sheet; keep everything not mentioned exactly as it is (same woman, face, locs, helmet, jacket, trousers, shoes, close-ups, layout, background and painting style).
Change only her bike in the bike view at the bottom right into a short flatland BMX, still in clean side profile: a compact bruise-plum (#6B3F5E) frame with a noticeably shorter top tube and shorter wheelbase than a street BMX, the seat slammed right down onto the frame (low, almost no seat post showing), straight-ish chrome bars with black grips, black tyres, and four knurled steel pegs: one on each side of both the front and the rear axle, the two near-side pegs fully visible and the two far-side pegs peeking out behind the wheels. No stickers, no decals, no badge, no text.
```
