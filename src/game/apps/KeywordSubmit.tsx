import { useEffect, useRef, useState, type FormEvent } from "react";
import styles from "./KeywordSubmit.module.css";

type Props = {
  /** Girilen kelime doğru mu? (Seda'nın levelRunner'ındaki checkKeyword) */
  check: (value: string) => boolean;
  /** Yanlış cevapta çağrılır: GamePage burada WRONG_ANSWER gönderir. */
  onWrong: () => void;
  /** Doğru cevapta, "Access granted" kısa süre göründükten sonra çağrılır. */
  onCorrect: () => void;
};

type Status = "idle" | "wrong" | "correct";

// "Access granted" yazısının ekranda kalma süresi.
const SUCCESS_DELAY_MS = 1200;

export default function KeywordSubmit({ check, onWrong, onCorrect }: Props) {
  const [value, setValue] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [shaking, setShaking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // onCorrect'i ref'te tut: GamePage her saniye (TICK) yeniden çizildiğinde
  // zamanlayıcı sıfırlanmasın.
  const onCorrectRef = useRef(onCorrect);
  useEffect(() => {
    onCorrectRef.current = onCorrect;
  }, [onCorrect]);

  // Pencere açılınca imleç doğrudan kutuya gelsin.
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Doğru cevaptan kısa süre sonra seviye sonu ekranına geç.
  useEffect(() => {
    if (status !== "correct") return;
    const id = window.setTimeout(() => onCorrectRef.current(), SUCCESS_DELAY_MS);
    return () => window.clearTimeout(id);
  }, [status]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (status === "correct" || value.trim() === "") return;

    if (check(value)) {
      setStatus("correct");
    } else {
      setStatus("wrong");
      setShaking(true);
      onWrong();
      inputRef.current?.select(); // yanlış kelimeyi seç, hemen yenisi yazılabilsin
    }
  }

  const isCorrect = status === "correct";

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <label htmlFor="keyword-input" className={styles.label}>
        Enter the keyword
      </label>

      <div
        className={`${styles.row} ${shaking ? styles.shake : ""}`}
        onAnimationEnd={() => setShaking(false)}
      >
        <input
          id="keyword-input"
          ref={inputRef}
          className={`${styles.input} ${status === "wrong" ? styles.inputWrong : ""} ${isCorrect ? styles.inputCorrect : ""}`}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (status === "wrong") setStatus("idle");
          }}
          disabled={isCorrect}
          maxLength={32}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          aria-invalid={status === "wrong"}
          aria-describedby="keyword-status"
        />
        <button type="submit" className={styles.button} disabled={isCorrect}>
          Submit
        </ button>
      </div>

      {/* Ekran okuyucular da sonucu duysun */}
      <p id="keyword-status" className={styles.status} aria-live="polite">
        {status === "wrong" && <span className={styles.wrong}>Access denied. Wrong keyword (−25).</span>}
        {isCorrect && <span className={styles.correct}>Access granted</span>}
      </p>
    </form>
  );
}