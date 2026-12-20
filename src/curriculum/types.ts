/**
 * Curriculum data model.
 *
 * The syllabus mirrors the learncpp.com chapter sequence: every Zone maps to a
 * learncpp chapter, and every Mission maps to one (or a tight cluster) of its
 * lessons. Content is plain data so it can be authored, linted and unit-tested
 * without touching the UI.
 */

/** How the player proves they learned something. */
export type MissionKind =
  /** Reading + multiple-choice / fill-in-the-blank checks. */
  | 'concept'
  /** Write real C++, compiled and executed in the browser. */
  | 'code'
  /** Pure narrative beat — no assessment, awards a small XP stipend. */
  | 'briefing'
  /** Timed, multi-phase fight that closes a zone. Hull integrity, no free hints. */
  | 'boss'
  /** Predict what a program prints, then watch the real compiler answer. */
  | 'predict'
  /** Step through a running program's stack and heap, then answer for it. */
  | 'memory';

export type ConceptQuestionKind = 'choice' | 'fill' | 'multi';

export interface ConceptQuestion {
  id: string;
  kind: ConceptQuestionKind;
  prompt: string;
  /** Optional C++ snippet rendered above the answers. */
  code?: string;
  /** Answer options for `choice` / `multi`. */
  options?: string[];
  /** Index of the correct option for `choice`. */
  answerIndex?: number;
  /** Indices of every correct option for `multi`. */
  answerIndices?: number[];
  /** Accepted answers for `fill` (compared case-insensitively, whitespace-trimmed). */
  accepted?: string[];
  /** Shown after the player answers, right or wrong. */
  explanation: string;
  /** Optional nudge available before answering. */
  hint?: string;
}

/** How a program's stdout is compared with the expected output. */
export type MatchMode =
  /** Byte-for-byte. */
  | 'exact'
  /** Trailing/leading whitespace ignored on the whole output. */
  | 'trim'
  /** Compared line by line with each line trimmed; blank trailing lines ignored. */
  | 'lines'
  /** Expected text must appear somewhere in stdout. */
  | 'contains'
  /** `expected` is a JavaScript regular-expression source string. */
  | 'regex';

export interface CodeTest {
  name: string;
  /** Fed to the program's stdin. A trailing newline is added automatically. */
  stdin?: string;
  expected: string;
  match?: MatchMode;
  /** Required process exit code (default 0). */
  expectedExit?: number;
  /** Shown instead of a raw diff when this case fails. */
  failureHint?: string;
}

/**
 * A static check on the submitted source. Used to make sure the player solved
 * the problem the way the lesson is teaching (e.g. "use a range-based for
 * loop"), not just that the output happens to match.
 */
export interface SourceRule {
  /** Player-facing description, e.g. "uses a range-based for loop". */
  description: string;
  /** JavaScript regular-expression source, tested against comment-stripped code. */
  pattern: string;
  /** Regex flags (default `'m'`). */
  flags?: string;
  /** `true` → pattern must match; `false` → pattern must NOT match. */
  mustMatch: boolean;
  /** Explanation shown when the rule is violated. */
  violationMessage: string;
}

export interface CodeChallenge {
  /** Code pre-loaded into the editor. */
  starter: string;
  /** Reference solution — verified by `npm run verify:curriculum`. */
  solution: string;
  tests: CodeTest[];
  sourceRules?: SourceRule[];
  /** Progressive hints, revealed one at a time. */
  hints: string[];
  /** `int main(int argc, char** argv)` instead of `int main()`. */
  mainTakesArgs?: boolean;
}

/** One stop on a memory walk, tied to a snapshot the program emits. */
export interface WalkStep {
  /** Must match a `MV_SNAPSHOT` label in the walk's program, exactly. */
  label: string;
  /** What to notice in the diagram at this point. */
  note: string;
}

/**
 * A program whose stack and heap the player steps through.
 *
 * The diagram is not drawn from a description someone wrote — the program is
 * instrumented (see `engine/memview.ts`) and reports its own addresses and
 * values as it runs, so what is on screen is what actually happened. The walk
 * ends in concept questions, because watching something is not the same as
 * having understood it.
 */
