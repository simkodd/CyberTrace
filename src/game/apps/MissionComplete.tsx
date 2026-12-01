import { useEffect, useRef } from "react";
import { useGame } from "../GameContext";
import { getLevel } from "../engine/levelRunner";
import styles from "./MissionComplete.module.css";

type Props = { onPlayAgain: () => void };

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

const DEFAULT_MESSAGE =
  "You traced the attacker from a single encrypted note all the way to the stolen data. Case closed.";

/** Son seviye bitince: 5 seviyenin dökümü, toplam puan ve süre, Play again. */
export default function MissionComplete({ onPlayAgain }: Props) {
  const { state } = useGame();
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    buttonRef.current?.focus();
  }, []);

  const results = state.levelResults;
  const totalTime = results.reduce((sum, r) => sum + r.time, 0);
  const totalHints = results.reduce((sum, r) => sum + r.hintsUsed, 0);
  const lastLevel = getLevel(results.at(-1)?.level ?? state.currentLevel);
  const message = lastLevel?.finalMessage ?? DEFAULT_MESSAGE;

  return (
    <div className={styles.overlay}>
      <section
        className={styles.card}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mission-complete-title"
      >
        <p className={styles.eyebrow}>Mission complete</p>
        <h2 id="mission-complete-title" className={styles.title}>
          Case closed
        </h2>
        <p className={styles.message}>{message}</p>

        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Level</th>
              <th scope="col">Time</th>
              <th scope="col">Hints</th>
              <th scope="col" className={styles.right}>
                Score
              </th>
            </tr>
          </thead>
          <tbody>
            {results.map((r) => (
              <tr key={r.level}>
                <td>
                  {r.level} · {getLevel(r.level)?.title ?? ""}
                </td>
                <td>{formatTime(r.time)}</td>
                <td>{r.hintsUsed}</td>
                <td className={styles.right}>{r.points}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td>Total</td>
              <td>{formatTime(totalTime)}</td>
              <td>{totalHints}</td>
              <td className={styles.right}>{state.score}</td>
            </tr>
          </tfoot>
        </table>

        <button ref={buttonRef} type="button" className={styles.button} onClick={onPlayAgain}>
          Play again
        </button>
      </section>
    </div>
  );
}