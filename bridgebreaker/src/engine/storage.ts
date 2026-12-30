import {
  UPGRADE_SPECS,
  type SaveData,
  type UpgradeKey,
  type UpgradeLevels,
  type UpgradeSpec,
} from './types';

export const SAVE_STORAGE_KEY = 'bridgebreaker_save_v1';
export const MAX_BANKED_SCRAP = 9_999_999;

export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function createDefaultSave(): SaveData {
  return {
    version: 1,
    scrap: 0,
    highestStage: 1,
    muted: false,
    upgrades: {
      startSquad: 0,
      damage: 0,
      fireRate: 0,
      bounty: 0,
    },
  };
}

function getSpec(key: UpgradeKey): UpgradeSpec {
  const spec = UPGRADE_SPECS.find((item) => item.key === key);
  if (!spec) {
    throw new Error(`Unknown upgrade key: ${key}`);
  }
  return spec;
}

export function getUpgradeCost(key: UpgradeKey, currentLevel: number): number {
  const spec = getSpec(key);
  const safeLevel = Math.max(0, Math.min(spec.maxLevel, Math.floor(currentLevel)));
  return Math.round(spec.baseCost * Math.pow(spec.costGrowth, safeLevel));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseBoundedInt(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  const floored = Math.floor(value);
  if (floored < min) return min;
  if (floored > max) return max;
  return floored;
}

export function parseSaveJson(raw: string | null): SaveData {
  const defaults = createDefaultSave();
  if (!raw) return defaults;

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return defaults;
  }

  if (!isRecord(parsed)) return defaults;

  const rawUpgrades = isRecord(parsed.upgrades) ? parsed.upgrades : {};
  const upgrades: UpgradeLevels = {
    startSquad: parseBoundedInt(
      rawUpgrades.startSquad,
      0,
      getSpec('startSquad').maxLevel,
      0,
    ),
    damage: parseBoundedInt(rawUpgrades.damage, 0, getSpec('damage').maxLevel, 0),
    fireRate: parseBoundedInt(rawUpgrades.fireRate, 0, getSpec('fireRate').maxLevel, 0),
    bounty: parseBoundedInt(rawUpgrades.bounty, 0, getSpec('bounty').maxLevel, 0),
  };

  return {
    version: 1,
    scrap: parseBoundedInt(parsed.scrap, 0, MAX_BANKED_SCRAP, 0),
    highestStage: parseBoundedInt(parsed.highestStage, 1, 999, 1),
    muted: typeof parsed.muted === 'boolean' ? parsed.muted : false,
    upgrades,
  };
}

export function loadSave(store: KeyValueStore | null): SaveData {
  if (!store) return createDefaultSave();
  try {
    return parseSaveJson(store.getItem(SAVE_STORAGE_KEY));
  } catch {
    return createDefaultSave();
  }
}

export function persistSave(store: KeyValueStore | null, save: SaveData): boolean {
  if (!store) return false;
  try {
    store.setItem(SAVE_STORAGE_KEY, JSON.stringify(save));
    return true;
  } catch {
    return false;
  }
}

export type PurchaseResult =
  | { readonly ok: true; readonly save: SaveData; readonly cost: number }
  | { readonly ok: false; readonly reason: 'max_level' | 'insufficient_scrap' };

export function purchaseUpgrade(save: SaveData, key: UpgradeKey): PurchaseResult {
  const spec = getSpec(key);
  const currentLevel = save.upgrades[key];
  if (currentLevel >= spec.maxLevel) {
    return { ok: false, reason: 'max_level' };
  }

  const cost = getUpgradeCost(key, currentLevel);
  if (save.scrap < cost) {
    return { ok: false, reason: 'insufficient_scrap' };
  }

  const nextSave: SaveData = {
    ...save,
    scrap: save.scrap - cost,
    upgrades: {
      ...save.upgrades,
      [key]: currentLevel + 1,
    },
  };

  return { ok: true, save: nextSave, cost };
}
