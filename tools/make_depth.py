"""Depth maps for every frame in public/frames (Depth Anything V2, white = near).
pip install transformers torch pillow numpy
python tools/make_depth.py
"""
import glob
import numpy as np
from PIL import Image
from transformers import pipeline

pipe = pipeline("depth-estimation", model="depth-anything/Depth-Anything-V2-Small-hf")
files = sorted(glob.glob("public/frames/tunnel-*.jpg"))
maps = [np.array(pipe(Image.open(f))["predicted_depth"].squeeze()) for f in files]
lo, hi = np.percentile(np.stack(maps), [1, 99])
for i, d in enumerate(maps):
    g = np.clip((d - lo) / (hi - lo), 0, 1)
    img = Image.fromarray((g * 255).astype("uint8")).resize((960, 540), Image.BILINEAR)
    img.save(f"public/frames/depth-{i:03d}.webp", quality=90)
print(f"wrote {len(maps)} depth maps")
