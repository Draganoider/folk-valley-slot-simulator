"""Qwen-Image-Edit 2511 on degenerator (the folk-valley ComfyUI pack), built-in nodes only.

    python tools/art/comfy/qwen_edit.py <image> <out-dir> <instruction-file> <seed> [<seed> ...]

Defaults to the 8-step Lightning LoRA, which is fast but flat. For final art use the full model:
QEDIT_LIGHTNING=0 QEDIT_STEPS=25 QEDIT_CFG=4.0 (about 1.5 minutes an image); QEDIT_MP sets the
working size in megapixels (1.0 default, 2.0 for a detail pass).
"""
import io, json, os, sys, time
sys.path.insert(0, os.path.dirname(__file__))
import comfy_client as base
from PIL import Image


STEPS = int(os.environ.get("QEDIT_STEPS", "8"))
CFG = float(os.environ.get("QEDIT_CFG", "1.0"))
LIGHTNING = os.environ.get("QEDIT_LIGHTNING", "1") == "1"
MP = float(os.environ.get("QEDIT_MP", "1.0"))


def graph(image, prompt, seed, negative=""):
    g = {
        "1": {"class_type": "UNETLoader", "inputs": {"unet_name": "qwen_image_edit_2511_int8_convrot.safetensors", "weight_dtype": "default"}},
        "2": {"class_type": "LoraLoaderModelOnly", "inputs": {"model": ["1", 0], "lora_name": "Qwen-Image-Edit-2511-Lightning-8steps-V1.0-bf16.safetensors", "strength_model": 1.0}},
        "3": {"class_type": "ModelSamplingAuraFlow", "inputs": {"model": ["2", 0], "shift": 3.1}},
        "4": {"class_type": "CFGNorm", "inputs": {"model": ["3", 0], "strength": 1.0}},
        "5": {"class_type": "CLIPLoader", "inputs": {"clip_name": "qwen_2.5_vl_7b_fp8_scaled.safetensors", "type": "qwen_image", "device": "default"}},
        "6": {"class_type": "VAELoader", "inputs": {"vae_name": "qwen_image_vae.safetensors"}},
        "7": {"class_type": "LoadImage", "inputs": {"image": image}},
        "8": {"class_type": "ImageScaleToTotalPixels", "inputs": {"image": ["7", 0], "upscale_method": "lanczos", "megapixels": 1.0, "resolution_steps": 16}},
        "9": {"class_type": "TextEncodeQwenImageEditPlus", "inputs": {"clip": ["5", 0], "prompt": prompt, "vae": ["6", 0], "image1": ["8", 0]}},
        "10": {"class_type": "TextEncodeQwenImageEditPlus", "inputs": {"clip": ["5", 0], "prompt": "", "vae": ["6", 0], "image1": ["8", 0]}},
        "11": {"class_type": "FluxKontextMultiReferenceLatentMethod", "inputs": {"conditioning": ["9", 0], "reference_latents_method": "index_timestep_zero"}},
        "12": {"class_type": "FluxKontextMultiReferenceLatentMethod", "inputs": {"conditioning": ["10", 0], "reference_latents_method": "index_timestep_zero"}},
        "13": {"class_type": "VAEEncode", "inputs": {"pixels": ["8", 0], "vae": ["6", 0]}},
        "14": {"class_type": "KSampler", "inputs": {"model": ["4", 0], "positive": ["11", 0], "negative": ["12", 0], "latent_image": ["13", 0],
               "seed": seed, "steps": 8, "cfg": 1.0, "sampler_name": "euler", "scheduler": "simple", "denoise": 1.0}},
        "15": {"class_type": "VAEDecode", "inputs": {"samples": ["14", 0], "vae": ["6", 0]}},
        "16": {"class_type": "SaveImage", "inputs": {"images": ["15", 0], "filename_prefix": "folk-valley/qedit"}},
    }
    g["14"]["inputs"].update({"steps": STEPS, "cfg": CFG})
    g["8"]["inputs"]["megapixels"] = MP
    g["10"]["inputs"]["prompt"] = negative
    if not LIGHTNING:
        g.pop("2")
        g["3"]["inputs"]["model"] = ["1", 0]
    return g


def main():
    src, out_dir, prompt_file, *seeds = sys.argv[1:]
    os.makedirs(out_dir, exist_ok=True)
    prompt = open(prompt_file, encoding="utf-8").read().strip()
    image_name = base.upload("fv-qedit-src.png", base.png(Image.open(src).convert("RGB")))
    tag = os.path.splitext(os.path.basename(prompt_file))[0] + "-" + os.path.splitext(os.path.basename(src))[0]
    for seed in map(int, seeds):
        t0 = time.time()
        path = os.path.join(out_dir, f"qwen-{tag}-s{seed}.png")
        open(path, "wb").write(base.run(graph(image_name, prompt, seed), "16"))
        print(f"  seed {seed}: {path} ({time.time() - t0:.0f}s)")


if __name__ == "__main__":
    main()
