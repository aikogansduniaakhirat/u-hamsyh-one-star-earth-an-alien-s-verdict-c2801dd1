import { mkdirSync, writeFileSync } from "node:fs";

/**
 * "One-Star Earth: An Alien's Verdict" — one text to /output/entry.txt.
 *
 * Judge brief, in its own order of weight: (1) a one-star review of Earth from
 * a disappointed alien tourist; (2) the complaint must come from a visitor's
 * fresh eyes, treating human life as odd hotel amenities, customs or transport;
 * (3) one specific, vivid grievance a traveller would actually log, not a vague
 * insult; (4) funny through understatement, no exclamation marks, no stacked
 * insults; (5) within two sentences, closing on a verdict a real review site
 * would publish.
 *
 * Shape: lead with the rating (criterion 1 is literally the "one star" frame),
 * log one customs grievance as a hotel desk procedure (2, 3), keep the tone
 * flat (4), close on the short verdict line (5).
 *
 * Gate: UTF-8 text, 1..250 characters, not only white space.
 */

const MAX_CHARS = 250;
const MAX_SENTENCES = 2;

const TEXT =
  "One star. The water was fine and gravity manageable, but every room I entered opened with what do you do for a living, asked by beings who had known me a minute, a customs form no other world makes a tourist fill in at the door; would not rebook.";

// The grievance has to survive an edit: it is the only concrete thing the
// judge is told to look for in criterion 3.
const GRIEVANCE = "what do you do for a living";

// The verdict has to stay the last thing read (criterion 5).
const VERDICT = "would not rebook";

// Recycled alien-review premises: the field has already spent these.
const SATURATED = /\b(probe|abduct|anal probe|cattle|invasion|human race|earthlings|primitive|mud ball|blue planet)\b/i;

function countSentences(text: string): number {
  return (text.match(/[.!?](?=\s|$)/g) ?? []).length;
}

function compose(): string {
  const text = TEXT.normalize("NFC");

  if (/[\r\n]/.test(text)) throw new Error("gate: entry must be a single paragraph");
  if (text.trim().length === 0) throw new Error("gate: entry is only white space");
  if (!/^[\x20-\x7E]+$/.test(text)) throw new Error("gate: entry must be printable ASCII");

  const chars = [...text].length;
  if (chars < 1 || chars > MAX_CHARS) throw new Error(`gate: ${chars} chars outside 1..${MAX_CHARS}`);

  // Criterion 1: it must read as a one-star review, not a three-star musing.
  if (!/^one star\b/i.test(text)) throw new Error("criterion 1: must open on the one-star rating");
  if (/\b(two|three|four|five) stars?\b/i.test(text)) throw new Error("criterion 1: awards more than one star");

  // Criterion 4: deadpan, so no exclamation marks and no shouting.
  if (text.includes("!")) throw new Error("criterion 4: no exclamation marks (deadpan only)");

  // Criterion 5: at most two sentences, and the verdict closes them.
  const sentences = countSentences(text);
  if (sentences > MAX_SENTENCES) throw new Error(`criterion 5: ${sentences} sentences exceeds ${MAX_SENTENCES}`);
  if (!text.toLowerCase().trimEnd().replace(/\.$/, "").endsWith(VERDICT)) {
    throw new Error(`criterion 5: verdict "${VERDICT}" must close the review`);
  }

  if (!text.includes(GRIEVANCE)) throw new Error(`criterion 3: lost the specific grievance "${GRIEVANCE}"`);

  const hit = text.match(SATURATED);
  if (hit) throw new Error(`drift: recycled premise "${hit[0]}"`);

  return text;
}

const text = compose();
const dir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(dir, { recursive: true });
writeFileSync(`${dir}/entry.txt`, text);

console.log(`${[...text].length} chars / ${Buffer.byteLength(text, "utf8")} bytes / ${countSentences(text)} sentences`);
console.log(text);
