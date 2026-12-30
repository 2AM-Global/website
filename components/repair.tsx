"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./repair.module.css";

/** A small website that arrives broken and gets fixed when it comes into view. */
export function Repair({ email }: { email: string }) {
  const [fixed, setFixed] = useState(false);
  const site = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const sight = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        sight.disconnect();
        timer = setTimeout(() => setFixed(true), 1800);
      },
      { threshold: 0.6 },
    );
    sight.observe(site.current!);
    return () => {
      sight.disconnect();
      clearTimeout(timer);
    };
  }, []);

  return (
    <section className={styles.section} aria-labelledby="repair">
      <div className={styles.words}>
        <h2 id="repair" className={styles.title}>
          We also fix <span className={styles.whole}>AI-generated</span>{" "}
          <span className={styles.whole}>websites 😎</span>
        </h2>
        <p className={styles.about}>
          AI built it in five minutes, and now nothing lines up, the buttons do nothing and nobody
          understands the code? Send it to us. We repair the design, the code and the bugs.
        </p>
        <a
          className={styles.send}
          href={`mailto:${email}?subject=${encodeURIComponent("Please fix my AI website")}`}
        >
          Send us your website
        </a>
      </div>

      <div className={styles.demo}>
        <div ref={site} className={styles.site} data-fixed={fixed} aria-hidden="true">
          <span className={styles.brand}>{fixed ? "Bakery" : "Bakery.ai ✨"}</span>
          <span className={styles.menu}>{fixed ? "Menu" : "undefined"}</span>
          <span className={styles.heading}>
            {fixed ? "Fresh bread, every morning" : "Unleash the Future of Bread 🚀"}
          </span>
          <span className={styles.text}>
            {fixed ? "Open from 6 in the old town" : "Lorem ipsum dolor sit amet"}
          </span>
          <span className={styles.button}>{fixed ? "Order bread" : "Get Started →"}</span>
          <span className={styles.one} />
          <span className={styles.two} />
          <span className={styles.three} />
        </div>
        <button type="button" className={styles.toggle} onClick={() => setFixed(!fixed)}>
          {fixed ? "Break it again" : "Fix it"}
        </button>
      </div>
    </section>
  );
}
