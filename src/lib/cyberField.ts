import { FIELD_BOOST } from "../config";
import { clamp } from "./motion";

export type FieldState = {
  /** -1 on the intro, 0…4 inside the levels */
  level: number;
  /** 0 on the intro, 1 once the levels are in view */
  levels: number;
  /** 0…1: fades the data panels (the glass cards take their place) */
  panels: number;
  pointer: [number, number];
  /** centre of the rings, in CSS px */
  center: [number, number];
  /** radius of the rings' inner edge, in CSS px */
  radius: number;
};

type Panel = { title: string; color: string; lines: string[] };

const CYAN = "46, 230, 246";
const GREEN = "57, 245, 138";
const RED = "255, 77, 94";
const AMBER = "255, 184, 77";

// Made-up training data. Addresses come from the documentation ranges (RFC 5737, RFC 2606).
const PANELS: (Panel[] | null)[] = [
  [
    {
      title: "CIPHER STREAM / AES-256-GCM",
      color: CYAN,
      lines: ["IV   9F3A 11C2 7D04 EE58", "KEY  **** **** **** 4B1D", "CT   U2FsdGVkX1+vupppZks", "CT   8Fm2Qx0rTnLa7yWcE4h", "TAG  c41e 09ab 77f2 d310"],
    },
    {
      title: "HASH CRACK / SHA-256",
      color: GREEN,
      lines: ["5e884898da28047151d0e5", "wordlist  rockyou.txt", "tried     1,204,877", "rate      48.2 kH/s", "state     RUNNING"],
    },
  ],
  [
    {
      title: "MAIL GATEWAY / QUARANTINE",
      color: AMBER,
      lines: ["FROM  it-support@acct-verify.example", "SUBJ  URGENT: password expires today", "SPF   FAIL   DKIM  NONE", "LINK  http://203.0.113.24/login", "SCORE 94 / 100  PHISHING"],
    },
    {
      title: "URL INSPECTOR",
      color: RED,
      lines: ["host    acct-verify.example", "age     2 days", "cert    self-signed", "form    credential capture", "verdict MALICIOUS"],
    },
  ],
  [
    {
      title: "AUTH.LOG / LIVE TAIL",
      color: GREEN,
      lines: ["03:14:07 sshd Failed password root", "03:14:08 sshd Failed password root", "03:14:09 sshd Failed password admin", "03:14:11 sshd Accepted admin", "03:14:12 sudo admin : COMMAND=/bin/sh"],
    },
    {
      title: "SIEM / CORRELATION",
      color: RED,
      lines: ["src     198.51.100.77", "rule    brute-force > login", "events  1,482 in 60 s", "mitre   T1110", "alert   HIGH"],
    },
  ],
  [
    {
      title: "VULN SCAN / WEB-01",
      color: RED,
      lines: ["CRIT 9.8  SQL injection /login", "HIGH 8.1  Path traversal /files", "HIGH 7.5  Outdated TLS 1.0", "MED  5.3  Missing CSP header", "LOW  3.1  Banner disclosure"],
    },
    {
      title: "PAYLOAD / REQUEST",
      color: AMBER,
      lines: ["POST /login HTTP/1.1", "user=admin'--", "status 200 OK", "rows   12,040 leaked", "patch  REQUIRED"],
    },
  ],
  null, // the network level hands the sides over to the glass cards
];

type Node = { x: number; y: number; z: number; phase: number; threat: boolean; links: number[] };

