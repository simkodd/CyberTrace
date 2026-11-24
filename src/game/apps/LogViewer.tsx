import { useMemo, useState } from "react";
import { useLevelRunner } from "../engine/levelRunner";
import styles from "./tools.module.css";

// Kullanıcının yazdığı metni düzenli ifadede güvenle kullanmak için özel karakterleri kaçırır.
function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Satırdaki eşleşen parçaları vurgular.
function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>;
  // Yakalayan grup sayesinde split, eşleşmeleri tek sıradaki (1, 3, 5…) parçalara koyar.
  const parts = text.split(new RegExp(`(${escapeRegExp(query)})`, "gi"));
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark key={i} className={styles.match}>
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

/** Seviyedeki .log dosyalarını satır numarasıyla gösterir; arama kutusuyla filtreler. */
type Props = {
  /** Gösterilecek log dosyasının adı (File Explorer'dan ya da listeden seçilir). */
  selected: string | null;
  onSelect: (name: string) => void;
};

export default function LogViewer({ selected, onSelect }: Props) {
  const { level } = useLevelRunner();
  const logs = (level?.files ?? []).filter((f) => f.name.endsWith(".log"));

  const [query, setQuery] = useState("");

  const file = logs.find((f) => f.name === selected) ?? logs[0];
  const q = query.trim();

  // Dosyanın tüm satırları (1'den başlayan satır numarasıyla).
  const lines = useMemo(
    () => (file ? file.content.split("\n").map((text, i) => ({ n: i + 1, text })) : []),
    [file],
  );

  // Aramaya uyan satırlar. Büyük/küçük harf duyarsız.
  const visible = useMemo(() => {
    if (!q) return lines;
    const needle = q.toLocaleLowerCase("en-US");
    return lines.filter((l) => l.text.toLocaleLowerCase("en-US").includes(needle));
  }, [lines, q]);

  if (!file) {
    return <p className={styles.empty}>No log files on this server.</p>;
  }

  return (
    <div className={styles.tool}>
      <div className={styles.row}>
        <select
          className={styles.select}
          value={file.name}
          onChange={(e) => onSelect(e.target.value)}
                    aria-label="Log file"
        >
          {logs.map((f) => (
            <option key={f.name} value={f.name}>
              {f.name}
            </option>
          ))}
        </select>
        <input
          className={styles.searchInput}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search…"
          aria-label="Search logs"
          spellCheck={false}
          autoComplete="off"
        />
      </div>

      <p className={styles.help} aria-live="polite">
        {visible.length} / {lines.length} lines
      </p>

      <div className={styles.logBox} role="log">
        {visible.length === 0 ? (
          <p className={styles.empty}>No lines match “{q}”.</p>
        ) : (
          visible.map((line) => (
            <div key={line.n} className={styles.logLine}>
              <span className={styles.lineNo}>{line.n}</span>
              <span className={styles.lineText}>
                <Highlight text={line.text} query={q} />
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}