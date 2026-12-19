#!/usr/bin/env node
/**
 * Smoke-tests the in-browser C++ toolchain: boots it, compiles a program that
 * reads stdin, and checks stdout, stderr and the exit code. Also confirms the
 * page is cross-origin isolated, which the toolchain's SharedArrayBuffer stdin
 * channel needs.
 *
 * Usage:
 *   npm run dev                 # in one terminal
 *   npm run verify:toolchain    # in another
 *
 * Requires Playwright: `npm i -D playwright && npx playwright install chromium`.
 */

const URL_BASE = process.env.VERIFY_URL ?? 'http://localhost:5173';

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

const isolated = await page.evaluate(() => globalThis.crossOriginIsolated === true);
console.log(`crossOriginIsolated: ${isolated}`);

console.log('Booting the toolchain and compiling — the first run downloads clang and libc++.');
const started = Date.now();

const result = await page.evaluate(async () => {
  const { compiler } = await import('/src/engine/compiler.ts');

  const ok = await compiler.run({
    source: [
      '#include <iostream>',
      '#include <string>',
      'int main()',
      '{',
      '    std::string name;',
      '    std::cin >> name;',
      '    std::cout << "hello " << name;      // no newline: tests the flush harness',
      '    std::cerr << "diagnostic";',
      '    return 3;',
      '}',
      '',
    ].join('\n'),
    stdin: 'nova\n',
  });

  const broken = await compiler.run({
    source: '#include <iostream>\nint main()\n{\n    std::cout << "x"\n    return 0;\n}\n',
  });

  return {
    ok: { stdout: ok.stdout, stderr: ok.stderr, exitCode: ok.exitCode, stage: ok.stage },
    broken: {
      stage: broken.stage,
      exitCode: broken.exitCode,
      diagnostics: broken.diagnostics.map((d) => ({ line: d.line, plain: d.plain, message: d.message })),
    },
  };
});

await browser.close();

const checks = [
  ['cross-origin isolated', isolated],
  ['program ran', result.ok.stage === 'run'],
  ['stdout captured and flushed', result.ok.stdout === 'hello nova'],
  ['stderr kept separate', result.ok.stderr.includes('diagnostic')],
  ['exit code propagated', result.ok.exitCode === 3],
  ['bad program fails at compile', result.broken.stage === 'compile'],
  ['diagnostic has a line number', result.broken.diagnostics[0]?.line === 4],
  ['diagnostic is translated', Boolean(result.broken.diagnostics[0]?.plain)],
];

console.log();
for (const [label, passed] of checks) {
  console.log(`${passed ? '  ok  ' : ' FAIL '} ${label}`);
}
console.log(`\nfinished in ${((Date.now() - started) / 1000).toFixed(1)}s`);

if (!checks.every(([, passed]) => passed)) {
  console.log('\nResult:', JSON.stringify(result, null, 2));
  process.exit(1);
}
