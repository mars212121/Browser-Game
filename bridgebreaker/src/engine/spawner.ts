import { mulberry32 } from './math';
import type { GateOp, SpawnEvent, WeaponId } from './types';

const CRATE_WEAPONS: readonly WeaponId[] = ['shotgun', 'minigun', 'railgun'];

export interface StageBlueprint {
  readonly stageLength: number;
  readonly events: SpawnEvent[];
}

export function buildStageBlueprint(stage: number): StageBlueprint {
  const safeStage = Math.max(1, Math.floor(stage));
  const rand = mulberry32(safeStage * 2654435761 + 17);
  const stageLength = 2500 + (safeStage - 1) * 420;
  const events: SpawnEvent[] = [];

  // Opening pair immediately gives players the signature red-vs-blue decision.
  events.push({
    triggerDistance: 120,
    kind: 'gatePair',
    left: { op: 'add', value: 4 + safeStage, hitsPerIncrement: 3 },
    right: { op: 'sub', value: 3 + safeStage, hitsPerIncrement: 2 },
  });

  let cursor = 380;
  let encounterIndex = 0;

  while (cursor < stageLength - 360) {
    const mod = encounterIndex % 3;

    if (mod === 0) {
      // Horde wave
      const baseCount = 6 + safeStage * 2 + Math.floor(encounterIndex * 0.9);
      const bruiserCount = safeStage >= 2 || encounterIndex >= 3 ? 1 + Math.floor(safeStage / 2) : 0;
      events.push({
        triggerDistance: cursor,
        kind: 'wave',
        count: Math.min(26, baseCount),
        bruiserCount: Math.min(5, bruiserCount),
        hpScale: 1 + (safeStage - 1) * 0.35 + encounterIndex * 0.08,
        centerRatio: 0.22 + rand() * 0.56,
      });
    } else if (mod === 1) {
      // Math gate pair
      const flipSides = rand() > 0.5;
      const isMultiplierPair = encounterIndex >= 3 && rand() > 0.45;
      const leftGate: { op: GateOp; value: number; hitsPerIncrement: number } = isMultiplierPair
        ? { op: 'mul', value: 2, hitsPerIncrement: 99 }
        : { op: 'add', value: 5 + Math.floor(rand() * (4 + safeStage)), hitsPerIncrement: 3 };

      const rightGate: { op: GateOp; value: number; hitsPerIncrement: number } = isMultiplierPair
        ? { op: 'div', value: 2, hitsPerIncrement: 99 }
        : { op: 'sub', value: 6 + Math.floor(rand() * (5 + safeStage)), hitsPerIncrement: 2 };

      events.push({
        triggerDistance: cursor,
        kind: 'gatePair',
        left: flipSides ? rightGate : leftGate,
        right: flipSides ? leftGate : rightGate,
      });
    } else {
      // Armored weapon crate + small flanking wave
      const weaponIndex = Math.min(
        CRATE_WEAPONS.length - 1,
        Math.floor(rand() * CRATE_WEAPONS.length),
      );
      const rewardWeapon = CRATE_WEAPONS[weaponIndex] ?? 'shotgun';
      const crateLane = rand() > 0.5 ? 0.26 : 0.74;

      events.push({
        triggerDistance: cursor,
        kind: 'crate',
        laneRatio: crateLane,
        hp: Math.round((55 + safeStage * 30) * (1 + encounterIndex * 0.1)),
        rewardWeapon,
        scrapReward: 18 + safeStage * 6,
      });

      events.push({
        triggerDistance: cursor + 95,
        kind: 'wave',
        count: Math.min(18, 5 + safeStage),
        bruiserCount: 1,
        hpScale: 1 + (safeStage - 1) * 0.3,
        centerRatio: 1 - crateLane,
      });
    }

    cursor += 250 + Math.floor(rand() * 55);
    encounterIndex += 1;
  }

  events.push({
    triggerDistance: stageLength - 140,
    kind: 'boss',
    bossHp: Math.round(520 * Math.pow(1.42, safeStage - 1)),
    escortCount: Math.min(14, 4 + safeStage * 2),
  });

  events.sort((a, b) => a.triggerDistance - b.triggerDistance);

  return { stageLength, events };
}
