import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Mission, Zone } from '@/curriculum/types';
import { useGameStore } from '@/state/gameStore';
import type { BossOutcome, DuelOutcome } from '@/state/progression';
import { Markdown } from './Markdown';
import { ConceptCheck } from './ConceptCheck';
import { CodeChallengeView } from './CodeChallengeView';
import { BossFightView } from './BossFightView';
import { PredictionDuelView } from './PredictionDuelView';
import { MemoryWalkView } from './MemoryWalkView';

export interface MissionViewProps {
  zone: Zone;
  mission: Mission;
  /** Navigate back to the zone map. */
  onExit(): void;
  /** The next mission in sequence, if any. */
  nextMissionId: string | null;
  onGoToMission(missionId: string): void;
  onReward(reward: {
    xpAwarded: number;
    leveledUpTo: number | null;
    zoneCompleted: string | null;
    badgesEarned: string[];
    crystalsEarned: number;
  }): void;
}

const KIND_LABEL: Record<Mission['kind'], string> = {
  concept: 'Concept check',
  code: 'Code challenge',
  briefing: 'Briefing',
  boss: 'Boss fight',
  predict: 'Prediction duel',
  memory: 'Memory walk',
};

export function MissionView({
  zone,
  mission,
  onExit,
  nextMissionId,
  onGoToMission,
  onReward,
}: MissionViewProps) {
  const record = useGameStore((s) => s.missions[mission.id]);
  const draft = useGameStore((s) => s.drafts[mission.id]);
  const drafts = useGameStore((s) => s.drafts);
  const saveDraft = useGameStore((s) => s.saveDraft);
  const completeMission = useGameStore((s) => s.completeMission);
  const completeBoss = useGameStore((s) => s.completeBoss);
  const completeDuel = useGameStore((s) => s.completeDuel);
  const registerCompile = useGameStore((s) => s.registerCompile);

  const alreadySolved = Boolean(record);
  const [briefingOpen, setBriefingOpen] = useState(true);

  const initialCode = useMemo(() => {
    if (draft !== undefined) return draft;
    if (record?.code) return record.code;
    return mission.challenge?.starter ?? '';
  }, [draft, mission.challenge?.starter, record?.code]);

  const [code, setCode] = useState(initialCode);

  useEffect(() => {
    setCode(initialCode);
    setBriefingOpen(true);
    // Mission switch: reload the buffer for the new mission.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mission.id]);

  const handleCodeChange = useCallback(
    (next: string) => {
      setCode(next);
      saveDraft(mission.id, next);
    },
    [mission.id, saveDraft],
  );

  const handleSolved = useCallback(
    (stats: { attempts: number; hintsUsed: number }) => {
      const result = completeMission(mission.id, stats);
      if (!result.alreadyComplete) onReward(result);
    },
    [completeMission, mission.id, onReward],
  );

  const handleBossCleared = useCallback(
    (outcome: BossOutcome) => {
      const result = completeBoss(mission.id, outcome);
      if (!result.alreadyComplete) onReward(result);
    },
    [completeBoss, mission.id, onReward],
  );

  const handleDuelFinished = useCallback(
    (outcome: DuelOutcome) => {
      const result = completeDuel(mission.id, outcome);
      if (!result.alreadyComplete) onReward(result);
    },
    [completeDuel, mission.id, onReward],
  );

  const handleBriefingComplete = useCallback(() => {
    const result = completeMission(mission.id, { attempts: 1, hintsUsed: 0 });
    if (!result.alreadyComplete) onReward(result);
  }, [completeMission, mission.id, onReward]);

  return (
    <div className="mx-auto flex h-full w-full max-w-[115rem] flex-col gap-3 px-3 pb-3 sm:px-5">
      <header className="panel flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <button
          type="button"
          onClick={onExit}
          className="rounded border border-void-600 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-void-300 transition hover:border-plasma-500/60 hover:text-plasma-200"
        >
          ← Map
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2 font-mono text-[11px] uppercase tracking-[0.16em] text-void-400">
            <span className="text-plasma-300">{zone.codename}</span>
            <span aria-hidden>·</span>
            <span>{zone.chapter}</span>
            <span aria-hidden>·</span>
            <span>{KIND_LABEL[mission.kind]}</span>
          </div>
          <h1 className="truncate font-display text-xl text-void-50 sm:text-2xl">{mission.title}</h1>
          <p className="truncate font-mono text-[11px] text-void-500">{mission.lesson}</p>
        </div>

        <div className="flex items-center gap-3">
          {alreadySolved && (
            <span className="rounded-full border border-vital-500/40 px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wider text-vital-300">
              complete
            </span>
          )}
          <span className="font-mono text-[12px] text-ember-300">+{mission.xp} XP</span>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        <aside className="panel flex min-h-0 flex-col overflow-hidden">
          <button
            type="button"
            onClick={() => setBriefingOpen((previous) => !previous)}
            className="flex items-center justify-between border-b border-void-700/60 px-4 py-2.5 text-left lg:cursor-default"
            aria-expanded={briefingOpen}
          >
            <h2 className="font-display text-sm uppercase tracking-[0.18em] text-void-200">Briefing</h2>
            <span className="font-mono text-[11px] text-void-500 lg:hidden">
              {briefingOpen ? 'hide' : 'show'}
            </span>
          </button>

          {briefingOpen && (
            <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-4 py-3">
              <p className="mb-3 border-l-2 border-plasma-500/60 pl-3 text-sm italic text-plasma-100">
                <Markdown source={mission.tagline} inline />
              </p>

              {mission.objectives && mission.objectives.length > 0 && (
                <div className="mb-4 rounded-md border border-void-700/60 bg-void-900/40 px-3 py-2">
                  <h3 className="font-mono text-[10px] uppercase tracking-[0.18em] text-void-400">
                    You will be able to
                  </h3>
                  <ul className="mt-1.5 space-y-1">
                    {mission.objectives.map((objective) => (
                      <li key={objective} className="flex gap-2 text-sm text-void-100">
                        <span className="text-rune-400" aria-hidden>
                          ▸
                        </span>
                        <span>
                          <Markdown source={objective} inline />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <Markdown source={mission.briefing} />
            </div>
          )}
        </aside>

        <main className="min-h-0 overflow-y-auto lg:overflow-visible">
          {mission.kind === 'code' && mission.challenge ? (
            <CodeChallengeView
              missionId={mission.id}
              challenge={mission.challenge}
              code={code}
              onCodeChange={handleCodeChange}
              alreadySolved={alreadySolved}
              onSolved={handleSolved}
              onCompile={registerCompile}
            />
          ) : mission.kind === 'boss' && mission.boss ? (
            <BossFightView
              key={mission.id}
              missionId={mission.id}
              boss={mission.boss}
              alreadyCleared={alreadySolved}
              onCleared={handleBossCleared}
              onCompile={registerCompile}
              drafts={drafts}
              onSaveDraft={saveDraft}
            />
          ) : mission.kind === 'predict' && mission.duel ? (
            <PredictionDuelView
              key={mission.id}
              duel={mission.duel}
              alreadySolved={alreadySolved}
              onFinished={handleDuelFinished}
              onCompile={registerCompile}
            />
          ) : mission.kind === 'memory' && mission.walk ? (
            <MemoryWalkView
              key={mission.id}
              missionId={mission.id}
              walk={mission.walk}
              alreadySolved={alreadySolved}
              onSolved={handleSolved}
              onCompile={registerCompile}
            />
          ) : mission.kind === 'concept' && mission.questions ? (
            <ConceptCheck
              key={mission.id}
              questions={mission.questions}
              alreadySolved={alreadySolved}
              onSolved={handleSolved}
            />
          ) : (
            <div className="panel flex flex-col items-start gap-4 p-6">
              <p className="text-sm text-void-200">
                This is a narrative beat — read the briefing, then log it to continue.
              </p>
              <button
                type="button"
                onClick={handleBriefingComplete}
                disabled={alreadySolved}
                className="rounded-md bg-plasma-500/90 px-4 py-2 font-display text-[12px] uppercase tracking-[0.14em] text-void-950 transition hover:bg-plasma-400 disabled:bg-void-700 disabled:text-void-400"
              >
                {alreadySolved ? 'Logged' : 'Log briefing'}
              </button>
            </div>
          )}
        </main>
      </div>

      {alreadySolved && nextMissionId && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => onGoToMission(nextMissionId)}
            className="rounded-md bg-vital-500/90 px-5 py-2.5 font-display text-[12px] uppercase tracking-[0.14em] text-void-950 transition hover:bg-vital-400"
          >
            Next mission →
          </button>
        </div>
      )}
    </div>
  );
}
