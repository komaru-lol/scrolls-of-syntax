import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { CURRICULUM, missionIndex, zoneIndex, type ZoneId } from '@/curriculum';
import { awardFor, rankFor } from './progression';

export interface MissionRecord {
  completedAt: number;
  attempts: number;
  hintsUsed: number;
  xpAwarded: number;
  /** Last code the player submitted, so a solved challenge reopens as they left it. */
  code?: string;
}

export interface GameState {
  /** Schema version — bumped when the persisted shape changes. */
  version: number;
  playerName: string;
  xp: number;
  crystals: number;
  /** missionId → record. Presence means "completed". */
  missions: Record<string, MissionRecord>;
  /** Work-in-progress editor buffers, missionId → source. */
  drafts: Record<string, string>;
  badges: string[];
  /** Zones whose intro cinematic has been seen. */
  seenIntros: string[];
  startedAt: number;
  lastPlayedAt: number;
  /** Total successful compiles, for the "Clean Build" style badges. */
  compiles: number;
  firstTryWins: number;
  hasOnboarded: boolean;
}

export interface GameActions {
  setPlayerName(name: string): void;
  completeMission(missionId: string, opts: { attempts: number; hintsUsed: number }): CompletionResult;
  saveDraft(missionId: string, code: string): void;
  clearDraft(missionId: string): void;
  markIntroSeen(zoneId: string): void;
  registerCompile(success: boolean): void;
  completeOnboarding(): void;
  resetProgress(): void;
  importSave(json: string): boolean;
}

export interface CompletionResult {
  xpAwarded: number;
  alreadyComplete: boolean;
  leveledUpTo: number | null;
  zoneCompleted: string | null;
  badgesEarned: string[];
  crystalsEarned: number;
}

const INITIAL: GameState = {
  version: 1,
  playerName: 'Cadet',
  xp: 0,
  crystals: 0,
  missions: {},
  drafts: {},
  badges: [],
  seenIntros: [],
  startedAt: Date.now(),
  lastPlayedAt: Date.now(),
  compiles: 0,
  firstTryWins: 0,
  hasOnboarded: false,
};

/** Achievement badges that are not simply "finished a zone". */
export const META_BADGES = [
  {
    id: 'first-light',
    name: 'First Light',
    glyph: '✦',
    description: 'Compiled and ran your first C++ program.',
    earned: (s: GameState) => s.compiles >= 1,
  },
  {
    id: 'clean-build',
    name: 'Clean Build',
    glyph: '◇',
    description: 'Solved 10 code challenges on the first attempt.',
    earned: (s: GameState) => s.firstTryWins >= 10,
  },
  {
    id: 'relentless',
    name: 'Relentless',
    glyph: '⟳',
    description: 'Completed 25 missions.',
    earned: (s: GameState) => Object.keys(s.missions).length >= 25,
  },
  {
    id: 'archivist',
    name: 'Archivist',
    glyph: '❖',
    description: 'Completed 75 missions.',
    earned: (s: GameState) => Object.keys(s.missions).length >= 75,
  },
  {
    id: 'unaided',
    name: 'Unaided',
    glyph: '◉',
    description: 'Completed 20 missions without opening a single hint.',
    earned: (s: GameState) =>
      Object.values(s.missions).filter((m) => m.hintsUsed === 0).length >= 20,
  },
] as const;

