import { describe, expect, it } from 'vitest';
import {
  awardFor,
  bossAward,
  COMBO_TIERS,
  duelAward,
  comboLabelFor,
  comboMultiplierFor,
  extendsStreak,
  nextComboTier,
  RANK_TITLES,
  rankFor,
} from '@/state/progression';

describe('rankFor', () => {
  it('starts at level 1 with no XP', () => {
    const rank = rankFor(0);
    expect(rank.level).toBe(1);
    expect(rank.title).toBe(RANK_TITLES[0]);
    expect(rank.xpIntoLevel).toBe(0);
  });

  it('treats invalid XP as zero', () => {
    expect(rankFor(Number.NaN).level).toBe(1);
    expect(rankFor(-500).level).toBe(1);
  });

  it('increases monotonically with XP', () => {
    let previous = 0;
    for (let xp = 0; xp < 30_000; xp += 250) {
      const level = rankFor(xp).level;
      expect(level).toBeGreaterThanOrEqual(previous);
      previous = level;
    }
  });

  it('reports progress inside the current level between 0 and 1', () => {
    for (const xp of [0, 50, 500, 5_000, 20_000]) {
      const rank = rankFor(xp);
      expect(rank.progress).toBeGreaterThanOrEqual(0);
      expect(rank.progress).toBeLessThanOrEqual(1);
    }
  });

  it('caps at the final rank', () => {
    const rank = rankFor(10_000_000);
    expect(rank.title).toBe(RANK_TITLES[RANK_TITLES.length - 1]);
    expect(rank.nextTitle).toBeNull();
    expect(rank.progress).toBe(1);
  });
});

describe('awardFor', () => {
  it('gives the full value for a first-try, hint-free solve', () => {
    expect(awardFor(100, { attempts: 1, hintsUsed: 0 })).toBe(100);
  });

  it('reduces the award for extra attempts', () => {
    expect(awardFor(100, { attempts: 2, hintsUsed: 0 })).toBe(90);
    expect(awardFor(100, { attempts: 3, hintsUsed: 0 })).toBe(80);
  });

  it('caps the attempt penalty at 30%', () => {
    expect(awardFor(100, { attempts: 50, hintsUsed: 0 })).toBe(70);
  });

  it('reduces the award for hints and caps that penalty too', () => {
    expect(awardFor(100, { attempts: 1, hintsUsed: 1 })).toBe(90);
    expect(awardFor(100, { attempts: 1, hintsUsed: 99 })).toBe(70);
  });

  it('never drops below 40% of the base value', () => {
    expect(awardFor(100, { attempts: 99, hintsUsed: 99 })).toBe(40);
  });

  it('always awards at least 5 XP', () => {
    expect(awardFor(1, { attempts: 99, hintsUsed: 99 })).toBe(5);
  });

  it('tolerates nonsensical counts', () => {
    expect(awardFor(100, { attempts: 0, hintsUsed: -4 })).toBe(100);
  });
});

describe('combo multipliers', () => {
  it('pays nothing until the third clean clear in a row', () => {
    expect(comboMultiplierFor(0)).toBe(1);
    expect(comboMultiplierFor(2)).toBe(1);
    expect(comboMultiplierFor(3)).toBeGreaterThan(1);
  });

  it('rises with the streak and then stops', () => {
    const steps = [0, 3, 5, 8, 12, 40].map(comboMultiplierFor);
    for (let i = 1; i < steps.length; i++) {
      expect(steps[i]).toBeGreaterThanOrEqual(steps[i - 1]);
    }
    expect(comboMultiplierFor(40)).toBe(comboMultiplierFor(12));
  });

  it('names the tier only once one is reached', () => {
    expect(comboLabelFor(2)).toBeNull();
    expect(comboLabelFor(3)).toBe(COMBO_TIERS[0].label);
    expect(comboLabelFor(99)).toBe(COMBO_TIERS[COMBO_TIERS.length - 1].label);
  });

  it('points at the next tier until there is none left', () => {
    expect(nextComboTier(0)?.at).toBe(COMBO_TIERS[0].at);
    expect(nextComboTier(3)?.at).toBe(COMBO_TIERS[1].at);
    expect(nextComboTier(99)).toBeNull();
  });

  it('only counts a clear with no retries and no hints', () => {
    expect(extendsStreak({ attempts: 1, hintsUsed: 0 })).toBe(true);
    expect(extendsStreak({ attempts: 2, hintsUsed: 0 })).toBe(false);
    expect(extendsStreak({ attempts: 1, hintsUsed: 1 })).toBe(false);
  });
});

