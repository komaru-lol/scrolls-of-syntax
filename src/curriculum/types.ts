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
  | 'briefing';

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
