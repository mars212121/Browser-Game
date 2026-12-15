import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  getRealmRelation,
  computeAffinityInteraction,
  isHighestTierLocked,
  computeManaCost,
  applyManaSpend
} from '../src/engine/polarity.js';

describe('Realm Polarity & Mana Debt', () => {
  it('recognizes canonical Oppositions, Frictions, and Synergies', () => {
    assert.equal(getRealmRelation('silver_core', 'abyss'), 'opposition');
    assert.equal(getRealmRelation('golden_plains', 'chaotic_door'), 'opposition');
    assert.equal(getRealmRelation('source', 'overvoid'), 'opposition');

    assert.equal(getRealmRelation('white_hot_room', 'golden_plains'), 'friction');
    assert.equal(getRealmRelation('source', 'chaotic_door'), 'friction');

    assert.equal(getRealmRelation('silver_core', 'source'), 'synergy');
    assert.equal(getRealmRelation('overvoid', 'abyss'), 'synergy');
    assert.equal(getRealmRelation('white_hot_room', 'chaotic_door'), 'synergy');
  });

  it('applies canonical opposition multipliers across and within tiers', () => {
    const equal = computeAffinityInteraction({
      attackerRealm: 'silver_core',
      attackerTier: 3,
      defenderRealm: 'abyss',
      defenderTier: 3
    });
    assert.equal(equal.multiplier, 0.85);

    const surge = computeAffinityInteraction({
      attackerRealm: 'silver_core',
      attackerTier: 5,
      defenderRealm: 'abyss',
      defenderTier: 3
    });
    assert.equal(surge.multiplier, 1.4);

    const resist = computeAffinityInteraction({
      attackerRealm: 'silver_core',
      attackerTier: 2,
      defenderRealm: 'abyss',
      defenderTier: 4
    });
    assert.equal(resist.multiplier, 0.75);
  });

  it('applies synergy, friction, and hybrid 0.90 floor', () => {
    const syn = computeAffinityInteraction({
      attackerRealm: 'overvoid',
      attackerTier: 2,
      defenderRealm: 'abyss',
      defenderTier: 4
    });
    assert.equal(syn.multiplier, 1.25);

    const fricHigh = computeAffinityInteraction({
      attackerRealm: 'white_hot_room',
      attackerTier: 3,
      defenderRealm: 'golden_plains',
      defenderTier: 3
    });
    assert.equal(fricHigh.multiplier, 1.1);

    const fricLow = computeAffinityInteraction({
      attackerRealm: 'source',
      attackerTier: 1,
      defenderRealm: 'chaotic_door',
      defenderTier: 3
    });
    assert.equal(fricLow.multiplier, 0.95);

    // Void Flame (OverVoid + Abyss) hitting Golden Plains vs Source at lower tier never drops below 0.90
    const hybridFloor = computeAffinityInteraction({
      attackerRealm: 'overvoid',
      attackerSecondaryRealm: 'silver_core',
      attackerTier: 1,
      defenderRealm: 'abyss',
      defenderTier: 4,
      isHybrid: true
    });
    // Here OverVoid+Abyss gives synergy 1.25; let's force both realms to lower-tier opposition/resist:
    const hybridBothOpposed = computeAffinityInteraction({
      attackerRealm: 'source',
      attackerSecondaryRealm: 'golden_plains',
      attackerTier: 1,
      defenderRealm: 'overvoid',
      defenderTier: 4,
      isHybrid: true
    });
    assert.ok(hybridBothOpposed.multiplier >= 0.9);
    assert.equal(syn.multiplier + hybridFloor.multiplier - syn.multiplier, 1.25);
  });

  it('enforces Conduit Integrity thresholds (<60% surcharge, <30% tier lock) and discounts', () => {
    assert.equal(isHighestTierLocked(29), true);
    assert.equal(isHighestTierLocked(30), false);

    const baseCost = computeManaCost(20, { conduitIntegrity: 100 });
    assert.equal(baseCost, 20);

    const damagedCost = computeManaCost(20, { conduitIntegrity: 55 });
    assert.equal(damagedCost, 27); // 20 * 1.35

    const familiarCost = computeManaCost(20, { familiarity: 100 });
    assert.equal(familiarCost, 12); // -40%

    const confluenceCost = computeManaCost(20, { isConfluence: true });
    assert.equal(confluenceCost, 16); // -20%
  });

  it('spills Mana shortfall into lethal Mana Debt and Conduit damage', () => {
    const actor = { mana: 5, manaDebt: 0, hp: 15, conduitIntegrity: 100 };
    const spend = applyManaSpend(actor, 20); // Shortfall = 15 -> 18 HP loss, 6 conduit loss
    assert.equal(spend.spentMana, 5);
    assert.equal(spend.debtAdded, 15);
    assert.equal(spend.hpLoss, 18);
    assert.equal(spend.conduitLoss, 6);
    assert.equal(actor.mana, 0);
    assert.equal(actor.manaDebt, 15);
    assert.equal(actor.hp, 0);
    assert.equal(actor.conduitIntegrity, 94);
  });
});
