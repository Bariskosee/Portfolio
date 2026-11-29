"use client";

import Image from "next/image";
import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import BorderGlow from "./BorderGlow";
import ScrollReveal from "./ScrollReveal";
import PresentationModal from "./PresentationModal";
import styles from "./ProjectThumbs.module.css";

// ── SVG Thumbnails ──────────────────────────────────────────────

interface ThumbProps {
  reducedMotion: boolean;
}

const ARCH_NODES = [
  { x: 26, y: 28, label: "auth" },
  { x: 26, y: 78, label: "billing" },
  { x: 26, y: 128, label: "meter" },
  { x: 226, y: 28, label: "ws-gw" },
  { x: 226, y: 78, label: "queue" },
  { x: 226, y: 128, label: "monitor" },
] as const;

function ArchThumb({ reducedMotion }: ThumbProps) {
  return (
    <svg viewBox="0 12 320 160" preserveAspectRatio="xMidYMid slice" style={{ width: "100%", height: "100%", display: "block" }}>
      <defs>
        <pattern id="grid-arch" width="14" height="14" patternUnits="userSpaceOnUse">
          <path d="M 14 0 L 0 0 0 14" fill="none" stroke="rgba(19,26,39,0.06)" strokeWidth="1" />
        </pattern>
        <linearGradient id="bg-arch" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fbf3e8" />
          <stop offset="100%" stopColor="#f5e9d4" />
        </linearGradient>
        <filter id="shadow-arch" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="1" stdDeviation="1.2" floodColor="#131a27" floodOpacity="0.14" />
        </filter>
      </defs>
      <rect width="320" height="180" fill="url(#bg-arch)" />
      <rect width="320" height="180" fill="url(#grid-arch)" />
      {ARCH_NODES.map((n) => {
        const producer = n.x < 160;
        return (
          <line
            key={`line-${n.label}`}
            x1={producer ? n.x + 68 : n.x}
            y1={n.y + 11}
            x2={producer ? 130 : 190}
            y2={90}
            stroke="#202837"
            strokeOpacity="0.22"
            strokeWidth="0.8"
            strokeDasharray="3 2.5"
          />
        );
      })}
      {/* Events travel from producers into the bus, then out to consumers. */}
      {!reducedMotion &&
        ARCH_NODES.map((n, i) => {
          const producer = n.x < 160;
          const path = producer
            ? `M${n.x + 68} ${n.y + 11} L130 90`
            : `M190 90 L${n.x} ${n.y + 11}`;
          return [0, 1].map((k) => (
            <circle
              key={`packet-${n.label}-${k}`}
              r="2.3"
              fill={producer ? "#5fa37a" : "#d98b4a"}
              opacity="0"
            >
              <animateMotion
                dur="1.8s"
                begin={`${(i * 0.3 + k * 0.9).toFixed(2)}s`}
                repeatCount="indefinite"
                path={path}
              />
              <animate
                attributeName="opacity"
                values="0;1;1;0"
                keyTimes="0;0.15;0.8;1"
                dur="1.8s"
                begin={`${(i * 0.3 + k * 0.9).toFixed(2)}s`}
                repeatCount="indefinite"
              />
            </circle>
          ));
        })}
      <g filter="url(#shadow-arch)" className={styles.archBus}>
        <rect x="124" y="74" width="72" height="34" rx="6" fill="#202837" />
        <rect x="128" y="78" width="64" height="1.6" rx="0.8" fill="#5fa37a" opacity="0.85">
          {!reducedMotion && (
            <animate attributeName="width" values="8;64;8" dur="2.4s" repeatCount="indefinite" />
          )}
        </rect>
        <text x="160" y="95" textAnchor="middle" fontSize="9" fontWeight="700" fill="#fcfcf9" fontFamily="Geist,sans-serif" letterSpacing="1.2">KAFKA</text>
        <text x="160" y="104.5" textAnchor="middle" fontSize="6" fill="rgba(252,252,249,0.55)" fontFamily="Geist,sans-serif" letterSpacing="1.2">EVENT BUS</text>
      </g>
      {ARCH_NODES.map((n, i) => (
        <g key={n.label} filter="url(#shadow-arch)">
          <rect x={n.x} y={n.y} width="68" height="22" rx="4" fill="#fcfcf9" stroke="rgba(19,26,39,0.16)" strokeWidth="0.7" />
          <circle cx={n.x + 8} cy={n.y + 11} r="2.4" fill="#5fa37a">
            {!reducedMotion && (
              <animate attributeName="opacity" values="1;0.35;1" dur="1.6s" begin={`${i * 0.27}s`} repeatCount="indefinite" />
            )}
          </circle>
          <text x={n.x + 16} y={n.y + 14.5} fontSize="8.5" fill="#131a27" fontFamily="Geist,sans-serif" fontWeight="500">{n.label}</text>
        </g>
      ))}
      <g transform="translate(12, 158)">
        <rect width="62" height="13" rx="6.5" fill="rgba(252,252,249,0.95)" stroke="rgba(19,26,39,0.12)" strokeWidth="0.6" />
        <circle cx="7" cy="6.5" r="2" fill="#5fa37a">
          {!reducedMotion && <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite" />}
        </circle>
        <text x="13" y="9.5" fontSize="6.5" fontWeight="700" fill="#202837" fontFamily="Geist,sans-serif" letterSpacing="0.6">19 SERVICES</text>
      </g>
    </svg>
  );
}

function ChatThumb({ reducedMotion }: ThumbProps) {
  return (
    <svg viewBox="0 0 320 160" preserveAspectRatio="xMidYMid slice" style={{ width: "100%", height: "100%", display: "block" }}>
      <defs>
        <linearGradient id="bg-chat" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1d2433" />
          <stop offset="100%" stopColor="#0f1521" />
        </linearGradient>
        <filter id="shadow-chat" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#000" floodOpacity="0.3" />
        </filter>
      </defs>
      <rect width="320" height="180" fill="url(#bg-chat)" />
      <rect width="320" height="22" fill="rgba(252,252,249,0.04)" />
      <circle cx="13" cy="11" r="2.8" fill="#d97757" />
      <circle cx="24" cy="11" r="2.8" fill="#e0c068" />
      <circle cx="35" cy="11" r="2.8" fill="#5fa37a" />
      <text x="160" y="14.5" textAnchor="middle" fontSize="8" fontWeight="500" fill="rgba(252,252,249,0.5)" fontFamily="Geist,sans-serif" letterSpacing="0.5">mefapex · tr-NLP</text>

      {/* 1 · customer asks */}
      <g className={styles.chatAsk}>
        <rect x="196" y="38" width="106" height="22" rx="11" fill="#3d4a60" filter="url(#shadow-chat)" />
        <text x="249" y="52.5" textAnchor="middle" fontSize="9.5" fontWeight="500" fill="#fcfcf9" fontFamily="Geist,sans-serif">Sipariş nerede?</text>
      </g>

      {/* 2 · bot is typing */}
      {!reducedMotion && (
        <g className={styles.chatTyping}>
          <circle cx="22" cy="82" r="10" fill="#5fa37a" />
          <text x="22" y="85.5" textAnchor="middle" fontSize="9" fontWeight="700" fill="#fcfcf9" fontFamily="Geist,sans-serif">M</text>
          <rect x="38" y="72" width="46" height="20" rx="10" fill="rgba(252,252,249,0.92)" />
          {[50, 61, 72].map((cx, i) => (
            <circle key={cx} cx={cx} cy="82" r="2.3" fill="#7f8898">
              <animate attributeName="opacity" values="0.3;1;0.3" dur="1s" begin={`${i * 0.18}s`} repeatCount="indefinite" />
            </circle>
          ))}
        </g>
      )}

      {/* 3 · bot answers with the classified intent */}
      <g className={styles.chatReply}>
        <circle cx="22" cy="82" r="10" fill="#5fa37a" />
        <text x="22" y="85.5" textAnchor="middle" fontSize="9" fontWeight="700" fill="#fcfcf9" fontFamily="Geist,sans-serif">M</text>
        <rect x="38" y="71" width="176" height="44" rx="10" fill="#fcfcf9" filter="url(#shadow-chat)" />
        <text x="48" y="87" fontSize="9.5" fontWeight="500" fill="#131a27" fontFamily="Geist,sans-serif">Siparişiniz yola çıktı.</text>
      </g>
      <g className={styles.chatIntent}>
        <g transform="translate(48, 95)">
          <rect width="84" height="13" rx="3" fill="#e8ecf2" />
          <text x="6" y="9" fontSize="6.5" fontWeight="700" fill="#202837" fontFamily="Geist,sans-serif" letterSpacing="0.4">INTENT</text>
          <text x="36" y="9" fontSize="6.5" fontWeight="500" fill="#4f5a6d" fontFamily="Geist,sans-serif">order_status</text>
        </g>
        <g transform="translate(138, 95)">
          <rect width="46" height="13" rx="3" fill="rgba(95,163,122,0.18)" />
          <circle cx="7" cy="6.5" r="2" fill="#5fa37a" />
          <text x="14" y="9" fontSize="6.5" fontWeight="700" fill="#3a7a5a" fontFamily="Geist,sans-serif" letterSpacing="0.4">0.94</text>
        </g>
      </g>

      {/* 4 · customer thanks */}
      <g className={styles.chatThanks}>
        <rect x="190" y="126" width="112" height="22" rx="11" fill="#3d4a60" filter="url(#shadow-chat)" />
        <text x="246" y="140.5" textAnchor="middle" fontSize="9.5" fontWeight="500" fill="#fcfcf9" fontFamily="Geist,sans-serif">Teşekkürler!</text>
      </g>
    </svg>
  );
}

const FILM_POSTERS = [
  { x: 24, c: "#3a4d6b", tint: "#5a7090", rating: "7.2" },
  { x: 96, c: "#5a3a4d", tint: "#8a5570", rating: "7.6" },
  { x: 168, c: "#3a5a4d", tint: "#5a8a70", rating: "8.7" },
  { x: 240, c: "#5a4d3a", tint: "#8a7550", rating: "8.4" },
] as const;
const FILM_MATCH = 2;

function FilmThumb({ reducedMotion }: ThumbProps) {
  return (
    <svg viewBox="0 12 320 160" preserveAspectRatio="xMidYMid slice" style={{ width: "100%", height: "100%", display: "block" }}>
      <defs>
        <linearGradient id="bg-film" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#eef0f6" />
          <stop offset="100%" stopColor="#dfe3ec" />
        </linearGradient>
        <filter id="shadow-film" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#131a27" floodOpacity="0.18" />
        </filter>
        <clipPath id="clip-film-input">
          <rect x="18" y="2" width="218" height="14" />
        </clipPath>
      </defs>
      <rect width="320" height="180" fill="url(#bg-film)" />
      <text x="24" y="22" fontSize="8.5" fontWeight="700" fill="#202837" fontFamily="Geist,sans-serif" letterSpacing="1.5">DATAFELIX</text>
      <text className={styles.filmCountAll} x="296" y="22" textAnchor="end" fontSize="7.5" fontWeight="500" fill="#7f8898" fontFamily="Geist,sans-serif" letterSpacing="0.6">CATALOG · 1.2K TITLES</text>
      <text className={styles.filmCountOne} x="296" y="22" textAnchor="end" fontSize="7.5" fontWeight="700" fill="#2d5f4c" fontFamily="Geist,sans-serif" letterSpacing="0.6">1 MATCH · 2014</text>
      <line x1="24" y1="30" x2="296" y2="30" stroke="rgba(19,26,39,0.08)" strokeWidth="0.6" />
      {FILM_POSTERS.map((p, i) => (
        <g
          key={p.x}
          className={i === FILM_MATCH ? styles.filmMatch : styles.filmPoster}
          style={{ animationDelay: `${i * 0.12}s` }}
        >
          <g filter="url(#shadow-film)">
            <rect x={p.x} y={42} width="56" height="82" rx="4" fill={p.c} />
            <rect x={p.x + 4} y={46} width="48" height="50" rx="2" fill={p.tint} opacity="0.45" />
            <rect x={p.x + 4} y={46} width="14" height="4" rx="1" fill="rgba(252,252,249,0.4)" />
            <rect x={p.x} y={130} width="56" height="3.5" rx="1.75" fill="#202837" />
            <rect x={p.x} y={138} width="38" height="2.5" rx="1.25" fill="rgba(19,26,39,0.4)" />
            <text x={p.x + 38} y={140.5} fontSize="5.5" fontWeight="700" fill="#d97757" fontFamily="Geist,sans-serif" letterSpacing="0.3">
              ★ {p.rating}
            </text>
          </g>
          {i === FILM_MATCH && (
            <rect className={styles.filmRing} x={p.x - 3} y={39} width="62" height="88" rx="6" fill="none" stroke="#2d5f4c" strokeWidth="1.6" />
          )}
        </g>
      ))}
      <g transform="translate(24, 152)">
        <rect width="272" height="18" rx="9" fill="rgba(252,252,249,0.95)" stroke="rgba(19,26,39,0.1)" strokeWidth="0.6" />
        <circle cx="11" cy="9" r="3.2" fill="none" stroke="#7f8898" strokeWidth="1" />
        <line x1="13.6" y1="11.5" x2="16" y2="14" stroke="#7f8898" strokeWidth="1" strokeLinecap="round" />
        <text className={styles.filmPlaceholder} x="22" y="12" fontSize="7.5" fill="#7f8898" fontFamily="Geist,sans-serif" fontWeight="500">Search by title, genre, year…</text>
        <g clipPath="url(#clip-film-input)">
          <text x="22" y="12" fontSize="7.5" fill="#131a27" fontFamily="Geist,sans-serif" fontWeight="600">Interstellar</text>
          {!reducedMotion && (
            <g className={styles.filmCover}>
              <rect x="21" y="3" width="215" height="12" fill="#fcfcf9" />
              <rect x="21" y="4.5" width="0.9" height="9" fill="#202837">
                <animate attributeName="opacity" values="1;0;1" dur="0.9s" repeatCount="indefinite" />
              </rect>
            </g>
          )}
        </g>
        <rect x="240" y="4" width="28" height="10" rx="5" fill="#202837" />
        <text x="254" y="11" textAnchor="middle" fontSize="6" fontWeight="700" fill="#fcfcf9" fontFamily="Geist,sans-serif" letterSpacing="0.5">⌘K</text>
      </g>
    </svg>
  );
}

const MAP_PHONES = [
  { src: "/projects/guvenlik-haritasi/img/form1.jpg", side: -1 },
  { src: "/projects/guvenlik-haritasi/img/karne.jpg", side: 1 },
  { src: "/projects/guvenlik-haritasi/img/harita.jpg", side: 0 },
] as const;

function MapPhone({
  src,
  side,
  spread,
}: {
  src: string;
  side: -1 | 0 | 1;
  spread: MotionValue<number>;
}) {
  // Side phones start tucked behind the centre one and fan out as the card
  // scrolls into view, the way product shots open up on apple.com.
  const x = useTransform(spread, [0, 1], ["0%", `${side * 165}%`]);
  const rotate = useTransform(spread, [0, 1], [0, side * 9]);
  const y = useTransform(spread, [0, 1], [side === 0 ? 26 : 34, side === 0 ? 0 : 18]);
  const scale = useTransform(spread, [0, 1], side === 0 ? [0.9, 1] : [0.86, 0.94]);

  return (
    <motion.div
      style={{
        position: "absolute",
        left: "38%",
        top: 0,
        width: "24%",
        aspectRatio: "1206 / 2622",
        x,
        y,
        rotate,
        scale,
        zIndex: side === 0 ? 2 : 1,
        borderRadius: 14,
        padding: 3,
        background: "#0b0912",
        boxShadow: "0 18px 30px rgba(10,5,30,0.4)",
      }}
    >
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 11, overflow: "hidden" }}>
        <Image src={src} alt="" fill sizes="(max-width: 767px) 25vw, 180px" loading="eager" style={{ objectFit: "cover" }} />
      </div>
    </motion.div>
  );
}

