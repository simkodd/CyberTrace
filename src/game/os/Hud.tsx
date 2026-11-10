import { useGame } from "../GameContext";
import styles from "./os.module.css";

const TOTAL_LEVELS = 5; // oyunun tamamı; vizede ilk 2'si oynanabilir

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function Hud() {
  const { state } = useGame();
  return (
    <div className={styles.hud} aria-label="Game status">
      <span className={styles.chip}>
        Level {state.currentLevel}/{TOTAL_LEVELS}
      </span>
      <span className={styles.chip}>Score {state.score}</span>
      <span className={styles.chip}>Time {formatTime(state.timeElapsed)}</span>
    </div>
  );
}