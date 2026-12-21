import { describe, expect, it } from 'vitest';
import {
  ALL_CHALLENGES,
  ALL_MISSIONS,
  ALL_MEMORY_WALKS,
  ALL_PREDICT_ROUNDS,
  CURRICULUM,
  snapshotLabels,
  missionIndex,
  zoneIndex,
} from '@/curriculum';
import { checkSourceRules } from '@/engine/grading';
import { mainTakesArguments } from '@/engine/harness';

describe('curriculum structure', () => {
  it('covers the learncpp chapter sequence in order', () => {
    const chapters = CURRICULUM.map((zone) => zone.chapter);
    expect(chapters[0]).toBe('Chapter 0');
    expect(CURRICULUM).toHaveLength(20);
    for (let i = 0; i < 19; i++) {
      expect(chapters[i]).toBe(`Chapter ${i}`);
    }
    expect(chapters[19]).toMatch(/^Chapter 19/);
  });

  it('has unique zone ids and mission ids', () => {
    const zoneIds = CURRICULUM.map((z) => z.id);
    expect(new Set(zoneIds).size).toBe(zoneIds.length);

    const missionIds = ALL_MISSIONS.map((m) => m.id);
    expect(new Set(missionIds).size).toBe(missionIds.length);
    expect(missionIndex.size).toBe(missionIds.length);
    expect(zoneIndex.size).toBe(zoneIds.length);
  });

  it('has unique badge ids', () => {
    const badgeIds = CURRICULUM.map((z) => z.badge.id);
    expect(new Set(badgeIds).size).toBe(badgeIds.length);
  });

  it('gives every zone missions, a story, a badge and crystals', () => {
    for (const zone of CURRICULUM) {
      expect(zone.missions.length, zone.id).toBeGreaterThanOrEqual(4);
      expect(zone.story.length, zone.id).toBeGreaterThan(20);
      expect(zone.summary.length, zone.id).toBeGreaterThan(20);
      expect(zone.crystals, zone.id).toBeGreaterThan(0);
      expect(zone.badge.glyph.length, zone.id).toBeGreaterThan(0);
    }
  });

  it('alternates concept checks and code challenges in every zone', () => {
    for (const zone of CURRICULUM) {
      const kinds = new Set(zone.missions.map((m) => m.kind));
      expect(kinds.has('code'), `${zone.id} has no code challenge`).toBe(true);
      expect(
        kinds.has('concept') || kinds.has('briefing'),
        `${zone.id} has no concept check`,
      ).toBe(true);
    }
  });

  it('gives every mission a briefing, a tagline and positive XP', () => {
    for (const mission of ALL_MISSIONS) {
      expect(mission.title.length, mission.id).toBeGreaterThan(0);
      expect(mission.lesson.length, mission.id).toBeGreaterThan(0);
      expect(mission.tagline.length, mission.id).toBeGreaterThan(0);
      expect(mission.briefing.length, mission.id).toBeGreaterThan(100);
      expect(mission.xp, mission.id).toBeGreaterThan(0);
    }
  });
});

