import { describe, expect, it } from 'vitest';
import {
  BRIDGE_HALF_WORLD,
  SHOULDER_OFFSET_X,
  computeShoulderCamera,
  computeSquadSlotOffset,
  pointerRatioToBridgeX,
  toWorldX,
  toWorldZ,
} from '../engine/projection3d';
import { BRIDGE_LEFT, BRIDGE_RIGHT, PLAYER_Y, WORLD_WIDTH } from '../engine/types';

describe('3D bridge coordinate projection', () => {
  it('maps center bridge to X=0, player line to Z=0, and oncoming spawns to negative Z', () => {
    expect(toWorldX(WORLD_WIDTH / 2)).toBeCloseTo(0, 5);
    expect(toWorldX(BRIDGE_LEFT)).toBeCloseTo(-BRIDGE_HALF_WORLD, 5);
    expect(toWorldX(BRIDGE_RIGHT)).toBeCloseTo(BRIDGE_HALF_WORLD, 5);
    expect(toWorldZ(PLAYER_Y)).toBeCloseTo(0, 5);
    expect(toWorldZ(-50)).toBeLessThan(-20);
  });

  it('clamps pointer steering ratio strictly within bridge rails', () => {
    expect(pointerRatioToBridgeX(-0.5)).toBe(BRIDGE_LEFT);
    expect(pointerRatioToBridgeX(0.5)).toBeCloseTo((BRIDGE_LEFT + BRIDGE_RIGHT) / 2, 5);
    expect(pointerRatioToBridgeX(1.8)).toBe(BRIDGE_RIGHT);
  });
});

describe('computeShoulderCamera', () => {
  it('positions camera behind the right shoulder looking downrange (-Z) and pulls back as squad grows', () => {
    const solo = computeShoulderCamera({
      squadX: WORLD_WIDTH / 2,
      squadCount: 1,
      shakeTime: 0,
      shakeIntensity: 0,
      tickCount: 10,
    });

    const army = computeShoulderCamera({
      squadX: WORLD_WIDTH / 2,
      squadCount: 60,
      shakeTime: 0,
      shakeIntensity: 0,
      tickCount: 10,
    });

    expect(solo.position.x).toBeCloseTo(SHOULDER_OFFSET_X, 5);
    expect(solo.position.z).toBeGreaterThan(0);
    expect(solo.lookAt.z).toBeLessThan(-10);
    expect(army.position.z).toBeGreaterThan(solo.position.z);
    expect(army.position.y).toBeGreaterThan(solo.position.y);
  });
});

describe('computeSquadSlotOffset', () => {
  it('keeps the lead stickman at origin and bounds rear formation ahead of camera near plane', () => {
    expect(computeSquadSlotOffset(0, 10)).toEqual({ x: 0, z: 0 });

    for (let i = 1; i < 60; i += 1) {
      const slot = computeSquadSlotOffset(i, 60);
      expect(Math.abs(slot.x)).toBeLessThanOrEqual(2.5);
      expect(slot.z).toBeGreaterThan(0);
      expect(slot.z).toBeLessThanOrEqual(2.8);
    }
  });
});
