import { useState, type MouseEvent } from "react";
import styles from "./MailClient.module.css";

/** Bir e-posta. Alan adları docs/levels.md'deki şemayla aynı. */
export type Email = {
  id: string;
  from: string; // "IT Support <it-support@corp-examp1e.test>"
  subject: string;
  date: string; // "2026-11-02 09:14"
  body: string;
  link?: { text: string; href: string }; // text: görünen adres, href: gerçek adres
  headers?: string;
  // isPhishing ve clues oyuncuya gösterilmez; burada kullanılmıyor.
};

type Props = { emails: Email[] };

// "Ad <adres>" biçimini ikiye ayır. Oyuncu adresi görebilsin diye ikisi de gösterilir.
function splitFrom(from: string) {
  const m = from.match(/^(.*?)\s*<([^>]+)>$/);
  return m ? { name: m[1] || m[2], address: m[2] } : { name: from, address: from };
}

export default function MailClient({ emails }: Props) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [readIds, setReadIds] = useState<string[]>([]);
  const [showHeaders, setShowHeaders] = useState(false);
  const [hoverHref, setHoverHref] = useState<string | null>(null);
  const [blocked, setBlocked] = useState(false);

  const open = emails.find((e) => e.id === openId) ?? null;

  function openEmail(id: string) {
    setOpenId(id);
    setShowHeaders(false);
    setBlocked(false);
    setReadIds((ids) => (ids.includes(id) ? ids : [...ids, id]));
  }

  function back() {
    setOpenId(null);
    setHoverHref(null);
  }

  // Simülasyonda bağlantılar hiçbir yere gitmez.
  function handleLinkClick(e: MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    setBlocked(true);
  }

  /* ---------------- Gelen kutusu ---------------- */
  if (!open) {
    const unread = emails.filter((e) => !readIds.includes(e.id)).length;
    return (
      <div className={styles.client}>
        <div className={styles.toolbar}>
          <span className={styles.toolbarTitle}>Inbox</span>
          <span className={styles.count}>{unread} unread</span>
        </div>
        {emails.length === 0 ? (
          <p className={styles.empty}>No messages.</p>
        ) : (
          <ul className={styles.list}>
            {emails.map((e) => {
              const { name } = splitFrom(e.from);
              const isUnread = !readIds.includes(e.id);
              return (
                <li key={e.id}>
                  <button
                    type="button"
                    className={`${styles.row} ${isUnread ? styles.unread : ""}`}
                    onClick={() => openEmail(e.id)}
                  >
                    <span className={styles.dot} aria-hidden="true" />
                    <span className={styles.rowFrom}>{name}</span>
                    <span className={styles.rowSubject}>{e.subject}</span>
                    <span className={styles.rowDate}>{e.date.slice(5, 10)}</span>
                    {isUnread && <span className={styles.srOnly}> (unread)</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    );
  }

  /* ---------------- Okuma paneli ---------------- */
  const { name, address } = splitFrom(open.from);

  return (
    <div className={styles.client}>
      <div className={styles.toolbar}>
        <button type="button" className={styles.back} onClick={back}>
          ← Inbox
        </button>
        {open.headers && (
          <button
            type="button"
            className={styles.headersBtn}
            aria-pressed={showHeaders}
            onClick={() => setShowHeaders((v) => !v)}
          >
            {showHeaders ? "Hide headers" : "Show headers"}
          </button>
        )}
      </div>

      <article className={styles.reader}>
        <h3 className={styles.subject}>{open.subject}</h3>
        <div className={styles.meta}>
          <span className={styles.metaName}>{name}</span>
          <span className={styles.metaAddress}>&lt;{address}&gt;</span>
          <span className={styles.metaDate}>{open.date}</span>
        </div>

        {showHeaders && open.headers && <pre className={styles.headers}>{open.headers}</pre>}

        <p className={styles.body}>{open.body}</p>

        {open.link && (
          <a
            href={open.link.href}
            className={styles.link}
            onClick={handleLinkClick}
            onMouseEnter={() => setHoverHref(open.link!.href)}
            onMouseLeave={() => setHoverHref(null)}
            onFocus={() => setHoverHref(open.link!.href)}
            onBlur={() => setHoverHref(null)}
          >
            {open.link.text}
          </a>
        )}

        {blocked && (
          <p className={styles.blocked} role="status">
            Links are disabled in this simulation. Check where it really goes first.
          </p>
        )}
      </article>

      {/* Tarayıcıların sol alt köşesindeki gibi: bağlantının gerçek adresi */}
      <div className={styles.statusBar} aria-live="polite">
        {hoverHref ? (
          <>
            <span className={styles.statusLabel}>Link goes to:</span> {hoverHref}
          </>
        ) : (
          <span className={styles.statusHint}>Hover over a link to see where it really goes.</span>
        )}
      </div>
    </div>
  );
}