describe('bossAward', () => {
  const base = { hull: 3, hullMax: 3, elapsedSeconds: 100, parSeconds: 300, restarts: 0 };

  it('pays a premium for a flawless clear inside par', () => {
    const award = bossAward(200, base);
    expect(award.flawless).toBe(true);
    expect(award.underPar).toBe(true);
    expect(award.xp).toBeGreaterThan(200);
  });

  it('drops the time bonus when the clock is blown', () => {
    const slow = bossAward(200, { ...base, elapsedSeconds: 1000 });
    expect(slow.underPar).toBe(false);
    expect(slow.xp).toBeLessThan(bossAward(200, base).xp);
  });

  it('pays less the more hull was spent', () => {
    const bruised = bossAward(200, { ...base, hull: 1 });
    expect(bruised.flawless).toBe(false);
    expect(bruised.xp).toBeLessThan(bossAward(200, base).xp);
  });

  it('penalises restarts but never below the floor', () => {
    const ground = bossAward(200, { hull: 0, hullMax: 3, elapsedSeconds: 9999, parSeconds: 300, restarts: 12 });
    expect(ground.xp).toBe(Math.round(200 * 0.4));
    expect(ground.xp).toBeGreaterThan(0);
  });

  it('never returns a negative or zero award', () => {
    const award = bossAward(1, { hull: 0, hullMax: 3, elapsedSeconds: 1e6, parSeconds: 1, restarts: 99 });
    expect(award.xp).toBeGreaterThan(0);
  });

  it('treats a zero par time as untimed rather than instantly late', () => {
    const award = bossAward(100, { ...base, parSeconds: 0 });
    expect(award.underPar).toBe(false);
  });
});

describe('duelAward', () => {
  it('pays a premium for a clean sweep', () => {
    const perfect = duelAward(100, { hits: 4, rounds: 4, hintsUsed: 0 });
    expect(perfect.perfect).toBe(true);
    expect(perfect.accuracy).toBe(1);
    expect(perfect.xp).toBeGreaterThan(100);
  });

  it('still pays well for a duel the player got wrong', () => {
    // Being wrong is the mechanism, so the floor is deliberately generous.
    const missed = duelAward(100, { hits: 0, rounds: 4, hintsUsed: 0 });
    expect(missed.xp).toBe(50);
    expect(missed.perfect).toBe(false);
  });

  it('rises with accuracy', () => {
    const steps = [0, 1, 2, 3, 4].map((hits) => duelAward(100, { hits, rounds: 4, hintsUsed: 0 }).xp);
    for (let i = 1; i < steps.length; i++) expect(steps[i]).toBeGreaterThan(steps[i - 1]);
  });

  it('docks hints, and a hint costs the clean sweep', () => {
    const hinted = duelAward(100, { hits: 4, rounds: 4, hintsUsed: 2 });
    expect(hinted.perfect).toBe(false);
    expect(hinted.xp).toBeLessThan(duelAward(100, { hits: 4, rounds: 4, hintsUsed: 0 }).xp);
  });

  it('clamps nonsense input instead of trusting it', () => {
    expect(duelAward(100, { hits: 9, rounds: 4, hintsUsed: 0 }).accuracy).toBe(1);
    expect(duelAward(100, { hits: -3, rounds: 4, hintsUsed: 0 }).accuracy).toBe(0);
    expect(duelAward(100, { hits: 0, rounds: 0, hintsUsed: 0 }).xp).toBeGreaterThan(0);
  });
});
