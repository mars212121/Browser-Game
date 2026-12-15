import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  POWER_TIERS,
  canAdvanceTier,
  advanceTier,
  trainPerception,
  forgeTechnique,
  incrementTechniqueFamiliarity,
  attemptMultiAffinityBurn,
  attemptRingStore,
  getRingUsage,
  getEffectiveStats
} from '../src/engine/progression.js';
import {
  createNewPlayer,
  createInitialGameState,
  isConfluenceActive,
  daysUntilConfluence,
  advanceDay,
  SKIRMISH_PRESETS,
  createSkirmishPreset
} from '../src/engine/state.js';

describe('Progression, Multi-Affinity Burn, Storage Rings & State Cycle', () => {
  it('climbs Power Tiers 0->8 respecting XP and Domain Perception gates (150/250/400/500m)', () => {
    const player = createNewPlayer({ raceId: 'human', originId: 'guild_contractor', jobId: 'soldier', affinityId: 'radiance' });
    player.xp = 5000;

    for (let t = 0; t < 5; t++) {
      const res = advanceTier(player);
      assert.equal(res.ok, true, `Failed advancing past tier ${t}`);
    }
    assert.equal(player.tierIndex, 5);
    assert.equal(player.domainTouched, true);
    assert.ok(player.perceptionMeters >= 150);

    // Tier 6 requires 250m perception
    const blockedT6 = canAdvanceTier(player);
    assert.equal(blockedT6.ok, false);
    assert.match(blockedT6.reason, /250m/);

    player.copper = 100000;
    while (player.perceptionMeters < 500) {
      assert.equal(trainPerception(player).ok, true);
    }
    assert.equal(advanceTier(player).ok, true); // 6
    assert.equal(advanceTier(player).ok, true); // 7
    assert.equal(advanceTier(player).ok, true); // 8
    assert.equal(player.tierIndex, 8);
    assert.equal(POWER_TIERS[8].domainMeters, 500);
  });

  it('locks highest effective tier when Conduit Integrity < 30%', () => {
    const player = createNewPlayer({ affinityId: 'radiance' });
    player.tierIndex = 4;
    player.conduitIntegrity = 25;
    const stats = getEffectiveStats(player);
    assert.equal(stats.conduitLocked, true);
    assert.equal(stats.effectiveTierIndex, 3);
    assert.equal(canAdvanceTier(player).ok, false);
  });

  it('forges up to 6 techniques and applies Human +25% familiarity bonus', () => {
    const player = createNewPlayer({ raceId: 'human', affinityId: 'mana_weaving' });
    const principles = ['U003', 'U012', 'U028', 'U032', 'U043', 'U062'];
    for (const pid of principles) {
      assert.equal(forgeTechnique(player, { affinityId: 'mana_weaving', principleId: pid }).ok, true);
    }
    assert.equal(player.techniques.length, 6);
    assert.equal(forgeTechnique(player, { affinityId: 'mana_weaving', principleId: 'U072' }).ok, false);

    const fam = incrementTechniqueFamiliarity(player, player.techniques[0].id, 12);
    assert.equal(fam, 15); // 12 * 1.25 Human rate
  });

  it('enforces Multi-Affinity Ceiling Law, inversion, and 3rd Burn outcomes', () => {
    const player = createNewPlayer({ affinityId: 'radiance' });
    player.tierIndex = 3;

    // 2nd Burn normal -> capped at 4
    const b2 = attemptMultiAffinityBurn(player, { newAffinityId: 'bulwark', invertCeiling: false });
    assert.equal(b2.ok, true);
    assert.equal(player.affinities[1].ceilingTier, 4);

    // Test ceiling inversion on a fresh player
    const invPlayer = createNewPlayer({ affinityId: 'radiance' });
    const b2Inv = attemptMultiAffinityBurn(invPlayer, { newAffinityId: 'bulwark', invertCeiling: true });
    assert.equal(b2Inv.ok, true);
    assert.equal(invPlayer.affinities[0].ceilingTier, 4);
    assert.equal(invPlayer.affinities[1].ceilingTier, 8);

    // 3rd Burn outcomes: roll < 0.72 -> cap 2
    const b3Success = attemptMultiAffinityBurn(player, { newAffinityId: 'mana_weaving', rng: () => 0.4 });
    assert.equal(b3Success.ok, true);
    assert.equal(b3Success.ceilingTier, 2);

    // Hard 3-channel limit
    assert.equal(attemptMultiAffinityBurn(player, { newAffinityId: 'hellfire' }).ok, false);

    // 3rd Burn stall (0.72..0.899) & refused (>=0.90)
    const pStall = createNewPlayer({ affinityId: 'radiance' });
    attemptMultiAffinityBurn(pStall, { newAffinityId: 'bulwark' });
    const resStall = attemptMultiAffinityBurn(pStall, { newAffinityId: 'hellfire', rng: () => 0.8 });
    assert.equal(resStall.ok, true);
    assert.equal(resStall.ceilingTier, 0);

    const pRefuse = createNewPlayer({ affinityId: 'radiance' });
    attemptMultiAffinityBurn(pRefuse, { newAffinityId: 'bulwark' });
    const resRefuse = attemptMultiAffinityBurn(pRefuse, { newAffinityId: 'hellfire', rng: () => 0.95 });
    assert.equal(resRefuse.ok, false);
    assert.equal(pRefuse.sealedThirdScar, true);
    assert.equal(pRefuse.conduitIntegrity, 75);
  });

  it('prohibits nesting Storage Rings inside Storage Rings and tracks volume/slots', () => {
    const player = createNewPlayer();
    const nest = attemptRingStore(player, 'mid_ring');
    assert.equal(nest.ok, false);
    assert.match(nest.reason, /Spatial destabilization/i);

    const usage = getRingUsage(player);
    assert.ok(usage.usedVolume > 0 && usage.maxVolume === 10);

    // Exceed 10m³ limit
    const huge = attemptRingStore(player, { id: 'core_obsidian', name: 'Massive', kind: 'core', volumeM3: 15, qty: 1 });
    assert.equal(huge.ok, false);
    assert.match(huge.reason, /volume exceeded/i);
  });

  it('tracks the 3-in-12 day Confluence cycle and builds all 3 Skirmish Presets', () => {
    assert.equal(isConfluenceActive(9), false);
    assert.equal(daysUntilConfluence(9), 1);
    assert.equal(isConfluenceActive(10), true);
    assert.equal(isConfluenceActive(11), true);
    assert.equal(isConfluenceActive(12), true);
    assert.equal(isConfluenceActive(13), false);

    const p = createNewPlayer();
    const st = createInitialGameState(p);
    st.day = 9;
    const adv1 = advanceDay(st, 1);
    assert.equal(st.day, 10);
    assert.equal(adv1.confluenceActive, true);
    assert.equal(adv1.confluenceChanged, true);

    for (const preset of SKIRMISH_PRESETS) {
      const sk = createSkirmishPreset(preset.id);
      assert.equal(sk.state.skirmishMode, true);
      assert.ok(sk.monsterIds.length >= 1);
      assert.ok(sk.state.player.techniques.length >= 2);
    }
  });
});
