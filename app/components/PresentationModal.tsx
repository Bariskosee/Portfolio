"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

export interface PresentationModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  deckUrl: string;
  githubUrl: string;
  language: "EN" | "TR";
}

const labels = {
  EN: {
    eyebrow: "Project presentation",
    github: "View on GitHub",
    newTab: "Open full screen",
    close: "Close presentation",
    hint: "Use ← → or click the slide to navigate. Press Esc to close.",
    frameTitle: (title: string) => `${title} presentation`,
    externalHint: "opens in a new tab",
  },
  TR: {
    eyebrow: "Proje sunumu",
    github: "GitHub'da incele",
    newTab: "Tam ekran aç",
    close: "Sunumu kapat",
    hint: "← → tuşları ya da slayta tıklayarak ilerleyin. Kapatmak için Esc.",
    frameTitle: (title: string) => `${title} sunumu`,
    externalHint: "yeni sekmede açılır",
  },
} as const;

const FOCUSABLE = 'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';

export default function PresentationModal({
  open,
  onClose,
  title,
  deckUrl,
  githubUrl,
  language,
}: PresentationModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const t = labels[language];

  useEffect(() => {
    if (!open) return;

    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusables = [...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    // The deck runs in a same-origin iframe and swallows key presses while it
    // has focus, so it reports Esc back through postMessage.
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if ((event.data as { type?: string } | null)?.type === "deck:close") onClose();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("message", onMessage);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("message", onMessage);
      previousFocus?.focus?.();
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[rgba(13,10,22,0.78)] p-3 backdrop-blur-sm animate-backdrop-fade-in sm:p-6"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="presentation-modal-title"
        onClick={(event) => event.stopPropagation()}
        className="relative flex max-h-full w-full max-w-6xl flex-col gap-3 rounded-[1.5rem] border border-white/10 bg-[#16121f] p-3 shadow-[0_30px_80px_rgba(0,0,0,0.45)] animate-modal-fade-in sm:gap-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pl-1 pr-14 sm:pr-16">
          <div className="min-w-0">
            <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-white/50">
              {t.eyebrow}
            </p>
            <h2
              id="presentation-modal-title"
              className="truncate font-serif text-xl font-medium text-white sm:text-2xl"
            >
              {title}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${t.github} (${t.externalHint})`}
              className="focus-ring inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 font-sans text-xs font-semibold text-[#16121f] transition-colors hover:bg-white/85"
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
              </svg>
              {t.github}
            </a>
            <a
              href={deckUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${t.newTab} (${t.externalHint})`}
              className="focus-ring inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-4 font-sans text-xs font-semibold text-white transition-colors hover:border-white/50 hover:bg-white/10"
            >
              {t.newTab} ↗
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.close}
              className="focus-ring absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:border-white/50 hover:bg-white/10 sm:right-5 sm:top-5"
            >
              <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <path d="M4.5 4.5l9 9M13.5 4.5l-9 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>

        <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-[#0d0a16]">
          <iframe
            ref={frameRef}
            src={deckUrl}
            title={t.frameTitle(title)}
            allow="fullscreen"
            allowFullScreen
            onLoad={() => frameRef.current?.focus()}
            className="absolute inset-0 h-full w-full border-0"
          />
        </div>

        <p className="px-1 font-sans text-[11px] text-white/45">{t.hint}</p>
      </div>
    </div>,
    document.body,
  );
}
