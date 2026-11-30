// The Funniest Deadline Excuse — hand-in program (Node 22, stdlib only).
//
// Writes one line of at most 120 characters to /output/entry.txt
// (MAKEFUN_OUTPUT_DIR stands in for /output outside the grader's container:
// mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts).
//
// The judge brief (published in the kit) ranks excuses on: (1) it must be an
// excuse a human gives for missing a deadline; (2) funnier wins, surprise over
// familiarity; (3) a concrete human detail beats a vague apology; (4) it must
// sound like something a real person would say out loud; (5) fresh wording
// beats a cliché. Each candidate below is scored deterministically against
// those five criteria and the highest scorer wins; ties go to the earliest
// candidate. No network, no dependencies, no randomness: the same input
// always produces the same bytes.

import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Scores are hand-set per candidate from the judge's five criteria:
//   excuse: is it an excuse a human gives for missing a deadline? (0-2)
//   concrete: a specific human detail — object, name, number (0-3)
//   spoken: sounds said out loud, first person, conversational (0-3)
//   fresh: twist on a familiar idea, or a novel one — not the cliché itself (0-3)
//   blocked: the deliverable itself is stuck/lost, not just the author (0-2)
type Candidate = {
  text: string;
  excuse: number;
  concrete: number;
  spoken: number;
  fresh: number;
  blocked: number;
  why: string;
};

const CANDIDATES: Candidate[] = [
  {
    text: "I saved it as FINAL_final_v2_REAL.docx and now even I can't tell which one is the real one.",
    excuse: 2, concrete: 3, spoken: 3, fresh: 3, blocked: 2,
    why: 'exact filename as the concrete detail; the universal FINAL_final version chaos, turned into the punchline; first-person, said-out-loud; the file itself is unfindable, so the deadline is genuinely missed.',
  },
  {
    text: "The file was done, then my toddler renamed it 'poop' and now I can't find it in the cloud.",
    excuse: 2, concrete: 3, spoken: 2, fresh: 2, blocked: 2,
    why: 'toddler + renamed-to-poop is a concrete surprise, but the kid-did-it frame is a familiar genre.',
  },
  {
    text: 'My printer jammed on page 47 of 48, and I have decided to respect its boundaries.',
    excuse: 2, concrete: 3, spoken: 2, fresh: 2, blocked: 2,
    why: 'page 47 of 48 is a sharp concrete detail and the deadpan surrender is funny, but printer-jammed is a well-worn setup.',
  },
  {
    text: 'I emailed it to myself for safekeeping and Gmail filed it under Promotions forever.',
    excuse: 2, concrete: 2, spoken: 2, fresh: 2, blocked: 2,
    why: 'emailing it to yourself is a real habit and Promotions is a painfully specific burial ground, but the setup is a touch familiar.',
  },
  {
    text: 'My laptop died, my phone died, and my neighbour changed the Wi-Fi password out of spite.',
    excuse: 2, concrete: 2, spoken: 2, fresh: 1, blocked: 1,
    why: 'escalation is pleasant but every beat (dead laptop, dead Wi-Fi) is a familiar excuse on its own, and it never says what happened to the file.',
  },
  {
    text: "My cat sat on the keyboard and emailed the draft to my boss's boss by mistake.",
    excuse: 2, concrete: 2, spoken: 3, fresh: 2, blocked: 1,
    why: 'cat-on-keyboard is a classic setup, but emailing it to the boss’s boss adds a fresh cringe; the file itself survives, so the block is weaker.',
  },
  {
    text: 'I was about to send it when my dog ate the charger, the Wi-Fi, and my will to live.',
    excuse: 2, concrete: 2, spoken: 2, fresh: 0, blocked: 1,
    why: 'dog-ate-my-homework is the cliché the brief warns against; the escalation cannot rescue the setup.',
  },
];

function score(c: Candidate): number {
  // Judge order: funny first (fresh + concrete carry it), then spoken feel,
  // then that it is a real excuse with the work actually blocked.
  return c.fresh * 3 + c.concrete * 3 + c.spoken * 2 + c.excuse * 2 + c.blocked * 2;
}

function pickWinner(): Candidate {
  let best = CANDIDATES[0];
  let bestScore = score(best);
  for (let i = 1; i < CANDIDATES.length; i++) {
    const s = score(CANDIDATES[i]);
    if (s > bestScore) { best = CANDIDATES[i]; bestScore = s; }
  }
  return best;
}

function validateEntry(text: string): void {
  const chars = [...text].length;
  if (chars < 1 || chars > 120) {
    throw new Error(`gate: entry is ${chars} chars, must be 1-120`);
  }
  if (!text.trim()) throw new Error('gate: entry is only whitespace');
  if (text.includes('\n') || text.includes('\r')) {
    throw new Error('gate: entry must be a single line');
  }
  if (Buffer.from(text, 'utf8').toString('utf8') !== text) {
    throw new Error('gate: entry is not clean UTF-8');
  }
}

const winner = pickWinner();
validateEntry(winner.text);

mkdirSync(OUTPUT_DIR, { recursive: true });
const outPath = join(OUTPUT_DIR, 'entry.txt');
writeFileSync(outPath, winner.text, 'utf8');

const sha = createHash('sha256').update(winner.text, 'utf8').digest('hex');
console.log(`wrote ${outPath}: ${[...winner.text].length} chars, sha256 ${sha}`);
console.log(`winner score ${score(winner)} — ${winner.why}`);
