import { useEffect } from "react";
import { useGame } from "./GameContext";
import Desktop from "./os/Desktop";
import Hud from "./os/Hud";
import MissionPanel from "./os/MissionPanel";
import Taskbar from "./os/Taskbar";
import Window from "./os/Window";
import { useWindows } from "./os/Usewindows";
import type { AppId } from "./os/apps";
import os from "./os/os.module.css";
import styles from "./GamePage.module.css";

// Pencere başlıkları. apps.ts'te zaten bir başlık listesi varsa onu kullanın.
const TITLES: Record<string, string> = {
  FileExplorer: "File Explorer",
  TextViewer: "Text Viewer",
  CipherTool: "Cipher Tool",
  KeywordSubmit: "Keyword",
  MailClient: "Mail",
};

/** /play: tarayıcıda çalışan sanal işletim sisteminin ana ekranı. */
export default function GamePage() {
  const { state, dispatch } = useGame();

  // Sayfa açılınca oyunu başlat; süre akmaya başlar.
  useEffect(() => {
    if (state.status === "idle") dispatch({ type: "START" });
  }, [state.status, dispatch]);

  // Açık pencereler: Desktop, Taskbar ve pencereler aynı listeyi kullanır.
  const win = useWindows();
  const openApp = (id: AppId) => win.open(id, TITLES[id] ?? id);
  const openApps = win.windows.map((w) => w.id as AppId);

  return (
    <div className={styles.screen}>
      <header className={os.topbar}>
        <span className={os.title}>CyberTrace · Level {state.currentLevel}</span>
        <Hud />
      </header>

      <main className={styles.desktop} aria-label="CyberTrace desktop">
        <Desktop onOpen={openApp} />

        {win.windows.map((w) => (
          <Window
            key={w.id}
            win={w}
            active={w.id === win.activeId}
            onClose={win.close}
            onMinimize={win.minimize}
            onFocus={win.focus}
            onMove={win.move}
          >
            {/* 7 Kasım: uygulamaların gerçek içeriği buraya gelecek */}
            <p>{w.title} — coming soon.</p>
          </Window>
        ))}

        <MissionPanel />
      </main>

      <Taskbar
        openApps={openApps}
        activeId={win.activeId as AppId | null}
        onSelect={win.focus}
      />
    </div>
  );
}