function MapThumb({ progress, reducedMotion }: { progress: MotionValue<number>; reducedMotion: boolean }) {
  const fanned = useMotionValue(1);
  const scrolled = useTransform(progress, [0.08, 0.42], [0, 1], { clamp: true });
  const spread = reducedMotion ? fanned : scrolled;
  const ringScale = useTransform(spread, [0, 1], [0.7, 1]);
  const ringOpacity = useTransform(spread, [0, 1], [0, 1]);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "radial-gradient(120% 90% at 50% 0%, #8E80F2 0%, #6C5CE7 45%, #4b3db8 100%)",
      }}
    >
      {[220, 380, 540].map((size) => (
        <motion.span
          key={size}
          style={{
            position: "absolute",
            left: "50%",
            top: "55%",
            width: size,
            height: size,
            marginLeft: -size / 2,
            marginTop: -size / 2,
            borderRadius: "50%",
            border: "1px solid rgba(255,255,255,0.16)",
            scale: ringScale,
            opacity: ringOpacity,
          }}
        />
      ))}
      <div style={{ position: "absolute", inset: "7% 0 0 0" }}>
        {MAP_PHONES.map((phone) => (
          <MapPhone key={phone.src} src={phone.src} side={phone.side} spread={spread} />
        ))}
      </div>
    </div>
  );
}

