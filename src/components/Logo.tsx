import styles from "./Logo.module.css";

/** CyberTrace logo: the team's shield mark + wordmark. Swap /brand/logo-mark-*.png to change the mark. */
export default function Logo() {
  return (
    <span className={styles.logo}>
      <img
        className={styles.mark}
        src="/brand/logo-mark-132.png"
        srcSet="/brand/logo-mark-132.png 1x, /brand/logo-mark-264.png 2x"
        width={132}
        height={132}
        alt=""
        decoding="async"
      />
      <span className={styles.wordmark}>
        Cyber<span className={styles.accent}>Trace</span>
      </span>
    </span>
  );
}
