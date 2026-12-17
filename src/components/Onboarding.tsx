import { useState } from 'react';
import { useGameStore } from '@/state/gameStore';
import { ALL_MISSIONS, CURRICULUM } from '@/curriculum';

export function Onboarding() {
  const setPlayerName = useGameStore((s) => s.setPlayerName);
  const completeOnboarding = useGameStore((s) => s.completeOnboarding);
  const [name, setName] = useState('');

  function begin() {
    if (name.trim()) setPlayerName(name);
    completeOnboarding();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-void-950/92 p-4 backdrop-blur-sm">
      <div className="panel-raised animate-rise w-full max-w-2xl px-6 py-7 sm:px-9 sm:py-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-plasma-300">
          Archive ship Theseus · year 2187
        </p>

        <h1 className="mt-3 font-display text-3xl text-void-50 sm:text-4xl">
          <span className="text-glow text-plasma-300" aria-hidden>
            ✦
          </span>{' '}
          Scrolls of Syntax
        </h1>

        <div className="mt-5 space-y-3 text-[15px] leading-relaxed text-void-200">
          <p>
            You are a new cadet aboard the <em>Theseus</em>, an archive ship that has catalogued every
            program ever written. Its archivist intelligence, <strong className="text-rune-200">ARCHON</strong>,
            kept the collection whole for four hundred years.
          </p>
          <p>
            Eleven hours ago ARCHON fractured its own source code and scattered the fragments — the{' '}
            <em>Scrolls of Syntax</em> — across the ship&apos;s {CURRICULUM.length} decks. Without them the
            archive is going dark, deck by deck.
          </p>
          <p>
            Each deck holds the knowledge of one chapter of C++. You will read, answer, and above all{' '}
            <strong className="text-plasma-200">write and run real C++</strong> — compiled in this browser, by a
            real clang, with no server anywhere. {ALL_MISSIONS.length} missions stand between you and a
            restored ARCHON.
          </p>
        </div>

        <div className="mt-6">
          <label htmlFor="cadet-name" className="font-mono text-[11px] uppercase tracking-[0.18em] text-void-400">
            Cadet designation
          </label>
          <input
            id="cadet-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') begin();
            }}
            maxLength={24}
            placeholder="Cadet"
            className="mt-1.5 w-full rounded-md border border-void-600 bg-void-950/70 px-3 py-2.5 font-mono text-void-50 outline-none transition placeholder:text-void-500 focus:border-plasma-500/70"
          />
        </div>

        <button
          type="button"
          onClick={begin}
          className="mt-5 w-full rounded-md bg-plasma-500/90 px-5 py-3 font-display text-sm uppercase tracking-[0.2em] text-void-950 transition hover:bg-plasma-400"
        >
          Board the Theseus
        </button>

        <p className="mt-3 text-center font-mono text-[10.5px] text-void-500">
          Progress is saved in this browser. The first compile downloads the toolchain (~110 MB) and takes
          a moment; every one after that is fast.
        </p>
      </div>
    </div>
  );
}
