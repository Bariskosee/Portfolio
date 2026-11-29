"use client";

import { useEffect, useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

/**
 * A single fixed wash behind the whole page whose colour follows the section
 * in view. Two soft light sources sit on opposite sides and cross-fade between
 * per-section moods, so moving from one section to the next reads as the light
 * changing rather than as a seam.
 *
 * Stops are measured from the real section positions, so a long section (the
 * experience stack) holds its mood for as long as it is on screen.
 */

type RGBA = [number, number, number, number];

interface Mood {
  id: string;
  left: RGBA;
  right: RGBA;
}

const MOODS: Mood[] = [
  { id: "home", left: [190, 205, 232, 0.34], right: [210, 200, 236, 0.18] },
  { id: "projects", left: [196, 188, 240, 0.3], right: [186, 206, 232, 0.2] },
  { id: "experience", left: [226, 214, 192, 0.3], right: [200, 212, 230, 0.18] },
  { id: "about", left: [198, 218, 204, 0.3], right: [222, 212, 194, 0.2] },
  { id: "skills", left: [182, 176, 238, 0.32], right: [176, 214, 226, 0.22] },
  { id: "contact", left: [186, 200, 228, 0.34], right: [204, 196, 232, 0.2] },
];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function colourAt(progress: number, stops: number[], side: "left" | "right") {
  let i = 0;
  while (i < stops.length - 2 && progress > stops[i + 1]) i++;
  const span = stops[i + 1] - stops[i] || 1;
  const raw = Math.min(1, Math.max(0, (progress - stops[i]) / span));
  // Hold each mood near its section and blend in between.
  const t = raw * raw * (3 - 2 * raw);
  const a = MOODS[i][side];
  const b = MOODS[i + 1][side];
  return `rgba(${Math.round(mix(a[0], b[0], t))}, ${Math.round(mix(a[1], b[1], t))}, ${Math.round(
    mix(a[2], b[2], t),
  )}, ${mix(a[3], b[3], t).toFixed(3)})`;
}

export default function ScrollAtmosphere() {
  const reduceMotion = !!useReducedMotion();
  const { scrollYProgress } = useScroll();
  // Default to even spacing until the real layout has been measured.
  const stopsRef = useRef<number[]>(MOODS.map((_, i) => i / (MOODS.length - 1)));

  useEffect(() => {
    const measure = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const centres = MOODS.map(({ id }) => {
        const el = document.getElementById(id);
        if (!el) return null;
        const top = el.getBoundingClientRect().top + window.scrollY;
        // A mood peaks when its section's middle crosses the viewport middle.
        return (top + el.offsetHeight / 2 - window.innerHeight / 2) / scrollable;
      });
      if (centres.some((c) => c === null)) return;
      const clamped = (centres as number[]).map((c) => Math.min(1, Math.max(0, c)));
      clamped[0] = 0;
      clamped[clamped.length - 1] = 1;
      for (let i = 1; i < clamped.length; i++) {
        clamped[i] = Math.max(clamped[i], clamped[i - 1] + 0.001);
      }
      stopsRef.current = clamped;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const eased = useSpring(scrollYProgress, {
    stiffness: 50,
    damping: 24,
    mass: 0.7,
    restDelta: 0.0005,
  });

  const left = useTransform(eased, (v) => colourAt(v, stopsRef.current, "left"));
  const right = useTransform(eased, (v) => colourAt(v, stopsRef.current, "right"));
  const leftY = useTransform(eased, [0, 1], ["12%", "88%"]);
  const rightY = useTransform(eased, [0, 1], ["70%", "20%"]);

  const background = useMotionTemplate`radial-gradient(60vmax 50vmax at 12% ${leftY}, ${left}, transparent 70%), radial-gradient(55vmax 45vmax at 88% ${rightY}, ${right}, transparent 70%)`;

  const still = `radial-gradient(60vmax 50vmax at 12% 18%, rgba(${MOODS[0].left.join(",")}), transparent 70%), radial-gradient(55vmax 45vmax at 88% 60%, rgba(${MOODS[0].right.join(",")}), transparent 70%)`;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
      style={{ background: reduceMotion ? still : background }}
    />
  );
}
