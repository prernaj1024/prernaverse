import { dialogueDigitIssues, dialogueLines } from "../src/content/dialogue.ts";

console.log("PRERNA.OS dialogue validation");
console.log(`Lines: ${dialogueLines.length}`);

const digitIssues = dialogueDigitIssues();
if (digitIssues.length) {
  console.log("");
  console.log("Digit policy failures:");
  digitIssues.forEach((issue) => console.log(`- ${issue}`));
  process.exitCode = 1;
} else {
  console.log("Digit policy OK (only \"3D\" allowed).");
}

const ids = new Set<string>();
for (const line of dialogueLines) {
  if (ids.has(line.id)) {
    console.log(`Duplicate id: ${line.id}`);
    process.exitCode = 1;
  }
  ids.add(line.id);
  if (!line.spoken.trim() || !line.caption.trim()) {
    console.log(`Empty text on ${line.id}`);
    process.exitCode = 1;
  }
}

if (!process.exitCode) {
  console.log("All dialogue lines ready for recording.");
}
