export const STATION_IDS = [
  "presence",
  "work.intro",
  "work.home",
  "work.browse",
  "work.product",
  "work.cart",
  "work.assistant",
  "work.orders",
  "work.att-dashboard",
  "work.att-checkin",
  "work.att-calendar",
  "work.att-leave",
  "work.att-salary",
  "work.att-hindi",
  "about",
  "contact",
] as const;

export type StationId = (typeof STATION_IDS)[number];

export type StationCamera = {
  position: readonly [number, number, number];
  lookAt: readonly [number, number, number];
  dim?: boolean;
};

/** Left-side character framing for all work present stations (panels own the right). */
const PRESENT_LEFT: StationCamera = {
  position: [1.2, 1.42, 3.05],
  lookAt: [-0.2, 1.22, 0],
};

/** World-space camera targets for each station. Character stands at origin facing +Z. */
export const STATIONS: Record<StationId, StationCamera> = {
  presence: {
    // Pulled back and aimed at the upper body so face, torso, and gestures
    // stay above the Ask Prerna panel.
    position: [0.08, 1.58, 4.15],
    lookAt: [0, 1.08, 0],
  },
  "work.intro": {
    position: [0.4, 1.5, 4.15],
    lookAt: [0.05, 1.28, 0],
  },
  "work.home": { ...PRESENT_LEFT },
  "work.browse": { ...PRESENT_LEFT },
  "work.product": { ...PRESENT_LEFT },
  "work.cart": { ...PRESENT_LEFT },
  "work.assistant": { ...PRESENT_LEFT },
  "work.orders": { ...PRESENT_LEFT },
  "work.att-dashboard": { ...PRESENT_LEFT },
  "work.att-checkin": { ...PRESENT_LEFT },
  "work.att-calendar": { ...PRESENT_LEFT },
  "work.att-leave": { ...PRESENT_LEFT },
  "work.att-salary": { ...PRESENT_LEFT },
  "work.att-hindi": { ...PRESENT_LEFT },
  about: {
    position: [0.12, 1.5, 4.2],
    lookAt: [0, 1.32, 0],
  },
  contact: {
    position: [0.14, 1.52, 4.4],
    lookAt: [0, 1.28, 0],
  },
};

/** Sections that share the about framing (dimmed). */
export const SECTION_STATION: Record<string, StationId> = {
  presence: "presence",
  work: "work.intro",
  "work-home": "work.home",
  "work-browse": "work.browse",
  "work-product": "work.product",
  "work-cart": "work.cart",
  "work-assistant": "work.assistant",
  "work-orders": "work.orders",
  "work-att-dashboard": "work.att-dashboard",
  "work-att-checkin": "work.att-checkin",
  "work-att-calendar": "work.att-calendar",
  "work-att-leave": "work.att-leave",
  "work-att-salary": "work.att-salary",
  "work-att-hindi": "work.att-hindi",
  about: "about",
  system: "about",
  impact: "about",
  contact: "contact",
};
