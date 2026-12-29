import { Logo } from "@/components/logo";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.page}>
      <div className={styles.center}>
        <h1 className={styles.logo}>
          <Logo />
        </h1>
        <p className={styles.line}>Design &amp; development studio. Coming soon.</p>
      </div>
      <a className={styles.link} href="https://www.instagram.com/twoam_studio/">
        Instagram
      </a>
    </main>
  );
}
