"""Procedural placeholder for the tunnel still (SOURCE = "still").
Draws a rectangular data tunnel with code-rain walls, a reflective grid floor and the
team's shield mark at the far end, plus a matching depth map (white = near).
Replace public/frames/tunnel-000.jpg / depth-000.webp with the generated clean plate later.
Usage: python3 tools/make_placeholder.py path/to/logo.png
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

W, H = 1920, 1080
rng = np.random.default_rng(7)
cx, cy = 0.5 * W, 0.46 * H
ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
dx, dy = (xs - cx) / (W * 0.5), (ys - cy) / (H * 0.5)
aw, ah = 1.0, 0.95
r = np.maximum(np.abs(dx) / aw, np.abs(dy) / ah) + 1e-4  # rectangular tunnel
z = 1.0 / r  # distance into the tunnel (1 = mouth)
side = np.abs(dx) / aw >= np.abs(dy) / ah  # left/right walls
floor = (~side) & (dy > 0)
ceil = (~side) & (dy <= 0)
v = np.where(side, dy / np.maximum(np.abs(dx), 1e-4), dx / np.maximum(np.abs(dy), 1e-4))  # across the wall, -1..1

img = np.zeros((H, W, 3), np.float32)
navy = np.array([5, 12, 30], np.float32) / 255
img[:] = navy
fog = np.exp(-(z - 1) * 0.18)[..., None]

# code rain on the walls: columns across the wall, glyph cells along depth
cols = 56
ci = np.floor((v + 1) * 0.5 * cols).astype(int)
cf = ((v + 1) * 0.5 * cols) % 1
cell = np.floor(z * 6).astype(int)
cz = (z * 6) % 1
h1 = (np.sin(ci * 12.9898 + cell * 78.233) * 43758.5453) % 1
h2 = (np.sin(ci * 39.3468 + 11.0) * 24634.6345) % 1
glyph = (np.abs(cf - 0.5) < 0.28) & (cz > 0.12) & (cz < 0.82)
bits = ((np.floor(cf * 3) + np.floor(cz * 4) * 3 + (h1 * 7).astype(int)) % 3 != 0)
stream = (np.sin(ci * 3.1 + z * 0.9 + h2 * 6.28) * 0.5 + 0.5) ** 3
on = glyph & bits & (h1 > 0.35)
cyan = np.array([46, 230, 246], np.float32) / 255
green = np.array([57, 245, 138], np.float32) / 255
colr = np.where((h2 > 0.72)[..., None], green, cyan)
rain = (on * stream * (0.55 + 0.45 * h1))[..., None] * colr
wall = side[..., None] * (rain * 1.25 + navy * 1.4 + np.array([0.02, 0.05, 0.1]) * (1 - np.abs(v))[..., None])
# crystal panel seams on the walls
seam = (np.abs(((z * 1.2) % 1) - 0.5) > 0.485)[..., None] * np.array([0.25, 0.45, 0.85]) * 0.5
img = np.where(side[..., None], wall + seam * side[..., None], img)

# floor: glossy grid + reflection of the far glow
gx = np.abs(((v * 10) % 1) - 0.5) > 0.47
gz = np.abs(((z * 2.0) % 1) - 0.5) > 0.46
grid = (gx | gz) & floor
img = np.where(floor[..., None], navy * 0.8 + grid[..., None] * cyan * 0.55, img)
# ceiling: dark with thin violet accents
vio = np.array([0.42, 0.25, 0.85])
acc = ceil & (np.abs(((v * 3) % 1) - 0.5) > 0.492)
img = np.where(ceil[..., None], navy * 0.6 + acc[..., None] * vio * 0.45, img)

img = img * fog + (1 - fog) * np.array([0.03, 0.10, 0.20])
# far-end glow
d2 = np.sqrt(((xs - cx) / W) ** 2 + ((ys - cy) / H) ** 2)
img += np.exp(-d2 * 11)[..., None] * np.array([0.05, 0.42, 0.55])
# floor reflection streak
img += (floor * np.exp(-np.abs(dx) * 9) * np.exp(-(dy) * 2.5))[..., None] * np.array([0.02, 0.18, 0.24])

# foreground columns at both edges (near)
depth = np.clip(1.0 - (z - 1) / 9.0, 0, 1) ** 1.6
pillar = (xs < W * 0.075) | (xs > W * 0.925)
edge_rain = pillar & (np.abs(((xs / 22) % 1) - 0.5) < 0.22) & (((ys / 26 + np.floor(xs / 22) * 0.37) % 1) < 0.55) & (((np.sin(np.floor(xs / 22) * 7.1 + np.floor(ys / 26) * 3.3) * 999) % 1) > 0.45)
img = np.where(pillar[..., None], np.array([0.03, 0.07, 0.14]) + edge_rain[..., None] * cyan * 0.85, img)
depth = np.where(pillar, 1.0, depth)

out = Image.fromarray((np.clip(img, 0, 1) ** 0.95 * 255).astype(np.uint8))
bloom = out.filter(ImageFilter.GaussianBlur(14))
out = Image.fromarray(np.clip(np.array(out, np.float32) + np.array(bloom, np.float32) * 0.55, 0, 255).astype(np.uint8))

# the emblem: the team's shield at the far end
if len(sys.argv) > 1:
    logo = Image.open(sys.argv[1]).convert("RGBA")
    a = np.array(logo)[..., 3]
    ys_, xs_ = np.nonzero(a > 30)
    logo = logo.crop((xs_.min(), ys_.min(), xs_.max(), ys_.max()))
    s = int(H * 0.36)
    logo = logo.resize((int(logo.width * s / logo.height), s), Image.LANCZOS)
    glow = logo.filter(ImageFilter.GaussianBlur(18))
    base = out.convert("RGBA")
    pos = (int(cx - logo.width / 2), int(cy - logo.height / 2))
    base.alpha_composite(glow, pos)
    base.alpha_composite(logo, pos)
    out = base.convert("RGB")
    la = np.zeros((H, W), np.float32)
    la[pos[1]:pos[1] + logo.height, pos[0]:pos[0] + logo.width] = np.array(logo)[..., 3] / 255
    depth = np.maximum(depth, la * 0.42)

out.save("public/frames/tunnel-000.jpg", quality=88)
dimg = Image.fromarray((np.clip(depth, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2))
dimg.resize((960, 540), Image.BILINEAR).save("public/frames/depth-000.webp", quality=90)
print("wrote public/frames/tunnel-000.jpg and depth-000.webp")
