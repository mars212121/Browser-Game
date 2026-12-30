import {
  BRIDGE_LEFT,
  BRIDGE_RIGHT,
  MAX_GATE_BONUS,
  MAX_SQUAD_COUNT,
  WEAPONS,
  type GateEntity,
  type GateOp,
  type UpgradeLevels,
  type WeaponId,
} from './types';

export function clamp(value: number, min: number, max: number): number {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

export function clampSquad(count: number): number {
  if (!Number.isFinite(count) || count <= 0) return 0;
  return Math.min(MAX_SQUAD_COUNT, Math.floor(count));
}

export function clampBridgeX(x: number, margin = 24): number {
  return clamp(x, BRIDGE_LEFT + margin, BRIDGE_RIGHT - margin);
}

export function applyGateOperation(currentCount: number, op: GateOp, value: number): number {
  const safeCount = clampSquad(currentCount);
  const safeValue = Number.isFinite(value) ? Math.trunc(value) : 0;

  switch (op) {
    case 'add':
      return clampSquad(safeCount + Math.max(0, safeValue));
    case 'sub':
      return clampSquad(safeCount - Math.max(0, safeValue));
    case 'mul':
      return clampSquad(safeCount * Math.max(1, safeValue));
    case 'div': {
      const divisor = Math.max(1, safeValue);
      return clampSquad(Math.floor(safeCount / divisor));
    }
  }
}

export function formatGateLabel(op: GateOp, value: number): string {
  const n = Math.max(0, Math.trunc(value));
  switch (op) {
    case 'add':
      return `+${n}`;
    case 'sub':
      return `-${n}`;
    case 'mul':
      return `x${Math.max(1, n)}`;
    case 'div':
      return `/${Math.max(1, n)}`;
  }
}

export function isGatePositive(op: GateOp): boolean {
  return op === 'add' || op === 'mul';
}

export function shootGate(
  gate: GateEntity,
  hits = 1,
): { flippedToPositive: boolean; incremented: boolean } {
  if (gate.consumed || gate.op === 'mul' || gate.op === 'div') {
    return { flippedToPositive: false, incremented: false };
  }

  const threshold = Math.max(1, gate.hitsPerIncrement);
  gate.hitProgress += Math.max(0, hits);

  let flippedToPositive = false;
  let incremented = false;

  while (gate.hitProgress >= threshold) {
    gate.hitProgress -= threshold;

    if (gate.op === 'sub') {
      if (gate.value > 1) {
        gate.value -= 1;
        incremented = true;
      } else {
        gate.op = 'add';
        gate.value = 1;
        flippedToPositive = true;
        incremented = true;
      }
    } else if (gate.op === 'add') {
      if (gate.value < MAX_GATE_BONUS) {
        gate.value += 1;
        incremented = true;
      } else {
        gate.hitProgress = 0;
        break;
      }
    }
  }

  return { flippedToPositive, incremented };
}

export interface VolleySpec {
  readonly streams: number;
  readonly pelletsPerStream: number;
  readonly damagePerBullet: number;
  readonly fireInterval: number;
}

export function computeVolley(
  squadCount: number,
  weaponId: WeaponId,
  upgrades: UpgradeLevels,
): VolleySpec {
  const safeSquad = Math.max(1, clampSquad(squadCount));
  const weapon = WEAPONS[weaponId];
  const damageUpgradeMult = 1 + upgrades.damage * 0.15;
  const fireRateUpgradeMult = 1 + upgrades.fireRate * 0.1;

  const streams = Math.min(5, Math.max(1, Math.ceil(safeSquad / 5)));
  const totalBullets = streams * weapon.pellets;
  const totalVolleyDamage = safeSquad * 10 * weapon.damageMult * damageUpgradeMult;

  return {
    streams,
    pelletsPerStream: weapon.pellets,
    damagePerBullet: totalVolleyDamage / totalBullets,
    fireInterval: 1 / (weapon.fireRate * fireRateUpgradeMult),
  };
}

export function getSquadVisualRadius(squadCount: number): number {
  const clamped = Math.min(60, Math.max(1, squadCount));
  return 14 + Math.sqrt(clamped) * 3.8;
}

export function getBountyMultiplier(upgrades: UpgradeLevels): number {
  return 1 + upgrades.bounty * 0.2;
}

export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
