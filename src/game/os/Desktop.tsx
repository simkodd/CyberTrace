import { useLevelRunner } from "../engine/levelRunner";
import { APPS, type AppId } from "./apps";
import styles from "./os.module.css";

type Props = { onOpen: (id: AppId) => void };

/** Masaüstü ikonları: çift tıkla (ya da seçip Enter) aç. Seviyede olmayan uygulamalar kilitli. */
export default function Desktop({ onOpen }: Props) {
  const { level } = useLevelRunner();

  return (
    <ul className={styles.icons} aria-label="Desktop">
      {APPS.map((app) => {
        const locked = !level?.apps.includes(app.component);
        return (
          <li key={app.id}>
            <button
              type="button"
              className={styles.icon}
              disabled={locked}
              title={locked ? "Not available in this level" : `Open ${app.title}`}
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