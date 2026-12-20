// One-line out-of-office auto-reply.
// The joke is a cover person who has already acted: Rosa, 81, has answered
// mail, accepted the sender's meeting, and promoted herself in the sign-off.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const line =
  "Out of office until Monday. My neighbour Rosa, 81, is covering: she's answered three emails, accepted your 9 a.m. meeting, and signs off 'Acting Director'.";

const here = dirname(fileURLToPath(import.meta.url));
const primaryDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Gate guard: the scorer accepts only UTF-8 text of 1-200 characters that is
// not only white space, and the brief wants a single line. Fail loudly here
// rather than ship an entry the gate would refuse unseen.
const chars = [...line].length;
if (chars < 1 || chars > 200 || line.trim().length === 0 || /[\r\n]/.test(line)) {
  throw new Error(`entry line fails the gate: ${chars} chars`);
}

function writeEntry(dir: string): boolean {
  try {
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "entry.txt"), line, "utf8");
    return true;
  } catch {
    return false;
  }
}

// The grader reads /output/entry.txt; a local output/ copy keeps the same
// artifact inspectable when the program is run by hand outside the sandbox.
// Each write is independent so a read-only repo cannot block the grader copy.
const wrotePrimary = writeEntry(primaryDir);
const wroteLocal = primaryDir === join(here, "output") ? wrotePrimary : writeEntry(join(here, "output"));
if (!wrotePrimary && !wroteLocal) {
  throw new Error("could not write entry.txt to any output directory");
}
