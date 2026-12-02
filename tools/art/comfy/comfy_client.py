"""The small ComfyUI client the art scripts share: calls through degenerator's gate with the
key from the repository's .env, uploads, and PNG bytes.

The key is read from .env (FV_COMFY_API_TOKEN) and only ever sent in the Authorization header,
never printed. A 503 from the gate means the card is busy: wait its Retry-After and try again.
"""
import io, json, os, sys, time, uuid, urllib.request, urllib.error
sys.path.insert(0, os.path.dirname(__file__))
from env import load

V = load()
URL = V.get("FV_COMFY_URL") or "http://192.168.1.4:8289"
H = {"Authorization": "Bearer " + V.get("FV_COMFY_API_TOKEN", "")}


def call(path, data=None, headers=None, timeout=120):
    req = urllib.request.Request(URL + path, data=data, headers={**H, **(headers or {})})
    for _ in range(20):
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code == 503:
                wait = int(e.headers.get("Retry-After", "30"))
                print(f"  gate busy, waiting {wait}s")
                time.sleep(wait)
                continue
            raise SystemExit(f"{path}: HTTP {e.code} {e.read()[:300]!r}")
    raise SystemExit("the gate stayed busy")


def upload(name, png_bytes):
    """Uploads an image to ComfyUI's input folder and returns the name to load it by."""
    boundary = uuid.uuid4().hex
    body = (f"--{boundary}\r\nContent-Disposition: form-data; name=\"image\"; filename=\"{name}\"\r\n"
            f"Content-Type: image/png\r\n\r\n").encode() + png_bytes + \
           f"\r\n--{boundary}\r\nContent-Disposition: form-data; name=\"overwrite\"\r\n\r\ntrue\r\n--{boundary}--\r\n".encode()
    out = json.loads(call("/upload/image", body, {"Content-Type": f"multipart/form-data; boundary={boundary}"}))
    return out["name"]


def png(im):
    b = io.BytesIO()
    im.save(b, "PNG")
    return b.getvalue()


def run(graph, output_node, timeout=900):
    """Queues a workflow, waits for it, and returns the bytes of its first output image."""
    pid = json.loads(call("/prompt", json.dumps({"prompt": graph}).encode(),
                          {"Content-Type": "application/json"}, timeout=timeout))["prompt_id"]
    while True:
        hist = json.loads(call(f"/history/{pid}"))
        if pid in hist and hist[pid].get("outputs"):
            break
        if pid in hist and hist[pid].get("status", {}).get("status_str") == "error":
            raise SystemExit(json.dumps(hist[pid]["status"])[:1500])
        time.sleep(3)
    img = hist[pid]["outputs"][output_node]["images"][0]
    return call(f"/view?filename={img['filename']}&subfolder={img['subfolder']}&type={img['type']}")
