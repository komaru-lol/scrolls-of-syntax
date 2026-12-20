import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { CURRICULUM, missionIndex, zoneIndex, type ZoneId } from '@/curriculum';
import {
  awardFor,
  bossAward,
  comboMultiplierFor,
  duelAward,
  extendsStreak,
  rankFor,
  type BossAward,
  type BossOutcome,
  type DuelAward,
  type DuelOutcome,
} from './progression';

export interface MissionRecord {
  completedAt: number;
  attempts: number;
  hintsUsed: number;
  xpAwarded: number;
  /** Last code the player submitted, so a solved challenge reopens as they left it. */
  code?: string;
}

/** What a cleared boss fight is worth remembering. */
export interface BossRecord {
  clearedAt: number;
  /** Hull left at the kill. */
  hull: number;
  hullMax: number;
  /** Seconds the clear took, across restarts. */
  seconds: number;
  parSeconds: number;
  restarts: number;
  xpAwarded: number;
  flawless: boolean;
  underPar: boolean;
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
  /** Consecutive clean clears — first submission, no hints. Drives the combo. */
  streak: number;
  /** The longest streak ever reached, for the shelf. */
  bestStreak: number;
  /** missionId → how the boss fight went. Presence means "cleared". */
  bossRecords: Record<string, BossRecord>;
  /** Prediction duels swept with no hints. */
  perfectDuels: number;
}

export interface GameActions {
  setPlayerName(name: string): void;
  completeMission(missionId: string, opts: { attempts: number; hintsUsed: number }): CompletionResult;
  saveDraft(missionId: string, code: string): void;
  clearDraft(missionId: string): void;
  markIntroSeen(zoneId: string): void;
  registerCompile(success: boolean): void;
  completeBoss(missionId: string, outcome: BossOutcome): BossCompletionResult;
  completeDuel(missionId: string, outcome: DuelOutcome): DuelCompletionResult;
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
  /** The streak after this completion, and the multiplier it applied. */
  streak?: number;
  comboMultiplier?: number;
}

export interface BossCompletionResult extends CompletionResult {
  award: BossAward | null;
}

export interface DuelCompletionResult extends CompletionResult {
  duel: DuelAward | null;
}

