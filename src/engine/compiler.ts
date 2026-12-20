import { createEmception, TOOLCHAIN_PRESETS } from '@gameguild/emception-browser';
import { ToolchainPreset } from 'emception';
import { buildHarness, mainTakesArguments, userLineCount } from './harness';
import {
  explainRuntimeFailure,
  parseCompilerOutput,
  parseLinkerOutput,
  type Diagnostic,
} from './diagnostics';
import { auditImports } from './importAudit';

/** What the service is doing right now, for the boot/progress UI. */
export type CompilerPhase =
  | 'idle'
  | 'booting'
  | 'warming'
  | 'ready'
  | 'compiling'
  | 'linking'
  | 'running'
  | 'recovering'
  | 'failed';

export interface CompilerStatus {
  phase: CompilerPhase;
  /** Human-readable detail for the status line. */
  detail: string;
  /** Set when the toolchain itself could not be started. */
  error?: string;
}

export interface RunRequest {
  source: string;
  stdin?: string;
  /** Hard wall-clock cap for the *user program* only. Default 8000 ms. */
  timeoutMs?: number;
  signal?: AbortSignal;
  onPhase?: (phase: CompilerPhase) => void;
  /** Streaming output, called as the program writes. */
  onOutput?: (chunk: { stream: 'stdout' | 'stderr'; text: string }) => void;
}

export interface RunResult {
  /** Which stage decided the outcome. */
  stage: 'compile' | 'link' | 'run';
  ok: boolean;
  exitCode: number;
  stdout: string;
  stderr: string;
  diagnostics: Diagnostic[];
  /** Plain-language summary of a runtime abort, when one happened. */
  runtimeExplanation?: string;
  timedOut: boolean;
  durationMs: number;
}

interface NativePresetLike {
  compileTool: string;
  linkTool: string;
  compileArgv(paths: { sourcePath: string; objectPath: string }): string[];
  linkArgv(paths: { objectPath: string; wasmPath: string }): string[];
}

type Emception = Awaited<ReturnType<typeof createEmception>>;

/**
 * Base-relative so the app works from a subdirectory as well as from the
 * root: GitHub Pages serves a project site under `/<repo>/`. Vite's
 * `BASE_URL` always ends in a slash.
 */
const MANIFEST_URL = `${import.meta.env.BASE_URL}cdn/manifest.json`;
const SOURCE_PATH = '/home/user/main.cpp';
const DEFAULT_TIMEOUT_MS = 8000;

/** Smallest program that pulls clang, wasm-ld and the C++ stdlib into cache. */
const WARMUP_SOURCE = '#include <iostream>\nint main(){ std::cout << "ready"; return 0; }\n';

function preset(): NativePresetLike {
  const p = TOOLCHAIN_PRESETS[ToolchainPreset.CPP];
  if (!('compileTool' in p) || !('linkTool' in p)) {
    throw new Error('The C++ toolchain preset is unavailable.');
  }
  return p as unknown as NativePresetLike;
}

/**
 * Owns the single Emception worker.
 *
 * Responsibilities beyond "call clang":
 *  - **Serialisation.** One WASM process at a time; requests queue.
 *  - **Watchdog.** The toolchain has no way to interrupt a running program, so
 *    a runaway `while (true) {}` is handled by terminating the worker and
 *    booting a fresh one.
 *  - **Fresh artifact paths.** Writing a smaller `.wasm` over a larger one
 *    leaves stale trailing bytes in the virtual FS and produces a corrupt
 *    module, so every build gets its own object/wasm path.
 */
export interface SuiteCase {
  stdin?: string;
}

export interface SuiteRequest {
  source: string;
  cases: SuiteCase[];
  timeoutMs?: number;
  onPhase?: (phase: CompilerPhase) => void;
  /** Streamed output of the FIRST case only, so the console shows one run. */
  onOutput?: (chunk: { stream: 'stdout' | 'stderr'; text: string }) => void;
  onCase?: (index: number, result: RunResult) => void;
}

export interface SuiteResult {
  build: 'ok' | 'failed';
  /** Present when `build === 'failed'`: the compile or link failure. */
  failure?: RunResult;
  runs: RunResult[];
}

interface BuildSuccess {
  ok: true;
  wasmPath: string;
  /**
   * The linked module. `recover()` throws the worker away, taking its
   * in-memory filesystem with it, so a retry has to write the module back
   * before it can run. Null only if the artifact could not be read back.
   */
  wasmBytes: Uint8Array | null;
  warnings: Diagnostic[];
}

