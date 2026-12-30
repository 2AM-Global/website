import { Logo } from "@/components/logo";
import styles from "./page.module.css";

const EMAIL = "team.twoamstudio@gmail.com";

export default function Home() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.logo}>
          <Logo />
        </div>
        <details className={styles.info}>
          <summary>
            <span className={styles.closed}>Info ↓</span>
            <span className={styles.opened}>Close ↑</span>
          </summary>
          <div className={styles.panel}>
            <p>
              2AM Studio designs websites and digital products, then builds them.
              The same team does both.
            </p>
            <p>
              Have a project in mind? Write to us at{" "}
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </p>
          </div>
        </details>
        <a className={styles.contact} href={`mailto:${EMAIL}`}>
          Contact
        </a>
      </header>

      <main className={styles.main}>
        <h1 className={styles.headline}>Design &amp; development studio</h1>

        <a className={styles.project} href="https://sawadoc.com">
          <h2 className={styles.name}>SawaDoc</h2>
          <span className={styles.about}>
            Online doctor, treatments and home lab tests in Kenya
          </span>
          <span className={styles.visit}>
            Visit site <span className={styles.arrow}>↗</span>
          </span>
        </a>
      </main>
    </div>
  );
}
