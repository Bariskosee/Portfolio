"use client";

import { useEffect, useRef, useState } from "react";
import {
  siPython, siPytorch, siScikitlearn, siHuggingface, siFastapi, siApachekafka,
  siDocker, siPostgresql, siRedis, siSupabase, siTypescript, siNextdotjs,
  siReact, siOpenjdk, siSpring, siSwift, siGit,
} from "simple-icons";

type Language = "EN" | "TR";
type CategoryId = "ai" | "data" | "systems" | "product";

interface Tech {
  name: string;
  /** Brand mark drawn on the sphere; concept skills without one only appear as chips. */
  icon?: { path: string; hex: string };
  categories: readonly CategoryId[];
}

const TECHS: readonly Tech[] = [
  { name: "PyTorch", icon: siPytorch, categories: ["ai"] },
  { name: "scikit-learn", icon: siScikitlearn, categories: ["ai", "data"] },
  { name: "Sentence Transformers", icon: siHuggingface, categories: ["ai"] },
  { name: "NLP", categories: ["ai"] },
  { name: "RAG", categories: ["ai"] },
  { name: "Multi-Agent Systems", categories: ["ai"] },
  { name: "Python", icon: siPython, categories: ["ai", "data"] },
  { name: "PostgreSQL", icon: siPostgresql, categories: ["data"] },
  { name: "Supabase · PostGIS", icon: siSupabase, categories: ["data"] },
  { name: "Redis", icon: siRedis, categories: ["data", "systems"] },
  { name: "EDA & Feature Engineering", categories: ["data"] },
  { name: "FastAPI", icon: siFastapi, categories: ["systems"] },
  { name: "Kafka", icon: siApachekafka, categories: ["systems"] },
  { name: "Docker", icon: siDocker, categories: ["systems"] },
  { name: "Java · Spring Boot", icon: siSpring, categories: ["systems"] },
  { name: "Java", icon: siOpenjdk, categories: ["systems"] },
  { name: "Git", icon: siGit, categories: ["systems"] },
  { name: "TypeScript", icon: siTypescript, categories: ["product"] },
  { name: "Next.js", icon: siNextdotjs, categories: ["product"] },
  { name: "React", icon: siReact, categories: ["product"] },
  { name: "Swift · SwiftUI", icon: siSwift, categories: ["product"] },
];

const CATEGORIES: readonly {
  id: CategoryId;
  label: Record<Language, string>;
  blurb: Record<Language, string>;
  items: readonly string[];
}[] = [
  {
    id: "ai",
    label: { EN: "AI & Machine Learning", TR: "Yapay Zekâ & Makine Öğrenmesi" },
    blurb: {
      EN: "Language models, retrieval and agents, from prototype to evaluation.",
      TR: "Dil modelleri, erişim ve ajanlar; prototipten değerlendirmeye.",
    },
    items: ["PyTorch", "scikit-learn", "Sentence Transformers", "NLP", "RAG", "Multi-Agent Systems"],
  },
  {
    id: "data",
    label: { EN: "Data & Evaluation", TR: "Veri & Değerlendirme" },
    blurb: { EN: "Preparing data and measuring what a model does.", TR: "Veriyi hazırlamak, modelin ne yaptığını ölçmek." },
    items: ["Python", "EDA & Feature Engineering", "PostgreSQL", "Supabase · PostGIS", "Redis"],
  },
  {
    id: "systems",
    label: { EN: "Backend & Systems", TR: "Backend & Sistemler" },
    blurb: { EN: "Serving models reliably at scale.", TR: "Modelleri ölçekte güvenilir biçimde sunmak." },
    items: ["FastAPI", "Kafka", "Docker", "Java · Spring Boot", "Git"],
  },
  {
    id: "product",
    label: { EN: "Web & Mobile", TR: "Web & Mobil" },
    blurb: { EN: "Interfaces that put AI in people's hands.", TR: "Yapay zekâyı insanların eline ulaştıran arayüzler." },
    items: ["TypeScript", "Next.js", "React", "Swift · SwiftUI"],
  },
];

const CONCEPT_COLOR = "#6C5CE7";
const NODES = TECHS.filter((tech) => tech.icon);
const TECH_BY_NAME = new Map(TECHS.map((tech) => [tech.name, tech]));

