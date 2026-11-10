import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import styles from "./CopyState.module.css";

type Props = {
  id: "hero" | "mid" | "final";
  line1: string;
  line2: string;
  text: string;
  button?: { label: string; href: string; cursorLabel?: string };
};

function Words({ text, start }: { text: string; start: number }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <span key={i}>
          <span data-word className={styles.word} style={{ "--i": start + i } as CSSProperties}>
            {w}
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </>
  );
}

/** One block of copy: a two-line headline plus a paragraph (and, in the hero, the button). */
export default function CopyState({ id, line1, line2, text, button }: Props) {
    const n1 = line1.split(" ").length;
  const classes = [styles.block, styles[id]].join(" ");
  return (
    <section className={classes} data-copy={id} id={id === "hero" ? "mission" : id === "final" ? "levels" : undefined}>
      <h2 className={styles.headline}>
        <span className={`trim sans ${styles.line1}`}>
          <Words text={line1} start={0} />
        </span>
        <span className={`trim mono ${styles.line2}`}>
          <Words text={line2} start={n1} />
        </span>
      </h2>
      <div data-detail className={styles.detail}>
        <p className={styles.text}>{text}</p>
       {button ? (
  button.href.startsWith("/") ? (
    <Link to={button.href} className={styles.button} data-cursor-label={button.cursorLabel}>
      {button.label}
    </Link>
  ) : (
    <a href={button.href} className={styles.button} data-cursor-label={button.cursorLabel}>
      {button.label}
    </a>
  )
) : null}
      </div>
    </section>
  );
}
