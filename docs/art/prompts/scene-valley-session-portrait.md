# `scene-valley-session-portrait`

Prompt record for a Folk Valley original (art-direction section 7, step 6). The original stays local in `art-source/scenes/scene-valley-session-portrait/` (gitignored, DR-001).

| | |
|---|---|
| Proposed pick | `scene-valley-session-portrait-v2.png`, from prompt 1 |
| Candidates | 2 (`scene-valley-session-portrait-v1.png` to `scene-valley-session-portrait-v2.png`; `versions.txt` there maps each to its prompt) |
| Generator | OpenAI image generation through the Codex CLI (`codex-image` skill), Codex model `gpt-6.1-sol`, low effort |
| Date | 2026-12-05 |
| Injury level (rule 8) | none |

## Why this one

Same framing as the picked portrait plate; its darker sky matches the picked landscape Session plate.

## Notes

The prompt did not say which reference was which; the result followed the portrait framing anyway.

## Review

Checked against rule 7 and the style block: no brands, logos, readable text or lettering-like marks, no real place or person; painterly finish, light from the upper left, palette anchors respected.

## References attached

- `art-source/scenes/scene-valley-base-portrait/scene-valley-base-portrait-v2.png` (the picked portrait plate, repainted)
- `art-source/scenes/scene-valley-session/scene-valley-session-v2.png` (the picked landscape Session plate, for the lighting)

## Style block (floodlit-dusk variant (lighting sentence swapped, art-direction section 5))

```text
STYLE: stylized-realistic digital painting for a browser game, like a high-end painted game
key art, not a photograph. Realistic anatomy, proportions and materials (denim, nylon,
scuffed plastic, concrete, chrome, rubber), but with painterly brushwork, slightly simplified
surfaces, clean readable silhouettes and a subtle warm rim light. Lighting: floodlit dusk: sky deep
teal to plum, park floodlights and a string of warm bulbs, harder shadows, key light still
from the upper left. Palette anchors:
sun-baked concrete #C9B79C, dusk teal #2F5D62, valley pine green #3E5B3A, sunset orange
#E8763A, worn denim blue #3B5878, bruise plum #6B3F5E, bandage white #F2EDE4. All people are
fictional adults (mid-20s to 30s). No real people, no brand names, no logos, no readable
text, no stickers with words. Gear is generic and unbranded.
Keep the painterly digital-painting finish of the attached reference image; do not make it
photographic.
```

## Prompt (after the style block)

```text
SUBJECT: Repaint the attached scene plate as the SAME park from the SAME viewpoint at
floodlit dusk. Every structure stays exactly where it is: same bowl, quarter pipe, ledge,
rail, dirt jumps, fence, board, chairs, cooler, river, houses, water tower and hills, same
camera and framing. Only the light and time of day change: the sky goes deep teal to plum,
the floodlights on the poles are switched on and throw pools of warm white light, the string
of bulbs glows warm, shadows are harder, the hills turn dark silhouettes, a few windows in
the distant houses glow. No people. No text.
COMPOSITION: identical to the attached plate. The central 60% stays calm and low-contrast,
because slot reels sit on top of it.
SHAPE: portrait 2:3.
VARIANTS: make 2 variants as separate images.
```
