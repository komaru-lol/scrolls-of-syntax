import { beforeEach, describe, expect, it } from 'vitest';
import { CURRICULUM } from '@/curriculum';
import {
  missionUnlocked,
  nextMission,
  useGameStore,
  zoneProgress,
  zoneUnlockState,
  type MissionRecord,
} from '@/state/gameStore';

const zone0 = CURRICULUM[0];
const zone1 = CURRICULUM[1];

function completedRecords(missionIds: string[]): Record<string, MissionRecord> {
  return Object.fromEntries(
    missionIds.map((id) => [
      id,
      { completedAt: 0, attempts: 1, hintsUsed: 0, xpAwarded: 10 } satisfies MissionRecord,
    ]),
  );
}

describe('zoneUnlockState', () => {
  it('unlocks only the first zone at the start', () => {
    const unlocked = zoneUnlockState({});
    expect(unlocked.has(zone0.id as never)).toBe(true);
    expect(unlocked.has(zone1.id as never)).toBe(false);
  });

  it('unlocks the next zone at 70% of the previous one', () => {
    const needed = Math.ceil(zone0.missions.length * 0.7);
    const records = completedRecords(zone0.missions.slice(0, needed).map((m) => m.id));
    expect(zoneUnlockState(records).has(zone1.id as never)).toBe(true);
  });

  it('keeps the next zone sealed below 70%', () => {
    const records = completedRecords([zone0.missions[0].id]);
    expect(zoneUnlockState(records).has(zone1.id as never)).toBe(false);
  });
});

describe('missionUnlocked', () => {
  it('always unlocks the first mission of a zone', () => {
    expect(missionUnlocked(zone0.id, zone0.missions[0].id, {})).toBe(true);
  });

  it('locks a mission until the previous one is complete', () => {
    expect(missionUnlocked(zone0.id, zone0.missions[1].id, {})).toBe(false);
    const records = completedRecords([zone0.missions[0].id]);
    expect(missionUnlocked(zone0.id, zone0.missions[1].id, records)).toBe(true);
  });

  it('returns false for an unknown zone', () => {
    expect(missionUnlocked('zone-99', 'nope', {})).toBe(false);
  });
});

describe('zoneProgress', () => {
  it('reports 0 for an untouched zone and 1 when finished', () => {
    expect(zoneProgress(zone0.id, {}).ratio).toBe(0);
    const all = completedRecords(zone0.missions.map((m) => m.id));
    expect(zoneProgress(zone0.id, all).ratio).toBe(1);
  });

  it('is safe for an unknown zone', () => {
    expect(zoneProgress('zone-99', {})).toEqual({ done: 0, total: 0, ratio: 0 });
  });
});

describe('nextMission', () => {
  it('points at the very first mission for a new player', () => {
    expect(nextMission({})?.mission.id).toBe(zone0.missions[0].id);
  });

  it('skips completed missions', () => {
    const records = completedRecords([zone0.missions[0].id]);
    expect(nextMission(records)?.mission.id).toBe(zone0.missions[1].id);
  });
});

describe('the store', () => {
  beforeEach(() => {
    useGameStore.getState().resetProgress();
  });

  it('awards XP for a completed mission', () => {
    const mission = zone0.missions[0];
    const result = useGameStore.getState().completeMission(mission.id, { attempts: 1, hintsUsed: 0 });
    expect(result.alreadyComplete).toBe(false);
    expect(result.xpAwarded).toBe(mission.xp);
    expect(useGameStore.getState().xp).toBe(mission.xp);
  });

  it('never awards the same mission twice', () => {
    const mission = zone0.missions[0];
    useGameStore.getState().completeMission(mission.id, { attempts: 1, hintsUsed: 0 });
    const second = useGameStore.getState().completeMission(mission.id, { attempts: 1, hintsUsed: 0 });
    expect(second.alreadyComplete).toBe(true);
    expect(second.xpAwarded).toBe(0);
    expect(useGameStore.getState().xp).toBe(mission.xp);
  });

  it('ignores an unknown mission id', () => {
    const result = useGameStore.getState().completeMission('nope', { attempts: 1, hintsUsed: 0 });
    expect(result.xpAwarded).toBe(0);
    expect(useGameStore.getState().xp).toBe(0);
  });

  it('reduces the award for hints and retries', () => {
    const mission = zone0.missions[0];
    const result = useGameStore.getState().completeMission(mission.id, { attempts: 3, hintsUsed: 1 });
    expect(result.xpAwarded).toBeLessThan(mission.xp);
  });

  it('grants the zone badge and crystals when a zone is finished', () => {
    for (const mission of zone0.missions) {
      useGameStore.getState().completeMission(mission.id, { attempts: 1, hintsUsed: 0 });
    }
    const state = useGameStore.getState();
    expect(state.crystals).toBe(zone0.crystals);
    expect(state.badges).toContain(zone0.badge.id);
  });

  it('tracks drafts per mission and clears them on request', () => {
    const store = useGameStore.getState();
    store.saveDraft('z00-m4', 'int main() {}');
    expect(useGameStore.getState().drafts['z00-m4']).toBe('int main() {}');
    useGameStore.getState().clearDraft('z00-m4');
    expect(useGameStore.getState().drafts['z00-m4']).toBeUndefined();
  });

  it('counts successful compiles only', () => {
    useGameStore.getState().registerCompile(true);
    useGameStore.getState().registerCompile(false);
    expect(useGameStore.getState().compiles).toBe(1);
  });

  it('rejects an invalid save import and accepts a valid one', () => {
    expect(useGameStore.getState().importSave('not json')).toBe(false);
    expect(useGameStore.getState().importSave('{"nope":1}')).toBe(false);
    expect(useGameStore.getState().importSave(JSON.stringify({ xp: 42, missions: {} }))).toBe(true);
    expect(useGameStore.getState().xp).toBe(42);
  });

  it('clamps the player name', () => {
    useGameStore.getState().setPlayerName('   ');
    expect(useGameStore.getState().playerName).toBe('Cadet');
    useGameStore.getState().setPlayerName('x'.repeat(50));
    expect(useGameStore.getState().playerName).toHaveLength(24);
  });
});
