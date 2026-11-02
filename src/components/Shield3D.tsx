import type { CSSProperties, RefObject } from "react";
import { SHIELD_SLICES } from "../config";
import styles from "./Shield3D.module.css";

export type ShieldRefs = {
  anchor: RefObject<HTMLDivElement | null>;
  rig: RefObject<HTMLDivElement | null>;
};

/**
 * The emblem, built as a real object: flat layers stacked in CSS 3D space (made by tools/make_shield.py).
 * The scroll loop only ever rotates and moves `rig` as one piece, so the shape cannot bend.
 */
export default function Shield3D({ refs }: { refs: ShieldRefs }) {
  return (
    <div ref={refs.anchor} className={styles.anchor} aria-hidden="true">
      <div className={styles.lens}>
        <div ref={refs.rig} className={styles.rig}>
          <img className={`${styles.layer} ${styles.halo}`} src="/brand/shield-halo.webp" alt="" />
          {Array.from({ length: SHIELD_SLICES }, (_, i) => (
            <span key={i} className={styles.slice} style={{ "--i": i + 1 } as CSSProperties} />
          ))}
          <img className={`${styles.layer} ${styles.face}`} src="/brand/shield-face.webp" alt="" />
          <span className={styles.scan} />
          <img className={`${styles.layer} ${styles.rim}`} src="/brand/shield-rim.webp" alt="" />
          <img className={`${styles.layer} ${styles.print}`} src="/brand/shield-print.webp" alt="" />
        </div>
      </div>
    </div>
  );
}