interface BuildFailure {
  ok: false;
  result: RunResult;
}

type BuildOutcome = BuildSuccess | BuildFailure;

export class CompilerService {
  private instance: Emception | null = null;
  private booting: Promise<Emception> | null = null;
  private queue: Promise<unknown> = Promise.resolve();
  private sequence = 0;
  private listeners = new Set<(status: CompilerStatus) => void>();
  private status: CompilerStatus = { phase: 'idle', detail: 'Toolchain not started' };
  /** Resolves once a first real compile has primed the bundle cache. */
  private warmed = false;

  getStatus(): CompilerStatus {
    return this.status;
  }

  subscribe(listener: (status: CompilerStatus) => void): () => void {
    this.listeners.add(listener);
    listener(this.status);
    return () => this.listeners.delete(listener);
  }

  private setStatus(phase: CompilerPhase, detail: string, error?: string) {
    this.status = { phase, detail, error };
    for (const listener of this.listeners) listener(this.status);
  }

  /** Boots the worker (idempotent) and primes the toolchain cache. */
  async warmUp(): Promise<void> {
    if (this.warmed) return;
    try {
      await this.boot();
      this.setStatus('warming', 'Priming clang + libc++ (first run only)…');
      await this.enqueue(() => this.pipeline({ source: WARMUP_SOURCE }));
      this.warmed = true;
      this.setStatus('ready', 'Toolchain ready');
    } catch (error) {
      this.setStatus('failed', 'Toolchain unavailable', String(error));
      throw error;
    }
  }

  private async boot(): Promise<Emception> {
    if (this.instance) return this.instance;
    if (this.booting) return this.booting;

    this.setStatus('booting', 'Starting the in-browser C++ toolchain…');
    this.booting = (async () => {
      const em = await createEmception({ tty: 'none', manifestUrl: MANIFEST_URL });
      this.instance = em;
      this.booting = null;
      return em;
    })();

    try {
      const em = await this.booting;
      this.setStatus(this.warmed ? 'ready' : 'booting', 'Toolchain online');
      return em;
    } catch (error) {
      this.booting = null;
      this.setStatus('failed', 'Toolchain failed to start', String(error));
      throw error;
    }
  }

  /** Tear down a wedged worker and bring up a replacement. */
  private async recover(): Promise<void> {
    this.setStatus('recovering', 'Program did not stop — restarting the toolchain…');
    try {
      this.instance?.dispose();
    } catch {
      /* the worker may already be gone */
    }
    this.instance = null;
    this.booting = null;
    await this.boot();
    this.setStatus('ready', 'Toolchain ready');
  }

  /** Run `task` after every previously queued task, successful or not. */
  private enqueue<T>(task: () => Promise<T>): Promise<T> {
    const run = this.queue.then(task, task);
    this.queue = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  }

  /** Compile, link and execute one program. */
  async run(request: RunRequest): Promise<RunResult> {
    return this.enqueue(() => this.pipeline(request));
  }

  /**
   * Compiles once, then executes the produced module once per test case. Test
   * cases differ only in stdin, so re-compiling for each would multiply the
   * slowest part of the pipeline by the number of tests.
   */
  async runSuite(request: SuiteRequest): Promise<SuiteResult> {
    return this.enqueue(async () => {
      const started = performance.now();
      const build = await this.build(request.source, request.onPhase, started);

      if (!build.ok) {
        return { build: 'failed' as const, failure: build.result, runs: [] };
      }

      const runs: RunResult[] = [];
      for (let i = 0; i < request.cases.length; i++) {
        const testCase = request.cases[i];
        const result = await this.execute(build, {
          source: request.source,
          stdin: testCase.stdin,
          timeoutMs: request.timeoutMs,
          onPhase: request.onPhase,
          onOutput: i === 0 ? request.onOutput : undefined,
        });
        runs.push(result);
        request.onCase?.(i, result);

        // A timeout replaces the worker, which discards the built module;
        // there is nothing left to run the remaining cases against.
        if (result.timedOut) break;
      }

      return { build: 'ok' as const, runs };
    });
  }

  private async pipeline(request: RunRequest): Promise<RunResult> {
    const started = performance.now();
    const build = await this.build(request.source, request.onPhase, started);
    if (!build.ok) return build.result;
    return this.execute(build, request);
  }

