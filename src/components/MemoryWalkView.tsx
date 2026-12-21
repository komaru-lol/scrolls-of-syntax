import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { MemoryWalk } from '@/curriculum/types';
import {
  groupByAddress,
  instrument,
  parseTrace,
  pointerTarget,
  type Snapshot,
  type WatchedValue,
} from '@/engine/memview';
import { CodeEditor } from './CodeEditor';
import { ConceptCheck } from './ConceptCheck';
import { Markdown } from './Markdown';
import { useChallengeRunner } from './useChallengeRunner';

export interface MemoryWalkViewProps {
  missionId: string;
  walk: MemoryWalk;
  alreadySolved: boolean;
  onSolved(stats: { attempts: number; hintsUsed: number }): void;
  onCompile(success: boolean): void;
}

/** Addresses are long and mostly identical; the tail is what distinguishes them. */
function shortAddress(address: number): string {
  const hex = address.toString(16);
  return `0x${hex.length > 6 ? `…${hex.slice(-6)}` : hex}`;
}

function Cell({
  names,
  type,
  address,
  value,
  tone,
  highlighted,
  target,
}: {
  names: string[];
  type: string;
  address: number;
  value: string;
  tone: 'stack' | 'heap' | 'dead';
  highlighted: boolean;
  /** The address this cell points at, when it is a pointer holding one. */
  target: number | null;
}) {
  const border =
    tone === 'dead'
      ? 'border-fault-600/50 bg-fault-500/5'
      : tone === 'heap'
        ? 'border-rune-500/40 bg-rune-500/5'
        : 'border-void-600 bg-void-900/60';

  return (
    <li
      className={`rounded-md border px-3 py-2 transition ${border} ${
        highlighted ? 'ring-1 ring-plasma-400/60' : ''
      }`}
    >
      <div className="flex flex-wrap items-baseline gap-x-2">
        {names.map((name) => (
          <span key={name} className="font-mono text-[13px] text-void-50">
            {name}
          </span>
        ))}
        <span className="font-mono text-[10.5px] text-void-500">{type}</span>
        <span className="ml-auto font-mono text-[10.5px] text-void-500" title={String(address)}>
          {shortAddress(address)}
        </span>
      </div>
      <div className="mt-1 flex items-center gap-2">
        {target !== null && (
          <span className="font-mono text-sm text-plasma-300" aria-hidden>
            →
          </span>
        )}
        <span
          className={`font-mono text-[14px] ${
            tone === 'dead' ? 'text-fault-300/70 italic' : 'text-plasma-100'
          }`}
          // A pointer's value is an address, so it is written the way the
          // addresses on the other boxes are — otherwise the reader has to
          // convert between bases to see that they match.
          title={target === null ? undefined : String(target)}
        >
          {tone === 'dead'
            ? 'freed — reading it is undefined'
            : target !== null
              ? shortAddress(target)
              : value === ''
                ? '—'
                : value}
        </span>
      </div>
    </li>
  );
}

