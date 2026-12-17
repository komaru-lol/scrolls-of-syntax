/**
 * The compile harness.
 *
 * The toolchain links student programs with `--entry=main`, so `wasi-run`
 * invokes `main` directly. Nothing calls `exit()`, which means libc's atexit
 * handlers never run — so anything still sitting in `std::cout`'s buffer when
 * `main` returns is silently lost (`std::cout << "Hi";` with no newline would
 * print nothing at all).
 *
 * The fix: append a real WASI `_start` entry point that calls the student's
 * `main`, flushes every stream, then exits with `main`'s return code. The
 * student's `main` is left completely untouched — including the implicit
 * `return 0;` that only `main` gets — because we reach it through an
 * asm-labelled declaration rather than by renaming it with `-Dmain=...`.
 *
 * Because the harness is *appended*, compiler diagnostics for the student's own
 * code keep their original line numbers.
 */

/** Matches `int main(...)`, capturing the parameter list. */
const MAIN_SIGNATURE = /^[^\S\n]*(?:\[\[[^\]]*\]\]\s*)?int\s+main\s*\(([^)]*)\)/m;

/** `true` when the program declares `int main(int argc, char** argv)`. */
export function mainTakesArguments(source: string): boolean {
  const match = MAIN_SIGNATURE.exec(stripCommentsAndStrings(source));
  if (!match) return false;
  const params = match[1].trim();
  return params.length > 0 && params !== 'void';
}

export function buildHarness(withArgs: boolean): string {
  const params = withArgs ? 'int, char**' : '';
  const args = withArgs ? '0, nullptr' : '';
  // Clang targeting wasm emits `int main(int, char**)` under the WASI name
  // `__main_argc_argv`; only the no-argument form keeps the symbol `main`.
  const symbol = withArgs ? '__main_argc_argv' : 'main';
  return `

/* ---- Scrolls of Syntax runtime harness (appended automatically) ---- */
#include <iostream>
#include <cstdio>
#include <cstdlib>
extern "C" int sos_invoke_main(${params}) __asm__("${symbol}");
extern "C" void _start() {
  int sos_rc = sos_invoke_main(${args});
  std::cout.flush();
  std::cerr.flush();
  std::clog.flush();
  std::fflush(nullptr);
  std::_Exit(sos_rc);
}
`;
}

/** Number of lines the student actually wrote, used to filter harness noise. */
export function userLineCount(source: string): number {
  return source.split('\n').length;
}

/**
 * Replaces comment and string-literal bodies with spaces so regular-expression
 * based checks (`SourceRule`, `main` detection) can't be fooled by text inside
 * a comment or a string. Length and line structure are preserved so that
 * offsets stay meaningful.
 */
export function stripCommentsAndStrings(source: string): string {
  let out = '';
  let i = 0;
  const n = source.length;
  const blank = (s: string) => s.replace(/[^\n]/g, ' ');

  while (i < n) {
    const two = source.slice(i, i + 2);
    if (two === '//') {
      const end = source.indexOf('\n', i);
      const stop = end === -1 ? n : end;
      out += blank(source.slice(i, stop));
      i = stop;
    } else if (two === '/*') {
      const end = source.indexOf('*/', i + 2);
      const stop = end === -1 ? n : end + 2;
      out += blank(source.slice(i, stop));
      i = stop;
    } else if (source[i] === '"' || source[i] === "'") {
      const quote = source[i];
      let j = i + 1;
      while (j < n && source[j] !== quote) {
        if (source[j] === '\\') j++;
        j++;
      }
      const stop = Math.min(j + 1, n);
      out += quote + blank(source.slice(i + 1, stop - 1)) + (source[stop - 1] === quote ? quote : '');
      i = stop;
    } else {
      out += source[i];
      i++;
    }
  }
  return out;
}
