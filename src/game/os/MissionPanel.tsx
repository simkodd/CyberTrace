import { useState, type FormEvent } from "react";
import { useGame } from "../GameContext";
import { SCORING, useLevelRunner } from "../engine/levelRunner";
import styles from "./os.module.css";

const HINT_COUNT = 3;

type Feedback = { kind: "ok" | "bad"; text: string } | null;

export default function MissionPanel() {
  const { state } = useGame();
  const { level, hints, submit, revealHint } = useLevelRunner();
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<Feedback>(null);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = submit(answer);
    if (result.status === "empty") setFeedback({ kind: "bad", text: "Type a keyword first." });
    if (result.status === "wrong") setFeedback({ kind: "bad", text: `Access denied. −${SCORING.wrongCost}` });
    if (result.status === "correct") {
      setFeedback({ kind: "ok", text: `Access granted. +${result.score.total} points` });
      setAnswer("");
    }
  };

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

      {/* Geçici: Somia'nın KeywordSubmit penceresi gelince oradan da aynı submit() kullanılacak */}
      <form className={styles.keywordForm} onSubmit={onSubmit}>
        {feedback ? (
          <p className={feedback.kind === "ok" ? styles.feedbackOk : styles.feedbackBad} role="status">
            {feedback.text}
          </p>
        ) : null}
        <input
          className={styles.keywordInput}
          value={answer}
          onChange={(e) => {
            setAnswer(e.target.value);
            setFeedback(null);
          }}
          placeholder="Type the keyword"
          aria-label="Keyword"
          autoComplete="off"
          spellCheck={false}
        />
        <button type="submit" className={styles.submit} disabled={!level}>
          Submit keyword
        </button>
      </form>
    </aside>
  );
}