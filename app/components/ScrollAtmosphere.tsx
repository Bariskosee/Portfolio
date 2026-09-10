"use client";

import {
  motion,
  useMotionTemplate,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

/**
 * A single fixed wash behind the whole page whose tint follows scroll position.
 *
 * Sections used to be separated by hard borders and a background step, which is
 * what made them read as stacked blocks. This replaces those seams: the ground
 * shifts continuously between one section's mood and the next, so the boundary
 * is felt rather than drawn.
 */

/** Tints for hero, work, experience, profile, capabilities and contact. */
const TINTS: string[] = [
  "rgba(197, 211, 230, 0.26)",
  "rgba(186, 203, 226, 0.20)",
  "rgba(214, 206, 190, 0.24)",
  "rgba(198, 208, 222, 0.30)",
  "rgba(205, 199, 214, 0.24)",
  "rgba(178, 193, 216, 0.30)",
];

const STOPS = TINTS.map((_, index) => index / (TINTS.length - 1));

export default function ScrollAtmosphere() {
  const reduceMotion = !!useReducedMotion();
  const { scrollYProgress } = useScroll();

  // Softening the input keeps the wash from stepping on coarse wheel scrolls.
  const eased = useSpring(scrollYProgress, {
    stiffness: 60,
    damping: 26,
    mass: 0.6,
    restDelta: 0.0005,
  });

  const tint = useTransform(eased, STOPS, TINTS);
  const drop = useTransform(eased, [0, 1], ["18%", "82%"]);
  const background = useMotionTemplate`radial-gradient(circle at 16% ${drop}, ${tint}, transparent 46%)`;

  // Rendered either way so the tree matches between server and client; under
  // reduced motion it simply holds one resting tint.
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
      style={
        reduceMotion
          ? { background: `radial-gradient(circle at 16% 30%, ${TINTS[0]}, transparent 46%)` }
          : { background }
      }
    />
  );
}
