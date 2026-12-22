import { getGear } from '../data/itemsAndRackets.js';
import { getDistrict } from '../data/geography.js';
import { DISTRICT_OPS, getEnemyTemplate } from '../data/operations.js';
import { getPlayerArmor, getPlayerMaxHp } from './state.js';
import { clamp } from './economy.js';

export const GRID_COLS = 10;
export const GRID_ROWS = 6;

function manhattan(x1, y1, x2, y2) {
  return Math.abs(x1 - x2) + Math.abs(y1 - y2);
}

function buildMap(theme = 'docks') {
  const grid = Array.from({ length: GRID_ROWS }, () => Array(GRID_COLS).fill('street'));
  if (theme === 'docks') {
    grid[1][3] = 'high_cover'; grid[2][3] = 'low_cover';
    grid[3][6] = 'high_cover'; grid[4][6] = 'low_cover';
    grid[1][7] = 'shadow'; grid[4][2] = 'shadow';
    grid[2][5] = 'hazard';
  } else if (theme === 'warehouse' || theme === 'tunnel') {
    grid[1][4] = 'high_cover'; grid[4][4] = 'high_cover';
    grid[2][2] = 'shadow'; grid[3][2] = 'shadow';
    grid[2][7] = 'low_cover'; grid[3][7] = 'low_cover';
    grid[0][5] = 'shadow';
  } else {
    grid[1][2] = 'low_cover'; grid[4][3] = 'low_cover';
    grid[2][5] = 'high_cover'; grid[3][5] = 'high_cover';
    grid[1][6] = 'shadow'; grid[4][7] = 'shadow';
  }
  return grid;
}

export function createTacticalState(state, districtId) {
  const p = state.player;
  const district = getDistrict(districtId);
  const op = DISTRICT_OPS[districtId] || DISTRICT_OPS.ironworks;
  const grid = buildMap(op.mapTheme);
  const hasJammer = p.equipped?.utility === 'drone_jammer';
  const isBastion = p.originId === 'iron_bastion';

  const enemies = op.enemyIds.map((eid, idx) => {
    const tpl = getEnemyTemplate(eid);
    return {
      uid: `en_${idx}_${eid}`,
      ...tpl,
      hp: tpl.maxHp,
      x: 7 + (idx % 2),
      y: idx === 0 ? 1 : 4,
      stunned: 0,
      arrested: false,
      dead: false,
      intent: 'advance'
    };
  });

  return {
    districtId: district.id,
    districtName: district.name,
    opTitle: op.title,
    opDesc: op.desc,
    unlockContactId: op.unlockContactId || null,
    mapTheme: op.mapTheme,
    grid,
    turn: 1,
    alertState: 'COVERT',
    reinforcementTurns: hasJammer ? 4 : 3,
    reinforcementsSpawned: 0,
    outcome: null, // 'victory' | 'defeat' | 'extracted'
    rewardCollected: false,
    player: {
      x: 1,
      y: 2,
      hp: Math.max(20, p.hp || getPlayerMaxHp(p)),
      maxHp: getPlayerMaxHp(p),
      armor: getPlayerArmor(p),
      ap: 3,
      maxAp: 3,
      focus: 60,
      maxFocus: 60,
      guard: 0,
      medkits: p.equipped?.utility === 'trauma_kit' ? 2 : 1,
      flashbangs: p.equipped?.utility === 'flashbang_kit' ? 2 : 1,
      isBastion,
      equippedWeapon: getGear(p.equipped?.weapon) || getGear('suppressed_9mm')
    },
    enemies,
    log: [
      { kind: 'intel', text: `Entered ${district.name} — ${op.title}. Alert Status: COVERT.` }
    ]
  };
}

