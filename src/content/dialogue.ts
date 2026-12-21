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
    spoken:
      "I'm a web development intern. I build responsive web apps, and I use A I tools to plan, build and debug them.",
    caption:
      "I'm a web development intern. I build responsive web apps, and I use AI tools to plan, build and debug them.",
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
    spoken:
      "Aakruti is built with Next J S, React and TypeScript, on a PostgreSQL database through Prisma. It has a Gemini shopping assistant and a virtual jewellery try-on.",
    caption:
      "Aakruti is built with Next.js, React and TypeScript, on a PostgreSQL database through Prisma. It has a Gemini shopping assistant and a virtual jewellery try-on.",
    station: "work.home",
    gesture: "Point",
  },
  {
    id: "a5-attendance",
    spoken:
      "This is Aakruti Attendance, a staff and attendance app for the Aakruti jewellery workshop. The admin sees who's in, who's late, and who's absent at a glance.",
    caption:
      "This is Aakruti Attendance, a staff and attendance app for the Aakruti jewellery workshop. The admin sees who's in, who's late, and who's absent at a glance.",
    station: "work.att-dashboard",
    gesture: "Point",
  },
  {
    id: "a5-checkin",
    spoken:
      "Staff check in by scanning a Q R code at the entrance. The app also checks their location and their registered phone, so nobody can check in for someone else.",
    caption:
      "Staff check in by scanning a QR code at the entrance. The app also checks their location and their registered phone, so nobody can check in for someone else.",
    station: "work.att-checkin",
    gesture: "Point",
  },
  {
    id: "a5-calendar",
    spoken:
      "The admin gets a calendar of everyone's attendance, and can fix a day or approve a correction request.",
    caption:
      "The admin gets a calendar of everyone's attendance, and can fix a day or approve a correction request.",
    station: "work.att-calendar",
    gesture: "Point",
  },
  {
    id: "a5-leave",
    spoken:
      "Staff apply for leave from their phone. The admin approves or rejects it, and days beyond the balance become unpaid.",
    caption:
      "Staff apply for leave from their phone. The admin approves or rejects it, and days beyond the balance become unpaid.",
    station: "work.att-leave",
    gesture: "Point",
  },
  {
    id: "a5-salary",
    spoken:
      "At the end of the month, salary is worked out from attendance, with deductions and night shift pay. The admin reviews it, then locks the month.",
    caption:
      "At the end of the month, salary is worked out from attendance, with deductions and night-shift pay. The admin reviews it, then locks the month.",
    station: "work.att-salary",
    gesture: "Point",
  },
  {
    id: "a5-hindi",
    spoken:
      "The whole app works in English and Hindi, and every change is recorded in an activity log.",
    caption:
      "The whole app works in English and Hindi, and every change is recorded in an activity log.",
    station: "work.att-hindi",
    gesture: "Point",
  },
  {
    id: "a5-who",
    spoken:
      "It's built for the workshop. Staff use it on their phones, and the admin manages everything from a dashboard.",
    caption:
      "It's built for the workshop. Staff use it on their phones, and the admin manages everything from a dashboard.",
    station: "work.att-dashboard",
    gesture: "Point",
  },
  {
    id: "a5-stack",
    spoken:
      "Aakruti Attendance is built with Next J S, React and TypeScript, on PostgreSQL through Prisma. I built it with Cursor, and it has its own sign-in with authenticator codes.",
    caption:
      "Aakruti Attendance is built with Next.js, React and TypeScript, on PostgreSQL through Prisma. I built it with Cursor, and it has its own sign-in with authenticator codes.",
    station: "work.att-dashboard",
    gesture: "Point",
  },
  {
    id: "a5-demo",
    spoken:
      "There's a live demo. Open it from the presentation and sign in as staff or admin with one click. Everyone in it is fictional.",
    caption:
      "There's a live demo. Open it from the presentation and sign in as staff or admin with one click. Everyone in it is fictional.",
    station: "work.att-dashboard",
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
      "I plan with ChatGPT and build with Cursor, and I check what they produce before it goes on this site.",
    caption:
      "I plan with ChatGPT and build with Cursor, and I check what they produce before it goes on this site.",
    station: "about",
  },
  {
    id: "a3-numbers",
    spoken: "And if I haven't measured something, you won't see a number for it here.",
    caption: "And if I haven't measured something, you won't see a number for it here.",
    station: "about",
  },
  {
    id: "a4-contact",
    spoken: "If you'd like to talk about an internship or a project, the contact section is just below.",
    caption: "If you'd like to talk about an internship or a project, the contact section is just below.",
    station: "contact",
  },
  {
    id: "a4-resume",
    spoken: "My resume is in the contact section. Tap the Resume button to open it.",
    caption: "My resume is in the contact section. Tap the Resume button to open it.",
    station: "contact",
  },
  {
    id: "a4-github",
    spoken:
      "My GitHub is linked in the contact section. The attendance app also has a View code button in its presentation.",
    caption:
      "My GitHub is linked in the contact section. The attendance app also has a View code button in its presentation.",
    station: "contact",
  },
  {
    id: "a4-linkedin",
    spoken: "You'll find my LinkedIn in the contact section. Tap the LinkedIn button to open it.",
    caption: "You'll find my LinkedIn in the contact section. Tap the LinkedIn button to open it.",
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
