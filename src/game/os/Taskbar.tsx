import { useEffect, useState } from "react";
import { appById, type AppId } from "./apps";
import styles from "./os.module.css";

type Props = {
  openApps: AppId[];
  activeId: AppId | null;
  onSelect: (id: AppId) => void;
};

function currentTime() {
  return new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
}

export default function Taskbar({ openApps, activeId, onSelect }: Props) {
  const [clock, setClock] = useState(currentTime);

  useEffect(() => {
    const id = window.setInterval(() => setClock(currentTime()), 10_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <footer className={styles.taskbar}>
      <div className={styles.taskbarLeft}>
        <button type="button" className={styles.tab}>
          Menu
        </button>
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