# `ui-coping`

Prompt record for a Folk Valley original (art-direction section 7, step 6). The original stays local in `art-source/ui/ui-coping/` (gitignored, DR-001).

| | |
|---|---|
| Proposed pick | `ui-coping-v2.png`, from prompt 1 |
| Candidates | 2 (`ui-coping-v1.png` to `ui-coping-v2.png`; `versions.txt` there maps each to its prompt) |
| Generator | OpenAI image generation through the Codex CLI (`codex-image` skill), Codex model `gpt-6.1-sol`, low effort |
| Date | 2026-12-05 |
| Injury level (rule 8) | none |

## Why this one

Worn brushed steel with rust and chipped teal paint.

## Notes

Both candidates came back as a flat steel surface, not a pipe with cylinder shading. That suits the art direction (shapes in CSS or SVG, materials as tiles): the coping's roundness is a CSS gradient over this texture.

Near-seamless as generated: in a 2×2 repeat no seam shows at 256 px, but the edge rows differ about twice as much as neighbouring rows inside the tile. The prep script should apply an offset-and-blend pass before shipping.

## Review

Checked against rule 7 and the style block: no brands, logos, readable text or lettering-like marks, no real place or person; painterly finish, evenly lit, as a tile must be, palette anchors respected.

## References attached

- `art-source/trial/setting-01.png` (the trial scene plate of Folk Valley, as the style and layout reference)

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
SUBJECT: Seamless horizontal texture strip of a round steel skatepark coping pipe seen
straight on from the front, running left to right across the full width of the image and
filling the full height, so the image shows the curved metal surface with cylinder shading
from a bright top highlight to a darker underside. Worn steel, polished bright where it has
been ground, patches of brown rust and chipped dusk-teal (#2F5D62) paint. It must tile
seamlessly left to right.
COMPOSITION: a perfectly flat, straight-on, top-down texture filling the whole frame edge
to edge, evenly lit with no vignette, no gradient across the frame and no single dominant
feature. It must tile SEAMLESSLY: the left edge continues into the right edge and the top
into the bottom. Keep the painterly finish but low contrast, so text and UI can sit on it.
BACKGROUND: the material fills the whole image; no objects, no frame, no text, no logos.
SHAPE: square.
USE: a tileable UI material texture for the game's frame and panels, shown at 512 pixels.
VARIANTS: make 2 variants as separate images.
```
