// The GPS Has No Idea Where You Are
// make.fun bounty: u-crisp-walrus-32-the-gps-has-no-idea-where-you-are-e52e6b52
//
// A small Node program (standard library only) that writes exactly one joke
// to output/entry.txt: a single line spoken by a GPS unit to a driver who
// is completely lost.
//
// The joke: the GPS calmly announces the destination is on the right, then
// admits the only other thing on the right is a goat — and that it now
// trusts the goat more than its own map. The laugh comes from the machine's
// cheerful confidence collapsing into deference to a farm animal, delivered
// in the same flat, helpful navigation voice it uses for every turn.
//
// The gate only accepts UTF-8 text of 1 to 200 characters, not only
// whitespace, as one line. The program checks those rules itself before it
// writes anything, so a bad edit fails loudly here instead of silently
// failing in the grader. Character count is by Unicode code point.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const JOKE =
  "Your destination is on the right. So is a goat. I trust the goat more than the map right now.";

function checkLine(line: string): number {
  const length = [...line].length;
  if (length < 1 || length > 200) {
    throw new Error(
      `Entry must be 1 to 200 characters for the gate, but got ${length}.`,
    );
  }
  if (line.trim().length === 0) {
    throw new Error("Entry must not be only whitespace.");
  }
  if (/[\r\n\u2028\u2029]/.test(line)) {
    throw new Error("Entry must be exactly one line with no line breaks.");
  }
  return length;
}

const length = checkLine(JOKE);

// The grader sets MAKEFUN_OUTPUT_DIR; otherwise write to the "output"
// directory beside this file. A relative value is resolved against this
// file's directory, never against the working directory the program is
// launched from, so the entry runs the same way from anywhere.
const here = dirname(fileURLToPath(import.meta.url));
const envDir = process.env.MAKEFUN_OUTPUT_DIR;
const outputDir =
  envDir !== undefined && envDir !== ""
    ? isAbsolute(envDir)
      ? envDir
      : resolve(here, envDir)
    : join(here, "output");
const outputFile = join(outputDir, "entry.txt");

mkdirSync(outputDir, { recursive: true });
writeFileSync(outputFile, JOKE, "utf8");

console.log(`Wrote ${length} characters to ${outputFile}`);
