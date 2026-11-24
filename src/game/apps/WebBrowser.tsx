import { useState, type FormEvent } from "react";
import type { LevelSite, SitePage } from "../engine/levelRunner";
import styles from "./WebBrowser.module.css";

type Props = { site?: LevelSite };

/* ------------------------------------------------------------------ */
/* Yardımcılar                                                          */
/* ------------------------------------------------------------------ */

// "https://Portal.corp.example.com/docs?id=1007/" → "portal.corp.example.com/docs?id=1007"
export function normalizeUrl(input: string): string {
  return input
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "")
    .toLowerCase();
}

// Sayfanın kaynak kodu yoksa başlık ve paragraflardan basit bir HTML üret.
function buildSource(page: SitePage): string {
  const lines = [
    "<!DOCTYPE html>",
    "<html>",
    `<head><title>${page.title}</title></head>`,
    "<body>",
    `  <h1>${page.title}</h1>`,
    ...page.body.map((p) => `  <p>${p}</p>`),
    "</body>",
    "</html>",
  ];
  return lines.join("\n");
}

function notFound(url: string): SitePage {
  return {
    title: "404 · Not Found",
    body: [`The page ${url} does not exist on this server.`],
  };
}

const DOWNLOAD_BLOCKED: SitePage = {
  title: "Download blocked",
  body: ["Downloads are disabled in this simulation."],
};

/* ------------------------------------------------------------------ */
/* Bileşen                                                              */
/* ------------------------------------------------------------------ */

export default function WebBrowser({ site }: Props) {
  const home = site ? normalizeUrl(site.home) : "";
  // Geçmiş: ziyaret edilen adresler ve şu an hangisinde olduğumuz.
  const [history, setHistory] = useState<string[]>(home ? [home] : []);
  const [index, setIndex] = useState(0);
  const [address, setAddress] = useState(home ? `https://${home}` : "");
  const [showSource, setShowSource] = useState(false);

  if (!site) {
    return <p className={styles.empty}>No network connection in this level.</p>;
  }

  const current = history[index] ?? home;
  const isNotFound = !site.pages[current] && !current.includes("/download");
  const page: SitePage =
    site.pages[current] ?? (current.includes("/download") ? DOWNLOAD_BLOCKED : notFound(current));

  function go(url: string) {
    const target = normalizeUrl(url);
    if (!target) return;
    // İleri geçmişini at, yeni adresi ekle.
    const next = [...history.slice(0, index + 1), target];
    setHistory(next);
    setIndex(next.length - 1);
    setAddress(`https://${target}`);
    setShowSource(false);
  }

  function step(delta: number) {
    const i = index + delta;
    if (i < 0 || i >= history.length) return;
    setIndex(i);
    setAddress(`https://${history[i]}`);
    setShowSource(false);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    go(address);
  }

  return (
    <div className={styles.browser}>
      {/* Araç çubuğu */}
      <form className={styles.toolbar} onSubmit={handleSubmit}>
        <button type="button" className={styles.navBtn} onClick={() => step(-1)} disabled={index === 0} aria-label="Back">
          ←
        </button>
        <button
          type="button"
          className={styles.navBtn}
          onClick={() => step(1)}
          disabled={index >= history.length - 1}
          aria-label="Forward"
        >
          →
        </button>
        <button type="button" className={styles.navBtn} onClick={() => go(home)} aria-label="Home">
          ⌂
        </button>
        <input
          className={styles.address}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          onFocus={(e) => e.target.select()}
          aria-label="Address"
          spellCheck={false}
          autoComplete="off"
        />
        <button type="submit" className={styles.goBtn}>
          Go
        </button>
      </form>

      <div className={styles.subbar}>
        <span className={styles.status}>{isNotFound ? "404" : "200 OK"}</span>
        <button
          type="button"
          className={styles.sourceBtn}
          aria-pressed={showSource}
          onClick={() => setShowSource((v) => !v)}
        >
          {showSource ? "View page" : "View source"}
        </button>
      </div>

      {/* Sayfa ya da kaynak kodu. Metin olarak gösterilir; HTML çalıştırılmaz. */}
      {showSource ? (
        <pre className={styles.source}>{page.source ?? buildSource(page)}</pre>
      ) : (
        <article className={`${styles.page} ${isNotFound ? styles.page404 : ""}`}>
          <h1 className={styles.pageTitle}>{page.title}</h1>
          {page.body.map((p, i) => (
            <p key={i} className={styles.pageText}>
              {p}
            </p>
          ))}
        </article>
      )}
    </div>
  );
}