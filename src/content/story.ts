import type { DialogueLineId } from "@/content/dialogue";
import type { StationId } from "@/stage/stations";
import type { BodyClipName } from "@/stage/character/model-contract";

export type StoryBeat = {
  lineId: DialogueLineId;
  station: StationId;
  gesture?: BodyClipName;
};

export const storyBeats: readonly StoryBeat[] = [
  { lineId: "a1-hello", station: "presence", gesture: "Wave" },
  { lineId: "a1-role", station: "presence" },
  { lineId: "a1-invite", station: "work.intro" },
  { lineId: "a2-aakruti", station: "work.home", gesture: "Point" },
  { lineId: "a2-browse", station: "work.browse" },
  { lineId: "a2-product", station: "work.product" },
  { lineId: "a2-cart", station: "work.cart" },
  { lineId: "a2-assistant", station: "work.assistant" },
  { lineId: "a2-orders", station: "work.orders" },
  { lineId: "a2-stack", station: "work.home" },
  { lineId: "a3-learn", station: "about" },
  { lineId: "a3-ai", station: "about" },
  { lineId: "a3-numbers", station: "about" },
  { lineId: "a4-next", station: "contact" },
  { lineId: "a4-contact", station: "contact" },
  { lineId: "a4-thanks", station: "contact" },
];
