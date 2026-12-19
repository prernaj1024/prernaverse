export type NavLink = {
  href: string;
  label: string;
};

export type ProjectPanel = {
  id: string;
  label: string;
  image: string;
  station:
    | "work.intro"
    | "work.home"
    | "work.browse"
    | "work.product"
    | "work.cart"
    | "work.assistant"
    | "work.orders";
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
  panels: readonly ProjectPanel[];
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
