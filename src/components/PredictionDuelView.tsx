import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PredictionDuel } from '@/curriculum/types';
import { compareOutput } from '@/engine/grading';
import type { DuelOutcome } from '@/state/progression';
import { CodeEditor } from './CodeEditor';
import { Markdown } from './Markdown';
import { useChallengeRunner } from './useChallengeRunner';

export interface PredictionDuelViewProps {
  duel: PredictionDuel;
  /** Already played — the duel reopens with nothing at stake. */
  alreadySolved: boolean;
  onFinished(outcome: DuelOutcome): void;
  onCompile(success: boolean): void;
}

type Stage = 'predicting' | 'revealed' | 'finished';

interface RoundResult {
  hit: boolean;
  prediction: string;
  actual: string;
}

/** A prediction counts when it matches line for line, ignoring edge whitespace. */
function isHit(prediction: string, actual: string): boolean {
  return compareOutput(prediction, actual, 'lines').passed;
}

function OutputBlock({
  title,
  text,
  tone,
}: {
  title: string;
  text: string;
  tone: 'neutral' | 'good' | 'bad';
}) {
  const border =
    tone === 'good' ? 'border-vital-500/50' : tone === 'bad' ? 'border-fault-500/50' : 'border-void-700';
  const heading =
    tone === 'good' ? 'text-vital-300' : tone === 'bad' ? 'text-fault-300' : 'text-void-400';

  return (
    <div className={`min-w-0 rounded-md border ${border} bg-void-950/60 p-2.5`}>
      <h4 className={`font-mono text-[10px] uppercase tracking-[0.18em] ${heading}`}>{title}</h4>
      <pre className="scrollbar-thin mt-1.5 max-h-40 overflow-auto whitespace-pre-wrap break-words font-mono text-[12.5px] leading-relaxed text-void-50">
        {text === '' ? '(nothing)' : text}
      </pre>
    </div>
  );
}

