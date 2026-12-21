import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { BossFight } from '@/curriculum/types';
import type { BossOutcome } from '@/state/progression';
import { CodeEditor } from './CodeEditor';
import { OutputPanel } from './OutputPanel';
import { Markdown } from './Markdown';
import { useChallengeRunner } from './useChallengeRunner';

export interface BossFightViewProps {
  missionId: string;
  boss: BossFight;
  /** Cleared in an earlier session — the fight reopens as a sandbox. */
  alreadyCleared: boolean;
  onCleared(outcome: BossOutcome): void;
  onCompile(success: boolean): void;
  /** Editor buffers survive a reload; keyed per phase. */
  drafts: Record<string, string>;
  onSaveDraft(key: string, code: string): void;
}

type Status = 'ready' | 'fighting' | 'phase-cleared' | 'breached' | 'victory';

function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(safe / 60)).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`;
}

function HullBar({ hull, max, hit }: { hull: number; max: number; hit: boolean }) {
  return (
    <div
      className={`flex items-center gap-1.5 ${hit ? 'animate-hull-hit rounded' : ''}`}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={hull}
      aria-label="Hull integrity"
    >
      {Array.from({ length: max }, (_, index) => (
        <span
          key={index}
          aria-hidden
          className={`h-2.5 w-6 rounded-sm transition-colors duration-300 ${
            index < hull
              ? hull <= 1
                ? 'bg-fault-400'
                : hull <= Math.ceil(max / 2)
                  ? 'bg-ember-400'
                  : 'bg-vital-400'
              : 'bg-void-700'
          }`}
        />
      ))}
    </div>
  );
}

export function BossFightView({
  missionId,
  boss,
  alreadyCleared,
  onCleared,
  onCompile,
  drafts,
  onSaveDraft,
}: BossFightViewProps) {
  const { phase: compilerPhase, busy, run, reset, errorLines, runTests } =
    useChallengeRunner(onCompile);

  const [status, setStatus] = useState<Status>(alreadyCleared ? 'victory' : 'ready');
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [hull, setHull] = useState(boss.hull);
  const [restarts, setRestarts] = useState(0);
  const [hintsOpen, setHintsOpen] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [hit, setHit] = useState(false);
  const [flash, setFlash] = useState<'none' | 'success' | 'error'>('none');
  const liveRef = useRef<HTMLParagraphElement | null>(null);

  /** Seconds banked from earlier runs of this fight, plus the current run's start. */
  const bankedRef = useRef(0);
  const startedAtRef = useRef<number | null>(null);

  const phase = boss.phases[phaseIndex];
  const draftKey = `${missionId}:p${phaseIndex}`;
  const code = drafts[draftKey] ?? phase.challenge.starter;

  const setCode = useCallback(
    (next: string) => onSaveDraft(draftKey, next),
    [draftKey, onSaveDraft],
  );

  // The clock runs only while the player is actually in the fight.
  useEffect(() => {
    if (status !== 'fighting') return;
    const timer = window.setInterval(() => {
      const started = startedAtRef.current;
      setElapsed(bankedRef.current + (started === null ? 0 : (Date.now() - started) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [status]);

  const freezeClock = useCallback(() => {
    const started = startedAtRef.current;
    if (started !== null) bankedRef.current += (Date.now() - started) / 1000;
    startedAtRef.current = null;
    setElapsed(bankedRef.current);
    return bankedRef.current;
  }, []);

  const triggerFlash = useCallback((kind: 'success' | 'error') => {
    setFlash(kind);
    window.setTimeout(() => setFlash('none'), 700);
  }, []);

  const takeHit = useCallback(() => {
    setHit(true);
    window.setTimeout(() => setHit(false), 700);
    setHull((previous) => Math.max(0, previous - 1));
  }, []);

  const begin = useCallback(() => {
    startedAtRef.current = Date.now();
    setStatus('fighting');
  }, []);

  /** Wipe every phase buffer and start the fight over from the top. */
  const restart = useCallback(() => {
    for (let index = 0; index < boss.phases.length; index++) {
      onSaveDraft(`${missionId}:p${index}`, boss.phases[index].challenge.starter);
    }
    reset();
    setPhaseIndex(0);
    setHull(boss.hull);
    setHintsOpen(0);
    setRestarts((previous) => previous + 1);
    startedAtRef.current = Date.now();
    setStatus('fighting');
  }, [boss.hull, boss.phases, missionId, onSaveDraft, reset]);

  const revealHint = useCallback(() => {
    if (hintsOpen >= phase.challenge.hints.length) return;
    setHintsOpen((previous) => previous + 1);
    takeHit();
    if (hull <= 1) {
      freezeClock();
      setStatus('breached');
    }
  }, [freezeClock, hintsOpen, hull, phase.challenge.hints.length, takeHit]);

  const submit = useCallback(async () => {
    if (busy || status !== 'fighting') return;
    const outcome = await runTests(phase.challenge, code);

    if (!outcome.built || !outcome.grade.solved) {
      triggerFlash('error');
      takeHit();
      if (liveRef.current) {
        liveRef.current.textContent = outcome.built
          ? `Phase held. Hull at ${Math.max(0, hull - 1)} of ${boss.hull}.`
          : `Build failed. Hull at ${Math.max(0, hull - 1)} of ${boss.hull}.`;
      }
      if (hull <= 1) {
        freezeClock();
        setStatus('breached');
      }
      return;
    }

    triggerFlash('success');
    setHintsOpen(0);

    const isLast = phaseIndex >= boss.phases.length - 1;
    if (!isLast) {
      setStatus('phase-cleared');
      if (liveRef.current) {
        liveRef.current.textContent = `Phase ${phaseIndex + 1} cleared. ${boss.phases.length - phaseIndex - 1} to go.`;
      }
      return;
    }

    const seconds = freezeClock();
    setStatus('victory');
    if (liveRef.current) liveRef.current.textContent = `${boss.name} is down.`;
    if (!alreadyCleared) {
      onCleared({
        hull,
        hullMax: boss.hull,
        elapsedSeconds: seconds,
        parSeconds: boss.parSeconds,
        restarts,
      });
    }
  }, [
    alreadyCleared,
    boss.hull,
    boss.name,
    boss.parSeconds,
    boss.phases.length,
    busy,
    code,
    freezeClock,
    hull,
    onCleared,
    phase.challenge,
    phaseIndex,
    restarts,
    runTests,
    status,
    takeHit,
    triggerFlash,
  ]);

  const advance = useCallback(() => {
    reset();
    setPhaseIndex((previous) => previous + 1);
    setStatus('fighting');
  }, [reset]);

  const underPar = boss.parSeconds > 0 && elapsed <= boss.parSeconds;
  const hintsLeft = phase.challenge.hints.length - hintsOpen;

  const phasePips = useMemo(
    () =>
      boss.phases.map((item, index) => ({
        name: item.name,
        state:
          status === 'victory' || index < phaseIndex
            ? 'done'
            : index === phaseIndex
              ? 'active'
              : 'pending',
      })),
    [boss.phases, phaseIndex, status],
  );

  return (
    <div className="flex h-full flex-col gap-3">
      <p ref={liveRef} className="sr-only" aria-live="polite" />

      <section
        className={`panel-raised relative overflow-hidden px-4 py-3 ${
          hull <= 1 && status === 'fighting' ? 'border-fault-500/50' : ''
        }`}
        aria-label={`Boss fight: ${boss.name}`}
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span
            className={`text-glow text-2xl text-fault-300 ${status === 'fighting' ? 'animate-menace' : ''}`}
            aria-hidden
          >
            ✸
          </span>

          <div className="min-w-0 flex-1">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-fault-300">
              Boss fight
            </p>
            <h2 className="font-display text-lg text-void-50">{boss.name}</h2>
            <p className="truncate text-sm text-void-300">
              <Markdown source={boss.threat} inline />
            </p>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <HullBar hull={hull} max={boss.hull} hit={hit} />
            <span className="font-mono text-[11px] text-void-400">
              hull {hull}/{boss.hull}
            </span>
          </div>

          <div className="text-right">
            <div
              className={`font-mono text-lg ${underPar ? 'text-vital-300' : 'text-ember-300'}`}
              aria-label={`Time elapsed ${formatClock(elapsed)}`}
            >
              {formatClock(elapsed)}
            </div>
            <div className="font-mono text-[11px] text-void-500">par {formatClock(boss.parSeconds)}</div>
          </div>
        </div>

        <ol className="mt-3 flex flex-wrap gap-2">
          {phasePips.map((pip, index) => (
            <li
              key={pip.name}
              className={`rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] uppercase tracking-wider ${
                pip.state === 'done'
                  ? 'border-vital-500/50 text-vital-300'
                  : pip.state === 'active'
                    ? 'border-fault-500/60 text-fault-200'
                    : 'border-void-700 text-void-500'
              }`}
            >
              {pip.state === 'done' ? '✓ ' : `${index + 1}. `}
              {pip.name}
            </li>
          ))}
        </ol>
      </section>

      {status === 'ready' && (
        <section className="panel animate-rise flex flex-col items-start gap-3 p-6">
          <h3 className="font-display text-base uppercase tracking-[0.16em] text-fault-200">
            Rules of engagement
          </h3>
          <ul className="space-y-1.5 text-sm text-void-200">
            <li>
              <span className="text-fault-300" aria-hidden>
                ▸
              </span>{' '}
              {boss.phases.length} phase{boss.phases.length === 1 ? '' : 's'}, each one a program you
              have to get right.
            </li>
            <li>
              <span className="text-fault-300" aria-hidden>
                ▸
              </span>{' '}
              {boss.hull} points of hull. A failed submission costs one. So does a hint.
            </li>
            <li>
              <span className="text-fault-300" aria-hidden>
                ▸
              </span>{' '}
              Lose the hull and the fight restarts from phase one. You lose nothing you had
              before it — only the bonus.
            </li>
            <li>
              <span className="text-fault-300" aria-hidden>
                ▸
              </span>{' '}
              Finish inside {formatClock(boss.parSeconds)} for the time bonus. The clock never
              ends the fight.
            </li>
          </ul>
          <button
            type="button"
            onClick={begin}
            className="mt-1 rounded-md bg-fault-500/90 px-5 py-2.5 font-display text-[12px] uppercase tracking-[0.16em] text-void-950 transition hover:bg-fault-400"
          >
            Engage
          </button>
        </section>
      )}

      {status === 'breached' && (
        <section className="panel animate-rise flex flex-col items-start gap-3 border-fault-500/50 p-6">
          <h3 className="font-display text-base uppercase tracking-[0.16em] text-fault-200">
            Hull breached
          </h3>
          <p className="max-w-2xl text-sm text-void-200">
            {boss.name} held. Nothing you had before this fight is gone — your XP, badges and every
            mission you cleared are untouched. The fight restarts from phase one with a fresh hull,
            and the clock keeps running, so the time bonus is probably out of reach. Read the
            compiler output below before you go again: it is still there.
          </p>
          <button
            type="button"
            onClick={restart}
            className="rounded-md bg-fault-500/90 px-5 py-2.5 font-display text-[12px] uppercase tracking-[0.16em] text-void-950 transition hover:bg-fault-400"
          >
            Re-engage
          </button>
        </section>
      )}

      {status === 'phase-cleared' && (
        <section className="panel animate-phase-clear flex flex-col items-start gap-3 border-vital-500/40 p-6">
          <h3 className="font-display text-base uppercase tracking-[0.16em] text-vital-200">
            Phase {phaseIndex + 1} cleared
          </h3>
          <p className="max-w-2xl text-sm text-void-200">
            <Markdown source={boss.phases[phaseIndex + 1]?.brief ?? ''} inline />
          </p>
          <button
            type="button"
            onClick={advance}
            className="rounded-md bg-vital-500/90 px-5 py-2.5 font-display text-[12px] uppercase tracking-[0.16em] text-void-950 transition hover:bg-vital-400"
          >
            Phase {phaseIndex + 2}: {boss.phases[phaseIndex + 1]?.name} →
          </button>
        </section>
      )}

      {status === 'victory' && (
        <section className="panel animate-phase-clear flex flex-col items-start gap-3 border-vital-500/50 p-6">
          <h3 className="font-display text-base uppercase tracking-[0.16em] text-vital-200">
            {alreadyCleared ? `${boss.name} is already down` : `${boss.name} is down`}
          </h3>
          <p className="max-w-2xl text-sm text-void-100">
            <Markdown source={boss.victory} inline />
          </p>
          {alreadyCleared && (
            <p className="text-sm text-void-300">
              Run the fight again whenever you like — it is recorded, so nothing is at stake.
            </p>
          )}
          <button
            type="button"
            onClick={restart}
            className="rounded-md border border-void-600 px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-void-300 transition hover:border-plasma-500/60 hover:text-plasma-200"
          >
            Fight it again
          </button>
        </section>
      )}

      {(status === 'fighting' || status === 'breached') && (
        <>
          <p className="border-l-2 border-fault-500/60 pl-3 text-sm italic text-fault-100/90">
            <span className="mr-2 font-mono text-[10.5px] uppercase not-italic tracking-wider text-fault-300">
              Phase {phaseIndex + 1}: {phase.name}
            </span>
            <Markdown source={phase.brief} inline />
          </p>

          <div className="grid min-h-0 flex-1 grid-rows-[minmax(14rem,1fr)_minmax(12rem,1fr)] gap-3 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:grid-rows-1">
            <section
              className={`panel flex min-h-0 flex-col overflow-hidden ${
                flash === 'success' ? 'animate-success' : flash === 'error' ? 'animate-shake' : ''
              }`}
              aria-label="Code editor"
            >
              <header className="flex items-center justify-between border-b border-void-700/60 px-3 py-2">
                <h3 className="font-display text-sm uppercase tracking-[0.18em] text-void-200">
                  main.cpp
                </h3>
                <button
                  type="button"
                  onClick={() => setCode(phase.challenge.starter)}
                  className="font-mono text-[11px] uppercase tracking-wider text-void-400 transition hover:text-ember-200"
                >
                  Reset phase
                </button>
              </header>

              <div className="min-h-0 flex-1 overflow-hidden">
                <CodeEditor
                  value={code}
                  onChange={setCode}
                  readOnly={busy || status !== 'fighting'}
                  errorLines={errorLines}
                  ariaLabel={`C++ source for phase ${phaseIndex + 1}`}
                />
              </div>

              <footer className="flex flex-wrap items-center gap-2 border-t border-void-700/60 px-3 py-2">
                <button
                  type="button"
                  onClick={() => void submit()}
                  disabled={busy || status !== 'fighting'}
                  className="rounded-md bg-fault-500/90 px-4 py-2 font-display text-[12px] uppercase tracking-[0.14em] text-void-950 transition hover:bg-fault-400 disabled:cursor-not-allowed disabled:bg-void-700 disabled:text-void-400"
                >
                  {busy ? 'Working…' : 'Submit phase'}
                </button>

                {hintsLeft > 0 && status === 'fighting' && (
                  <button
                    type="button"
                    onClick={revealHint}
                    className="ml-auto rounded-md border border-ember-600/60 px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-ember-200 transition hover:border-ember-500 hover:text-ember-100"
                    title="Reveals the next hint and costs one point of hull"
                  >
                    Hint — costs 1 hull
                  </button>
                )}
              </footer>
            </section>

            <section className="panel min-h-0 overflow-hidden" aria-label="Program output">
              <OutputPanel
                phase={compilerPhase}
                stdout={run.stdout}
                stderr={run.stderr}
                exitCode={run.exitCode}
                diagnostics={run.diagnostics}
                runtimeExplanation={run.runtimeExplanation}
                tests={run.grade?.tests ?? []}
                rules={run.grade?.rules ?? []}
                timedOut={run.timedOut}
                durationMs={run.durationMs}
                idleMessage={`Submit the phase to put your program against ${boss.name}. Every failed submission costs a point of hull.`}
              />
            </section>
          </div>

          {hintsOpen > 0 && (
            <section className="panel space-y-2 p-3" aria-label="Hints">
              {phase.challenge.hints.slice(0, hintsOpen).map((hint, index) => (
                <p key={hint} className="text-sm text-ember-100">
                  <span className="mr-2 font-mono text-[11px] uppercase tracking-wider text-ember-300">
                    hint {index + 1}
                  </span>
                  <Markdown source={hint} inline />
                </p>
              ))}
            </section>
          )}
        </>
      )}
    </div>
  );
}
