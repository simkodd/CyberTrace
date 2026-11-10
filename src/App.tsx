import { useEffect, useRef, useState } from "react";
import {
  BURN_MS,
  DEPTH_STRENGTH,
  DOLLY_MAX,
  FRAME_COUNT,
  INTRO_AT_MS,
  LAYER_PARALLAX,
  LEVELS,
  LEVELS_START,
  LOADER_TIMEOUT_MS,
  MIN_LOADER_MS,
  POINTER_SMOOTHING,
  SCROLL_SMOOTHING,
  SHIELD_IDLE,
  SHIELD_RISE,
  SHIELD_SCALE,
  SHIELD_SCROLL_YAW,
  SHIELD_TILT,
  SOURCE,
  TIMING,
  type Timing,
} from "./config";
import CopyState from "./components/CopyState";
import Cursor from "./components/Cursor";
import GlassCards from "./components/GlassCards";
import Header from "./components/Header";
import Intro from "./components/Intro";
import Preloader, { statusFor, type Phase } from "./components/Preloader";
import Shield3D from "./components/Shield3D";
import { BurnRenderer } from "./lib/burnRenderer";
import { CyberField } from "./lib/cyberField";
import { DepthRenderer } from "./lib/depthRenderer";
import { drawGlass } from "./lib/glassBlur";
import { clamp, dampFactor, easeInOutCubic, invLerp, lerp, smoothstep, stateStyle } from "./lib/motion";
import { Sequence } from "./lib/sequence";
import styles from "./App.module.css";

type Layer = {
  el: HTMLElement;
  timing: Timing;
  k: number;
  words: HTMLElement[];
  detail: HTMLElement | null;
  reveal: boolean;
  last: string;
};

