# `symbol-flyer`

Prompt record for a Folk Valley original (art-direction section 7, step 6). The original stays local in `art-source/symbols/symbol-flyer/` (gitignored, DR-001).

| | |
|---|---|
| Proposed pick | `symbol-flyer-v4.png`, from prompt 2 |
| Candidates | 6 (`symbol-flyer-v1.png` to `symbol-flyer-v6.png`; `versions.txt` there maps each to its prompt) |
| Generator | OpenAI image generation through the Codex CLI (`codex-image` skill), Codex model `gpt-6.1-sol`, low effort |
| Date | 2026-12-05 |
| Injury level (rule 8) | none |

## Why this one

An evening scene that says Session: setting sun at the left, a string of bulbs, a skater in the air at the right. Bold, distinct from every other symbol, no text.

## Notes

Round 1 (v1–v3) silhouetted a BMX rider in front of a big round sun, an image that echoes a famous film still and studio logo; rejected under rule 7, so prompt-2 keeps the rider clear of any disc.

## Review

Checked against rule 7 and the style block: no brands, logos, readable text or lettering-like marks, no real place or person; painterly finish, light from the upper left, palette anchors respected.

## References attached

- `art-source/trial/symbol-01.png` (the accepted trial helmet symbol, as the style reference)

## Style block (verbatim from art-direction section 5)

```text
STYLE: stylized-realistic digital painting for a browser game, like a high-end painted game
key art, not a photograph. Realistic anatomy, proportions and materials (denim, nylon,
scuffed plastic, concrete, chrome, rubber), but with painterly brushwork, slightly simplified
surfaces, clean readable silhouettes and a subtle warm rim light. Lighting: late-afternoon
golden-hour sun from upper left, warm highlights, cool blue-violet shadows. Palette anchors:
sun-baked concrete #C9B79C, dusk teal #2F5D62, valley pine green #3E5B3A, sunset orange
#E8763A, worn denim blue #3B5878, bruise plum #6B3F5E, bandage white #F2EDE4. All people are
fictional adults (mid-20s to 30s). No real people, no brand names, no logos, no readable
text, no stickers with words. Gear is generic and unbranded.
Keep the painterly digital-painting finish of the attached reference image; do not make it
photographic.
```

## Prompt (after the style block)

```text
SUBJECT: A single slot-machine reel symbol: a hand-made paper poster taped to a square
plywood board with strips of masking tape at the corners, one paper corner torn and curling.
On the cream paper, a hand-painted abstract evening scene in a few flat bold shapes: a
sunset-orange (#E8763A) half-sun setting low on the horizon at the LEFT, behind dark pine-green
hills; a dusk-teal (#2F5D62) to plum sky; a slack string of small glowing bulbs across the top;
a simple quarter-pipe ramp shape at the lower right, and a small dark silhouette of a skater
catching air above its lip on the RIGHT, well clear of the sun (the rider is NOT in front of
the sun or any round disc). The poster carries NO text at all: no letters, no words, no
numbers, no fake writing or scribbles that look like writing.
TIER: this is the SCATTER symbol: it must look different from every other symbol at a
glance, bright and inviting, like an invitation to an evening session.
LIGHTING NOTE: this is the neutral symbol version of the style's light: a soft warm key
light from the upper left, no cast shadow, no ground plane, no strong environment colour, so
the symbol sits on either a golden-hour or a dusk scene.
COMPOSITION: one object, centred, three-quarter product view from slightly above. Keep an
even empty margin of at least 8% of the frame on every side; the object fills about 80%.
Strong clean silhouette and bold shapes that still read at 128 pixels on a phone screen.
BACKGROUND: fully transparent background (PNG alpha), no backdrop, no frame, no text, no
shadow.
SHAPE: square.
USE: a reel symbol in a 5x3 slot-machine grid, shown at about 128 to 256 pixels.
VARIANTS: make 3 variants as separate images, each a different take on the same brief
(angle, wear, proportions), all within the brief.
```
