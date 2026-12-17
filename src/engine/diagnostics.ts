/**
 * Turns raw clang / wasm-ld / runtime output into something a beginner can act
 * on. Every rule keeps the original diagnostic available — we explain, we never
 * hide.
 */

export interface Diagnostic {
  severity: 'error' | 'warning' | 'note';
  line?: number;
  column?: number;
  message: string;
  /** Plain-language rewrite, when we recognise the pattern. */
  plain?: string;
  /** A concrete next step. */
  fix?: string;
}

const CLANG_LINE =
  /^(?<file>[^\s:][^:]*):(?<line>\d+):(?<col>\d+):\s*(?<severity>error|warning|note):\s*(?<message>.*)$/;

interface Translation {
  test: RegExp;
  plain: (m: RegExpMatchArray) => string;
  fix: string;
}

/**
 * Pattern → plain language. Ordered: the first match wins, so put specific
 * patterns before general ones.
 */
const TRANSLATIONS: Translation[] = [
  {
    test: /expected ';' (?:after|at end of)/i,
    plain: () => 'A statement is missing its semicolon.',
    fix: 'Every C++ statement ends with `;`. Add one at the end of the highlighted line (or the line just above it).',
  },
  {
    test: /use of undeclared identifier '(?<name>[^']+)'/,
    plain: (m) =>
      `The compiler has never heard of \`${m.groups?.name}\` at this point in the file.`,
    fix: 'Check the spelling (C++ is case-sensitive), make sure the variable is declared *before* it is used, and that you included the header it comes from — e.g. `std::cout` needs `#include <iostream>`.',
  },
  {
    test: /no member named '(?<name>[^']+)' in namespace 'std'/,
    plain: (m) => `\`std::${m.groups?.name}\` is not visible — its header is missing.`,
    fix: 'Add the matching `#include`: `<iostream>` for `cout`/`cin`, `<string>` for `string`, `<vector>` for `vector`, `<algorithm>` for `sort`/`find`.',
  },
  {
    test: /'(?<name>[^']+)' file not found/,
    plain: (m) => `The header \`${m.groups?.name}\` does not exist.`,
    fix: 'Check for a typo. Standard headers have no `.h` suffix in C++: `<iostream>`, not `<iostream.h>`.',
  },
  {
    test: /cannot initialize a variable of type '(?<to>[^']+)' with an (?:lvalue|rvalue) of type '(?<from>[^']+)'/,
    plain: (m) => `You are putting a \`${m.groups?.from}\` value into a \`${m.groups?.to}\` variable.`,
    fix: 'Either change the variable\'s type so it matches the value, or convert the value explicitly with `static_cast<T>(value)`.',
  },
  {
    test: /assigning to '(?<to>[^']+)' from incompatible type '(?<from>[^']+)'/,
    plain: (m) => `A \`${m.groups?.from}\` cannot be assigned to a \`${m.groups?.to}\`.`,
    fix: 'Check that the right-hand side really produces the type the variable holds.',
  },
  {
    test: /cannot assign to variable '(?<name>[^']+)' with const-qualified type/,
    plain: (m) => `\`${m.groups?.name}\` is \`const\`, so its value can never change after initialisation.`,
    fix: 'Drop the `const`, or give it the right value when you create it.',
  },
  {
    test: /no matching function for call to '(?<name>[^']+)'/,
    plain: (m) =>
      `There is a function called \`${m.groups?.name}\`, but none of its versions accept the arguments you passed.`,
    fix: 'Compare the number, order and types of your arguments with the function declaration. The `note:` lines below list each candidate the compiler considered.',
  },
  {
    test: /too few arguments to function call, expected (?<n>\d+)/,
    plain: (m) => `This function needs ${m.groups?.n} argument(s); you passed fewer.`,
    fix: 'Supply every parameter the function declares, in order.',
  },
  {
    test: /too many arguments to function call/,
    plain: () => 'You passed more arguments than this function accepts.',
    fix: 'Remove the extras, or check that you are calling the function you meant to call.',
  },
  {
    test: /expected '\}'|expected '\)'|expected '\{'/,
    plain: () => 'A bracket is unbalanced — one was opened and never closed.',
    fix: 'Count your `{ }` and `( )` pairs. The `note:` line usually points at where the unmatched bracket was opened.',
  },
  {
    test: /redefinition of '(?<name>[^']+)'/,
    plain: (m) => `\`${m.groups?.name}\` is declared twice in the same scope.`,
    fix: 'Rename one of them, or delete the duplicate declaration. To *change* an existing variable you assign to it (`x = 5;`) rather than redeclaring it (`int x = 5;`).',
  },
  {
    test: /variable '(?<name>[^']+)' is uninitialized when used here/,
    plain: (m) => `\`${m.groups?.name}\` is being read before it was given a value.`,
    fix: 'Initialise it where you declare it: `int x {};` or `int x { 42 };`.',
  },
  {
    test: /invalid operands to binary expression \('(?<a>[^']+)' and '(?<b>[^']+)'\)/,
    plain: (m) => `This operator does not work between a \`${m.groups?.a}\` and a \`${m.groups?.b}\`.`,
    fix: 'Convert one side so both operands have compatible types, or use a different operation.',
  },
  {
    test: /non-void function does not return a value/,
    plain: () => 'A function that promises to return a value reaches its end without returning one.',
    fix: 'Add a `return` statement on every path out of the function.',
  },
  {
    test: /no viable overloaded '='/,
    plain: () => 'The value on the right cannot be assigned to the thing on the left.',
    fix: 'Check the types on both sides of the `=`.',
  },
  {
    test: /member reference (?:base )?type '(?<type>[^']+)' is not a structure or union/,
    plain: (m) => `\`${m.groups?.type}\` has no members, so \`.\` cannot be used on it.`,
    fix: 'If this is a pointer, use `->` (or dereference it first with `*`).',
  },
  {
    test: /member reference type '(?<type>[^']+)' is a pointer; did you mean to use '->'/,
    plain: (m) => `\`${m.groups?.type}\` is a pointer, so you need \`->\` instead of \`.\`.`,
    fix: 'Write `ptr->member`, which is shorthand for `(*ptr).member`.',
  },
  {
    test: /indirection requires pointer operand/,
    plain: () => 'The `*` dereference operator was used on something that is not a pointer.',
    fix: 'Only dereference a pointer. `*x` needs `x` to hold an address.',
  },
  {
    test: /expected unqualified-id/,
    plain: () => 'The compiler found a token where it expected a name.',
    fix: 'This is often a stray `}`, a missing `;` after a class or struct, or a keyword used as a variable name.',
  },
  {
    test: /use of class template '(?<name>[^']+)' requires template arguments/,
    plain: (m) => `\`${m.groups?.name}\` is a template — it needs its type in angle brackets.`,
    fix: 'Write e.g. `std::vector<int>`, not bare `std::vector`.',
  },
  {
    test: /call to (?:implicitly-)?deleted (?:copy )?constructor/,
    plain: () => 'This type cannot be copied.',
    fix: 'Pass it by reference (`const T&`), or move it with `std::move`.',
  },
  {
    test: /allocating an object of abstract class type '(?<name>[^']+)'/,
    plain: (m) => `\`${m.groups?.name}\` still has at least one pure virtual function, so no object of it can exist.`,
    fix: 'Override every `= 0` function in a derived class and instantiate that instead.',
  },
];

