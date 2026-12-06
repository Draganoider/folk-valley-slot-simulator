# `symbol-deck`

Prompt record for a Folk Valley original (art-direction section 7, step 6). The original stays local in `art-source/symbols/symbol-deck/` (gitignored, DR-001).

| | |
|---|---|
| Proposed pick | `symbol-deck-v5.png`, from prompt 2 |
| Candidates | 6 (`symbol-deck-v1.png` to `symbol-deck-v6.png`; `versions.txt` there maps each to its prompt) |
| Generator | OpenAI image generation through the Codex CLI (`codex-image` skill), Codex model `gpt-6.1-sol`, low effort |
| Date | 2026-12-05 |
| Injury level (rule 8) | none |

## Why this one

Trucks on the plain-maple underside with the grip tape as a dark band along the edge; the chunkiest board, so it reads best at 128 px, and the chipped nose is visible.

## Notes

Round 1 (v1–v3, prompt-1) drew the trucks on the grip-tape side, which is physically wrong; prompt-2 spells out which side is which.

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
SUBJECT: A single slot-machine reel symbol: a skateboard, built correctly: the TOP
surface is covered in black grip tape and has nothing on it except four tiny bolt heads at
each end; the two metal trucks and four wheels are bolted to the UNDERSIDE, which is plain
natural-maple wood with no graphics. Show the board tilted up on one side at a steep angle,
seen from below and to the side, so we see the plain wooden underside with both trucks and
all four ramp-mustard (#D9A63A) wheels, plus the black grip tape as a dark band along the
upper edge where the top surface turns away. The layered ply shows at the edge; the nose is
chipped and scuffed. Plain grey metal trucks. No graphics, no printing, no logo anywhere.
TIER: this is a MID-VALUE gear symbol: richer, warmer and more detailed than plain park
junk, but simpler than a character portrait. One clear accent colour, worn and real.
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
