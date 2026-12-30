"use client";

import { useEffect, useRef } from "react";
import { LOGO, PEN } from "./logo-paths";
import styles from "./pixel-field.module.css";

const LOGO_W = 1518;
const LOGO_H = 394;

// One round of the logo, in seconds.
const WRITE = 2.6;
const HOLD = 4;
const CLEAR = 1.6;
const REST = 1.4;
const ROUND = WRITE + HOLD + CLEAR + REST;

const DRIFT = ["#f4f4f4", "#ececec", "#e3e3e3"];
const TRAIL = ["#dadada", "#c8c8c8", "#b4b4b4", "#a0a0a0"];

/** Which logo pixels exist, and when in the writing each one is reached (0 to 1). */
function logoPixels(cols: number, rows: number) {
  const ctx = document.createElement("canvas").getContext("2d")!;
  const outline = new Path2D(LOGO);
  const pen = document.createElementNS("http://www.w3.org/2000/svg", "path");
  pen.setAttribute("d", PEN);
  const length = pen.getTotalLength();
  const route = Array.from({ length: 260 }, (_, i) => pen.getPointAtLength((length * i) / 259));

  const pixels: { x: number; y: number; at: number; leaves: number }[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const px = ((x + 0.5) / cols) * LOGO_W;
      const py = ((y + 0.5) / rows) * LOGO_H;
      if (!ctx.isPointInPath(outline, px, py, "evenodd")) continue;
      let nearest = Infinity;
      let at = 0;
      route.forEach((p, i) => {
        const d = (p.x - px) ** 2 + (p.y - py) ** 2;
        if (d < nearest) {
          nearest = d;
          at = i / 259;
        }
      });
      pixels.push({ x, y, at, leaves: Math.random() });
    }
  }
  return pixels;
}

/**
 * The moving background: drifting pixels that write the 2am logo and follow the
 * pointer. It reads the page to stay clear of the headline and the project.
 */
export function PixelField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const page = canvas.parentElement!;
    const ctx = canvas.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    let cell = 12;
    let cols = 0;
    let rows = 0;
    let logo: ReturnType<typeof logoPixels> = [];
    let logoX = 0;
    let logoY = 0;
    let heat = new Float32Array(0);
    let last: { x: number; y: number } | null = null;
    let frame = 0;
    let before = 0;
    let started = 0;

    function draw(now: number, passed: number) {
      const t = now / 1000;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let y = 0; y < rows; y++) {
        // Thin out towards the project, so its logo sits on plain white.
        const fade = Math.min(1, (rows - y) / 7);
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          heat[i] = Math.max(0, heat[i] - passed / 1.3);
          let color = "";
          if (heat[i] > 0.02) {
            color = TRAIL[Math.min(3, Math.floor(heat[i] * 4))];
          } else {
            const wave =
              Math.sin(x * 0.13 + t * 0.55) +
              Math.sin(y * 0.21 - t * 0.4 + x * 0.05) +
              Math.sin((x + y) * 0.09 + t * 0.3) +
              Math.sin(Math.hypot(x - cols * 0.7, y - rows * 0.3) * 0.24 - t * 0.7);
            const level = Math.floor(((wave + 0.2) * fade) / 0.85);
            if (level >= 1) color = DRIFT[Math.min(2, level - 1)];
          }
          if (color) {
            ctx.fillStyle = color;
            ctx.fillRect(x * cell, y * cell, cell - 1, cell - 1);
          }
        }
      }

      const round = still.matches ? WRITE + 1 : ((now - started) / 1000) % ROUND;
      const written = round / WRITE;
      const cleared = (round - WRITE - HOLD) / CLEAR;
      ctx.fillStyle = "#000";
      for (const p of logo) {
        if (p.at <= written && p.leaves > cleared) {
          ctx.fillRect((logoX + p.x) * cell, (logoY + p.y) * cell, cell, cell);
        }
      }
    }

    function measure() {
      const box = page.getBoundingClientRect();
      const inPage = (name: string) => {
        const r = page.querySelector(`[data-field="${name}"]`)!.getBoundingClientRect();
        return { top: r.top - box.top, bottom: r.bottom - box.top, left: r.left - box.left, right: r.right - box.left };
      };
      const headline = inPage("headline");
      const project = inPage("project");
      const wide = box.width >= 900;

      cell = wide ? Math.max(10, Math.round(box.width / 120)) : 8;
      const scale = Math.min(2, window.devicePixelRatio || 1);
      const height = Math.max(0, project.top - 24);
      canvas.width = box.width * scale;
      canvas.height = height * scale;
      canvas.style.height = `${height}px`;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      cols = Math.ceil(box.width / cell);
      rows = Math.floor(height / cell);
      heat = new Float32Array(cols * rows);

      // The free space: beside the headline on wide screens, under it on narrow ones.
      const left = wide ? headline.right + 48 : headline.left;
      const top = wide ? headline.top : headline.bottom + 32;
      const right = box.width - headline.left;
      const bottom = height - cell * 3;
      const width = Math.min(right - left, ((bottom - top) * LOGO_W) / LOGO_H);
      const logoCols = Math.floor(width / cell);
      const logoRows = Math.round((logoCols * LOGO_H) / LOGO_W);
      logo = logoCols >= 32 ? logoPixels(logoCols, logoRows) : [];
      logoX = Math.floor(right / cell) - logoCols;
      logoY = wide
        ? Math.round(top / cell)
        : Math.round((top + bottom) / 2 / cell - logoRows / 2);
      draw(performance.now(), 0);
    }

    function warm(x: number, y: number) {
      const cx = x / cell;
      const cy = y / cell;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const gx = Math.floor(cx) + dx;
          const gy = Math.floor(cy) + dy;
          if (gx < 0 || gy < 0 || gx >= cols || gy >= rows) continue;
          const d = Math.hypot(gx + 0.5 - cx, gy + 0.5 - cy);
          if (d < 2.2) heat[gy * cols + gx] = Math.max(heat[gy * cols + gx], 1 - d * 0.2);
        }
      }
    }

    function move(event: PointerEvent) {
      const box = canvas.getBoundingClientRect();
      const to = { x: event.clientX - box.left, y: event.clientY - box.top };
      const from = last ?? to;
      const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / cell));
      for (let i = 1; i <= steps; i++) {
        warm(from.x + ((to.x - from.x) * i) / steps, from.y + ((to.y - from.y) * i) / steps);
      }
      last = to;
    }

    const leave = () => {
      last = null;
    };

    function loop(now: number) {
      frame = requestAnimationFrame(loop);
      if (now - before < 32) return;
      draw(now, Math.min(0.1, (now - before) / 1000));
      before = now;
    }

    function start() {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      if (still.matches) {
        draw(0, 0);
        return;
      }
      window.addEventListener("pointermove", move);
      frame = requestAnimationFrame(loop);
    }

    started = performance.now() + 900;
    const observer = new ResizeObserver(measure);
    observer.observe(page);
    document.fonts.ready.then(measure);
    measure();
    start();
    still.addEventListener("change", start);
    window.addEventListener("pointerup", leave);
    window.addEventListener("pointercancel", leave);
    document.addEventListener("pointerleave", leave);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      still.removeEventListener("change", start);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", leave);
      window.removeEventListener("pointercancel", leave);
      document.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <canvas ref={ref} className={styles.field} aria-hidden="true" />;
}
