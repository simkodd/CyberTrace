# CyberTrace — landing page

Vite + React 19 + TypeScript, plain CSS Modules, WebGL 1. No other libraries.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run preview  # serve dist/ locally
```

- `src/config.ts` — every motion number; `SOURCE` switches between `"still"` (one frame + depth map, virtual dolly) and `"sequence"` (120 frames).
- `public/frames/` — `tunnel-000.jpg` and `depth-000.webp` are a **procedural placeholder** (made by `tools/make_placeholder.py`). Replace them with the real clean plate. Keep the emblem out of this image: the depth map warps it.
- `public/brand/` — the team's shield: header marks (`src/components/Logo.tsx`) and the layers of the 3D emblem (`src/components/Shield3D.tsx`). Rebuild them with `python tools/make_shield.py tools/assets/logo-source.png`.
- `src/lib/cyberField.ts` — the live background layer: hex plating, attack graph, rings, data streams and the panels of each level.
- `tools/make_depth.py` — depth maps for every frame (Depth Anything V2).

Frame pipeline (8 s clip → 120 frames):
```bash
ffmpeg -i tunnel.mp4 -vf "fps=15,scale=1920:1080" -frames:v 120 -start_number 0 -q:v 3 public/frames/tunnel-%03d.jpg
python tools/make_depth.py
```
then set `SOURCE = "sequence"` in `src/config.ts`.
