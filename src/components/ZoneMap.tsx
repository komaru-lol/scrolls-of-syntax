import { useMemo, useState } from 'react';
import { CURRICULUM, type ZoneId } from '@/curriculum';
import type { Mission, Zone } from '@/curriculum/types';
import { Markdown } from './Markdown';
import {
  missionUnlocked,
  nextMission,
  useGameStore,
  zoneProgress,
  zoneUnlockState,
  type MissionRecord,
} from '@/state/gameStore';

export interface ZoneMapProps {
  onOpenMission(zoneId: string, missionId: string): void;
}

const KIND_GLYPH: Record<Mission['kind'], string> = {
  concept: '◈',
  code: '⌘',
  briefing: '✉',
  boss: '✸',
  predict: '◐',
  memory: '▦',
};

const KIND_TITLE: Record<Mission['kind'], string> = {
  concept: 'Concept check',
  code: 'Code challenge',
  briefing: 'Briefing',
  boss: 'Boss fight — timed, with hull integrity',
  predict: 'Prediction duel — guess the output, then watch it run',
  memory: 'Memory walk — step through the stack and heap as it runs',
};

function ProgressRing({ ratio, locked }: { ratio: number; locked: boolean }) {
  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - ratio);

  return (
    <svg viewBox="0 0 40 40" className="h-11 w-11 shrink-0 -rotate-90" aria-hidden>
      <circle cx="20" cy="20" r={radius} fill="none" stroke="currentColor" strokeWidth="3" className="text-void-700" />
      {!locked && (
        <circle
          cx="20"
          cy="20"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={ratio >= 1 ? 'text-vital-400' : 'text-plasma-400'}
          style={{ transition: 'stroke-dashoffset 600ms ease' }}
        />
      )}
    </svg>
  );
}

function MissionRow({
  zone,
  mission,
  missions,
  onOpen,
}: {
  zone: Zone;
  mission: Mission;
  missions: Record<string, MissionRecord>;
  onOpen(): void;
}) {
  const done = Boolean(missions[mission.id]);
  const unlocked = missionUnlocked(zone.id, mission.id, missions);
  const isBoss = mission.kind === 'boss';

  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        disabled={!unlocked}
        className={`flex w-full items-center gap-3 rounded-md border px-3 py-2 text-left transition ${
          done
            ? 'border-vital-500/30 bg-vital-500/6 hover:border-vital-400/60'
            : !unlocked
              ? 'cursor-not-allowed border-void-800/70 bg-void-900/20 opacity-55'
              : isBoss
                ? 'border-fault-600/50 bg-fault-500/8 hover:border-fault-400/70'
                : 'border-void-700 bg-void-900/40 hover:border-plasma-500/60'
        }`}
        title={unlocked ? KIND_TITLE[mission.kind] : 'Complete the previous mission to unlock'}
      >
        <span
          className={`font-mono text-sm ${
            done
              ? 'text-vital-300'
              : !unlocked
                ? 'text-void-500'
                : isBoss
                  ? 'text-fault-300'
                  : 'text-plasma-300'
          }`}
          aria-hidden
        >
          {done ? '✓' : unlocked ? KIND_GLYPH[mission.kind] : '🔒'}
        </span>

        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate text-sm text-void-50">{mission.title}</span>
            {isBoss && unlocked && (
              <span className="shrink-0 rounded-full border border-fault-600/60 px-1.5 font-mono text-[9.5px] uppercase tracking-wider text-fault-300">
                boss
              </span>
            )}
          </span>
          <span className="block truncate font-mono text-[10.5px] text-void-500">{mission.lesson}</span>
        </span>

        <span className="shrink-0 font-mono text-[11px] text-ember-300/80">{mission.xp}</span>
      </button>
    </li>
  );
}

