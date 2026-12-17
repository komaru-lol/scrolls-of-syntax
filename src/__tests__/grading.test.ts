import { describe, expect, it } from 'vitest';
import { checkSourceRules, compareOutput, gradeChallenge, gradeTest } from '@/engine/grading';
import type { CodeChallenge } from '@/curriculum/types';

describe('compareOutput', () => {
  it('exact requires byte equality', () => {
    expect(compareOutput('a\n', 'a\n', 'exact').passed).toBe(true);
    expect(compareOutput('a', 'a\n', 'exact').passed).toBe(false);
  });

  it('trim ignores surrounding whitespace', () => {
    expect(compareOutput('  hi \n', 'hi', 'trim').passed).toBe(true);
  });

  it('lines trims each line and ignores trailing blanks', () => {
    expect(compareOutput('one  \ntwo\n\n\n', 'one\ntwo', 'lines').passed).toBe(true);
    expect(compareOutput('one\nthree', 'one\ntwo', 'lines').passed).toBe(false);
  });

  it('lines reports which line differs', () => {
    const result = compareOutput('one\nthree', 'one\ntwo', 'lines');
    expect(result.passed).toBe(false);
    expect(result.reason).toMatch(/line 2/i);
  });

  it('contains looks for a substring', () => {
    expect(compareOutput('well hello there', 'hello', 'contains').passed).toBe(true);
    expect(compareOutput('nope', 'hello', 'contains').passed).toBe(false);
  });

  it('regex matches a pattern', () => {
    expect(compareOutput('value=42', '^value=\\d+$', 'regex').passed).toBe(true);
    expect(compareOutput('value=x', '^value=\\d+$', 'regex').passed).toBe(false);
  });

  it('reports an unusable pattern rather than throwing', () => {
    expect(compareOutput('x', '([', 'regex').passed).toBe(false);
  });

  it('treats an empty expectation as satisfied by empty output', () => {
    expect(compareOutput('\n', '', 'lines').passed).toBe(true);
  });
});

describe('gradeTest', () => {
  it('fails when the exit code differs', () => {
    const outcome = gradeTest({ name: 't', expected: 'x', match: 'lines' }, 'x', 3);
    expect(outcome.passed).toBe(false);
    expect(outcome.reason).toMatch(/exit/i);
  });

  it('honours an explicitly expected exit code', () => {
    const outcome = gradeTest({ name: 't', expected: 'x', match: 'lines', expectedExit: 3 }, 'x', 3);
    expect(outcome.passed).toBe(true);
  });

  it('surfaces the authored failure hint', () => {
    const outcome = gradeTest(
      { name: 't', expected: 'x', match: 'lines', failureHint: 'mind the capitals' },
      'y',
      0,
    );
    expect(outcome.hint).toBe('mind the capitals');
  });
});

describe('checkSourceRules', () => {
  const rules = [
    {
      description: 'uses a range-based for loop',
      pattern: 'for\\s*\\([^;)]*:',
      mustMatch: true,
      violationMessage: 'Use a range-based for loop.',
    },
    {
      description: 'avoids goto',
      pattern: '\\bgoto\\b',
      mustMatch: false,
      violationMessage: 'No goto.',
    },
  ];

  it('passes compliant source', () => {
    const outcomes = checkSourceRules('for (int v : values) {}', rules);
    expect(outcomes.every((o) => o.passed)).toBe(true);
  });

  it('fails when a required pattern is missing', () => {
    const outcomes = checkSourceRules('for (int i = 0; i < n; ++i) {}', rules);
    expect(outcomes[0].passed).toBe(false);
    expect(outcomes[0].message).toBe('Use a range-based for loop.');
  });

  it('fails when a forbidden pattern is present', () => {
    const outcomes = checkSourceRules('for (int v : xs) { goto end; }', rules);
    expect(outcomes[1].passed).toBe(false);
  });

  it('ignores matches that occur only in comments or strings', () => {
    const outcomes = checkSourceRules('for (int v : xs) {} // goto end\n', rules);
    expect(outcomes[1].passed).toBe(true);
  });
});

describe('gradeChallenge', () => {
  const challenge: CodeChallenge = {
    starter: '',
    solution: 'std::cout',
    hints: [],
    tests: [
      { name: 'a', expected: 'one', match: 'lines' },
      { name: 'b', expected: 'two', match: 'lines' },
    ],
    sourceRules: [
      {
        description: 'uses std::cout',
        pattern: 'std::cout',
        mustMatch: true,
        violationMessage: 'Use std::cout.',
      },
    ],
  };

  it('is solved when every test and rule passes', () => {
    const grade = gradeChallenge(challenge, 'std::cout', [
      { stdout: 'one', exitCode: 0 },
      { stdout: 'two', exitCode: 0 },
    ]);
    expect(grade.solved).toBe(true);
  });

  it('is not solved when a rule fails, even with correct output', () => {
    const grade = gradeChallenge(challenge, 'printf("one")', [
      { stdout: 'one', exitCode: 0 },
      { stdout: 'two', exitCode: 0 },
    ]);
    expect(grade.solved).toBe(false);
    expect(grade.tests.every((t) => t.passed)).toBe(true);
  });

  it('treats a missing run as a failure instead of throwing', () => {
    const grade = gradeChallenge(challenge, 'std::cout', [{ stdout: 'one', exitCode: 0 }]);
    expect(grade.solved).toBe(false);
    expect(grade.tests[1].passed).toBe(false);
  });
});