  /** Compile and link, returning either the artifact path or a failure result. */
  private async build(
    userSource: string,
    onPhase: RunRequest['onPhase'],
    started: number,
  ): Promise<BuildOutcome> {
    const em = await this.boot();
    const p = preset();
    const id = ++this.sequence;
    const paths = {
      sourcePath: SOURCE_PATH,
      objectPath: `/tmp/sos-build-${id}.o`,
      wasmPath: `/tmp/sos-build-${id}.wasm`,
    };

    const lines = userLineCount(userSource);
    const fullSource = userSource + buildHarness(mainTakesArguments(userSource));

    const phase = (next: CompilerPhase, detail: string) => {
      this.setStatus(next, detail);
      onPhase?.(next);
    };

    const fail = (
      stage: RunResult['stage'],
      exitCode: number,
      stderr: string,
      diagnostics: Diagnostic[],
    ): BuildOutcome => ({
      ok: false,
      result: {
        stage,
        ok: false,
        exitCode,
        stdout: '',
        stderr,
        diagnostics,
        timedOut: false,
        durationMs: performance.now() - started,
      },
    });

    /* ---- compile ---- */
    phase('compiling', 'Compiling…');
    await em.workspace.writeFile(paths.sourcePath, fullSource);
    const compile = await em.run(p.compileTool, p.compileArgv(paths), { cwd: '/home/user' });
    const compileDiagnostics = parseCompilerOutput(compile.stderr, lines);
    if (compile.exitCode !== 0) {
      this.setStatus('ready', 'Compilation failed');
      return fail(
        'compile',
        compile.exitCode,
        compile.stderr,
        compileDiagnostics.length
          ? compileDiagnostics
          : [{ severity: 'error', message: compile.stderr.trim() || 'Compilation failed.' }],
      );
    }

    /* ---- link ---- */
    phase('linking', 'Linking…');
    const linkArgv = p
      .linkArgv(paths)
      .map((arg) => (arg === '--entry=main' ? '--entry=_start' : arg));
    const link = await em.run(p.linkTool, linkArgv, { cwd: '/home/user' });
    if (link.exitCode !== 0) {
      this.setStatus('ready', 'Linking failed');
      const diagnostics = parseLinkerOutput(link.stderr);
      return fail(
        'link',
        link.exitCode,
        link.stderr,
        diagnostics.length
          ? diagnostics
          : [{ severity: 'error', message: link.stderr.trim() || 'Linking failed.' }],
      );
    }

    /* ---- undefined-symbol audit ----
     * The toolchain must link with `--allow-undefined` (emscripten's libc
     * genuinely imports `_abort_js`, `_tzset_js`, … from JavaScript), which
     * means a function the student declared but never defined links silently
     * and then does nothing at run time. Reading the import table of the
     * produced module catches exactly that case. */
    const artifact = await em.workspace.readFile(paths.wasmPath);
    if (artifact) {
      const missing = auditImports(artifact);
      if (missing.length > 0) {
        this.setStatus('ready', 'Linking failed');
        return fail(
          'link',
          1,
          missing.map((name) => `undefined symbol: ${name}`).join('\n'),
          missing.map((name) => ({
            severity: 'error' as const,
            message: `undefined symbol: ${name}`,
            plain: `\`${name}\` is declared somewhere but never defined, so the linker has no body to call.`,
            fix: 'Write the function body (a declaration like `int f();` only *promises* that a definition exists), or remove the call.',
          })),
        );
      }
    }

    return {
      ok: true,
      wasmPath: paths.wasmPath,
      wasmBytes: artifact ?? null,
      warnings: compileDiagnostics.filter((d) => d.severity === 'warning'),
    };
  }

