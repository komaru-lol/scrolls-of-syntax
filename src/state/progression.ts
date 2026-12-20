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

/* ------------------------------------------------------------------ */
/* Streaks and combos                                                   */
/* ------------------------------------------------------------------ */

/**
 * A streak counts consecutive missions cleared cleanly — first submission, no
 * hints. Three in a row starts paying, and the multiplier is deliberately
 * modest: it should make a good run feel good, not make an unlucky one feel
 * like a loss.
 */
export const COMBO_TIERS: readonly { at: number; multiplier: number; label: string }[] = [
  { at: 3, multiplier: 1.1, label: 'Warm' },
  { at: 5, multiplier: 1.25, label: 'Locked in' },
  { at: 8, multiplier: 1.5, label: 'Blazing' },
  { at: 12, multiplier: 1.75, label: 'Ascendant' },
] as const;

/** The XP multiplier a streak of this length currently earns. */
export function comboMultiplierFor(streak: number): number {
  let multiplier = 1;
  for (const tier of COMBO_TIERS) {
    if (streak >= tier.at) multiplier = tier.multiplier;
  }
  return multiplier;
}

/** The name of the tier a streak has reached, or `null` below the first one. */
export function comboLabelFor(streak: number): string | null {
  let label: string | null = null;
  for (const tier of COMBO_TIERS) {
    if (streak >= tier.at) label = tier.label;
  }
  return label;
}

/** How many more clean clears until the multiplier goes up, or `null` at the top. */
export function nextComboTier(streak: number): { at: number; multiplier: number } | null {
  for (const tier of COMBO_TIERS) {
    if (streak < tier.at) return { at: tier.at, multiplier: tier.multiplier };
  }
  return null;
}

/**
 * A clean clear is one that needed no second submission and no hints. Only
 * those extend a streak; anything else resets it to zero. Completing a mission
 * that was already solved never touches the streak.
 */
export function extendsStreak(opts: { attempts: number; hintsUsed: number }): boolean {
  return opts.attempts <= 1 && opts.hintsUsed <= 0;
}

/* ------------------------------------------------------------------ */
/* Boss fights                                                          */
/* ------------------------------------------------------------------ */

export interface BossOutcome {
  /** Hull points left when the last phase fell. */
  hull: number;
  /** Hull the fight started each run with. */
  hullMax: number;
  /** Wall-clock seconds spent in the fight, across restarts. */
  elapsedSeconds: number;
  /** The fight's target time. */
  parSeconds: number;
  /** How many times the hull ran out and the fight restarted. */
  restarts: number;
}

export interface BossAward {
  xp: number;
  multiplier: number;
  /** Cleared without losing a single hull point. */
  flawless: boolean;
  /** Cleared inside the target time. */
  underPar: boolean;
}

/**
 * A boss pays more than a mission of the same size, and the extras are for the
 * two things the fight is actually testing: doing it without help (hull intact)
 * and knowing it well enough not to grind (inside par). Restarting is penalised
 * but never ruinous — the floor is 40%, the same floor ordinary missions have.
 */
export function bossAward(baseXp: number, outcome: BossOutcome): BossAward {
  const flawless = outcome.hull >= outcome.hullMax;
  const underPar = outcome.parSeconds > 0 && outcome.elapsedSeconds <= outcome.parSeconds;

  const hullRatio = outcome.hullMax > 0 ? Math.max(0, outcome.hull) / outcome.hullMax : 0;
  const hullBonus = 0.25 * hullRatio;
  const parBonus = underPar ? 0.15 : 0;
  const restartPenalty = Math.min(0.6, Math.max(0, outcome.restarts) * 0.2);

  const multiplier = Math.max(0.4, 1 + hullBonus + parBonus - restartPenalty);
  return {
    xp: Math.max(10, Math.round(baseXp * multiplier)),
    multiplier,
    flawless,
    underPar,
  };
}

/* ------------------------------------------------------------------ */
/* Prediction duels                                                     */
/* ------------------------------------------------------------------ */

export interface DuelOutcome {
  /** Rounds predicted correctly. */
  hits: number;
  /** Rounds in the duel. */
  rounds: number;
  /** Hints revealed across the whole duel. */
  hintsUsed: number;
}

export interface DuelAward {
  xp: number;
  multiplier: number;
  accuracy: number;
  /** Every round predicted correctly, unaided. */
  perfect: boolean;
}

/**
 * A duel pays for accuracy, and it pays something even at zero. Being wrong is
 * the mechanism — a player who guesses badly and then reads the explanation has
 * learned more than one who guessed safely — so the floor here is higher than
 * elsewhere, and only the bonus is withheld.
 */
export function duelAward(baseXp: number, outcome: DuelOutcome): DuelAward {
  const rounds = Math.max(1, outcome.rounds);
  const hits = Math.min(Math.max(0, outcome.hits), rounds);
  const accuracy = hits / rounds;
  const perfect = hits === rounds && outcome.hintsUsed <= 0;

  const hintPenalty = Math.min(0.2, Math.max(0, outcome.hintsUsed) * 0.05);
  const multiplier = Math.max(0.5, 0.5 + 0.5 * accuracy - hintPenalty) + (perfect ? 0.2 : 0);

  return {
    xp: Math.max(10, Math.round(baseXp * multiplier)),
    multiplier,
    accuracy,
    perfect,
  };
}
