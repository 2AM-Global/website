"use client";

import { useEffect, useRef } from "react";
import styles from "./pixel-field.module.css";

const DRIFT = ["#f4f4f4", "#ececec", "#e3e3e3"];
const TRAIL = ["#dadada", "#c8c8c8", "#b4b4b4", "#a0a0a0"];

/**
 * The moving background: drifting pixels, with a trail that follows the pointer.
 * It ends above the project, so the logo there sits on plain white.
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
    let heat = new Float32Array(0);
    let last: { x: number; y: number } | null = null;
    let frame = 0;
    let before = 0;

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
    }

    function measure() {
      const box = page.getBoundingClientRect();
      const project = page.querySelector("[data-field='project']")!.getBoundingClientRect();

      cell = box.width >= 900 ? Math.max(10, Math.round(box.width / 120)) : 8;
      const scale = Math.min(2, window.devicePixelRatio || 1);
      const height = Math.max(0, project.top - box.top - 24);
      canvas.width = box.width * scale;
      canvas.height = height * scale;
      canvas.style.height = `${height}px`;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      cols = Math.ceil(box.width / cell);
      rows = Math.floor(height / cell);
      heat = new Float32Array(cols * rows);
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
