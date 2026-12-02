# `tools/art/comfy/` — injury art through ComfyUI on degenerator

Codex image generation makes Folk Valley's art (DR-008), but it will not draw the `broken`
injury level's open fractures (DR-009). These scripts make those images on ComfyUI on the
owner's home server, degenerator, as DR-016 in [`docs/PLAN.md`](../../../docs/PLAN.md) sets out.
They are for people making art, not part of the game or its tests.

| Script | What it does |
|---|---|
| `qwen_crop.py` | Qwen-Image-Edit 2511 on an upscaled crop of an image, blended back with a soft circle; also saves the edited crop alone, the base for a close-up card |
| `qwen_edit.py` | Qwen-Image-Edit 2511 on a whole image, from an instruction |
| `klein.py` | FLUX.2 klein 4B: an edit with the image as a reference, or text to image with `-` |
| `comfy_client.py`, `env.py` | The shared client: the gate's 503 retry, uploads, waiting for a job |

## Setup

- Python 3.11+ with Pillow (`pip install pillow`). Pillow is the only module these scripts
  import beyond the standard library (`tools/ci/config.json` allows it here).
- `.env` at the repository root with `FV_COMFY_URL` and `FV_COMFY_API_TOKEN`, as
  [`.env.example`](../../../.env.example) shows. The key is read from there, sent only in the
  `Authorization` header, and never printed.
- The models are the `folk-valley` pack on degenerator (degenerator-lab, `comfyui/packs/`).

## The open-fracture close-up card (DR-016)

1. **A Codex base:** the rider holding the injured arm, with a small cut where the bone will
   come through (the `broken` prompt from DR-008's style block).
2. **The fracture, with Qwen on a crop, at full quality** (about 1.5 minutes an image):

   ```bash
   QEDIT_LIGHTNING=0 QEDIT_STEPS=25 QEDIT_CFG=4.0 python tools/art/comfy/qwen_crop.py <codex.png> art-source/injury <instruction> <cx> <cy> 170 110 3 5 7 31
   ```

   `cx`, `cy` is the cut in the original's pixels. Keep the `-crop.png` results whose arm and
   hands still match; one that redrew the whole arm can still serve as a close-up card.
3. **Detail with klein** on the chosen crop (about 5 seconds once the model is loaded):

   ```bash
   python tools/art/comfy/klein.py art-source/injury <instruction> <chosen-crop.png> 41 42
   ```

4. Review the result against rule 8 in [`AGENTS.md`](../../../AGENTS.md) and DR-009 before it
   goes anywhere near `src/assets/`, then compress it and record its provenance: Codex for the
   base, Qwen-Image-Edit 2511 (Apache-2.0) and FLUX.2 klein 4B (Apache-2.0) for the edits.

The instructions used so far are in [`docs/art/prompts/`](../../../docs/art/prompts/). Results
go in `art-source/`, which git ignores.
