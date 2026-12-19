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
  const [{ CURRICULUM }, { compiler }, { gradeChallenge }] = await Promise.all([
    import('/src/curriculum/index.ts'),
    import('/src/engine/compiler.ts'),
    import('/src/engine/grading.ts'),
  ]);

  const entries = CURRICULUM.flatMap((zone) =>
    zone.missions
      .filter((mission) => mission.kind === 'code' && mission.challenge)
      .map((mission) => ({ zone: zone.id, mission })),
  );

  const failures = [];
  let checked = 0;

  for (const { zone, mission } of entries) {
    const challenge = mission.challenge;
    const label = { id: mission.id, zone, title: mission.title };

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

  return { checked, total: entries.length, failures };
});

await browser.close();

writeFileSync(REPORT, `${JSON.stringify(report, null, 2)}\n`);

console.log(`\nChecked ${report.checked}/${report.total} code challenges.`);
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
