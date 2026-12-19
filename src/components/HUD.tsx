import { useEffect, useState } from 'react';
import { compiler, type CompilerStatus } from '@/engine/compiler';
import { useGameStore } from '@/state/gameStore';
import { rankFor } from '@/state/progression';
import { TOTAL_MISSION_XP, ALL_MISSIONS } from '@/curriculum';

export interface HUDProps {
  onOpenMap(): void;
  onOpenBadges(): void;
  view: 'map' | 'mission' | 'badges';
}

function CompilerChip() {
  const [status, setStatus] = useState<CompilerStatus>(compiler.getStatus());
  useEffect(() => compiler.subscribe(setStatus), []);

  const busy =
    status.phase === 'booting' ||
    status.phase === 'warming' ||
    status.phase === 'compiling' ||
    status.phase === 'linking' ||
    status.phase === 'running' ||
    status.phase === 'recovering';

  const tone =
    status.phase === 'failed'
      ? 'text-fault-300'
      : status.phase === 'ready'
        ? 'text-vital-300'
        : busy
          ? 'text-plasma-300'
          : 'text-void-400';

  return (
    <span
      className={`hidden items-center gap-1.5 font-mono text-[11px] sm:inline-flex ${tone}`}
      title={status.error ?? status.detail}
    >
      <span className={`h-1.5 w-1.5 rounded-full bg-current ${busy ? 'animate-pulse' : ''}`} />
      {status.detail}
    </span>
  );
}

export function HUD({ onOpenMap, onOpenBadges, view }: HUDProps) {
  const xp = useGameStore((s) => s.xp);
  const crystals = useGameStore((s) => s.crystals);
  const playerName = useGameStore((s) => s.playerName);
  const missions = useGameStore((s) => s.missions);
  const badges = useGameStore((s) => s.badges);

  const rank = rankFor(xp);
  const completed = Object.keys(missions).length;
  const [xpPulse, setXpPulse] = useState(false);
  const [lastXp, setLastXp] = useState(xp);

  useEffect(() => {
    if (xp === lastXp) return;
    setLastXp(xp);
    setXpPulse(true);
    const timer = window.setTimeout(() => setXpPulse(false), 900);
    return () => window.clearTimeout(timer);
  }, [lastXp, xp]);

  return (
    <header className="sticky top-0 z-20 border-b border-void-700/60 bg-void-950/85 backdrop-blur">
      <div className="mx-auto flex max-w-[115rem] flex-wrap items-center gap-x-5 gap-y-2 px-3 py-2.5 sm:px-5">
        <button
          type="button"
          onClick={onOpenMap}
          className="group flex items-center gap-2 text-left"
          aria-label="Scrolls of Syntax — back to the zone map"
        >
          <span className="text-glow text-lg text-plasma-300" aria-hidden>
            ✦
          </span>
          <span className="font-display text-sm uppercase tracking-[0.22em] text-void-100 transition group-hover:text-plasma-200">
            Scrolls of Syntax
          </span>
        </button>

        <CompilerChip />

        <div className="ml-auto flex items-center gap-4 sm:gap-6">
          <div className="min-w-[9rem] sm:min-w-[13rem]">
            <div className="flex items-baseline justify-between gap-2">
              <span className="truncate font-mono text-[11px] uppercase tracking-wider text-rune-300">
                {rank.title}
              </span>
              <span className={`font-mono text-[11px] text-void-300 ${xpPulse ? 'animate-xp text-ember-200' : ''}`}>
                {xp} XP
              </span>
            </div>
            <div
              className="mt-1 h-1.5 overflow-hidden rounded-full bg-void-800"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(rank.progress * 100)}
              aria-label={`Progress to ${rank.nextTitle ?? 'maximum rank'}`}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-plasma-500 to-rune-400 transition-[width] duration-700"
                style={{ width: `${Math.max(2, rank.progress * 100)}%` }}
              />
            </div>
          </div>

          <div className="hidden flex-col items-end md:flex">
            <span className="font-mono text-[11px] text-void-400">
              {completed}/{ALL_MISSIONS.length} missions
            </span>
            <span className="font-mono text-[11px] text-void-500">
              {Math.round((xp / TOTAL_MISSION_XP) * 100)}% of all XP
            </span>
          </div>

          <span className="flex items-center gap-1.5 font-mono text-[12px] text-rune-200" title="Code Crystals">
            <span aria-hidden>◆</span>
            {crystals}
          </span>

          <button
            type="button"
            onClick={onOpenBadges}
            aria-pressed={view === 'badges'}
            className={`rounded border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider transition ${
              view === 'badges'
                ? 'border-plasma-500/70 text-plasma-200'
                : 'border-void-600 text-void-300 hover:border-plasma-500/60 hover:text-plasma-200'
            }`}
          >
            Badges {badges.length > 0 && <span className="text-ember-300">{badges.length}</span>}
          </button>

          <span className="hidden font-mono text-[11px] text-void-500 lg:inline">{playerName}</span>
        </div>
      </div>
    </header>
  );
}
