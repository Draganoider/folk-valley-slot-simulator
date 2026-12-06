# Gramps master sheet (`rider-gramps-master`)

Master-sheet candidates for Gramps, made 2026-12-05 for the owner to choose from (DR-008: each rider's master sheet is accepted first, and every later image of the rider is edited from it). Originals: `art-source/riders/rider-gramps-master/rider-gramps-master-vN.png` with `prompt-N.md` beside each; side-by-side contact sheet: `art-source/riders/contact-gramps.png`. `art-source/` is gitignored, so this record is the trail.

**Status:** approved by the owner on 2026-12-06: v4, then its helmet edited into the brief's retro open-face shape (`rider-gramps-master-v4b.png`; v4 kept). Its descriptor block below (with the round-2 change for that candidate, if any) is Gramps's canon and is pasted into every later prompt for Gramps; the symbol and part-sheet records say where it was adjusted to match an edit.

- **Model:** Codex CLI image tool (`codex-image` skill), `gpt-6.1-sol`, low effort; native 1536 × 1024
- **Date:** 2026-12-05
- **Reference attached:** `art-source/spike/master/kerb-master-01.png` (the spike's painted Kerb sheet), as a style reference only
- **Rule 7 review:** no brands, logos or readable text found on any kept candidate; all characters are original. Rule 8: none (no injuries).

## Candidates

| Candidate | Prompt | Review |
|---|---|---|
| v1 | prompt-1 | Gaunt and heavily lined; reads nearer 60 than 55. Head tube looks plain. |
| v2 | prompt-2 + edit | Lean, slightly younger face than v1. A faint scratch shape is left on the head tube after the edit. |
| v3 | prompt-3 + edit | Lean, but the face reads mid-50s. Clean frame after the edit. Runner-up. |
| v4 | prompt-4 (sturdier build) + edit | **Approved.** Sturdier chest and forearms, a fuller face, so he reads as a fit mid-50s rider rather than an old man. Clean frame after the edit. |
| v5 | prompt-5 (smoother skin) + edit | Much like v1 to v3 despite the change; still lean. |

- Every candidate drew the helmet as a vented skate-style shell, not the retro open-face shape the brief names; v4b fixes it on the approved sheet.
- Shin guards cover the knees, which helps the rig at the knee joint.

## Prompt

Sent as one prompt in three parts: the style block (`docs/research/art-direction.md` section 5, age sentence swapped to mid-50s for Gramps, plus a sentence about the attached reference), the descriptor block, and the sheet layout.

### Style block

```text
STYLE: stylized-realistic digital painting for a browser game, like a high-end painted game key art, not a photograph. Realistic anatomy, proportions and materials (denim, nylon, scuffed plastic, concrete, chrome, rubber), but with painterly brushwork, slightly simplified surfaces, clean readable silhouettes and a subtle warm rim light. Lighting: late-afternoon golden-hour sun from upper left, warm highlights, cool blue-violet shadows. Palette anchors: sun-baked concrete #C9B79C, dusk teal #2F5D62, valley pine green #3E5B3A, sunset orange #E8763A, worn denim blue #3B5878, bruise plum #6B3F5E, bandage white #F2EDE4. All people are fictional adults (mid-50s). No real people, no brand names, no logos, no readable text, no stickers with words. Gear is generic and unbranded.
Keep the painterly digital-painting finish of the attached reference image; do not make it photographic. The attached image is a style reference only: do not copy its character, clothes, vehicle or layout.
```

### Descriptor block

```text
GRAMPS (descriptor block, unchanged in every prompt): an original fictional veteran BMX rider named Gramps, a fit, wiry man of about 55 who reads clearly as middle-aged, not elderly and not young: weathered tanned skin, crow's feet and laugh lines from grinning, a few forehead lines, but a firm jaw, upright easy posture and strong forearms, like a 55-year-old who still rides every week. Short neatly trimmed beard, mostly grey with some dark left in it; short grey hair showing at the temples and nape. A warm, knowing grin. Retro open-face BMX helmet (round shell, no visor, no chin bar) in worn off-white with old scuffs and a faded strap, plain, no stickers. A faded light-blue cut-off denim vest with frayed armholes, worn open over a long-sleeve waffle-knit thermal top in faded sunset orange (#E8763A), sleeves to the wrists. Loose faded olive-khaki canvas work trousers; old-school padded shin guards in worn black strapped over the trousers from knee to ankle; worn brown suede low-top shoes with gum soles, plain, no logos. White athletic tape wrapped around two knuckles of his right hand. His bike: a 20-inch chromoly BMX frame in faded sunset orange (#E8763A) with chipped paint, chrome high-rise bars with black grips, a black padded seat, flat pedals, black tyres with tan gum-wall sidewalls, no stickers, no decals, no text.
```

Round-2 candidates changed one phrase of the descriptor after the first three were reviewed:

- prompt-4: "a fit, wiry man of about 55" → "a fit man of about 55 with a solid, sturdy build (broad chest, thick forearms, not skinny, not gaunt, a healthy fuller face)"
- prompt-5: "crow's feet and laugh lines from grinning, a few forehead lines" → "crow's feet and laugh lines from grinning but otherwise fairly smooth skin, not deeply wrinkled, not gaunt; a healthy, energetic 55"

### Layout

```text
SUBJECT: Character master reference sheet of Gramps, with his BMX bike.
COMPOSITION: One landscape sheet with every element separate, clear empty space between them, nothing overlapping and nothing cropped at the edges, generous margin all round.
- Left 60% of the sheet: three full-body views of Gramps at the same scale, standing on the same baseline, feet fully visible: (1) front view, (2) front three-quarter view, (3) side view facing right, a true profile. A neutral relaxed standing pose with the weight even; arms hanging relaxed slightly away from the torso so the arms, hands and fingers read separately from the body; hands open and visible, not in pockets, holding nothing.
- Right 40%, top: a row of three head-and-shoulders close-ups of the same character at a larger scale, all in three-quarter view, showing three expressions: (a) a big open grin; (b) a wince, as if just scraped an elbow: eyes squeezed, teeth gritted, brow furrowed; (c) dazed but smiling: eyes open and slightly unfocused, eyebrows raised, a lopsided goofy smile, clearly awake and okay. No injuries, no blood, no marks on the face.
- Right 40%, bottom: his BMX bike alone in a clean side profile, large, every part fully visible.
LIGHT: soft warm key light from the upper left, the same direction on every view. No cast shadows on the ground or the background, not even a contact shadow under the feet.
BACKGROUND: flat plain light warm grey (#D9D4CC), perfectly even, no gradient, no scenery, no panel borders, no text, no labels, no numbers.
SHAPE: landscape 3:2.
USE: master reference sheet. Every later image of Gramps (rig parts cut from it, reel symbols, held frames, injury cards) is edited from it, so face, costume, colours and vehicle must be identical in every view, with clean edges against the background.
```

## Edits

Follow-up edits (`codex-image.sh edit`, resuming the candidate's own Codex session), applied to v2, v3, v4 and v5, each in its own resumed session (the first: their bikes had a faint painted emblem on the head tube, unreadable but badge-like, rule 7); the second to the approved v4 only, after the owner's review, giving v4b.

```text
Edit this sheet; keep everything not mentioned exactly as it is (same man, face, helmet, clothes, pads, bike, layout, background and painting style).
On the bike, remove the small emblem or badge painted on the head tube (the short front tube under the handlebars): make the head tube plain chipped faded orange paint like the rest of the frame. The frame must carry no emblem, badge, decal, logo or lettering anywhere.
```

```text
Edit this sheet; keep everything not mentioned exactly as it is (same man, face, beard, clothes, pads, tape, bike, layout, background and painting style).
Change his helmet, in all three full-body views and all three close-ups, into a retro open-face BMX helmet: a smooth, deeper round shell with NO vent holes that comes down over the ears and covers the back of the head, a padded rim around the face opening, three small press studs above the brow where a visor could clip on (no visor fitted), and a worn strap under the chin. Same worn off-white colour with old scuffs and chips; plain, no stickers, no stripes, no text. No visor, no peak, no chin bar. The helmet must look the same in every view.
```
