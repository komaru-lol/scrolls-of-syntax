import type { Badge, CodeChallenge, MemoryWalk, Mission, PredictRound, Zone } from './types';

import { zone00 } from './zones/zone00';
import { zone01 } from './zones/zone01';
import { zone02 } from './zones/zone02';
import { zone03 } from './zones/zone03';
import { zone04 } from './zones/zone04';
import { zone05 } from './zones/zone05';
import { zone06 } from './zones/zone06';
import { zone07 } from './zones/zone07';
import { zone08 } from './zones/zone08';
import { zone09 } from './zones/zone09';
import { zone10 } from './zones/zone10';
import { zone11 } from './zones/zone11';
import { zone12 } from './zones/zone12';
import { zone13 } from './zones/zone13';
import { zone14 } from './zones/zone14';
import { zone15 } from './zones/zone15';
import { zone16 } from './zones/zone16';
import { zone17 } from './zones/zone17';
import { zone18 } from './zones/zone18';
import { zone19 } from './zones/zone19';

export * from './types';

/** Every zone, in the order the player unlocks them. */
export const CURRICULUM: readonly Zone[] = [
  zone00,
  zone01,
  zone02,
  zone03,
  zone04,
  zone05,
  zone06,
  zone07,
  zone08,
  zone09,
  zone10,
  zone11,
  zone12,
  zone13,
  zone14,
  zone15,
  zone16,
  zone17,
  zone18,
  zone19,
] as const;

export type ZoneId = (typeof CURRICULUM)[number]['id'];

/** Fast lookup from zone id to zone. */
export const zoneIndex: ReadonlyMap<string, Zone> = new Map(
  CURRICULUM.map((zone) => [zone.id, zone]),
);

/** Fast lookup from mission id to mission. */
export const missionIndex: ReadonlyMap<string, Mission> = new Map(
  CURRICULUM.flatMap((zone) => zone.missions.map((mission) => [mission.id, mission] as const)),
);

/** Fast lookup from mission id to the zone that contains it. */
export const missionZoneIndex: ReadonlyMap<string, Zone> = new Map(
  CURRICULUM.flatMap((zone) => zone.missions.map((mission) => [mission.id, zone] as const)),
);

/** Every zone badge, in curriculum order. */
export const ZONE_BADGES: readonly Badge[] = CURRICULUM.map((zone) => zone.badge);

/** A flat, ordered list of every mission in the game. */
export const ALL_MISSIONS: readonly Mission[] = CURRICULUM.flatMap((zone) => zone.missions);

/**
 * Every code challenge in the game, whether it is a mission of its own or one
 * phase of a boss fight. Anything that compiles a reference solution — the unit
 * tests and `verify:curriculum` — should walk this, not just the `code`
 * missions, or boss phases go unchecked.
 */
export interface ChallengeEntry {
  /** `z01-m3`, or `z01-boss#2` for the second phase of a boss. */
  key: string;
  zoneId: string;
  missionId: string;
  /** Mission title, or "Mission title — phase name". */
  label: string;
  challenge: CodeChallenge;
}

export const ALL_CHALLENGES: readonly ChallengeEntry[] = CURRICULUM.flatMap((zone) =>
  zone.missions.flatMap<ChallengeEntry>((mission) => {
    if (mission.kind === 'code' && mission.challenge) {
      return [
        {
          key: mission.id,
          zoneId: zone.id,
          missionId: mission.id,
          label: mission.title,
          challenge: mission.challenge,
        },
      ];
    }
    if (mission.kind === 'boss' && mission.boss) {
      return mission.boss.phases.map((phase, index) => ({
        key: `${mission.id}#${index + 1}`,
        zoneId: zone.id,
        missionId: mission.id,
        label: `${mission.title} — ${phase.name}`,
        challenge: phase.challenge,
      }));
    }
    return [];
  }),
);

/**
 * Every prediction round in the game. `verify:curriculum` compiles each one and
 * checks that the declared output is what the program actually prints — a round
 * whose answer is wrong teaches the wrong thing with total confidence.
 */
export interface PredictRoundEntry {
  key: string;
  zoneId: string;
  missionId: string;
  label: string;
  round: PredictRound;
}

export const ALL_PREDICT_ROUNDS: readonly PredictRoundEntry[] = CURRICULUM.flatMap((zone) =>
  zone.missions.flatMap<PredictRoundEntry>((mission) =>
    mission.kind === 'predict' && mission.duel
      ? mission.duel.rounds.map((round) => ({
          key: round.id,
          zoneId: zone.id,
          missionId: mission.id,
          label: `${mission.title} — ${round.trap}`,
          round,
        }))
      : [],
  ),
);

/** Every memory walk, for the structural tests and `verify:curriculum`. */
export interface MemoryWalkEntry {
  key: string;
  zoneId: string;
  label: string;
  walk: MemoryWalk;
}

export const ALL_MEMORY_WALKS: readonly MemoryWalkEntry[] = CURRICULUM.flatMap((zone) =>
  zone.missions.flatMap<MemoryWalkEntry>((mission) =>
    mission.kind === 'memory' && mission.walk
      ? [{ key: mission.id, zoneId: zone.id, label: mission.title, walk: mission.walk }]
      : [],
  ),
);

/**
 * The labels a walk's program emits, in order, read straight out of its source.
 * The walk's `steps` have to line up with these exactly, or a note would be
 * attached to the wrong picture.
 */
export function snapshotLabels(code: string): string[] {
  const labels: string[] = [];
  const pattern = /MV_SNAPSHOT\(\s*"((?:[^"\\]|\\.)*)"\s*\)/g;
  let match = pattern.exec(code);
  while (match !== null) {
    labels.push(match[1].replace(/\\(.)/g, '$1'));
    match = pattern.exec(code);
  }
  return labels;
}

/** Total XP obtainable from mission completions (before penalties). */
export const TOTAL_MISSION_XP: number = ALL_MISSIONS.reduce((sum, mission) => sum + mission.xp, 0);

/** Total crystals obtainable from zone completions. */
export const TOTAL_CRYSTALS: number = CURRICULUM.reduce((sum, zone) => sum + zone.crystals, 0);

/** The ordered mission ids of a zone. */
export function zoneMissionIds(zoneId: string): string[] {
  return zoneIndex.get(zoneId)?.missions.map((mission) => mission.id) ?? [];
}

/** The zone that contains a mission, if any. */
export function zoneForMission(missionId: string): Zone | undefined {
  return missionZoneIndex.get(missionId);
}

/** The 0-based position of a mission within its zone, or -1. */
export function missionPosition(missionId: string): number {
  const zone = missionZoneIndex.get(missionId);
  if (!zone) return -1;
  return zone.missions.findIndex((mission) => mission.id === missionId);
}
