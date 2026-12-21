import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CodeChallenge } from '@/curriculum/types';
import { compiler, type CompilerPhase, type RunResult } from '@/engine/compiler';
import type { Diagnostic } from '@/engine/diagnostics';
import { gradeChallenge, type ChallengeGrade } from '@/engine/grading';

export interface RunState {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  diagnostics: Diagnostic[];
  runtimeExplanation?: string;
  timedOut: boolean;
  durationMs: number | null;
  grade: ChallengeGrade | null;
}

export const EMPTY_RUN: RunState = {
  stdout: '',
  stderr: '',
  exitCode: null,
  diagnostics: [],
  timedOut: false,
  durationMs: null,
  grade: null,
};

/** `null` grade means the build never produced a program to grade. */
export type RunOutcome = { built: false } | { built: true; grade: ChallengeGrade };

/**
 * The compile → run → grade pipeline, shared by ordinary code challenges and by
 * boss phases. Owns the compiler subscription and the last run's output; the
 * caller owns whatever it wants to do about the verdict (attempts, hull, XP).
 */
export function useChallengeRunner(onCompile: (success: boolean) => void) {
  const [phase, setPhase] = useState<CompilerPhase>(compiler.getStatus().phase);
  const [busy, setBusy] = useState(false);
  const [run, setRun] = useState<RunState>(EMPTY_RUN);

  useEffect(() => compiler.subscribe((status) => setPhase(status.phase)), []);

  // Boot the toolchain as soon as anything that needs it is on screen.
  useEffect(() => {
    void compiler.warmUp().catch(() => undefined);
  }, []);

  const reset = useCallback(() => setRun({ ...EMPTY_RUN }), []);

  const errorLines = useMemo(
    () =>
      run.diagnostics
        .filter((d) => d.severity === 'error' && typeof d.line === 'number')
        .map((d) => d.line as number),
    [run.diagnostics],
  );

  const fail = useCallback((error: unknown) => {
    setRun({
      ...EMPTY_RUN,
      exitCode: 1,
      diagnostics: [
        {
          severity: 'error',
          message: String(error),
          plain: 'The in-browser toolchain could not complete this run.',
          fix: 'Reload the page to restart the compiler. If it keeps happening, check the browser console.',
        },
      ],
    });
  }, []);

  const runTests = useCallback(
    async (challenge: CodeChallenge, code: string): Promise<RunOutcome> => {
      setBusy(true);
      setRun({ ...EMPTY_RUN });

      try {
        const suite = await compiler.runSuite({
          source: code,
          cases: challenge.tests.map((test) => ({
            stdin: test.stdin === undefined ? undefined : `${test.stdin}\n`,
          })),
          onPhase: setPhase,
        });

        if (suite.build === 'failed' && suite.failure) {
          onCompile(false);
          setRun({
            stdout: suite.failure.stdout,
            stderr: suite.failure.stderr,
            exitCode: suite.failure.exitCode,
            diagnostics: suite.failure.diagnostics,
            runtimeExplanation: suite.failure.runtimeExplanation,
            timedOut: suite.failure.timedOut,
            durationMs: Math.round(suite.failure.durationMs),
            grade: null,
          });
          return { built: false };
        }

        onCompile(true);

        const first: RunResult | undefined = suite.runs[0];
        const grade = gradeChallenge(
          challenge,
          code,
          suite.runs.map((result) => ({ stdout: result.stdout, exitCode: result.exitCode })),
        );

        setRun({
          stdout: first?.stdout ?? '',
          stderr: first?.stderr ?? '',
          exitCode: first?.exitCode ?? null,
          diagnostics: first?.diagnostics ?? [],
          runtimeExplanation: first?.runtimeExplanation,
          timedOut: suite.runs.some((result) => result.timedOut),
          durationMs: first ? Math.round(first.durationMs) : null,
          grade,
        });

        return { built: true, grade };
      } catch (error) {
        fail(error);
        return { built: false };
      } finally {
        setBusy(false);
      }
    },
    [fail, onCompile],
  );

  /**
   * A single run, with no grading. Returns the result as well as storing it,
   * because the prediction duel needs the stdout itself rather than just a
   * pass/fail.
   */
  const runOnce = useCallback(
    async (code: string, stdin: string) => {
      setBusy(true);
      setRun({ ...EMPTY_RUN });

      try {
        const result = await compiler.run({
          source: code,
          stdin: stdin === '' ? undefined : `${stdin}\n`,
          onPhase: setPhase,
        });

        onCompile(result.stage === 'run');
        setRun({
          stdout: result.stdout,
          stderr: result.stderr,
          exitCode: result.exitCode,
          diagnostics: result.diagnostics,
          runtimeExplanation: result.runtimeExplanation,
          timedOut: result.timedOut,
          durationMs: Math.round(result.durationMs),
          grade: null,
        });
        return {
          ok: result.ok,
          stdout: result.stdout,
          stderr: result.stderr,
          exitCode: result.exitCode,
          timedOut: result.timedOut,
        };
      } catch (error) {
        fail(error);
        return { ok: false, stdout: '', stderr: String(error), exitCode: 1, timedOut: false };
      } finally {
        setBusy(false);
      }
    },
    [fail, onCompile],
  );

  return { phase, busy, run, reset, errorLines, runTests, runOnce };
}
