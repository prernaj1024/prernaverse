import type { DialogueLineId } from "@/content/dialogue";
import type { StationId } from "@/stage/stations";

export type IntentId =
  | "greet"
  | "who"
  | "what-you-build"
  | "projects"
  | "attendance"
  | "attendance-who"
  | "attendance-demo"
  | "attendance-stack"
  | "attendance-calendar"
  | "attendance-hindi"
  | "attendance-checkin"
  | "attendance-leave"
  | "attendance-salary"
  | "aakruti"
  | "aakruti-browse"
  | "aakruti-product"
  | "aakruti-cart"
  | "aakruti-stack"
  | "ai-use"
  | "how-you-learn"
  | "analyse"
  | "site-build"
  | "resume"
  | "github"
  | "linkedin"
  | "contact"
  | "boundary"
  | "unknown";

export type IntentDef = {
  id: IntentId;
  lines: readonly DialogueLineId[];
  phrases: readonly string[];
  keywords: readonly string[];
  chips: readonly string[];
  /** Opens this project's presentation on the given slide. */
  present?: { projectId: string; station: StationId };
};

export const intents: readonly IntentDef[] = [
  {
    id: "greet",
    lines: ["a1-hello", "a1-role", "a1-invite"],
    phrases: ["hello", "hi", "hey", "say hello", "greet"],
    keywords: ["hello", "hi", "hey", "greet"],
    chips: ["Who are you?", "What do you do?", "Show me projects"],
  },
  {
    id: "who",
    lines: ["a1-hello"],
    phrases: ["who are you", "who is prerna", "introduce yourself", "what's your name", "what is your name"],
    keywords: ["who", "prerna", "introduce", "yourself", "name"],
    chips: ["What do you do?", "Show me projects", "How is this site built?"],
  },
  {
    id: "what-you-build",
    lines: ["a1-role"],
    phrases: [
      "what do you do",
      "what you do",
      "what do you build",
      "what do you make",
      "what are you working on",
      "your role",
      "software development intern",
      "web development intern",
    ],
    keywords: ["build", "role", "intern", "full stack", "fullstack", "workflow", "job"],
    chips: ["Show me projects", "How do you use AI?", "Get in touch"],
  },
  {
    id: "projects",
    lines: ["a1-invite"],
    phrases: [
      "show me projects",
      "your projects",
      "what projects",
      "what projects you made",
      "projects you made",
      "what have you made",
      "show me your work",
      "selected work",
    ],
    keywords: ["projects", "portfolio"],
    chips: ["Show me Aakruti", "Show me the attendance app", "Who are you?"],
  },
  // Attendance intents sit before Aakruti so "Aakruti Attendance" phrases win the tie, and the
  // single-slide questions sit before the walkthrough so "who uses the attendance app" wins too.
  {
    id: "attendance-who",
    lines: ["a5-who"],
    phrases: [
      "who is it for",
      "who uses it",
      "who is the app for",
      "who uses the app",
      "who is the attendance app for",
      "who uses the attendance app",
    ],
    keywords: [],
    chips: ["How does check-in work?", "Can I try the attendance app?", "Back to projects"],
    present: { projectId: "attendance", station: "work.att-dashboard" },
  },
  {
    id: "attendance-demo",
    lines: ["a5-demo"],
    // "live" is a bio-probe word, so these phrases must name the topic to get past it.
    phrases: [
      "try the attendance app",
      "attendance demo",
      "attendance app demo",
      "attendance live demo",
      "demo of the attendance app",
    ],
    keywords: [],
    chips: ["Who is it for?", "How does check-in work?", "Back to projects"],
    present: { projectId: "attendance", station: "work.att-dashboard" },
  },
  {
    id: "attendance-stack",
    lines: ["a5-stack"],
    phrases: [
      "attendance tech stack",
      "attendance stack",
      "attendance app built",
      "tech stack of the attendance app",
      "how did you build the attendance app",
    ],
    keywords: [],
    chips: ["Who is it for?", "Can I try the attendance app?", "Back to projects"],
    present: { projectId: "attendance", station: "work.att-dashboard" },
  },
  {
    id: "attendance-calendar",
    lines: ["a5-calendar"],
    phrases: ["attendance calendar", "correction request", "correction requests", "fix a day"],
    keywords: ["calendar", "correction", "corrections"],
    chips: ["Leave requests", "How is salary worked out?", "Back to projects"],
    present: { projectId: "attendance", station: "work.att-calendar" },
  },
  {
    id: "attendance-hindi",
    lines: ["a5-hindi"],
    phrases: ["hindi", "what languages", "which languages", "activity log"],
    keywords: ["hindi", "language", "languages"],
    chips: ["Who is it for?", "Can I try the attendance app?", "Back to projects"],
    present: { projectId: "attendance", station: "work.att-hindi" },
  },
  {
    id: "attendance-checkin",
    lines: ["a5-checkin"],
    phrases: ["how does check-in work", "check in", "check-in", "qr code", "scan to check in"],
    keywords: ["qr", "scan", "check-in", "checkin"],
    chips: ["Leave requests", "How is salary worked out?", "Back to projects"],
    present: { projectId: "attendance", station: "work.att-checkin" },
  },
  {
    id: "attendance-leave",
    lines: ["a5-leave"],
    // No bare "leave" keyword: it is too common in unrelated questions.
    phrases: [
      "leave requests",
      "leave request",
      "apply for leave",
      "leave approval",
      "leave balance",
      "how does leave work",
    ],
    keywords: [],
    chips: ["How does check-in work?", "How is salary worked out?", "Back to projects"],
    present: { projectId: "attendance", station: "work.att-leave" },
  },
  {
    id: "attendance-salary",
    lines: ["a5-salary"],
    // Phrase matches beat the bio probe, so these reach the app walkthrough, not "your salary".
    phrases: [
      "how is salary worked out",
      "how does salary work",
      "salary calculation",
      "salary page",
      "payroll",
      "payslips",
      "payslip",
    ],
    keywords: ["payroll", "payslip", "payslips", "deductions"],
    chips: ["How does check-in work?", "Leave requests", "Back to projects"],
    present: { projectId: "attendance", station: "work.att-salary" },
  },
  {
    id: "attendance",
    lines: ["a5-attendance", "a5-checkin", "a5-calendar", "a5-leave", "a5-salary", "a5-hindi"],
    phrases: [
      "aakruti attendance",
      "attendance app",
      "attendance project",
      "attendance system",
      "show me the attendance app",
      "staff app",
      "staff management",
    ],
    keywords: ["attendance", "staff", "workshop"],
    chips: ["Who is it for?", "How does check-in work?", "Can I try the attendance app?", "Back to projects"],
    present: { projectId: "attendance", station: "work.att-dashboard" },
  },
  {
    id: "aakruti",
    lines: ["a2-aakruti", "a2-browse", "a2-product", "a2-cart", "a2-assistant", "a2-orders"],
    phrases: [
      "show me aakruti",
      "tell me about aakruti",
      "what is aakruti",
      "what's aakruti",
      "your project",
      "ecommerce",
      "show me the shop",
      "the shop",
    ],
    keywords: ["aakruti", "ecommerce", "e-commerce", "shop", "store"],
    chips: ["How does browsing work?", "Product page", "Cart and checkout", "Back to projects"],
    present: { projectId: "aakruti", station: "work.home" },
  },
  {
    id: "aakruti-browse",
    lines: ["a2-browse"],
    phrases: ["how does browsing work", "product catalogue", "catalog", "browse"],
    keywords: ["browse", "catalogue", "catalog"],
    chips: ["Product page", "Cart and checkout", "Back to projects"],
    present: { projectId: "aakruti", station: "work.browse" },
  },
  {
    id: "aakruti-product",
    lines: ["a2-product"],
    phrases: ["product page", "product details"],
    keywords: ["product", "details", "page"],
    chips: ["Browse", "Cart and checkout", "Back to projects"],
    present: { projectId: "aakruti", station: "work.product" },
  },
  {
    id: "aakruti-cart",
    lines: ["a2-cart"],
    phrases: ["cart and checkout", "checkout", "add to cart", "what about checkout"],
    keywords: ["cart", "checkout", "basket"],
    chips: ["Browse", "Tech stack?", "Back to projects"],
    present: { projectId: "aakruti", station: "work.cart" },
  },
  {
    id: "aakruti-stack",
    lines: ["a2-stack"],
    phrases: ["tech stack", "what stack", "libraries", "framework"],
    keywords: ["stack", "tech", "library", "libraries", "framework"],
    chips: ["Show me Aakruti", "How is this site built?", "Back to projects"],
    present: { projectId: "aakruti", station: "work.home" },
  },
  {
    id: "ai-use",
    lines: ["a3-ai"],
    phrases: ["how do you use ai", "artificial intelligence", "ai tools"],
    keywords: ["ai", "artificial", "tools", "workflow"],
    chips: ["How do you learn?", "How is this site built?", "Get in touch"],
  },
  {
    id: "how-you-learn",
    lines: ["a3-learn", "a3-numbers"],
    phrases: ["how do you learn", "how you learn", "your approach"],
    keywords: ["learn", "building", "measure", "numbers"],
    chips: ["How do you use AI?", "What is Aakruti?", "Get in touch"],
  },
  {
    id: "analyse",
    lines: ["a3-analyse"],
    phrases: ["what is analyse", "what is analyze", "explain analyse", "explain analyze"],
    keywords: ["analyse", "analyze"],
    chips: ["How do you learn?", "How do you use AI?", "Get in touch"],
  },
  {
    id: "site-build",
    lines: ["q-site"],
    phrases: ["how is this site built", "what is this site", "next js", "three js", "3d stage", "is this live"],
    keywords: ["site", "next", "three", "3d", "built", "browser"],
    chips: ["Who are you?", "What is Aakruti?", "Get in touch"],
  },
  {
    id: "resume",
    lines: ["a4-resume"],
    phrases: ["resume", "cv", "curriculum vitae", "your resume", "download resume"],
    keywords: ["resume"],
    chips: ["Your GitHub?", "Your LinkedIn?", "Show me projects"],
  },
  {
    id: "github",
    lines: ["a4-github"],
    phrases: ["github", "git hub", "your code", "source code", "show me your code", "repository", "repo"],
    keywords: ["github", "repository", "repo"],
    chips: ["Your resume?", "Your LinkedIn?", "Show me the attendance app"],
  },
  {
    id: "linkedin",
    lines: ["a4-linkedin"],
    phrases: ["linkedin", "linked in", "your linkedin"],
    keywords: ["linkedin"],
    chips: ["Your resume?", "Your GitHub?", "Get in touch"],
  },
  {
    id: "contact",
    lines: ["a4-contact", "a4-thanks"],
    // Only explicit reach-out asks — advice like "prepare for an internship" goes to live voice.
    phrases: [
      "get in touch",
      "contact",
      "contact me",
      "hire me",
      "email me",
      "reach out",
      "looking for internship",
      "internship opportunity",
      "want an internship",
    ],
    keywords: ["contact", "hire", "email"],
    chips: ["Who are you?", "What do you do?", "What is Aakruti?"],
  },
  {
    id: "boundary",
    lines: ["q-boundary"],
    phrases: [],
    keywords: [],
    chips: ["Who are you?", "What do you do?", "What is Aakruti?"],
  },
  {
    id: "unknown",
    lines: ["q-unknown"],
    phrases: [],
    keywords: [],
    chips: ["Who are you?", "What do you do?", "What is Aakruti?"],
  },
];

export const intentById = Object.fromEntries(intents.map((item) => [item.id, item])) as Record<
  IntentId,
  IntentDef
>;
