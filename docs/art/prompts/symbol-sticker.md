# `symbol-sticker`

Prompt record for a Folk Valley original (art-direction section 7, step 6). The original stays local in `art-source/symbols/symbol-sticker/` (gitignored, DR-001).

| | |
|---|---|
| Proposed pick | `symbol-sticker-v2.png`, from prompt 1 |
| Candidates | 3 (`symbol-sticker-v1.png` to `symbol-sticker-v3.png`; `versions.txt` there maps each to its prompt) |
| Generator | OpenAI image generation through the Codex CLI (`codex-image` skill), Codex model `gpt-6.1-sol`, low effort |
| Date | 2026-12-05 |
| Injury level (rule 8) | none |

## Why this one

All six abstract shapes, one peeled off, muted colours; landscape sheet reads as a sheet at 128 px.

## Notes

Shapes are a star, flame, lightning bolt, circle, triangle and wave: generic, no letters, nothing resembling a real mark.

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
SUBJECT: A single slot-machine reel symbol: a slightly curled backing sheet of die-cut
stickers, with a few stickers already peeled off leaving empty shapes. The stickers are only
simple abstract shapes: a star, a flame, a lightning bolt, a circle, a triangle and a
wave, in muted faded colours (dull teal, faded mustard, dusty plum, off-white). Absolutely
no letters, words, numbers, faces or anything that looks like a real logo or mark.
TIER: this is a LOW-VALUE symbol. Keep it visibly cooler, duller and simpler than the
gear symbols: muted, slightly desaturated colours leaning cool grey-blue, fewer highlights,
a simple chunky shape with little fine detail. It should look like ordinary park junk.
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
