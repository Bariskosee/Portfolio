"use client";

import { useCallback, useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/**
 * A heading whose words resolve one after another as the reader scrolls, in the
 * manner of apple.com's section titles.
 *
 * The split is presentational only: the words are hidden from assistive
 * technology and the whole phrase is exposed once on the wrapper, so a screen
 * reader hears a sentence rather than a list of fragments.
 */

interface RevealHeadingProps {
  text: string;
  className?: string;
  /** Heading level. Defaults to a level-2 heading. */
  as?: "h2" | "h3";
  id?: string;
  /** Pixels each word rises through. */
  distance?: number;
}

/** Portion of the range one word takes, leaving the rest for the stagger. */
const WORD_SETTLE = 0.42;

function Word({
  word,
  index,
  count,
  progress,
  distance,
  still,
}: {
  word: string;
  index: number;
  count: number;
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
  distance: number;
  /** Render at rest, for readers who asked for reduced motion. */
  still: boolean;
}) {
  const spread = 1 - WORD_SETTLE;
  const start = count > 1 ? (index / (count - 1)) * spread : 0;
  const range: [number, number] = [start, start + WORD_SETTLE];

  const opacity = useTransform(progress, range, [0, 1]);
  const y = useTransform(progress, range, [distance, 0]);

  return (
    <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
      <motion.span className="inline-block" style={still ? undefined : { opacity, y }}>
        {word}
      </motion.span>
    </span>
  );
}

export default function RevealHeading({
  text,
  className = "",
  as = "h2",
  id,
  distance = 30,
}: RevealHeadingProps) {
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = !!useReducedMotion();

  const setRef = useCallback((node: HTMLElement | null) => {
    ref.current = node;
  }, []);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 62%"],
  });

  const words = text.split(" ");
  const Heading = as === "h3" ? motion.h3 : motion.h2;

  // The structure stays identical whatever the motion preference: detaching the
  // ref after mount leaves useScroll tracking an element that is gone, which
  // throws and takes the page down with it.
  return (
    <Heading ref={setRef} id={id} className={className} aria-label={text}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`} aria-hidden="true">
          <Word
            word={word}
            index={index}
            count={words.length}
            progress={scrollYProgress}
            distance={distance}
            still={reduceMotion}
          />
          {index < words.length - 1 ? " " : null}
        </span>
      ))}
    </Heading>
  );
}