function ZoneCard({
  zone,
  index,
  unlocked,
  missions,
  expanded,
  onToggle,
  onOpenMission,
}: {
  zone: Zone;
  index: number;
  unlocked: boolean;
  missions: Record<string, MissionRecord>;
  expanded: boolean;
  onToggle(): void;
  onOpenMission(missionId: string): void;
}) {
  const progress = zoneProgress(zone.id, missions);
  const complete = progress.ratio >= 1;

  return (
    <section
      className={`panel overflow-hidden transition ${
        unlocked ? '' : 'opacity-60'
      } ${complete ? 'border-vital-500/30' : ''}`}
    >
      <button
        type="button"
        onClick={onToggle}
        disabled={!unlocked}
        aria-expanded={expanded}
        className="flex w-full items-start gap-3 px-4 py-3 text-left disabled:cursor-not-allowed"
      >
        <ProgressRing ratio={progress.ratio} locked={!unlocked} />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-void-500">
            <span className="text-rune-300">Zone {String(index).padStart(2, '0')}</span>
            <span aria-hidden>·</span>
            <span>{zone.chapter}</span>
          </div>

          <h2 className="font-display text-lg text-void-50">
            {unlocked ? zone.codename : 'Sealed deck'}
          </h2>

          <p className="mt-0.5 line-clamp-2 text-sm text-void-300">
            {unlocked ? zone.chapterTitle : 'Reach 70% of the previous zone to break the seal.'}
          </p>
        </div>

        <div className="shrink-0 text-right">
          <div className="font-mono text-[11px] text-void-400">
            {progress.done}/{progress.total}
          </div>
          <div className="mt-0.5 font-mono text-[11px] text-rune-300" title="Code Crystals awarded">
            ◆ {zone.crystals}
          </div>
          {complete && (
            <div className="mt-0.5 text-sm text-vital-300" title={zone.badge.name} aria-hidden>
              {zone.badge.glyph}
            </div>
          )}
        </div>
      </button>

      {expanded && unlocked && (
        <div className="border-t border-void-700/60 px-4 py-3">
          <p className="mb-3 border-l-2 border-plasma-500/50 pl-3 text-sm italic text-plasma-100/90">
            <Markdown source={zone.story} inline />
          </p>
          <p className="mb-3 text-sm text-void-300">
            <Markdown source={zone.summary} inline />
          </p>

          <ul className="space-y-1.5">
            {zone.missions.map((mission) => (
              <MissionRow
                key={mission.id}
                zone={zone}
                mission={mission}
                missions={missions}
                onOpen={() => onOpenMission(mission.id)}
              />
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export function ZoneMap({ onOpenMission }: ZoneMapProps) {
  const missions = useGameStore((s) => s.missions);
  const playerName = useGameStore((s) => s.playerName);

  const unlockedZones = useMemo(() => zoneUnlockState(missions), [missions]);
  const next = useMemo(() => nextMission(missions), [missions]);
  const [expanded, setExpanded] = useState<string | null>(next?.zone.id ?? CURRICULUM[0].id);

  return (
    <div className="mx-auto w-full max-w-5xl px-3 pb-12 sm:px-5">
      <section className="panel-raised mt-4 overflow-hidden">
        <div className="relative px-5 py-6 sm:px-7 sm:py-8">
          <div className="animate-scan pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-plasma-400/70 to-transparent" />

          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-plasma-300">
            Archive ship Theseus · ARCHON recovery log
          </p>

          <h1 className="mt-2 font-display text-2xl text-void-50 sm:text-3xl">
            Welcome back, {playerName}.
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-void-200">
            ARCHON, the ship&apos;s archivist intelligence, fractured its own source and scattered the
            fragments — the <em>Scrolls of Syntax</em> — across {CURRICULUM.length} decks. Each deck teaches one chapter of
            C++. Recover them in order and the archive sails again.
          </p>

          {next && (
            <button
              type="button"
              onClick={() => onOpenMission(next.zone.id, next.mission.id)}
              className="mt-5 rounded-md bg-plasma-500/90 px-5 py-2.5 font-display text-[12px] uppercase tracking-[0.16em] text-void-950 transition hover:bg-plasma-400"
            >
              Continue → {next.mission.title}
            </button>
          )}

          {!next && (
            <p className="mt-5 font-display text-sm uppercase tracking-[0.16em] text-vital-300">
              Every scroll recovered. ARCHON is whole.
            </p>
          )}
        </div>
      </section>

      <div className="mt-5 space-y-3">
        {CURRICULUM.map((zone, index) => (
          <ZoneCard
            key={zone.id}
            zone={zone}
            index={index}
            unlocked={unlockedZones.has(zone.id as ZoneId)}
            missions={missions}
            expanded={expanded === zone.id}
            onToggle={() => setExpanded((previous) => (previous === zone.id ? null : zone.id))}
            onOpenMission={(missionId) => onOpenMission(zone.id, missionId)}
          />
        ))}
      </div>
    </div>
  );
}
