import type { StationId } from "@/stage/stations";
import type { BodyClipName } from "@/stage/character/model-contract";

export type DialogueLine = {
  id: string;
  spoken: string;
  caption: string;
  station?: StationId;
  gesture?: BodyClipName;
};

/**
 * Single source for recording script, captions, and validators.
 * Spoken text must match the WAV takes exactly.
 * Digits are forbidden except the phrase "3D".
 */
export const dialogueLines = [
  {
    id: "a1-hello",
    spoken: "Hi, I'm Prerna. Welcome to Prernaverse.",
    caption: "Hi, I'm Prerna. Welcome to PRERNAVERSE.",
    station: "presence",
    gesture: "Wave",
  },
  {
    id: "a1-role",
    spoken: "I'm a software development intern. I build full stack web apps and practical A I workflows.",
    caption: "I'm a software development intern. I build full-stack web apps and practical AI workflows.",
    station: "presence",
  },
  {
    id: "a1-invite",
    spoken: "I'd rather show you my work than list claims. Scroll down, or ask me something.",
    caption: "I'd rather show you my work than list claims. Scroll down, or ask me something.",
    station: "work.intro",
  },
  {
    id: "a2-aakruti",
    spoken: "This is Aakruti. It's an e-commerce web app, and it's the main project in this portfolio.",
    caption: "This is Aakruti. It's an e-commerce web app, and it's the main project in this portfolio.",
    station: "work.home",
    gesture: "Point",
  },
  {
    id: "a2-browse",
    spoken: "You start by browsing the product catalogue.",
    caption: "You start by browsing the product catalogue.",
    station: "work.browse",
    gesture: "Point",
  },
  {
    id: "a2-product",
    spoken: "Open a product, and you get a page with its details.",
    caption: "Open a product, and you get a page with its details.",
    station: "work.product",
    gesture: "Point",
  },
  {
    id: "a2-cart",
    spoken: "Then you add items to the cart and carry on toward checkout.",
    caption: "Then you add items to the cart and carry on toward checkout.",
    station: "work.cart",
    gesture: "Point",
  },
  {
    id: "a2-assistant",
    spoken: "Shoppers can also ask Aakruti in chat about a piece, a category, or an order.",
    caption: "Shoppers can also ask Aakruti in chat about a piece, a category, or an order.",
    station: "work.assistant",
    gesture: "Point",
  },
  {
    id: "a2-orders",
    spoken: "Behind the shop, there is an orders desk to track and fulfil customer jewellery orders.",
    caption: "Behind the shop, there is an orders desk to track and fulfil customer jewellery orders.",
    station: "work.orders",
    gesture: "Point",
  },
  {
    id: "a2-stack",
    spoken: "I'll add the exact libraries once I've written them up from the Aakruti codebase.",
    caption: "I'll add the exact libraries once I've written them up from the Aakruti codebase.",
    station: "work.home",
    gesture: "Point",
  },
  {
    id: "a3-learn",
    spoken: "I learn by building. If I can't walk you through a project, it doesn't go on this site.",
    caption: "I learn by building. If I can't walk you through a project, it doesn't go on this site.",
    station: "about",
  },
  {
    id: "a3-analyse",
    spoken: "Analyse reads a brief and points out what's unclear, and what to check first.",
    caption: "Analyse reads a brief and points out what's unclear, and what to check first.",
    station: "about",
  },
  {
    id: "a3-ai",
    spoken:
      "I use A I tools where they actually help: drafting, checking, and taking the repetitive steps out of a workflow.",
    caption:
      "I use AI tools where they actually help: drafting, checking, and taking the repetitive steps out of a workflow.",
    station: "about",
  },
  {
    id: "a3-numbers",
    spoken: "And if I haven't measured something, you won't see a number for it here.",
    caption: "And if I haven't measured something, you won't see a number for it here.",
    station: "about",
  },
  {
    id: "a4-next",
    spoken: "Two project slots are still open. They'll fill as I build.",
    caption: "Two project slots are still open. They'll fill as I build.",
    station: "contact",
  },
  {
    id: "a4-contact",
    spoken: "If you'd like to talk about an internship or a project, the contact section is just below.",
    caption: "If you'd like to talk about an internship or a project, the contact section is just below.",
    station: "contact",
  },
  {
    id: "a4-thanks",
    spoken: "Thanks for stopping by.",
    caption: "Thanks for stopping by.",
    station: "contact",
  },
  {
    id: "q-again",
    spoken: "Hello again.",
    caption: "Hello again.",
    station: "presence",
    gesture: "Wave",
  },
  {
    id: "q-site",
    spoken:
      "This site is one Next J S page. The 3D stage runs in your browser, and my voice is recorded, not generated.",
    caption:
      "This site is one Next.js page. The 3D stage runs in your browser, and my voice is recorded, not generated.",
    station: "presence",
  },
  {
    id: "q-boundary",
    spoken: "That isn't something I've put on this site, and I'd rather leave it out than guess.",
    caption: "That isn't something I've put on this site, and I'd rather leave it out than guess.",
  },
  {
    id: "q-unknown",
    spoken: "I don't have a recorded answer for that. Try one of the questions below.",
    caption: "I don't have a recorded answer for that. Try one of the questions below.",
  },
] as const satisfies readonly DialogueLine[];

export type DialogueLineId = (typeof dialogueLines)[number]["id"];

export const dialogueById = Object.fromEntries(dialogueLines.map((line) => [line.id, line])) as Record<
  DialogueLineId,
  DialogueLine
>;

export const VOICE_VERSION = "v1" as const;

export function voiceAudioUrl(id: DialogueLineId, ext: "mp3" | "m4a" = "mp3") {
  return `/voice/${VOICE_VERSION}/${id}.${ext}`;
}

export function voiceAudioCandidates(id: DialogueLineId) {
  return [voiceAudioUrl(id, "mp3"), voiceAudioUrl(id, "m4a")] as const;
}

export function voiceVisemeUrl(id: DialogueLineId) {
  return `/voice/${VOICE_VERSION}/${id}.json`;
}

/** Digits forbidden except the phrase "3D". */
export function dialogueDigitIssues(lines: readonly DialogueLine[] = dialogueLines) {
  const issues: string[] = [];
  for (const line of lines) {
    for (const field of ["spoken", "caption"] as const) {
      const text = line[field];
      const stripped = text.replaceAll("3D", "");
      if (/\d/.test(stripped)) {
        issues.push(`${line.id}.${field} contains a digit outside "3D": ${text}`);
      }
    }
  }
  return issues;
}
