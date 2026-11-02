import styles from "./Intro.module.css";

const READOUTS = [
  { label: "Session", value: "Encrypted" },
  { label: "Network", value: "Monitored" },
  { label: "Missions", value: "05 Armed" },
];

/** The opening screen: the emblem (Shield3D) above this title block. Scrolling leaves it for the levels. */
export default function Intro({ revealed }: { revealed: boolean }) {
  return (
    <section className={`${styles.intro} ${revealed ? styles.revealed : ""}`} data-intro>
      <div className={styles.frame} aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>

      <div className={styles.title}>
        <p className={styles.eyebrow}>Security operations training</p>
        <h1 className={styles.name}>
          Cyber<span>Trace</span>
        </h1>
        <p className={styles.tagline}>The attack is already underway. Find it first.</p>
      </div>

      <dl className={styles.readouts}>
        {READOUTS.map(({ label, value }) => (
          <div key={label} className={styles.readout}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <p className={styles.scroll}>
        <span>Scroll to enter</span>
        <i aria-hidden="true" />
      </p>
    </section>
  );
}
