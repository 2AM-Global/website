"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import styles from "./clients.module.css";
import { PixelTime } from "./pixel-time";
import { COLS, column, isLand, overhead, ROWS, row } from "./world";

type City = { name: string; zone: string; at: [latitude: number, longitude: number] };

const SARAJEVO: City = { name: "Sarajevo", zone: "Europe/Sarajevo", at: [43.86, 18.41] };
const NAIROBI: City = { name: "Nairobi", zone: "Africa/Nairobi", at: [-1.29, 36.82] };
const CLIENTS = [SARAJEVO, NAIROBI];

// At least one city for every hour of the day, whatever the season.
const CITIES: City[] = [
  { name: "Pago Pago", zone: "Pacific/Pago_Pago", at: [-14.28, -170.7] },
  { name: "Honolulu", zone: "Pacific/Honolulu", at: [21.31, -157.86] },
  { name: "Anchorage", zone: "America/Anchorage", at: [61.22, -149.9] },
  { name: "Los Angeles", zone: "America/Los_Angeles", at: [34.05, -118.24] },
  { name: "Denver", zone: "America/Denver", at: [39.74, -104.99] },
  { name: "Mexico City", zone: "America/Mexico_City", at: [19.43, -99.13] },
  { name: "Bogotá", zone: "America/Bogota", at: [4.71, -74.07] },
  { name: "Caracas", zone: "America/Caracas", at: [10.48, -66.9] },
  { name: "Buenos Aires", zone: "America/Argentina/Buenos_Aires", at: [-34.6, -58.38] },
  { name: "Nuuk", zone: "America/Nuuk", at: [64.18, -51.69] },
  { name: "Praia", zone: "Atlantic/Cape_Verde", at: [14.93, -23.51] },
  { name: "Accra", zone: "Africa/Accra", at: [5.6, -0.19] },
  { name: "Lagos", zone: "Africa/Lagos", at: [6.52, 3.38] },
  { name: "Johannesburg", zone: "Africa/Johannesburg", at: [-26.2, 28.05] },
  NAIROBI,
  { name: "Dubai", zone: "Asia/Dubai", at: [25.2, 55.27] },
  { name: "Tashkent", zone: "Asia/Tashkent", at: [41.3, 69.24] },
  { name: "Dhaka", zone: "Asia/Dhaka", at: [23.81, 90.41] },
  { name: "Bangkok", zone: "Asia/Bangkok", at: [13.76, 100.5] },
  { name: "Singapore", zone: "Asia/Singapore", at: [1.35, 103.82] },
  { name: "Tokyo", zone: "Asia/Tokyo", at: [35.68, 139.69] },
  { name: "Brisbane", zone: "Australia/Brisbane", at: [-27.47, 153.03] },
  { name: "Nouméa", zone: "Pacific/Noumea", at: [-22.26, 166.45] },
  { name: "Suva", zone: "Pacific/Fiji", at: [-18.12, 178.45] },
  { name: "Gambier Islands", zone: "Pacific/Gambier", at: [-23.12, -134.97] },
  { name: "Fernando de Noronha", zone: "America/Noronha", at: [-3.85, -32.42] },
];

const formats = new Map<string, Intl.DateTimeFormat>();

function timeIn(zone: string, second: number) {
  let format = formats.get(zone);
  if (!format) {
    format = new Intl.DateTimeFormat("en-GB", {
      timeZone: zone,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
    formats.set(zone, format);
  }
  return format.format(second * 1000);
}

function subscribe(tick: () => void) {
  const timer = setInterval(tick, 250);
  return () => clearInterval(timer);
}

/** The current second, or null while the page is still being served. */
const useSecond = () =>
  useSyncExternalStore(subscribe, () => Math.floor(Date.now() / 1000), () => null);

const LIGHT = "#ffb300";
const SHADES = ["#d2d2d2", "#a8a8a8", "#6e6e6e", "#3a3a3a", "#0a0a0a"];

/** Squares on the way between the two clients, in order. */
function routeBetween(a: City, b: City) {
  const from = [column(a.at[1]), row(a.at[0])];
  const to = [column(b.at[1]), row(b.at[0])];
  const steps = Math.max(Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]));
  return Array.from({ length: steps + 1 }, (_, i) => [
    Math.round(from[0] + ((to[0] - from[0]) * i) / steps),
    Math.round(from[1] + ((to[1] - from[1]) * i) / steps),
  ]);
}

