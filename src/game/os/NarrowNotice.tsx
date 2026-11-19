import { Link } from "react-router-dom";
import styles from "./os.module.css";

/** 1024 px'ten dar ekranlarda oyun yerine gösterilir. */
export default function NarrowNotice() {
  return (
    <div className={styles.narrow} role="alert">
      <p className={styles.eyebrow}>CyberTrace</p>
      <h1 className={styles.narrowTitle}>This game is built for desktop</h1>
      <p className={styles.missionText}>
        Open this page on a computer, or make your browser window at least 1024 px wide.
      </p>
      <Link to="/" className={styles.narrowLink}>
        Back to home
      </Link>
    </div>
  );
}