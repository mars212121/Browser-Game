import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createProtagonist, createInitialCampaignState } from '../src/engine/state.js';
import { createNegotiation, executeNegotiationStance, resolveNegotiationReward } from '../src/engine/negotiation.js';

describe('Sit-Down & Interrogation Negotiation Engine', () => {
  it('breaks composure sharply with matching Kompromat and unlocks Nadine Cole against Derek Lawson', () => {
    const p = createProtagonist({ originId: 'iron_bastion' });
    p.kompromat.push('kp_lawson');
    const state = createInitialCampaignState(p);
    const neg = createNegotiation(state, 'nadine_blackmailer');

    assert.equal(neg.hasKompromat, true);
    executeNegotiationStance(state, neg, 'press_kompromat');
    assert.ok(neg.composure <= 38);
    executeNegotiationStance(state, neg, 'press_kompromat');
    assert.equal(neg.outcome, 'sealed');

    const res = resolveNegotiationReward(state, neg);
    assert.equal(res.outcome, 'sealed');
    assert.ok(state.player.unlockedContacts.includes('nadine_cole'));
  });

  it('triggers walkout and heat penalty when patience hits zero', () => {
    const p = createProtagonist({ originId: 'streetborn' });
    const state = createInitialCampaignState(p);
    const heatBefore = p.localHeat;
    const neg = createNegotiation(state, 'arben_kodra');
    while (!neg.outcome) {
      executeNegotiationStance(state, neg, 'press_kompromat');
    }
    assert.equal(neg.outcome, 'walkout');
    resolveNegotiationReward(state, neg);
    assert.equal(p.localHeat, heatBefore + 10);
  });
});
