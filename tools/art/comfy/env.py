"""Reads the FV_COMFY_* settings from the repository's .env without ever printing the key."""
import os, re

ENV = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", ".env")


def load(path=ENV):
    vals = {}
    if not os.path.exists(path):
        raise SystemExit("No .env at the repository root. Copy .env.example to .env and fill in FV_COMFY_API_TOKEN.")
    for line in open(path, encoding="utf-8-sig"):
        m = re.match(r"\s*(FV_COMFY_[A-Z_]+)\s*=\s*(.*?)\s*$", line)
        if m:
            vals[m.group(1)] = m.group(2).strip().strip('"').strip("'")
    return vals
