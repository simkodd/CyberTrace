import { useEffect, useRef } from "react";
import styles from "./LevelComplete.module.css";

/** Puan dökümü. Sayılar Seda'nın levelRunner'ındaki formülden gelir. */
export type ScoreBreakdown = {
  base: number; // 1000
  hintsUsed: number;
  hintPenalty: number; // hintsUsed × 100
  wrongAnswers: number;
  wrongPenalty: number; // wrongAnswers × 25
  timeElapsed: number; // saniye
  timeBonus: number; // max(0, 300 − timeElapsed)
  total: number;
};

type Props = {
  level: number;
  title: string; // ör. "Cryptography"
  breakdown: ScoreBreakdown;
  isLast: boolean; // son seviyeyse buton "Finish" olur
  onNext: () => void;
};

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function LevelComplete({ level, title, breakdown: b, isLast, onNext }: Props) {
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Ekran açılınca klavye odağı butona gelsin: Enter ile devam edilebilir.
  useEffect(() => {
    buttonRef.current?.focus();
  }, []);

  return (
    <div className={styles.overlay}>
      <section
        className={styles.card}
        role="dialog"
        aria-modal="true"
        aria-labelledby="level-complete-title"
      >
        <p className={styles.eyebrow}>Level {level} complete</p>
        <h2 id="level-complete-title" className={styles.title}>
          {title}
        </h2>

        <dl className={styles.rows}>
          <div className={styles.row}>
            <dt>Base score</dt>
            <dd>{b.base}</dd>
          </div>
          <div className={styles.row}>
            <dt>Hints used ({b.hintsUsed})</dt>
            <dd className={b.hintPenalty ? styles.minus : ""}>−{b.hintPenalty}</dd>
          </div>
          <div className={styles.row}>
            <dt>Wrong answers ({b.wrongAnswers})</dt>
            <dd className={b.wrongPenalty ? styles.minus : ""}>−{b.wrongPenalty}</dd>
          </div>
          <div className={styles.row}>
            <dt>Time bonus ({formatTime(b.timeElapsed)})</dt>
            <dd className={b.timeBonus ? styles.plus : ""}>+{b.timeBonus}</dd>
          </div>
          <div className={`${styles.row} ${styles.total}`}>
            <dt>Level score</dt>
            <dd>{b.total}</dd>
          </div>
        </dl>

        <button ref={buttonRef} type="button" className={styles.button} onClick={onNext}>
          {isLast ? "Finish" : "Next level"}
        </button>
      </section>
    </div>
  );
}