export function PredictionDuelView({
  duel,
  alreadySolved,
  onFinished,
  onCompile,
}: PredictionDuelViewProps) {
  const { phase, runOnce } = useChallengeRunner(onCompile);

  const [index, setIndex] = useState(0);
  const [stage, setStage] = useState<Stage>('predicting');
  const [prediction, setPrediction] = useState('');
  const [results, setResults] = useState<RoundResult[]>([]);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintOpen, setHintOpen] = useState(false);
  const [actual, setActual] = useState('');
  const [runFailed, setRunFailed] = useState(false);
  /**
   * Set while a locked-in prediction waits on the compiler. Deliberately not
   * the runner's own `busy`: the round's program starts compiling in the
   * background the moment the round opens, and gating the button on that would
   * stop the player committing to an answer until clang had finished — which is
   * the exact wait the background compile exists to remove.
   */
  const [locking, setLocking] = useState(false);
  const liveRef = useRef<HTMLParagraphElement | null>(null);

  const round = duel.rounds[index];
  const isLast = index === duel.rounds.length - 1;

  /**
   * The round's program is compiled in the background while the player is still
   * reading it, so locking in a prediction reveals the answer immediately
   * instead of making them wait on clang for the drama to land.
   */
  const pending = useRef<Promise<{ ok: boolean; stdout: string }> | null>(null);

  useEffect(() => {
    setPrediction('');
    setStage('predicting');
    setHintOpen(false);
    setActual('');
    setRunFailed(false);
    setLocking(false);
    pending.current = runOnce(round.code, round.stdin ?? '').then((result) => ({
      ok: result.ok,
      stdout: result.stdout,
    }));
    // Only when the round changes; runOnce is stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round.id]);

  const lockIn = useCallback(async () => {
    if (stage !== 'predicting' || locking) return;
    setLocking(true);

    const result = (await pending.current) ?? (await runOnce(round.code, round.stdin ?? ''));
    setLocking(false);
    if (!result.ok) {
      setRunFailed(true);
      setStage('revealed');
      if (liveRef.current) liveRef.current.textContent = 'The program could not be run.';
      return;
    }

    const hit = isHit(prediction, result.stdout);
    setActual(result.stdout);
    setResults((previous) => [...previous, { hit, prediction, actual: result.stdout }]);
    setStage('revealed');
    if (liveRef.current) {
      liveRef.current.textContent = hit
        ? 'Correct — that is exactly what it printed.'
        : 'Not quite. Compare your prediction with the real output.';
    }
  }, [locking, prediction, round.code, round.stdin, runOnce, stage]);

  const advance = useCallback(() => {
    if (!isLast) {
      setIndex((previous) => previous + 1);
      return;
    }
    setStage('finished');
    if (!alreadySolved) {
      onFinished({
        hits: results.filter((r) => r.hit).length,
        rounds: duel.rounds.length,
        hintsUsed,
      });
    }
  }, [alreadySolved, duel.rounds.length, hintsUsed, isLast, onFinished, results]);

  const replay = useCallback(() => {
    setResults([]);
    setHintsUsed(0);
    setIndex(0);
    setStage('predicting');
  }, []);

  const hits = results.filter((r) => r.hit).length;
  const current = results[index];

  const pips = useMemo(
    () =>
      duel.rounds.map((item, position) => {
        const result = results[position];
        if (result) return { id: item.id, mark: result.hit ? '●' : '✕', hit: result.hit };
        return { id: item.id, mark: position === index ? '◉' : '○', hit: null as boolean | null };
      }),
    [duel.rounds, index, results],
  );

  if (stage === 'finished') {
    const accuracy = Math.round((hits / duel.rounds.length) * 100);
    return (
      <div className="panel animate-rise flex flex-col items-start gap-3 p-6">
        <h3 className="font-display text-base uppercase tracking-[0.16em] text-plasma-200">
          {duel.opponent} — {hits} of {duel.rounds.length}
        </h3>
        <p className="max-w-2xl text-sm text-void-200">
          {accuracy === 100
            ? 'Every prediction landed. You are reading the language, not guessing at it.'
            : accuracy >= 50
              ? 'A respectable read. The ones you missed are the ones worth re-reading — a wrong prediction is a mental model being corrected out loud.'
              : 'Mostly misses, which means this duel was aimed correctly. Read the explanations again; these are the exact assumptions that cost people hours later on.'}
        </p>
        <ol className="w-full space-y-1.5">
          {duel.rounds.map((item, position) => (
            <li
              key={item.id}
              className={`flex items-start gap-2 rounded-md border px-3 py-1.5 text-sm ${
                results[position]?.hit
                  ? 'border-vital-500/30 text-vital-100'
                  : 'border-fault-500/30 text-fault-100'
              }`}
            >
              <span className="font-mono text-[11px]" aria-hidden>
                {results[position]?.hit ? '●' : '✕'}
              </span>
              <span>{item.trap}</span>
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={replay}
          className="rounded-md border border-void-600 px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-void-300 transition hover:border-plasma-500/60 hover:text-plasma-200"
        >
          Run it again
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col gap-3">
      <p ref={liveRef} className="sr-only" aria-live="polite" />

      <section className="panel-raised px-4 py-3" aria-label={`Prediction duel: ${duel.opponent}`}>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="text-glow text-2xl text-rune-300" aria-hidden>
            ◐
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-rune-300">
              Prediction duel
            </p>
            <h2 className="font-display text-lg text-void-50">{duel.opponent}</h2>
            <p className="truncate text-sm text-void-300">
              <Markdown source={duel.premise} inline />
            </p>
          </div>
          <div className="text-right">
            <div className="font-mono text-lg text-plasma-200">
              {hits}/{duel.rounds.length}
            </div>
            <div className="font-mono text-[11px] text-void-500">
              round {index + 1} of {duel.rounds.length}
            </div>
          </div>
        </div>

        <ol className="mt-3 flex gap-1.5" aria-label="Rounds">
          {pips.map((pip) => (
            <li
              key={pip.id}
              className={`font-mono text-sm ${
                pip.hit === true
                  ? 'text-vital-300'
                  : pip.hit === false
                    ? 'text-fault-300'
                    : 'text-void-500'
              }`}
            >
              {pip.mark}
            </li>
          ))}
        </ol>
      </section>

      <div className="grid min-h-0 flex-1 grid-rows-[minmax(14rem,1fr)_minmax(12rem,1fr)] gap-3 lg:grid-cols-2 lg:grid-rows-1">
        <section className="panel flex min-h-0 flex-col overflow-hidden" aria-label="The program">
          <header className="flex items-center justify-between border-b border-void-700/60 px-3 py-2">
            <h3 className="font-display text-sm uppercase tracking-[0.18em] text-void-200">
              main.cpp
            </h3>
            {round.stdin !== undefined && (
              <span className="font-mono text-[11px] text-void-400">
                stdin: <span className="text-plasma-200">{round.stdin}</span>
              </span>
            )}
          </header>
          <div className="min-h-0 flex-1 overflow-hidden">
            <CodeEditor
              value={round.code}
              onChange={() => undefined}
              readOnly
              ariaLabel="The program to predict the output of"
            />
          </div>
        </section>

        <section className="panel flex min-h-0 flex-col overflow-hidden" aria-label="Your prediction">
          <header className="border-b border-void-700/60 px-3 py-2">
            <h3 className="font-display text-sm uppercase tracking-[0.18em] text-void-200">
              {stage === 'predicting' ? 'What does it print?' : 'The reveal'}
            </h3>
          </header>

          <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-3 py-3">
            {stage === 'predicting' ? (
              <>
                <label className="font-mono text-[10px] uppercase tracking-wider text-void-400" htmlFor="prediction">
                  Type the output, exactly as you expect it
                </label>
                <textarea
                  id="prediction"
                  value={prediction}
                  onChange={(event) => setPrediction(event.target.value)}
                  rows={6}
                  spellCheck={false}
                  className="scrollbar-thin mt-1.5 w-full resize-y rounded border border-void-700 bg-void-950/70 px-2.5 py-2 font-mono text-[13px] text-void-50 outline-none focus:border-plasma-500/70"
                  placeholder="run it in your head first"
                />
                <p className="mt-2 text-[12px] text-void-400">
                  Leading and trailing spaces are forgiven; the lines themselves are not.
                </p>
                {hintOpen && round.hint && (
                  <p className="mt-3 border-l-2 border-ember-500/60 pl-3 text-sm text-ember-100">
                    <Markdown source={round.hint} inline />
                  </p>
                )}
              </>
            ) : runFailed ? (
              <p className="text-sm text-fault-200">
                The program could not be compiled or run in this browser, so this round cannot be
                scored. Move on — nothing is lost.
              </p>
            ) : (
              <div className="space-y-3">
                <p
                  className={`font-display text-sm uppercase tracking-[0.16em] ${
                    current?.hit ? 'text-vital-200' : 'text-fault-200'
                  }`}
                >
                  {current?.hit ? 'Called it' : 'Not what it does'}
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <OutputBlock
                    title="You said"
                    text={prediction}
                    tone={current?.hit ? 'good' : 'bad'}
                  />
                  <OutputBlock title="It printed" text={actual} tone="neutral" />
                </div>
                <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-rune-300">
                  {round.trap}
                </p>
                <div className="text-sm leading-relaxed text-void-100">
                  <Markdown source={round.explanation} />
                </div>
              </div>
            )}
          </div>

          <footer className="flex flex-wrap items-center gap-2 border-t border-void-700/60 px-3 py-2">
            {stage === 'predicting' ? (
              <>
                <button
                  type="button"
                  onClick={() => void lockIn()}
                  disabled={prediction.trim() === '' || locking}
                  className="rounded-md bg-rune-500/90 px-4 py-2 font-display text-[12px] uppercase tracking-[0.14em] text-void-950 transition hover:bg-rune-400 disabled:cursor-not-allowed disabled:bg-void-700 disabled:text-void-400"
                >
                  {locking ? 'Running it…' : 'Lock it in'}
                </button>

                {locking && (
                  <span className="font-mono text-[11px] text-plasma-300">
                    <span className="mr-1.5 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
                    {phase === 'booting' || phase === 'warming'
                      ? 'starting the toolchain'
                      : 'compiling'}
                  </span>
                )}
                {round.hint && !hintOpen && (
                  <button
                    type="button"
                    onClick={() => {
                      setHintOpen(true);
                      setHintsUsed((previous) => previous + 1);
                    }}
                    className="ml-auto rounded-md border border-void-700 px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-void-400 transition hover:border-ember-500/60 hover:text-ember-200"
                  >
                    Hint
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={advance}
                className="ml-auto rounded-md bg-plasma-500/90 px-4 py-2 font-display text-[12px] uppercase tracking-[0.14em] text-void-950 transition hover:bg-plasma-400"
              >
                {isLast ? 'See the result' : 'Next round →'}
              </button>
            )}
          </footer>
        </section>
      </div>
    </div>
  );
}
