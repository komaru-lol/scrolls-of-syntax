/**
 * Pure progression maths — no React, no storage. Unit-tested in
 * `progression.test.ts`.
 */

/** XP required to *reach* each rank, cumulative. */
const RANK_THRESHOLDS = [
  0, 120, 300, 560, 900, 1340, 1880, 2540, 3320, 4240, 5300, 6520, 7900, 9460, 11200, 13140,
  15300, 17700, 20360, 23300, 26540,
];

export const RANK_TITLES = [
  'Cadet',
  'Initiate Scribe',
  'Syntax Apprentice',
  'Junior Archivist',
  'Logic Adept',
  'Memory Warden',
  'Pointer Wrangler',
  'Type Shaper',
  'Template Weaver',
  'Class Architect',
  'Container Keeper',
  'Iterator Sage',
  'Algorithm Adept',
  'Resource Binder',
  'Lifetime Guardian',
  'Core Engineer',
  'Kernel Scribe',
  'Compiler Whisperer',
  'Archive Master',
  'Grand Archivist',
  'Scrollkeeper Prime',
] as const;

export interface RankInfo {
  level: number;
  title: string;
  xpIntoLevel: number;
  xpForLevel: number;
  progress: number;
  nextTitle: string | null;
}

export function rankFor(xp: number): RankInfo {
  const safeXp = Number.isFinite(xp) && xp > 0 ? Math.floor(xp) : 0;
  let index = 0;
  while (index + 1 < RANK_THRESHOLDS.length && safeXp >= RANK_THRESHOLDS[index + 1]) index++;

  const base = RANK_THRESHOLDS[index];
  const next = RANK_THRESHOLDS[index + 1];
  const isMax = next === undefined;
  const xpForLevel = isMax ? 0 : next - base;
  const xpIntoLevel = safeXp - base;

  return {
    level: index + 1,
    title: RANK_TITLES[Math.min(index, RANK_TITLES.length - 1)],
    xpIntoLevel,
    xpForLevel,
    progress: isMax ? 1 : Math.min(1, xpIntoLevel / xpForLevel),
    nextTitle: isMax ? null : RANK_TITLES[Math.min(index + 1, RANK_TITLES.length - 1)],
  };
}

/**
 * XP awarded for a mission, reduced for hint usage and repeated failures so
 * that mastery is worth more than brute force — but never below a floor, so
 * persistence is always rewarded.
 */
export function awardFor(baseXp: number, opts: { attempts: number; hintsUsed: number }): number {
  const attemptPenalty = Math.min(0.3, Math.max(0, opts.attempts - 1) * 0.1);
  const hintPenalty = Math.min(0.3, Math.max(0, opts.hintsUsed) * 0.1);
  const multiplier = Math.max(0.4, 1 - attemptPenalty - hintPenalty);
  return Math.max(5, Math.round(baseXp * multiplier));
}
