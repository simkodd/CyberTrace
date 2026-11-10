import { useState } from "react";
import styles from "./tools.module.css";

// Base64 → metin. Geçersizse null.
function decodeBase64(text: string): string | null {
  try {
    const bytes = Uint8Array.from(atob(text.trim()), (c) => c.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

// Sezar şifresini çözer: her harfi "shift" kadar GERİ kaydırır (F → A için shift 5).
function caesarShiftBack(text: string, shift: number): string {
  return text.replace(/[A-Za-z]/g, (ch) => {
    const base = ch <= "Z" ? 65 : 97; // büyük harf: A=65, küçük harf: a=97
    const index = (ch.charCodeAt(0) - base - shift + 26) % 26;
    return String.fromCharCode(base + index);
  });
}

export default function CipherTool() {
  const [input, setInput] = useState("");
  const [shift, setShift] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const output = caesarShiftBack(input, shift);

  const onDecode = () => {
    const decoded = decodeBase64(input);
    if (decoded === null) {
      setError("This doesn't look like valid Base64.");
      return;
    }
    setInput(decoded);
    setError(null);
  };

  const onClear = () => {
    setInput("");
    setShift(0);
    setError(null);
  };

  return (
    <div className={styles.tool}>
      <label className={styles.label} htmlFor="cipher-input">
        Input
      </label>
      <textarea
        id="cipher-input"
        className={styles.textarea}
        value={input}
        onChange={(e) => {
          setInput(e.target.value);
          setError(null);
        }}
        placeholder="Paste text here"
        rows={3}
        spellCheck={false}
      />

      <div className={styles.row}>
        <button type="button" className={styles.smallButton} onClick={onDecode} disabled={!input.trim()}>
          Decode Base64
        </button>
        <button type="button" className={styles.smallButton} onClick={onClear}>
          Clear
        </button>
      </div>
      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}

      <label className={styles.label} htmlFor="cipher-shift">
        Caesar shift: {shift}
      </label>
      <input
        id="cipher-shift"
        type="range"
        min={0}
        max={25}
        step={1}
        value={shift}
        onChange={(e) => setShift(Number(e.target.value))}
        className={styles.slider}
      />

      <p className={styles.label}>Output</p>
      <pre className={styles.output} aria-live="polite">
        {output || " "}
      </pre>
    </div>
  );
}