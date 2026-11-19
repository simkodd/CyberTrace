import { useState } from "react";
import styles from "./tools.module.css";

type OpId = "base64" | "hex" | "binary" | "reverse" | "caesar" | "atbash";

// Oyuncu hangisinin gerektiğini kendisi bulmalı; sıra bilerek karışık.
const OPS: { id: OpId; label: string }[] = [
  { id: "hex", label: "From Hex" },
  { id: "reverse", label: "Reverse text" },
  { id: "base64", label: "From Base64" },
  { id: "atbash", label: "Atbash" },
  { id: "caesar", label: "Caesar shift" },
  { id: "binary", label: "From Binary" },
];

/* ---------- İşlemler: geçersiz girdide null döner ---------- */

function bytesToText(bytes: number[]): string | null {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(new Uint8Array(bytes));
  } catch {
    return null;
  }
}

function fromBase64(text: string): string | null {
  try {
    return bytesToText(Array.from(atob(text.replace(/\s+/g, "")), (c) => c.charCodeAt(0)));
  } catch {
    return null;
  }
}

function fromHex(text: string): string | null {
  const clean = text.replace(/[\s:]/g, "");
  if (!/^(?:[0-9a-fA-F]{2})+$/.test(clean)) return null;
  return bytesToText(clean.match(/../g)!.map((h) => parseInt(h, 16)));
}

function fromBinary(text: string): string | null {
  const parts = text.trim().split(/\s+/);
  if (!parts.every((p) => /^[01]{8}$/.test(p))) return null;
  return bytesToText(parts.map((p) => parseInt(p, 2)));
}

function reverse(text: string): string {
  return Array.from(text).reverse().join("");
}

// Her harfi "shift" kadar GERİ kaydırır (çözme yönü).
function caesar(text: string, shift: number): string {
  const s = ((shift % 26) + 26) % 26;
  return text.replace(/[A-Za-z]/g, (ch) => {
    const base = ch <= "Z" ? 65 : 97;
    return String.fromCharCode(base + ((ch.charCodeAt(0) - base - s + 26) % 26));
  });
}

// A↔Z, B↔Y ...
function atbash(text: string): string {
  return text.replace(/[A-Za-z]/g, (ch) => {
    const base = ch <= "Z" ? 65 : 97;
    return String.fromCharCode(base + 25 - (ch.charCodeAt(0) - base));
  });
}

function run(op: OpId, input: string, shift: number): string | null {
  switch (op) {
    case "base64":
      return fromBase64(input);
    case "hex":
      return fromHex(input);
    case "binary":
      return fromBinary(input);
    case "reverse":
      return reverse(input);
    case "caesar":
      return caesar(input, shift);
    case "atbash":
      return atbash(input);
  }
}

/* ---------- Bileşen ---------- */

export default function CipherTool() {
  const [input, setInput] = useState("");
  const [op, setOp] = useState<OpId>(OPS[0].id);
  const [shift, setShift] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const onRun = () => {
    if (!input.trim()) {
      setError("Paste some text first.");
      return;
    }
    let n = 0;
    if (op === "caesar") {
      n = Number(shift);
      if (shift.trim() === "" || !Number.isInteger(n)) {
        setError("Enter a whole number for the shift.");
        return;
      }
    }
    const result = run(op, input, n);
    if (result === null) {
      setOutput("");
      setError("This operation doesn't fit this input.");
      return;
    }
    setOutput(result);
    setError(null);
  };

  const useOutput = () => {
    setInput(output);
    setOutput("");
    setError(null);
  };

  const onClear = () => {
    setInput("");
    setOutput("");
    setShift("");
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
        <label className={styles.label} htmlFor="cipher-op">
          Operation
        </label>
        <select
          id="cipher-op"
          className={styles.select}
          value={op}
          onChange={(e) => {
            setOp(e.target.value as OpId);
            setError(null);
          }}
        >
          {OPS.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
        {op === "caesar" ? (
          <input
            className={styles.numberInput}
            type="number"
            inputMode="numeric"
            value={shift}
            onChange={(e) => setShift(e.target.value)}
            placeholder="shift"
            aria-label="Shift"
          />
        ) : null}
        <button type="button" className={styles.smallButton} onClick={onRun}>
          Run
        </button>
      </div>

      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}

      <p className={styles.label}>Output</p>
      <pre className={styles.output} aria-live="polite">
        {output || " "}
      </pre>

      <div className={styles.row}>
        <button type="button" className={styles.smallButton} onClick={useOutput} disabled={!output}>
          Output → Input
        </button>
        <button type="button" className={styles.smallButton} onClick={onClear}>
          Clear
        </button>
      </div>
    </div>
  );
}