# Zip master sheet (`rider-zip-master`)

Master-sheet candidates for Zip, made 2026-12-05 for the owner to choose from (DR-008: each rider's master sheet is accepted first, and every later image of the rider is edited from it). Originals: `art-source/riders/rider-zip-master/rider-zip-master-vN.png` with `prompt-N.md` beside each; side-by-side contact sheet: `art-source/riders/contact-zip.png`. `art-source/` is gitignored, so this record is the trail.

**Status:** approved by the owner on 2026-12-06: v2, as edited in round 2. Its descriptor block below (with the round-2 change for that candidate, if any) is Zip's canon and is pasted into every later prompt for Zip; the symbol and part-sheet records say where it was adjusted to match an edit.

- **Model:** Codex CLI image tool (`codex-image` skill), `gpt-6.1-sol`, low effort; native 1536 × 1024
- **Date:** 2026-12-05
- **Reference attached:** `art-source/spike/master/kerb-master-01.png`, as a style reference only (the trial's scooter rider, `art-source/trial/cast-01.png`, was not attached: it leans photographic and carries tier-3 injuries)
- **Rule 7 review:** no brands, logos or readable text found on any kept candidate; all characters are original. Rule 8: none (no injuries).

## Candidates

| Candidate | Prompt | Review |
|---|---|---|
| v1 | prompt-1 + edit | Strong adult build; hair and stubble only clearly ginger after the edit. Runner-up. |
| v2 | prompt-2 + edit | **Approved.** Ginger hair, stubble and freckles read best; the bare arm also shows in the close-ups; unmistakably adult. Half-closed smirk in the front view. |
| v3 | prompt-3 + edit | Close-ups are cropped above the bare shoulder; the buzz cut stays faint under the helmet. |

- Round 1 drew the side view with a sleeve on the near arm in all three candidates. Expect this to come back in later prompts too: say which arm is bare in every view.

## Prompt

Sent as one prompt in three parts: the style block (`docs/research/art-direction.md` section 5, verbatim, plus a sentence about the attached reference), the descriptor block, and the sheet layout.

### Style block

```text
STYLE: stylized-realistic digital painting for a browser game, like a high-end painted game key art, not a photograph. Realistic anatomy, proportions and materials (denim, nylon, scuffed plastic, concrete, chrome, rubber), but with painterly brushwork, slightly simplified surfaces, clean readable silhouettes and a subtle warm rim light. Lighting: late-afternoon golden-hour sun from upper left, warm highlights, cool blue-violet shadows. Palette anchors: sun-baked concrete #C9B79C, dusk teal #2F5D62, valley pine green #3E5B3A, sunset orange #E8763A, worn denim blue #3B5878, bruise plum #6B3F5E, bandage white #F2EDE4. All people are fictional adults (mid-20s to 30s). No real people, no brand names, no logos, no readable text, no stickers with words. Gear is generic and unbranded.
Keep the painterly digital-painting finish of the attached reference image; do not make it photographic. The attached image is a style reference only: do not copy its character, clothes, vehicle or layout.
```

### Descriptor block

```text
ZIP (descriptor block, unchanged in every prompt): an original fictional scooter rider named Zip, a man about 24 who unmistakably reads as an adult man, never a teenager: broad shoulders, an adult athletic build with muscular arms, a defined jaw, visible ginger stubble along the jaw and upper lip, adult facial proportions. Pale freckled skin, ginger buzz cut, a loud, cocky, proud grin with all his teeth. A matte dusk-teal (#2F5D62) skate-style helmet, plain, no stickers. A plain heather-grey pullover hoodie with no print: the LEFT sleeve is cut off at the shoulder with a raw frayed edge, so his left arm is bare; the right sleeve is full length to the wrist. Charcoal joggers cuffed at the ankle; worn grey and white skate shoes, plain, no logos, no stripes. His scooter: a plain dark stunt scooter, matte gunmetal-black deck and fork, one-piece T-bars with black rubber grips, small solid wheels with metal cores, no graphics, no stickers, no text.
```

### Layout

```text
SUBJECT: Character master reference sheet of Zip, with his scooter.
COMPOSITION: One landscape sheet with every element separate, clear empty space between them, nothing overlapping and nothing cropped at the edges, generous margin all round.
- Left 60% of the sheet: three full-body views of Zip at the same scale, standing on the same baseline, feet fully visible: (1) front view, (2) front three-quarter view, (3) side view facing right, a true profile. A neutral relaxed standing pose with the weight even; arms hanging relaxed slightly away from the torso so the arms, hands and fingers read separately from the body; hands open and visible, not in pockets, holding nothing.
- Right 40%, top: a row of three head-and-shoulders close-ups of the same character at a larger scale, all in three-quarter view, showing three expressions: (a) a big open grin; (b) a wince, as if just scraped an elbow: eyes squeezed, teeth gritted, brow furrowed; (c) dazed but smiling: eyes open and slightly unfocused, eyebrows raised, a lopsided goofy smile, clearly awake and okay. No injuries, no blood, no marks on the face.
- Right 40%, bottom: his scooter alone in a clean side profile, large, every part fully visible.
LIGHT: soft warm key light from the upper left, the same direction on every view. No cast shadows on the ground or the background, not even a contact shadow under the feet.
BACKGROUND: flat plain light warm grey (#D9D4CC), perfectly even, no gradient, no scenery, no panel borders, no text, no labels, no numbers.
SHAPE: landscape 3:2.
USE: master reference sheet. Every later image of Zip (rig parts cut from it, reel symbols, held frames, injury cards) is edited from it, so face, costume, colours and vehicle must be identical in every view, with clean edges against the background.
```

## Edits

Follow-up edits (`codex-image.sh edit`, resuming the candidate's own Codex session), applied to the first to v1 and v3, the second (arm only, since its hair already read ginger) to v2: every round-1 side view showed a sleeved near arm, but in a right-facing profile the near arm is his bare left one.

```text
Edit this sheet; keep everything not mentioned exactly as it is (same face, helmet, hoodie, joggers, shoes, scooter, layout, background and painting style).
Fix the side view (the third full-body figure, facing right): in that view we see his LEFT side, so the arm nearest the viewer must be his bare LEFT arm, with the hoodie's raw frayed cut-off armhole at the shoulder and bare freckled skin from shoulder to hand, matching the bare arm in the front and three-quarter views. Only the far right arm, mostly hidden behind his body, has a sleeve.
Also make his ginger hair clearly visible: a short ginger buzz cut showing at the temples, sideburns and nape below the helmet, and clear ginger stubble along the jaw and upper lip in every view and close-up.
```

```text
Edit this sheet; keep everything not mentioned exactly as it is (same face, hair, helmet, hoodie, joggers, shoes, scooter, layout, background and painting style).
Fix the side view (the third full-body figure, facing right): in that view we see his LEFT side, so the arm nearest the viewer must be his bare LEFT arm, with the hoodie's raw frayed cut-off armhole at the shoulder and bare freckled skin from shoulder to hand, matching the bare arm in the front and three-quarter views. Only the far right arm, mostly hidden behind his body, has a sleeve.
```
