import type {
  Layer,
  NavLink,
  Outcome,
  Principle,
  Project,
} from "@/types/site";

export const site = {
  name: "PRERNAVERSE",
  title: "PRERNAVERSE",
  description:
    "Prerna is a software development intern building full-stack web apps and practical AI workflows.",
} as const;

export const navLinks: readonly NavLink[] = [
  { href: "#presence", label: "Home" },
  { href: "#work", label: "Projects" },
  { href: "#about", label: "About" },
  { href: "#system", label: "System" },
  { href: "#contact", label: "Contact" },
];

export const hero = {
  eyebrow: "Software Development Intern",
  title: "Prerna",
  mark: ".OS",
  lede: "I build full-stack web apps and practical AI workflows.",
  primary: { href: "#work", label: "View projects" },
  secondary: { href: "#contact", label: "Get in touch" },
} as const;

export const characterCopy = {
  label: "Prerna",
} as const;

export const assistantCopy = {
  eyebrow: "Ask Prerna",
  title: "Ask Prerna",
  summary:
    "Known topics use recorded lines. Unknown questions can use live voice when free-tier keys are set.",
  fieldLabel: "Message",
  placeholder: "Ask about Aakruti, how she works, or this site…",
  action: "Ask",
  idle: "Tap a prompt, tap Mic, or type a question.",
  listening: "Listening",
  thinking: "Thinking",
  empty: "Ask something first.",
  liveChecking: "Checking live voice…",
  liveReady: "Live voice on for new questions (free-tier keys). Known topics stay recorded.",
  liveUnavailable:
    "Live voice off — add free Gemini + ElevenLabs keys in .env.local. Recorded answers still work.",
  liveQuota: "Live voice resting until free quota resets. Recorded answers still work.",
  liveThinking: "Thinking of a live reply…",
  liveFetching: "Getting a live answer…",
  liveFailed: "Live voice missed that — using a recorded fallback.",
  liveVoicePlan:
    "That ElevenLabs voice needs a paid API plan. Using a free Default voice instead — update ELEVENLABS_VOICE_ID if needed.",
  micListening: "Listening… tap Mic again to ask",
  micBusy: "Wait until she finishes, then tap Mic.",
  micUnsupported: "Mic needs Chrome or Edge with speech recognition.",
  micDenied: "Microphone permission blocked — allow mic for this site.",
  micFailed: "Could not hear that — try typing instead.",
} as const;

export const projects: readonly Project[] = [
  {
    id: "aakruti",
    index: "01",
    title: "Aakruti",
    role: "E-commerce web application",
    overview:
      "Aakruti is an online shop. A visitor can browse products, open a product page, and add items to a cart. It is the main application in this portfolio.",
    features: [
      "Browse a product catalogue",
      "Open a product and read its details",
      "Add items to a cart and continue toward checkout",
    ],
    stack: [
      "Full-stack web application",
      "Library names will be added from the Aakruti codebase",
    ],
    cover: "/projects/aakruti/cover.jpg",
    demoUrl: "https://aakruti-e-commerce.vercel.app/",
    presentable: true,
    panels: [
      {
        id: "home",
        label: "Home",
        image: "/projects/aakruti/home.png",
        station: "work.home",
      },
      {
        id: "browse",
        label: "Browse",
        image: "/projects/aakruti/browse.jpg",
        station: "work.browse",
      },
      {
        id: "product",
        label: "Product",
        image: "/projects/aakruti/product.png",
        station: "work.product",
      },
      {
        id: "cart",
        label: "Cart",
        image: "/projects/aakruti/cart.png",
        station: "work.cart",
      },
      {
        id: "assistant",
        label: "Ask Aakruti",
        image: "/projects/aakruti/assistant.png",
        station: "work.assistant",
      },
      {
        id: "orders",
        label: "Orders",
        image: "/projects/aakruti/orders.png",
        station: "work.orders",
      },
    ],
  },
  {
    id: "signal-desk",
    index: "02",
    title: "Signal Desk",
    role: "Upcoming build",
    overview: "Cover placeholder — full walkthrough arrives with the next project drop.",
    features: [],
    stack: [],
    cover: "/projects/placeholder-b/cover.svg",
    presentable: false,
    upcoming: true,
    panels: [],
  },
  {
    id: "northline",
    index: "03",
    title: "Northline",
    role: "Upcoming build",
    overview: "Cover placeholder — full walkthrough arrives with the next project drop.",
    features: [],
    stack: [],
    cover: "/projects/placeholder-c/cover.svg",
    presentable: false,
    upcoming: true,
    panels: [],
  },
  {
    id: "lattice",
    index: "04",
    title: "Lattice",
    role: "Upcoming build",
    overview: "Cover placeholder — full walkthrough arrives with the next project drop.",
    features: [],
    stack: [],
    cover: "/projects/placeholder-d/cover.svg",
    presentable: false,
    upcoming: true,
    panels: [],
  },
];

