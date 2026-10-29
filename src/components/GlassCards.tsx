import { CARD_BLUR } from "../config";
import styles from "./GlassCards.module.css";

const CARDS = [
  {
    title: "Hunt for Clues",
    text: "Analyze fake emails and system logs like a detective and trace the attack.",
    side: "left",
  },
  {
    title: "Crack the Keyword",
    text: "Solve security puzzles to find the hidden word and unlock the next level.",
    side: "right",
  },
] as const;

export default function GlassCards() {
  return (
    <div className={styles.cards} data-cards>
      {CARDS.map((card) => (
        <article key={card.title} className={`${styles.card} ${styles[card.side]}`}>
          <canvas data-blur={CARD_BLUR} className={styles.glass} aria-hidden="true" />
          <div className={styles.body}>
            <h3 className={styles.title}>{card.title}</h3>
            <p className={styles.text}>{card.text}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