export interface MemoryWalk {
  /** What the walk is about, in a few words. */
  subject: string;
  /** One line of framing. */
  premise: string;
  /** The instrumented program. Verified by `verify:curriculum`. */
  code: string;
  /** One per snapshot, in order. */
  steps: WalkStep[];
  /** Answered after the last step. */
  questions: ConceptQuestion[];
}

/**
 * One program in a prediction duel.
 *
 * The player reads the code, writes down what they think it prints, and only
 * then is it compiled and run for real. Getting it wrong is the point: a wrong
 * prediction is a mental model disagreeing with the language out loud, which is
 * far more useful than the same misconception sitting quietly unexamined.
 */
export interface PredictRound {
  id: string;
  /** The program, run exactly as written. */
  code: string;
  /** Fed to the program's stdin. A trailing newline is added automatically. */
  stdin?: string;
  /**
   * Exactly what the program prints. `verify:curriculum` compiles the program
   * and fails if this is not what actually comes out, so it cannot rot.
   */
  output: string;
  /** The misconception the round is aimed at, in a few words. */
  trap: string;
  /** Why it prints that. Shown after the reveal, right or wrong. */
  explanation: string;
  /** Optional nudge, available before committing to a prediction. */
  hint?: string;
}

/**
 * A run of prediction rounds against one opponent. Nothing here is
 * multiple-choice: the player types the output they expect and it is compared
 * with what a real clang produces.
 */
export interface PredictionDuel {
  /** In-fiction name of what you are reading against. */
  opponent: string;
  /** One line of framing, shown under the name. */
  premise: string;
  rounds: PredictRound[];
}

/**
 * One stage of a boss fight. Each stage is an ordinary code challenge, so the
 * editor, the compiler pipeline and the grader are reused unchanged — what
 * differs is the shell around them: a shared clock, hull integrity, and hints
 * that cost something.
 */
export interface BossPhase {
  /** Short in-fiction name, e.g. "Breach the lock". */
  name: string;
  /** What this stage demands, in one or two sentences. */
  brief: string;
  challenge: CodeChallenge;
}

/**
 * The climax of a zone. A boss fight is deliberately the only place in the game
 * where help has a price: every hint and every failed submission costs a point
 * of hull, and running the hull down restarts the fight from phase one with the
 * clock reset. Nothing is ever lost permanently — the cost is in the XP award,
 * not in progress — but the stakes are visible while you are in it.
 */
export interface BossFight {
  /** In-fiction name of the adversary, e.g. "The Null Sentinel". */
  name: string;
  /** One line of threat, shown under the name. */
  threat: string;
  /** Hull points the fight starts with. One is spent per failure or hint. */
  hull: number;
  /**
   * Target time for the whole fight, in seconds. Finishing inside it pays an XP
   * bonus; going over costs only the bonus. The clock never fails the fight,
   * because a hard timer teaches speed, not C++.
   */
  parSeconds: number;
  phases: BossPhase[];
  /** Shown when the last phase falls. */
  victory: string;
}

export interface Mission {
  id: string;
  title: string;
  /** learncpp lesson reference, e.g. "1.4 — Variable assignment and initialization". */
  lesson: string;
  kind: MissionKind;
  xp: number;
  /** One-line narrative framing shown on the mission card. */
  tagline: string;
  /** Teaching text. Supports the lightweight markdown subset in `lib/markdown.ts`. */
  briefing: string;
  /** Concrete "you will be able to…" bullets. */
  objectives?: string[];
  questions?: ConceptQuestion[];
  challenge?: CodeChallenge;
  boss?: BossFight;
  duel?: PredictionDuel;
  walk?: MemoryWalk;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  /** Single emoji or short glyph rendered in the badge shelf. */
  glyph: string;
}

export interface Zone {
  id: string;
  /** e.g. "Chapter 1" — the learncpp chapter this zone covers. */
  chapter: string;
  /** The learncpp chapter title. */
  chapterTitle: string;
  /** In-fiction name of the zone. */
  codename: string;
  /** What the player will learn, in plain language. */
  summary: string;
  /** Narrative beat that opens the zone. */
  story: string;
  /** Awarded when every mission in the zone is complete. */
  badge: Badge;
  /** Code Crystals granted on zone completion. */
  crystals: number;
  missions: Mission[];
}
