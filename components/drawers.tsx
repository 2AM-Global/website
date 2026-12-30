"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./drawers.module.css";

/** Holds the drawers of the top bar. Escape or a click elsewhere closes them. */
export function Drawers({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = () =>
      ref.current?.querySelectorAll("details[open]").forEach((d) => d.removeAttribute("open"));
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const click = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("keydown", key);
    document.addEventListener("click", click);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("click", click);
    };
  }, []);

  return (
    <div ref={ref} className={styles.drawers}>
      {children}
    </div>
  );
}

/** Drawers share a name, so opening one closes the other. */
export function Drawer({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details name="top-bar" className={styles.drawer}>
      <summary>
        <span className={styles.closed}>{label} ↓</span>
        <span className={styles.opened}>Close ↑</span>
      </summary>
      <div className={styles.panel}>{children}</div>
    </details>
  );
}