const INITIAL: GameState = {
  version: 3,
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
  streak: 0,
  bestStreak: 0,
  bossRecords: {},
  perfectDuels: 0,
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
    id: 'unbroken',
    name: 'Unbroken',
    glyph: '⟡',
    description: 'Cleared 10 missions in a row on the first try, with no hints.',
    earned: (s: GameState) => s.bestStreak >= 10,
  },
  {
    id: 'boss-slayer',
    name: 'Sentinel Breaker',
    glyph: '⚔',
    description: 'Cleared your first boss fight.',
    earned: (s: GameState) => Object.keys(s.bossRecords).length >= 1,
  },
  {
    id: 'untouched',
    name: 'Untouched',
    glyph: '⛨',
    description: 'Cleared a boss fight without losing a single point of hull.',
    earned: (s: GameState) => Object.values(s.bossRecords).some((b) => b.flawless),
  },
  {
    id: 'inside-par',
    name: 'Inside Par',
    glyph: '⧗',
    description: 'Cleared a boss fight inside its target time.',
    earned: (s: GameState) => Object.values(s.bossRecords).some((b) => b.underPar),
  },
  {
    id: 'oracle',
    name: 'Oracle',
    glyph: '◐',
    description: 'Predicted every program in a duel correctly, with no hints.',
    earned: (s: GameState) => s.perfectDuels >= 1,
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


/* ------------------------------------------------------------------ */
/* Completion bookkeeping                                               */
/* ------------------------------------------------------------------ */

const NOTHING: CompletionResult = {
  xpAwarded: 0,
  alreadyComplete: false,
  leveledUpTo: null,
  zoneCompleted: null,
  badgesEarned: [],
  crystalsEarned: 0,
};

const MISSING_MISSION: CompletionResult = NOTHING;
const ALREADY_COMPLETE: CompletionResult = { ...NOTHING, alreadyComplete: true };

/**
 * Everything that happens once a mission — ordinary or boss — is recorded: XP,
 * zone completion, crystals, badges and the rank check. Pure, so both actions
 * share it and the tests can drive it directly.
 */
export function resolveCompletion(
  state: GameState,
  missionId: string,
  record: MissionRecord,
  extra: {
    streak: number;
    firstTryWins: number;
    bossRecords?: Record<string, BossRecord>;
    perfectDuels?: number;
  },
): { patch: Partial<GameState>; result: CompletionResult } {
  const missions: Record<string, MissionRecord> = { ...state.missions, [missionId]: record };

  const zone = CURRICULUM.find((z) => z.missions.some((m) => m.id === missionId));
  const zoneCompleted = zone && zone.missions.every((m) => missions[m.id]) ? zone.id : null;
  const crystalsEarned = zoneCompleted ? (zone?.crystals ?? 0) : 0;

  const draft: GameState = {
    ...state,
    missions,
    xp: state.xp + record.xpAwarded,
    crystals: state.crystals + crystalsEarned,
    firstTryWins: extra.firstTryWins,
    streak: extra.streak,
    bestStreak: Math.max(state.bestStreak, extra.streak),
    bossRecords: extra.bossRecords ?? state.bossRecords,
    perfectDuels: extra.perfectDuels ?? state.perfectDuels,
  };

  const badgesEarned: string[] = [];
  if (zoneCompleted && zone && !state.badges.includes(zone.badge.id)) {
    badgesEarned.push(zone.badge.id);
  }
  for (const badge of META_BADGES) {
    if (!state.badges.includes(badge.id) && badge.earned(draft)) badgesEarned.push(badge.id);
  }

  const levelBefore = rankFor(state.xp).level;
  const levelAfter = rankFor(draft.xp).level;

  return {
    patch: {
      missions,
      xp: draft.xp,
      crystals: draft.crystals,
      firstTryWins: draft.firstTryWins,
      streak: draft.streak,
      bestStreak: draft.bestStreak,
      bossRecords: draft.bossRecords,
      perfectDuels: draft.perfectDuels,
      badges: badgesEarned.length ? [...state.badges, ...badgesEarned] : state.badges,
      lastPlayedAt: Date.now(),
    },
    result: {
      xpAwarded: record.xpAwarded,
      alreadyComplete: false,
      leveledUpTo: levelAfter > levelBefore ? levelAfter : null,
      zoneCompleted,
      badgesEarned,
      crystalsEarned,
    },
  };
}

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

      completeDuel: (missionId, outcome) => {
        const state = get();
        const mission = missionIndex.get(missionId);
        if (!mission?.duel) return { ...MISSING_MISSION, duel: null };
        if (state.missions[missionId]) return { ...ALREADY_COMPLETE, duel: null };

        const duel = duelAward(mission.xp, outcome);
        // Only a clean sweep extends a streak. A missed prediction does not
        // break one, though: the duel exists to be got wrong.
        const streak = duel.perfect ? state.streak + 1 : state.streak;
        const comboMultiplier = comboMultiplierFor(streak);
        const xpAwarded = Math.round(duel.xp * comboMultiplier);

        const record: MissionRecord = {
          completedAt: Date.now(),
          attempts: Math.max(1, outcome.rounds - outcome.hits + 1),
          hintsUsed: outcome.hintsUsed,
          xpAwarded,
        };

        const { patch, result } = resolveCompletion(state, missionId, record, {
          streak,
          firstTryWins: state.firstTryWins,
          perfectDuels: state.perfectDuels + (duel.perfect ? 1 : 0),
        });
        set(patch);

        return { ...result, duel, streak, comboMultiplier };
      },

      completeOnboarding: () => set({ hasOnboarded: true }),

      completeMission: (missionId, opts) => {
        const state = get();
        const mission = missionIndex.get(missionId);
        if (!mission) return MISSING_MISSION;
        if (state.missions[missionId]) return ALREADY_COMPLETE;

        const clean = extendsStreak(opts);
        const streak = clean ? state.streak + 1 : 0;
        // The multiplier in force is the one the streak had *before* this
        // mission, plus this mission if it was clean — so the third clean clear
        // in a row is itself paid at the new rate.
        const comboMultiplier = comboMultiplierFor(streak);
        const xpAwarded = Math.round(awardFor(mission.xp, opts) * comboMultiplier);

        const record: MissionRecord = {
          completedAt: Date.now(),
          attempts: opts.attempts,
          hintsUsed: opts.hintsUsed,
          xpAwarded,
          code: state.drafts[missionId],
        };

        const { patch, result } = resolveCompletion(state, missionId, record, {
          streak,
          firstTryWins:
            state.firstTryWins + (opts.attempts <= 1 && mission.kind === 'code' ? 1 : 0),
        });
        set(patch);

        return { ...result, streak, comboMultiplier };
      },

      completeBoss: (missionId, outcome) => {
        const state = get();
        const mission = missionIndex.get(missionId);
        if (!mission?.boss) return { ...MISSING_MISSION, award: null };
        if (state.missions[missionId]) return { ...ALREADY_COMPLETE, award: null };

        const award = bossAward(mission.xp, outcome);
        // A boss clear extends the streak only when it was flawless, and never
        // breaks one: surviving a hard fight should not cost a good run.
        const streak = award.flawless ? state.streak + 1 : state.streak;
        const comboMultiplier = comboMultiplierFor(streak);
        const xpAwarded = Math.round(award.xp * comboMultiplier);

        const record: MissionRecord = {
          completedAt: Date.now(),
          attempts: outcome.restarts + 1,
          hintsUsed: Math.max(0, outcome.hullMax - outcome.hull),
          xpAwarded,
          code: state.drafts[missionId],
        };

        const bossRecord: BossRecord = {
          clearedAt: Date.now(),
          hull: outcome.hull,
          hullMax: outcome.hullMax,
          seconds: Math.round(outcome.elapsedSeconds),
          parSeconds: outcome.parSeconds,
          restarts: outcome.restarts,
          xpAwarded,
          flawless: award.flawless,
          underPar: award.underPar,
        };

        const { patch, result } = resolveCompletion(state, missionId, record, {
          streak,
          firstTryWins: state.firstTryWins,
          bossRecords: { ...state.bossRecords, [missionId]: bossRecord },
        });
        set(patch);

        return { ...result, award, streak, comboMultiplier };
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
      version: 3,
      /**
       * v1 saves predate streaks and boss fights, v2 saves predate prediction
       * duels. None of it is derivable from the older shapes, so the new
       * counters start at zero — existing progress, XP, badges and crystals are
       * untouched either way.
       */
      migrate: (persisted, from) => {
        const save = (persisted ?? {}) as Partial<GameState>;
        return {
          ...save,
          version: 3,
          streak: from >= 2 ? (save.streak ?? 0) : 0,
          bestStreak: from >= 2 ? (save.bestStreak ?? 0) : 0,
          bossRecords: from >= 2 ? (save.bossRecords ?? {}) : {},
          perfectDuels: save.perfectDuels ?? 0,
        } as GameState & GameActions;
      },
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
