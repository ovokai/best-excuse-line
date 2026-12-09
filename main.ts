// Best Excuse Wins — a program that writes one killer excuse line.
//
// Step 1: Decide what the line must do.
//   The judge compares single-sentence excuses for missing a deadline and
//   picks the one that gets the bigger laugh from a colleague hearing it
//   for the first time. The brief rewards lines that are specific,
//   unexpected, and sayable out loud, and punishes stock excuses
//   ("my dog ate it", "traffic") and obvious puns.
//
// Step 2: Pick the joke's shape.
//   The laugh comes from a sharp turn: the work WAS finished on time, so
//   the failure is not laziness but a small, vivid domestic disaster.
//   A cat, a keyboard, and a wrong recipient give three concrete details
//   in one breath, and "my dentist" is an unexpected landing — specific
//   enough to picture, absurd enough to laugh at, and entirely sayable.
//
// Step 3: Keep the line tight and gate-safe.
//   One sentence, plain words, no trailing filler. It must fit the
//   gate of 1 to 140 UTF-8 characters, so the program checks the length
//   before writing and refuses to emit anything out of range.
//
// Step 4: Resolve the output directory.
//   The grader sets MAKEFUN_OUTPUT_DIR; locally we fall back to an
//   "output" folder next to the working directory. The directory itself
//   is never deleted, removed, or re-permissioned — only created if
//   missing, and only the file inside it is written.
//
// Step 5: Write the line deterministically.
//   No clock reads, no randomness, no network, no environment secrets:
//   the same input always produces the same bytes, so the two grading
//   runs agree byte for byte. The file is chmodded 0644 after writing.

import { mkdirSync, writeFileSync, chmodSync } from "node:fs";
import { join } from "node:path";

// The excuse: finished on time, undone by a cat and a send key.
const LINE =
  "I finished it on time, then my cat walked across the keyboard, hit send, and emailed the draft to my dentist instead of you.";

// Gate check: the entry must be 1-140 characters, a single sentence on
// a single line. Count characters (not bytes) so multi-byte text is
// judged the way the scorer judges it, and reject any newline so the
// file stays one line. No trailing newline is written: the file holds
// exactly the sentence, nothing tacked on at the end.
if (LINE.length < 1 || LINE.length > 140) {
  throw new Error(`Excuse line is ${LINE.length} characters; must be 1-140.`);
}
if (LINE.includes("\n") || LINE.trim() !== LINE) {
  throw new Error("Excuse line must be a single trimmed line.");
}
const sentenceEnds = (LINE.match(/[.!?]/g) || []).length;
if (sentenceEnds !== 1 || !/[.!?]$/.test(LINE)) {
  throw new Error("Excuse line must be exactly one sentence.");
}

// Resolve the output directory (grader-provided, else a local fallback).
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || join(process.cwd(), "output");
mkdirSync(OUT_DIR, { recursive: true });

// Write the line and make the file world-readable.
const OUT_PATH = join(OUT_DIR, "entry.txt");
writeFileSync(OUT_PATH, LINE, "utf8");
chmodSync(OUT_PATH, 0o644);

console.log(`Wrote ${LINE.length}-character excuse to ${OUT_PATH}`);
