import styles from "./LevelRail.module.css";

export const LEVEL_NAMES = ["Cryptography", "Phishing", "Log analysis", "Vulnerabilities", "Network"];

/** Five-level progress readout. The scroll loop moves data-on directly (no React state). */
export default function LevelRail() {
  const total = String(LEVEL_NAMES.length).padStart(2, "0");
  return (
    <div className={styles.rail} data-level-rail aria-hidden="true">
      <div className={styles.labels}>
        {LEVEL_NAMES.map((name, i) => (
          <span key={name} className={styles.label} data-rail-label={i} data-on={i === 0 ? "" : undefined}>
            {String(i + 1).padStart(2, "0")} / {total} · {name}
          </span>
        ))}
      </div>
      <div className={styles.ticks}>
        {LEVEL_NAMES.map((name, i) => (
          <span key={name} className={styles.tick} data-rail-tick={i} data-on={i === 0 ? "" : undefined} data-current={i === 0 ? "" : undefined} />
        ))}
      </div>
    </div>
  );
}
