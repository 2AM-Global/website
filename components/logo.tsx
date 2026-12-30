import { LOGO, PEN } from "./logo-paths";
import styles from "./logo.module.css";

/** The 2am logo, writing itself once on load. Inherits the text color. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 1518 394"
      role="img"
      aria-label="2AM Studio"
      fill="currentColor"
    >
      <mask id="pen" maskUnits="userSpaceOnUse" x="0" y="0" width="1519" height="395">
        <path className={styles.pen} d={PEN} pathLength={1} />
        <rect className={styles.full} width="1519" height="395" />
      </mask>
      <path mask="url(#pen)" fillRule="evenodd" d={LOGO} />
    </svg>
  );
}
