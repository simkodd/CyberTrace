import { PILL_BLUR } from "../config";
import LevelRail from "./LevelRail";
import Logo from "./Logo";
import styles from "./Header.module.css";

function MenuIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className={styles.icon}>
      <rect x="0" y="0" width="5" height="5" rx="1.4" />
      <rect x="7" y="0" width="5" height="5" rx="1.4" />
      <rect x="0" y="7" width="5" height="5" rx="1.4" />
      <rect x="7" y="7" width="5" height="5" rx="1.4" />
    </svg>
  );
}

export default function Header({ revealed }: { revealed: boolean }) {
  return (
    <header className={`${styles.header} ${revealed ? styles.revealed : ""}`}>
      <a href="#" className={styles.logoLink} aria-label="CyberTrace">
        <Logo />
      </a>

      <LevelRail />

      <div className={styles.right}>
        <nav aria-label="Main" className={styles.pill}>
          <canvas data-blur={PILL_BLUR} className={styles.glass} aria-hidden="true" />
          <a href="#mission" className={`${styles.link} ${styles.active}`} aria-current="page">
            Mission
          </a>
          <a href="#levels" className={styles.link}>
            Levels
          </a>
          <a href="#play" className={styles.link}>
            Play
          </a>
        </nav>
        <div className={styles.menu}>
          <button type="button" className={styles.menuLabel}>
            Menu
          </button>
          <button type="button" className={styles.menuRound} aria-label="Open menu">
            <MenuIcon />
          </button>
        </div>
      </div>
    </header>
  );
}
