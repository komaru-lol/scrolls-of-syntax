import type { Diagnostic } from '@/engine/diagnostics';
import type { RuleOutcome, TestOutcome } from '@/engine/grading';
import type { CompilerPhase } from '@/engine/compiler';

export interface OutputPanelProps {
  phase: CompilerPhase;
  stdout: string;
  stderr: string;
  exitCode: number | null;
  diagnostics: Diagnostic[];
  runtimeExplanation?: string;
  tests: TestOutcome[];
  rules: RuleOutcome[];
  timedOut: boolean;
  durationMs: number | null;
  /** Shown before the first run. */
  idleMessage: string;
}

function PhaseBadge({ phase }: { phase: CompilerPhase }) {
  const label: Record<CompilerPhase, string> = {
    idle: 'Idle',
    booting: 'Booting toolchain',
    warming: 'Warming up',
    ready: 'Ready',
    compiling: 'Compiling',
    linking: 'Linking',
    running: 'Running',
    recovering: 'Recovering',
    failed: 'Toolchain error',
  };
  const tone: Record<CompilerPhase, string> = {
    idle: 'text-void-300 border-void-600',
    booting: 'text-plasma-300 border-plasma-500/50',
    warming: 'text-plasma-300 border-plasma-500/50',
    ready: 'text-vital-300 border-vital-500/40',
    compiling: 'text-ember-300 border-ember-500/50',
    linking: 'text-ember-300 border-ember-500/50',
    running: 'text-rune-300 border-rune-500/50',
    recovering: 'text-ember-300 border-ember-500/50',
    failed: 'text-fault-300 border-fault-500/50',
  };
  const busy = phase === 'booting' || phase === 'warming' || phase === 'compiling' || phase === 'linking' || phase === 'running' || phase === 'recovering';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wider ${tone[phase]}`}
    >
      {busy && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />}
      {label[phase]}
    </span>
  );
}

function DiagnosticCard({ diagnostic }: { diagnostic: Diagnostic }) {
  const isError = diagnostic.severity === 'error';
  return (
    <div
      className={`rounded-md border-l-2 px-3 py-2 text-sm ${
        isError ? 'border-fault-500 bg-fault-500/8' : 'border-ember-500 bg-ember-500/8'
      }`}
    >
      <div className="flex flex-wrap items-baseline gap-x-2 font-mono text-[11px] uppercase tracking-wider">
        <span className={isError ? 'text-fault-300' : 'text-ember-300'}>{diagnostic.severity}</span>
        {diagnostic.line !== undefined && (
          <span className="text-void-300">
            line {diagnostic.line}
            {diagnostic.column !== undefined ? `, col ${diagnostic.column}` : ''}
          </span>
        )}
      </div>

      {diagnostic.plain ? (
        <>
          <p className="mt-1 text-void-50">{diagnostic.plain}</p>
          {diagnostic.fix && <p className="mt-1 text-sm text-plasma-200">→ {diagnostic.fix}</p>}
          <details className="mt-1.5">
            <summary className="cursor-pointer select-none font-mono text-[11px] text-void-400 hover:text-void-200">
              compiler said
            </summary>
            <pre className="mt-1 overflow-x-auto whitespace-pre-wrap font-mono text-[11px] text-void-300">
              {diagnostic.message}
            </pre>
          </details>
        </>
      ) : (
        <p className="mt-1 font-mono text-[12px] text-void-100">{diagnostic.message}</p>
      )}
    </div>
  );
}

function TestRow({ test, index }: { test: TestOutcome; index: number }) {
  return (
    <details className={`rounded-md border px-3 py-2 ${test.passed ? 'border-vital-500/30 bg-vital-500/5' : 'border-fault-500/40 bg-fault-500/6'}`}>
      <summary className="flex cursor-pointer select-none items-center gap-2 text-sm">
        <span className={`font-mono text-sm ${test.passed ? 'text-vital-300' : 'text-fault-300'}`}>
          {test.passed ? '✓' : '✕'}
        </span>
        <span className="text-void-100">
          Test {index + 1}: {test.name}
        </span>
      </summary>

      <div className="mt-2 space-y-2 text-[12px]">
        {test.reason && <p className="text-fault-200">{test.reason}</p>}
        {test.hint && <p className="text-plasma-200">→ {test.hint}</p>}

        {test.stdin !== undefined && test.stdin !== '' && (
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-void-400">input</div>
            <pre className="mt-0.5 overflow-x-auto rounded bg-void-950/60 p-2 font-mono text-void-200">{test.stdin}</pre>
          </div>
        )}

        <div className="grid gap-2 sm:grid-cols-2">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-void-400">expected</div>
            <pre className="mt-0.5 overflow-x-auto rounded bg-void-950/60 p-2 font-mono text-vital-200">
              {test.expected === '' ? '(no output)' : test.expected}
            </pre>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-void-400">your output</div>
            <pre className="mt-0.5 overflow-x-auto rounded bg-void-950/60 p-2 font-mono text-void-100">
              {test.actual === '' ? '(no output)' : test.actual}
            </pre>
          </div>
        </div>
      </div>
    </details>
  );
}

export function OutputPanel({
  phase,
  stdout,
  stderr,
  exitCode,
  diagnostics,
  runtimeExplanation,
  tests,
  rules,
  timedOut,
  durationMs,
  idleMessage,
}: OutputPanelProps) {
  const failedRules = rules.filter((r) => !r.passed);
  const hasRun = exitCode !== null || diagnostics.length > 0 || tests.length > 0;

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-3 border-b border-void-700/60 px-3 py-2">
        <div className="flex items-center gap-2">
          <h3 className="font-display text-sm uppercase tracking-[0.18em] text-void-200">Console</h3>
          <PhaseBadge phase={phase} />
        </div>
        <div className="flex items-center gap-3 font-mono text-[11px] text-void-400">
          {durationMs !== null && <span>{durationMs} ms</span>}
          {exitCode !== null && (
            <span className={exitCode === 0 ? 'text-vital-300' : 'text-fault-300'}>exit {exitCode}</span>
          )}
        </div>
      </div>

      <div className="scrollbar-thin flex-1 space-y-3 overflow-y-auto p-3">
        {!hasRun && <p className="font-mono text-[12px] text-void-400">{idleMessage}</p>}

        {timedOut && (
          <div className="rounded-md border-l-2 border-ember-500 bg-ember-500/10 px-3 py-2 text-sm text-ember-100">
            The program ran too long and was stopped. That almost always means a loop whose condition never
            becomes false — check that something inside the loop actually changes the variable being tested.
          </div>
        )}

        {diagnostics.length > 0 && (
          <section className="space-y-2">
            <h4 className="font-display text-[11px] uppercase tracking-[0.18em] text-fault-300">
              Compiler diagnostics
            </h4>
            {diagnostics.map((diagnostic, index) => (
              <DiagnosticCard key={`${diagnostic.line ?? 0}-${index}`} diagnostic={diagnostic} />
            ))}
          </section>
        )}

        {runtimeExplanation && (
          <div className="rounded-md border-l-2 border-fault-500 bg-fault-500/8 px-3 py-2 text-sm text-fault-100">
            {runtimeExplanation}
          </div>
        )}

        {failedRules.length > 0 && (
          <section className="space-y-2">
            <h4 className="font-display text-[11px] uppercase tracking-[0.18em] text-ember-300">
              Approach checks
            </h4>
            {failedRules.map((rule) => (
              <div
                key={rule.description}
                className="rounded-md border-l-2 border-ember-500 bg-ember-500/8 px-3 py-2 text-sm text-ember-100"
              >
                <span className="font-mono text-[11px] uppercase tracking-wider text-ember-300">
                  {rule.description}
                </span>
                <p className="mt-1">{rule.message}</p>
              </div>
            ))}
          </section>
        )}

        {stdout !== '' && (
          <section>
            <h4 className="font-display text-[11px] uppercase tracking-[0.18em] text-void-300">stdout</h4>
            <pre className="mt-1 overflow-x-auto whitespace-pre-wrap rounded bg-void-950/70 p-2 font-mono text-[12.5px] text-void-50">
              {stdout}
            </pre>
          </section>
        )}

        {stderr !== '' && diagnostics.length === 0 && (
          <section>
            <h4 className="font-display text-[11px] uppercase tracking-[0.18em] text-void-300">stderr</h4>
            <pre className="mt-1 overflow-x-auto whitespace-pre-wrap rounded bg-void-950/70 p-2 font-mono text-[12.5px] text-ember-100">
              {stderr}
            </pre>
          </section>
        )}

        {tests.length > 0 && (
          <section className="space-y-2">
            <h4 className="font-display text-[11px] uppercase tracking-[0.18em] text-void-300">
              Test cases — {tests.filter((t) => t.passed).length}/{tests.length} passing
            </h4>
            {tests.map((test, index) => (
              <TestRow key={test.name} test={test} index={index} />
            ))}
          </section>
        )}
      </div>
    </div>
  );
}
