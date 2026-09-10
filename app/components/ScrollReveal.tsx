"use client";

import { useCallback, useRef, type CSSProperties, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionStyle } from "framer-motion";

/**
 * Scroll-linked entrance in the manner of apple.com.
 *
 * The animation is tied to the scroll position rather than fired once by an
 * observer, so content resolves under the reader's own scrolling and is fully
 * settled before it sits at a comfortable reading height. Siblings stagger by
 * starting at different points inside the same scroll range.
 */

type RevealAs = "div" | "li";

export interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Render an `li` when the parent is a list, so the markup stays valid. */
  as?: RevealAs;
  /** Vertical travel in pixels before the element settles. */
  distance?: number;
  /** Where this element starts inside the scroll range (0–0.4). Stagger siblings with it. */
  delay?: number;
  /** Scale up from this value. Leave at 1 for text, which renders poorly mid-scale. */
  from?: number;
  /**
   * Pixels of drift across the element's whole journey through the viewport,
   * on top of the entrance. Negative rises faster than the scroll, positive
   * lags behind it; differing values between neighbours read as depth.
   */
  parallax?: number;
}

/** Portion of the range each element takes to resolve, leaving room for stagger. */
const SETTLE = 0.55;

export default function ScrollReveal({
  children,
  className = "",
  style,
  as = "div",
  distance = 26,
  delay = 0,
  from = 1,
  parallax = 0,
}: ScrollRevealProps) {
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = !!useReducedMotion();

  // A callback keeps one ref usable by both element types without a cast.
  const setRef = useCallback((node: HTMLElement | null) => {
    ref.current = node;
  }, []);

  const { scrollYProgress } = useScroll({
    target: ref,
    // From the element's top touching the viewport bottom, to it reaching the
    // upper-middle of the screen: a long, calm run rather than a snap.
    offset: ["start end", "start 58%"],
  });

  // A second, much longer range: the element's full pass through the viewport,
  // which is what a parallax offset should track rather than the entrance.
  const { scrollYProgress: passProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const range: [number, number] = [delay, Math.min(delay + SETTLE, 1)];
  const opacity = useTransform(scrollYProgress, range, [0, 1]);
  const entrance = useTransform(scrollYProgress, range, [distance, 0]);
  const drift = useTransform(passProgress, [0, 1], [0, parallax]);
  const y = useTransform<number, number>([entrance, drift], ([a, b]) => a + b);
  const scale = useTransform(scrollYProgress, range, [from, 1]);

  const motionStyle: MotionStyle = reduceMotion
    ? { ...style }
    : { ...style, opacity, y, ...(from === 1 ? null : { scale }) };

  const Component = as === "li" ? motion.li : motion.div;

  return (
    <Component ref={setRef} className={className} style={motionStyle}>
      {children}
    </Component>
  );
}
