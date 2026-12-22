import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createProtagonist, createInitialCampaignState } from '../src/engine/state.js';
import {
  GRID_COLS,
  GRID_ROWS,
  createTacticalState,
  getTacticalActions,
  movePlayerUnit,
  executeTacticalAction,
  endTacticalTurn,
  resolveTacticalRewards
} from '../src/engine/tactical.js';

describe('Tactical 10x6 Urban Operations Engine', () => {
  it('guarantees 0-Focus 1-AP anti-softlock action and uses equipped weapon stats', () => {
    const p = createProtagonist({ originId: 'crimson_veil', cliqueId: 'shadows' });
    p.equipped.weapon = 'ddm4_rifle';
    const state = createInitialCampaignState(p);
    const combat = createTacticalState(state, 'ironworks');

    assert.equal(combat.grid.length, GRID_ROWS);
    assert.equal(combat.grid[0].length, GRID_COLS);

    const actions = getTacticalActions(combat);
    const quick = actions.find((a) => a.id === 'quick_strike');
    assert.ok(quick);
    assert.equal(quick.ap, 1);
    assert.equal(quick.focus, 0);

    const primary = actions.find((a) => a.id === 'primary_fire');
    assert.equal(primary.damage, 46);
    assert.equal(primary.noise, 'loud');
  });

  it('flips alert COVERT -> LOUD on unsuppressed fire, spawns reinforcements, and liberates Nadine Cole in City Hall', () => {
    const p = createProtagonist({ originId: 'iron_bastion', cliqueId: 'grindstones' });
    const state = createInitialCampaignState(p);
    const combat = createTacticalState(state, 'city_hall');

    assert.equal(combat.alertState, 'COVERT');
    combat.enemies[0].x = 2;
    combat.enemies[0].y = 2;
    executeTacticalAction(combat, 'heavy_burst', 2, 2);
    assert.equal(combat.alertState, 'LOUD');

    const startCount = combat.enemies.length;
    combat.reinforcementTurns = 1;
    endTacticalTurn(combat);
    assert.ok(combat.enemies.length > startCount);

    // Clear all enemies via arrest/defeat to unlock Nadine Cole
    for (const en of combat.enemies) {
      en.hp = 0;
      en.arrested = true;
    }
    combat.outcome = 'victory';
    const rewards = resolveTacticalRewards(state, combat);
    assert.equal(rewards.unlockedContact, 'nadine_cole');
    assert.ok(state.player.unlockedContacts.includes('nadine_cole'));
  });

  it('prevents moving into high_cover walls', () => {
    const p = createProtagonist({ originId: 'streetborn' });
    const state = createInitialCampaignState(p);
    const combat = createTacticalState(state, 'ironworks');
    // In docks theme, (3,1) is high_cover
    const res = movePlayerUnit(combat, 3, 1);
    assert.equal(res.ok, false);
  });
});
