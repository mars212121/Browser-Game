import { describe, expect, it } from 'vitest';
import { applyGateOperation, computeVolley, shootGate } from '../engine/math';
import { MAX_GATE_BONUS, MAX_SQUAD_COUNT, type GateEntity, type UpgradeLevels } from '../engine/types';

function makeGate(overrides: Partial<GateEntity> = {}): GateEntity {
  return {
    id: 1,
    pairId: 1,
    x: 50,
    y: 100,
    width: 170,
    height: 48,
    op: 'sub',
    value: 2,
    hitsPerIncrement: 3,
    hitProgress: 0,
    consumed: false,
    ...overrides,
  };
}

const zeroUpgrades: UpgradeLevels = {
  startSquad: 0,
  damage: 0,
  fireRate: 0,
  bounty: 0,
};

describe('applyGateOperation', () => {
  it('handles add, sub, mul, and div cleanly within bounds', () => {
    expect(applyGateOperation(10, 'add', 5)).toBe(15);
    expect(applyGateOperation(10, 'sub', 14)).toBe(0);
    expect(applyGateOperation(10, 'mul', 2)).toBe(20);
    expect(applyGateOperation(11, 'div', 2)).toBe(5);
    expect(applyGateOperation(1, 'div', 2)).toBe(0);
  });

  it('caps runaway multipliers at MAX_SQUAD_COUNT and protects against zero divisor', () => {
    expect(applyGateOperation(600, 'mul', 3)).toBe(MAX_SQUAD_COUNT);
    expect(applyGateOperation(12, 'div', 0)).toBe(12);
    expect(applyGateOperation(Number.NaN, 'add', 5)).toBe(5);
  });
});

describe('shootGate', () => {
  it('ticks red negative gates down and flips to +1 on crossing zero', () => {
    const gate = makeGate({ op: 'sub', value: 2, hitsPerIncrement: 3 });

    const first = shootGate(gate, 3);
    expect(first.incremented).toBe(true);
    expect(first.flippedToPositive).toBe(false);
    expect(gate.op).toBe('sub');
    expect(gate.value).toBe(1);

    const second = shootGate(gate, 3);
    expect(second.flippedToPositive).toBe(true);
    expect(gate.op).toBe('add');
    expect(gate.value).toBe(1);
  });

  it('caps positive gate shooting at MAX_GATE_BONUS and ignores mul/div gates', () => {
    const addGate = makeGate({ op: 'add', value: MAX_GATE_BONUS - 1, hitsPerIncrement: 1 });
    shootGate(addGate, 10);
    expect(addGate.value).toBe(MAX_GATE_BONUS);

    const mulGate = makeGate({ op: 'mul', value: 2, hitsPerIncrement: 1 });
    const res = shootGate(mulGate, 20);
    expect(res.incremented).toBe(false);
    expect(mulGate.value).toBe(2);
  });
});

describe('computeVolley', () => {
  it('caps visual streams at 5 while preserving linear squad damage scaling', () => {
    const small = computeVolley(5, 'rifle', zeroUpgrades);
    const large = computeVolley(100, 'rifle', zeroUpgrades);

    expect(small.streams).toBe(1);
    expect(large.streams).toBe(5);
    expect(large.streams * large.damagePerBullet).toBeCloseTo(
      small.streams * small.damagePerBullet * 20,
      5,
    );
  });
});
