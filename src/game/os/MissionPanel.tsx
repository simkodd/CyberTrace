import { useGame } from "../GameContext";
import styles from "./os.module.css";

// Geçici metinler: 7–8 Kasım'da level JSON'larından gelecek.
const MISSIONS: Record<number, { title: string; text: string }> = {
  1: {
    title: "Cryptography",
    text: "An attacker left an encrypted note on the server. Decode it and find the keyword.",
  },
  2: {
    title: "Phishing",
    text: "Six new emails arrived. Three of them are traps. Find them and reveal the keyword.",
  },
};
const HINT_COUNT = 3;
const HINT_COST = 100;

export default function MissionPanel() {
  const { state, dispatch } = useGame();
  const mission = MISSIONS[state.currentLevel] ?? MISSIONS[1];

  return (
    <aside className={styles.panel} aria-label="Mission">
      <p className={styles.eyebrow}>Mission</p>
      <h1 className={styles.heading}>
        Level {state.currentLevel} — {mission.title}
      </h1>
      <p className={styles.missionText}>{mission.text}</p>

      <p className={styles.eyebrow}>Hints</p>
      <ul className={styles.hints}>
        {Array.from({ length: HINT_COUNT }, (_, i) => {
          const used = i < state.hintsUsed;
          const isNext = i === state.hintsUsed;
          return (
            <li key={i}>
              <button
                type="button"
                className={styles.hint}
                disabled={!isNext}
                onClick={() => dispatch({ type: "USE_HINT" })}
              >
                Hint {i + 1} · {used ? "unlocked" : `locked · −${HINT_COST}`}
              </button>
            </li>
          );
        })}
      </ul>

      {/* 6 Kasım: Somia'nın KeywordSubmit penceresini açacak */}
      <button type="button" className={styles.submit}>
        Submit keyword
      </button>
    </aside>
  );
}