export const projectById = Object.fromEntries(projects.map((project) => [project.id, project])) as Record<
  string,
  Project
>;

export const workCopy = {
  eyebrow: "Projects",
  title: "Selected work",
  intro: "Pick a cover. Aakruti is ready to present — more builds join as their demos land.",
} as const;

export const aboutCopy = {
  eyebrow: "About",
  title: "About Prerna",
  quote: "I learn by building software I can explain.",
  text: "I am a software development intern. Most of my time goes into full-stack web apps: the pages people use, the data behind them, and the path from one screen to the next. I also use practical AI tools in that work, for drafting, checking, and taking the repetitive steps out of a workflow. I am still learning the engineering, and I would rather show a project than a list of claims.",
} as const;

export const principles: readonly Principle[] = [
  {
    title: "Show the work",
    text: "A project on this site should be something I can walk through.",
  },
  {
    title: "Learn the stack",
    text: "I am learning modern web engineering by building with it, from the interface through to the data.",
  },
  {
    title: "Use AI where it helps",
    text: "I use AI tools for practical steps in a workflow. Known questions on this page play recorded lines. New questions can use live voice when the keys are set.",
  },
  {
    title: "Skip the fake numbers",
    text: "If I have not measured it, it does not go on the page.",
  },
];

export const architectureCopy = {
  eyebrow: "Architecture",
  title: "How this site is built",
  intro:
    "One Next.js page. A Three.js humanoid presents the work. Known questions play recorded lines. New questions can use live voice when keys are set.",
} as const;

export const layers: readonly Layer[] = [
  {
    name: "Experience",
    detail: "Next.js App Router, React, and TypeScript. The portfolio is one route, built from separate sections.",
  },
  {
    name: "Interface",
    detail: "Tailwind CSS with light and dark themes, plus a system preference.",
  },
  {
    name: "Stage",
    detail:
      "Three.js via React Three Fiber. The black-blazer humanoid is framed on the hero stage. Projects, About, System, and Contact use opaque sections so the copy stays readable. If WebGL is unavailable, Ask Prerna still works.",
  },
  {
    name: "Voice",
    detail:
      "Known topics play recorded lines with lip-sync. Unknown questions can use live Gemini and ElevenLabs voice when free-tier keys are set.",
  },
];

export const impactCopy = {
  eyebrow: "Focus",
  title: "What I am working toward",
  intro: "A clear portfolio, real projects, and a direct way to get in touch.",
} as const;

export const outcomes: readonly Outcome[] = [
  {
    title: "A direct introduction",
    text: "Who I am, what I build, and the project I can show.",
  },
  {
    title: "Projects kept separate",
    text: "Aakruti has its own section so the case study stays clear.",
  },
  {
    title: "Ask Prerna",
    text: "Known topics play recorded lines. New questions can use live voice when keys are set.",
  },
];

export const contactCopy = {
  eyebrow: "Contact",
  title: "Get in touch",
  intro:
    "For an internship conversation, a project, or a question. Your note is emailed to Prerna.",
  name: "Name",
  email: "Email",
  message: "Message",
  action: "Send message",
  sendingAction: "Sending…",
  idle: "Messages go to Prerna’s inbox. Please keep it brief.",
  sending: "Sending your note…",
  sent: "Thank you — your message was sent. Prerna will reply by email.",
  toast: "Got your note! I'll reply soon.",
  toastWatch: "Watch her wave ↑",
  error: "Could not send right now. Try again in a moment.",
  close: "PRERNAVERSE",
} as const;
