import styles from "./GamePage.module.css";

/** /play: tarayıcıda çalışan sanal işletim sisteminin ana ekranı. */
export default function GamePage() {
  return (
    <div className={styles.screen}>
      {/* 5 Kasım: TopBar + Hud buraya */}
      <main className={styles.desktop} aria-label="CyberTrace desktop">
        {/* 5 Kasım: Desktop ikonları, pencereler, MissionPanel buraya */}
      </main>
      {/* 5 Kasım: Taskbar buraya */}
    </div>
  );
}