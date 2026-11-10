import { useEffect, useState } from "react";
import { useGame } from "./GameContext";
import Desktop from "./os/Desktop";
import Hud from "./os/Hud";
import MissionPanel from "./os/MissionPanel";
import Taskbar from "./os/Taskbar";
import type { AppId } from "./os/apps";
import os from "./os/os.module.css";
import styles from "./GamePage.module.css";

/** /play: tarayıcıda çalışan sanal işletim sisteminin ana ekranı. */
export default function GamePage() {
  const { state, dispatch } = useGame();

  // Sayfa açılınca oyunu başlat; süre akmaya başlar.
  useEffect(() => {
    if (state.status === "idle") dispatch({ type: "START" });
  }, [state.status, dispatch]);

  // Geçici: Somia'nın useWindows hook'u gelince bununla değiştirilecek.
  const [openApps, setOpenApps] = useState<AppId[]>([]);
  const [activeId, setActiveId] = useState<AppId | null>(null);
  const openApp = (id: AppId) => {
    setOpenApps((list) => (list.includes(id) ? list : [...list, id]));
    setActiveId(id);
  };

  return (
    <div className={styles.screen}>
      <header className={os.topbar}>
        <span className={os.title}>CyberTrace · Level {state.currentLevel}</span>
        <Hud />
      </header>

      <main className={styles.desktop} aria-label="CyberTrace desktop">
        <Desktop onOpen={openApp} />
        {/* Somia: Window bileşenleri buraya */}
        <MissionPanel />
      </main>

      <Taskbar openApps={openApps} activeId={activeId} onSelect={setActiveId} />
    </div>
  );
}