  /**
   * Execute an already-built module, with a watchdog.
   *
   * A wedged worker and a student's infinite loop look identical from here:
   * both are a promise that never settles. One timeout is therefore not
   * evidence of either. Measured over 24 consecutive builds of the same
   * three-iteration loop on a saturated machine, `em.run` took anywhere from
   * 8 ms to 16.8 s, and 4 of those 24 runs (17%) tripped the 8 s watchdog --
   * telling the student their correct program "ran forever".
   *
   * So a timeout is retried once, on the replacement worker `recover()` has
   * just brought up. A real infinite loop times out on both attempts and is
   * still reported, at twice the wait; a stalled worker recovers silently.
   */
  private async execute(build: BuildSuccess, request: RunRequest): Promise<RunResult> {
    const started = performance.now();
    const timeoutMs = request.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    // Without the module bytes there is nothing to restore into a fresh
    // worker, so a retry would only fail on a missing file.
    const attempts = build.wasmBytes ? 2 : 1;

    for (let attempt = 1; ; attempt++) {
      const outcome = await this.runOnce(build, request, timeoutMs);

      if (outcome.kind === 'done') {
        const { result, stdout, stderr } = outcome;
        const finalStdout = stdout || result.stdout;
        const finalStderr = stderr || result.stderr;
        const explanation = explainRuntimeFailure(result.exitCode, finalStderr, finalStdout);
        this.setStatus(
          'ready',
          result.exitCode === 0 ? 'Program finished' : 'Program exited with an error',
        );

        return {
          stage: 'run',
          ok: result.exitCode === 0,
          exitCode: result.exitCode,
          stdout: finalStdout,
          stderr: finalStderr,
          diagnostics: build.warnings,
          runtimeExplanation: explanation || undefined,
          timedOut: false,
          durationMs: performance.now() - started,
        };
      }

      // Timed out. The worker is stuck inside the program and cannot be
      // interrupted, so it is replaced wholesale either way.
      await this.recover();

      if (attempt >= attempts) {
        const seconds = ((timeoutMs * attempts) / 1000).toFixed(0);
        return {
          stage: 'run',
          ok: false,
          exitCode: 124,
          stdout: outcome.stdout,
          stderr: outcome.stderr,
          diagnostics: [
            {
              severity: 'error',
              message: `Program did not finish within ${seconds} seconds.`,
              plain: 'The program ran forever — almost always an infinite loop.',
              fix: 'Check that your loop condition eventually becomes false, and that you really are changing the variable it tests.',
            },
          ],
          timedOut: true,
          durationMs: performance.now() - started,
        };
      }

      // Restore the module into the replacement worker's filesystem.
      const em = await this.boot();
      await em.workspace.writeFile(build.wasmPath, build.wasmBytes as Uint8Array);
    }
  }

  /**
   * One attempt at running the module, racing it against the watchdog.
   *
   * Output is streamed as it arrives, which on a retried run means anything
   * the stalled attempt managed to print stays on screen above the retry's
   * output. A stall almost never prints first, and buffering would cost every
   * ordinary run its live output, which matters more.
   */
  private async runOnce(
    build: BuildSuccess,
    request: RunRequest,
    timeoutMs: number,
  ): Promise<
    | { kind: 'done'; result: Awaited<ReturnType<Emception['run']>>; stdout: string; stderr: string }
    | { kind: 'timeout'; stdout: string; stderr: string }
  > {
    const em = await this.boot();

    this.setStatus('running', 'Running…');
    request.onPhase?.('running');

    const decoder = new TextDecoder();
    let stdout = '';
    let stderr = '';
    const runPromise = em.run('wasi-run', ['wasi-run', build.wasmPath], {
      cwd: '/home/user',
      stdin: request.stdin,
      stdout: (chunk: Uint8Array) => {
        const text = decoder.decode(chunk, { stream: true });
        stdout += text;
        request.onOutput?.({ stream: 'stdout', text });
      },
      stderr: (chunk: Uint8Array) => {
        const text = decoder.decode(chunk, { stream: true });
        stderr += text;
        request.onOutput?.({ stream: 'stderr', text });
      },
    });

    let timer: ReturnType<typeof setTimeout> | undefined;
    const outcome = await Promise.race([
      runPromise.then((result) => ({ kind: 'done' as const, result })),
      new Promise<{ kind: 'timeout' }>((resolve) => {
        timer = setTimeout(() => resolve({ kind: 'timeout' }), timeoutMs);
      }),
    ]);
    clearTimeout(timer);

    if (outcome.kind === 'timeout') {
      // Nothing will ever settle this; keep it from becoming an unhandled
      // rejection when the worker is torn down.
      void runPromise.catch(() => undefined);
      return { kind: 'timeout', stdout, stderr };
    }

    return { kind: 'done', result: outcome.result, stdout, stderr };
  }

  dispose(): void {
    try {
      this.instance?.dispose();
    } catch {
      /* ignore */
    }
    this.instance = null;
    this.booting = null;
    this.warmed = false;
    this.setStatus('idle', 'Toolchain stopped');
  }
}

/** Process-wide singleton — one worker, one 2 GB WASM heap. */
export const compiler = new CompilerService();
