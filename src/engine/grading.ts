import type { CodeChallenge, CodeTest, MatchMode, SourceRule } from '@/curriculum/types';
import { stripCommentsAndStrings } from './harness';

export interface TestOutcome {
  name: string;
  passed: boolean;
  expected: string;
  actual: string;
  match: MatchMode;
  stdin?: string;
  /** Why it failed, in plain language. */
  reason?: string;
  hint?: string;
}

export interface RuleOutcome {
  description: string;
  passed: boolean;
  message?: string;
}

/** Normalises output for `lines` comparison: trim each line, drop trailing blanks. */
function normaliseLines(text: string): string[] {
  const lines = text.replace(/\r\n/g, '\n').split('\n').map((l) => l.trimEnd());
  while (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();
  return lines;
}

export function compareOutput(
  actual: string,
  expected: string,
  mode: MatchMode = 'lines',
): { passed: boolean; reason?: string } {
  switch (mode) {
    case 'exact':
      return actual === expected
        ? { passed: true }
        : { passed: false, reason: 'The output does not match exactly (including spaces and newlines).' };

    case 'trim':
      return actual.trim() === expected.trim()
        ? { passed: true }
        : { passed: false, reason: 'The output does not match.' };

    case 'contains':
      return actual.includes(expected)
        ? { passed: true }
        : { passed: false, reason: `The output never contains "${expected}".` };

    case 'regex': {
      let re: RegExp;
      try {
        re = new RegExp(expected);
      } catch {
        return { passed: false, reason: 'This mission has an invalid expected-output pattern.' };
      }
      return re.test(actual)
        ? { passed: true }
        : { passed: false, reason: 'The output does not have the expected shape.' };
    }

    case 'lines':
    default: {
      const got = normaliseLines(actual);
      const want = normaliseLines(expected);
      if (got.length !== want.length) {
        return {
          passed: false,
          reason: `Expected ${want.length} line(s) of output but got ${got.length}.`,
        };
      }
      for (let i = 0; i < want.length; i++) {
        if (got[i] !== want[i]) {
          return {
            passed: false,
            reason: `Line ${i + 1} differs — expected "${want[i]}" but got "${got[i]}".`,
          };
        }
      }
      return { passed: true };
    }
  }
}

export function gradeTest(test: CodeTest, stdout: string, exitCode: number): TestOutcome {
  const mode = test.match ?? 'lines';
  const expectedExit = test.expectedExit ?? 0;
  const base: TestOutcome = {
    name: test.name,
    passed: false,
    expected: test.expected,
    actual: stdout,
    match: mode,
    stdin: test.stdin,
    hint: test.failureHint,
  };

  if (exitCode !== expectedExit) {
    return {
      ...base,
      reason: `The program exited with code ${exitCode}, but ${expectedExit} was expected.`,
    };
  }

  const { passed, reason } = compareOutput(stdout, test.expected, mode);
  return { ...base, passed, reason };
}

export function checkSourceRules(source: string, rules: SourceRule[] = []): RuleOutcome[] {
  const cleaned = stripCommentsAndStrings(source);
  return rules.map((rule) => {
    let matched = false;
    try {
      matched = new RegExp(rule.pattern, rule.flags ?? 'm').test(cleaned);
    } catch {
      return {
        description: rule.description,
        passed: true,
        message: 'This requirement could not be checked.',
      };
    }
    const passed = matched === rule.mustMatch;
    return {
      description: rule.description,
      passed,
      message: passed ? undefined : rule.violationMessage,
    };
  });
}

export interface ChallengeGrade {
  solved: boolean;
  tests: TestOutcome[];
  rules: RuleOutcome[];
}

/**
 * Grades a *single* run against every test case. Callers execute the program
 * once per test (tests may differ in stdin) and pass the collected results.
 */
export function gradeChallenge(
  challenge: CodeChallenge,
  source: string,
  runs: Array<{ stdout: string; exitCode: number }>,
): ChallengeGrade {
  const tests = challenge.tests.map((test, i) =>
    gradeTest(test, runs[i]?.stdout ?? '', runs[i]?.exitCode ?? 1),
  );
  const rules = checkSourceRules(source, challenge.sourceRules);
  return {
    solved: tests.every((t) => t.passed) && rules.every((r) => r.passed),
    tests,
    rules,
  };
}
