import { useEffect, useState, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import { LEVELS, LEVELS_START, PILL_BLUR } from "../config";
import LevelRail from "./LevelRail";
import Logo from "./Logo";
import styles from "./Header.module.css";

type Section = "mission" | "levels";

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

// Landing sayfasının kaydırılabilir yüksekliği (piksel)
function scrollRange() {
  const main = document.querySelector("main");
  return main ? Math.max(0, main.offsetHeight - window.innerHeight) : 0;
}

// 0 (en üst) ile 1 (en alt) arası ilerleme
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

export default function Header({ revealed }: { revealed: boolean }) {
  const [section, setSection] = useState<Section>("mission");

  useEffect(() => {
    const onScroll = () => setSection(scrollProgress() >= LEVELS_START ? "levels" : "mission");
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (target: Section) => (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
        // Levels: "Five levels. One way out." yazısının tamamen göründüğü nokta
        // Levels: Level 1'in ortası. Seviyeler LEVELS_START'tan sona kadar eşit paylaşılıyor.
    const levelSpan = (1 - LEVELS_START) / LEVELS;
    const levelsAt = LEVELS_START + levelSpan * 0.5;
    scrollToProgress(target === "mission" ? 0 : levelsAt);
  };

  const linkClass = (s: Section) => `${styles.link} ${section === s ? styles.active : ""}`;

  return (
    <header className={`${styles.header} ${revealed ? styles.revealed : ""}`}>
      <a href="#mission" onClick={go("mission")} className={styles.logoLink} aria-label="CyberTrace">
        <Logo />
      </a>

      <LevelRail />

      <div className={styles.right}>
        <nav aria-label="Main" className={styles.pill}>
          <canvas data-blur={PILL_BLUR} className={styles.glass} aria-hidden="true" />
          <a
            href="#mission"
            onClick={go("mission")}
            className={linkClass("mission")}
            aria-current={section === "mission" ? "true" : undefined}
          >
            Mission
          </a>
          <a
            href="#levels"
            onClick={go("levels")}
            className={linkClass("levels")}
            aria-current={section === "levels" ? "true" : undefined}
          >
            Levels
          </a>
          <Link to="/play" className={styles.link}>
            Play
          </Link>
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