import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createProtagonist, createInitialCampaignState } from '../src/engine/state.js';
import { establishDistrictAsset, queueLaunderAmount, advanceNight, buyoutBrokerOath } from '../src/engine/economy.js';

describe('Economy, Laundering, Broker Oath & Heat Engine', () => {
  it('enforces Clean Cash on fronts and port access on WestWave conduits', () => {
    const p = createProtagonist({ originId: 'streetborn', cliqueId: 'ironworks_dockhand' });
    const state = createInitialCampaignState(p);

    const badPort = establishDistrictAsset(state, 'loft', 'port_conduit');
    assert.equal(badPort.ok, false);
    assert.match(badPort.reason, /port/i);

    p.cleanCash = 1000;
    const noClean = establishDistrictAsset(state, 'loft', 'shell_llc');
    assert.equal(noClean.ok, false);

    p.dirtyCash = 20000;
    const dirtyOverride = establishDistrictAsset(state, 'loft', 'shell_llc', { payWithDirtyOverride: true });
    assert.equal(dirtyOverride.ok, true);
    assert.ok(p.federalHeat >= 18);
  });

  it('applies Crimson Veil 10% Broker cut until bought out and resets monthly contact caps every 7 nights', () => {
    const p = createProtagonist({ originId: 'crimson_veil', cliqueId: 'shadows', majorId: 'combat_assassination', minorId: 'underworld_economics' });
    const state = createInitialCampaignState(p);
    p.dirtyCash = 10000;
    p.cleanCash = 0;

    queueLaunderAmount(state, 3500);
    const s1 = advanceNight(state);
    assert.ok(s1.brokerCut > 0);
    assert.equal(p.cleanCash, s1.washedNet);

    // Buyout Oath
    assert.equal(buyoutBrokerOath(state).ok, false);
    p.cleanCash = 80000;
    assert.equal(buyoutBrokerOath(state).ok, true);
    assert.equal(p.bloodOathActive, false);

    // Verify 7-night monthly reset
    state.contactUsage.officer_marcus_teel = 3;
    let sawReset = false;
    for (let i = 0; i < 8; i++) {
      const sum = advanceNight(state);
      if (sum.monthReset) sawReset = true;
    }
    assert.equal(sawReset, true);
    assert.deepEqual(state.contactUsage, {});
  });
});