function Map2AM({ night }: { night: City | undefined }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const nightRef = useRef(night);

  useEffect(() => {
    nightRef.current = night;
  }, [night]);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const route = routeBetween(SARAJEVO, NAIROBI);
    const land: { x: number; y: number; shade: string }[] = [];
    let cell = 0;
    let first = 0;
    let shadedAt = 0;
    let frame = 0;
    let before = 0;
    let visible = false;

    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) if (isLand(x, y)) land.push({ x, y, shade: SHADES[0] });
    }

    function shade() {
      const sun = overhead(new Date());
      const rad = Math.PI / 180;
      for (const p of land) {
        const latitude = (77 - p.y * 2) * rad;
        const away = (p.x * 2 - 179 - sun.longitude) * rad;
        const height =
          Math.sin(latitude) * Math.sin(sun.latitude * rad) +
          Math.cos(latitude) * Math.cos(sun.latitude * rad) * Math.cos(away);
        // From full day, through dusk, to night at 18 degrees below the horizon.
        const dark = Math.min(1, Math.max(0, (0.02 - height) / 0.33));
        p.shade = SHADES[height > 0.02 ? 0 : 1 + Math.min(3, Math.floor(dark * 4))];
      }
      shadedAt = Date.now();
    }

    function square(x: number, y: number, color: string, grow = 0) {
      ctx.fillStyle = color;
      ctx.fillRect((x - first) * cell - grow, y * cell - grow, cell - 1 + grow * 2, cell - 1 + grow * 2);
    }

    function draw(now: number) {
      if (Date.now() - shadedAt > 60_000) shade();
      const t = still.matches ? 0 : now / 1000;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of land) square(p.x, p.y, p.shade);

      // A light runs between the clients, there and back.
      const swing = 0.5 - 0.5 * Math.cos(t * 0.9);
      route.forEach(([x, y], i) => {
        const near = Math.abs(i - swing * (route.length - 1));
        if (!still.matches && near < 2.5) square(x, y, LIGHT);
      });

      const pulse = still.matches ? 0 : (Math.sin(t * 2.4) + 1) / 2;
      for (const city of CLIENTS) {
        const x = column(city.at[1]);
        const y = row(city.at[0]);
        ctx.globalAlpha = 0.35;
        square(x, y, LIGHT, cell * (0.7 + pulse * 0.7));
        ctx.globalAlpha = 1;
        square(x, y, LIGHT, cell * 0.35);
      }

      const two = nightRef.current;
      if (two && (still.matches || t % 1 < 0.6)) {
        const x = column(two.at[1]);
        const y = row(two.at[0]);
        square(x, y, "#fff", cell * 0.8);
        square(x, y, "#000", cell * 0.35);
      }
    }

    function measure() {
      const width = canvas.clientWidth;
      const scale = Math.min(2, window.devicePixelRatio || 1);
      // Narrow screens show Europe and Africa up close instead of the whole world.
      const shown = width < 640 ? 64 : COLS;
      first = width < 640 ? column(-34) : 0;
      cell = width / shown;
      canvas.width = width * scale;
      canvas.height = ROWS * cell * scale;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      draw(performance.now());
    }

    function loop(now: number) {
      frame = requestAnimationFrame(loop);
      if (!visible || now - before < 40) return;
      before = now;
      draw(now);
    }

    shade();
    const size = new ResizeObserver(measure);
    size.observe(canvas);
    const sight = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    sight.observe(canvas);
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      sight.disconnect();
    };
  }, []);

  return (
    <div className={styles.map}>
      <canvas
        ref={ref}
        role="img"
        aria-label="World map showing day and night right now, with Sarajevo and Nairobi lit up"
      />
      {CLIENTS.map((city) => (
        <span key={city.name} className={styles.pin} data-city={city.name}>
          {city.name}
        </span>
      ))}
    </div>
  );
}

export function Clients() {
  const second = useSecond();
  const night =
    second === null ? undefined : CITIES.find((c) => timeIn(c.zone, second).startsWith("02"));

  const clocks = [
    { key: "sarajevo", place: "Sarajevo", detail: "Bosnia and Herzegovina", zone: SARAJEVO.zone, client: true },
    { key: "nairobi", place: "Nairobi", detail: "Kenya", zone: NAIROBI.zone, client: true },
    { key: "two", place: night?.name ?? "Somewhere", detail: "Where it’s 2AM right now", zone: night?.zone, client: false },
  ];

  return (
    <section className={styles.section} aria-labelledby="clients" data-field-end>
      <h2 id="clients" className={styles.title}>
        Our clients, day and night
      </h2>
      <Map2AM night={night} />
      <ul className={styles.clocks}>
        {clocks.map((clock) => (
          <li key={clock.key}>
            <PixelTime
              time={second !== null && clock.zone ? timeIn(clock.zone, second) : null}
              lit={second === null || second % 2 === 0}
            />
            <p className={styles.place}>
              <i className={clock.client ? styles.client : styles.two} aria-hidden="true" />
              {clock.place}
            </p>
            <p className={styles.detail}>{clock.detail}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
