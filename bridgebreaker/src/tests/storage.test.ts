import { describe, expect, it } from 'vitest';
import {
  createDefaultSave,
  getUpgradeCost,
  MAX_BANKED_SCRAP,
  parseSaveJson,
  purchaseUpgrade,
} from '../engine/storage';

describe('parseSaveJson', () => {
  it('falls back safely on invalid JSON and clamps tampered values', () => {
    expect(parseSaveJson('{broken')).toEqual(createDefaultSave());

    const tampered = JSON.stringify({
      scrap: 999_999_999_999,
      highestStage: -5,
      muted: 'yes',
      upgrades: {
        startSquad: 999,
        damage: -20,
        fireRate: Number.NaN,
        bounty: 3.9,
      },
    });

    const parsed = parseSaveJson(tampered);
    expect(parsed.scrap).toBe(MAX_BANKED_SCRAP);
    expect(parsed.highestStage).toBe(1);
    expect(parsed.muted).toBe(false);
    expect(parsed.upgrades).toEqual({
      startSquad: 10,
      damage: 0,
      fireRate: 0,
      bounty: 3,
    });
  });
});

describe('purchaseUpgrade', () => {
  it('deducts exact cost on success and rejects insufficient scrap', () => {
    const cost = getUpgradeCost('startSquad', 0);
    const save = { ...createDefaultSave(), scrap: cost };

    const okRes = purchaseUpgrade(save, 'startSquad');
    expect(okRes.ok).toBe(true);
    if (okRes.ok) {
      expect(okRes.save.scrap).toBe(0);
      expect(okRes.save.upgrades.startSquad).toBe(1);

      const failRes = purchaseUpgrade(okRes.save, 'startSquad');
      expect(failRes).toEqual({ ok: false, reason: 'insufficient_scrap' });
    }
  });
});