const THUMBS = { arch: ArchThumb, chat: ChatThumb, film: FilmThumb } as const;
const THUMB_ORDER = ["arch", "chat", "film"] as const;
export type ProjectThumb = keyof typeof THUMBS | "map";

// ── Types ───────────────────────────────────────────────────────

export interface ProjectCardData {
  title: string;
  description: string;
  stack: readonly string[];
  link: string;
  action: string;
  year: string;
  role: string;
  tag: string;
  hasSprite?: boolean;
  contribution?: string;
  outcome?: string;
  metricSource?: string;
  metricSourceUrl?: string;
  image?: string;
  imageAlt?: string;
  demoUrl?: string;
  caseStudyUrl?: string;
  thumb?: ProjectThumb;
  /** Same-origin slide deck opened in a modal from the card. */
  presentationUrl?: string;
}

export type ProjectCardLanguage = "EN" | "TR";

interface ProjectCardProps {
  project: ProjectCardData;
  index: number;
  reducedMotion: boolean;
  language?: ProjectCardLanguage;
}

const labels = {
  EN: {
    contribution: "Contribution",
    outcome: "Outcome",
    metricSource: "Evidence source",
    demo: "Live demo",
    presentation: "View presentation",
    presentationLabel: (title: string) => `Open the ${title} presentation`,
    presentationOverlay: "Open presentation",
    caseStudy: "Case study",
    links: (title: string) => `${title} project links`,
    githubLabel: (title: string) => `Open ${title} on GitHub`,
    demoLabel: (title: string) => `Open the live demo for ${title}`,
    caseStudyLabel: (title: string) => `Read the case study for ${title}`,
    previewAlt: (title: string) => `Preview of ${title}`,
    newTab: "opens in a new tab",
  },
  TR: {
    contribution: "Katkım",
    outcome: "Sonuç",
    metricSource: "Kanıt kaynağı",
    demo: "Canlı demo",
    presentation: "Sunumu izle",
    presentationLabel: (title: string) => `${title} sunumunu aç`,
    presentationOverlay: "Sunumu aç",
    caseStudy: "Vaka çalışması",
    links: (title: string) => `${title} proje bağlantıları`,
    githubLabel: (title: string) => `${title} projesini GitHub'da aç`,
    demoLabel: (title: string) => `${title} projesinin canlı demosunu aç`,
    caseStudyLabel: (title: string) => `${title} projesinin vaka çalışmasını oku`,
    previewAlt: (title: string) => `${title} projesinin ön izlemesi`,
    newTab: "yeni sekmede açılır",
  },
} as const;

