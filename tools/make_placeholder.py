"""Procedural placeholder for the tunnel still (SOURCE = "still").
Draws a rectangular data tunnel: hex-dump walls with server racks, a circuit-traced floor,
a hexagon-plated ceiling and a row of security gates leading to a glow, plus a
matching depth map (white = near). The shield is NOT in here: this image gets warped by the
depth map, so the emblem lives in its own rigid layer (src/components/Shield3D.tsx).
Replace public/frames/tunnel-000.jpg / depth-000.webp with the generated clean plate later.
Usage: python3 tools/make_placeholder.py
"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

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
cols = 72
ci = np.floor((v + 1) * 0.5 * cols).astype(int)
cf = ((v + 1) * 0.5 * cols) % 1
cell = np.floor(z * 15).astype(int)
cz = (z * 15) % 1
h1 = (np.sin(ci * 12.9898 + cell * 78.233) * 43758.5453) % 1
h2 = (np.sin(ci * 39.3468 + 11.0) * 24634.6345) % 1
CHARS = "0123456789ABCDEF{}<>/$#"
font = ImageFont.truetype("consola.ttf", 58)
atlas = Image.new("L", (len(CHARS) * 40, 64), 0)
pen = ImageDraw.Draw(atlas)
for n, ch in enumerate(CHARS):
    pen.text((n * 40 + 4, -2), ch, 255, font=font)
atlas = np.array(atlas, np.float32) / 255
which = (h1 * len(CHARS) * 97).astype(int) % len(CHARS)
# the glyphs run along the wall, read left to right on both sides
along = np.where(dx < 0, cz, 1 - cz)
gx_ = np.clip((which + along) * 40, 0, atlas.shape[1] - 1).astype(int)
gy_ = np.clip(cf * 64, 0, 63).astype(int)
glyph = atlas[gy_, gx_]
stream = (np.sin(ci * 3.1 + z * 0.9 + h2 * 6.28) * 0.5 + 0.5) ** 3
on = glyph * (h1 > 0.3)
cyan = np.array([46, 230, 246], np.float32) / 255
green = np.array([57, 245, 138], np.float32) / 255
colr = np.where((h2 > 0.72)[..., None], green, cyan)
rain = (on * (0.12 + stream * 0.8) * (0.55 + 0.45 * h1))[..., None] * colr
wall = side[..., None] * (rain * 1.25 + navy * 1.4 + np.array([0.02, 0.05, 0.1]) * (1 - np.abs(v))[..., None])
# crystal panel seams on the walls
seam = (np.abs(((z * 1.2) % 1) - 0.5) > 0.485)[..., None] * np.array([0.25, 0.45, 0.85]) * 0.5
img = np.where(side[..., None], wall + seam * side[..., None], img)

# server racks: bays with status LEDs, every few metres of wall
bay = (z * 1.2) % 1
rack = side & (bay > 0.05) & (bay < 0.34)
unit = np.abs(((v * 15) % 1) - 0.5) > 0.42
led_id = np.floor(v * 15) + np.floor(z * 1.2) * 31
led_on = ((np.sin(led_id * 91.7) * 4375.5) % 1) > 0.42
led = rack & (bay > 0.06) & (bay < 0.095) & (np.abs(((v * 15) % 1) - 0.5) < 0.2) & led_on
red = ((np.sin(led_id * 17.3) * 9371.1) % 1) > 0.86
led_col = np.where(red[..., None], np.array([1.0, 0.2, 0.3]), green)
img = np.where(rack[..., None], np.array([0.03, 0.07, 0.15]) + (unit * rack)[..., None] * np.array([0.1, 0.24, 0.42]), img)
img = np.where(led[..., None], led_col * 1.1, img)

# floor: glossy grid + reflection of the far glow
gx = np.abs(((v * 10) % 1) - 0.5) > 0.47
gz = np.abs(((z * 2.0) % 1) - 0.5) > 0.46
grid = (gx | gz) & floor
img = np.where(floor[..., None], navy * 0.8 + grid[..., None] * cyan * 0.34, img)
# floor circuit traces: bright runs that follow the grid, with pads where they stop
run = np.floor(v * 10)
pulse = ((np.sin(run * 5.7) * 913.1) % 1)
trace = floor & (np.abs(((v * 10) % 1) - 0.5) > 0.475) & (pulse > 0.45) & (((z * 0.5 + pulse * 3) % 1) < 0.5)
img = np.where(trace[..., None], np.array([0.25, 0.95, 1.0]), img)

# ceiling: dark with thin violet accents
vio = np.array([0.42, 0.25, 0.85])
acc = ceil & (np.abs(((v * 3) % 1) - 0.5) > 0.492)
img = np.where(ceil[..., None], navy * 0.6 + acc[..., None] * vio * 0.45, img)
hu, hw = v * 9, z * 3.2
hex_row = np.floor(hw)
hex_u = (hu + hex_row * 0.5) % 1 - 0.5
hex_v = hw % 1 - 0.5
hex_edge = np.maximum(np.abs(hex_u), np.abs(hex_u) * 0.5 + np.abs(hex_v)) > 0.475
img = np.where((ceil & hex_edge)[..., None], np.array([0.07, 0.2, 0.36]), img)

# security gates: rectangular frames across the tunnel, one every few metres
gate = (np.abs(((z * 0.62) % 1) - 0.5) > 0.492) & ~floor
img = np.where(gate[..., None], np.array([0.12, 0.5, 0.75]), img)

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
out = Image.fromarray(np.clip(np.array(out, np.float32) * 0.86 + np.array(bloom, np.float32) * 0.4, 0, 255).astype(np.uint8))

out.save("public/frames/tunnel-000.jpg", quality=88)
dimg = Image.fromarray((np.clip(depth, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2))
dimg.resize((960, 540), Image.BILINEAR).save("public/frames/depth-000.webp", quality=90)
print("wrote public/frames/tunnel-000.jpg and depth-000.webp")
