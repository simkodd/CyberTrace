import { useMemo, useState } from "react";
import { useLevelRunner } from "../engine/levelRunner";
import type { Packet } from "../engine/levelRunner";
import styles from "./tools.module.css";

type SortKey = "no" | "time" | "port" | "size";
type SortDir = "asc" | "desc";

const COLUMNS: { key: keyof Packet; label: string; sortable?: SortKey }[] = [
  { key: "no", label: "No", sortable: "no" },
  { key: "time", label: "Time", sortable: "time" },
  { key: "src", label: "Source" },
  { key: "dst", label: "Destination" },
  { key: "port", label: "Port", sortable: "port" },
  { key: "protocol", label: "Proto" },
  { key: "size", label: "Size", sortable: "size" },
  { key: "summary", label: "Summary" },
];

/** Ağ trafiği kaydı: filtrelenebilir, sıralanabilir tablo + seçilen paketin ayrıntısı. */
export default function PacketViewer() {
  const { level } = useLevelRunner();
  const packets = level?.packets ?? [];

  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("no");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [selectedNo, setSelectedNo] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const q = query.trim().toLocaleLowerCase("en-US");

  // Filtre: yazılan metni tüm sütunlarda arar. Sonra sıralar.
  const visible = useMemo(() => {
    const filtered = q
      ? packets.filter((p) =>
          [p.time, p.src, p.dst, p.port, p.protocol, p.size, p.summary]
            .join(" ")
            .toLocaleLowerCase("en-US")
            .includes(q),
        )
      : packets;
    const sign = sortDir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (av < bv) return -1 * sign;
      if (av > bv) return 1 * sign;
      return 0;
    });
  }, [packets, q, sortKey, sortDir]);

  const selected = packets.find((p) => p.no === selectedNo) ?? null;

  const onSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "size" ? "desc" : "asc"); // boyutta önce en büyük
    }
  };

  const copyPayload = async () => {
    if (!selected?.payload) return;
    try {
      await navigator.clipboard.writeText(selected.payload);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  if (packets.length === 0) {
    return <p className={styles.empty}>No captured traffic on this network.</p>;
  }

  return (
    <div className={styles.tool}>
      <input
        className={styles.searchInput}
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Filter (IP, port, protocol…)"
        aria-label="Filter packets"
        spellCheck={false}
        autoComplete="off"
      />
      <p className={styles.help} aria-live="polite">
        {visible.length} / {packets.length} packets
      </p>

      <div className={styles.packetBox}>
        <table className={styles.packetTable}>
          <thead>
            <tr>
              {COLUMNS.map((col) => (
                <th key={col.key} scope="col">
                  {col.sortable ? (
                    <button
                      type="button"
                      className={styles.sortButton}
                      onClick={() => onSort(col.sortable!)}
                      aria-label={`Sort by ${col.label}`}
                    >
                      {col.label}
                      {sortKey === col.sortable ? (sortDir === "asc" ? " ▲" : " ▼") : ""}
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((p) => (
              <tr
                key={p.no}
                className={p.no === selectedNo ? styles.packetSelected : undefined}
                onClick={() => setSelectedNo(p.no)}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter") setSelectedNo(p.no);
                }}
              >
                <td>{p.no}</td>
                <td>{p.time}</td>
                <td>{p.src}</td>
                <td>{p.dst}</td>
                <td>{p.port}</td>
                <td>
                  <span className={styles.protoTag}>{p.protocol}</span>
                </td>
                <td className={styles.num}>{p.size}</td>
                <td className={styles.summary}>{p.summary}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected ? (
        <div className={styles.packetDetail}>
          <div className={styles.toolbar}>
            <span className={styles.path}>Packet #{selected.no}</span>
            {selected.payload ? (
              <button type="button" className={styles.smallButton} onClick={copyPayload}>
                {copied ? "Copied" : "Copy payload"}
              </button>
            ) : null}
          </div>
          <pre className={styles.textContent}>
            {`Time:        ${selected.time}
Source:      ${selected.src}
Destination: ${selected.dst}:${selected.port}
Protocol:    ${selected.protocol}
Size:        ${selected.size} bytes
Summary:     ${selected.summary}`}
            {selected.payload ? `\n\nPayload:\n${selected.payload}` : ""}
          </pre>
        </div>
      ) : (
        <p className={styles.help}>Click a packet to see its details.</p>
      )}
    </div>
  );
}