export default function App() {
    // Landing açıkken sistem imlecini gizle; /play'e geçince geri gelsin.
  useEffect(() => {
    document.documentElement.classList.add("custom-cursor");
    return () => document.documentElement.classList.remove("custom-cursor");
  }, []);
  
  const [phase, setPhase] = useState<Phase>("loading");
  const introStarted = phase === "ready" || phase === "done";

  const mainRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneHostRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLDivElement>(null);
  const shieldRefs = { anchor: useRef<HTMLDivElement>(null), rig: useRef<HTMLDivElement>(null) };
  const preloaderRefs = {
    burnHost: useRef<HTMLDivElement>(null),
    count: useRef<HTMLSpanElement>(null),
    bar: useRef<HTMLDivElement>(null),
    status: useRef<HTMLSpanElement>(null),
    statusLine: useRef<HTMLParagraphElement>(null),
  };

  useEffect(() => {
    const main = mainRef.current!;
    const stage = stageRef.current!;
    const sceneHost = sceneHostRef.current!;
    const probe = probeRef.current!;
    const shieldAnchor = shieldRefs.anchor.current!;
    const shieldRig = shieldRefs.rig.current!;
    const pre = {
      burnHost: preloaderRefs.burnHost.current!,
      count: preloaderRefs.count.current!,
      bar: preloaderRefs.bar.current!,
      status: preloaderRefs.status.current!,
      statusLine: preloaderRefs.statusLine.current!,
    };

    let alive = true;
    const timers: number[] = [];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // --- canvases (made here so StrictMode's second mount gets fresh contexts) ---
    const scene = document.createElement("canvas");
    scene.className = styles.canvas;
    scene.setAttribute("role", "img");
    scene.setAttribute("aria-label", "Journey through a cyber-security data tunnel");
    sceneHost.append(scene);
    let renderer: DepthRenderer | null = null;
    try {
      renderer = new DepthRenderer(scene);
    } catch (err) {
      console.error("[CyberTrace] scene renderer", err);
    }

    const fieldCanvas = document.createElement("canvas");
    fieldCanvas.className = styles.field;
    fieldCanvas.setAttribute("aria-hidden", "true");
    sceneHost.append(fieldCanvas);
    const field = new CyberField(fieldCanvas);

    const burnCanvas = document.createElement("canvas");
    pre.burnHost.append(burnCanvas);
    let burn: BurnRenderer | null = null;
    try {
      burn = new BurnRenderer(burnCanvas);
      burn.draw(0);
    } catch (err) {
      console.error("[CyberTrace] burn renderer", err);
      pre.burnHost.style.background = "var(--deep)";
    }

    // --- loading ---
    const sequence = new Sequence(FRAME_COUNT);
    sequence.start();
    let ready = false;
    const fonts = Promise.all([
      document.fonts.load('500 1em "Space Grotesk"'),
      document.fonts.load('italic 400 1em "JetBrains Mono"'),
      document.fonts.load('400 1em "JetBrains Mono"'),
    ]).catch((err: unknown) => console.warn("[CyberTrace] fonts", err));
    void Promise.all([sequence.first, fonts]).then(([ok]) => {
      if (!alive) return;
      if (!ok) console.warn("[CyberTrace] frame 0 failed, opening on the empty canvas");
      ready = true;
    });
    timers.push(window.setTimeout(() => (ready = true), LOADER_TIMEOUT_MS));

    // --- scroll, unit, pointer ---
    let unit = 1;
    let target = 0,
      progress = 0;
    let ptx = 0,
      pty = 0,
      px = 0,
      py = 0;
    let dirty = true;
    const measure = () => {
      unit = probe.getBoundingClientRect().width / 100 || 1;
    };
    const readScroll = () => {
      const r = main.getBoundingClientRect();
      target = clamp(-r.top / Math.max(1, main.offsetHeight - window.innerHeight));
    };
    let loaderStage: "count" | "burn" | "over" = "count";
    const onResize = () => {
      measure();
      readScroll();
      dirty = true;
      if (loaderStage === "count") burn?.draw(0);
    };
    const onPointer = (e: PointerEvent) => {
      if (reduced) return;
      ptx = (e.clientX / window.innerWidth - 0.5) * 2;
      pty = (0.5 - e.clientY / window.innerHeight) * 2;
    };
    const onLeave = () => {
      ptx = 0;
      pty = 0;
    };
    measure();
    readScroll();
    window.addEventListener("scroll", readScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointer);
    document.documentElement.addEventListener("mouseleave", onLeave);

    // --- layers ---
    const layer = (selector: string, timing: Timing, k: number, reveal: boolean): Layer => {
      const el = stage.querySelector<HTMLElement>(selector)!;
      return {
        el,
        timing,
        k,
        reveal,
        words: Array.from(el.querySelectorAll<HTMLElement>("[data-word]")),
        detail: el.querySelector<HTMLElement>("[data-detail]"),
        last: "",
      };
    };
    const layers: Layer[] = [
      layer("[data-intro]", TIMING.intro, LAYER_PARALLAX.copy, false),
      layer('[data-copy="hero"]', TIMING.hero, LAYER_PARALLAX.copy, true),
      layer('[data-copy="mid"]', TIMING.mid, LAYER_PARALLAX.copy, true),
      layer("[data-cards]", TIMING.cards, LAYER_PARALLAX.cards, false),
      layer('[data-copy="final"]', TIMING.final, LAYER_PARALLAX.copy, true),
    ];
    const railLabels = Array.from(stage.querySelectorAll<HTMLElement>("[data-rail-label]"));
    const railTicks = Array.from(stage.querySelectorAll<HTMLElement>("[data-rail-tick]"));
    const rail = stage.querySelector<HTMLElement>("[data-level-rail]")!;
    let level = -1;

    // --- the one loop ---
    const t0 = performance.now();
    let burnStart = 0;
    let glassUntil = 0;
    let last = t0;
    let raf = 0;
    let lastValue = -1;
    let firstLayout = true;
    let fieldTick = 0;

    const startIntro = (now: number) => {
      glassUntil = now + 2000; // the header rises in: keep the pill's glass in step
    };

    const frame = (now: number) => {
      const dt = now - last;
      last = now;

      // M1 · counter
      if (loaderStage === "count") {
        const elapsed = now - t0;
        const value = Math.floor(Math.min(elapsed / MIN_LOADER_MS, 1, ready ? 1 : 0.99) * 100);
        if (value !== lastValue) {
          lastValue = value;
          pre.count.textContent = String(value);
          pre.bar.style.transform = `scaleX(${value / 100})`;
          pre.status.textContent = statusFor(value);
          pre.statusLine.toggleAttribute("data-granted", value >= 100);
        }
        if (value >= 100) {
          if (reduced) {
            loaderStage = "over";
            setPhase("ready");
            startIntro(now);
            timers.push(window.setTimeout(() => alive && setPhase("done"), 200));
          } else {
            loaderStage = "burn";
            burnStart = now;
            setPhase("burning");
            timers.push(
              window.setTimeout(() => {
                if (!alive) return;
                setPhase("ready");
                startIntro(performance.now());
              }, INTRO_AT_MS),
            );
          }
        }
      }

      // M2 · burn
      if (loaderStage === "burn") {
        const t = Math.min((now - burnStart) / BURN_MS, 1);
        burn?.draw(easeInOutCubic(t), now / 1000);
        if (t >= 1) {
          loaderStage = "over";
          setPhase("done");
        }
      }

      // M4 · progress and pointer
      const prevP = progress,
        prevX = px,
        prevY = py;
      progress = lerp(progress, target, dampFactor(SCROLL_SMOOTHING, dt));
      if (Math.abs(progress - target) < 1e-5) progress = target;
      const kp = dampFactor(POINTER_SMOOTHING, dt);
      px = lerp(px, ptx, kp);
      py = lerp(py, pty, kp);
      if (Math.abs(px - ptx) < 1e-4) px = ptx;
      if (Math.abs(py - pty) < 1e-4) py = pty;
      const moving = progress !== prevP || px !== prevX || py !== prevY;

      // scene
      const index = SOURCE === "still" ? 0 : Math.round(progress * (FRAME_COUNT - 1));
      sequence.request(index);
      const near = sequence.nearest(index);
      let drewScene = false;
      if (renderer && near) {
        const changed = renderer.setFrame(near.frame);
        if (changed || moving || dirty) {
          drewScene = renderer.draw({
            pointer: [px, py],
            strength: [DEPTH_STRENGTH.x, DEPTH_STRENGTH.y],
            dolly: SOURCE === "still" ? progress * DOLLY_MAX : 0,
          });
          if (drewScene) dirty = false;
        }
      }

      // copy blocks and cards
      if (moving || firstLayout) {
        firstLayout = false;
        for (const l of layers) {
          const s = stateStyle(progress, l.timing);
          const tx = -px * l.k * unit;
          const ty = s.y * unit + py * l.k * unit;
          const key = `${s.opacity.toFixed(4)}|${tx.toFixed(2)}|${ty.toFixed(2)}|${s.visible}`;
          if (key !== l.last) {
            l.last = key;
            l.el.style.opacity = String(s.opacity);
            l.el.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
            l.el.style.visibility = s.visible ? "visible" : "hidden";
          }
          if (l.reveal && l.timing.enter) {
            const local = invLerp(l.timing.enter[0], l.timing.enter[1], progress);
            const n = l.words.length;
            l.words.forEach((w, i) => w.style.setProperty("--reveal", String(clamp((local - (i / n) * 0.58) / 0.34))));
            l.detail?.style.setProperty("--detail", String(clamp((local - 0.62) / 0.38)));
          }
        }
      }

      // emblem: one rigid transform for the whole stack, nothing inside it ever moves on its own
      const into = smoothstep(invLerp(TIMING.intro.exit[0], LEVELS_START, progress));
      const through = invLerp(LEVELS_START, 1, progress);
      const clock = reduced ? 0 : ((now - t0) / 1000 / SHIELD_IDLE.period) * Math.PI * 2;
      const sway = reduced ? 0 : Math.sin(through * Math.PI * 2.5) * SHIELD_SCROLL_YAW * into;
      const yaw = px * SHIELD_TILT.yaw + sway + Math.sin(clock) * SHIELD_IDLE.yaw;
      const pitch = py * SHIELD_TILT.pitch + Math.cos(clock * 0.8) * SHIELD_IDLE.pitch;
      const lift = Math.sin(clock * 0.5) * SHIELD_IDLE.lift;
      const shieldScale = lerp(SHIELD_SCALE.intro, SHIELD_SCALE.levels, into);
      shieldRig.style.transform = `translate3d(0, ${lift * unit}px, 0) rotateX(${pitch.toFixed(3)}deg) rotateY(${yaw.toFixed(3)}deg)`;
      shieldAnchor.style.transform = `translate3d(0, ${-SHIELD_RISE * into * unit}px, 0) scale(${shieldScale.toFixed(4)})`;
      // on narrow screens the glass cards need the middle of the stage
      shieldAnchor.style.opacity = window.innerWidth < 1024 ? String(1 - invLerp(TIMING.cards.enter[0], TIMING.cards.enter[1], progress)) : "1";

      // level rail
      const lv = Math.min(LEVELS - 1, Math.floor(through * LEVELS));
      const showLevels = invLerp(TIMING.intro.exit[0], LEVELS_START, progress);
      rail.style.opacity = String(showLevels);
      if (lv !== level) {
        level = lv;
        railLabels.forEach((el, i) => el.toggleAttribute("data-on", i === lv));
        railTicks.forEach((el, i) => {
          el.toggleAttribute("data-on", i <= lv);
          el.toggleAttribute("data-current", i === lv);
        });
      }

      // live background, every other frame (only on change for reduced motion)
      if ((!reduced && (fieldTick++ & 1) === 0) || (reduced && (moving || fieldTick++ === 0))) {
        const box = shieldAnchor.getBoundingClientRect();
        field.draw(reduced ? t0 : now, {
          level: progress < LEVELS_START ? -1 : lv,
          levels: showLevels,
          panels: 1 - invLerp(TIMING.cards.enter[0] - 0.05, TIMING.cards.enter[0], progress),
          pointer: [px, py],
          center: [box.left + box.width / 2, box.top + box.height * 0.48],
          radius: box.width * 0.46,
        });
      }

      // glass
      if (renderer && near && (drewScene || moving || now < glassUntil)) drawGlass(scene, stage);

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      window.removeEventListener("scroll", readScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      sequence.dispose();
      renderer?.dispose();
      burn?.dispose();
      scene.remove();
      fieldCanvas.remove();
      burnCanvas.remove();
    };
  }, []);

  return (
    <>
      <main ref={mainRef} className={styles.main}>
        <div ref={stageRef} className={styles.stage}>
          <div ref={sceneHostRef} className={styles.scene} />
          <div className={styles.shade} />
          <Shield3D refs={shieldRefs} />
          <div className={styles.content}>
            <GlassCards />
            <Intro revealed={introStarted} />
            <CopyState
              id="hero"
              line1="Trust nothing."
              line2="Trace everything."
              text="A gamified cyber-security lab in your browser. Crack ciphers, catch phishing, read logs. No install."
              button={{ label: "Accept the Mission", href: "/play", cursorLabel: "Start" }}
            />
            <CopyState
              id="mid"
              line1="Learn by doing."
              line2="Not by reading."
              text="Every level is a real attack scenario. Hunt for clues, crack the keyword, level up."
            />
            <CopyState
              id="final"
              line1="Five levels."
              line2="One way out."
              text="Cryptography, phishing, logs, vulnerabilities, network. Every level gets harder."
            />
          </div>
          <Header revealed={introStarted} />
          <Preloader phase={phase} refs={preloaderRefs} />
          <div ref={probeRef} className={styles.probe} aria-hidden="true" />
        </div>
      </main>
      <Cursor enabled={introStarted} />
    </>
  );
}
