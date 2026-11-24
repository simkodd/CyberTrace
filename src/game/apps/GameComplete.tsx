import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import styles from "./GameComplete.module.css";

type Props = {
  score: number;
  completedLevels: number;
  totalLevels: number; // oyunun planlanan seviye sayısı (5)
  onPlayAgain: () => void;
};

/** Son seviye bitince (status: "complete") gösterilen ekran. */
export default function GameComplete({ score, completedLevels, totalLevels, onPlayAgain }: Props) {
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    buttonRef.current?.focus();
  }, []);

  const moreToCome = completedLevels < totalLevels;

  return (
    <div className={styles.overlay}>
      <section className={styles.card} role="dialog" aria-modal="true" aria-labelledby="game-complete-title">
        <p className={styles.eyebrow}>Mission complete</p>
        <h2 id="game-complete-title" className={styles.title}>
          You traced the attacker.
        </h2>

        <dl className={styles.stats}>
          <div className={styles.stat}>
            <dt>Total score</dt>
            <dd>{score}</dd>
          </div>
          <div className={styles.stat}>
            <dt>Levels cleared</dt>
            <dd>
              {completedLevels} / {totalLevels}
            </dd>
          </div>
        </dl>

        {moreToCome && <p className={styles.note}>More levels are coming soon.</p>}

        <div className={styles.actions}>
          <button ref={buttonRef} type="button" className={styles.primary} onClick={onPlayAgain}>
            Play again
          </button>
          <Link to="/" className={styles.secondary}>
            Back to home
          </Link>
        </div>
      </section>
    </div>
  );
}