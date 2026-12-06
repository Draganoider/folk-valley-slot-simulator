# `symbol-cone`

Prompt record for a Folk Valley original (art-direction section 7, step 6). The original stays local in `art-source/symbols/symbol-cone/` (gitignored, DR-001).

| | |
|---|---|
| Proposed pick | `symbol-cone-v4.png`, from prompt 2 |
| Candidates | 6 (`symbol-cone-v1.png` to `symbol-cone-v6.png`; `versions.txt` there maps each to its prompt) |
| Generator | OpenAI image generation through the Codex CLI (`codex-image` skill), Codex model `gpt-6.1-sol`, low effort |
| Date | 2026-12-05 |
| Injury level (rule 8) | none |

## Why this one

Sun-faded chalky salmon with a bent tip: clearly paler and duller than the sunset-orange helmet and the Kicker.

## Notes

Round 1 (v1–v3) was nearly as orange as the helmet. It is still the warmest low; if it competes in play, the renderer can desaturate it further.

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
SUBJECT: A single slot-machine reel symbol: an old battered traffic cone that has sat in
the sun for years: its plastic has faded to a pale, chalky, greyish salmon colour, clearly
duller and paler than a new orange cone and far less saturated than sunset orange; dusty,
scuffed and dented, the tip slightly bent, with one dirty grey-white reflective band and a
square charcoal base. Cool blue-grey shadows. No text, no markings.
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
