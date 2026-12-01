import { useEffect, useState, type MouseEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LEVELS, LEVELS_START, PILL_BLUR } from "../config";
import LevelRail from "./LevelRail";
import Logo from "./Logo";
import styles from "./Header.module.css";

type Section = "mission" | "levels";

const STORAGE_KEY = "cybertrace-game"; // GameContext ile aynı anahtar

/* ---------- Kaydırma yardımcıları ---------- */

function scrollRange() {
  const main = document.querySelector("main");
  return main ? Math.max(0, main.offsetHeight - window.innerHeight) : 0;
}

function scrollProgress() {
  const main = document.querySelector("main");
  const range = scrollRange();
  if (!main || range === 0) return 0;
  return Math.min(1, Math.max(0, -main.getBoundingClientRect().top / range));
}

function scrollToProgress(p: number) {
  const main = document.querySelector("main");
  if (!main) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const top = main.getBoundingClientRect().top + window.scrollY + p * scrollRange();
  window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
}

// Seviyeler LEVELS_START'tan sona kadar eşit paylaşılıyor.
const LEVEL_SPAN = (1 - LEVELS_START) / LEVELS;
const levelCenter = (i: number) => LEVELS_START + LEVEL_SPAN * (i + 0.5);

function currentLevelIndex(p: number) {
  if (p < LEVELS_START) return -1;
  return Math.min(LEVELS - 1, Math.floor((p - LEVELS_START) / LEVEL_SPAN));
}

/* ---------- Kayıtlı oyun (bu tarayıcıda) ---------- */

function hasSavedGame(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const s = JSON.parse(raw) as { status?: string };
    return s.status === "playing" || s.status === "complete";
  } catch {
    return false;
  }
}

export default function Header({ revealed }: { revealed: boolean }) {
  const [section, setSection] = useState<Section>("mission");
  const [saved] = useState(hasSavedGame); // landing her açıldığında yeniden okunur
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setSection(scrollProgress() >= LEVELS_START ? "levels" : "mission");
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const goMission = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    scrollToProgress(0);
  };

  // Levels: ilk basışta Level 1; seviyelerdeyken her basışta bir sonraki seviye.
  const goLevels = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const current = currentLevelIndex(scrollProgress());
    const next = current < 0 ? 0 : (current + 1) % LEVELS;
    scrollToProgress(levelCenter(next));
  };

  // New game: kayıt varsa onay ister, kaydı siler, oyunu Level 1'den açar.
  const newGame = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (saved && !window.confirm("Start a new game? Your current progress will be lost.")) return;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // kayıt silinemezse oyun yine açılır
    }
    navigate("/play");
  };

  const linkClass = (s: Section) => `${styles.link} ${section === s ? styles.active : ""}`;

  return (
    <header className={`${styles.header} ${revealed ? styles.revealed : ""}`}>
      <a href="#mission" onClick={goMission} className={styles.logoLink} aria-label="CyberTrace">
        <Logo />
      </a>

      <LevelRail />

      <div className={styles.right}>
        <nav aria-label="Main" className={styles.pill}>
          <canvas data-blur={PILL_BLUR} className={styles.glass} aria-hidden="true" />
          <a
            href="#mission"
            onClick={goMission}
            className={linkClass("mission")}
            aria-current={section === "mission" ? "true" : undefined}
          >
            Mission
          </a>
          <a
            href="#levels"
            onClick={goLevels}
            className={linkClass("levels")}
            aria-current={section === "levels" ? "true" : undefined}
          >
            Levels
          </a>
          <a href="/play" onClick={newGame} className={styles.link}>
            New game
          </a>
          {saved ? (
            <Link to="/play" className={styles.link}>
              Continue
            </Link>
          ) : null}
        </nav>
      </div>
    </header>
  );
}