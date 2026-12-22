"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Reveal } from "@/components/motion/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useStageApi } from "@/components/stage/stage-context";
import { projectById, projects, workCopy } from "@/content/site";
import { cn } from "@/lib/cn";
import { useStageStore } from "@/stage/store";
import type { ProjectPanel } from "@/types/site";
import { scrollToStation } from "@/stage/useStationScroll";
import { unlockAudio } from "@/voice/audio-engine";

const PresenterCanvas = dynamic(
  () => import("@/stage/PresenterCanvas").then((mod) => mod.PresenterCanvas),
  { ssr: false, loading: () => null },
);

export function ProjectShowcase() {
  const reduce = useReducedMotion();
  const speech = useStageApi();
  const api = speech;
  const dispatch = useStageStore((state) => state.dispatch);
  const workMode = useStageStore((state) => state.workMode);
  const selectedProjectId = useStageStore((state) => state.selectedProjectId);
  const station = useStageStore((state) => state.station);
  const caption = useStageStore((state) => state.caption);
  const presence = useStageStore((state) => state.presence);
  const [notice, setNotice] = useState<string | null>(null);

  const selected = selectedProjectId ? projectById[selectedProjectId] : null;

  const activeIndex = useMemo(() => {
    if (!selected?.panels.length) return 0;
    const hit = selected.panels.findIndex((panel) => panel.station === station);
    return hit >= 0 ? hit : 0;
  }, [selected, station]);

  const activePanel = selected?.panels[activeIndex] ?? null;

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(null), 2200);
    return () => window.clearTimeout(id);
  }, [notice]);

  async function openProject(projectId: string) {
    const project = projectById[projectId];
    if (!project?.presentable) {
      setNotice(`${project?.title ?? "This project"} is coming soon.`);
      return;
    }
    api?.stop();
    await unlockAudio();
    dispatch({ type: "unlock-audio" });
    dispatch({ type: "set-audio", value: "on" });
    dispatch({ type: "work-present", projectId });
    dispatch({ type: "set-chips", chips: project.presentChips ?? ["Back to projects"] });
    document.getElementById("work")?.scrollIntoView({ behavior: "smooth", block: "start" });
    const first = project.panels[0];
    if (first) dispatch({ type: "station", station: first.station, next: null, progress: 0 });
    // Each line carries its own Point gesture + station → slide advances with the audio.
    await api?.playLines(
      project.panels.map((panel) => panel.lineId),
      { expression: "Confident" },
    );
  }

  function backToGallery() {
    api?.stop();
    dispatch({ type: "work-gallery" });
    // Reset camera station before home StageCanvas remounts (CameraRig reads store.station).
    dispatch({ type: "station", station: "presence", next: null, progress: 0 });
    dispatch({
      type: "set-chips",
      chips: ["Show me Aakruti", "Show me the attendance app", "Who are you?"],
    });
    window.requestAnimationFrame(() => {
      scrollToStation("presence");
    });
  }

  async function seekSlide(panel: ProjectPanel) {
    api?.stop();
    dispatch({ type: "station", station: panel.station, next: null, progress: 0 });
    await unlockAudio();
    dispatch({ type: "unlock-audio" });
    dispatch({ type: "set-audio", value: "on" });
    await api?.playLines([panel.lineId], { expression: "Confident" });
  }

  if (workMode === "present" && selected && activePanel) {
    return (
      <Section
        id="work"
        labelledBy="work-title"
        station="work"
        inset={false}
        className="px-0 pb-2 pt-16 max-lg:flex max-lg:h-[calc(100svh-4.75rem)] max-lg:min-h-[calc(100svh-4.75rem)] max-lg:flex-col max-lg:overflow-hidden max-lg:pt-3 lg:pb-14 lg:pt-24"
      >
        {/* Station anchors for speak → slide sync (no scroll fighting) */}
        <div className="sr-only" aria-hidden>
          {selected.panels.map((panel) => (
            <div key={panel.id} id={`work-${panel.id}`} data-station={`work-${panel.id}`} />
          ))}
        </div>

        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 md:px-8">
          <div className="mb-3 rounded-[var(--radius-lg)] bg-ivory/90 px-3 py-2 backdrop-blur-sm lg:mb-6 lg:px-5 lg:py-4">
            <p className="text-[0.68rem] font-medium uppercase tracking-[0.18em] text-muted">
              Live presentation
            </p>
            <h2
              id="work-title"
              className="mt-1 font-display text-2xl font-medium tracking-[-0.03em] text-ink lg:text-4xl"
            >
              {selected.title}
            </h2>
            <div className="mt-2 flex flex-wrap gap-2 lg:mt-4">
              <button type="button" className="ui-chip px-3.5 py-2 text-[0.8rem]" onClick={backToGallery}>
                Back to projects
              </button>
              {selected.demoUrl ? (
                <a
                  href={selected.demoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ui-btn px-4 py-2 text-[0.8rem]"
                >
                  Open live demo
                </a>
              ) : null}
              {selected.repoUrl ? (
                <a
                  href={selected.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ui-chip px-3.5 py-2 text-[0.8rem]"
                >
                  View code
                </a>
              ) : null}
            </div>
            {selected.stack.length ? (
              <p className="mt-2 hidden text-[0.75rem] text-muted sm:block">
                Built with {selected.stack.join(" · ")}
              </p>
            ) : null}
          </div>

          <div className="flex min-h-0 flex-1 flex-row items-end gap-3 sm:gap-5 lg:gap-8">
            <div className="relative z-20 h-[min(36svh,260px)] w-[42%] max-w-[300px] shrink-0 sm:w-[34%] lg:h-[min(66svh,600px)] lg:w-[360px] lg:max-w-[360px]">
              <p className="mb-2 text-[0.65rem] font-medium uppercase tracking-[0.16em] text-ink/55">
                Presenter
              </p>
              <div className="relative h-[calc(100%-1.25rem)] w-full overflow-hidden rounded-[var(--radius-lg)]">
                <PresenterCanvas
                  track={speech.track}
                  getTime={speech.getTime}
                  speaking={presence === "speaking"}
                />
              </div>
            </div>

            <div className="min-w-0 flex-1 self-center rounded-[var(--radius-xl)] border border-line bg-ivory/92 p-2 shadow-[var(--shadow)] backdrop-blur-sm sm:p-4">
              <p className="mb-2 text-[0.65rem] font-medium uppercase tracking-[0.16em] text-ink/55">
                Projection
              </p>
              <div className="rounded-md border border-black/15 bg-[#1a1f24] p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.35)] sm:p-2">
                <div className="relative aspect-[16/10] overflow-hidden rounded-sm bg-white">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activePanel.id}
                      className="absolute inset-0"
                      initial={reduce ? false : { opacity: 0.15 }}
                      animate={{ opacity: 1 }}
                      exit={reduce ? undefined : { opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Image
                        src={activePanel.image}
                        alt={`${selected.title} — ${activePanel.label}`}
                        fill
                        className="object-contain object-center"
                        sizes="(max-width: 1280px) 70vw, 900px"
                        priority
                        unoptimized
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              <div className="mt-2 flex flex-wrap items-start justify-between gap-2 sm:mt-3">
                <p className="text-[0.65rem] font-medium uppercase tracking-[0.16em] text-ink/70 sm:text-[0.72rem]">
                  {String(activeIndex + 1).padStart(2, "0")} /{" "}
                  {String(selected.panels.length).padStart(2, "0")} · {activePanel.label}
                </p>
                <p className="max-w-xl text-right text-[0.72rem] leading-snug text-ink/65 max-lg:hidden sm:text-[0.8rem]">
                  {presence === "speaking" || presence === "thinking"
                    ? caption || selected.overview
                    : selected.overview}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-2 flex shrink-0 gap-2 overflow-x-auto pb-1 lg:mt-5" aria-label="Presentation slides">
            {selected.panels.map((panel, index) => {
              const active = panel.id === activePanel.id;
              return (
                <button
                  key={panel.id}
                  type="button"
                  onClick={() => {
                    void seekSlide(panel);
                  }}
                  className={cn(
                    "relative h-12 w-24 shrink-0 overflow-hidden rounded-md border transition lg:h-16 lg:w-28",
                    active ? "border-plum ring-2 ring-plum/30" : "border-line opacity-70 hover:opacity-100",
                  )}
                  aria-label={`Show ${panel.label}`}
                  aria-current={active ? "true" : undefined}
                >
                  <Image
                    src={panel.image}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="112px"
                    unoptimized
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-black/55 px-1 py-0.5 text-[0.6rem] uppercase tracking-wide text-white">
                    {String(index + 1).padStart(2, "0")} {panel.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </Section>
    );
  }

  return (
    <Section id="work" labelledBy="work-title" station="work">
      <SectionHeading id="work-title" eyebrow={workCopy.eyebrow} title={workCopy.title}>
        {workCopy.intro}
      </SectionHeading>

      {notice ? (
        <p role="status" className="mt-4 text-sm text-plum">
          {notice}
        </p>
      ) : null}

      <div className="mt-12 grid gap-5 sm:grid-cols-2">
        {projects.map((project, index) => {
          const selectable = project.presentable === true;
          return (
            <Reveal key={project.id} delay={index * 0.06}>
              <motion.button
                type="button"
                onClick={() => void openProject(project.id)}
                whileHover={reduce || !selectable ? undefined : { y: -4, scale: 1.01 }}
                transition={{ type: "spring", stiffness: 320, damping: 22 }}
                className={cn(
                  "group relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-xl)] text-left",
                  "border border-line bg-[#f3ebe0] shadow-[var(--shadow-soft)]",
                  selectable ? "cursor-pointer" : "cursor-default",
                )}
                aria-label={
                  selectable
                    ? `Open ${project.title} presentation`
                    : `${project.title}, coming soon`
                }
              >
                <Image
                  src={project.cover}
                  alt=""
                  fill
                  className={cn(
                    "object-contain object-center p-1 transition duration-700",
                    selectable && "group-hover:scale-[1.02]",
                    !selectable && "opacity-90",
                  )}
                  sizes="(max-width: 640px) 100vw, 50vw"
                  unoptimized
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 from-10% via-black/40 via-45% to-transparent to-75%" />
                <div className="absolute inset-x-0 bottom-0 p-4 md:p-5">
                  <p className="hidden text-[0.68rem] font-medium uppercase tracking-[0.18em] text-white/80 sm:block">
                    {project.index} · {project.role}
                  </p>
                  <h3 className="mt-1.5 font-display text-2xl font-medium tracking-[-0.03em] text-white md:text-3xl">
                    {project.title}
                  </h3>
                  {!selectable ? (
                    <p className="mt-1.5 text-[0.8rem] text-white/80">Coming soon</p>
                  ) : (
                    <p className="mt-1.5 text-[0.8rem] text-white/85">Tap to present</p>
                  )}
                </div>
              </motion.button>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
