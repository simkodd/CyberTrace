import { useState } from "react";
import { useLevelRunner } from "../engine/levelRunner";
import styles from "./tools.module.css";

type Props = { fileName: string | null };

/** Seçilen dosyanın içeriğini gösterir. */
export default function TextViewer({ fileName }: Props) {
  const { level } = useLevelRunner();
  const [copied, setCopied] = useState(false);
  const file = level?.files.find((f) => f.name === fileName);

  if (!file) {
    return <p className={styles.empty}>Open a file from File Explorer.</p>;
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(file.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className={styles.tool}>
      <div className={styles.toolbar}>
        <span className={styles.path}>{file.name}</span>
        <button type="button" className={styles.smallButton} onClick={copy}>
          {copied ? "Copied" : "Copy text"}
        </button>
      </div>
      <pre className={styles.textContent}>{file.content}</pre>
    </div>
  );
}