/** Seeded so the picture is the same on every visit. */
function random(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const HEX = "0123456789ABCDEF";

/** The live layer over the tunnel: hex plating, an attack graph, targeting rings, data streams and each level's panels. */
export class CyberField {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  nodes: Node[] = [];
  streams: { x: number; speed: number; side: number; text: string }[] = [];
  w = 0;
  h = 0;
  scale = 1;
  panelFade: number[] = PANELS.map(() => 0);
  last = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d")!;
    this.seed();
  }

  seed() {
    const r = random(4021);
    for (let i = 0; i < 46; i++) {
      this.nodes.push({ x: r(), y: 0.1 + r() * 0.8, z: 0.35 + r() * 0.65, phase: r() * 6.28, threat: r() > 0.84, links: [] });
    }
    this.nodes.forEach((n, i) => {
      const near = this.nodes
        .map((m, j) => ({ j, d: Math.hypot((m.x - n.x) * 1.7, m.y - n.y) }))
        .filter((m) => m.j !== i)
        .sort((a, b) => a.d - b.d);
      n.links = near.slice(0, 2).map((m) => m.j);
    });
    for (let i = 0; i < 12; i++) {
      let text = "";
      for (let k = 0; k < 44; k++) text += HEX[Math.floor(r() * 16)];
      this.streams.push({ x: i, speed: 14 + r() * 26, side: i < 6 ? 0 : 1, text });
    }
  }

  fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = this.canvas.clientWidth,
      h = this.canvas.clientHeight;
    if (!w || !h) return false;
    if (w !== this.w || h !== this.h || this.scale !== dpr) {
      this.w = w;
      this.h = h;
      this.scale = dpr;
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
    }
    return true;
  }

  hexes(t: number, s: FieldState) {
    const { ctx, w, h } = this;
    const size = Math.max(26, w / 44);
    const dx = size * Math.sqrt(3),
      dy = size * 1.5;
    const ox = -s.pointer[0] * 10,
      oy = s.pointer[1] * 8 + (t * 6) % (dy * 2);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let row = -2; row < h / dy + 2; row++) {
      for (let col = -1; col < w / dx + 2; col++) {
        const x = col * dx + (row % 2 ? dx / 2 : 0) + ox,
          y = row * dy + oy;
        for (let k = 0; k < 6; k++) {
          const a = Math.PI / 6 + (k * Math.PI) / 3;
          const px = x + Math.cos(a) * size,
            py = y + Math.sin(a) * size;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
      }
    }
    ctx.strokeStyle = `rgba(${CYAN}, ${0.05 * FIELD_BOOST})`;
    ctx.stroke();
    // a few plates light up and go out
    for (let i = 0; i < 9; i++) {
      const col = (i * 7 + Math.floor(t / 3 + i)) % Math.ceil(w / dx),
        row = (i * 5 + Math.floor(t / 4 + i * 2)) % Math.ceil(h / dy);
      const x = col * dx + (row % 2 ? dx / 2 : 0) + ox,
        y = row * dy + (oy % (dy * 2));
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = Math.PI / 6 + (k * Math.PI) / 3;
        ctx.lineTo(x + Math.cos(a) * size, y + Math.sin(a) * size);
      }
      ctx.closePath();
      ctx.fillStyle = `rgba(${i % 4 === 0 ? RED : CYAN}, ${0.05 + 0.05 * Math.sin(t + i)})`;
      ctx.fill();
    }
  }

  graph(t: number, s: FieldState) {
    const { ctx, w, h, nodes } = this;
    const pos = (n: Node) => ({
      x: n.x * w - s.pointer[0] * 26 * n.z + Math.sin(t * 0.3 + n.phase) * 6,
      y: n.y * h + s.pointer[1] * 18 * n.z + Math.cos(t * 0.26 + n.phase) * 6,
    });
    const strong = s.level === 4 ? 1.7 : 1;
    ctx.lineWidth = 1;
    for (const n of nodes) {
      const a = pos(n);
      for (const j of n.links) {
        const m = nodes[j];
        const b = pos(m);
        const hot = n.threat || m.threat;
        ctx.strokeStyle = `rgba(${hot ? RED : CYAN}, ${(hot ? 0.3 : 0.18) * n.z * strong})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        // a packet on the wire
        const k = (t * (0.14 + n.z * 0.14) + n.phase) % 1;
        ctx.fillStyle = `rgba(${hot ? RED : GREEN}, ${0.9 * n.z})`;
        ctx.fillRect(a.x + (b.x - a.x) * k - 1.5, a.y + (b.y - a.y) * k - 1.5, 3, 3);
      }
    }
    for (const n of nodes) {
      const a = pos(n);
      const beat = 0.5 + 0.5 * Math.sin(t * 2 + n.phase);
      if (n.threat) {
        ctx.strokeStyle = `rgba(${RED}, ${0.7 - 0.55 * beat})`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, 7 + 16 * beat, 0, 6.29);
        ctx.stroke();
      }
      ctx.fillStyle = `rgba(${n.threat ? RED : CYAN}, ${0.75 * n.z + 0.2})`;
      ctx.fillRect(a.x - 2.5, a.y - 2.5, 5, 5);
    }
  }

  rings(t: number, s: FieldState) {
    const { ctx } = this;
    const [cx, cy] = s.center;
    const r = s.radius;
    ctx.save();
    ctx.translate(cx, cy);
    const arc = (radius: number, from: number, to: number, alpha: number, width: number, color = CYAN) => {
      ctx.strokeStyle = `rgba(${color}, ${alpha})`;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.arc(0, 0, radius, from, to);
      ctx.stroke();
    };
    arc(r, 0, 6.29, 0.24, 1);
    const spin = t * 0.22;
    for (let k = 0; k < 3; k++) arc(r * 1.13, spin + (k * 6.28) / 3, spin + (k * 6.28) / 3 + 1.25, 0.5, 2);
    for (let k = 0; k < 4; k++) arc(r * 1.26, -spin * 0.7 + k * 1.57, -spin * 0.7 + k * 1.57 + 0.5, 0.3, 1);
    // tick marks
    ctx.strokeStyle = `rgba(${CYAN}, 0.34)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let k = 0; k < 72; k++) {
      const a = (k / 72) * 6.283 + t * 0.03;
      const long = k % 6 === 0 ? 11 : 5;
      ctx.moveTo(Math.cos(a) * r * 1.38, Math.sin(a) * r * 1.38);
      ctx.lineTo(Math.cos(a) * (r * 1.38 + long), Math.sin(a) * (r * 1.38 + long));
    }
    ctx.stroke();
    // radar sweep
    const sweep = t * 0.7;
    for (let k = 0; k < 14; k++) {
      const a = sweep - k * 0.035;
      ctx.strokeStyle = `rgba(${GREEN}, ${0.16 * (1 - k / 14)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.lineTo(Math.cos(a) * r * 1.38, Math.sin(a) * r * 1.38);
      ctx.stroke();
    }
    ctx.restore();
  }

  dataStreams(t: number) {
    const { ctx, w, h } = this;
    const font = clamp(w / 150, 10, 13);
    ctx.font = `${font}px "JetBrains Mono", monospace`;
    ctx.textBaseline = "top";
    const step = font * 1.55;
    const cols = 6;
    const gutter = w * 0.012;
    for (const st of this.streams) {
      const i = st.x % cols;
      const x = st.side === 0 ? gutter + i * font * 1.25 : w - gutter - (i + 1) * font * 1.25;
      const shift = (t * st.speed) / step;
      const first = Math.floor(shift);
      for (let row = 0; row < h / step + 2; row++) {
        const idx = (row + first) % st.text.length;
        const fade = (idx / st.text.length) ** 2;
        ctx.fillStyle = `rgba(${idx > st.text.length - 3 ? GREEN : CYAN}, ${0.1 + 0.3 * fade})`;
        ctx.fillText(st.text[idx], x, h - (row - (shift - first)) * step);
      }
    }
  }

  panel(p: Panel, x: number, y: number, width: number, alpha: number, t: number) {
    const { ctx } = this;
    const font = clamp(width / 30, 9.5, 12.5);
    const lh = font * 1.6;
    const pad = font * 0.95;
    const head = font * 2.1;
    const height = head + pad * 0.6 + lh * p.lines.length + pad * 0.6;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "rgba(3, 12, 28, 0.74)";
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = `rgba(${p.color}, 0.5)`;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);
    ctx.fillStyle = `rgba(${p.color}, 0.16)`;
    ctx.fillRect(x, y, width, head);
    ctx.font = `${font}px "JetBrains Mono", monospace`;
    ctx.textBaseline = "middle";
    ctx.fillStyle = `rgb(${p.color})`;
    ctx.fillText(p.title, x + pad, y + head / 2);
    const blink = Math.floor(t * 2) % 2 === 0;
    if (blink) ctx.fillRect(x + width - pad - 7, y + head / 2 - 3.5, 7, 7);
    ctx.fillStyle = "rgba(226, 246, 250, 0.86)";
    p.lines.forEach((line, i) => {
      const reveal = clamp((alpha - i * 0.08) * 1.6);
      ctx.fillText(line.slice(0, Math.ceil(line.length * reveal)), x + pad, y + head + pad * 0.6 + lh * (i + 0.5));
    });
    ctx.restore();
    return height;
  }

  panels(t: number, dt: number, s: FieldState) {
    const { w, h } = this;
    if (w < 1024) return;
    const k = dt > 0 ? 1 - Math.exp(-dt / 0.11) : 1; // no clock (reduced motion): snap
    // one level at a time: the old panels leave before the new ones come in
    const clear = this.panelFade.every((f, i) => i === s.level || f < 0.04);
    PANELS.forEach((set, i) => {
      const goal = i === s.level && clear ? 1 : 0;
      this.panelFade[i] += (goal - this.panelFade[i]) * k;
      const alpha = this.panelFade[i] * s.panels;
      if (!set || alpha < 0.01) return;
      const width = clamp(w * 0.24, 250, 380);
      const top = h * 0.17;
      const margin = w * 0.09;
      this.panel(set[0], margin - s.pointer[0] * 14, top + s.pointer[1] * 10, width, alpha, t);
      this.panel(set[1], w - margin - width - s.pointer[0] * 14, top + h * 0.05 + s.pointer[1] * 10, width, alpha, t);
    });
  }

  draw(now: number, s: FieldState) {
    if (!this.fit()) return;
    const { ctx, w, h, scale } = this;
    const t = now / 1000;
    const dt = Math.min(t - this.last, 0.25);
    this.last = t;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, w, h);
    this.hexes(t, s);
    ctx.globalAlpha = 0.45 + 0.55 * s.levels;
    this.graph(t, s);
    this.dataStreams(t);
    ctx.globalAlpha = 1;
    this.rings(t, s);
    this.panels(t, dt, s);
  }
}
