import { useGame } from "../GameContext";
import { SCORING, useLevelRunner } from "../engine/levelRunner";
import styles from "./os.module.css";

const HINT_COUNT = 3;

type Props = { onSubmitClick: () => void };

export default function MissionPanel({ onSubmitClick }: Props) {
  const { state } = useGame();
  const { level, hints, revealHint } = useLevelRunner();

  return (
    <aside className={styles.panel} aria-label="Mission">
      <p className={styles.eyebrow}>Mission</p>
      <h1 className={styles.heading}>
        Level {state.currentLevel} — {level?.title ?? "Coming soon"}
      </h1>
      <p className={styles.missionText}>{level?.mission ?? "This level is still being built."}</p>

      <p className={styles.eyebrow}>Hints</p>
      <ul className={styles.hints}>
        {Array.from({ length: HINT_COUNT }, (_, i) => (
          <li key={i}>
            {hints[i] ? (
              <p className={styles.hintText}>
                <strong>Hint {i + 1}:</strong> {hints[i]}
              </p>
            ) : (
              <button
                type="button"
                className={styles.hint}
                disabled={!level || i !== state.hintsUsed}
                onClick={revealHint}
              >
                Hint {i + 1} · locked · −{SCORING.hintCost}
              </button>
            )}
          </li>
        ))}
      </ul>

      <button type="button" className={styles.submit} disabled={!level} onClick={onSubmitClick}>
        Submit keyword
      </button>
    </aside>
  );
}