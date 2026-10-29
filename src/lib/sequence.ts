import { LOAD_BATCH, LOAD_BATCH_GAP_MS, depthPath, framePath } from "../config";

export type Frame = { color: HTMLImageElement; depth: HTMLImageElement };

const IDLE = 0,
  LOADING = 1,
  LOADED = 2,
  FAILED = 3;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${src}`));
    img.src = src;
  });
}

/** Loads a frame sequence (colour + depth per frame) in priority order and keeps every loaded frame. */
export class Sequence {
  count: number;
  frames: (Frame | undefined)[];
  state: Uint8Array;
  alive = true;
  timer = 0;
  /** Resolves (never rejects) once frame 0 has loaded or failed. */
  first: Promise<boolean>;
  resolveFirst: (ok: boolean) => void = () => {};

  constructor(count: number) {
    this.count = count;
    this.frames = new Array(count);
    this.state = new Uint8Array(count);
    this.first = new Promise((resolve) => {
      this.resolveFirst = resolve;
    });
  }

  start() {
    this.load(0).then((ok) => {
      this.resolveFirst(ok);
      if (!this.alive) return;
      const firstBatch: Promise<boolean>[] = [];
      for (let i = 1; i <= Math.min(8, this.count - 1); i++) firstBatch.push(this.load(i));
      Promise.allSettled(firstBatch).then(() => this.next(9));
    });
  }

  next(from: number) {
    if (!this.alive || from >= this.count) return;
    const batch: Promise<boolean>[] = [];
    for (let i = from; i < Math.min(from + LOAD_BATCH, this.count); i++) batch.push(this.load(i));
    Promise.allSettled(batch).then(() => {
      if (!this.alive) return;
      this.timer = window.setTimeout(() => this.next(from + LOAD_BATCH), LOAD_BATCH_GAP_MS);
    });
  }

  /** Load frame i now (no-op if it is loading, loaded or failed). Resolves true when it is in. */
  load(i: number): Promise<boolean> {
    if (i < 0 || i >= this.count) return Promise.resolve(false);
    if (this.state[i] !== IDLE) return Promise.resolve(this.state[i] === LOADED);
    this.state[i] = LOADING;
    return Promise.all([loadImage(framePath(i)), loadImage(depthPath(i))]).then(
      ([color, depth]) => {
        if (!this.alive) return false;
        this.frames[i] = { color, depth };
        this.state[i] = LOADED;
        return true;
      },
      (err: unknown) => {
        if (this.alive) console.warn(`[CyberTrace] frame ${i} failed`, err);
        this.state[i] = FAILED;
        return false;
      },
    );
  }

  /** The scroll asks for frame i: jump the queue. */
  request(i: number) {
    if (this.state[i] === IDLE) void this.load(i);
  }

  /** Nearest loaded frame: i, i − 1, i + 1, i − 2, … */
  nearest(i: number): { index: number; frame: Frame } | null {
    for (let d = 0; d < this.count; d++) {
      const a = i - d;
      if (a >= 0 && this.frames[a]) return { index: a, frame: this.frames[a]! };
      const b = i + d;
      if (d > 0 && b < this.count && this.frames[b]) return { index: b, frame: this.frames[b]! };
    }
    return null;
  }

  dispose() {
    this.alive = false;
    clearTimeout(this.timer);
  }
}