export const useGameStore = create<GameState & GameActions>()(
  persist(
    (set, get) => ({
      ...INITIAL,

      setPlayerName: (name) =>
        set({ playerName: name.trim().slice(0, 24) || 'Cadet', lastPlayedAt: Date.now() }),

      saveDraft: (missionId, code) =>
        set((s) => ({ drafts: { ...s.drafts, [missionId]: code }, lastPlayedAt: Date.now() })),

      clearDraft: (missionId) =>
        set((s) => {
          const drafts = { ...s.drafts };
          delete drafts[missionId];
          return { drafts };
        }),

      markIntroSeen: (zoneId) =>
        set((s) => (s.seenIntros.includes(zoneId) ? s : { seenIntros: [...s.seenIntros, zoneId] })),

      registerCompile: (success) =>
        set((s) => (success ? { compiles: s.compiles + 1 } : {})),

      completeOnboarding: () => set({ hasOnboarded: true }),

      completeMission: (missionId, opts) => {
        const state = get();
        const mission = missionIndex.get(missionId);
        if (!mission) {
          return {
            xpAwarded: 0,
            alreadyComplete: false,
            leveledUpTo: null,
            zoneCompleted: null,
            badgesEarned: [],
            crystalsEarned: 0,
          };
        }

        if (state.missions[missionId]) {
          return {
            xpAwarded: 0,
            alreadyComplete: true,
            leveledUpTo: null,
            zoneCompleted: null,
            badgesEarned: [],
            crystalsEarned: 0,
          };
        }

        const xpAwarded = awardFor(mission.xp, opts);
        const levelBefore = rankFor(state.xp).level;
        const nextMissions: Record<string, MissionRecord> = {
          ...state.missions,
          [missionId]: {
            completedAt: Date.now(),
            attempts: opts.attempts,
            hintsUsed: opts.hintsUsed,
            xpAwarded,
            code: state.drafts[missionId],
          },
        };

        const zone = CURRICULUM.find((z) => z.missions.some((m) => m.id === missionId));
        const zoneCompleted =
          zone && zone.missions.every((m) => nextMissions[m.id]) ? zone.id : null;

        const crystalsEarned = zoneCompleted ? (zone?.crystals ?? 0) : 0;
        const firstTryWins =
          state.firstTryWins + (opts.attempts <= 1 && mission.kind === 'code' ? 1 : 0);

        const draft: GameState = {
          ...state,
          missions: nextMissions,
          xp: state.xp + xpAwarded,
          crystals: state.crystals + crystalsEarned,
          firstTryWins,
        };

        const badgesEarned: string[] = [];
        if (zoneCompleted && zone && !state.badges.includes(zone.badge.id)) {
          badgesEarned.push(zone.badge.id);
        }
        for (const badge of META_BADGES) {
          if (!state.badges.includes(badge.id) && badge.earned(draft)) badgesEarned.push(badge.id);
        }

        const levelAfter = rankFor(draft.xp).level;

        set({
          missions: nextMissions,
          xp: draft.xp,
          crystals: draft.crystals,
          firstTryWins,
          badges: badgesEarned.length ? [...state.badges, ...badgesEarned] : state.badges,
          lastPlayedAt: Date.now(),
        });

        return {
          xpAwarded,
          alreadyComplete: false,
          leveledUpTo: levelAfter > levelBefore ? levelAfter : null,
          zoneCompleted,
          badgesEarned,
          crystalsEarned,
        };
      },

      resetProgress: () => set({ ...INITIAL, startedAt: Date.now(), hasOnboarded: true }),

      importSave: (json) => {
        try {
          const parsed: unknown = JSON.parse(json);
          if (typeof parsed !== 'object' || parsed === null) return false;
          const candidate = parsed as Partial<GameState>;
          if (typeof candidate.xp !== 'number' || typeof candidate.missions !== 'object') {
            return false;
          }
          set({ ...INITIAL, ...candidate, version: INITIAL.version, lastPlayedAt: Date.now() });
          return true;
        } catch {
          return false;
        }
      },
    }),
    {
      name: 'scrolls-of-syntax:save-v1',
      storage: createJSONStorage(() => localStorage),
      version: 1,
      partialize: (s) => {
        const { ...rest } = s;
        return rest;
      },
    },
  ),
);

/* ------------------------------------------------------------------ */
/* Derived selectors                                                    */
/* ------------------------------------------------------------------ */

/** A zone is unlocked once the previous zone is at least 70% complete. */
export function zoneUnlockState(missions: Record<string, MissionRecord>) {
  const unlocked = new Set<ZoneId>();
  let previousRatio = 1;
  for (const zone of CURRICULUM) {
    if (previousRatio >= 0.7) unlocked.add(zone.id as ZoneId);
    const done = zone.missions.filter((m) => missions[m.id]).length;
    previousRatio = zone.missions.length === 0 ? 1 : done / zone.missions.length;
  }
  return unlocked;
}

/** Within a zone, missions unlock in order: mission N needs mission N-1 done. */
export function missionUnlocked(
  zoneId: string,
  missionId: string,
  missions: Record<string, MissionRecord>,
): boolean {
  const zone = zoneIndex.get(zoneId);
  if (!zone) return false;
  const i = zone.missions.findIndex((m) => m.id === missionId);
  if (i <= 0) return true;
  return Boolean(missions[zone.missions[i - 1].id]);
}

export function zoneProgress(zoneId: string, missions: Record<string, MissionRecord>) {
  const zone = zoneIndex.get(zoneId);
  if (!zone) return { done: 0, total: 0, ratio: 0 };
  const done = zone.missions.filter((m) => missions[m.id]).length;
  return { done, total: zone.missions.length, ratio: done / zone.missions.length };
}

/** The next mission the player should tackle, for the "Continue" button. */
export function nextMission(missions: Record<string, MissionRecord>) {
  const unlocked = zoneUnlockState(missions);
  for (const zone of CURRICULUM) {
    if (!unlocked.has(zone.id as ZoneId)) continue;
    for (const mission of zone.missions) {
      if (!missions[mission.id] && missionUnlocked(zone.id, mission.id, missions)) {
        return { zone, mission };
      }
    }
  }
  return null;
}
