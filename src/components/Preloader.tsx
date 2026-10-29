import type { RefObject } from "react";
import styles from "./Preloader.module.css";

export type Phase = "loading" | "burning" | "ready" | "done";

export const STATUS_LINES = ["Initializing secure session", "Decrypting environment", "Tracing assets", "Access granted"];

/** Which status line goes with a counter value (0…100). */
export const statusFor = (value: number) =>
  value >= 100 ? STATUS_LINES[3] : value >= 67 ? STATUS_LINES[2] : value >= 34 ? STATUS_LINES[1] : STATUS_LINES[0];

export type PreloaderRefs = {
  burnHost: RefObject<HTMLDivElement | null>;
  count: RefObject<HTMLSpanElement | null>;
  bar: RefObject<HTMLDivElement | null>;
  status: RefObject<HTMLSpanElement | null>;
  statusLine: RefObject<HTMLParagraphElement | null>;
};

export default function Preloader({ phase, refs }: { phase: Phase; refs: PreloaderRefs }) {
  return (
    <div className={styles.preloader} data-phase={phase}>
      <div ref={refs.burnHost} className={styles.burn} />
      <div className={styles.ui}>
        <p ref={refs.statusLine} className={styles.status}>
          <span className={styles.dot} aria-hidden="true" />
          <span ref={refs.status}>{STATUS_LINES[0]}</span>
        </p>
        <p className={`trim mono ${styles.counter}`} role="status" aria-label="Loading">
          <span ref={refs.count}>0</span>%
        </p>
        <div className={styles.track}>
          <div ref={refs.bar} className={styles.bar} />
        </div>
      </div>
    </div>
  );
}
