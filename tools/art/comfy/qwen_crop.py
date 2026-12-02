"""Qwen-Image-Edit on an upscaled crop, blended back into the image with a soft circle.

    python tools/art/comfy/qwen_crop.py <image> <out-dir> <instruction> <cx> <cy> <half> <radius> <seed>...

Crops the square (cx - half, cy - half, cx + half, cy + half), scales it to 1024, edits it, and
blends a feathered circle of the given radius back in, so only the injury changes. It also
saves the edited crop alone (-crop.png), which is the base for a close-up card. Steps,
guidance and Lightning come from QEDIT_* as in qwen_edit.py.
"""
import io, json, os, sys, time
sys.path.insert(0, os.path.dirname(__file__))
import comfy_client as base, qwen_edit as qedit
from PIL import Image, ImageDraw, ImageFilter
NEG = "cartoon, sticker, flat colour, plastic, smooth digital airbrush, extra fingers, deformed hand, blurry, text"
src, out_dir, pfile, cx, cy, half, radius, *seeds = sys.argv[1:]
cx, cy, half, radius = int(cx), int(cy), int(half), int(radius)
orig = Image.open(src).convert("RGB"); box = (cx - half, cy - half, cx + half, cy + half)
crop = orig.crop(box); up = crop.resize((1024, 1024), Image.LANCZOS)
prompt = open(pfile, encoding="utf-8").read().strip()
name = base.upload("fv-qcrop.png", base.png(up))
mask = Image.new("L", crop.size, 0); r = radius
ImageDraw.Draw(mask).ellipse((half - r, half - r, half + r, half + r), fill=255)
mask = mask.filter(ImageFilter.GaussianBlur(r / 4))
tag = os.path.splitext(os.path.basename(pfile))[0]
for seed in map(int, seeds):
    t0 = time.time()
    out = base.run(qedit.graph(name, prompt, seed, NEG), "16")
    edited = Image.open(io.BytesIO(out)).convert("RGB").resize(crop.size, Image.LANCZOS)
    res = orig.copy(); res.paste(Image.composite(edited, crop, mask), box[:2])
    p = os.path.join(out_dir, f"qwen-crop-{tag}-st{qedit.STEPS}-s{seed}.png"); res.save(p)
    edited.save(p.replace(".png", "-crop.png"))
    print(f"  seed {seed}: {p} ({time.time() - t0:.0f}s)")
