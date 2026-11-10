import { useGame } from "../GameContext";
import { APPS, type AppId } from "./apps";
import styles from "./os.module.css";

type Props = { onOpen: (id: AppId) => void };

/** Masaüstü ikonları: çift tıkla (ya da seçip Enter) aç. */
export default function Desktop({ onOpen }: Props) {
  const { state } = useGame();
  return (
    <ul className={styles.icons} aria-label="Desktop">
      {APPS.map((app) => {
        const locked = state.currentLevel < app.unlockLevel;
        return (
          <li key={app.id}>
            <button
              type="button"
              className={styles.icon}
              disabled={locked}
              title={locked ? `Unlocks at level ${app.unlockLevel}` : `Open ${app.title}`}
              onDoubleClick={() => onOpen(app.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter") onOpen(app.id);
              }}
            >
              <span className={styles.iconTile} aria-hidden="true">
                {app.glyph}
              </span>
              <span className={styles.iconLabel}>{locked ? `${app.label} (locked)` : app.label}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}