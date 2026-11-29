import { motion, useMotionValue, useTransform, type MotionValue } from "framer-motion";
import BorderGlow from "./BorderGlow";
import ScrollReveal from "./ScrollReveal";

export interface ExperienceCardData {
  role: string;
  organization: string;
  organizationUrl?: string;
  organizationType?: string;
  period: string;
  duration: string;
  location?: string;
  workMode?: string;
  summary: string;
  highlights: readonly string[];
  technologies: readonly string[];
  year: string;
}

interface ExperienceCardProps {
  experience: ExperienceCardData;
  index: number;
  reducedMotion: boolean;
  /** Pin cards on scroll so each one slides over the last, apple.com style. */
  stack?: { progress: MotionValue<number>; total: number };
}

export default function ExperienceCard({
  experience,
  index,
  reducedMotion,
  stack,
}: ExperienceCardProps) {
  const titleId = `experience-${experience.year}-${index}-title`;

  // While stacked, every card behind the newest one recedes a little: it
  // shrinks toward its own pinned spot and dims, so the pile reads as depth.
  const idle = useMotionValue(0);
  const progress = stack?.progress ?? idle;
  const total = stack?.total ?? 1;
  const behind = Math.max(total - 1 - index, 0);
  const start = total > 1 ? index / total : 0;
  const scale = useTransform(progress, [start, 1], [1, 1 - behind * 0.04]);
  const shade = useTransform(progress, [start, 1], [0, Math.min(behind * 0.05, 0.22)]);
  const stacked = Boolean(stack) && !reducedMotion;

  return (
    <ScrollReveal
      as="li"
      delay={stacked ? 0 : index * 0.08}
      distance={32}
      parallax={stacked ? 0 : index % 2 === 0 ? -18 : -6}
      className={stacked ? "sticky" : undefined}
      style={stacked ? { top: `calc(6.5rem + ${index * 1.1}rem)`, zIndex: index + 1 } : undefined}
    >
      <motion.div
        whileHover={reducedMotion || stacked ? undefined : { y: -4 }}
        transition={{ duration: reducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="relative rounded-[1.75rem]"
        style={stacked ? { scale, transformOrigin: "50% 0%" } : undefined}
      >
        {stacked && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 rounded-[1.75rem] bg-[#1a1d2e]"
            style={{ opacity: shade }}
          />
        )}
        <BorderGlow borderRadius={28} glowRadius={30}>
          <article
            aria-labelledby={titleId}
            // Stacked cards share one height so a shorter card never lets the
            // taller one behind it peek out underneath.
            style={stacked ? { minHeight: "var(--exp-card-h, auto)" } : undefined}
            className={`grid gap-7 p-5 sm:p-7 md:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] md:gap-10 md:p-8 ${stacked ? "content-center" : ""}`}
          >
            <header className="flex flex-col">
              <div className="flex items-center justify-between gap-4">
                <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-text-muted">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="rounded-full border border-border-soft bg-bg-panel px-3 py-1 font-sans text-[11px] font-semibold tracking-[0.14em] text-text-muted">
                  {experience.year}
                </span>
              </div>

              <h3
                id={titleId}
                className="mt-5 font-serif text-[clamp(1.75rem,3vw,2.35rem)] font-medium leading-[1.08] text-text-primary"
              >
                {experience.role}
              </h3>
              <p className="mt-3 font-sans text-sm font-semibold leading-relaxed text-accent">
                {experience.organizationUrl ? (
                  <a
                    href={experience.organizationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="focus-ring relative z-20 -mx-0.5 rounded-sm px-0.5 underline decoration-accent/30 underline-offset-4 transition-colors hover:decoration-accent"
                  >
                    {experience.organization}
                    <span aria-hidden="true"> ↗</span>
                  </a>
                ) : (
                  experience.organization
                )}
                {experience.organizationType ? (
                  <>
                    <span aria-hidden="true"> · </span>
                    {experience.organizationType}
                  </>
                ) : null}
              </p>
            </header>

            <div className="flex min-w-0 flex-col">
              <div className="space-y-1.5 border-b border-border-soft pb-5 font-sans text-sm leading-relaxed text-text-muted">
                <p>
                  {experience.period}
                  <span aria-hidden="true"> · </span>
                  {experience.duration}
                </p>
                {experience.location || experience.workMode ? (
                  <p>
                    {[experience.location, experience.workMode].filter(Boolean).join(" · ")}
                  </p>
                ) : null}
              </div>

              <p className="mt-5 font-serif text-lg leading-relaxed text-text-primary md:text-xl">
                {experience.summary}
              </p>

              {experience.highlights.length > 0 ? (
                <ul className="mt-4 space-y-2 pl-5 font-sans text-sm leading-relaxed text-text-secondary marker:text-text-muted">
                  {experience.highlights.map((highlight) => (
                    <li key={highlight} className="list-disc pl-1">
                      {highlight}
                    </li>
                  ))}
                </ul>
              ) : null}

              <ul className="mt-6 flex flex-wrap gap-2">
                {experience.technologies.map((technology) => (
                  <li
                    key={technology}
                    className="rounded-full border border-border-soft bg-accent-soft px-3 py-1.5 font-sans text-[11px] font-semibold tracking-wide text-accent"
                  >
                    {technology}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </BorderGlow>
      </motion.div>
    </ScrollReveal>
  );
}
