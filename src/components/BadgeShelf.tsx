import { CURRICULUM, TOTAL_CRYSTALS, ALL_MISSIONS } from '@/curriculum';
import { META_BADGES, useGameStore, zoneProgress } from '@/state/gameStore';
import { rankFor, RANK_TITLES } from '@/state/progression';

export interface BadgeShelfProps {
  onClose(): void;
}

function BadgeTile({
  glyph,
  name,
  description,
  earned,
}: {
  glyph: string;
  name: string;
  description: string;
  earned: boolean;
}) {
  return (
    <li
      className={`panel flex items-start gap-3 px-4 py-3 transition ${
        earned ? 'border-ember-500/30' : 'opacity-55'
      }`}
    >
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-lg ${
          earned ? 'border-ember-500/50 bg-ember-500/10 text-ember-200' : 'border-void-700 text-void-500'
        }`}
        aria-hidden
      >
        {earned ? glyph : '·'}
      </span>
      <div className="min-w-0">
        <h3 className="font-display text-sm uppercase tracking-[0.14em] text-void-50">{name}</h3>
        <p className="mt-0.5 text-sm text-void-300">{description}</p>
        {!earned && (
          <p className="mt-1 font-mono text-[10.5px] uppercase tracking-wider text-void-500">Locked</p>
        )}
      </div>
    </li>
  );
}

export function BadgeShelf({ onClose }: BadgeShelfProps) {
  const xp = useGameStore((s) => s.xp);
  const crystals = useGameStore((s) => s.crystals);
  const badges = useGameStore((s) => s.badges);
  const missions = useGameStore((s) => s.missions);
  const compiles = useGameStore((s) => s.compiles);
  const firstTryWins = useGameStore((s) => s.firstTryWins);
  const startedAt = useGameStore((s) => s.startedAt);
  const resetProgress = useGameStore((s) => s.resetProgress);
  const playerName = useGameStore((s) => s.playerName);
  const setPlayerName = useGameStore((s) => s.setPlayerName);

  const rank = rankFor(xp);
  const completed = Object.keys(missions).length;
  const hintFree = Object.values(missions).filter((m) => m.hintsUsed === 0).length;
  const days = Math.max(1, Math.round((Date.now() - startedAt) / 86_400_000));

  const stats: Array<[string, string]> = [
    ['Rank', `${rank.title} (level ${rank.level} of ${RANK_TITLES.length})`],
    ['Missions', `${completed} of ${ALL_MISSIONS.length}`],
    ['Code Crystals', `${crystals} of ${TOTAL_CRYSTALS}`],
    ['Successful builds', String(compiles)],
    ['First-try solutions', String(firstTryWins)],
    ['Solved without hints', String(hintFree)],
    ['Days since first boot', String(days)],
  ];

  return (
    <div className="mx-auto w-full max-w-5xl px-3 pb-12 sm:px-5">
      <div className="mt-4 flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl text-void-50">Service record</h1>
        <button
          type="button"
          onClick={onClose}
          className="rounded border border-void-600 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-void-300 transition hover:border-plasma-500/60 hover:text-plasma-200"
        >
          ← Map
        </button>
      </div>

      <section className="panel mt-4 px-4 py-3">
        <h2 className="font-display text-sm uppercase tracking-[0.18em] text-void-200">Statistics</h2>
        <dl className="mt-2 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
          {stats.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-3 border-b border-void-800/60 py-1">
              <dt className="font-mono text-[11px] uppercase tracking-wider text-void-400">{label}</dt>
              <dd className="text-sm text-void-50">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <label htmlFor="player-name" className="font-mono text-[11px] uppercase tracking-wider text-void-400">
            Cadet name
          </label>
          <input
            id="player-name"
            value={playerName}
            onChange={(event) => setPlayerName(event.target.value)}
            maxLength={24}
            className="rounded border border-void-600 bg-void-950/70 px-2.5 py-1 font-mono text-sm text-void-50 outline-none focus:border-plasma-500/70"
          />
        </div>
      </section>

      <section className="mt-5">
        <h2 className="font-display text-sm uppercase tracking-[0.18em] text-void-200">Achievements</h2>
        <ul className="mt-2 grid gap-2 sm:grid-cols-2">
          {META_BADGES.map((badge) => (
            <BadgeTile
              key={badge.id}
              glyph={badge.glyph}
              name={badge.name}
              description={badge.description}
              earned={badges.includes(badge.id)}
            />
          ))}
        </ul>
      </section>

      <section className="mt-5">
        <h2 className="font-display text-sm uppercase tracking-[0.18em] text-void-200">Zone badges</h2>
        <ul className="mt-2 grid gap-2 sm:grid-cols-2">
          {CURRICULUM.map((zone) => {
            const progress = zoneProgress(zone.id, missions);
            return (
              <BadgeTile
                key={zone.badge.id}
                glyph={zone.badge.glyph}
                name={zone.badge.name}
                description={`${zone.badge.description} — ${progress.done}/${progress.total} missions`}
                earned={badges.includes(zone.badge.id)}
              />
            );
          })}
        </ul>
      </section>

      <section className="panel mt-6 px-4 py-3">
        <h2 className="font-display text-sm uppercase tracking-[0.18em] text-fault-300">Danger zone</h2>
        <p className="mt-1 text-sm text-void-300">
          Progress is stored in this browser only. Resetting cannot be undone.
        </p>
        <button
          type="button"
          onClick={() => {
            if (window.confirm('Erase all progress, XP, crystals and badges? This cannot be undone.')) {
              resetProgress();
              onClose();
            }
          }}
          className="mt-2 rounded border border-fault-500/50 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-fault-200 transition hover:bg-fault-500/10"
        >
          Reset all progress
        </button>
      </section>
    </div>
  );
}
