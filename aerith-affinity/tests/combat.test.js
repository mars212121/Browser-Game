import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  GRID_COLS,
  GRID_ROWS,
  createCombatState,
  getPlayerActionList,
  movePlayer,
  executePlayerAction,
  toggleSovereignForm,
  toggleFlight,
  canOpenDomain,
  openDomain,
  endPlayerTurn,
  getTileDomainStatus,
  collectCombatRewards
} from '../src/engine/combat.js';
import { createNewPlayer, createSkirmishPreset } from '../src/engine/state.js';

describe('Tactical 10x6 Combat Engine & Canon Combat Physics', () => {
  it('initializes 10x6 grid and guarantees 0-mana basic_strike anti-softlock', () => {
    const p = createNewPlayer({ affinityId: 'radiance' });
    const combat = createCombatState({ player: p, monsterIds: ['ashrat'] });
    assert.equal(combat.grid.length, GRID_ROWS);
    assert.equal(combat.grid[0].length, GRID_COLS);

    const actions = getPlayerActionList(combat);
    const basic = actions.find((a) => a.id === 'basic_strike');
    assert.ok(basic);
    assert.equal(basic.finalManaCost, 0);
    assert.equal(basic.ap, 1);
  });

  it('anchors Domains at cast tile (does not follow player) and honors Flight over slag/webs', () => {
    const sk = createSkirmishPreset('silver_vanguard');
    const combat = createCombatState({ player: sk.state.player, monsterIds: ['vorrkai'] });
    combat.grid[2][2] = 'slag';

    const opened = openDomain(combat);
    assert.equal(opened.ok, true);
    assert.equal(combat.playerDomain.anchorX, 1);
    assert.equal(combat.playerDomain.anchorY, 2);

    toggleFlight(combat);
    assert.equal(combat.player.airborne, true);
    const hpBefore = combat.player.hp;
    const mv = movePlayer(combat, 2, 2);
    assert.equal(mv.ok, true);
    assert.equal(combat.player.hp, hpBefore); // No slag burn while flying
    assert.equal(combat.playerDomain.anchorX, 1); // Anchor stayed fixed
    assert.equal(combat.playerDomain.anchorY, 2);
  });

  it('enforces No-Open-Under-Fire when unblocked Tier 1+ damage was taken, but permits when shielded', () => {
    const sk = createSkirmishPreset('silver_vanguard');
    const combat = createCombatState({ player: sk.state.player, monsterIds: ['vorrkai'] });
    combat.enemies[0].x = 2;
    combat.enemies[0].y = 2;
    combat.player.shield = 0;
    endPlayerTurn(combat);
    assert.equal(combat.player.tookProjectionDamageLastTurn, true);
    const blocked = canOpenDomain(combat);
    assert.equal(blocked.ok, false);
    assert.match(blocked.reason, /last turn/i);

    // Shield absorbs attack completely -> Domain opening stays legal
    const combat2 = createCombatState({ player: sk.state.player, monsterIds: ['vorrkai'] });
    combat2.enemies[0].x = 2;
    combat2.enemies[0].y = 2;
    combat2.player.shield = 500;
    endPlayerTurn(combat2);
    assert.equal(combat2.player.tookProjectionDamageLastTurn, false);
    assert.equal(canOpenDomain(combat2).ok, true);
  });

  it('applies False Domain price (-25 Conduit, +25 Debt, shrinking radius) and Contested Space Clash', () => {
    const fd = createSkirmishPreset('abyssal_sovereign');
    const fc = createCombatState({ player: fd.state.player, monsterIds: ['cinder_warden'] });
    const res = openDomain(fc, { isFalseDomain: true });
    assert.equal(res.ok, true);
    assert.equal(fc.player.conduitIntegrity, 75);
    assert.equal(fc.player.manaDebt, 25);
    assert.equal(fc.sourcePlayer.falseDomainScar, true);
    assert.equal(fc.playerDomain.radius, 2);

    fc.enemies[0].hp = Math.floor(fc.enemies[0].maxHp * 0.5);
    endPlayerTurn(fc);
    assert.equal(fc.playerDomain.radius, 1); // Shrank by 1

    // Contested Space between High Domain and Obsidian Sovereign
    const vf = createSkirmishPreset('void_flame_hybrid');
    const cc = createCombatState({ player: vf.state.player, monsterIds: vf.monsterIds, isConfluence: true });
    openDomain(cc);
    cc.enemies[0].hp = Math.floor(cc.enemies[0].maxHp * 0.5);
    endPlayerTurn(cc);
    assert.ok(cc.enemyDomain);
    let contested = 0;
    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        if (getTileDomainStatus(cc, x, y) === 'contested') contested++;
      }
    }
    assert.ok(contested > 0);
  });

  it('implements Vorrkai Carapace, Hydra Cautery, Pale Synod Detonation, Nullmaw Null Zone & Sovereign Release', () => {
    const sk = createSkirmishPreset('silver_vanguard');
    const vc = createCombatState({ player: sk.state.player, monsterIds: ['vorrkai'] });
    vc.enemies[0].x = 2; vc.enemies[0].y = 2;
    vc.player.ap = 6;
    toggleSovereignForm(vc);
    assert.equal(vc.player.sovereignActive, true);
    assert.ok(vc.log.some((l) => l.type === 'sovereign'));

    executePlayerAction(vc, 'silver_lance', 2, 2);
    assert.equal(vc.enemies[0].lastDamageKey, 'radiance');
    assert.equal(vc.enemies[0].adaptedStacks, 0);
    if (vc.enemies[0].hp > 0) {
      executePlayerAction(vc, 'silver_lance', 2, 2);
      assert.equal(vc.enemies[0].adaptedStacks, 1);
    }

    // Hydra regen vs cauterization
    const fd = createSkirmishPreset('abyssal_sovereign');
    const hc = createCombatState({ player: fd.state.player, monsterIds: ['thornspine_hydra'] });
    hc.enemies[0].hp = 150;
    endPlayerTurn(hc);
    assert.ok(hc.enemies[0].hp > 150); // Regenerated

    hc.enemies[0].x = 2; hc.enemies[0].y = 2;
    executePlayerAction(hc, 'black_cinder_jet', 2, 2);
    assert.ok(hc.enemies[0].cauterizedTurns > 0);
    const postBurnHp = hc.enemies[0].hp;
    endPlayerTurn(hc);
    assert.ok(hc.enemies[0].hp <= postBurnHp); // Regeneration halted!

    // Pale Synod Sympathetic Detonation when killed adjacent
    const pc = createCombatState({ player: sk.state.player, monsterIds: ['pale_synod_node'] });
    pc.enemies[0].x = 2; pc.enemies[0].y = 2;
    pc.enemies[0].hp = 10;
    const hpPreBurst = pc.player.hp;
    executePlayerAction(pc, 'basic_strike', 2, 2);
    assert.ok(pc.player.hp < hpPreBurst);

    // Nullmaw nullZoneRadius blocks affinity spells but allows basic_strike
    const nc = createCombatState({ player: sk.state.player, monsterIds: ['nullmaw'] });
    nc.enemies[0].x = 2; nc.enemies[0].y = 2;
    const hpPreSpell = nc.enemies[0].hp;
    executePlayerAction(nc, 'silver_lance', 2, 2);
    assert.equal(nc.enemies[0].hp, hpPreSpell); // Nullified
    executePlayerAction(nc, 'basic_strike', 2, 2);
    assert.ok(nc.enemies[0].hp < hpPreSpell); // Steel Strike connects

    // Rewards collection
    const rw = collectCombatRewards(pc, sk.state.player, () => 0.1);
    assert.ok(rw.xpGained > 0 && rw.copperGained > 0);
  });
});
