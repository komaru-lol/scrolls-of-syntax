#!/usr/bin/env node
/**
 * Compiles and runs every reference solution in the curriculum against its own
 * test cases and source rules, in a real browser, using the same in-browser
 * toolchain the game uses.
 *
 * This is the content equivalent of a test suite: `npm test` proves the engine
 * is correct, this proves the *missions* are solvable exactly as written.
 *
 * Usage:
 *   npm run dev                  # in one terminal
 *   npm run verify:curriculum    # in another
 *
 * Requires Playwright (not a project dependency, because it downloads a
 * browser): `npm i -D playwright && npx playwright install chromium`.
 */

import { writeFileSync } from 'node:fs';

const URL_BASE = process.env.VERIFY_URL ?? 'http://localhost:5173';
const REPORT = process.env.VERIFY_REPORT ?? 'curriculum-report.json';

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  console.error(
    'Playwright is not installed.\n' +
      '  npm i -D playwright && npx playwright install chromium\n' +
      'then run this again with `npm run dev` already serving the app.',
  );
  process.exit(2);
}

const response = await fetch(URL_BASE).catch(() => null);
if (!response?.ok) {
  console.error(`No dev server at ${URL_BASE}. Start one with \`npm run dev\`.`);
  process.exit(2);
}

const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage();
page.on('pageerror', (error) => console.error('[page error]', error.message));

await page.goto(URL_BASE, { waitUntil: 'networkidle' });
console.log('Compiling every reference solution — this takes several minutes.');

const report = await page.evaluate(async () => {
  const [
    { ALL_CHALLENGES, ALL_PREDICT_ROUNDS, ALL_MEMORY_WALKS },
    { compiler },
    { gradeChallenge },
    { instrument, parseTrace },
  ] = await Promise.all([
    import('/src/curriculum/index.ts'),
    import('/src/engine/compiler.ts'),
    import('/src/engine/grading.ts'),
    import('/src/engine/memview.ts'),
  ]);

  // Every challenge in the game, boss phases included.
  const entries = ALL_CHALLENGES;

  const failures = [];
  let checked = 0;

  for (const entry of entries) {
    const challenge = entry.challenge;
    const label = { id: entry.key, zone: entry.zoneId, title: entry.label };

    try {
      const suite = await compiler.runSuite({
        source: challenge.solution,
        cases: challenge.tests.map((test) => ({
          stdin: test.stdin === undefined ? undefined : `${test.stdin}\n`,
        })),
      });

      if (suite.build === 'failed') {
        failures.push({
          ...label,
          kind: 'build',
          detail:
            (suite.failure?.diagnostics ?? [])
              .map((d) => `${d.line ?? '?'}: ${d.message}`)
              .join('\n') || suite.failure?.stderr?.slice(0, 800),
        });
      } else {
        const grade = gradeChallenge(
          challenge,
          challenge.solution,
          suite.runs.map((run) => ({ stdout: run.stdout, exitCode: run.exitCode })),
        );
        if (!grade.solved) {
          failures.push({
            ...label,
            kind: 'grade',
            tests: grade.tests
              .filter((test) => !test.passed)
              .map((test) => ({
                name: test.name,
                stdin: test.stdin,
                expected: test.expected,
                actual: test.actual,
                reason: test.reason,
              })),
            rules: grade.rules.filter((rule) => !rule.passed).map((rule) => rule.description),
          });
        }
      }
    } catch (error) {
      failures.push({ ...label, kind: 'error', detail: String(error) });
    }

    checked += 1;
  }

  // A prediction round declares what its program prints. If that is wrong, the
  // mission teaches a falsehood with complete confidence, so it is checked the
  // same way: run the program and compare byte for byte.
  for (const entry of ALL_PREDICT_ROUNDS) {
    const label = { id: entry.key, zone: entry.zoneId, title: entry.label };
    try {
      const result = await compiler.run({
        source: entry.round.code,
        stdin: entry.round.stdin === undefined ? undefined : `${entry.round.stdin}\n`,
      });
      if (!result.ok) {
        failures.push({
          ...label,
          kind: 'predict-build',
          detail:
            (result.diagnostics ?? []).map((d) => `${d.line ?? '?'}: ${d.message}`).join('\n') ||
            result.stderr?.slice(0, 800),
        });
      } else if (result.stdout !== entry.round.output) {
        failures.push({
          ...label,
          kind: 'predict-output',
          tests: [
            {
              name: 'declared output',
              expected: entry.round.output,
              actual: result.stdout,
              reason: 'The round claims an output the program does not produce.',
            },
          ],
        });
      }
    } catch (error) {
      failures.push({ ...label, kind: 'error', detail: String(error) });
    }
    checked += 1;
  }

  // A memory walk's notes are written against snapshots in the order they are
  // reached, which source order does not tell you — a helper defined above
  // `main` has its snapshots written first and run last. So the walk is run and
  // the emitted labels are compared with the declared steps, in sequence.
  for (const entry of ALL_MEMORY_WALKS) {
    const label = { id: entry.key, zone: entry.zoneId, title: entry.label };
    try {
      const result = await compiler.run({ source: instrument(entry.walk.code) });
      if (!result.ok) {
        failures.push({
          ...label,
          kind: 'walk-build',
          detail:
            (result.diagnostics ?? []).map((d) => `${d.line ?? '?'}: ${d.message}`).join('\n') ||
            result.stderr?.slice(0, 800),
        });
      } else {
        const emitted = parseTrace(result.stdout).snapshots.map((snapshot) => snapshot.label);
        const declared = entry.walk.steps.map((step) => step.label);
        const same =
          emitted.length === declared.length && emitted.every((item, i) => item === declared[i]);
        if (!same) {
          failures.push({
            ...label,
            kind: 'walk-steps',
            tests: [
              {
                name: 'step order',
                expected: declared.join(' | '),
                actual: emitted.join(' | '),
                reason: 'The walk\u2019s steps do not match the snapshots the program emits.',
              },
            ],
          });
        }
      }
    } catch (error) {
      failures.push({ ...label, kind: 'error', detail: String(error) });
    }
    checked += 1;
  }

  return {
    checked,
    total: entries.length + ALL_PREDICT_ROUNDS.length + ALL_MEMORY_WALKS.length,
    failures,
  };
});

await browser.close();

writeFileSync(REPORT, `${JSON.stringify(report, null, 2)}\n`);

console.log(`\nChecked ${report.checked}/${report.total} challenges, prediction rounds and memory walks.`);
console.log(`Failures: ${report.failures.length}  (full report: ${REPORT})`);

for (const failure of report.failures) {
  console.log(`\n--- ${failure.zone} / ${failure.id} — ${failure.title} [${failure.kind}]`);
  if (failure.detail) console.log(String(failure.detail).slice(0, 800));
  if (failure.rules?.length) console.log(`  unmet source rules: ${failure.rules.join(', ')}`);
  for (const test of failure.tests ?? []) {
    console.log(`  test "${test.name}": ${test.reason ?? 'failed'}`);
    console.log(`    stdin:    ${JSON.stringify(test.stdin)}`);
    console.log(`    expected: ${JSON.stringify(test.expected)}`);
    console.log(`    actual:   ${JSON.stringify(test.actual)}`);
  }
}

process.exit(report.failures.length === 0 ? 0 : 1);
