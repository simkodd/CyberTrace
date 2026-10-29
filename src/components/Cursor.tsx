import { useEffect, useRef } from "react";
import { CURSOR_SMOOTHING } from "../config";
import { dampFactor, lerp } from "../lib/motion";
import styles from "./Cursor.module.css";

/** Custom ring cursor (fine pointers only). Visible once the intro has started and the pointer is in. */
export default function Cursor({ enabled }: { enabled: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || !window.matchMedia("(pointer: fine)").matches) return;
    let raf = 0;
    let last = performance.now();
    let x = window.innerWidth / 2,
      y = window.innerHeight / 2,
      tx = x,
      ty = y;

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      el.classList.add(styles.visible);
    };
    const onLeave = () => el.classList.remove(styles.visible);
    const onOver = (e: PointerEvent) => {
      const target = e.target instanceof Element ? e.target.closest<HTMLElement>("a, button, [data-cursor-label]") : null;
      el.classList.toggle(styles.hover, !!target);
      const text = target?.dataset.cursorLabel;
      if (text && label.current) label.current.textContent = text;
      el.classList.toggle(styles.labelled, !!text);
    };
    const tick = (now: number) => {
      const k = dampFactor(CURSOR_SMOOTHING, now - last);
      last = now;
      x = lerp(x, tx, k);
      y = lerp(y, ty, k);
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("mouseleave", onLeave);
    document.addEventListener("pointerover", onOver);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("pointerover", onOver);
    };
  }, []);

  return (
    <div ref={root} className={styles.cursor} data-enabled={enabled ? "" : undefined} aria-hidden="true">
      <span className={styles.ring} />
      <span className={styles.dot} />
      <span ref={label} className={styles.label} />
    </div>
  );
}
