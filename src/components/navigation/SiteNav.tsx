"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PauseStageButton, SoundToggle } from "@/components/stage/StageControls";
import { navLinks, site } from "@/content/site";
import { cn } from "@/lib/cn";
import { useStageStore } from "@/stage/store";
import { ThemeToggle } from "@/theme/ThemeToggle";

function leavePresentation() {
  if (useStageStore.getState().workMode === "present") {
    useStageStore.getState().dispatch({ type: "work-gallery" });
  }
}

export function SiteNav({
  onHello,
  onStory,
  storyPlaying,
}: {
  onHello: () => void;
  onStory: () => void;
  storyPlaying: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const mode = useStageStore((state) => state.mode);
  const progress = useStageStore((state) => state.loadProgress);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const controls = (
    <>
      {mode === "loading" ? (
        <p className="ui-chip px-3 py-2 text-[0.75rem] font-medium text-muted">
          Loading {Math.round(progress * 100)}%
        </p>
      ) : null}
      <button type="button" onClick={onHello} className="ui-btn px-3.5 py-2 text-[0.8rem]">
        Say hello
      </button>
      <button
        type="button"
        onClick={onStory}
        className={cn(
          "ui-chip px-3 py-2 text-[0.8rem] font-medium text-muted",
          storyPlaying && "border-plum/40 text-plum",
        )}
      >
        {storyPlaying ? "Tour…" : "Tour"}
      </button>
      <ThemeToggle />
      <SoundToggle />
      <PauseStageButton />
    </>
  );

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 border-b transition-colors duration-300",
        scrolled || open ? "border-line bg-ivory/92 backdrop-blur-md" : "border-transparent bg-ivory/70 backdrop-blur-md",
      )}
    >
      <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
        <a
          href="#presence"
          className="flex min-w-0 items-center gap-2.5"
          onClick={leavePresentation}
        >
          <span className="ui-mark grid size-8 shrink-0 place-items-center font-display text-sm font-semibold">
            P
          </span>
          <span className="truncate font-display text-[0.92rem] font-semibold tracking-[-0.02em] text-ink">
            {site.name}
          </span>
        </a>

        <div className="hidden items-center gap-6 lg:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={leavePresentation}
              className="text-[0.8rem] font-medium text-muted transition-colors hover:text-ink"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-2 lg:flex">{controls}</div>

        <div className="flex items-center gap-2 lg:hidden">
          <button type="button" onClick={onHello} className="ui-btn px-3 py-2 text-[0.8rem]">
            Say hello
          </button>
          <button
            type="button"
            className="relative size-10 rounded-[var(--radius-sm)] border border-line bg-paper"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            <span
              className={cn(
                "absolute left-2.5 right-2.5 h-px bg-ink transition",
                open ? "top-1/2 rotate-45" : "top-[14px]",
              )}
            />
            <span
              className={cn(
                "absolute left-2.5 right-2.5 h-px bg-ink transition",
                open ? "top-1/2 -rotate-45" : "top-[24px]",
              )}
            />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-nav"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="border-t border-line bg-ivory px-4 py-5 lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => {
                    leavePresentation();
                    setOpen(false);
                  }}
                  className="px-1 py-3 font-display text-xl font-medium tracking-tight text-ink"
                >
                  {link.label}
                </a>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  onStory();
                  setOpen(false);
                }}
                className={cn(
                  "ui-chip px-3.5 py-2 text-[0.8rem] font-medium text-muted",
                  storyPlaying && "border-plum/40 text-plum",
                )}
              >
                {storyPlaying ? "Tour…" : "Tour"}
              </button>
              <ThemeToggle />
              <SoundToggle />
              <PauseStageButton />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}

/** Kept so StageRoot can keep the existing StageHud name for header chrome. */
export function StageHud(props: {
  onHello: () => void;
  onStory: () => void;
  storyPlaying: boolean;
}) {
  return <SiteNav {...props} />;
}
