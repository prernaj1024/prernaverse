import type { VisemeName } from "@/stage/character/model-contract";

export type VisemeCue = {
  t: number;
  viseme: VisemeName;
};

export type SentenceCue = {
  t: number;
  end: number;
  text: string;
};

export type VisemeTrack = {
  id: string;
  duration: number;
  visemes: VisemeCue[];
  sentences: SentenceCue[];
};
