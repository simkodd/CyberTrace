import { useEffect, useState } from "react";
import { LAST_LEVEL, useGame } from "./GameContext";
import Desktop from "./os/Desktop";
import Hud from "./os/Hud";
import MissionPanel from "./os/MissionPanel";
import NarrowNotice from "./os/NarrowNotice";
import Taskbar from "./os/Taskbar";
import Window from "./os/Window";
import { useWindows } from "./os/Usewindows";
import { appById, type AppId } from "./os/apps";
import FileExplorer from "./apps/FileExplorer";
import TextViewer from "./apps/TextViewer";
import LogViewer from "./apps/LogViewer";
import PacketViewer from "./apps/PacketViewer";
import WebBrowser from "./apps/WebBrowser";
import NetworkMap from "./apps/NetworkMap";
import CipherTool from "./apps/CipherTool";
import MailClient, { type Email } from "./apps/MailClient";
import KeywordSubmit from "./apps/KeywordSubmit";
import LevelComplete, { type ScoreBreakdown } from "./apps/LevelComplete";
import MissionComplete from "./apps/MissionComplete";
import { calculateScore, checkKeyword, getLevel } from "./engine/levelRunner";
import os from "./os/os.module.css";
import styles from "./GamePage.module.css";

// Ekran 1024 px'ten dar mı? Pencere boyutu değişince güncellenir.
const NARROW_QUERY = "(max-width: 1023px)";
function useIsNarrow() {
  const [narrow, setNarrow] = useState(() => window.matchMedia(NARROW_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(NARROW_QUERY);
    const onChange = () => setNarrow(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return narrow;
}

/** /play: tarayıcıda çalışan sanal işletim sisteminin ana ekranı. */
export default function GamePage() {
  const { state, dispatch } = useGame();
  const level = getLevel(state.currentLevel);
  const narrow = useIsNarrow();

  // Sayfa açılınca oyunu başlat; süre akmaya başlar.
  useEffect(() => {
    if (!narrow && state.status === "idle") dispatch({ type: "START" });
  }, [narrow, state.status, dispatch]);

  // Açık pencereler: Desktop, Taskbar ve pencereler aynı listeyi kullanır.
  const win = useWindows();
  const openApp = (id: AppId) => win.open(id, appById(id).title);
  const openApps = win.windows.map((w) => w.id as AppId);

  // Text Viewer'da ve Log Viewer'da açık olan dosyalar (File Explorer'dan seçilir).
  const [openFile, setOpenFile] = useState<string | null>(null);
  const [openLog, setOpenLog] = useState<string | null>(null);

  // .log dosyaları, bu seviyede Log Viewer varsa orada; diğerleri Text Viewer'da açılır.
  const openFileInViewer = (name: string) => {
    if (name.endsWith(".log") && level?.apps.includes("LogViewer")) {
      setOpenLog(name);
      openApp("logs");
      return;
    }
    setOpenFile(name);
    openApp("viewer");
  };

  // Doğru cevaptan sonra gösterilen puan dökümü (null = ekran kapalı).
  const [completed, setCompleted] = useState<ScoreBreakdown | null>(null);
  // Oyunu baştan başlat: açık pencereleri kapat, ekranları temizle, durumu sıfırla.
  // RESET oyunu "idle" yapar; yukarıdaki effect hemen START gönderir.
  const restartGame = () => {
    win.windows.forEach((w) => win.close(w.id));
    setCompleted(null);
    setOpenFile(null);
    setOpenLog(null);
    dispatch({ type: "RESET" });
  };
  // Her pencerenin içinde hangi uygulamanın görüneceği.
  const renderApp = (id: AppId) => {
    switch (id) {
      case "files":
        return <FileExplorer onOpenFile={openFileInViewer} />;
      case "viewer":
        return <TextViewer fileName={openFile} />;
      case "logs":
        return <LogViewer key={level?.id} selected={openLog} onSelect={setOpenLog} />;
      case "packets":
        return <PacketViewer key={level?.id} />;
      case "browser":
        return <WebBrowser key={level?.id} site={level?.site} />;
      case "cipher":
        return <CipherTool />;
              case "map":
        return <NetworkMap key={level?.id} />;
      case "mail":
        return <MailClient key={level?.id} emails={(level?.emails ?? []) as Email[]} />;
      case "keyword":
        if (!level) return <p>No keyword needed yet.</p>;
        return (
          <KeywordSubmit
            key={level.id}
            check={(value) => checkKeyword(level, value)}
            onWrong={() => dispatch({ type: "WRONG_ANSWER" })}
            onCorrect={() => {
              // Puanı şimdi dondur, seviyeyi "Next level"a basınca bitir.
              setCompleted({
                ...calculateScore(state),
                hintsUsed: state.hintsUsed,
                wrongAnswers: state.wrongAnswers,
                timeElapsed: state.timeElapsed,
              });
              win.close("keyword");
            }}
          />
        );
      default:
        return <p>{appById(id).title} — coming soon.</p>;
    }
  };

  if (narrow)
    return (
      <div className={styles.screen}>
        <NarrowNotice />
      </div>
    );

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

        <MissionPanel onSubmitClick={() => openApp("keyword")} />
      </main>

           <Taskbar
        openApps={openApps}
        activeId={win.activeId as AppId | null}
        onSelect={win.focus}
        onRestart={restartGame}
      />

      {/* Seviye sonu: puan dökümü */}
      {completed ? (
        <LevelComplete
          level={state.currentLevel}
          title={level?.title ?? ""}
          breakdown={completed}
          isLast={state.currentLevel >= LAST_LEVEL}
          onNext={() => {
            dispatch({ type: "COMPLETE_LEVEL", points: completed.total, time: completed.timeElapsed });
            setCompleted(null);
          }}
        />
      ) : null}

      {/* Oyun sonu: 5 seviyenin dökümü, Play again */}
      {state.status === "complete" && !completed ? (
               <MissionComplete onPlayAgain={restartGame} />
      ) : null}
    </div>
  );
}