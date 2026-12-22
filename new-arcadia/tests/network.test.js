import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createProtagonist, createInitialCampaignState } from '../src/engine/state.js';
import { executeContactService } from '../src/engine/network.js';

describe('Underground Network & Service Provider Mechanics', () => {
  it('enforces Officer Marcus Teel 3/month plate run limit', () => {
    const p = createProtagonist({ originId: 'streetborn' });
    p.dirtyCash = 10000;
    const state = createInitialCampaignState(p);

    assert.equal(executeContactService(state, 'officer_marcus_teel', 'teel_plate_run').ok, true);
    assert.equal(executeContactService(state, 'officer_marcus_teel', 'teel_plate_run').ok, true);
    assert.equal(executeContactService(state, 'officer_marcus_teel', 'teel_plate_run').ok, true);
    const fourth = executeContactService(state, 'officer_marcus_teel', 'teel_plate_run');
    assert.equal(fourth.ok, false);
    assert.match(fourth.reason, /cap/i);
  });

  it('blocks locked Nadine Cole until freed and buys/equips gear from Gus Ferrara', () => {
    const p = createProtagonist({ originId: 'iron_bastion' });
    const state = createInitialCampaignState(p);

    const locked = executeContactService(state, 'nadine_cole', 'nadine_grand_jury');
    assert.equal(locked.ok, false);

    p.unlockedContacts.push('nadine_cole');
    p.federalHeat = 40;
    const freed = executeContactService(state, 'nadine_cole', 'nadine_grand_jury');
    assert.equal(freed.ok, true);
    assert.ok(p.federalHeat < 40);

    p.cleanCash = 10000;
    const gun = executeContactService(state, 'gus_ferrara', 'gus_suppressed_sig');
    assert.equal(gun.ok, true);
    assert.equal(p.equipped.weapon, 'custom_suppressed_pistol');
  });
});
