import { useRef, type PointerEvent, type ReactNode } from "react";
import type { WindowState } from "./Usewindows";
import styles from "./Window.module.css";

type Props = {
  win: WindowState;
  active: boolean;
  onClose: (id: string) => void;
  onMinimize: (id: string) => void;
  onFocus: (id: string) => void;
  onMove: (id: string, x: number, y: number) => void;
  children: ReactNode;
};

const TITLE_BAR_HEIGHT = 36;

export default function Window({ win, active, onClose, onMinimize, onFocus, onMove, children }: Props) {
  // Sürükleme başladığında farenin pencere köşesine olan uzaklığı.
  const drag = useRef<{ dx: number; dy: number } | null>(null);

  if (win.minimized) return null;

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    // Butonlara basınca sürükleme başlamasın.
    if ((e.target as HTMLElement).closest("button")) return;
    if (e.button !== 0) return; // sadece sol tık
    onFocus(win.id);
    drag.current = { dx: e.clientX - win.x, dy: e.clientY - win.y };
    // Fare pencerenin dışına hızlı çıksa bile hareketleri yakalamaya devam et.
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    const maxX = window.innerWidth - 120; // en az 120px görünür kalsın
    const maxY = window.innerHeight - TITLE_BAR_HEIGHT;
    const x = Math.min(Math.max(e.clientX - drag.current.dx, -200), maxX);
    const y = Math.min(Math.max(e.clientY - drag.current.dy, 0), maxY);
    onMove(win.id, x, y);
  }

  function handlePointerUp(e: PointerEvent<HTMLDivElement>) {
    drag.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  }

  return (
    <section
      className={`${styles.window} ${active ? styles.active : ""}`}
      style={{
        left: win.x,
        top: win.y,
        zIndex: win.z,
        // Pencere masaüstünün altından taşmasın; fazlası içeride kaydırılır.
        maxHeight: `calc(100% - ${Math.max(0, win.y) + 16}px)`,
      }}      role="dialog"
      aria-label={win.title}
      onPointerDown={() => onFocus(win.id)}
    >
      <div
        className={styles.titleBar}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <span className={styles.title}>{win.title}</span>
        <div className={styles.controls}>
          <button type="button" className={styles.control} aria-label={`Minimize ${win.title}`} onClick={() => onMinimize(win.id)}>
            –
          </button>
          <button type="button" className={`${styles.control} ${styles.close}`} aria-label={`Close ${win.title}`} onClick={() => onClose(win.id)}>
            ×
          </button>
        </div>
      </div>
      <div className={styles.body}>{children}</div>
    </section>
  );
}