export function getTacticalActions(combat) {
  const actions = [];
  const mainWep = combat.player.equippedWeapon || getGear('suppressed_9mm');
  // Guaranteed 0-Focus, 1-AP anti-softlock basic strike
  actions.push({
    id: 'quick_strike',
    label: 'Pistol Butt / Quick Shot',
    ap: 1,
    focus: 0,
    range: 3,
    damage: 14,
    noise: 'silent',
    desc: 'Guaranteed 0-Focus backup strike. Keeps COVERT.'
  });

  actions.push({
    id: 'primary_fire',
    label: mainWep?.name || (combat.player.isBastion ? 'Service Sidearm Shot' : 'Suppressed / Primary Shot'),
    ap: mainWep?.ap || 2,
    focus: 0,
    range: mainWep?.range || 5,
    damage: mainWep?.damage || 28,
    noise: mainWep?.noise || (combat.player.isBastion ? 'loud' : 'silent'),
    desc: mainWep?.noise === 'silent'
      ? 'Subsonic aimed shot preserving COVERT status.'
      : 'Unsuppressed round — high stopping power (LOUD).'
  });

  actions.push({
    id: 'silent_takedown',
    label: 'Shadow Takedown',
    ap: 1,
    focus: 15,
    range: 2,
    damage: 34,
    noise: 'silent',
    desc: 'Close-range quiet strike; +14 bonus while COVERT.'
  });

  actions.push({
    id: 'heavy_burst',
    label: 'Heavy Burst / Unsuppressed',
    ap: 2,
    focus: 20,
    range: 5,
    damage: 46,
    noise: 'loud',
    desc: 'Devastating volley. Triggers LOUD alert & reinforcements.'
  });

  actions.push({
    id: 'flashbang',
    label: `Flashbang Breach (${combat.player.flashbangs})`,
    ap: 1,
    focus: 10,
    range: 4,
    damage: 12,
    noise: 'loud',
    aoe: 1,
    stun: 1,
    disabled: combat.player.flashbangs <= 0,
    desc: 'Stuns nearby hostiles for 1 turn and strips cover.'
  });

  if (combat.player.isBastion) {
    actions.push({
      id: 'subdue_arrest',
      label: 'Tactical Arrest',
      ap: 1,
      focus: 10,
      range: 2,
      damage: 18,
      noise: 'silent',
      arrest: true,
      desc: 'Captures targets ≤40 HP alive for bonus RICO evidence.'
    });
  } else {
    actions.push({
      id: 'hunker',
      label: 'Hunker Behind Cover',
      ap: 1,
      focus: 0,
      range: 0,
      self: true,
      guardGain: 28,
      noise: 'silent',
      desc: '0-Focus guard stance (+28 temporary cover shield).'
    });
  }

  actions.push({
    id: 'medkit',
    label: `Trauma Kit (${combat.player.medkits})`,
    ap: 1,
    focus: 0,
    range: 0,
    self: true,
    heal: 36,
    disabled: combat.player.medkits <= 0,
    noise: 'silent',
    desc: 'Restores +36 HP on the move.'
  });

  return actions;
}

export function getCoverReduction(grid, x, y) {
  const tile = grid[y]?.[x];
  if (tile === 'high_cover') return 0.65;
  if (tile === 'low_cover') return 0.35;
  return 0;
}

export function movePlayerUnit(combat, tx, ty) {
  if (combat.outcome) return { ok: false, reason: 'Operation already resolved.' };
  if (tx < 0 || tx >= GRID_COLS || ty < 0 || ty >= GRID_ROWS) return { ok: false, reason: 'Out of bounds.' };
  const tile = combat.grid[ty][tx];
  if (tile === 'high_cover') return { ok: false, reason: 'Tile blocked by heavy cargo/wall.' };
  if (combat.enemies.some((e) => !e.dead && !e.arrested && e.x === tx && e.y === ty)) {
    return { ok: false, reason: 'Hostile occupying tile.' };
  }
  const dist = manhattan(combat.player.x, combat.player.y, tx, ty);
  if (dist === 0) return { ok: false, reason: 'Already here.' };
  const apCost = dist <= 2 ? 1 : 2;
  if (dist > 4 || combat.player.ap < apCost) {
    return { ok: false, reason: `Needs ${apCost} AP (max 4 tiles).` };
  }

  combat.player.x = tx;
  combat.player.y = ty;
  combat.player.ap -= apCost;
  if (tile === 'hazard') {
    combat.player.hp = Math.max(1, combat.player.hp - 10);
    combat.log.unshift({ kind: 'danger', text: 'Exposed live cable/fuel hazard (-10 HP).' });
  } else if (tile === 'shadow') {
    combat.log.unshift({ kind: 'intel', text: 'Slipped into shadow cover (+crit/stealth).' });
  }
  return { ok: true };
}

function flipLoud(combat, reason) {
  if (combat.alertState === 'LOUD') return;
  combat.alertState = 'LOUD';
  combat.log.unshift({ kind: 'danger', text: `ALERT FLIPPED → LOUD (${reason}). Reinforcements in ${combat.reinforcementTurns} turns!` });
}

function checkOutcome(combat) {
  const active = combat.enemies.filter((e) => !e.dead && !e.arrested);
  if (active.length === 0) {
    combat.outcome = 'victory';
    combat.log.unshift({ kind: 'good', text: 'Area secured — all hostiles neutralized or detained.' });
  } else if (combat.player.hp <= 0) {
    combat.outcome = 'defeat';
    combat.log.unshift({ kind: 'danger', text: 'Downed in action — emergency extraction triggered.' });
  }
}

