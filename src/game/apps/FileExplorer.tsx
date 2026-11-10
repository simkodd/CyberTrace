import { useState } from "react";
import { useLevelRunner } from "../engine/levelRunner";
import styles from "./tools.module.css";

type Props = { onOpenFile: (name: string) => void };

/** Seviyenin dosyalarını listeler. Çift tık (ya da Enter) → Text Viewer'da aç. */
export default function FileExplorer({ onOpenFile }: Props) {
  const { level } = useLevelRunner();
  const [selected, setSelected] = useState<string | null>(null);
  const files = level?.files ?? [];

  if (files.length === 0) {
    return <p className={styles.empty}>No files on this server.</p>;
  }

  return (
    <div className={styles.tool}>
      <p className={styles.path}>/srv01/evidence</p>
      <ul className={styles.fileList}>
        {files.map((file) => (
          <li key={file.name}>
            <button
              type="button"
              className={`${styles.fileRow} ${selected === file.name ? styles.fileRowSelected : ""}`}
              onClick={() => setSelected(file.name)}
              onDoubleClick={() => onOpenFile(file.name)}
              onKeyDown={(e) => {
                if (e.key === "Enter") onOpenFile(file.name);
              }}
            >
              <span className={styles.fileIcon} aria-hidden="true">
                ▤
              </span>
              <span className={styles.fileName}>{file.name}</span>
              <span className={styles.fileSize}>{file.content.length} B</span>
            </button>
          </li>
        ))}
      </ul>
      <p className={styles.help}>Double-click a file to open it in Text Viewer.</p>
    </div>
  );
}