"use client";

import { useCallback, useEffect, useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import styles from "./BorderGlow.module.css";

/**
 * Adapted from the React Bits "BorderGlow" component (reactbits.dev).
 *
 * Changes from the original: TypeScript props, pointer tracking throttled to
 * one write per frame, mouse-only input, a cancellable intro sweep, and an
 * explicit `surface` instead of guessing light/dark from the background — the
 * portfolio passes CSS variables, which no luminance check can read.
 */

type GlowStyle = CSSProperties & Record<`--${string}`, string | number>;

export type BorderGlowSurface = "light" | "dark";

export interface BorderGlowProps {
  children: ReactNode;
  /** Classes for the card itself. Avoid border/background/shadow utilities — this stylesheet owns those. */
  className?: string;
  /** Classes for the content wrapper. The wrapper sets no `display`, so layout is yours to pick. */
  innerClassName?: string;
  /** Whether the card sits on a light or dark background. Drives blend modes and the resting border. */
  surface?: BorderGlowSurface;
  /** How close to an edge the pointer must be before the rim lights (0–100). */
  edgeSensitivity?: number;
  /** Rim colour as unitless HSL channels, e.g. "214 40% 72%". */
  glowColor?: string;
  /** Any CSS colour, including a custom property such as `var(--accent)`. */
  backgroundColor?: string;
  borderRadius?: number;
  /** How far the outer bloom reaches beyond the card, in pixels. */
  glowRadius?: number;
  /** Multiplier on rim opacity (0.1–3). */
  glowIntensity?: number;
  /** Width of the lit wedge, as a percentage of the card's perimeter (5–45). */
  coneSpread?: number;
  /** Opacity of the interior wash. Ignored on light surfaces, which drop it. */
  fillOpacity?: number;
  /** Play a one-off sweep on mount. Skipped when reduced motion is requested. */
  animated?: boolean;
  /** Three colours distributed across the mesh-gradient border. */
  colors?: readonly string[];
}

const GRADIENT_POSITIONS = [
  "80% 55%",
  "69% 34%",
  "8% 6%",
  "41% 38%",
  "86% 85%",
  "82% 18%",
  "51% 4%",
] as const;

const GRADIENT_KEYS = [
  "--gradient-one",
  "--gradient-two",
  "--gradient-three",
  "--gradient-four",
  "--gradient-five",
  "--gradient-six",
  "--gradient-seven",
] as const;

const COLOR_MAP = [0, 1, 2, 0, 1, 2, 1] as const;

/** Alpha steps of the rim, from the hairline core out to the widest falloff. */
const GLOW_STOPS = [
  ["--glow-color", 100],
  ["--glow-color-60", 60],
  ["--glow-color-50", 50],
  ["--glow-color-40", 40],
  ["--glow-color-30", 30],
  ["--glow-color-20", 20],
  ["--glow-color-10", 10],
] as const;

const SWEEP = {
  angleStart: 110,
  angleEnd: 465,
  fadeInMs: 500,
  turnMs: 1500,
  settleMs: 2250,
  fadeOutAtMs: 2500,
  fadeOutMs: 1500,
} as const;

function parseHSL(value: string) {
  const match = value.match(/([\d.]+)\s*([\d.]+)%?\s*([\d.]+)%?/);
  if (!match) return { h: 217, s: 34, l: 42 };
  return { h: Number(match[1]), s: Number(match[2]), l: Number(match[3]) };
}

function buildGlowVars(glowColor: string, intensity: number): GlowStyle {
  const { h, s, l } = parseHSL(glowColor);
  const vars: Record<string, string> = {};
  for (const [key, alpha] of GLOW_STOPS) {
    vars[key] = `hsl(${h}deg ${s}% ${l}% / ${Math.min(alpha * intensity, 100)}%)`;
  }
  return vars as GlowStyle;
}

function buildGradientVars(colors: readonly string[]): GlowStyle {
  const vars: Record<string, string> = {};
  GRADIENT_KEYS.forEach((key, index) => {
    const color = colors[Math.min(COLOR_MAP[index], colors.length - 1)];
    vars[key] = `radial-gradient(at ${GRADIENT_POSITIONS[index]}, ${color} 0px, transparent 50%)`;
  });
  vars["--gradient-base"] = `linear-gradient(${colors[0]} 0 100%)`;
  return vars as GlowStyle;
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInCubic(t: number) {
  return t * t * t;
}

function clamp01(value: number) {
  return Math.min(Math.max(value, 0), 1);
}

export default function BorderGlow({
  children,
  className = "",
  innerClassName = "",
  surface = "light",
  edgeSensitivity = 30,
  glowColor = "217 34% 42%",
  backgroundColor = "var(--bg-surface)",
  borderRadius = 24,
  glowRadius = 30,
  glowIntensity = 1,
  coneSpread = 22,
  fillOpacity = 0.28,
  animated = false,
  colors = ["#31527f", "#7d93b4", "#94804f"],
}: BorderGlowProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, width: 0, height: 0 });
  const reduceMotion = !!useReducedMotion();

  const clearPointerVars = useCallback(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    const card = cardRef.current;
    if (!card) return;
    // Handing the values back to the stylesheet lets the keyboard-focus and
    // reduced-motion rules take over; inline properties would outrank them.
    card.style.removeProperty("--edge-proximity");
    card.style.removeProperty("--cursor-angle");
  }, []);

  const applyPointer = useCallback(() => {
    frameRef.current = null;
    const card = cardRef.current;
    if (!card) return;

    const { x, y, width, height } = pointerRef.current;
    const centerX = width / 2;
    const centerY = height / 2;
    const dx = x - centerX;
    const dy = y - centerY;

    // Ratio of the centre-to-pointer vector against the centre-to-edge vector
    // it points along: 0 dead centre, 1 on the border.
    const scaleX = dx === 0 ? Infinity : centerX / Math.abs(dx);
    const scaleY = dy === 0 ? Infinity : centerY / Math.abs(dy);
    const proximity = clamp01(1 / Math.min(scaleX, scaleY));

    let angle = 0;
    if (dx !== 0 || dy !== 0) {
      angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
      if (angle < 0) angle += 360;
    }

    card.style.setProperty("--edge-proximity", (proximity * 100).toFixed(2));
    card.style.setProperty("--cursor-angle", `${angle.toFixed(2)}deg`);
  }, []);

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (reduceMotion || event.pointerType !== "mouse") return;
      const card = cardRef.current;
      if (!card) return;

      const rect = card.getBoundingClientRect();
      pointerRef.current = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
        width: rect.width,
        height: rect.height,
      };

      if (frameRef.current === null) {
        frameRef.current = requestAnimationFrame(applyPointer);
      }
    },
    [applyPointer, reduceMotion],
  );

  useEffect(() => clearPointerVars, [clearPointerVars]);

  useEffect(() => {
    const card = cardRef.current;
    if (!animated || !card || reduceMotion) return;

    const total = SWEEP.fadeOutAtMs + SWEEP.fadeOutMs;
    const start = performance.now();
    let frame = 0;

    card.classList.add(styles.sweeping);

    const step = (now: number) => {
      const elapsed = now - start;

      const proximity =
        elapsed < SWEEP.fadeOutAtMs
          ? easeOutCubic(clamp01(elapsed / SWEEP.fadeInMs))
          : 1 - easeInCubic(clamp01((elapsed - SWEEP.fadeOutAtMs) / SWEEP.fadeOutMs));

      const turn =
        elapsed < SWEEP.turnMs
          ? 0.5 * easeInCubic(clamp01(elapsed / SWEEP.turnMs))
          : 0.5 + 0.5 * easeOutCubic(clamp01((elapsed - SWEEP.turnMs) / SWEEP.settleMs));

      const angle = SWEEP.angleStart + (SWEEP.angleEnd - SWEEP.angleStart) * turn;
      card.style.setProperty("--edge-proximity", (proximity * 100).toFixed(2));
      card.style.setProperty("--cursor-angle", `${angle.toFixed(2)}deg`);

      if (elapsed < total) {
        frame = requestAnimationFrame(step);
      } else {
        card.classList.remove(styles.sweeping);
        card.style.removeProperty("--edge-proximity");
        card.style.removeProperty("--cursor-angle");
      }
    };

    frame = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(frame);
      card.classList.remove(styles.sweeping);
      card.style.removeProperty("--edge-proximity");
      card.style.removeProperty("--cursor-angle");
    };
  }, [animated, reduceMotion]);

  const style: GlowStyle = {
    "--card-bg": backgroundColor,
    "--edge-sensitivity": edgeSensitivity,
    "--border-radius": `${borderRadius}px`,
    "--glow-padding": `${glowRadius}px`,
    "--cone-spread": coneSpread,
    "--fill-opacity": fillOpacity,
    ...buildGlowVars(glowColor, glowIntensity),
    ...buildGradientVars(colors),
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={clearPointerVars}
      className={`${styles.card} ${surface === "dark" ? styles.dark : styles.light} ${className}`.trim()}
      style={style}
    >
      <span className={styles.edgeLight} aria-hidden="true" />
      <div className={`${styles.inner} ${innerClassName}`.trim()}>{children}</div>
    </div>
  );
}