export function executeTacticalAction(combat, actionId, tx, ty) {
  if (combat.outcome) return { ok: false, reason: 'Operation ended.' };
  const action = getTacticalActions(combat).find((a) => a.id === actionId);
  if (!action || action.disabled) return { ok: false, reason: 'Action unavailable.' };
  if (combat.player.ap < action.ap) return { ok: false, reason: `Needs ${action.ap} AP.` };
  if (combat.player.focus < action.focus) return { ok: false, reason: `Needs ${action.focus} Focus.` };

  if (action.self) {
    combat.player.ap -= action.ap;
    combat.player.focus -= action.focus;
    if (action.guardGain) {
      combat.player.guard += action.guardGain;
      combat.log.unshift({ kind: 'intel', text: `Hunkered down (+${action.guardGain} Cover Shield).` });
    }
    if (action.heal) {
      combat.player.medkits = Math.max(0, combat.player.medkits - 1);
      combat.player.hp = Math.min(combat.player.maxHp, combat.player.hp + action.heal);
      combat.log.unshift({ kind: 'good', text: `Applied Trauma Kit (+${action.heal} HP).` });
    }
    return { ok: true };
  }

  const dist = manhattan(combat.player.x, combat.player.y, tx, ty);
  if (dist > action.range) {
    return { ok: false, reason: `Target out of range (${dist} > ${action.range}).` };
  }

  const target = combat.enemies.find((e) => !e.dead && !e.arrested && e.x === tx && e.y === ty);
  if (!action.aoe && !target) {
    return { ok: false, reason: 'Select an active hostile tile.' };
  }

  combat.player.ap -= action.ap;
  combat.player.focus -= action.focus;

  if (action.noise === 'loud') flipLoud(combat, action.label);
  if (action.id === 'flashbang') combat.player.flashbangs = Math.max(0, combat.player.flashbangs - 1);

  const hits = action.aoe
    ? combat.enemies.filter((e) => !e.dead && !e.arrested && manhattan(e.x, e.y, tx, ty) <= action.aoe)
    : [target];

  for (const en of hits) {
    let dmg = action.damage;
    if (action.id === 'silent_takedown' && combat.alertState === 'COVERT') dmg += 14;
    if (combat.grid[combat.player.y]?.[combat.player.x] === 'shadow') dmg += 8;

    const cover = action.aoe ? 0 : getCoverReduction(combat.grid, en.x, en.y);
    dmg = Math.max(4, Math.round(dmg * (1 - cover)));

    if (action.stun) en.stunned = action.stun;

    if (action.arrest && en.hp <= 40) {
      en.hp = 0;
      en.arrested = true;
      combat.log.unshift({ kind: 'good', text: `ARRESTED ${en.name} alive! Bonus RICO evidence secured.` });
      continue;
    }

    en.hp = Math.max(0, en.hp - dmg);
    if (en.hp === 0) {
      en.dead = true;
      combat.log.unshift({ kind: 'good', text: `Neutralized ${en.name} (${dmg} dmg).` });
    } else {
      combat.log.unshift({ kind: 'cash', text: `Hit ${en.name} for ${dmg} dmg${cover > 0 ? ' (reduced by cover)' : ''}.` });
    }
  }

  checkOutcome(combat);
  return { ok: true };
}

