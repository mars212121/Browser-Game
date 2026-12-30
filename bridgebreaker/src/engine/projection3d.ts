import { clamp } from './math';
import {
  BRIDGE_LEFT,
  BRIDGE_RIGHT,
  PLAYER_Y,
  WORLD_WIDTH,
} from './types';

export const WORLD_SCALE = 1 / 30;
export const BRIDGE_HALF_WORLD = ((BRIDGE_RIGHT - BRIDGE_LEFT) / 2) * WORLD_SCALE;
export const SHOULDER_OFFSET_X = 0.12;
export const BASE_CAMERA_Y = 15.2;
export const BASE_CAMERA_Z = 12.6;

export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface CameraInput {
  readonly squadX: number;
  readonly squadCount: number;
  readonly shakeTime: number;
  readonly shakeIntensity: number;
  readonly tickCount: number;
}

export interface CameraPose {
  readonly position: Vec3;
  readonly lookAt: Vec3;
}

export interface SquadSlotOffset {
  readonly x: number;
  readonly z: number;
}

export function toWorldX(simX: number): number {
  return (simX - WORLD_WIDTH / 2) * WORLD_SCALE;
}

export function toWorldZ(simY: number): number {
  return (simY - PLAYER_Y) * WORLD_SCALE;
}

export function simSizeToWorld(simSize: number): number {
  return simSize * WORLD_SCALE;
}

export function pointerRatioToBridgeX(normalizedX: number): number {
  const ratio = clamp(normalizedX, 0, 1);
  return BRIDGE_LEFT + ratio * (BRIDGE_RIGHT - BRIDGE_LEFT);
}

/**
 * Computes a steep high-angle canyon chase camera pose that keeps the full
 * roadway and flanking cliffs symmetrically framed while pulling back as the
 * squad grows.
 */
export function computeShoulderCamera(input: CameraInput): CameraPose {
  const squadWx = toWorldX(input.squadX);
  const clampedCount = clamp(Math.floor(input.squadCount), 1, 60);
  const growthRatio = Math.sqrt(clampedCount - 1) / Math.sqrt(59);

  let shakeX = 0;
  let shakeY = 0;
  if (input.shakeTime > 0 && input.shakeIntensity > 0) {
    const amp = input.shakeIntensity * 0.035;
    shakeX = Math.sin(input.tickCount * 2.1) * amp;
    shakeY = Math.cos(input.tickCount * 2.7) * amp;
  }

  const camX = clamp(
    squadWx * 0.25 + SHOULDER_OFFSET_X,
    -BRIDGE_HALF_WORLD + 0.5,
    BRIDGE_HALF_WORLD + 0.5,
  );
  const camY = BASE_CAMERA_Y + growthRatio * 1.4;
  const camZ = BASE_CAMERA_Z + growthRatio * 1.8;

  const lookX = squadWx * 0.22 + 0.04;
  const lookY = -1.2 + growthRatio * 0.25;
  const lookZ = -10.5;

  return {
    position: {
      x: camX + shakeX,
      y: camY + shakeY,
      z: camZ,
    },
    lookAt: {
      x: lookX + shakeX * 0.5,
      y: lookY + shakeY * 0.5,
      z: lookZ,
    },
  };
}

/**
 * Places index 0 at the front lead position (0, 0) and clusters additional
 * troopers tightly behind and beside the leader so the squad reads as a dense
 * mobile-ad army staying inside the canyon curbs.
 */
export function computeSquadSlotOffset(index: number, squadCount: number): SquadSlotOffset {
  if (index <= 0 || squadCount <= 1) {
    return { x: 0, z: 0 };
  }

  let remaining = index - 1;
  let row = 1;
  while (remaining >= row + 2) {
    remaining -= row + 2;
    row += 1;
  }

  const slotsInRow = row + 2;
  const colCentered = remaining - (slotsInRow - 1) / 2;
  const lateralSpacing = 0.52;
  const depthSpacing = 0.46;

  return {
    x: clamp(colCentered * lateralSpacing, -2.5, 2.5),
    z: clamp(row * depthSpacing, 0.4, 2.8),
  };
}
