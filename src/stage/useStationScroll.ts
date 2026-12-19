"use client";

import { useEffect } from "react";
import { SECTION_STATION, STATIONS, type StationId } from "@/stage/stations";
import { useStageStore } from "@/stage/store";

const ORDER: StationId[] = [
  "presence",
  "work.intro",
  "work.home",
  "work.browse",
  "work.product",
  "work.cart",
  "work.assistant",
  "work.orders",
  "about",
  "contact",
];

function stationFromSection(id: string | null): StationId {
  if (!id) return "presence";
  return SECTION_STATION[id] ?? "presence";
}

export function useStationScroll() {
  const dispatch = useStageStore((state) => state.dispatch);

  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-station]"));
    if (!nodes.length) return;

    const ratios = new Map<string, number>();

    const apply = () => {
      // During Aakruti present, speech owns the station → slide. Scroll IO would fight it.
      if (useStageStore.getState().workMode === "present") return;

      let bestId = "presence";
      let bestRatio = 0;
      for (const [id, ratio] of ratios) {
        if (ratio > bestRatio) {
          bestRatio = ratio;
          bestId = id;
        }
      }
      const station = stationFromSection(bestId);
      const index = ORDER.indexOf(station);
      const next = index >= 0 && index < ORDER.length - 1 ? ORDER[index + 1] : null;

      let progress = 0;
      if (bestId === "work" || bestId.startsWith("work-")) {
        const work = document.getElementById("work");
        if (work) {
          const rect = work.getBoundingClientRect();
          const total = Math.max(1, rect.height - window.innerHeight * 0.35);
          progress = Math.min(1, Math.max(0, -rect.top / total));
        }
      }

      dispatch({ type: "station", station, next, progress });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.getAttribute("data-station") || entry.target.id;
          ratios.set(id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }
        apply();
      },
      { threshold: [0, 0.2, 0.4, 0.6, 0.8, 1], rootMargin: "-20% 0px -35% 0px" },
    );

    nodes.forEach((node) => observer.observe(node));
    apply();
    return () => observer.disconnect();
  }, [dispatch]);
}

export function scrollToStation(station: StationId) {
  const sectionId =
    Object.entries(SECTION_STATION).find(([, value]) => value === station)?.[0] ?? station;
  const target =
    document.querySelector(`[data-station="${sectionId}"]`) ||
    document.getElementById(sectionId) ||
    document.getElementById(station.split(".")[0]);
  target?.scrollIntoView({ behavior: "smooth", block: "start" });
  const heading = target?.querySelector<HTMLElement>("h2, h3");
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

export function lerpStation(from: StationId, to: StationId | null, progress: number) {
  const a = STATIONS[from];
  const b = to ? STATIONS[to] : a;
  const t = Math.min(1, Math.max(0, progress));
  return {
    position: [
      a.position[0] + (b.position[0] - a.position[0]) * t,
      a.position[1] + (b.position[1] - a.position[1]) * t,
      a.position[2] + (b.position[2] - a.position[2]) * t,
    ] as [number, number, number],
    lookAt: [
      a.lookAt[0] + (b.lookAt[0] - a.lookAt[0]) * t,
      a.lookAt[1] + (b.lookAt[1] - a.lookAt[1]) * t,
      a.lookAt[2] + (b.lookAt[2] - a.lookAt[2]) * t,
    ] as [number, number, number],
    dim: Boolean(a.dim || b.dim),
  };
}