describe('concept questions', () => {
  const questions = ALL_MISSIONS.flatMap((m) => [...(m.questions ?? []), ...(m.walk?.questions ?? [])]);

  it('exist and have unique ids', () => {
    expect(questions.length).toBeGreaterThan(100);
    const ids = questions.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('declare a reachable correct answer', () => {
    for (const question of questions) {
      expect(question.explanation.length, question.id).toBeGreaterThan(20);

      if (question.kind === 'choice') {
        expect(question.options, question.id).toBeDefined();
        expect(question.options!.length, question.id).toBeGreaterThanOrEqual(2);
        expect(question.answerIndex, question.id).toBeDefined();
        expect(question.answerIndex!, question.id).toBeGreaterThanOrEqual(0);
        expect(question.answerIndex!, question.id).toBeLessThan(question.options!.length);
      } else if (question.kind === 'multi') {
        expect(question.answerIndices?.length, question.id).toBeGreaterThan(0);
        for (const index of question.answerIndices!) {
          expect(index, question.id).toBeLessThan(question.options!.length);
        }
      } else {
        expect(question.accepted?.length, question.id).toBeGreaterThan(0);
        for (const accepted of question.accepted!) {
          expect(accepted.trim().length, question.id).toBeGreaterThan(0);
        }
      }
    }
  });

  it('has no duplicate options within a question', () => {
    for (const question of questions) {
      if (!question.options) continue;
      expect(new Set(question.options).size, question.id).toBe(question.options.length);
    }
  });
});

describe('code challenges', () => {
  const challenges = ALL_CHALLENGES;

  it('all carry a starter, a solution, tests and hints', () => {
    expect(challenges.length).toBeGreaterThan(50);
    for (const mission of challenges) {
      const challenge = mission.challenge;
      expect(challenge, mission.key).toBeDefined();
      expect(challenge.starter.length, mission.key).toBeGreaterThan(10);
      expect(challenge.solution.length, mission.key).toBeGreaterThan(20);
      expect(challenge.tests.length, mission.key).toBeGreaterThanOrEqual(2);
      expect(challenge.hints.length, mission.key).toBeGreaterThanOrEqual(2);
    }
  });

  it('every solution and starter defines main', () => {
    for (const mission of challenges) {
      expect(mission.challenge.solution, mission.key).toMatch(/int\s+main\s*\(/);
      expect(mission.challenge.starter, mission.key).toMatch(/int\s+main\s*\(/);
    }
  });

  it('declares mainTakesArgs consistently with the solution', () => {
    for (const mission of challenges) {
      const challenge = mission.challenge;
      expect(mainTakesArguments(challenge.solution), mission.key).toBe(
        Boolean(challenge.mainTakesArgs),
      );
    }
  });

  it('gives every test a unique name within its challenge', () => {
    for (const mission of challenges) {
      const names = mission.challenge.tests.map((t) => t.name);
      expect(new Set(names).size, mission.key).toBe(names.length);
    }
  });

  it('uses only valid regular expressions in source rules', () => {
    for (const mission of challenges) {
      for (const rule of mission.challenge.sourceRules ?? []) {
        expect(() => new RegExp(rule.pattern, rule.flags ?? 'm'), `${mission.key}: ${rule.pattern}`)
          .not.toThrow();
        expect(rule.violationMessage.length, mission.key).toBeGreaterThan(10);
      }
    }
  });

  it('has reference solutions that satisfy their own source rules', () => {
    for (const mission of challenges) {
      const challenge = mission.challenge;
      const outcomes = checkSourceRules(challenge.solution, challenge.sourceRules);
      const failed = outcomes.filter((o) => !o.passed).map((o) => o.description);
      expect(failed, `${mission.key} solution violates: ${failed.join(', ')}`).toEqual([]);
    }
  });

  it('has starter code that does NOT already satisfy every rule', () => {
    // A starter that passes every rule usually means the rule is vacuous.
    for (const mission of challenges) {
      const challenge = mission.challenge;
      if (!challenge.sourceRules?.length) continue;
      const outcomes = checkSourceRules(challenge.starter, challenge.sourceRules);
      expect(
        outcomes.some((o) => !o.passed),
        `${mission.key}: the starter already satisfies every source rule`,
      ).toBe(true);
    }
  });

  it('uses a valid regex for regex-matched expectations', () => {
    for (const mission of challenges) {
      for (const test of mission.challenge.tests) {
        if (test.match !== 'regex') continue;
        expect(() => new RegExp(test.expected), `${mission.key}: ${test.name}`).not.toThrow();
      }
    }
  });
});

describe('briefing markdown', () => {
  it('has balanced code fences', () => {
    for (const mission of ALL_MISSIONS) {
      const fences = (mission.briefing.match(/^\s*```/gm) ?? []).length;
      expect(fences % 2, `${mission.id} has an unclosed code fence`).toBe(0);
    }
  });

  it('has balanced inline code backticks', () => {
    for (const mission of ALL_MISSIONS) {
      const outsideFences = mission.briefing.replace(/```[\s\S]*?```/g, '');
      const ticks = (outsideFences.match(/`/g) ?? []).length;
      expect(ticks % 2, `${mission.id} has an unmatched backtick`).toBe(0);
    }
  });
});

describe('boss fights', () => {
  const bosses = ALL_MISSIONS.filter((m) => m.kind === 'boss');

  it('exist, and only on missions declared as boss fights', () => {
    expect(bosses.length).toBeGreaterThan(0);
    for (const mission of ALL_MISSIONS) {
      expect(Boolean(mission.boss), mission.id).toBe(mission.kind === 'boss');
    }
  });

  it('closes the zone it belongs to', () => {
    for (const zone of CURRICULUM) {
      const index = zone.missions.findIndex((m) => m.kind === 'boss');
      if (index < 0) continue;
      expect(index, `${zone.id}: the boss should be the last mission`).toBe(
        zone.missions.length - 1,
      );
      expect(
        zone.missions.filter((m) => m.kind === 'boss').length,
        `${zone.id} has more than one boss`,
      ).toBe(1);
    }
  });

  it('is survivable and worth fighting', () => {
    for (const mission of bosses) {
      const boss = mission.boss!;
      expect(boss.name.length, mission.id).toBeGreaterThan(0);
      expect(boss.threat.length, mission.id).toBeGreaterThan(20);
      expect(boss.victory.length, mission.id).toBeGreaterThan(20);
      // A one-point hull would end the fight on a single typo.
      expect(boss.hull, mission.id).toBeGreaterThanOrEqual(2);
      expect(boss.parSeconds, mission.id).toBeGreaterThan(0);
      expect(boss.phases.length, mission.id).toBeGreaterThanOrEqual(2);
      // A boss should be worth more than the missions leading up to it.
      expect(mission.xp, mission.id).toBeGreaterThan(120);
    }
  });

  it('gives every phase a name and a brief', () => {
    for (const mission of bosses) {
      const names = mission.boss!.phases.map((p) => p.name);
      expect(new Set(names).size, mission.id).toBe(names.length);
      for (const phase of mission.boss!.phases) {
        expect(phase.name.length, mission.id).toBeGreaterThan(0);
        expect(phase.brief.length, mission.id).toBeGreaterThan(20);
      }
    }
  });

  it('warns the player what a hint costs', () => {
    // Hull, and the fact that hints spend it, is the one mechanic that would
    // feel unfair if it were a surprise.
    for (const mission of bosses) {
      expect(mission.briefing.toLowerCase(), mission.id).toContain('hull');
      expect(mission.briefing.toLowerCase(), mission.id).toContain('hint');
    }
  });
});

describe('prediction duels', () => {
  const duels = ALL_MISSIONS.filter((m) => m.kind === 'predict');

  it('exist, and only on missions declared as duels', () => {
    expect(duels.length).toBeGreaterThan(0);
    for (const mission of ALL_MISSIONS) {
      expect(Boolean(mission.duel), mission.id).toBe(mission.kind === 'predict');
    }
  });

  it('has an opponent, a premise and several rounds', () => {
    for (const mission of duels) {
      const duel = mission.duel!;
      expect(duel.opponent.length, mission.id).toBeGreaterThan(0);
      expect(duel.premise.length, mission.id).toBeGreaterThan(20);
      expect(duel.rounds.length, mission.id).toBeGreaterThanOrEqual(3);
    }
  });

  it('gives every round a unique id across the whole game', () => {
    const ids = ALL_PREDICT_ROUNDS.map((entry) => entry.key);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('gives every round a program, an output, a trap and an explanation', () => {
    for (const { key, round } of ALL_PREDICT_ROUNDS) {
      expect(round.code, key).toMatch(/int\s+main\s*\(/);
      // An empty expected output would make any blank prediction correct.
      expect(round.output.length, key).toBeGreaterThan(0);
      expect(round.trap.length, key).toBeGreaterThan(10);
      expect(round.explanation.length, key).toBeGreaterThan(80);
    }
  });

  it('declares an output that ends in a newline', () => {
    // Every round's program ends its last line, so a prediction typed without a
    // trailing newline still matches under line comparison.
    for (const { key, round } of ALL_PREDICT_ROUNDS) {
      expect(round.output.endsWith('\n'), key).toBe(true);
    }
  });

  it('has balanced code fences and backticks in explanations', () => {
    for (const { key, round } of ALL_PREDICT_ROUNDS) {
      const outsideFences = round.explanation.replace(/```[\s\S]*?```/g, '');
      expect((outsideFences.match(/`/g) ?? []).length % 2, key).toBe(0);
    }
  });
});

describe('memory walks', () => {
  it('exist, and only on missions declared as walks', () => {
    expect(ALL_MEMORY_WALKS.length).toBeGreaterThan(0);
    for (const mission of ALL_MISSIONS) {
      expect(Boolean(mission.walk), mission.id).toBe(mission.kind === 'memory');
    }
  });

  it('has exactly one step per snapshot the program can emit', () => {
    // Source order is not execution order — a helper defined above `main` has
    // its snapshots written first and reached last — so this compares the two
    // sets. `verify:curriculum` runs each walk and checks the *order* against
    // the real trace, which is the only place that can be known.
    for (const { key, walk } of ALL_MEMORY_WALKS) {
      const labels = snapshotLabels(walk.code);
      expect(labels.length, `${key}: the program emits no snapshots`).toBeGreaterThan(2);
      expect(new Set(labels).size, `${key}: two snapshots share a label`).toBe(labels.length);
      expect([...walk.steps.map((step) => step.label)].sort(), key).toEqual([...labels].sort());
    }
  });

  it('writes a note for every step', () => {
    for (const { key, walk } of ALL_MEMORY_WALKS) {
      for (const step of walk.steps) {
        expect(step.note.length, `${key}: ${step.label}`).toBeGreaterThan(40);
      }
    }
  });

  it('ends in questions, so the walk is not just watched', () => {
    for (const { key, walk } of ALL_MEMORY_WALKS) {
      expect(walk.questions.length, key).toBeGreaterThanOrEqual(3);
      expect(walk.subject.length, key).toBeGreaterThan(10);
      expect(walk.premise.length, key).toBeGreaterThan(20);
    }
  });

  it('defines main and watches something', () => {
    for (const { key, walk } of ALL_MEMORY_WALKS) {
      expect(walk.code, key).toMatch(/int\s+main\s*\(/);
      expect(walk.code, key).toContain('MV_WATCH');
    }
  });

  it('stops watching a called function\u2019s locals before they die', () => {
    // A watched variable is read at every later snapshot. One belonging to a
    // function that has returned would be read off a dead stack frame — the
    // walk would be committing the mistake it exists to warn about.
    for (const { key, walk } of ALL_MEMORY_WALKS) {
      const helpers = walk.code.split(/\n(?=[A-Za-z_][\w:<>&*\s]*\s[\w]+\s*\()/);
      for (const helper of helpers) {
        const signature = helper.slice(0, helper.indexOf('(')).trim();
        if (signature === '' || signature.endsWith('main')) continue;
        if (!helper.includes('MV_WATCH')) continue;
        const watches = (helper.match(/MV_WATCH\(/g) ?? []).length;
        const drops = (helper.match(/MV_DROP\(/g) ?? []).length;
        expect(drops, `${key}: ${signature} watches ${watches} local(s) and drops ${drops}`).toBe(
          watches,
        );
      }
    }
  });
});
