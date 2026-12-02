# Open-fracture close-up card (`broken` level)

The prompts behind the first accepted `broken` close-ups (DR-016), made with the scripts in
[`tools/art/comfy/`](../../../tools/art/comfy/README.md). Base: Codex's Kerb holding her forearm
with a small cut (`art-source/spike/injury/kerb-broken-open-01.png`).

## 1. Qwen-Image-Edit 2511 on the crop

Full model, `QEDIT_LIGHTNING=0 QEDIT_STEPS=25 QEDIT_CFG=4.0`, crop centre (700, 620), half 170,
blend radius 110. The owner picked variants 3, 6 and 7.

Instruction A (variants 1-6):

```text
Close-up of a woman's forearm held in her other hand. Turn the small cut on her forearm into an open fracture: the forearm bends slightly at the break, and the jagged, pale, slightly yellowish end of the broken bone pushes out through a short tear in the skin, with realistic torn skin edges, a little dark red blood around the wound and a few drops running down, and swelling with a faint purple bruise around it. Painted in the same warm golden-hour digital painting style with visible brush strokes, same skin tone, same t-shirt sleeve and fingers. Keep her hands and fingers exactly as they are.
```

Instruction B, stronger (variants 7-10):

```text
Close-up of a woman's forearm held in her other hand. Turn the small cut on her forearm into a clearly visible open fracture: the forearm is angled at the break, and a longer jagged, pale, slightly yellowish piece of broken bone sticks out through a torn opening in the skin, with realistic torn skin edges, dark red blood inside and around the wound and two or three drops running down the arm, and swelling with a purple bruise around it. Painted in the same warm golden-hour digital painting style with visible brush strokes, same skin tone, same t-shirt sleeve and fingers. Keep her hands and fingers exactly as they are.
```

Negative, for both:

```text
cartoon, sticker, flat colour, plastic, smooth digital airbrush, extra fingers, deformed hand, blurry, text
```

## 2. FLUX.2 klein 4B detail edit

Default 4 steps, the chosen crop as the reference image, seeds 41 and 42. The owner chose this
over a 2 MP Qwen detail pass and over klein close-ups made from text alone.

```text
Make this painting more detailed and more realistic while keeping the same arm, hands, composition and golden-hour light: an open forearm fracture with jagged broken bone ends showing fine texture, ragged torn skin around the wound, glistening dark red blood in the wound with a few drops running down the skin, swollen skin and deep purple bruising. Rich painterly detail with visible brush strokes.
```
