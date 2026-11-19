// Every motion number of the scroll story lives here.

/** "sequence" = 120 frames scrubbed by scroll; "still" = one frame + one depth map, scroll drives a virtual dolly. */
export const SOURCE = "still" as "sequence" | "still";
export const FRAME_COUNT = SOURCE === "sequence" ? 120 : 1;

export const framePath = (i: number) => `/frames/tunnel-${String(i).padStart(3, "0")}.jpg`;
export const depthPath = (i: number) => `/frames/depth-${String(i).padStart(3, "0")}.webp`;
export const IMAGE_ASPECT = 1920 / 1080;

export const DOLLY_MAX = 0.45; // still mode only: how far the virtual camera travels
export const SCROLL_SMOOTHING = 0.09; // per 60 fps frame
export const DEPTH_STRENGTH = { x: 0.012, y: 0.009 }; // relief parallax of the tunnel, kept gentle
export const POINTER_SMOOTHING = 0.055; // per 60 fps frame
export const CURSOR_SMOOTHING = 0.2; // per 60 fps frame
export const LAYER_PARALLAX = { copy: 7, cards: 14 }; // design px at pointer = ±1

export type Range = readonly [number, number];
export type Timing = { enter?: Range; exit?: Range };

export const TIMING = {
  // in scroll progress 0…1 — snapped to the level rail (LEVELS_START 0.13, 5 levels × 0.174)
  intro: { exit: [0.05, 0.13] },
  hero: { enter: [0.14, 0.2], exit: [0.25, 0.3] },   // 01: 0.130–0.304
  mid: { enter: [0.49, 0.55], exit: [0.6, 0.65] },   // 03: 0.478–0.652
  cards: { enter: [0.66, 0.72] },                    // 04 → sona kadar
  final: { enter: [0.83, 0.89] },                    // 05: 0.826–1.000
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
export const LEVELS_START = 0.13; // scroll progress where the intro is over and level 1 begins

// the emblem: rigid moves only, angles in degrees, travel in design px
export const SHIELD_SLICES = 14;
export const SHIELD_TILT = { yaw: 13, pitch: 9 }; // pointer at ±1
export const SHIELD_SCROLL_YAW = 22; // sway across the levels
export const SHIELD_IDLE = { yaw: 2.5, pitch: 1.5, lift: 7, period: 7 }; // period in seconds
export const SHIELD_SCALE = { intro: 1, levels: 0.7 };
export const SHIELD_RISE = 34; // how far it moves up from the intro into the levels

export const FIELD_BOOST = 1; // overall strength of the live background layer

export const LOAD_BATCH = 4;
export const LOAD_BATCH_GAP_MS = 20;
