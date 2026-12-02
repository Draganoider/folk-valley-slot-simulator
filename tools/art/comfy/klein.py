"""FLUX.2 klein 4B on degenerator (the folk-valley pack lists its files), built-in nodes only.

    python tools/art/comfy/klein.py <out-dir> <prompt-file> <image-or-dash> <seed> [<seed> ...]

With an image, it is passed as a reference latent (an edit); with "-", plain text to image.
"""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(__file__))
import comfy_client as base
from PIL import Image

STEPS = int(os.environ.get("KLEIN_STEPS", "4"))
SIZE = 1024


def graph(prompt, seed, image=None):
    g = {
        "1": {"class_type": "UNETLoader", "inputs": {"unet_name": "flux-2-klein-4b-fp8.safetensors", "weight_dtype": "default"}},
        "2": {"class_type": "CLIPLoader", "inputs": {"clip_name": "qwen_3_4b_fp8_mixed.safetensors", "type": "flux2", "device": "default"}},
        "3": {"class_type": "VAELoader", "inputs": {"vae_name": "flux2-vae.safetensors"}},
        "4": {"class_type": "CLIPTextEncode", "inputs": {"clip": ["2", 0], "text": prompt}},
        "5": {"class_type": "ConditioningZeroOut", "inputs": {"conditioning": ["4", 0]}},
        "9": {"class_type": "CFGGuider", "inputs": {"model": ["1", 0], "positive": ["4", 0], "negative": ["5", 0], "cfg": 1.0}},
        "10": {"class_type": "KSamplerSelect", "inputs": {"sampler_name": "euler"}},
        "11": {"class_type": "Flux2Scheduler", "inputs": {"steps": STEPS, "width": SIZE, "height": SIZE}},
        "12": {"class_type": "EmptyFlux2LatentImage", "inputs": {"width": SIZE, "height": SIZE, "batch_size": 1}},
        "13": {"class_type": "RandomNoise", "inputs": {"noise_seed": seed}},
        "14": {"class_type": "SamplerCustomAdvanced", "inputs": {"noise": ["13", 0], "guider": ["9", 0], "sampler": ["10", 0], "sigmas": ["11", 0], "latent_image": ["12", 0]}},
        "15": {"class_type": "VAEDecode", "inputs": {"samples": ["14", 0], "vae": ["3", 0]}},
        "16": {"class_type": "SaveImage", "inputs": {"images": ["15", 0], "filename_prefix": "folk-valley/klein"}},
    }
    if image:
        g["6"] = {"class_type": "LoadImage", "inputs": {"image": image}}
        g["7"] = {"class_type": "VAEEncode", "inputs": {"pixels": ["6", 0], "vae": ["3", 0]}}
        g["8"] = {"class_type": "ReferenceLatent", "inputs": {"conditioning": ["4", 0], "latent": ["7", 0]}}
        g["9"]["inputs"]["positive"] = ["8", 0]
    return g


def main():
    out_dir, prompt_file, src, *seeds = sys.argv[1:]
    os.makedirs(out_dir, exist_ok=True)
    prompt = open(prompt_file, encoding="utf-8").read().strip()
    image = None
    tag = os.path.splitext(os.path.basename(prompt_file))[0]
    if src != "-":
        image = base.upload("fv-klein-src.png", base.png(Image.open(src).convert("RGB").resize((SIZE, SIZE), Image.LANCZOS)))
        tag += "-" + os.path.splitext(os.path.basename(src))[0]
    for seed in map(int, seeds):
        t0 = time.time()
        path = os.path.join(out_dir, f"klein-{tag}-s{seed}.png")
        open(path, "wb").write(base.run(graph(prompt, seed, image), "16"))
        print(f"  seed {seed}: {path} ({time.time() - t0:.0f}s)")


if __name__ == "__main__":
    main()
