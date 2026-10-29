// Every motion number of the scroll story lives here.

/** "sequence" = 120 frames scrubbed by scroll; "still" = one frame + one depth map, scroll drives a virtual dolly. */
export const SOURCE = "still" as "sequence" | "still";
export const FRAME_COUNT = SOURCE === "sequence" ? 120 : 1;

export const framePath = (i: number) => `/frames/tunnel-${String(i).padStart(3, "0")}.jpg`;
export const depthPath = (i: number) => `/frames/depth-${String(i).padStart(3, "0")}.webp`;
export const IMAGE_ASPECT = 1920 / 1080;

export const DOLLY_MAX = 0.6; // still mode only: how far the virtual camera travels
export const SCROLL_SMOOTHING = 0.09; // per 60 fps frame
export const DEPTH_STRENGTH = { x: 0.026, y: 0.018 }; // strong relief parallax
export const POINTER_SMOOTHING = 0.055; // per 60 fps frame
export const CURSOR_SMOOTHING = 0.2; // per 60 fps frame
export const LAYER_PARALLAX = { copy: 7, cards: 14 }; // design px at pointer = ±1

export type Range = readonly [number, number];
export type Timing = { enter?: Range; exit?: Range };

export const TIMING = {
  // in scroll progress 0…1
  hero: { exit: [0.16, 0.28] },
  mid: { enter: [0.38, 0.46], exit: [0.58, 0.68] },
  cards: { enter: [0.76, 0.84] },
  final: { enter: [0.82, 0.9] },
} as const satisfies Record<string, Timing>;

export const ENTER_RISE = 24,
  EXIT_LIFT = -16; // design px
export const MIN_LOADER_MS = 1500,
  LOADER_TIMEOUT_MS = 8000,
  BURN_MS = 1150,
  INTRO_AT_MS = 760;
export const PILL_BLUR = 16,
  CARD_BLUR = 24; // CSS px
export const LEVELS = 5;

export const LOAD_BATCH = 4;
export const LOAD_BATCH_GAP_MS = 20;
