import { Clients } from "@/components/clients";
import { Drawer, Drawers } from "@/components/drawers";
import { InstagramIcon } from "@/components/instagram-icon";
import { Logo } from "@/components/logo";
import { MailIcon } from "@/components/mail-icon";
import { PixelField } from "@/components/pixel-field";
import { Repair } from "@/components/repair";
import { Services } from "@/components/services";
import styles from "./page.module.css";

const EMAIL = "team.twoamstudio@gmail.com";
const INSTAGRAM = "twoam_studio";

export default function Home() {
  return (
    <div className={styles.page}>
      <PixelField />

      <header className={styles.header}>
        <div className={styles.logo}>
          <Logo />
        </div>
        <Drawers>
          <Drawer label="Info">
            <p className={styles.info}>
              2AM Studio designs websites and digital products, then builds them.
              The same team does both.
            </p>
          </Drawer>
          <Drawer label="Contact">
            <div className={styles.contact}>
              <a href={`https://www.instagram.com/${INSTAGRAM}/`} aria-label={`${INSTAGRAM} on Instagram`}>
                <InstagramIcon className={styles.icon} />
                <span>{INSTAGRAM}</span>
              </a>
              <a href={`mailto:${EMAIL}`}>
                <MailIcon className={styles.icon} />
                <span>{EMAIL}</span>
              </a>
            </div>
          </Drawer>
        </Drawers>
      </header>

      <main>
        <div className={styles.first}>
          <h1 className={styles.headline}>Design &amp; development studio</h1>
        </div>

        <Clients />
        <Services />
        <Repair email={EMAIL} />
      </main>
    </div>
  );
}