/** Very dark brand marks read better as the site's ink than as pure black. */
function brandColor(hex: string) {
  return hex === "000000" || hex === "231F20" || hex === "1C2024" ? "#1a1d2e" : `#${hex}`;
}

interface Vec3 { x: number; y: number; z: number }

/** Evenly spread points on a unit sphere (Fibonacci lattice). */
function fibonacciSphere(count: number): Vec3[] {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    return { x: Math.cos(theta) * r, y, z: Math.sin(theta) * r };
  });
}

const POINTS = fibonacciSphere(NODES.length);

/** Each node links to its three nearest neighbours, like a sparse neural mesh. */
const EDGES: [number, number][] = (() => {
  const seen = new Set<string>();
  const edges: [number, number][] = [];
  POINTS.forEach((p, i) => {
    POINTS.map((q, j) => ({ j, d: (p.x - q.x) ** 2 + (p.y - q.y) ** 2 + (p.z - q.z) ** 2 }))
      .filter(({ j }) => j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, 3)
      .forEach(({ j }) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (!seen.has(key)) {
          seen.add(key);
          edges.push(i < j ? [i, j] : [j, i]);
        }
      });
  });
  return edges;
})();

interface Pulse { edge: number; start: number; duration: number; reverse: boolean }

function makeIcon(tech: Tech): HTMLImageElement | null {
  if (!tech.icon) return null;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="${brandColor(tech.icon.hex)}" d="${tech.icon.path}"/></svg>`;
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  return img;
}

interface TechSphereProps {
  language?: Language;
}

export function TechSphere({ language = "TR" }: TechSphereProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [focus, setFocus] = useState<CategoryId | null>(null);
  const focusRef = useRef<CategoryId | null>(null);

  useEffect(() => {
    focusRef.current = focus;
  }, [focus]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctxOrNull = canvas.getContext("2d");
    if (!ctxOrNull) return;
    const ctx = ctxOrNull;
    const canvasEl = canvas;
    const containerEl = container;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = motionQuery.matches;
    let dpr = window.devicePixelRatio || 1;
    let width = 0;
    let height = 0;
    let frame: number | null = null;
    let last: number | null = null;
    let time = 0;
    let visible = !document.hidden;
    let inView = false;
    let nextPulse = 0;
    const pulses: Pulse[] = [];
    // Pointer steers the sphere a little; both values ease toward their targets.
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    // Per-node emphasis eases between dimmed and lit as categories are hovered.
    const emphasis = NODES.map(() => 1);

    const icons = NODES.map(makeIcon);

    function project(p: Vec3, rotY: number, rotX: number) {
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.x * sinY + p.z * cosY;
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const y2 = p.y * cosX - z1 * sinX;
      const z2 = p.y * sinX + z1 * cosX;
      const radius = Math.min(width * 0.36, height * 0.4);
      const camera = 3;
      const scale = camera / (camera - z2);
      return {
        x: width / 2 + x1 * radius * scale,
        y: height / 2 + y2 * radius * scale,
        z: z2,
        scale,
        depth: (z2 + 1) / 2,
      };
    }

    function drawBadge(x: number, y: number, size: number, index: number, alpha: number) {
      const half = size / 2;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.shadowColor = "rgba(17, 24, 39, 0.16)";
      ctx.shadowBlur = size * 0.35;
      ctx.shadowOffsetY = size * 0.1;
      ctx.fillStyle = "rgba(252, 252, 249, 0.97)";
      ctx.beginPath();
      ctx.roundRect(-half, -half, size, size, size * 0.28);
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = "rgba(19, 26, 39, 0.08)";
      ctx.lineWidth = 1;
      ctx.stroke();
      const img = icons[index];
      if (img && img.complete && img.naturalWidth > 0) {
        const iconSize = size * 0.54;
        ctx.drawImage(img, -iconSize / 2, -iconSize / 2, iconSize, iconSize);
      }
      ctx.restore();
    }

    function draw(seconds: number, dt: number) {
      if (width <= 0 || height <= 0) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3);
      pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3);
      const rotY = seconds * 0.16 + pointer.x * 0.55;
      const rotX = -0.32 + pointer.y * 0.3;

      const active = focusRef.current;
      NODES.forEach((tech, i) => {
        const target = !active || tech.categories.includes(active) ? 1 : 0.06;
        emphasis[i] += (target - emphasis[i]) * Math.min(1, dt * 8);
      });

      const projected = POINTS.map((p) => project(p, rotY, rotX));
      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width * 0.36, height * 0.4);

      // Breathing core: the "model" every tool feeds into.
      const breath = 0.85 + Math.sin(seconds * 1.4) * 0.15;
      const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 0.75 * breath);
      core.addColorStop(0, "rgba(108, 92, 231, 0.20)");
      core.addColorStop(0.45, "rgba(108, 92, 231, 0.07)");
      core.addColorStop(1, "rgba(108, 92, 231, 0)");
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.75 * breath, 0, Math.PI * 2);
      ctx.fill();

      // Faint orbit ring for structure.
      ctx.strokeStyle = "rgba(32, 40, 55, 0.06)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius * 1.08, radius * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Synapses.
      EDGES.forEach(([a, b]) => {
        const pa = projected[a];
        const pb = projected[b];
        const depth = (pa.depth + pb.depth) / 2;
        const lit = Math.min(emphasis[a], emphasis[b]);
        ctx.strokeStyle =
          active && lit > 0.6
            ? `rgba(108, 92, 231, ${0.18 + depth * 0.3})`
            : `rgba(32, 40, 55, ${(0.04 + depth * 0.1) * (0.4 + lit * 0.6)})`;
        ctx.lineWidth = 0.6 + depth * 0.8;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      });

      // Signals firing along synapses.
      if (!reduced && seconds >= nextPulse) {
        const candidates = active
          ? EDGES.map((_, i) => i).filter((i) => emphasis[EDGES[i][0]] > 0.6 && emphasis[EDGES[i][1]] > 0.6)
          : EDGES.map((_, i) => i);
        if (candidates.length > 0) {
          pulses.push({
            edge: candidates[Math.floor(Math.random() * candidates.length)],
            start: seconds,
            duration: 0.9 + Math.random() * 0.6,
            reverse: Math.random() > 0.5,
          });
        }
        nextPulse = seconds + (active ? 0.09 : 0.16);
      }
      for (let k = pulses.length - 1; k >= 0; k--) {
        const pulse = pulses[k];
        const t = (seconds - pulse.start) / pulse.duration;
        if (t >= 1) {
          pulses.splice(k, 1);
          continue;
        }
        const [a, b] = EDGES[pulse.edge];
        const from = projected[pulse.reverse ? b : a];
        const to = projected[pulse.reverse ? a : b];
        const eased = t * t * (3 - 2 * t);
        const px = from.x + (to.x - from.x) * eased;
        const py = from.y + (to.y - from.y) * eased;
        const depth = from.depth + (to.depth - from.depth) * eased;
        const fade = Math.sin(Math.PI * t);
        const glow = ctx.createRadialGradient(px, py, 0, px, py, 9);
        glow.addColorStop(0, `rgba(142, 128, 242, ${0.85 * fade * (0.4 + depth * 0.6)})`);
        glow.addColorStop(1, "rgba(142, 128, 242, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(px, py, 9, 0, Math.PI * 2);
        ctx.fill();
      }

      // Nodes, back to front.
      projected
        .map((p, i) => ({ ...p, i }))
        .sort((a, b) => a.z - b.z)
        .forEach((p) => {
          const size = 46 * p.scale * (0.78 + p.depth * 0.22) * (0.9 + emphasis[p.i] * 0.1);
          const alpha = (0.28 + p.depth * 0.72) * (0.12 + emphasis[p.i] * 0.88);
          drawBadge(p.x, p.y, size, p.i, alpha);
        });
    }

    const canAnimate = () => !reduced && inView && visible;

    function tick(timestamp: number) {
      frame = null;
      if (!canAnimate()) {
        last = null;
        return;
      }
      const dt = last === null ? 0 : Math.min((timestamp - last) / 1000, 0.1);
      last = timestamp;
      time += dt;
      draw(time, dt);
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      if (canAnimate()) {
        if (frame === null) frame = requestAnimationFrame(tick);
        return;
      }
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      last = null;
      draw(time, 1);
    }

    function resize() {
      const rect = containerEl.getBoundingClientRect();
      dpr = window.devicePixelRatio || 1;
      width = rect.width;
      height = rect.height;
      canvasEl.width = Math.max(1, Math.round(width * dpr));
      canvasEl.height = Math.max(1, Math.round(height * dpr));
      canvasEl.style.width = `${width}px`;
      canvasEl.style.height = `${height}px`;
      draw(time, 1);
    }

    const onPointerMove = (event: PointerEvent) => {
      const rect = containerEl.getBoundingClientRect();
      pointer.tx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.ty = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      if (!canAnimate()) draw(time, 1);
    };
    const onPointerLeave = () => {
      pointer.tx = 0;
      pointer.ty = 0;
    };
    const onVisibility = () => {
      visible = !document.hidden;
      sync();
    };
    const onMotion = (event: MediaQueryListEvent) => {
      reduced = event.matches;
      sync();
    };
    const onIconLoad = () => {
      if (!canAnimate()) draw(time, 1);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(containerEl);
    const intersection = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    intersection.observe(containerEl);
    containerEl.addEventListener("pointermove", onPointerMove);
    containerEl.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibility);
    motionQuery.addEventListener("change", onMotion);
    icons.forEach((img) => img?.addEventListener("load", onIconLoad));

    resize();
    sync();

    // Hover changes need a redraw even when the loop is paused.
    const focusTimer = window.setInterval(() => {
      if (!canAnimate()) draw(time, 1);
    }, 120);

    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      window.clearInterval(focusTimer);
      resizeObserver.disconnect();
      intersection.disconnect();
      containerEl.removeEventListener("pointermove", onPointerMove);
      containerEl.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      motionQuery.removeEventListener("change", onMotion);
      icons.forEach((img) => img?.removeEventListener("load", onIconLoad));
    };
  }, []);

  return (
    <div className="flex w-full flex-col gap-8">
      <div ref={containerRef} className="relative h-[320px] w-full sm:h-[400px] md:h-[480px]">
        <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none block" />
      </div>

      <div
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1fr]"
        role="group"
        aria-label={language === "TR" ? "Teknoloji yetkinlikleri" : "Technology skills"}
        onMouseLeave={() => setFocus(null)}
      >
        {CATEGORIES.map((category) => {
          const featured = category.id === "ai";
          const dimmed = focus !== null && focus !== category.id;
          return (
            <section
              key={category.id}
              tabIndex={0}
              onMouseEnter={() => setFocus(category.id)}
              onFocus={() => setFocus(category.id)}
              onBlur={() => setFocus(null)}
              className={`focus-ring rounded-2xl border p-5 transition-[opacity,transform,box-shadow] duration-300 ease-out ${
                featured
                  ? "border-transparent bg-[#16121f] text-white shadow-[0_18px_40px_rgba(22,18,31,0.25)]"
                  : "border-border-soft bg-surface-raised shadow-soft"
              } ${dimmed ? "opacity-55" : "opacity-100"} ${focus === category.id ? "-translate-y-1" : ""}`}
            >
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={`size-1.5 rounded-full ${featured ? "bg-[#8E80F2] shadow-[0_0_10px_#8E80F2]" : "bg-accent"}`}
                />
                <h3
                  className={`font-sans text-xs font-semibold uppercase tracking-[0.12em] ${
                    featured ? "text-white/85" : "text-text-secondary"
                  }`}
                >
                  {category.label[language]}
                </h3>
              </div>
              <p className={`mt-2 font-sans text-[13px] leading-relaxed ${featured ? "text-white/60" : "text-text-muted"}`}>
                {category.blurb[language]}
              </p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {category.items.map((name) => {
                  const tech = TECH_BY_NAME.get(name);
                  const color = tech?.icon ? brandColor(tech.icon.hex) : CONCEPT_COLOR;
                  return (
                    <li
                      key={name}
                      className={`inline-flex min-h-8 items-center gap-2 rounded-full border px-3 py-1.5 font-sans text-[13px] font-medium leading-none ${
                        featured
                          ? "border-white/12 bg-white/[0.06] text-white"
                          : "border-border-soft bg-bg-surface text-text-primary"
                      }`}
                    >
                      {tech?.icon ? (
                        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-3.5 shrink-0">
                          <path d={tech.icon.path} fill={featured && color === "#1a1d2e" ? "#ffffff" : color} />
                        </svg>
                      ) : (
                        <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ backgroundColor: featured ? "#8E80F2" : color }} />
                      )}
                      {name}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
