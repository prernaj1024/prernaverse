import { dialogueById, type DialogueLineId } from "../content/dialogue.ts";
import { intentById, intents, type IntentId } from "../content/intents.ts";
import { BIO_PROBE, normaliseQuery } from "./normalise.ts";

export type RouteResult = {
  intent: IntentId;
  lineIds: readonly DialogueLineId[];
  chips: readonly string[];
  captions: readonly string[];
};

const MIN_SCORE = 2;

function hasWord(query: string, word: string) {
  if (!word) return false;
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:^|\\s)${escaped}(?:$|\\s)`).test(` ${query} `);
}

function matchedPhrase(query: string, intentId: IntentId) {
  for (const rawPhrase of intentById[intentId].phrases) {
    const phrase = normaliseQuery(rawPhrase);
    if (!phrase) continue;
    if (query === phrase) return phrase;
    if (phrase.includes(" ") && query.includes(phrase)) return phrase;
    if (!phrase.includes(" ") && hasWord(query, phrase)) return phrase;
  }
  return null;
}

function scoreIntent(query: string, intentId: IntentId) {
  if (intentId === "boundary" || intentId === "unknown") return 0;
  const intent = intentById[intentId];
  if (matchedPhrase(query, intentId)) return 100;

  let score = 0;
  for (const rawKeyword of intent.keywords) {
    const keyword = normaliseQuery(rawKeyword);
    if (!keyword) continue;
    if (hasWord(query, keyword) || (keyword.includes("-") && query.includes(keyword))) {
      score += keyword.length >= 5 ? 2 : 1;
    }
  }
  return score;
}

export function routeQuery(raw: string): RouteResult {
  const query = normaliseQuery(raw);

  if (!query) {
    const unknown = intentById.unknown;
    return {
      intent: "unknown",
      lineIds: unknown.lines,
      chips: unknown.chips,
      captions: unknown.lines.map((id) => dialogueById[id].caption),
    };
  }

  // A project phrase that itself names the probed topic ("how is salary worked out") is about
  // the work, not a personal question, so it skips the bio boundary.
  const topicPhrase = intents.some((intent) => {
    if (intent.id === "boundary" || intent.id === "unknown") return false;
    const phrase = matchedPhrase(query, intent.id);
    return phrase !== null && BIO_PROBE.test(phrase);
  });

  if (!topicPhrase && BIO_PROBE.test(query)) {
    const boundary = intentById.boundary;
    return {
      intent: "boundary",
      lineIds: boundary.lines,
      chips: boundary.chips,
      captions: boundary.lines.map((id) => dialogueById[id].caption),
    };
  }

  let best: { id: IntentId; score: number } = { id: "unknown", score: 0 };
  for (const intent of intents) {
    if (intent.id === "boundary" || intent.id === "unknown") continue;
    const score = scoreIntent(query, intent.id);
    if (score > best.score) best = { id: intent.id, score };
  }

  const chosen = best.score >= MIN_SCORE ? best.id : "unknown";
  const intent = intentById[chosen];
  return {
    intent: chosen,
    lineIds: intent.lines,
    chips: intent.chips,
    captions: intent.lines.map((id) => dialogueById[id].caption),
  };
}
