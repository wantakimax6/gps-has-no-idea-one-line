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

// Every gate the entry must pass, as a named check that returns a specific
// problem description (or null when the line passes that gate). Keeping each
// gate separate means a failed run says exactly which rule broke and why,
// instead of failing on a single generic message.
type Gate = {
  name: string;
  check: (line: string) => string | null;
};

// Invisible characters that can sneak into a line without showing up in an
// editor: C0/C1 controls, DEL, zero-width and directional formatting marks,
// and the byte-order mark. Any of them would make the entry look right
// while containing bytes the gate never intended to accept.
const INVISIBLE_CONTROL = /[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/;

const GATES: Gate[] = [
  {
    name: "length",
    check: (line) => {
      const length = [...line].length;
      if (length < 1) return "entry is empty";
      if (length > 200) return `entry is ${length} characters, over the 200 limit`;
      return null;
    },
  },
  {
    name: "non-blank",
    check: (line) =>
      line.trim().length === 0
        ? "entry is only whitespace, with no visible characters"
        : null,
  },
  {
    name: "single-line",
    check: (line) =>
      /[\r\n\u2028\u2029]/.test(line)
        ? "entry contains a line break and is not exactly one line"
        : null,
  },
  {
    name: "no-invisible-characters",
    check: (line) => {
      const match = INVISIBLE_CONTROL.exec(line);
      if (match === null) return null;
      const codePoint = match[0].codePointAt(0)!.toString(16).toUpperCase();
      return `entry contains invisible control character U+${codePoint.padStart(4, "0")} at index ${match.index}`;
    },
  },
  {
    name: "no-surrounding-whitespace",
    check: (line) =>
      line !== line.trim()
        ? "entry has leading or trailing whitespace"
        : null,
  },
];

function validateLine(line: string): number {
  for (const gate of GATES) {
    const problem = gate.check(line);
    if (problem !== null) {
      throw new Error(`Gate "${gate.name}" failed: ${problem}.`);
    }
  }
  return [...line].length;
}

const length = validateLine(JOKE);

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
