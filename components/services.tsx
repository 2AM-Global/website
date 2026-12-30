"use client";

import { useEffect, useRef } from "react";
import styles from "./services.module.css";

const SERVICES = [
  ["Web apps", "Dashboards, portals and platforms people use every day"],
  ["Mobile apps", "iPhone and Android, from first sketch to the store"],
  ["Websites", "Fast, clear and made to bring you customers"],
  ["Online shops", "Products, payments and delivery in one place"],
  ["Complicated systems", "Many users, many roles, many moving parts"],
  ["AI automations", "Software that does the boring work for you"],
  ["Product design", "UX and UI, worked out before we build"],
  ["Branding", "A name, a logo and a look that belong together"],
  ["Marketing", "Campaigns, content and SEO that bring people in"],
  ["Integrations", "The tools you already use, finally talking to each other"],
  ["Testing", "We find the bugs before your customers do"],
  ["Hosting and support", "We stay after the launch"],
];

const FILL = 380;

function Service({ name, about }: { name: string; about: string }) {
  const row = useRef<HTMLLIElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const li = row.current!;
    const field = canvas.current!;
    const ctx = field.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const touch = window.matchMedia("(hover: none)");
    let amount = 0;
    let goal = 0;
    let frame = 0;
    let before = 0;
    let squares: { x: number; y: number; at: number }[] = [];
    let cell = 12;

    // Squares fill in from the left, each with a bit of chance in its timing.
    function measure() {
      const { width, height } = li.getBoundingClientRect();
      const rows = Math.max(3, Math.round(height / 12));
      cell = height / rows;
      const cols = Math.ceil(width / cell);
      const scale = Math.min(2, window.devicePixelRatio || 1);
      field.width = width * scale;
      field.height = height * scale;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      squares = [];
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          squares.push({ x, y, at: (x / cols) * 0.6 + Math.random() * 0.4 });
        }
      }
      draw();
    }

    function draw() {
      ctx.clearRect(0, 0, field.width, field.height);
      ctx.fillStyle = "#000";
      if (amount === 1) {
        ctx.fillRect(0, 0, field.width, field.height);
        return;
      }
      for (const s of squares) {
        if (s.at < amount) {
          const x = Math.floor(s.x * cell);
          const y = Math.floor(s.y * cell);
          ctx.fillRect(x, y, Math.ceil(cell) + 1, Math.ceil(cell) + 1);
        }
      }
    }

    function step(now: number) {
      const passed = Math.min(40, now - before) / FILL;
      before = now;
      amount = goal > amount ? Math.min(goal, amount + passed) : Math.max(goal, amount - passed);
      draw();
      frame = amount === goal ? 0 : requestAnimationFrame(step);
    }

    function go(to: number) {
      goal = to;
      if (still.matches) {
        amount = to;
        draw();
      } else if (!frame) {
        before = performance.now();
        frame = requestAnimationFrame(step);
      }
    }

    const enter = (event: PointerEvent) => event.pointerType === "mouse" && go(1);
    const leave = (event: PointerEvent) => event.pointerType === "mouse" && go(0);
    li.addEventListener("pointerenter", enter);
    li.addEventListener("pointerleave", leave);

    // Without a mouse, the row in the middle of the screen fills in.
    const middle = new IntersectionObserver(
      ([entry]) => {
        if (touch.matches) go(entry.isIntersecting ? 1 : 0);
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    middle.observe(li);
    const size = new ResizeObserver(measure);
    size.observe(li);

    return () => {
      cancelAnimationFrame(frame);
      middle.disconnect();
      size.disconnect();
      li.removeEventListener("pointerenter", enter);
      li.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <li ref={row} className={styles.row}>
      <canvas ref={canvas} aria-hidden="true" />
      <h3>{name}</h3>
      <p>{about}</p>
    </li>
  );
}

export function Services() {
  return (
    <section className={styles.section} aria-labelledby="services">
      <h2 id="services" className={styles.title}>
        What we do: everything
      </h2>
      <ul className={styles.list}>
        {SERVICES.map(([name, about]) => (
          <Service key={name} name={name} about={about} />
        ))}
      </ul>
    </section>
  );
}
