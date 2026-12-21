import type { DialogueLineId } from "@/content/dialogue";
import type { StationId } from "@/stage/stations";

export type NavLink = {
  href: string;
  label: string;
};

export type ProjectPanel = {
  /** Unique across all projects: it becomes the `work-<id>` anchor. */
  id: string;
  label: string;
  image: string;
  station: StationId;
  /** Narration for this slide; its station advances the projection. */
  lineId: DialogueLineId;
};

export type Project = {
  id: string;
  index: string;
  title: string;
  role: string;
  overview: string;
  features: readonly string[];
  stack: readonly string[];
  cover: string;
  demoUrl?: string;
  /** Only set for public repos: a private link is a 404 for visitors. */
  repoUrl?: string;
  panels: readonly ProjectPanel[];
  /** Suggested questions shown while this project is presented. */
  presentChips?: readonly string[];
  /** When false, cover shows in gallery but is not presentable yet. */
  presentable?: boolean;
  upcoming?: boolean;
};

export type Principle = {
  title: string;
  text: string;
};

export type Layer = {
  name: string;
  detail: string;
};

export type Outcome = {
  title: string;
  text: string;
};
