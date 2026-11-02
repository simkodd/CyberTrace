"""Splits the team's shield logo into the layers of the 3D emblem (src/components/Shield3D.tsx).
Every layer shares one square canvas, so they stay aligned when stacked in depth:
  halo  = circuits and glow around the shield
  face  = the shield's inner plate, fingerprint removed
  rim   = the raised outer frame
  print = the fingerprint alone, floating above the plate
Also writes the header marks and prints the silhouette polygon for config.ts.
Usage: python tools/make_shield.py tools/assets/logo-source.png
"""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

CROP = (200, 120, 1400, 1320)  # square around the emblem, in source pixels
SIZE = CROP[2] - CROP[0]

src = Image.open(sys.argv[1]).convert("RGBA").crop(CROP)
rgba = np.array(src, np.float32) / 255
alpha = rgba[..., 3]
ys, xs = np.mgrid[0:SIZE, 0:SIZE].astype(np.float32)

# silhouette: drop the thin circuit lines, keep the solid frame, fill it, make it symmetric
solid = ndi.binary_opening(alpha > 0.62, iterations=7)
labels, n = ndi.label(solid)
sizes = ndi.sum(solid, labels, range(1, n + 1))
frame = labels == (1 + int(np.argmax(sizes)))
frame = ndi.binary_closing(frame, iterations=12)
shield = ndi.binary_fill_holes(frame)
axis = int(round(np.nonzero(shield)[1].mean()))
half = np.minimum(axis, SIZE - axis - 1)
sym = np.zeros_like(shield)
left = shield[:, axis - half : axis + 1]
sym[:, axis - half : axis + 1] = left
sym[:, axis : axis + half + 1] = np.maximum(left[:, ::-1], shield[:, axis : axis + half + 1])
shield = sym

soft = lambda mask, r: np.array(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255
inner = ndi.binary_erosion(shield, iterations=62)
rim_mask = shield & ~ndi.binary_erosion(shield, iterations=56)

# fingerprint: the bright ridges inside a centred ellipse
ph, pw = np.nonzero(inner)
cy, cx = ph.mean() - 6, float(axis)
ellipse = ((xs - cx) / 225) ** 2 + ((ys - cy) / 310) ** 2 < 1
luma = rgba[..., :3].mean(-1) * alpha
base = ndi.gaussian_filter(luma, 22)
ridges = np.clip((luma - base - 0.03) / 0.16, 0, 1) * ellipse * inner
ridges = np.clip(ndi.gaussian_filter(ridges, 0.7) * 1.35, 0, 1)

# the plate behind the ridges: same image, ridges filled in from their surroundings
hole = ndi.binary_dilation(ridges > 0.1, iterations=7)
weight = (~hole).astype(np.float32)
fill = np.stack([ndi.gaussian_filter(rgba[..., c] * weight, 42) for c in range(4)], -1)
fill /= np.maximum(ndi.gaussian_filter(weight, 42), 1e-3)[..., None]
plate = rgba * (1 - soft(hole, 5)[..., None]) + fill * soft(hole, 5)[..., None]

# solid backing colour: the face must hide what is behind it, like a real object
navy = np.array([0.02, 0.09, 0.2], np.float32)
face_rgb = plate[..., :3] * plate[..., 3:] + navy * (1 - plate[..., 3:])


def save(rgb, a, name):
    out = np.dstack([np.clip(rgb, 0, 1), np.clip(a, 0, 1)])
    Image.fromarray((out * 255).astype(np.uint8), "RGBA").save(f"public/brand/{name}.webp", quality=90, method=6)


save(face_rgb, soft(shield, 1.2), "shield-face")
save(np.maximum(rgba[..., :3], 0.55), soft(rim_mask, 1.0) * np.maximum(alpha, 0.72), "shield-rim")
save(np.array([0.72, 1.0, 1.0], np.float32) * np.ones_like(rgba[..., :3]), ridges, "shield-print")

# halo: all that surrounds the shield, feathered so the cut-out's rough edge never shows
r = np.hypot(xs - cx, ys - (SIZE * 0.5)) / (SIZE * 0.5)
feather = 1 - np.clip((r - 0.74) / 0.24, 0, 1) ** 2
halo_a = alpha * (1 - soft(ndi.binary_erosion(shield, iterations=6), 3)) * feather
save(rgba[..., :3], halo_a, "shield-halo")

# header marks
ph, pw = np.nonzero(shield)
box = (pw.min() - 14, ph.min() - 14, pw.max() + 14, ph.max() + 14)
side = max(box[2] - box[0], box[3] - box[1])
mid = ((box[0] + box[2]) // 2, (box[1] + box[3]) // 2)
square = (mid[0] - side // 2, mid[1] - side // 2, mid[0] + side // 2, mid[1] + side // 2)
mark = np.dstack([face_rgb, soft(shield, 1.2)])
mark = Image.fromarray((np.clip(mark, 0, 1) * 255).astype(np.uint8), "RGBA").crop(square)
for s in (132, 264):
    mark.resize((s, s), Image.LANCZOS).save(f"public/brand/logo-mark-{s}.png")

# silhouette polygon, in percent of the canvas
edge = np.nonzero(shield)
rows = np.unique(np.linspace(edge[0].min(), edge[0].max(), 64).astype(int))
right = [(np.nonzero(shield[y])[0].max(), y) for y in rows]
top = (axis, edge[0].min())
points = [top] + right + [(2 * axis - x, y) for x, y in reversed(right)]
print(", ".join(f"{x / SIZE * 100:.2f}% {y / SIZE * 100:.2f}%" for x, y in points))
print("shield box %", [round(float(v) / SIZE * 100, 2) for v in (pw.min(), ph.min(), pw.max(), ph.max())])
