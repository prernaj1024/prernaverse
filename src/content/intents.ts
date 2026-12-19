import type { DialogueLineId } from "@/content/dialogue";

export type IntentId =
  | "greet"
  | "who"
  | "what-you-build"
  | "projects"
  | "aakruti"
  | "aakruti-browse"
  | "aakruti-product"
  | "aakruti-cart"
  | "aakruti-stack"
  | "ai-use"
  | "how-you-learn"
  | "analyse"
  | "site-build"
  | "contact"
  | "boundary"
  | "unknown";

export type IntentDef = {
  id: IntentId;
  lines: readonly DialogueLineId[];
  phrases: readonly string[];
  keywords: readonly string[];
  chips: readonly string[];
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
    chips: ["Show me Aakruti", "Who are you?", "What do you do?"],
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
  },
  {
    id: "aakruti-browse",
    lines: ["a2-browse"],
    phrases: ["how does browsing work", "product catalogue", "catalog", "browse"],
    keywords: ["browse", "catalogue", "catalog"],
    chips: ["Product page", "Cart and checkout", "Back to projects"],
  },
  {
    id: "aakruti-product",
    lines: ["a2-product"],
    phrases: ["product page", "product details"],
    keywords: ["product", "details", "page"],
    chips: ["Browse", "Cart and checkout", "Back to projects"],
  },
  {
    id: "aakruti-cart",
    lines: ["a2-cart"],
    phrases: ["cart and checkout", "checkout", "add to cart", "what about checkout"],
    keywords: ["cart", "checkout", "basket"],
    chips: ["Browse", "Tech stack?", "Back to projects"],
  },
  {
    id: "aakruti-stack",
    lines: ["a2-stack"],
    phrases: ["tech stack", "what stack", "libraries", "framework"],
    keywords: ["stack", "tech", "library", "libraries", "framework"],
    chips: ["Show me Aakruti", "How is this site built?", "Back to projects"],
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
