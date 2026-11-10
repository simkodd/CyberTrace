import { useEffect, useState } from "react";
import { useGame } from "./GameContext";
import Desktop from "./os/Desktop";
import Hud from "./os/Hud";
import MissionPanel from "./os/MissionPanel";
import Taskbar from "./os/Taskbar";
import Window from "./os/Window";
import { useWindows } from "./os/Usewindows";
import { appById, type AppId } from "./os/apps";
import FileExplorer from "./apps/FileExplorer";
import TextViewer from "./apps/TextViewer";
import CipherTool from "./apps/CipherTool";
import os from "./os/os.module.css";
import styles from "./GamePage.module.css";

/** /play: tarayıcıda çalışan sanal işletim sisteminin ana ekranı. */
export default function GamePage() {
  const { state, dispatch } = useGame();

  // Sayfa açılınca oyunu başlat; süre akmaya başlar.
  useEffect(() => {
    if (state.status === "idle") dispatch({ type: "START" });
  }, [state.status, dispatch]);

  // Açık pencereler: Desktop, Taskbar ve pencereler aynı listeyi kullanır.
  const win = useWindows();
  const openApp = (id: AppId) => win.open(id, appById(id).title);
  const openApps = win.windows.map((w) => w.id as AppId);

  // Text Viewer'da açık olan dosya (File Explorer'dan seçilir).
  const [openFile, setOpenFile] = useState<string | null>(null);
  const openFileInViewer = (name: string) => {
    setOpenFile(name);
    openApp("viewer");
  };

  // Her pencerenin içinde hangi uygulamanın görüneceği.
  const renderApp = (id: AppId) => {
    switch (id) {
      case "files":
        return <FileExplorer onOpenFile={openFileInViewer} />;
      case "viewer":
        return <TextViewer fileName={openFile} />;
      case "cipher":
        return <CipherTool />;
      default:
        return <p>{appById(id).title} — coming soon.</p>;
    }
  };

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
            {renderApp(w.id as AppId)}
          </Window>
        ))}

        <MissionPanel />
      </main>

      <Taskbar openApps={openApps} activeId={win.activeId as AppId | null} onSelect={win.focus} />
    </div>
  );
}