interface ProjectLinkProps {
  href: string;
  label: string;
  ariaLabel: string;
  externalHint: string;
  github?: boolean;
}

function ProjectLink({ href, label, ariaLabel, externalHint, github = false }: ProjectLinkProps) {
  const isExternal = /^https?:\/\//i.test(href);

  return (
    <a
      href={href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      aria-label={isExternal ? `${ariaLabel} (${externalHint})` : ariaLabel}
      className={`focus-ring transition-premium-fast inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-3 py-2 font-sans text-xs font-semibold no-underline ${
        github
          ? "border-[#202837] bg-[#202837] text-[#fcfcf9] hover:border-[#344054] hover:bg-[#344054]"
          : "border-[rgba(19,26,39,0.14)] bg-[#f7f6f1] text-[#202837] hover:border-[#202837] hover:bg-[#eef1f6]"
      }`}
    >
      {github ? (
        <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
        </svg>
      ) : (
        <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path
            d="M4 10 10 4M5 4h5v5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      <span>{label}</span>
    </a>
  );
}

/**
 * Per-column drift, in pixels, across a card's pass through the viewport.
 * Neighbouring columns differ so the row reads with depth; the middle column
 * leads because it carries the most visual weight.
 */
const PARALLAX = [0, -28] as const;

// ── Card ────────────────────────────────────────────────────────

export default function ProjectCard({
  project,
  index,
  reducedMotion,
  language = "EN",
}: ProjectCardProps) {
  const thumbRef = useRef<HTMLDivElement>(null);
  const setThumbRef = useCallback((node: HTMLDivElement | null) => {
    thumbRef.current = node;
  }, []);
  // The preview eases out of a slight zoom as the card crosses the viewport,
  // the way a still frame settles on an Apple product page.
  const { scrollYProgress: thumbProgress } = useScroll({
    target: thumbRef,
    offset: ["start end", "end start"],
  });
  const thumbZoom = useTransform(thumbProgress, [0, 0.5, 1], [1.06, 1, 1.04]);

  const [hovered, setHovered] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [presentationOpen, setPresentationOpen] = useState(false);
  const openPresentation = useCallback(() => setPresentationOpen(true), []);
  const closePresentation = useCallback(() => setPresentationOpen(false), []);
  const thumbKey = project.thumb ?? THUMB_ORDER[index % THUMB_ORDER.length];
  const Thumb = thumbKey === "map" ? null : THUMBS[thumbKey];

  // Cinematic entrance: the card rises out of a backward tilt as it scrolls
  // in, then a spring-damped tilt follows the pointer while it is hovered.
  const cardRef = useRef<HTMLElement>(null);
  const setCardRef = useCallback((node: HTMLElement | null) => {
    cardRef.current = node;
  }, []);
  const { scrollYProgress: enterProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "start 55%"],
  });
  const enterTilt = useTransform(enterProgress, [0, 1], [9, 0]);
  const spring = { stiffness: 170, damping: 18, mass: 0.5 };
  const tiltX = useSpring(0, spring);
  const tiltY = useSpring(0, spring);
  const rotateX = useTransform<number, number>([enterTilt, tiltX], ([a, b]) => a + b);
  const glareX = useTransform(tiltY, [-3.5, 3.5], ["0%", "100%"]);
  const glareY = useTransform(tiltX, [3.5, -3.5], ["0%", "100%"]);
  const glare = useTransform<string, string>(
    [glareX, glareY],
    ([gx, gy]) => `radial-gradient(420px circle at ${gx} ${gy}, rgba(255,255,255,0.22), transparent 55%)`,
  );

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (reducedMotion || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    tiltY.set(px * 3.5);
    tiltX.set(-py * 3.5);
  };
  const onPointerLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };
  const visibleStack = [...project.stack].slice(0, 3);
  const extra = project.stack.length - visibleStack.length;
  const active = hovered || focusWithin;
  const t = labels[language];
  const hasEvidence = Boolean(project.contribution || project.outcome || project.metricSource);

  return (
    <ScrollReveal
      className="h-full"
      delay={index * 0.08}
      distance={30}
      from={0.985}
      parallax={PARALLAX[index % PARALLAX.length]}
    >
      <motion.article
        ref={setCardRef}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        onHoverStart={() => setHovered(true)}
        onHoverEnd={() => setHovered(false)}
        onFocusCapture={() => setFocusWithin(true)}
        onBlurCapture={(event) => {
          if (!event.relatedTarget || !event.currentTarget.contains(event.relatedTarget as Node)) {
            setFocusWithin(false);
          }
        }}
        whileHover={
          reducedMotion
            ? undefined
            : { y: -8, transition: { duration: 0.18, ease: [0.22, 1, 0.36, 1] } }
        }
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          overflow: "visible",
          transformPerspective: 1200,
          ...(reducedMotion ? null : { rotateX, rotateY: tiltY }),
        }}
      >
        {project.hasSprite && (
          <Image
            src="/baris-idle.png"
            alt=""
            aria-hidden="true"
            width={112}
            height={168}
            draggable={false}
            className="pixel-art pointer-events-none select-none"
            style={{
              position: "absolute",
              right: 22,
              bottom: "calc(100% - 10px)",
              width: "auto",
              height: 168,
              zIndex: 5,
              filter: "drop-shadow(0 10px 8px rgba(17,24,39,0.20))",
              transform: active && !reducedMotion ? "translateY(-6px)" : "translateY(0)",
              transition: "transform 180ms cubic-bezier(0.22,1,0.36,1)",
            }}
          />
        )}

        {!reducedMotion && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[4] rounded-[20px] mix-blend-soft-light"
            style={{ background: glare }}
            animate={{ opacity: active ? 1 : 0 }}
            transition={{ duration: 0.25 }}
          />
        )}
        <BorderGlow borderRadius={20} glowRadius={24} className="flex-1">
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              height: "100%",
              borderRadius: 19,
              overflow: "hidden",
              textDecoration: "none",
              color: "inherit",
            }}
          >
            {/* 16:9 thumbnail — opens the presentation when the project has one */}
            <div
              ref={setThumbRef}
              {...(project.presentationUrl
                ? {
                    role: "button",
                    tabIndex: 0,
                    "aria-label": t.presentationLabel(project.title),
                    onClick: openPresentation,
                    onKeyDown: (event: KeyboardEvent) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        openPresentation();
                      }
                    },
                    className: "focus-ring group/thumb",
                  }
                : null)}
              style={{
                cursor: project.presentationUrl ? "pointer" : undefined,
                aspectRatio: "2 / 1",
                overflow: "hidden",
                borderBottom: "1px solid rgba(19,26,39,0.08)",
                position: "relative",
                flexShrink: 0,
              }}
            >
              <motion.div
                style={{
                  width: "100%",
                  height: "100%",
                  ...(reducedMotion ? null : { scale: thumbZoom }),
                }}
              >
                <motion.div
                  style={{ width: "100%", height: "100%" }}
                  animate={{ scale: active && !reducedMotion ? 1.03 : 1 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  {project.image ? (
                    <Image
                      src={project.image}
                      alt={project.imageAlt ?? t.previewAlt(project.title)}
                      fill
                      sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1023px) calc(50vw - 48px), 365px"
                      style={{ objectFit: "cover" }}
                    />
                  ) : (
                    <div aria-hidden="true" style={{ width: "100%", height: "100%" }}>
                      {Thumb ? (
                        <Thumb reducedMotion={reducedMotion} />
                      ) : (
                        <MapThumb progress={thumbProgress} reducedMotion={reducedMotion} />
                      )}
                    </div>
                  )}
                </motion.div>
              </motion.div>
              {/* tag pill */}
              <div
                style={{
                  position: "absolute",
                  top: 12,
                  left: 12,
                  background: "rgba(252,252,249,0.92)",
                  backdropFilter: "blur(6px)",
                  border: "1px solid rgba(19,26,39,0.1)",
                  borderRadius: 9999,
                  padding: "4px 10px",
                  fontSize: 9.5,
                  fontWeight: 700,
                  letterSpacing: "0.12em",
                  color: "#202837",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                }}
              >
                <span
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: "50%",
                    background: "#5fa37a",
                    display: "inline-block",
                    flexShrink: 0,
                  }}
                />
                {project.tag}
              </div>
              {project.presentationUrl && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[rgba(30,23,48,0.42)] opacity-0 transition-opacity duration-200 group-hover/thumb:opacity-100 group-focus-visible/thumb:opacity-100"
                >
                  <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 font-sans text-xs font-semibold text-[#1E1730] shadow-lg">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
                      <path d="M3 1.8v8.4a.5.5 0 0 0 .76.43l6.6-4.2a.5.5 0 0 0 0-.86l-6.6-4.2A.5.5 0 0 0 3 1.8Z" />
                    </svg>
                    {t.presentationOverlay}
                  </span>
                </div>
              )}
            </div>

            {/* Body */}
            <div
              style={{
                padding: "18px 20px 16px",
                display: "flex",
                flexDirection: "column",
                gap: 10,
                flex: 1,
              }}
            >
              {/* eyebrow */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 10,
                  fontWeight: 600,
                  letterSpacing: "0.16em",
                  color: "var(--text-muted)",
                  textTransform: "uppercase",
                }}
              >
                <span>{project.year}</span>
                <span
                  style={{
                    width: 3,
                    height: 3,
                    borderRadius: "50%",
                    background: "#c8ccd2",
                    display: "inline-block",
                    flexShrink: 0,
                  }}
                />
                <span>{project.role}</span>
              </div>

              {/* title */}
              <h3
                style={{
                  fontFamily: "var(--font-fraunces)",
                  fontSize: 22,
                  fontWeight: 500,
                  lineHeight: 1.15,
                  color: "var(--text-primary)",
                  margin: 0,
                  letterSpacing: "-0.01em",
                }}
              >
                {project.title}
              </h3>

              {/* description */}
              <p
                style={{
                  fontSize: 13.5,
                  lineHeight: 1.6,
                  color: "var(--text-secondary)",
                  margin: 0,
                }}
              >
                {project.description}
              </p>

              {/* Optional, source-backed case-study evidence */}
              {hasEvidence && (
                <dl
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                    margin: "2px 0 0",
                    padding: "12px 14px",
                    border: "1px solid rgba(19,26,39,0.08)",
                    borderRadius: 12,
                    background: "rgba(238,241,246,0.72)",
                  }}
                >
                  {project.contribution && (
                    <div>
                      <dt
                        style={{
                          marginBottom: 3,
                          fontSize: 9.5,
                          fontWeight: 700,
                          letterSpacing: "0.14em",
                          color: "var(--text-secondary)",
                          textTransform: "uppercase",
                        }}
                      >
                        {t.contribution}
                      </dt>
                      <dd style={{ margin: 0, fontSize: 12.5, lineHeight: 1.5, color: "var(--text-primary)" }}>
                        {project.contribution}
                      </dd>
                    </div>
                  )}
                  {project.outcome && (
                    <div>
                      <dt
                        style={{
                          marginBottom: 3,
                          fontSize: 9.5,
                          fontWeight: 700,
                          letterSpacing: "0.14em",
                          color: "var(--text-secondary)",
                          textTransform: "uppercase",
                        }}
                      >
                        {t.outcome}
                      </dt>
                      <dd style={{ margin: 0, fontSize: 12.5, lineHeight: 1.5, color: "var(--text-primary)" }}>
                        {project.outcome}
                      </dd>
                    </div>
                  )}
                  {project.metricSource && (
                    <div>
                      <dt
                        style={{
                          marginBottom: 3,
                          fontSize: 9.5,
                          fontWeight: 700,
                          letterSpacing: "0.14em",
                          color: "var(--text-secondary)",
                          textTransform: "uppercase",
                        }}
                      >
                        {t.metricSource}
                      </dt>
                      <dd style={{ margin: 0, fontSize: 11.5, lineHeight: 1.5, color: "var(--text-secondary)" }}>
                        {project.metricSourceUrl ? (
                          <a
                            href={project.metricSourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${project.metricSource} (${t.newTab})`}
                            className="focus-ring -mx-0.5 inline-block rounded-sm px-0.5 py-1 underline decoration-border-strong underline-offset-2 transition-colors hover:text-accent"
                          >
                            {project.metricSource} ↗
                          </a>
                        ) : (
                          project.metricSource
                        )}
                      </dd>
                    </div>
                  )}
                </dl>
              )}

              {/* tech chips */}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 6,
                  alignItems: "center",
                  marginTop: 2,
                }}
              >
                {visibleStack.map((s) => (
                  <span
                    key={s}
                    className="stack-chip"
                    style={{
                      fontSize: 11,
                      fontWeight: 500,
                      color: "#202837",
                      background: "#eef1f6",
                      border: "1px solid rgba(19,26,39,0.06)",
                      borderRadius: 9999,
                      padding: "3.5px 10px",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {s}
                  </span>
                ))}
                {extra > 0 && (
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      color: "var(--text-muted)",
                      padding: "3.5px 4px",
                      whiteSpace: "nowrap",
                    }}
                  >
                    +{extra}
                  </span>
                )}
              </div>

              {/* Explicit links avoid nesting interactive elements inside a card-wide anchor. */}
              <nav
                aria-label={t.links(project.title)}
                style={{
                  marginTop: "auto",
                  paddingTop: 14,
                  borderTop: "1px dashed rgba(19,26,39,0.12)",
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 8,
                }}
              >
                {project.presentationUrl && (
                  <button
                    type="button"
                    onClick={openPresentation}
                    aria-haspopup="dialog"
                    className="focus-ring transition-premium-fast inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#6C5CE7] bg-[#6C5CE7] px-3 py-2 font-sans text-xs font-semibold text-white hover:border-[#5848d6] hover:bg-[#5848d6]"
                  >
                    <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
                      <path d="M3 1.8v8.4a.5.5 0 0 0 .76.43l6.6-4.2a.5.5 0 0 0 0-.86l-6.6-4.2A.5.5 0 0 0 3 1.8Z" />
                    </svg>
                    <span>{t.presentation}</span>
                  </button>
                )}
                <ProjectLink
                  href={project.link}
                  label={project.action}
                  ariaLabel={t.githubLabel(project.title)}
                  externalHint={t.newTab}
                  github
                />
                {project.demoUrl && (
                  <ProjectLink
                    href={project.demoUrl}
                    label={t.demo}
                    ariaLabel={t.demoLabel(project.title)}
                    externalHint={t.newTab}
                  />
                )}
                {project.caseStudyUrl && (
                  <ProjectLink
                    href={project.caseStudyUrl}
                    label={t.caseStudy}
                    ariaLabel={t.caseStudyLabel(project.title)}
                    externalHint={t.newTab}
                  />
                )}
              </nav>
            </div>
          </div>
        </BorderGlow>
      </motion.article>
      {project.presentationUrl && (
        <PresentationModal
          open={presentationOpen}
          onClose={closePresentation}
          title={project.title}
          deckUrl={project.presentationUrl}
          githubUrl={project.link}
          language={language}
        />
      )}
    </ScrollReveal>
  );
}