function Diagram({ snapshot }: { snapshot: Snapshot }) {
  const frames = useMemo(() => {
    const byFrame = new Map<string, WatchedValue[]>();
    for (const variable of snapshot.variables) {
      const existing = byFrame.get(variable.frame);
      if (existing) existing.push(variable);
      else byFrame.set(variable.frame, [variable]);
    }
    return [...byFrame.entries()];
  }, [snapshot.variables]);

  /** Addresses something currently points at, so the target can be marked. */
  const targets = useMemo(() => {
    const set = new Set<number>();
    for (const variable of snapshot.variables) {
      const target = pointerTarget(variable);
      if (target !== null) set.add(target);
    }
    return set;
  }, [snapshot.variables]);

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <section aria-label="The stack">
        <h4 className="font-mono text-[10px] uppercase tracking-[0.18em] text-void-400">Stack</h4>
        {frames.length === 0 ? (
          <p className="mt-2 text-sm text-void-500">Nothing being watched yet.</p>
        ) : (
          frames.map(([frame, variables]) => (
            <div key={frame} className="mt-2">
              <p className="font-mono text-[10.5px] text-rune-300">{frame}</p>
              <ul className="mt-1 space-y-1.5">
                {groupByAddress(variables).map((group) => (
                  <Cell
                    key={group[0].address}
                    names={group.map((v) => v.name)}
                    type={group.map((v) => v.type).join(' / ')}
                    address={group[0].address}
                    value={group[0].value}
                    tone="stack"
                    highlighted={targets.has(group[0].address)}
                    target={pointerTarget(group[0])}
                  />
                ))}
              </ul>
            </div>
          ))
        )}
      </section>

      <section aria-label="The heap">
        <h4 className="font-mono text-[10px] uppercase tracking-[0.18em] text-void-400">Heap</h4>
        {snapshot.heap.length === 0 ? (
          <p className="mt-2 text-sm text-void-500">Nothing allocated.</p>
        ) : (
          <ul className="mt-2 space-y-1.5">
            {snapshot.heap.map((block) => (
              <Cell
                key={block.address}
                names={[block.label]}
                type={`${block.bytes} bytes`}
                address={block.address}
                value={block.value}
                tone={block.live ? 'heap' : 'dead'}
                highlighted={targets.has(block.address)}
                target={null}
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export function MemoryWalkView({
  missionId,
  walk,
  alreadySolved,
  onSolved,
  onCompile,
}: MemoryWalkViewProps) {
  const { phase, runOnce } = useChallengeRunner(onCompile);

  const [snapshots, setSnapshots] = useState<Snapshot[] | null>(null);
  const [programOutput, setProgramOutput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [quizOpen, setQuizOpen] = useState(false);
  const started = useRef(false);

  const load = useCallback(async () => {
    setError(null);
    const result = await runOnce(instrument(walk.code), '');
    if (!result.ok) {
      setError(
        'The walk\u2019s program could not be built or run in this browser. Reload the page to restart the compiler.',
      );
      return;
    }
    const trace = parseTrace(result.stdout);
    if (trace.snapshots.length === 0) {
      setError('The program ran but reported no snapshots, so there is nothing to step through.');
      return;
    }
    setSnapshots(trace.snapshots);
    setProgramOutput(trace.output.trim());
    setIndex(0);
  }, [runOnce, walk.code]);

  useEffect(() => {
    // The walk is useless without its trace, so it is fetched on arrival
    // rather than behind a button.
    if (started.current) return;
    started.current = true;
    void load();
  }, [load]);

  const snapshot = snapshots?.[index];
  const step = walk.steps[index];
  const isLast = snapshots !== null && index === snapshots.length - 1;

  if (quizOpen) {
    return (
      <div className="flex h-full flex-col gap-3">
        <p className="rounded-md border-l-2 border-rune-500 bg-rune-500/8 px-3 py-2 text-sm text-rune-50">
          You have seen what the program did. Now answer for it — the diagram is still a step
          behind you if you need it.
        </p>
        <ConceptCheck
          key={missionId}
          questions={walk.questions}
          alreadySolved={alreadySolved}
          onSolved={onSolved}
        />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col gap-3">
      <section className="panel-raised px-4 py-3" aria-label={`Memory walk: ${walk.subject}`}>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="text-glow text-2xl text-rune-300" aria-hidden>
            ▦
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-rune-300">
              Memory walk
            </p>
            <h2 className="font-display text-lg text-void-50">{walk.subject}</h2>
            <p className="truncate text-sm text-void-300">
              <Markdown source={walk.premise} inline />
            </p>
          </div>
          {snapshots && (
            <div className="text-right">
              <div className="font-mono text-lg text-plasma-200">
                {index + 1}/{snapshots.length}
              </div>
              <div className="font-mono text-[11px] text-void-500">step</div>
            </div>
          )}
        </div>
      </section>

      {error ? (
        <div className="panel p-6">
          <p className="text-sm text-fault-200">{error}</p>
          <button
            type="button"
            onClick={() => void load()}
            className="mt-3 rounded-md border border-void-600 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-void-200 transition hover:border-plasma-500/60 hover:text-plasma-200"
          >
            Try again
          </button>
        </div>
      ) : !snapshots ? (
        <div className="panel flex flex-col items-start gap-2 p-6">
          <p className="font-mono text-[12px] text-plasma-300">
            <span className="mr-2 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
            {phase === 'booting' || phase === 'warming'
              ? 'Starting the in-browser toolchain'
              : 'Compiling and running the program'}
          </p>
          <p className="max-w-xl text-sm text-void-300">
            Nothing here is drawn from a description. The program is being compiled and run right
            now, and the addresses and values you are about to see are the ones it reports as it
            goes.
          </p>
        </div>
      ) : (
        <div className="grid min-h-0 flex-1 grid-rows-[minmax(12rem,1fr)_minmax(14rem,1fr)] gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:grid-rows-1">
          <section className="panel flex min-h-0 flex-col overflow-hidden" aria-label="The program">
            <header className="flex items-center justify-between border-b border-void-700/60 px-3 py-2">
              <h3 className="font-display text-sm uppercase tracking-[0.18em] text-void-200">
                main.cpp
              </h3>
              <span className="font-mono text-[10.5px] text-void-500">instrumented, read-only</span>
            </header>
            <div className="min-h-0 flex-1 overflow-hidden">
              <CodeEditor
                value={walk.code}
                onChange={() => undefined}
                readOnly
                ariaLabel="The program being walked through"
              />
            </div>
          </section>

          <section className="panel flex min-h-0 flex-col overflow-hidden" aria-label="Memory">
            <header className="border-b border-void-700/60 px-3 py-2">
              <h3 className="font-display text-sm uppercase tracking-[0.18em] text-void-200">
                {snapshot?.label}
              </h3>
            </header>

            <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-3 py-3">
              {snapshot && <Diagram snapshot={snapshot} />}

              {step && (
                <p className="mt-4 border-l-2 border-plasma-500/60 pl-3 text-sm leading-relaxed text-plasma-50">
                  <Markdown source={step.note} inline />
                </p>
              )}

              {isLast && programOutput !== '' && (
                <div className="mt-4 rounded-md border border-void-700 bg-void-950/60 p-2.5">
                  <h4 className="font-mono text-[10px] uppercase tracking-[0.18em] text-void-400">
                    What it printed
                  </h4>
                  <pre className="mt-1.5 whitespace-pre-wrap font-mono text-[12.5px] text-void-50">
                    {programOutput}
                  </pre>
                </div>
              )}
            </div>

            <footer className="flex flex-wrap items-center gap-2 border-t border-void-700/60 px-3 py-2">
              <button
                type="button"
                onClick={() => setIndex((previous) => Math.max(0, previous - 1))}
                disabled={index === 0}
                className="rounded-md border border-void-600 px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-void-300 transition hover:border-plasma-500/60 hover:text-plasma-200 disabled:cursor-not-allowed disabled:opacity-40"
              >
                ← Back
              </button>

              <ol className="flex gap-1.5" aria-hidden>
                {snapshots.map((item, position) => (
                  <li
                    key={item.label}
                    className={`font-mono text-sm ${
                      position === index
                        ? 'text-plasma-300'
                        : position < index
                          ? 'text-rune-400'
                          : 'text-void-600'
                    }`}
                  >
                    {position === index ? '◉' : position < index ? '●' : '○'}
                  </li>
                ))}
              </ol>

              {isLast ? (
                <button
                  type="button"
                  onClick={() => setQuizOpen(true)}
                  className="ml-auto rounded-md bg-rune-500/90 px-4 py-2 font-display text-[12px] uppercase tracking-[0.14em] text-void-950 transition hover:bg-rune-400"
                >
                  Answer for it →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIndex((previous) => previous + 1)}
                  className="ml-auto rounded-md bg-plasma-500/90 px-4 py-2 font-display text-[12px] uppercase tracking-[0.14em] text-void-950 transition hover:bg-plasma-400"
                >
                  Step →
                </button>
              )}
            </footer>
          </section>
        </div>
      )}
    </div>
  );
}
