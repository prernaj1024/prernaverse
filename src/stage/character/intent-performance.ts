import type { IntentId } from "@/content/intents";
import type { BodyClipName, FaceExpressionName } from "@/stage/character/performance";

/** Map assistant intents → body language (Avatar Studio characteristics). */
export const INTENT_PERFORMANCE: Partial<
  Record<IntentId, { move: BodyClipName; expression?: FaceExpressionName }>
> = {
  greet: { move: "Wave", expression: "Smile" },
  who: { move: "Talk", expression: "Smile" },
  "what-you-build": { move: "Confident", expression: "Confident" },
  projects: { move: "Point", expression: "Smile" },
  attendance: { move: "Point", expression: "Smile" },
  "attendance-who": { move: "Talk", expression: "Smile" },
  "attendance-demo": { move: "Point", expression: "Smile" },
  "attendance-stack": { move: "Think", expression: "Serious" },
  "attendance-calendar": { move: "Talk", expression: "Neutral" },
  "attendance-hindi": { move: "Talk", expression: "Smile" },
  "attendance-checkin": { move: "Talk", expression: "Neutral" },
  "attendance-leave": { move: "Talk", expression: "Neutral" },
  "attendance-salary": { move: "Talk", expression: "Neutral" },
  aakruti: { move: "Point", expression: "Smile" },
  "aakruti-browse": { move: "Talk", expression: "Neutral" },
  "aakruti-product": { move: "Talk", expression: "Smile" },
  "aakruti-cart": { move: "Talk", expression: "Neutral" },
  "aakruti-stack": { move: "Think", expression: "Serious" },
  "ai-use": { move: "Think", expression: "Serious" },
  "how-you-learn": { move: "Confident", expression: "Confident" },
  analyse: { move: "Think", expression: "Serious" },
  "site-build": { move: "Talk", expression: "Neutral" },
  resume: { move: "Point", expression: "Smile" },
  github: { move: "Point", expression: "Smile" },
  linkedin: { move: "Point", expression: "Smile" },
  contact: { move: "Wave", expression: "Smile" },
  boundary: { move: "Shrug", expression: "Serious" },
  unknown: { move: "Shrug", expression: "Neutral" },
};

export function performanceForIntent(intent: IntentId): {
  move: BodyClipName;
  expression: FaceExpressionName;
} {
  const hit = INTENT_PERFORMANCE[intent];
  return {
    move: hit?.move ?? "Talk",
    expression: hit?.expression ?? "Smile",
  };
}
