import { useCallback, useEffect, useRef, useState } from 'react';
import type { CodeChallenge } from '@/curriculum/types';
import { CodeEditor } from './CodeEditor';
import { OutputPanel } from './OutputPanel';
import { Markdown } from './Markdown';
import { useChallengeRunner } from './useChallengeRunner';

export interface CodeChallengeViewProps {
  missionId: string;
  challenge: CodeChallenge;
  code: string;
  onCodeChange(code: string): void;
  alreadySolved: boolean;
  onSolved(stats: { attempts: number; hintsUsed: number }): void;
  onCompile(success: boolean): void;
}

export function CodeChallengeView({
  missionId,
  challenge,
  code,
  onCodeChange,
  alreadySolved,
  onSolved,
  onCompile,
}: CodeChallengeViewProps) {
  const { phase, busy, run, reset, errorLines, runTests, runOnce } = useChallengeRunner(onCompile);
  const [attempts, setAttempts] = useState(0);
  const [hintsOpen, setHintsOpen] = useState(0);
  const [solutionShown, setSolutionShown] = useState(false);
  const [solved, setSolved] = useState(false);
  const [flash, setFlash] = useState<'none' | 'success' | 'error'>('none');
  const [scratchStdin, setScratchStdin] = useState('');
  const [showStdin, setShowStdin] = useState(false);
  const liveRef = useRef<HTMLParagraphElement | null>(null);

  // Reset per-mission UI state when the mission changes.
  useEffect(() => {
    reset();
    setAttempts(0);
    setHintsOpen(0);
    setSolutionShown(false);
    setSolved(false);
    setFlash('none');
    setScratchStdin('');
    setShowStdin(false);
  }, [missionId, reset]);

  const triggerFlash = useCallback((kind: 'success' | 'error') => {
    setFlash(kind);
    window.setTimeout(() => setFlash('none'), 700);
  }, []);

  const handleRunTests = useCallback(async () => {
    if (busy) return;
    const outcome = await runTests(challenge, code);

    if (!outcome.built) {
      setAttempts((previous) => previous + 1);
      triggerFlash('error');
      if (liveRef.current) liveRef.current.textContent = 'Build failed. See the console for details.';
      return;
    }

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (outcome.grade.solved) {
      triggerFlash('success');
      if (!solved) {
        setSolved(true);
        if (!alreadySolved) {
          onSolved({ attempts: nextAttempts, hintsUsed: solutionShown ? 99 : hintsOpen });
        }
      }
      if (liveRef.current) liveRef.current.textContent = 'All tests passed. Mission complete.';
    } else {
      triggerFlash('error');
      const passing = outcome.grade.tests.filter((t) => t.passed).length;
      if (liveRef.current) {
        liveRef.current.textContent = `${passing} of ${outcome.grade.tests.length} tests passing.`;
      }
    }
  }, [
    alreadySolved,
    attempts,
    busy,
    challenge,
    code,
    hintsOpen,
    onSolved,
    runTests,
    solutionShown,
    solved,
    triggerFlash,
  ]);

  const handleRunScratch = useCallback(async () => {
    if (busy) return;
    const result = await runOnce(code, scratchStdin);
    triggerFlash(result.ok ? 'success' : 'error');
  }, [busy, code, runOnce, scratchStdin, triggerFlash]);

  const hintsRemaining = challenge.hints.length - hintsOpen;
  const solutionAvailable = hintsOpen >= challenge.hints.length && (attempts >= 3 || alreadySolved || solved);

  return (
    <div className="flex h-full flex-col gap-3">
      <p ref={liveRef} className="sr-only" aria-live="polite" />

      <div className="grid min-h-0 flex-1 grid-rows-[minmax(14rem,1fr)_minmax(12rem,1fr)] gap-3 lg:grid-rows-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <section
          className={`panel flex min-h-0 flex-col overflow-hidden ${
            flash === 'success' ? 'animate-success' : flash === 'error' ? 'animate-shake' : ''
          }`}
          aria-label="Code editor"
        >
          <header className="flex items-center justify-between border-b border-void-700/60 px-3 py-2">
            <h3 className="font-display text-sm uppercase tracking-[0.18em] text-void-200">main.cpp</h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onCodeChange(challenge.starter)}
                className="font-mono text-[11px] uppercase tracking-wider text-void-400 transition hover:text-ember-200"
              >
                Reset
              </button>
            </div>
          </header>

          <div className="min-h-0 flex-1 overflow-hidden">
            <CodeEditor
              value={code}
              onChange={onCodeChange}
              readOnly={busy}
              errorLines={errorLines}
              ariaLabel="C++ source for this mission"
            />
          </div>

          <footer className="flex flex-wrap items-center gap-2 border-t border-void-700/60 px-3 py-2">
            <button
              type="button"
              onClick={() => void handleRunTests()}
              disabled={busy}
              className="rounded-md bg-plasma-500/90 px-4 py-2 font-display text-[12px] uppercase tracking-[0.14em] text-void-950 transition hover:bg-plasma-400 disabled:cursor-not-allowed disabled:bg-void-700 disabled:text-void-400"
            >
              {busy ? 'Working…' : 'Compile & run tests'}
            </button>

            <button
              type="button"
              onClick={() => setShowStdin((previous) => !previous)}
              className="rounded-md border border-void-600 px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-void-300 transition hover:border-plasma-500/60 hover:text-plasma-200"
              aria-expanded={showStdin}
            >
              Custom input
            </button>

            {hintsRemaining > 0 && (
              <button
                type="button"
                onClick={() => setHintsOpen((previous) => previous + 1)}
                className="ml-auto rounded-md border border-void-700 px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-void-400 transition hover:border-ember-500/60 hover:text-ember-200"
              >
                Hint {hintsOpen + 1}/{challenge.hints.length}
              </button>
            )}

            {solutionAvailable && !solutionShown && (
              <button
                type="button"
                onClick={() => {
                  setSolutionShown(true);
                  onCodeChange(challenge.solution);
                }}
                className="rounded-md border border-void-700 px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-void-400 transition hover:border-fault-500/60 hover:text-fault-200"
              >
                Show solution
              </button>
            )}
          </footer>

          {showStdin && (
            <div className="border-t border-void-700/60 px-3 py-2">
              <label className="font-mono text-[10px] uppercase tracking-wider text-void-400" htmlFor="scratch-stdin">
                stdin for a one-off run
              </label>
              <textarea
                id="scratch-stdin"
                value={scratchStdin}
                onChange={(event) => setScratchStdin(event.target.value)}
                rows={2}
                className="scrollbar-thin mt-1 w-full resize-y rounded border border-void-700 bg-void-950/70 px-2 py-1.5 font-mono text-[12px] text-void-50 outline-none focus:border-plasma-500/70"
                placeholder="values the program will read"
              />
              <button
                type="button"
                onClick={() => void handleRunScratch()}
                disabled={busy}
                className="mt-1.5 rounded border border-void-600 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-void-200 transition hover:border-plasma-500/60 hover:text-plasma-200 disabled:opacity-50"
              >
                Run once
              </button>
            </div>
          )}
        </section>

        <section className="panel min-h-0 overflow-hidden" aria-label="Program output">
          <OutputPanel
            phase={phase}
            stdout={run.stdout}
            stderr={run.stderr}
            exitCode={run.exitCode}
            diagnostics={run.diagnostics}
            runtimeExplanation={run.runtimeExplanation}
            tests={run.grade?.tests ?? []}
            rules={run.grade?.rules ?? []}
            timedOut={run.timedOut}
            durationMs={run.durationMs}
            idleMessage={
              phase === 'booting' || phase === 'warming'
                ? 'Starting the in-browser C++ toolchain. The first start downloads clang and libc++ — later runs are much faster.'
                : 'Press “Compile & run tests” to build your program and check it against every test case.'
            }
          />
        </section>
      </div>

      {hintsOpen > 0 && (
        <section className="panel space-y-2 p-3" aria-label="Hints">
          {challenge.hints.slice(0, hintsOpen).map((hint, index) => (
            <p key={hint} className="text-sm text-plasma-100">
              <span className="mr-2 font-mono text-[11px] uppercase tracking-wider text-plasma-300">
                hint {index + 1}
              </span>
              <Markdown source={hint} inline />
            </p>
          ))}
        </section>
      )}

      {(solved || alreadySolved) && (
        <div className="animate-rise rounded-md border-l-2 border-vital-500 bg-vital-500/8 px-3 py-2 text-sm text-vital-50">
          {solved
            ? 'Every test passed — this mission is recorded. Move on whenever you are ready.'
            : 'You have already completed this mission. Experiment freely; your progress is safe.'}
        </div>
      )}
    </div>
  );
}