export function endTacticalTurn(combat) {
  if (combat.outcome) return combat;

  const activeEnemies = combat.enemies.filter((e) => !e.dead && !e.arrested);
  for (const en of activeEnemies) {
    if (en.stunned > 0) {
      en.stunned -= 1;
      combat.log.unshift({ kind: 'intel', text: `${en.name} is stunned by flashbang!` });
      continue;
    }

    // Move closer if out of range
    let dist = manhattan(en.x, en.y, combat.player.x, combat.player.y);
    if (dist > en.range) {
      const dx = Math.sign(combat.player.x - en.x);
      const dy = Math.sign(combat.player.y - en.y);
      const candX = clamp(en.x + dx, 0, GRID_COLS - 1);
      const candY = clamp(en.y + (dx === 0 ? dy : 0), 0, GRID_ROWS - 1);
      if (combat.grid[candY][candX] !== 'high_cover' && !(candX === combat.player.x && candY === combat.player.y)) {
        en.x = candX;
        en.y = candY;
      }
      dist = manhattan(en.x, en.y, combat.player.x, combat.player.y);
    }

    if (dist <= en.range) {
      if (en.noise === 'loud') flipLoud(combat, `${en.name} gunfire`);
      const coverRed = getCoverReduction(combat.grid, combat.player.x, combat.player.y);
      const armorRed = Math.min(0.45, combat.player.armor / 100);
      let dmg = Math.max(4, Math.round(en.damage * (1 - coverRed) * (1 - armorRed)));
      if (combat.player.guard > 0) {
        const absorbed = Math.min(combat.player.guard, dmg);
        combat.player.guard -= absorbed;
        dmg -= absorbed;
      }
      combat.player.hp = Math.max(0, combat.player.hp - dmg);
      combat.log.unshift({ kind: 'danger', text: `${en.name} fires for ${dmg} dmg${coverRed > 0 ? ' (cover)' : ''}.` });
    }
  }

  // Reinforcement timer on LOUD
  if (combat.alertState === 'LOUD' && combat.reinforcementsSpawned < 1) {
    combat.reinforcementTurns -= 1;
    if (combat.reinforcementTurns <= 0) {
      const tpl = getEnemyTemplate('corner_lookout');
      combat.enemies.push({
        uid: `reinf_${combat.turn}`,
        ...tpl,
        hp: tpl.maxHp,
        x: 9,
        y: 2,
        stunned: 0,
        arrested: false,
        dead: false,
        intent: 'advance'
      });
      combat.reinforcementsSpawned += 1;
      combat.log.unshift({ kind: 'danger', text: 'REINFORCEMENTS: Backup lookout arrived on the flank!' });
    }
  }

  combat.turn += 1;
  combat.player.ap = combat.player.maxAp;
  combat.player.focus = Math.min(combat.player.maxFocus, combat.player.focus + 15);
  combat.player.guard = 0;
  checkOutcome(combat);
  return combat;
}

export function extractFromTactical(combat) {
  combat.outcome = 'extracted';
  combat.log.unshift({ kind: 'intel', text: 'Disengaged cleanly from sector.' });
  return combat;
}

export function resolveTacticalRewards(state, combat) {
  if (!combat || combat.rewardCollected) return null;
  combat.rewardCollected = true;
  const p = state.player;
  p.hp = Math.max(15, combat.player.hp);

  if (combat.outcome !== 'victory') {
    if (combat.outcome === 'defeat') {
      p.localHeat = clamp((p.localHeat || 0) + 12, 0, 100);
      state.eventLog.unshift({ night: state.night, kind: 'danger', text: `Failed op in ${combat.districtName}. Slipped out wounded (+12 Local Heat).` });
    }
    return { outcome: combat.outcome, dirtyGain: 0, cleanGain: 0, evidenceGain: 0, kompromatDropped: null, unlockedContact: null };
  }

  const isLaw = p.originId === 'iron_bastion';
  let dirtyGain = 0;
  let cleanGain = 0;
  let evidenceGain = 0;
  let kompromatDropped = null;

  for (const en of combat.enemies) {
    if (en.arrested) {
      cleanGain += en.rewardClean + 1200;
      evidenceGain += en.arrestEvidence + 10;
    } else if (en.dead) {
      if (isLaw) {
        cleanGain += en.rewardClean;
        evidenceGain += en.arrestEvidence;
      } else {
        dirtyGain += en.rewardDirty;
      }
    }
    if (!kompromatDropped && en.kompromatDrop && !p.kompromat.includes(en.kompromatDrop)) {
      kompromatDropped = en.kompromatDrop;
    }
  }

  if (combat.alertState === 'COVERT') {
    if (isLaw) cleanGain += 1500;
    else dirtyGain += 1800;
  } else {
    p.localHeat = clamp((p.localHeat || 0) + 10, 0, 100);
  }

  p.dirtyCash += dirtyGain;
  p.cleanCash += cleanGain;
  state.caseProgress = clamp((state.caseProgress || 0) + evidenceGain, 0, 100);
  if (kompromatDropped) p.kompromat.push(kompromatDropped);

  const ds = state.districts?.[combat.districtId];
  if (ds) ds.control = clamp((ds.control || 0) + 20, 0, 100);

  let unlockedContact = null;
  if (combat.unlockContactId && !p.unlockedContacts.includes(combat.unlockContactId)) {
    p.unlockedContacts.push(combat.unlockContactId);
    unlockedContact = combat.unlockContactId;
  }

  if (!p.completedOps.includes(combat.districtId)) {
    p.completedOps.push(combat.districtId);
  }

  state.eventLog.unshift({
    night: state.night,
    kind: 'good',
    text: `Won ${combat.opTitle} (${combat.alertState}): +$${dirtyGain.toLocaleString()} Dirty, +$${cleanGain.toLocaleString()} Clean${unlockedContact ? ' · Liberated Nadine Cole!' : ''}.`
  });

  return { outcome: 'victory', dirtyGain, cleanGain, evidenceGain, kompromatDropped, unlockedContact, alertState: combat.alertState };
}
