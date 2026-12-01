import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { appById, type AppId } from "./apps";
import styles from "./os.module.css";

type Props = {
  openApps: AppId[];
  activeId: AppId | null;
  onSelect: (id: AppId) => void;
  onRestart: () => void;
};

function currentTime() {
  return new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
}

export default function Taskbar({ openApps, activeId, onSelect, onRestart }: Props) {
  const [clock, setClock] = useState(currentTime);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = window.setInterval(() => setClock(currentTime()), 10_000);
    return () => window.clearInterval(id);
  }, []);

  // Menü açıkken: dışarı tıklayınca ya da Esc'ye basınca kapansın.
  useEffect(() => {
    if (!menuOpen) return;
    const close = () => {
      setMenuOpen(false);
      setConfirming(false);
    };
    const onPointer = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const restart = () => {
    setMenuOpen(false);
    setConfirming(false);
    onRestart();
  };

  return (
    <footer className={styles.taskbar}>
      <div className={styles.taskbarLeft}>
        <div className={styles.menuWrap} ref={menuRef}>
          <button
            type="button"
            className={`${styles.tab} ${menuOpen ? styles.tabActive : ""}`}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => {
              setMenuOpen((o) => !o);
              setConfirming(false);
            }}
          >
            Menu
          </button>

          {menuOpen ? (
            <div className={styles.menu} role="menu">
              {confirming ? (
                <>
                  <p className={styles.menuNote}>Restart from Level 1? Your score and time will be reset.</p>
                  <button type="button" role="menuitem" className={styles.menuDanger} onClick={restart}>
                    Yes, restart
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className={styles.menuItem}
                    onClick={() => setConfirming(false)}
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    role="menuitem"
                    className={styles.menuItem}
                    onClick={() => setConfirming(true)}
                  >
                    Restart game
                  </button>
                  <Link to="/" role="menuitem" className={styles.menuItem}>
                    Back to home
                  </Link>
                </>
              )}
            </div>
          ) : null}
        </div>

        {openApps.map((id) => (
          <button
            key={id}
            type="button"
            className={`${styles.tab} ${id === activeId ? styles.tabActive : ""}`}
            aria-pressed={id === activeId}
            onClick={() => onSelect(id)}
          >
            {appById(id).title}
          </button>
        ))}
      </div>
      <time className={styles.clock}>{clock}</time>
    </footer>
  );
}