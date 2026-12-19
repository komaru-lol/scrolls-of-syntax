import { useMemo, useState } from 'react';
import type { ConceptQuestion } from '@/curriculum/types';
import { Markdown } from './Markdown';

export interface ConceptCheckProps {
  questions: ConceptQuestion[];
  /** Already completed in a previous session — answers are revealed, no XP on offer. */
  alreadySolved: boolean;
  onSolved(stats: { attempts: number; hintsUsed: number }): void;
}

type Verdict = 'unanswered' | 'correct' | 'wrong';

function normalise(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, ' ');
}

function isCorrect(question: ConceptQuestion, selection: number[], text: string): boolean {
  switch (question.kind) {
    case 'choice':
      return selection.length === 1 && selection[0] === question.answerIndex;
    case 'multi': {
      const expected = [...(question.answerIndices ?? [])].sort((a, b) => a - b);
      const actual = [...selection].sort((a, b) => a - b);
      return expected.length > 0 && expected.length === actual.length && expected.every((v, i) => v === actual[i]);
    }
    case 'fill':
      return (question.accepted ?? []).some((accepted) => normalise(accepted) === normalise(text));
    default:
      return false;
  }
}

export function ConceptCheck({ questions, alreadySolved, onSolved }: ConceptCheckProps) {
  const [index, setIndex] = useState(0);
  const [selection, setSelection] = useState<number[]>([]);
  const [text, setText] = useState('');
  const [verdict, setVerdict] = useState<Verdict>('unanswered');
  const [attempts, setAttempts] = useState(1);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintOpen, setHintOpen] = useState(false);
  const [finished, setFinished] = useState(false);

  const question = questions[index];
  const isLast = index === questions.length - 1;
  const answered = verdict !== 'unanswered';

  const canSubmit = useMemo(() => {
    if (answered) return false;
    if (question.kind === 'fill') return text.trim().length > 0;
    return selection.length > 0;
  }, [answered, question.kind, selection.length, text]);

  function submit() {
    if (!canSubmit) return;
    const correct = isCorrect(question, selection, text);
    setVerdict(correct ? 'correct' : 'wrong');
    if (!correct) setAttempts((previous) => previous + 1);
  }

  function retry() {
    setVerdict('unanswered');
    setSelection([]);
    setText('');
  }

  function advance() {
    if (isLast) {
      setFinished(true);
      if (!alreadySolved) onSolved({ attempts, hintsUsed });
      return;
    }
    setIndex((previous) => previous + 1);
    setSelection([]);
    setText('');
    setVerdict('unanswered');
    setHintOpen(false);
  }

  function toggleOption(optionIndex: number) {
    if (answered) return;
    setSelection((previous) => {
      if (question.kind === 'multi') {
        return previous.includes(optionIndex)
          ? previous.filter((v) => v !== optionIndex)
          : [...previous, optionIndex];
      }
      return [optionIndex];
    });
  }

  if (finished) {
    return (
      <div className="panel animate-success flex flex-col items-center gap-3 p-8 text-center">
        <div className="text-4xl">✦</div>
        <h3 className="font-display text-xl uppercase tracking-[0.18em] text-vital-200">Scroll decoded</h3>
        <p className="max-w-md text-sm text-void-200">
          {alreadySolved
            ? 'Reviewed. This mission was already recorded as complete.'
            : `All ${questions.length} checks answered. The next mission is unlocked.`}
        </p>
        <button
          type="button"
          onClick={() => {
            setIndex(0);
            setFinished(false);
            setSelection([]);
            setText('');
            setVerdict('unanswered');
          }}
          className="mt-2 rounded border border-void-600 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-void-300 transition hover:border-plasma-500/60 hover:text-plasma-200"
        >
          Review again
        </button>
      </div>
    );
  }

  return (
    <div className="panel flex flex-col gap-4 p-5">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-void-400">
          Check {index + 1} of {questions.length}
        </span>
        <div className="flex gap-1" aria-hidden>
          {questions.map((q, i) => (
            <span
              key={q.id}
              className={`h-1.5 w-6 rounded-full transition ${
                i < index ? 'bg-vital-400' : i === index ? 'bg-plasma-400' : 'bg-void-700'
              }`}
            />
          ))}
        </div>
      </div>

      <div>
        <p className="text-[15px] leading-relaxed text-void-50">
          <Markdown source={question.prompt} inline />
        </p>
        {question.code && (
          <pre className="mt-3 overflow-x-auto rounded-md border border-void-700/60 bg-void-950/70 p-3 font-mono text-[12.5px] text-void-100">
            {question.code}
          </pre>
        )}
        {question.kind === 'multi' && (
          <p className="mt-2 font-mono text-[11px] uppercase tracking-wider text-rune-300">
            Select every correct answer
          </p>
        )}
      </div>

      {question.kind === 'fill' ? (
        <div>
          <input
            type="text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') submit();
            }}
            disabled={answered}
            placeholder="Type your answer"
            aria-label="Your answer"
            className="w-full rounded-md border border-void-600 bg-void-950/70 px-3 py-2 font-mono text-sm text-void-50 outline-none transition placeholder:text-void-500 focus:border-plasma-500/70 disabled:opacity-60"
          />
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {(question.options ?? []).map((option, optionIndex) => {
            const selected = selection.includes(optionIndex);
            const correctOption =
              question.kind === 'multi'
                ? (question.answerIndices ?? []).includes(optionIndex)
                : question.answerIndex === optionIndex;

            let tone = 'border-void-700 bg-void-900/50 hover:border-plasma-500/50';
            if (answered) {
              if (correctOption) tone = 'border-vital-500/70 bg-vital-500/10';
              else if (selected) tone = 'border-fault-500/70 bg-fault-500/10';
              else tone = 'border-void-800 bg-void-900/30 opacity-70';
            } else if (selected) {
              tone = 'border-plasma-400 bg-plasma-500/12';
            }

            return (
              <li key={option}>
                <button
                  type="button"
                  onClick={() => toggleOption(optionIndex)}
                  disabled={answered}
                  aria-pressed={selected}
                  className={`flex w-full items-start gap-3 rounded-md border px-3 py-2.5 text-left text-sm transition ${tone}`}
                >
                  <span className="mt-0.5 font-mono text-[11px] text-void-400">
                    {String.fromCharCode(65 + optionIndex)}
                  </span>
                  <span className="flex-1 text-void-50">
                    <Markdown source={option} inline />
                  </span>
                  {answered && correctOption && <span className="text-vital-300">✓</span>}
                  {answered && !correctOption && selected && <span className="text-fault-300">✕</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {answered && (
        <div
          className={`animate-rise rounded-md border-l-2 px-3 py-2.5 text-sm ${
            verdict === 'correct'
              ? 'border-vital-500 bg-vital-500/8 text-vital-50'
              : 'border-fault-500 bg-fault-500/8 text-fault-50'
          }`}
        >
          <div className="font-display text-[11px] uppercase tracking-[0.18em]">
            {verdict === 'correct' ? 'Correct' : 'Not quite'}
          </div>
          <p className="mt-1 leading-relaxed text-void-50">
            <Markdown source={question.explanation} inline />
          </p>
        </div>
      )}

      {question.hint && !answered && (
        <div>
          {hintOpen ? (
            <p className="rounded-md border-l-2 border-plasma-500 bg-plasma-500/8 px-3 py-2 text-sm text-plasma-100">
              <Markdown source={question.hint} inline />
            </p>
          ) : (
            <button
              type="button"
              onClick={() => {
                setHintOpen(true);
                setHintsUsed((previous) => previous + 1);
              }}
              className="font-mono text-[11px] uppercase tracking-wider text-void-400 transition hover:text-plasma-200"
            >
              Reveal hint (−10% XP)
            </button>
          )}
        </div>
      )}

      <div className="flex items-center justify-between gap-3 border-t border-void-700/50 pt-3">
        <span className="font-mono text-[11px] text-void-500">
          {hintsUsed > 0 && `${hintsUsed} hint${hintsUsed === 1 ? '' : 's'} used`}
        </span>

        <div className="flex gap-2">
          {!answered && (
            <button
              type="button"
              onClick={submit}
              disabled={!canSubmit}
              className="rounded-md bg-plasma-500/90 px-4 py-2 font-display text-[12px] uppercase tracking-[0.14em] text-void-950 transition hover:bg-plasma-400 disabled:cursor-not-allowed disabled:bg-void-700 disabled:text-void-400"
            >
              Submit
            </button>
          )}

          {verdict === 'wrong' && (
            <button
              type="button"
              onClick={retry}
              className="rounded-md border border-void-600 px-4 py-2 font-display text-[12px] uppercase tracking-[0.14em] text-void-200 transition hover:border-plasma-500/60 hover:text-plasma-200"
            >
              Try again
            </button>
          )}

          {verdict === 'correct' && (
            <button
              type="button"
              onClick={advance}
              className="rounded-md bg-vital-500/90 px-4 py-2 font-display text-[12px] uppercase tracking-[0.14em] text-void-950 transition hover:bg-vital-400"
            >
              {isLast ? 'Complete mission' : 'Next check'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
