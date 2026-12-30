import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createGideonCampaign,
  createSkirmishPreset,
  SKIRMISH_PRESETS
} from '../src/engine/state.js';
import {
  getEffectiveStats,
  attemptRingStore,
  getRingUsage,
  performVitalisBurn
} from '../src/engine/progression.js';
import {
  createCombatState,
  getPlayerActionList,
  executePlayerAction,
  toggleSovereignForm,
  cycleAscendantState,
  endPlayerTurn
} from '../src/engine/combat.js';

describe('Protagonist Gideon Bane — Battle Zenith, Warmonger, Ascendant States & Gear', () => {
  it('builds Canon Rank S Gideon Bane and Young F-Rank Gideon campaigns accurately', () => {
    const canonState = createGideonCampaign('canon');
    const gp = canonState.player;
    assert.equal(gp.name, 'Gideon Bane');
    assert.equal(gp.raceId, 'high_human');
    assert.equal(gp.jobId, 'warmonger');
    assert.equal(gp.guildRank, 'S');
    assert.equal(gp.willpower, 'SS');
    assert.equal(gp.tierIndex, 4);
    assert.equal(gp.perceptionMeters, 110);
    assert.equal(gp.masteredAscendantLevel, 2);
    assert.equal(gp.copper, 42926737729);
    assert.equal(gp.techniques.length, 4);
    assert.equal(gp.equipped.armor, 'a_scales_taken_wyrm');
    assert.equal(gp.equipped.focus, 'f_void_metal_bracers');
    assert.equal(gp.equipped.ring, 'gideon_high_ring');

    const usage = getRingUsage(gp);
    assert.equal(usage.maxVolume, 2500);
    assert.equal(attemptRingStore(gp, 'low_ring').ok, false);

    const eff = getEffectiveStats(gp);
    assert.equal(eff.regenHpPerTurn, 12);
    assert.ok(eff.magicResist >= 0.2);
    assert.ok(eff.conduitResist >= 0.35);

    const youngState = createGideonCampaign('young');
    assert.equal(youngState.player.tierIndex, 0);
    assert.equal(youngState.player.guildRank, 'F');
    assert.equal(youngState.player.affinities[0].id, 'battle_zenith');
    assert.equal(getEffectiveStats(youngState.player).auraSenseLevel >= 1, true); // Warmonger threat topology
  });

  it('builds flagship gideon_apex skirmish preset', () => {
    assert.equal(SKIRMISH_PRESETS[0].id, 'gideon_apex');
    const apex = createSkirmishPreset('gideon_apex');
    assert.equal(apex.state.skirmishMode, true);
    assert.equal(apex.state.player.name, 'Gideon Bane');
    assert.deepEqual(apex.monsterIds, ['thornmaw_sovereign', 'ashscourge']);
  });

  it('implements Pressure Shell, Escalation, Battle Scarring, Wyrm regen, Rising Tide, Battle Flare & Piercing Cannon', () => {
    const gState = createGideonCampaign('canon');
    const gp = gState.player;
    const combat = createCombatState({ player: gp, monsterIds: ['obsidian_sovereign'] });
    const boss = combat.enemies[0];
    boss.x = 2;
    boss.y = 2;
    boss.shield = 60;

    // Piercing Cannon ignores enemy Shield straight to HP
    const hpPrePierce = boss.hp;
    executePlayerAction(combat, 'piercing_cannon', 2, 2);
    assert.ok(boss.hp < hpPrePierce);
    assert.equal(boss.shield, 60);

    // Pressure Shell gives Ward Shield and doubles Escalation gained from enemy hits
    executePlayerAction(combat, 'pressure_shell', 1, 2);
    assert.ok(combat.player.shield > 0);
    assert.equal(combat.player.pressureShellTurns, 2);
    endPlayerTurn(combat);
    assert.ok(combat.player.escalation >= 5); // +4 on hit +1 end of turn

    // Battle Scarring records repeated enemy strike
    const firstSkillKey = Object.keys(combat.player.battleScarringMap)[0];
    assert.ok(firstSkillKey);

    // Battle Flare knocks adjacent hostiles back 2 tiles and hits around player
    boss.x = 2;
    boss.y = 2;
    boss.hp = 500;
    combat.player.ap = 4;
    executePlayerAction(combat, 'rising_tide', 1, 2);
    assert.equal(combat.player.risingTideCharged, true);
    executePlayerAction(combat, 'battle_flare', 1, 2);
    assert.equal(combat.player.risingTideCharged, false);
    assert.ok(boss.x >= 3);

    // Scales of the Taken Wyrm regens HP at turn end
    boss.x = 9;
    combat.player.hp = combat.player.maxHp - 30;
    const hpBeforeRegen = combat.player.hp;
    endPlayerTurn(combat);
    assert.ok(combat.player.hp > hpBeforeRegen);
  });

  it('hits phased Voidjaw cleanly with Orbital Prison', () => {
    const gState = createGideonCampaign('canon');
    const combat = createCombatState({ player: gState.player, monsterIds: ['voidjaw'] });
    combat.enemies[0].phaseState = 'phased';
    combat.enemies[0].x = 3;
    combat.enemies[0].y = 2;
    const before = combat.enemies[0].hp;
    executePlayerAction(combat, 'orbital_prison', 3, 2);
    assert.ok(combat.enemies[0].hp < before);
  });

  it('distinguishes Mastered 1st/2nd vs Unmastered 3rd Ascendant State, Confluence surge, and Vitalis Burn', () => {
    const gState = createGideonCampaign('canon');
    const gp = gState.player;
    const combat = createCombatState({ player: gp, monsterIds: ['ashscourge'], isConfluence: false });
    toggleSovereignForm(combat);

    // Mastered State 2 -> no Conduit loss
    assert.equal(cycleAscendantState(combat, 2).ok, true);
    endPlayerTurn(combat);
    assert.equal(combat.player.conduitIntegrity, 100);

    // Unmastered State 3 -> drains 7% Conduit Integrity cleanly
    assert.equal(cycleAscendantState(combat, 3).ok, true);
    combat.enemies[0].x = 9; // Keep out of melee conduit drain range
    endPlayerTurn(combat);
    assert.ok(combat.player.conduitIntegrity < 100);

    // Twin-Moon Confluence activates 2nd Ascendant free of Ascendant upkeep
    const confCombat = createCombatState({ player: gp, monsterIds: ['ashscourge'], isConfluence: true });
    assert.equal(confCombat.player.ascendantLevel, 2);
    assert.equal(confCombat.player.confluenceAscendantFree, true);
    const actions = getPlayerActionList(confCombat);
    assert.ok(actions.some((a) => a.id === 'crimson_disc'));

    // Vitalis Burn grants XP and permanent stats
    const xpBefore = gp.xp;
    const vb = performVitalisBurn(gp);
    assert.equal(vb.ok, true);
    assert.equal(gp.xp, xpBefore + 65);
    assert.equal(gp.vitalisAdaptations, 3);
  });
});
