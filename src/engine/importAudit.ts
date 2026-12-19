/**
 * Detects "declared but never defined" functions.
 *
 * Emscripten's libc legitimately imports a handful of helpers from JavaScript
 * (`_abort_js`, `_tzset_js`, `__cxa_throw`, …), so the program *must* be linked
 * with `--allow-undefined`. The side effect is that a function the student
 * declared and forgot to define also links cleanly and then silently does
 * nothing. Reading the produced module's import table separates the two: every
 * name reserved for the implementation starts with an underscore, so anything
 * else is the student's own missing definition — except for Itanium-mangled C++
 * names (`_Z…`), which also begin with an underscore but are exactly the case
 * this check exists for, so they are never treated as reserved.
 */

/** Implementation-reserved prefixes that are always runtime-provided. */
const RESERVED_PREFIXES = ['_', 'emscripten_', 'wasi_', 'env_'];

/** Known runtime imports that do not start with an underscore. */
const RESERVED_EXACT = new Set([
  'invoke_i',
  'invoke_ii',
  'invoke_iii',
  'invoke_iiii',
  'invoke_v',
  'invoke_vi',
  'invoke_vii',
  'invoke_viii',
  'invoke_viiii',
  'getTempRet0',
  'setTempRet0',
  'memory',
  'proc_exit',
  'fd_write',
  'fd_read',
  'fd_close',
  'fd_seek',
  'args_get',
  'args_sizes_get',
  'environ_get',
  'environ_sizes_get',
  'clock_time_get',
  'random_get',
]);

/** `_Z…` is the Itanium ABI's mangling prefix: a C++ function from user code. */
const MANGLED = /^_Z[A-Za-z0-9_]/;

function isReserved(name: string): boolean {
  if (MANGLED.test(name)) return false;
  if (RESERVED_EXACT.has(name)) return true;
  return RESERVED_PREFIXES.some((prefix) => name.startsWith(prefix));
}

/**
 * Minimal Itanium ABI demangler covering the shapes clang produces for simple
 * free functions, which is all a learner's undefined symbol is likely to be.
 * Anything it cannot parse is returned unchanged.
 */
export function demangle(symbol: string): string {
  if (!symbol.startsWith('_Z')) return symbol;
  let i = 2;
  const readName = (): string | null => {
    const digits = /^\d+/.exec(symbol.slice(i));
    if (!digits) return null;
    const length = Number(digits[0]);
    i += digits[0].length;
    const name = symbol.slice(i, i + length);
    i += length;
    return name;
  };

  const parts: string[] = [];
  if (symbol[i] === 'N') {
    i++;
    while (i < symbol.length && symbol[i] !== 'E') {
      const part = readName();
      if (part === null) return symbol;
      parts.push(part);
    }
    i++;
  } else {
    const part = readName();
    if (part === null) return symbol;
    parts.push(part);
  }

  const rest = symbol.slice(i);
  const params = rest === 'v' || rest === '' ? '' : '…';
  return `${parts.join('::')}(${params})`;
}

/**
 * @returns demangled names of imports that look like user code the linker
 *   could not resolve. Empty when the module is fully defined.
 */
export function auditImports(wasmBytes: Uint8Array): string[] {
  let imports: WebAssembly.ModuleImportDescriptor[];
  try {
    // `Uint8Array` may be a view into a larger buffer; copy to be safe.
    imports = WebAssembly.Module.imports(new WebAssembly.Module(wasmBytes.slice()));
  } catch {
    // If the module cannot even be parsed there is nothing useful to report
    // here; the run step will surface the real failure.
    return [];
  }

  const missing = new Set<string>();
  for (const entry of imports) {
    if (entry.kind !== 'function') continue;
    if (isReserved(entry.name)) continue;
    missing.add(demangle(entry.name));
  }
  return [...missing];
}
