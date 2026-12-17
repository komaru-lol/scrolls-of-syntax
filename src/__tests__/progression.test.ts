import { describe, expect, it } from 'vitest';
import { awardFor, RANK_TITLES, rankFor } from '@/state/progression';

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
