import { describe, expect, it } from 'vitest';
import { createCanyonRush, createInitialState, stepSimulation } from '../engine/simulation';
import { FIXED_DT, PLAYER_Y, WORLD_WIDTH, type InputState, type UpgradeLevels } from '../engine/types';

const baseUpgrades: UpgradeLevels = {
  startSquad: 4,
  damage: 0,
  fireRate: 0,
  bounty: 0,
};

const idleInput: InputState = {
  pointerActive: false,
  pointerWorldX: WORLD_WIDTH / 2,
  moveAxis: 0,
};

describe('stepSimulation', () => {
  it('consumes both gates in a pair when the squad enters one side', () => {
    const state = createInitialState(1, baseUpgrades);
    state.spawnEvents = [];
    state.squadX = 120;
    state.squadCount = 10;

    state.gates.push(
      {
        id: 1,
        pairId: 99,
        x: 46,
        y: PLAYER_Y - 2,
        width: 175,
        height: 48,
        op: 'add',
        value: 8,
        hitsPerIncrement: 4,
        hitProgress: 0,
        consumed: false,
      },
      {
        id: 2,
        pairId: 99,
        x: 229,
        y: PLAYER_Y - 2,
        width: 175,
        height: 48,
        op: 'mul',
        value: 2,
        hitsPerIncrement: 99,
        hitProgress: 0,
        consumed: false,
      },
    );

    stepSimulation(state, FIXED_DT, idleInput);

    expect(state.squadCount).toBe(18);
    expect(state.gates).toHaveLength(0);
  });

  it('triggers exactly one gate and consumes its sibling when squad is centered on the seam', () => {
    const state = createInitialState(1, baseUpgrades);
    state.spawnEvents = [];
    state.squadX = WORLD_WIDTH / 2;
    state.squadCount = 10;

    state.gates.push(
      {
        id: 1,
        pairId: 100,
        x: 46,
        y: PLAYER_Y - 2,
        width: 175,
        height: 48,
        op: 'add',
        value: 5,
        hitsPerIncrement: 4,
        hitProgress: 0,
        consumed: false,
      },
      {
        id: 2,
        pairId: 100,
        x: 229,
        y: PLAYER_Y - 2,
        width: 175,
        height: 48,
        op: 'mul',
        value: 2,
        hitsPerIncrement: 99,
        hitProgress: 0,
        consumed: false,
      },
    );

    stepSimulation(state, FIXED_DT, idleInput);

    expect(state.squadCount).toBe(15);
    expect(state.gates).toHaveLength(0);
  });

  it('transitions to victory and clears escorts when the stage boss is killed', () => {
    const state = createInitialState(1, baseUpgrades);
    state.spawnEvents = [];
    state.bossSpawned = true;
    state.squadX = WORLD_WIDTH / 2;
    state.squadCount = 15;

    state.enemies.push(
      {
        id: 10,
        kind: 'boss',
        x: WORLD_WIDTH / 2,
        y: PLAYER_Y - 120,
        radius: 38,
        hp: 10,
        maxHp: 500,
        speed: 70,
        squadDamage: 4,
        scrapValue: 100,
        hitFlash: 0,
        attackCooldown: 1,
      },
      {
        id: 11,
        kind: 'runner',
        x: WORLD_WIDTH / 2 + 60,
        y: PLAYER_Y - 140,
        radius: 11,
        hp: 30,
        maxHp: 30,
        speed: 120,
        squadDamage: 1,
        scrapValue: 5,
        hitFlash: 0,
        attackCooldown: 0,
      },
    );

    for (let i = 0; i < 30 && state.phase === 'playing'; i += 1) {
      stepSimulation(state, FIXED_DT, idleInput);
    }

    expect(state.phase).toBe('victory');
    expect(state.enemies).toHaveLength(0);
    expect(state.runScrap).toBeGreaterThan(100);
  });

  it('transitions to defeat when squad count drops to zero', () => {
    const state = createInitialState(1, baseUpgrades);
    state.spawnEvents = [];
    state.squadCount = 1;
    state.squadX = WORLD_WIDTH / 2;

    state.enemies.push({
      id: 20,
      kind: 'runner',
      x: WORLD_WIDTH / 2,
      y: PLAYER_Y - 5,
      radius: 11,
      hp: 50,
      maxHp: 50,
      speed: 150,
      squadDamage: 1,
      scrapValue: 3,
      hitFlash: 0,
      attackCooldown: 0,
    });

    stepSimulation(state, FIXED_DT, idleInput);

    expect(state.squadCount).toBe(0);
    expect(state.phase).toBe('defeat');
  });
});

describe('Canyon Rush opening', () => {
  it.each([
    [103, 'rifle', 20],
    [225, 'shotgun', 10],
    [347, 'minigun', 76],
  ] as const)('plays the lane at x=%i', (x, weapon, squad) => {
    const state = createCanyonRush(1, { ...baseUpgrades, startSquad: 0 });
    const input = { ...idleInput, pointerActive: true, pointerWorldX: x };
    for (let i = 0; i < 270; i++) stepSimulation(state, FIXED_DT, input);
    expect(state.phase).toBe('playing');
    expect(state.weapon).toBe(weapon);
    expect(state.squadCount).toBeGreaterThanOrEqual(squad);
    for (let i = 0; i < 120; i++) stepSimulation(state, FIXED_DT, input);
    expect(state.phase).toBe('playing');
  });
});