/** Undefined-symbol errors come from the linker, not the compiler. */
const LINK_TRANSLATIONS: Translation[] = [
  {
    test: /undefined symbol: (?<name>.+)/,
    plain: (m) =>
      `\`${m.groups?.name?.trim()}\` was declared but never defined, so the linker cannot find its body.`,
    fix: 'Write the function body, or remove the call. A declaration (`int f();`) only promises that a definition exists somewhere.',
  },
  {
    test: /function signature mismatch/,
    plain: () => 'A function was declared with one signature and defined with another.',
    fix: 'Make the declaration and definition agree on parameter and return types exactly.',
  },
];

function translate(message: string, table: Translation[]): Pick<Diagnostic, 'plain' | 'fix'> {
  for (const rule of table) {
    const match = message.match(rule.test);
    if (match) return { plain: rule.plain(match), fix: rule.fix };
  }
  return {};
}

/**
 * Parses clang's stderr into structured diagnostics, dropping anything that
 * points into the appended harness.
 *
 * @param userLines number of lines in the student's own source
 */
export function parseCompilerOutput(stderr: string, userLines: number): Diagnostic[] {
  const diagnostics: Diagnostic[] = [];
  for (const raw of stderr.split('\n')) {
    const match = CLANG_LINE.exec(raw.trim());
    if (!match?.groups) continue;
    const line = Number(match.groups.line);
    if (Number.isFinite(line) && line > userLines) continue;
    const message = match.groups.message.trim();
    diagnostics.push({
      severity: match.groups.severity as Diagnostic['severity'],
      line,
      column: Number(match.groups.col),
      message,
      ...translate(message, TRANSLATIONS),
    });
  }
  return diagnostics;
}

export function parseLinkerOutput(stderr: string): Diagnostic[] {
  const seen = new Set<string>();
  const diagnostics: Diagnostic[] = [];
  for (const raw of stderr.split('\n')) {
    const text = raw.trim();
    if (!text || seen.has(text)) continue;
    seen.add(text);
    if (!/error|undefined symbol|mismatch/i.test(text)) continue;
    const message = text.replace(/^wasm-ld:\s*(error:\s*)?/i, '');
    diagnostics.push({ severity: 'error', message, ...translate(message, LINK_TRANSLATIONS) });
  }
  return diagnostics;
}

/**
 * The WASM runtime reports every abort the same way — `unreachable`. Map the
 * common causes onto something teachable.
 */
export function explainRuntimeFailure(exitCode: number, stderr: string, stdout: string): string {
  const trap = /unreachable|RuntimeError|memory access out of bounds/i.test(stderr);
  if (/memory access out of bounds/i.test(stderr)) {
    return 'The program read or wrote memory it does not own — usually an out-of-range index or a pointer that was never pointed anywhere.';
  }
  if (trap) {
    const hints: string[] = [];
    if (/at\(|\.at\b/.test(stdout)) hints.push('a bounds-checked `.at()` call');
    return (
      'The program stopped abruptly (an abort trap). The usual causes are an uncaught exception ' +
      '(for example `std::out_of_range` from `.at()`, or a `throw` with no `catch`), dividing an ' +
      'integer by zero, or dereferencing a null pointer.' +
      (hints.length ? ` Output stopped right around ${hints.join(', ')}.` : '')
    );
  }
  if (exitCode !== 0) {
    return `The program finished with exit code ${exitCode}. A non-zero exit code conventionally means "something went wrong".`;
  }
  return '';
}
