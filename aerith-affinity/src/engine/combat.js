import { MONSTERS } from '../data/monsters.js';
import { getAffinity } from '../data/affinities.js';
import { UNIVERSAL_PRINCIPLES } from '../data/techniques.js';
import { findCatalogItem } from '../data/items.js';
import { REALMS } from '../data/realms.js';
import { computeAffinityInteraction, computeManaCost, applyManaSpend } from './polarity.js';
import { getEffectiveStats, incrementTechniqueFamiliarity, attemptRingStore } from './progression.js';

export const GRID_COLS = 10;
export const GRID_ROWS = 6;

export const TERRAIN_TYPES = {
  stone: { id: 'stone', name: 'Dungeon Flagstone', passable: true, blocksLos: false, desc: 'Firm cut stone offering clean footing.' },
  pillar: { id: 'pillar', name: 'Load Pillar', passable: false, blocksLos: true, desc: 'Blocks ground movement and sightlines. Destructible by [SIEGE] attacks.' },
  ley_vent: { id: 'ley_vent', name: 'Oceanus Ley Vent', passable: true, blocksLos: false, desc: '+25% Affinity output while standing atop the vent and +6 Mana regen at turn end.' },
  void_dead: { id: 'void_dead', name: 'OverVoid Dead Zone', passable: true, blocksLos: false, desc: '-40% non-OverVoid Affinity output; +25% OverVoid output.' },
  water: { id: 'water', name: 'Flooded Channel', passable: true, blocksLos: false, desc: 'Ground movement costs 2 steps. Boosts Source output by +15%.' },
  slag: { id: 'slag', name: 'Superheated Slag', passable: true, blocksLos: false, desc: 'Burns grounded units for 12 Fire damage on entry and turn end unless airborne or fire-immune.' },
  shadow: { id: 'shadow', name: 'Shadow Pocket', passable: true, blocksLos: false, desc: 'Anchors Shadow Walk blinks and Vorrkai shadow-fractures.' },
  silk_web: { id: 'silk_web', name: 'Abyssal Silk Web', passable: true, blocksLos: false, desc: 'Roots grounded units for 1 turn and drains 6 Mana unless airborne or phased.' }
};

function chebyshev(ax, ay, bx, by) {
  return Math.max(Math.abs(ax - bx), Math.abs(ay - by));
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function pushVfx(combat, kind, x, y, extra = {}) {
  combat.vfxCounter = (combat.vfxCounter || 0) + 1;
  combat.vfxQueue.push({
    id: `vfx_${combat.vfxCounter}`,
    kind,
    x,
    y,
    createdAt: Date.now(),
    ...extra
  });
  if (combat.vfxQueue.length > 36) {
    combat.vfxQueue.shift();
  }
}

function pushLog(combat, type, text) {
  combat.log.push({ turn: combat.turn || 1, type, text });
  if (combat.log.length > 90) {
    combat.log.shift();
  }
}

function getLivingEnemies(combat) {
  return (combat.enemies || []).filter((e) => e.hp > 0);
}

function getEnemyAt(combat, x, y) {
  return getLivingEnemies(combat).find((e) => e.x === x && e.y === y) || null;
}

export function isAlphaDisrupted(combat) {
  return getLivingEnemies(combat).some((e) => e.signatureMechanics?.alphaAura);
}

function isInNullZone(combat, x, y) {
  for (const e of getLivingEnemies(combat)) {
    const r = Number(e.signatureMechanics?.nullZoneRadius || 0);
    if (r > 0 && chebyshev(e.x, e.y, x, y) <= r) {
      return { blocked: true, source: e.name };
    }
  }
  for (const nz of combat.nullZones || []) {
    if (nz.turns > 0 && chebyshev(nz.x, nz.y, x, y) <= (nz.radius ?? 1)) {
      return { blocked: true, source: 'Null Field' };
    }
  }
  return { blocked: false };
}

function hasPlayerFireImmunity(combat) {
  const sp = combat.sourcePlayer;
  if (!sp) return false;
  if (sp.raceId === 'tiefling') return true;
  if (combat.player.sovereignActive) {
    return (sp.affinities || []).some((a) => a.id === 'hellfire' || a.id === 'void_flame');
  }
  return false;
}

function getPlayerMaxMove(combat) {
  const stats = getEffectiveStats(combat.sourcePlayer);
  let range = stats.moveRange + (combat.player.bonusMove || 0);
  if (combat.turn === 1 && combat.sourcePlayer.jobId === 'assassin') {
    range += 1;
  }
  if ((combat.sourcePlayer.affinities || []).some((a) => a.id === 'fey_step')) {
    range += 1;
  }
  return Math.max(1, range);
}

function generateTerrainGrid(theme, enemyCoords, rng) {
  const grid = Array.from({ length: GRID_ROWS }, () =>
    Array.from({ length: GRID_COLS }, () => 'stone')
  );
  if (!theme) return grid;

  const reserved = new Set(['1,2', '0,2', '2,2']);
  for (const [ex, ey] of enemyCoords) {
    reserved.add(`${ex},${ey}`);
  }

  const candidates = [];
  for (let y = 0; y < GRID_ROWS; y++) {
    for (let x = 0; x < GRID_COLS; x++) {
      if (!reserved.has(`${x},${y}`)) {
        candidates.push([x, y]);
      }
    }
  }

  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }

  let cursor = 0;
  const place = (terrainId, count, avoidEdges = false) => {
    let placed = 0;
    while (placed < count && cursor < candidates.length) {
      const [x, y] = candidates[cursor++];
      if (avoidEdges && (x === 0 || x === GRID_COLS - 1)) continue;
      grid[y][x] = terrainId;
      placed += 1;
    }
  };

  place('pillar', theme.pillarCount || 0, true);
  place('ley_vent', theme.leyVentCount || 0, false);
  place('void_dead', theme.voidDeadCount || 0, false);
  place('water', theme.waterCount || 0, false);
  place('slag', theme.slagCount || 0, false);
  place('shadow', theme.shadowCount || 0, false);
  place('silk_web', theme.webCount || 0, false);

  return grid;
}

function selectEnemyIntent(enemy, combat) {
  if (!enemy || enemy.hp <= 0) return null;
  if ((enemy.statuses?.stun || 0) > 0) {
    return {
      skillId: 'stunned',
      name: 'Staggered',
      telegraphLabel: 'Lockstep disrupted — unable to act next turn',
      damageType: 'utility',
      range: 0,
      aoe: 0,
      powerMult: 0,
      estimatedDamage: 0,
      effect: null
    };
  }

  const skills = Array.isArray(enemy.skills) && enemy.skills.length > 0
    ? enemy.skills
    : [{ id: 'strike', name: 'Lunge', range: 1, aoe: 0, powerMult: 1, damageType: 'physical', telegraphLabel: 'Advances to strike', effect: null, cooldown: 0 }];

  const silenced = (enemy.statuses?.silence || 0) > 0;
  const dist = chebyshev(enemy.x, enemy.y, combat.player.x, combat.player.y);

  const ready = skills.filter((s) => {
    if ((enemy.cooldowns?.[s.id] || 0) > 0) return false;
    if (silenced && s.damageType === 'affinity') return false;
    return true;
  });

  const pool = ready.length > 0 ? ready : [skills[0]];
  // Prefer highest cooldown / strongest available skill in reach or within move+range
  const sorted = [...pool].sort((a, b) => {
    const aReach = (a.range + enemy.moveRange >= dist) ? 1 : 0;
    const bReach = (b.range + enemy.moveRange >= dist) ? 1 : 0;
    if (bReach !== aReach) return bReach - aReach;
    return (b.powerMult || 1) - (a.powerMult || 1);
  });

  const chosen = sorted[0];
  const weakenMult = (enemy.statuses?.weaken || 0) > 0 ? 0.7 : 1.0;
  const est = chosen.damageType === 'utility' && (chosen.powerMult || 0) === 0
    ? 0
    : Math.max(1, Math.round(enemy.attack * (chosen.powerMult || 1) * weakenMult));

  return {
    skillId: chosen.id,
    name: chosen.name,
    telegraphLabel: chosen.telegraphLabel || chosen.name,
    damageType: chosen.damageType || 'physical',
    range: chosen.range ?? 1,
    aoe: chosen.aoe ?? 0,
    powerMult: chosen.powerMult ?? 1,
    effect: chosen.effect ?? null,
    cooldown: chosen.cooldown ?? 0,
    estimatedDamage: est
  };
}

export function computeEnemyIntents(combat) {
  for (const e of combat.enemies) {
    if (e.hp > 0) {
      e.intent = selectEnemyIntent(e, combat);
    } else {
      e.intent = null;
    }
  }
}

function hasBattleZenith(player) {
  return Boolean(player?.affinities?.some((a) => a.id === 'battle_zenith'));
}

export function createCombatState({
  player,
  monsterIds = ['ashrat'],
  dungeon = null,
  isConfluence = false,
  isCoreExtraction = false,
  mutated = false,
  rng = Math.random
} = {}) {
  const ids = Array.isArray(monsterIds) && monsterIds.length > 0 ? monsterIds : ['ashrat'];
  const spawnSlots = [
    [7, 2], [8, 4], [7, 0], [8, 1], [6, 3], [8, 5]
  ];
  const enemyCoords = ids.map((_, idx) => spawnSlots[idx % spawnSlots.length]);
  const grid = generateTerrainGrid(dungeon?.terrainTheme || null, enemyCoords, rng);

  const stats = getEffectiveStats(player);
  const scaleMult = mutated ? 1.2 : 1.0;

  const enemies = ids.map((id, idx) => {
    const def = MONSTERS[id] || MONSTERS.ashrat;
    const [ex, ey] = enemyCoords[idx];
    const scaledHp = Math.round(def.maxHp * scaleMult);
    const scaledAtk = Math.round(def.attack * (mutated ? 1.15 : 1.0));

    return {
      uid: `enemy_${idx}_${def.id}`,
      id: def.id,
      name: mutated ? `Mutated ${def.name}` : def.name,
      rank: def.rank,
      tier: def.tier,
      tierIndex: def.tierIndex ?? 0,
      realm: def.realm || 'neutral',
      aspectLabel: def.aspectLabel || 'Neutral',
      behaviors: [...(def.behaviors || [])],
      isBoss: Boolean(def.isBoss),
      signatureMechanics: { ...(def.signatureMechanics || {}) },
      domainSpec: def.domainSpec ? { ...def.domainSpec } : null,
      skills: def.skills || [],
      lootTable: def.lootTable || [],
      xpReward: Math.round((def.xpReward || 20) * (mutated ? 1.35 : 1)),
      bountyCopper: Math.round((def.bountyCopper || 150) * (mutated ? 1.6 : 1)),
      fieldNotes: def.fieldNotes || '',
      x: ex,
      y: ey,
      hp: scaledHp,
      maxHp: scaledHp,
      attack: scaledAtk,
      defense: def.defense || 0,
      moveRange: def.moveRange || 2,
      shield: 0,
      lastDamageKey: null,
      adaptedAspect: null,
      adaptedStacks: 0,
      cauterizedTurns: 0,
      phaseState: 'solid',
      phaseTimer: 0,
      cooldowns: {},
      statuses: {},
      intent: null
    };
  });

  const combat = {
    grid,
    dungeonId: dungeon?.id || null,
    dungeonName: dungeon?.name || 'Skirmish Ground',
    sourcePlayer: player,
    player: {
      x: 1,
      y: 2,
      hp: Math.min(stats.maxHp, player.hp ?? stats.maxHp),
      maxHp: stats.maxHp,
      mana: Math.min(stats.maxMana, player.mana ?? stats.maxMana),
      maxMana: stats.maxMana,
      manaDebt: player.manaDebt || 0,
      conduitIntegrity: player.conduitIntegrity ?? 100,
      ap: 2,
      maxAp: 2,
      shield: 0,
      sovereignActive: false,
      airborne: false,
      phased: false,
      evadeNext: false,
      counterStance: false,
      reflectPct: 0,
      bonusMove: 0,
      tookProjectionDamageLastTurn: false,
      falseDomainUsed: false,
      consumableUsedThisTurn: false,
      warFuryStacks: 0,
      escalation: 0,
      ascendantLevel: 0,
      berserkerActive: false,
      berserkerTurns: 0,
      pressureShellTurns: 0,
      risingTideCharged: false,
      battleScarringMap: {},
      confluenceAscendantFree: false,
      statuses: {}
    },
    enemies,
    playerDomain: null,
    enemyDomain: null,
    nullZones: [],
    turn: 1,
    status: 'active',
    isBossFight: enemies.some((e) => e.isBoss),
    isCoreExtraction: Boolean(isCoreExtraction),
    isConfluence: Boolean(isConfluence),
    mutated: Boolean(mutated),
    log: [],
    vfxQueue: [],
    vfxCounter: 0
  };

  computeEnemyIntents(combat);
  const foeNames = enemies.map((e) => e.name).join(', ');
  pushLog(combat, 'system', `Encounter opened: ${foeNames} block the chamber ahead.`);
  if (isConfluence) {
    pushLog(combat, 'domain', 'Twin-Moon Confluence surges along the floor (-20% Mana cost, +30% Affinity output).');
    if (hasBattleZenith(player)) {
      combat.player.ascendantLevel = Math.max(combat.player.ascendantLevel, 2);
      combat.player.confluenceAscendantFree = true;
      pushLog(
        combat,
        'sovereign',
        'War World Confluence Connection: Battle Zenith locks into sustained 2nd Ascendant State at zero Ascendant cost!'
      );
    }
  }
  if (isAlphaDisrupted(combat)) {
    pushLog(combat, 'combat', 'Hollow Hound Alpha pack howl disrupts active mana (+25% cast cost while alive).');
  }

  return combat;
}

export function getPlayerActionList(combat) {
  const player = combat.sourcePlayer;
  const stats = getEffectiveStats(player);
  const cp = combat.player;
  const alphaDisrupted = isAlphaDisrupted(combat);

  const calcCost = (baseMana, familiarity = 0) => computeManaCost(baseMana, {
    familiarity,
    conduitIntegrity: cp.conduitIntegrity,
    tierIndex: stats.effectiveTierIndex,
    isConfluence: combat.isConfluence,
    falseDomainScar: Boolean(player.falseDomainScar),
    itemReduction: stats.itemReduction,
    alphaDisrupted
  });

  const actions = [
    {
      id: 'basic_strike',
      name: 'Steel Strike',
      kind: 'basic',
      ap: 1,
      mana: 0,
      finalManaCost: 0,
      range: 1,
      aoe: 0,
      targetType: 'enemy',
      damageType: 'physical',
      power: 1.0,
      effect: null,
      realm: 'neutral',
      secondaryRealm: null,
      isHybrid: false,
      desc: '0 Mana strike with equipped weapon. Always available even under Null zones or Debt.'
    }
  ];

  for (const affEntry of player.affinities || []) {
    const aff = getAffinity(affEntry.id);
    if (!aff) continue;
    const cap = Math.min(affEntry.ceilingTier ?? 8, stats.effectiveTierIndex);
    const [p1, p2] = aff.projectionSkills || [];

    if (cap === 0 && p1) {
      const baseMana = Math.max(4, Math.round((p1.mana || 10) * 0.6));
      actions.push({
        id: `spark_${p1.id}`,
        affinityId: aff.id,
        name: `${p1.name} (Spark)`,
        kind: 'passive_spark',
        ap: p1.ap || 1,
        mana: baseMana,
        finalManaCost: calcCost(baseMana, 0),
        range: Math.min(3, Math.max(1, p1.range ?? 1)),
        aoe: 0,
        targetType: p1.targetType,
        damageType: p1.damageType,
        power: Number(((p1.power || 1) * 0.72).toFixed(2)),
        effect: p1.effect,
        realm: aff.realm,
        secondaryRealm: aff.secondaryRealm || null,
        isHybrid: Boolean(aff.isHybrid),
        desc: `Lit-tier partial bleed of ${aff.name}. ${p1.desc}`
      });
    } else {
      if (p1) {
        actions.push({
          ...p1,
          affinityId: aff.id,
          kind: 'projection',
          finalManaCost: calcCost(p1.mana, 0),
          realm: aff.realm,
          secondaryRealm: aff.secondaryRealm || null,
          isHybrid: Boolean(aff.isHybrid)
        });
      }
      if (p2) {
        actions.push({
          ...p2,
          affinityId: aff.id,
          kind: 'projection',
          finalManaCost: calcCost(p2.mana, 0),
          realm: aff.realm,
          secondaryRealm: aff.secondaryRealm || null,
          isHybrid: Boolean(aff.isHybrid)
        });
      }
      if (Array.isArray(aff.extraSkills)) {
        for (const extra of aff.extraSkills) {
          if (cap >= (extra.minTier || 1)) {
            actions.push({
              ...extra,
              affinityId: aff.id,
              kind: (extra.minTier || 1) >= 3 ? 'sovereign' : 'projection',
              finalManaCost: calcCost(extra.mana, 0),
              realm: aff.realm,
              secondaryRealm: aff.secondaryRealm || null,
              isHybrid: Boolean(aff.isHybrid)
            });
          }
        }
      }
      if (cap >= 3 && aff.sovereign?.authoredSkill) {
        const sov = aff.sovereign.authoredSkill;
        actions.push({
          ...sov,
          affinityId: aff.id,
          kind: 'sovereign',
          isSovereignSkill: true,
          finalManaCost: calcCost(sov.mana, 0),
          realm: aff.realm,
          secondaryRealm: aff.secondaryRealm || null,
          isHybrid: Boolean(aff.isHybrid)
        });
      }
    }
  }

  for (const tech of player.techniques || []) {
    const aff = getAffinity(tech.affinityId);
    const principle = UNIVERSAL_PRINCIPLES.find((p) => p.id === tech.principleId);
    if (!aff || !principle) continue;

    const affEntry = (player.affinities || []).find((a) => a.id === aff.id);
    const cap = Math.min(affEntry?.ceilingTier ?? 8, stats.effectiveTierIndex);
    if (cap < (principle.minTier || 1)) continue;

    const base = aff.projectionSkills?.[0] || {
      mana: 10, range: 3, aoe: 0, targetType: 'enemy', damageType: 'affinity', power: 1.25
    };
    const baseMana = Math.max(4, (base.mana || 10) + (principle.manaDelta || 0));
    const range = Math.max(1, (base.range || 3) + (principle.rangeDelta || 0));
    const aoe = Math.max(base.aoe || 0, principle.aoe || 0);
    const basePow = base.power > 0 ? base.power : 1.2;
    const power = Number((basePow * (principle.powerMult || 1)).toFixed(2));
    const targetType = principle.effect === 'create_slag' || principle.effect === 'clear_hazards'
      ? 'tile'
      : (base.targetType === 'self' || base.targetType === 'tile' ? 'enemy' : base.targetType);

    actions.push({
      id: tech.id,
      techId: tech.id,
      affinityId: aff.id,
      principleId: principle.id,
      name: tech.name,
      kind: 'technique',
      familiarity: tech.familiarity || 0,
      ap: principle.ap || 1,
      mana: baseMana,
      finalManaCost: calcCost(baseMana, tech.familiarity || 0),
      range,
      aoe,
      targetType,
      damageType: base.damageType === 'utility' || base.damageType === 'heal' ? 'affinity' : base.damageType,
      power,
      effect: principle.effect,
      realm: aff.realm,
      secondaryRealm: aff.secondaryRealm || null,
      isHybrid: Boolean(aff.isHybrid),
      desc: `${principle.code} ${principle.name} (${tech.familiarity || 0}% Familiarity): ${principle.desc}`
    });
  }

  for (const item of player.inventory || []) {
    const def = findCatalogItem(item.id) || item;
    if ((item.kind !== 'consumable' && item.kind !== 'rune') || (item.qty ?? 1) <= 0) continue;
    const targetType =
      def.effect === 'suppress_enemy' || def.effect === 'rune_blast' || def.effect === 'dispel_enemy'
        ? 'enemy'
        : 'self';
    const range = targetType === 'enemy' ? 4 : 0;
    actions.push({
      id: `item_${item.id}`,
      itemId: item.id,
      name: item.name || def.name,
      kind: 'item',
      isItem: true,
      qty: item.qty ?? 1,
      ap: 0,
      mana: 0,
      finalManaCost: 0,
      range,
      aoe: 0,
      targetType,
      damageType: 'utility',
      power: 0,
      effect: def.effect,
      value: def.value,
      realm: 'neutral',
      disabled: Boolean(cp.consumableUsedThisTurn),
      desc: `${def.desc} (0 AP · 1 item/turn · ×${item.qty ?? 1})`
    });
  }

  return actions;
}

export function getReachableTiles(combat) {
  if (combat.status !== 'active' || (combat.player.ap || 0) < 1) return [];
  if ((combat.player.statuses?.root || 0) > 0) return [];

  const maxMove = getPlayerMaxMove(combat);
  const canFly = Boolean(combat.player.airborne || combat.player.phased);
  const startKey = `${combat.player.x},${combat.player.y}`;

  const bestCost = new Map([[startKey, 0]]);
  const queue = [{ x: combat.player.x, y: combat.player.y, cost: 0 }];
  const reachable = [];

  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift();
    if (cur.cost > bestCost.get(`${cur.x},${cur.y}`)) continue;

    for (const [dx, dy] of dirs) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      if (nx < 0 || nx >= GRID_COLS || ny < 0 || ny >= GRID_ROWS) continue;
      if (getEnemyAt(combat, nx, ny)) continue;

      const tile = combat.grid[ny][nx];
      if (!canFly && tile === 'pillar') continue;

      const stepCost = !canFly && tile === 'water' ? 2 : 1;
      const nextCost = cur.cost + stepCost;
      if (nextCost > maxMove) continue;

      const key = `${nx},${ny}`;
      if (!bestCost.has(key) || nextCost < bestCost.get(key)) {
        bestCost.set(key, nextCost);
        queue.push({ x: nx, y: ny, cost: nextCost });
        if (!(nx === combat.player.x && ny === combat.player.y) && tile !== 'pillar') {
          reachable.push({ x: nx, y: ny, cost: nextCost });
        }
      }
    }
  }

  const unique = new Map();
  for (const r of reachable) {
    const k = `${r.x},${r.y}`;
    if (!unique.has(k) || r.cost < unique.get(k).cost) unique.set(k, r);
  }
  return Array.from(unique.values());
}

export function movePlayer(combat, tx, ty) {
  if (combat.status !== 'active') return { ok: false, message: 'Combat has already concluded.' };
  if ((combat.player.ap || 0) < 1) return { ok: false, message: 'No AP remaining this turn.' };
  if ((combat.player.statuses?.root || 0) > 0) {
    return { ok: false, message: 'Rooted in place — break the bind or phase clear.' };
  }

  const reachable = getReachableTiles(combat);
  if (!reachable.some((r) => r.x === tx && r.y === ty)) {
    return { ok: false, message: 'Destination tile is out of reach or blocked.' };
  }

  combat.player.ap -= 1;
  combat.player.x = tx;
  combat.player.y = ty;

  const tile = combat.grid[ty][tx];
  let message = `Moved to (${tx}, ${ty}).`;

  if (!combat.player.airborne && !combat.player.phased) {
    if (tile === 'slag' && !hasPlayerFireImmunity(combat)) {
      const dmg = 12;
      applyDamageToPlayer(combat, dmg, 'Slag blister');
      message = `Crossed molten slag at (${tx}, ${ty}) — took ${dmg} fire damage.`;
      pushVfx(combat, 'hit', tx, ty, { text: `-${dmg}`, color: '#d95b45' });
    } else if (tile === 'silk_web') {
      combat.player.statuses.root = 1;
      combat.player.mana = Math.max(0, combat.player.mana - 6);
      combat.grid[ty][tx] = 'stone';
      message = `Snared in Abyssal silk at (${tx}, ${ty}) — Rooted for 1 turn and drained 6 Mana.`;
      pushVfx(combat, 'hit', tx, ty, { text: 'ROOTED', color: '#bf4337' });
    }
  }

  pushLog(combat, 'system', message);
  if (combat.player.hp <= 0) {
    combat.status = 'defeat';
    pushLog(combat, 'combat', 'Vitality failed crossing the chamber hazard.');
  }
  return { ok: true, message };
}

export function getValidTargets(combat, actionId) {
  if (combat.status !== 'active') return [];
  const actions = getPlayerActionList(combat);
  const action = actions.find((a) => a.id === actionId);
  if (!action || action.disabled) return [];
  if ((combat.player.ap || 0) < (action.ap || 0)) return [];

  const px = combat.player.x;
  const py = combat.player.y;

  if (action.targetType === 'self') {
    return [{ x: px, y: py }];
  }

  if (action.targetType === 'enemy') {
    return getLivingEnemies(combat)
      .filter((e) => chebyshev(px, py, e.x, e.y) <= (action.range ?? 1))
      .map((e) => ({ x: e.x, y: e.y }));
  }

  const isBlink = action.effect === 'teleport' || action.effect === 'shadow_blink' || action.effect === 'phase_step';
  const tiles = [];
  for (let y = 0; y < GRID_ROWS; y++) {
    for (let x = 0; x < GRID_COLS; x++) {
      if (chebyshev(px, py, x, y) > (action.range ?? 1)) continue;
      if (isBlink) {
        if (combat.grid[y][x] === 'pillar') continue;
        if (getEnemyAt(combat, x, y)) continue;
      }
      tiles.push({ x, y });
    }
  }
  return tiles;
}

function isCauterizingHit(action) {
  if (!action) return false;
  if (['hellfire', 'void_flame', 'entropy_touch', 'calamity_call', 'fallen_seraph'].includes(action.affinityId)) {
    return true;
  }
  if (['hellfire_burn', 'existential_burn', 'create_slag', 'rune_blast'].includes(action.effect)) {
    return true;
  }
  return false;
}

function applyDamageToEnemy(combat, enemy, rawDmg, {
  damageKey = 'physical',
  damageType = 'physical',
  realm = 'neutral',
  secondaryRealm = null,
  isHybrid = false,
  isAoe = false,
  isDispel = false,
  ignorePhase = false,
  bypassEnemyShield = false,
  armorPierce = 0,
  bypassReflection = false,
  cauterize = false,
  stats
} = {}) {
  // Voidjaw phasing check
  if (enemy.phaseState === 'phased' && !isAoe && !isDispel && !ignorePhase && realm !== 'overvoid') {
    pushLog(combat, 'combat', `${enemy.name} slips partially into OverVoid phase — direct strike phases cleanly past.`);
    pushVfx(combat, 'miss', enemy.x, enemy.y, { text: 'PHASED', color: '#78828c' });
    return { damage: 0, reflected: 0, killed: false };
  }

  let dmg = rawDmg;

  // Polarity calculation
  const pol = computeAffinityInteraction({
    attackerRealm: realm,
    attackerSecondaryRealm: secondaryRealm,
    attackerTier: stats.effectiveTierIndex,
    defenderRealm: enemy.realm || 'neutral',
    defenderTier: enemy.tierIndex || 0,
    isHybrid
  });
  dmg *= pol.multiplier;

  // Incorporeal check (Mirror Wraith, Specter Knight)
  if (enemy.signatureMechanics?.incorporeal && damageType === 'physical') {
    dmg *= 0.45;
  }

  // Adaptive Carapace (Vorrkai)
  if (enemy.signatureMechanics?.adaptiveCarapace) {
    if (enemy.lastDamageKey === damageKey) {
      enemy.adaptedStacks = Math.min(2, (enemy.adaptedStacks || 0) + 1);
    } else {
      enemy.lastDamageKey = damageKey;
      enemy.adaptedStacks = 0;
    }
    if (enemy.adaptedStacks > 0) {
      const resist = enemy.adaptedStacks === 1 ? 0.35 : 0.7;
      dmg *= (1 - resist);
    }
  }

  // Defense mitigation
  const corrodedFactor = (enemy.statuses?.corrode || 0) > 0 ? 0.55 : 1.0;
  const domainDefFactor = combat.playerDomain && isTileInDomain(combat.playerDomain, enemy.x, enemy.y)
    ? 0.8
    : 1.0;
  const effectiveDef = Math.max(0, enemy.defense * corrodedFactor * domainDefFactor * (1 - armorPierce));
  dmg = Math.max(2, Math.round(dmg - effectiveDef * 0.55));

  // Absorb with enemy shield first unless bypassed (Piercing Cannon)
  let remaining = dmg;
  if ((enemy.shield || 0) > 0 && !bypassEnemyShield) {
    const absorbed = Math.min(enemy.shield, remaining);
    enemy.shield -= absorbed;
    remaining -= absorbed;
  }

  enemy.hp = Math.max(0, enemy.hp - remaining);
  if (cauterize) {
    enemy.cauterizedTurns = 2;
  }

  const label = pol.label ? ` (${pol.label})` : '';
  pushLog(combat, 'combat', `Hit ${enemy.name} for ${dmg} damage${label}${cauterize ? ' [Cauterized]' : ''}.`);
  pushVfx(combat, 'hit', enemy.x, enemy.y, {
    text: `-${dmg}`,
    color: REALMS[realm]?.color || '#e2b666'
  });

  // Spell reflection (Mirror Wraith)
  let reflected = 0;
  if (enemy.signatureMechanics?.reflectsSpells && damageType === 'affinity' && !bypassReflection && !isDispel && enemy.hp > 0) {
    reflected = Math.max(2, Math.round(dmg * 0.25));
    applyDamageToPlayer(combat, reflected, `${enemy.name} reflection`);
  }

  let killed = false;
  if (enemy.hp <= 0) {
    killed = true;
    pushLog(combat, 'combat', `${enemy.name} falls!`);
    if (combat.enemyDomain && combat.enemyDomain.ownerUid === enemy.uid) {
      combat.enemyDomain = null;
      pushLog(combat, 'domain', `${enemy.name}'s Domain shatters as its anchor collapses.`);
    }
    const burst = Number(enemy.signatureMechanics?.sympatheticDetonation || 0);
    if (burst > 0) {
      pushLog(combat, 'combat', `${enemy.name} detonates violently in condensed Oceanus mana (${burst} blast damage within 1 tile)!`);
      pushVfx(combat, 'burst', enemy.x, enemy.y, { text: `BLAST ${burst}`, color: '#56a9bf' });
      if (chebyshev(combat.player.x, combat.player.y, enemy.x, enemy.y) <= 1) {
        applyDamageToPlayer(combat, burst, 'Sympathetic detonation');
      }
      for (const other of getLivingEnemies(combat)) {
        if (other.uid !== enemy.uid && chebyshev(other.x, other.y, enemy.x, enemy.y) <= 1) {
          other.hp = Math.max(0, other.hp - burst);
        }
      }
    }
  }

  return { damage: dmg, reflected, killed };
}

function applyDamageToPlayer(combat, rawDmg, sourceLabel = 'Attack') {
  let dmg = Math.max(0, Math.round(rawDmg));
  if (dmg === 0) return 0;

  let remaining = dmg;
  if ((combat.player.shield || 0) > 0) {
    const absorbed = Math.min(combat.player.shield, remaining);
    combat.player.shield -= absorbed;
    remaining -= absorbed;
  }

  if (remaining > 0) {
    combat.player.hp = Math.max(0, combat.player.hp - remaining);
    pushVfx(combat, 'playerHit', combat.player.x, combat.player.y, {
      text: `-${remaining}`,
      color: '#d95b45'
    });
    pushLog(combat, 'combat', `${sourceLabel} deals ${remaining} HP damage.`);
  } else {
    pushVfx(combat, 'block', combat.player.x, combat.player.y, {
      text: `BLOCKED ${dmg}`,
      color: '#dcb05a'
    });
    pushLog(combat, 'system', `Ward absorbed ${dmg} damage from ${sourceLabel}.`);
  }
  return remaining;
}

function consumeInventoryItem(player, itemId) {
  const idx = (player.inventory || []).findIndex((e) => e.id === itemId);
  if (idx === -1) return false;
  const entry = player.inventory[idx];
  entry.qty = (entry.qty ?? 1) - 1;
  if (entry.qty <= 0) {
    player.inventory.splice(idx, 1);
  }
  return true;
}

export function executePlayerAction(combat, actionId, tx, ty) {
  if (combat.status !== 'active') return { ok: false, message: 'Combat already concluded.' };
  const actions = getPlayerActionList(combat);
  const action = actions.find((a) => a.id === actionId);
  if (!action) return { ok: false, message: 'Action unavailable.' };
  if (action.disabled) return { ok: false, message: 'Already used a belt item this turn.' };
  if ((combat.player.ap || 0) < (action.ap || 0)) {
    return { ok: false, message: 'Not enough AP remaining.' };
  }

  const valid = getValidTargets(combat, actionId);
  if (!valid.some((t) => t.x === tx && t.y === ty)) {
    return { ok: false, message: 'Target out of range or invalid.' };
  }

  const stats = getEffectiveStats(combat.sourcePlayer);

  // 1. Handle Consumables & Prepared Runes (0 AP)
  if (action.isItem) {
    combat.player.consumableUsedThisTurn = true;
    consumeInventoryItem(combat.sourcePlayer, action.itemId);
    const enemy = getEnemyAt(combat, tx, ty);

    if (action.effect === 'restore_mana') {
      const gain = Math.round((action.value || 40) * stats.potionMultiplier);
      combat.player.mana = Math.min(combat.player.maxMana, combat.player.mana + gain);
      pushLog(combat, 'system', `Drank ${action.name}: +${gain} Mana.`);
      pushVfx(combat, 'heal', combat.player.x, combat.player.y, { text: `+${gain} MP`, color: '#56a9bf' });
    } else if (action.effect === 'restore_mana_pct') {
      const pct = Math.max(10, action.value || 35) / 100;
      const gain = Math.round(combat.player.maxMana * pct * stats.potionMultiplier);
      combat.player.mana = Math.min(combat.player.maxMana, combat.player.mana + gain);
      pushLog(combat, 'system', `Drank ${action.name}: +${gain} Mana (${action.value || 35}% pool).`);
      pushVfx(combat, 'heal', combat.player.x, combat.player.y, { text: `+${gain} MP`, color: '#56a9bf' });
    } else if (action.effect === 'restore_hp') {
      const gain = Math.round((action.value || 45) * stats.potionMultiplier * (1 + stats.healBonus));
      combat.player.hp = Math.min(combat.player.maxHp, combat.player.hp + gain);
      pushLog(combat, 'system', `Used ${action.name}: +${gain} HP.`);
      pushVfx(combat, 'heal', combat.player.x, combat.player.y, { text: `+${gain} HP`, color: '#70a880' });
    } else if (action.effect === 'full_restore') {
      combat.player.hp = combat.player.maxHp;
      delete combat.player.statuses.bleed;
      delete combat.player.statuses.poison;
      delete combat.player.statuses.burn;
      delete combat.player.statuses.root;
      pushLog(combat, 'sovereign', `${action.name}: Full vitality restored and all bodily afflictions purged.`);
      pushVfx(combat, 'heal', combat.player.x, combat.player.y, { text: 'FULL HP', color: '#70a880' });
    } else if (action.effect === 'repair_conduit') {
      combat.player.conduitIntegrity = Math.min(100, (combat.player.conduitIntegrity ?? 100) + (action.value || 25));
      combat.player.manaDebt = Math.max(0, (combat.player.manaDebt || 0) - 12);
      pushLog(combat, 'sovereign', `Applied ${action.name}: +25% Conduit Integrity, -12 Mana Debt.`);
    } else if (action.effect === 'grant_shield') {
      const gain = Math.round((action.value || 42) * stats.runeMultiplier);
      combat.player.shield += gain;
      pushLog(combat, 'system', `Triggered ${action.name}: +${gain} Ward Shield.`);
      pushVfx(combat, 'shield', combat.player.x, combat.player.y, { text: `+${gain} WARD`, color: '#dcb05a' });
    } else if (action.effect === 'suppress_enemy' && enemy) {
      enemy.statuses.silence = Math.max(enemy.statuses.silence || 0, action.value || 2);
      pushLog(combat, 'combat', `Hurled ${action.name} at ${enemy.name}: Affinity skills silenced for 2 turns.`);
      pushVfx(combat, 'hit', enemy.x, enemy.y, { text: 'SILENCED', color: '#78828c' });
    } else if (action.effect === 'rune_blast' && enemy) {
      const raw = Math.round((action.value || 48) * stats.runeMultiplier);
      applyDamageToEnemy(combat, enemy, raw, {
        damageKey: 'rune_fire',
        damageType: 'affinity',
        realm: 'abyss',
        cauterize: true,
        stats
      });
    } else if (action.effect === 'dispel_enemy' && enemy) {
      enemy.shield = 0;
      enemy.adaptedStacks = 0;
      enemy.lastDamageKey = null;
      enemy.phaseState = 'solid';
      const raw = Math.round((action.value || 65) * stats.runeMultiplier * 0.45);
      applyDamageToEnemy(combat, enemy, raw, {
        damageKey: 'dispel_rune',
        damageType: 'affinity',
        realm: 'source',
        isDispel: true,
        stats
      });
    }

    if (getLivingEnemies(combat).length === 0) {
      combat.status = 'victory';
      pushLog(combat, 'sovereign', 'All hostiles neutralized — floor cleared.');
    }
    return { ok: true, action };
  }

  // 2. Spend AP & Mana (allows Mana Debt!)
  combat.player.ap -= action.ap || 1;
  const spend = applyManaSpend(combat.player, action.finalManaCost || 0, {
    debtMitigation: stats.debtMitigation,
    conduitResist: stats.conduitResist
  });
  if (spend.debtAdded > 0) {
    pushLog(
      combat,
      'combat',
      `MANA DEBT (+${spend.debtAdded}): vitality burned for ${spend.hpLoss} HP and ${spend.conduitLoss}% Conduit Integrity!`
    );
    pushVfx(combat, 'debt', combat.player.x, combat.player.y, {
      text: `DEBT -${spend.hpLoss}`,
      color: '#d95b45'
    });
    if (combat.player.hp <= 0) {
      combat.status = 'defeat';
      pushLog(combat, 'combat', 'Mana Debt tore open your conduit — fatal vitality collapse!');
      return { ok: true, action, debtKilled: true };
    }
  }

  // 3. Null Field / Nullmaw Dissolution Check (only for affinity-driven magic)
  if (action.damageType === 'affinity') {
    const nzOrigin = isInNullZone(combat, combat.player.x, combat.player.y);
    const nzTarget = isInNullZone(combat, tx, ty);
    if (nzOrigin.blocked || nzTarget.blocked) {
      const cause = nzOrigin.blocked ? nzOrigin.source : nzTarget.source;
      pushLog(combat, 'combat', `${action.name} unravels inside ${cause}'s Null Field — zero mana construct takes hold!`);
      pushVfx(combat, 'miss', tx, ty, { text: 'NULLIFIED', color: '#78828c' });
      return { ok: true, action, nullified: true };
    }
  }

  // 4. Movement / Blink Skills
  const isBlink = action.effect === 'teleport' || action.effect === 'shadow_blink' || action.effect === 'phase_step';
  if (isBlink) {
    const oldX = combat.player.x;
    const oldY = combat.player.y;
    combat.player.x = tx;
    combat.player.y = ty;
    if (action.effect === 'phase_step') combat.player.phased = true;
    pushVfx(combat, 'blink', tx, ty, { fromX: oldX, fromY: oldY, color: REALMS[action.realm]?.color || '#e4d9be' });
    pushLog(combat, 'system', `Blinked from (${oldX}, ${oldY}) to (${tx}, ${ty}) via ${action.name}.`);
  }

  // 5. Self Utility / Heal / Defense Effects
  if (action.effect === 'heal_self' || action.effect === 'cleanse_burn') {
    const healMult = 1 + stats.healBonus + (combat.player.sovereignActive ? 0.25 : 0);
    const healBase = action.power > 0 ? stats.attack * 0.68 * action.power : stats.attack * 0.78;
    const healAmt = Math.max(12, Math.round(healBase * healMult));
    combat.player.hp = Math.min(combat.player.maxHp, combat.player.hp + healAmt);
    delete combat.player.statuses.bleed;
    delete combat.player.statuses.poison;
    delete combat.player.statuses.burn;
    if (action.effect === 'cleanse_burn') {
      combat.player.manaDebt = Math.max(0, combat.player.manaDebt - 6);
    }
    pushLog(combat, 'system', `${action.name} restores +${healAmt} HP and purges lingering afflictions.`);
    pushVfx(combat, 'heal', combat.player.x, combat.player.y, { text: `+${healAmt}`, color: '#70a880' });
  }

  if (action.effect === 'shield_self' || action.effect === 'shield_and_hit') {
    const shieldAmt = Math.max(14, Math.round((stats.defense + stats.attack * 0.45) * (action.effect === 'shield_self' ? 1.35 : 0.7)));
    combat.player.shield += shieldAmt;
    pushLog(combat, 'system', `${action.name} braces +${shieldAmt} Ward Shield.`);
    pushVfx(combat, 'shield', combat.player.x, combat.player.y, { text: `+${shieldAmt}`, color: '#dcb05a' });
  }

  if (action.effect === 'pressure_shell') {
    const shieldAmt = Math.max(28, Math.round(28 + stats.defense * 1.0));
    combat.player.shield += shieldAmt;
    combat.player.pressureShellTurns = 2;
    pushLog(combat, 'sovereign', `Pressure Shell compressed inward (+${shieldAmt} Ward Shield; incoming strikes feed +4 Escalation).`);
    pushVfx(combat, 'shield', combat.player.x, combat.player.y, { text: `SHELL +${shieldAmt}`, color: '#c76f43' });
  }

  if (action.effect === 'rising_tide') {
    combat.player.escalation = Math.min(25, (combat.player.escalation || 0) + 3);
    combat.player.risingTideCharged = true;
    pushLog(combat, 'sovereign', `Rising Tide holds conduit surplus (+3 Escalation -> ${combat.player.escalation}/25; next strike deals +35%).`);
    pushVfx(combat, 'sovereign', combat.player.x, combat.player.y, { text: 'RISING TIDE', color: '#c76f43' });
  }

  if (action.effect === 'counter_stance') {
    const shieldAmt = Math.max(18, Math.round(20 + stats.defense * 0.6));
    combat.player.shield += shieldAmt;
    combat.player.counterStance = true;
    pushLog(combat, 'system', `${action.name}: +${shieldAmt} Guard & Counter-Parry braced.`);
  }

  if (action.effect === 'chaotic_redirect') {
    combat.player.reflectPct = 0.5;
    pushLog(combat, 'system', `${action.name} bends incoming vectors back at attackers (50% deflection).`);
  }

  if (action.effect === 'evade_next') {
    combat.player.evadeNext = true;
    pushLog(combat, 'system', `${action.name}: Afterimage displaced — next hostile blow will miss.`);
  }

  if (action.effect === 'burst_speed') {
    combat.player.bonusMove += 2;
    combat.player.ap += 1;
    pushLog(combat, 'system', `${action.name}: +2 Move Range and +1 AP surge.`);
  }

  if (action.effect === 'null_zone') {
    combat.nullZones.push({ x: tx, y: ty, radius: Math.max(1, action.aoe || 1), turns: 2 });
    pushLog(combat, 'domain', `Null Field settled around (${tx}, ${ty}) for 2 turns.`);
  }

  if (action.effect === 'clear_hazards') {
    const rad = Math.max(1, action.aoe || 1);
    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        if (chebyshev(tx, ty, x, y) <= rad) {
          if (['silk_web', 'slag', 'void_dead'].includes(combat.grid[y][x])) {
            combat.grid[y][x] = 'stone';
          }
        }
      }
    }
    pushLog(combat, 'system', `Purged surface hazards across a ${rad}-tile radius.`);
  }

  if (action.effect === 'shatter_pillar' || action.effect === 'skybreaker' || action.effect === 'battle_flare') {
    const rad = Math.max(1, action.aoe || 1);
    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        if (chebyshev(tx, ty, x, y) <= rad && combat.grid[y][x] === 'pillar') {
          combat.grid[y][x] = 'stone';
          pushLog(combat, 'combat', `Shattered load pillar at (${x}, ${y})!`);
        }
      }
    }
  }

  if (action.effect === 'create_slag') {
    combat.grid[ty][tx] = 'slag';
  }

  // 6. Damage & Debuffs on Targets
  const shouldAttack = (action.power || 0) > 0 && (
    action.effect === 'battle_flare' || !(action.targetType === 'self' && action.damageType !== 'physical')
  );
  if (shouldAttack) {
    const aoeRadius = action.aoe || 0;
    const hitEnemies = getLivingEnemies(combat).filter((e) =>
      aoeRadius > 0 ? chebyshev(tx, ty, e.x, e.y) <= aoeRadius : (e.x === tx && e.y === ty)
    );

    const tileUnderPlayer = combat.grid[combat.player.y][combat.player.x];
    let outMult = 1.0;

    if (action.id === 'basic_strike') {
      outMult *= 1 + (stats.strikeBonus ? stats.strikeBonus / Math.max(10, stats.attack) : 0);
    }

    if (action.damageType === 'affinity') {
      if (tileUnderPlayer === 'ley_vent') outMult *= 1.25;
      if (tileUnderPlayer === 'void_dead') {
        outMult *= action.realm === 'overvoid' ? 1.25 : 0.6;
      }
      if (tileUnderPlayer === 'water' && action.realm === 'source') outMult *= 1.15;
      if (combat.isConfluence) outMult *= 1.3;
      if (combat.sourcePlayer.raceId === 'tiefling' && ['abyss', 'chaotic_door', 'overvoid'].includes(action.realm)) {
        outMult *= 1.1;
      }
      if (combat.sourcePlayer.raceId === 'aasimar' && action.realm === 'silver_core') {
        outMult *= 1.15;
      }
    }

    if (combat.player.sovereignActive) outMult *= 1.35;
    if (combat.player.warFuryStacks > 0) outMult *= 1 + Math.min(0.45, combat.player.warFuryStacks * 0.15);
    if ((combat.player.escalation || 0) > 0) {
      outMult *= 1 + Math.min(1.0, combat.player.escalation * 0.04);
    }
    if (combat.player.berserkerActive) {
      outMult *= 2.5;
    } else if ((combat.player.ascendantLevel || 0) > 0) {
      const ascMults = [1.0, 1.35, 1.7, 2.2];
      outMult *= ascMults[Math.min(3, combat.player.ascendantLevel)] || 1.0;
    }
    if (combat.player.risingTideCharged) {
      outMult *= 1.35;
      combat.player.risingTideCharged = false;
    }

    if (combat.playerDomain && isTileInDomain(combat.playerDomain, combat.player.x, combat.player.y) && getTileDomainStatus(combat, combat.player.x, combat.player.y) !== 'contested') {
      outMult *= 1.2;
    }

    const cauterize = isCauterizingHit(action) || action.effect === 'skybreaker' || combat.sourcePlayer.equipped?.weapon === 'w_cinder_edge';
    const isDispel = ['dispel_ward', 'strip_shield', 'erase_dark', 'crimson_disc'].includes(action.effect);
    const ignorePhase = action.effect === 'orbital_prison';
    const bypassEnemyShield = action.effect === 'piercing_cannon';
    const bypassReflection = action.effect === 'bypass_reflection' || action.effect === 'crimson_disc';
    const armorPierce =
      action.effect === 'piercing_cannon' ? 0.85
      : action.effect === 'crimson_disc' || action.effect === 'armor_pierce' ? 0.6
      : (action.effect === 'precision_bolt' || action.affinityId === 'void_flame' ? 0.35 : 0);
    const damageKey = action.id === 'basic_strike' ? 'physical' : (action.affinityId || action.realm);

    for (const enemy of hitEnemies) {
      let targetMult = outMult;
      if (action.effect === 'bonus_vs_telegraph' && enemy.intent && enemy.intent.powerMult >= 1.1) {
        targetMult *= 1.35;
      }
      if ((action.effect === 'airborne_bonus' || action.effect === 'skybreaker') && combat.player.airborne) {
        targetMult *= action.effect === 'skybreaker' ? 1.3 : 1.4;
      }
      if (action.effect === 'execute_verdict' && enemy.hp < enemy.maxHp * 0.5) {
        targetMult *= 1.35;
      }
      if (combat.sourcePlayer.jobId === 'assassin' && chebyshev(combat.player.x, combat.player.y, enemy.x, enemy.y) <= 2) {
        targetMult *= 1 + (stats.flankBonus || 0);
      }

      if (isDispel && enemy.shield > 0) {
        const stripAmt = action.effect === 'crimson_disc' ? 40 : 45;
        enemy.shield = Math.max(0, enemy.shield - stripAmt);
        enemy.adaptedStacks = 0;
        enemy.lastDamageKey = null;
      }

      const base = Math.max(8, stats.attack * 0.65) * (action.power || 1) * targetMult;
      const res = applyDamageToEnemy(combat, enemy, base, {
        damageKey,
        damageType: action.damageType,
        realm: action.realm,
        secondaryRealm: action.secondaryRealm,
        isHybrid: action.isHybrid,
        isAoe: aoeRadius > 0,
        isDispel,
        ignorePhase,
        bypassEnemyShield,
        armorPierce,
        bypassReflection,
        cauterize,
        stats
      });

      if (enemy.hp > 0 && res.damage > 0) {
        if (action.effect === 'stun_1') enemy.statuses.stun = Math.max(enemy.statuses.stun || 0, 1);
        if (action.effect === 'root_1' || action.effect === 'self_reinforce_bind' || action.effect === 'aura_crush' || action.effect === 'orbital_prison') {
          enemy.statuses.root = Math.max(enemy.statuses.root || 0, 1);
        }
        if (action.effect === 'silence_1') enemy.statuses.silence = Math.max(enemy.statuses.silence || 0, 1);
        if (action.effect === 'weaken_2' || action.effect === 'dread_weaken' || action.effect === 'aura_crush') {
          enemy.statuses.weaken = Math.max(enemy.statuses.weaken || 0, 2);
        }
        if (action.effect === 'corrode_def') enemy.statuses.corrode = Math.max(enemy.statuses.corrode || 0, 2);
        if (action.effect === 'slow_and_rupture') enemy.statuses.slow = Math.max(enemy.statuses.slow || 0, 1);
        if (action.effect === 'hellfire_burn' || action.effect === 'existential_burn' || action.effect === 'void_erode') {
          enemy.statuses.burn = Math.max(enemy.statuses.burn || 0, 2);
        }
        if ((action.effect === 'interrupt_intent' || action.effect === 'battle_flare') && enemy.intent) {
          enemy.intent.estimatedDamage = Math.round(enemy.intent.estimatedDamage * 0.6);
          enemy.intent.powerMult = Number(((enemy.intent.powerMult || 1) * 0.6).toFixed(2));
        }
        if (action.effect === 'knockback_2' || action.effect === 'battle_flare') {
          const dx = Math.sign(enemy.x - combat.player.x);
          const dy = Math.sign(enemy.y - combat.player.y);
          for (let step = 0; step < 2; step++) {
            const nx = enemy.x + dx;
            const ny = enemy.y + dy;
            if (nx >= 0 && nx < GRID_COLS && ny >= 0 && ny < GRID_ROWS && combat.grid[ny][nx] !== 'pillar' && !getEnemyAt(combat, nx, ny)) {
              enemy.x = nx;
              enemy.y = ny;
            }
          }
        }
      }
    }

    if (action.effect === 'escalate_fury') {
      combat.player.warFuryStacks = Math.min(3, (combat.player.warFuryStacks || 0) + 1);
    }
    if (action.effect === 'self_reinforce_bind') {
      combat.player.shield += 14;
    }
    if (action.effect === 'mana_wave') {
      combat.player.mana = Math.min(combat.player.maxMana, combat.player.mana + 8);
    }
  }

  if (action.techId) {
    incrementTechniqueFamiliarity(combat.sourcePlayer, action.techId, 12);
  }

  if (combat.player.hp <= 0) {
    combat.status = 'defeat';
    pushLog(combat, 'combat', 'Collapsed under reflected backlash.');
  } else if (getLivingEnemies(combat).length === 0) {
    combat.status = 'victory';
    pushLog(combat, 'sovereign', 'Chamber cleared — all hostiles eliminated.');
  } else {
    computeEnemyIntents(combat);
  }

  return { ok: true, action };
}

export function toggleSovereignForm(combat) {
  if (combat.status !== 'active') return { ok: false, message: 'Combat is not active.' };
  const stats = getEffectiveStats(combat.sourcePlayer);
  if (stats.effectiveTierIndex < 3) {
    return { ok: false, message: 'Requires Low Sovereign (Tier 3) or higher.' };
  }

  combat.player.sovereignActive = !combat.player.sovereignActive;
  const primaryId = combat.sourcePlayer.affinities?.[0]?.id;
  const aff = getAffinity(primaryId);

  if (combat.player.sovereignActive) {
    const cmd = aff?.sovereign?.releaseCommand || 'Manifest sovereignty.';
    const title = aff?.sovereign?.title || 'Sovereign Aspect';
    pushLog(combat, 'sovereign', `"${cmd}" — ${title} ignited (+35% output, 6 Mana/turn upkeep).`);
    pushVfx(combat, 'sovereign', combat.player.x, combat.player.y, {
      text: title,
      color: REALMS[aff?.realm]?.color || '#e2b666'
    });
  } else {
    pushLog(combat, 'system', 'Released Sovereign Form back to active Projection.');
  }
  return { ok: true, active: combat.player.sovereignActive };
}

export function toggleFlight(combat) {
  if (combat.status !== 'active') return { ok: false, message: 'Combat is not active.' };
  const stats = getEffectiveStats(combat.sourcePlayer);
  if (stats.effectiveTierIndex < 3) {
    return { ok: false, message: 'Inherent Flight unlocks at Low Sovereign (Tier 3).' };
  }
  combat.player.airborne = !combat.player.airborne;
  pushLog(
    combat,
    'sovereign',
    combat.player.airborne
      ? 'Ascended into Sovereign Flight — hovering clear of pillars, slag, and floor webs.'
      : 'Dropped boots back onto the chamber stone.'
  );
  return { ok: true, airborne: combat.player.airborne };
}

export function cycleAscendantState(combat, requestedLevel = null) {
  if (combat.status !== 'active') return { ok: false, message: 'Combat is not active.' };
  if (!hasBattleZenith(combat.sourcePlayer)) {
    return { ok: false, message: 'Ascendant States are unique to Battle Zenith.' };
  }
  const stats = getEffectiveStats(combat.sourcePlayer);
  const maxLevel = stats.effectiveTierIndex >= 3 ? 3 : stats.effectiveTierIndex >= 1 ? 2 : 0;
  if (maxLevel === 0) {
    return { ok: false, message: 'At Passive tier, the 1st Ascendant State triggers involuntarily under heavy danger.' };
  }

  const cur = combat.player.ascendantLevel || 0;
  const next = requestedLevel !== null
    ? clamp(Math.floor(requestedLevel), 0, maxLevel)
    : (cur >= maxLevel ? 0 : cur + 1);

  combat.player.ascendantLevel = next;
  const mastered = next <= (combat.sourcePlayer.masteredAscendantLevel ?? 0);
  const freeConfluence = combat.player.confluenceAscendantFree && next <= 2;

  if (next === 0) {
    pushLog(combat, 'system', 'Eased conduit back below Ascendant threshold.');
  } else {
    const multText = next === 1 ? '1.35×' : next === 2 ? '1.70×' : '2.20×';
    const note = freeConfluence
      ? 'Confluence Resonance — zero Ascendant drain'
      : mastered
      ? `Mastered — ${4 * next} MP/turn upkeep`
      : 'UNMASTERED — drains 16 MP & -7% Conduit/turn';
    pushLog(
      combat,
      'sovereign',
      `Ascendant State ${next} invoked (${multText} output · ${note}). Stone cracks underfoot from the pressure drop.`
    );
    pushVfx(combat, 'sovereign', combat.player.x, combat.player.y, {
      text: `ASCENDANT ${next}`,
      color: next === 3 ? '#d95b45' : '#e2b666'
    });
  }

  return { ok: true, ascendantLevel: next };
}

export function isTileInDomain(domain, x, y) {
  if (!domain || (domain.radius || 0) <= 0) return false;
  return Math.hypot(x - domain.anchorX, y - domain.anchorY) <= domain.radius + 0.15;
}

export function getTileDomainStatus(combat, x, y) {
  const inPlayer = isTileInDomain(combat.playerDomain, x, y);
  const inEnemy = isTileInDomain(combat.enemyDomain, x, y);
  if (inPlayer && inEnemy) return 'contested';
  if (inPlayer) return 'player';
  if (inEnemy) return 'enemy';
  return 'none';
}

function getContestedTileCount(combat) {
  if (!combat.playerDomain || !combat.enemyDomain) return 0;
  let count = 0;
  for (let y = 0; y < GRID_ROWS; y++) {
    for (let x = 0; x < GRID_COLS; x++) {
      if (getTileDomainStatus(combat, x, y) === 'contested') count += 1;
    }
  }
  return count;
}

export function canOpenDomain(combat, { isFalseDomain = false } = {}) {
  if (combat.status !== 'active') return { ok: false, reason: 'Combat has ended.' };
  if (combat.playerDomain) {
    return { ok: false, reason: 'Only one Domain may be anchored at a time.' };
  }
  if (combat.player.tookProjectionDamageLastTurn) {
    return {
      ok: false,
      reason: 'Cannot anchor a Domain while taking unblocked Projection/Sovereign damage last turn.'
    };
  }
  if ((combat.player.ap || 0) < 1) {
    return { ok: false, reason: 'Requires 1 AP to open a Domain.' };
  }

  const stats = getEffectiveStats(combat.sourcePlayer);
  if (isFalseDomain) {
    if (stats.effectiveTierIndex !== 4) {
      return { ok: false, reason: 'False Domain can only be forced at Peak Sovereign (Tier 4).' };
    }
    if (combat.player.falseDomainUsed) {
      return { ok: false, reason: 'Your scarred conduit cannot force another False Domain this battle.' };
    }
    return { ok: true };
  }

  if (stats.effectiveTierIndex < 5 || stats.domainRadiusTiles < 2) {
    return { ok: false, reason: 'True Domain unlocks at Low Domain (Tier 5, 150m).' };
  }
  return { ok: true };
}

export function openDomain(combat, { isFalseDomain = false } = {}) {
  const check = canOpenDomain(combat, { isFalseDomain });
  if (!check.ok) return check;

  const stats = getEffectiveStats(combat.sourcePlayer);
  const radius = isFalseDomain ? 2 : stats.domainRadiusTiles;
  const baseMana = 18 + radius * 4;
  const cost = computeManaCost(baseMana, {
    conduitIntegrity: combat.player.conduitIntegrity,
    tierIndex: stats.effectiveTierIndex,
    isConfluence: combat.isConfluence,
    falseDomainScar: Boolean(combat.sourcePlayer.falseDomainScar),
    itemReduction: stats.itemReduction,
    alphaDisrupted: isAlphaDisrupted(combat)
  });

  combat.player.ap -= 1;
  const spend = applyManaSpend(combat.player, cost, {
    debtMitigation: stats.debtMitigation,
    conduitResist: stats.conduitResist
  });

  if (isFalseDomain) {
    combat.player.falseDomainUsed = true;
    combat.player.conduitIntegrity = Math.max(0, (combat.player.conduitIntegrity ?? 100) - 25);
    combat.player.manaDebt = (combat.player.manaDebt || 0) + 25;
    combat.sourcePlayer.domainTouched = true;
    combat.sourcePlayer.falseDomainScar = true;
    combat.sourcePlayer.conduitIntegrity = combat.player.conduitIntegrity;
    combat.sourcePlayer.manaDebt = combat.player.manaDebt;
  }

  if (combat.player.hp <= 0) {
    combat.status = 'defeat';
    pushLog(combat, 'combat', 'Mana Debt killed you before the Domain geometry could lock.');
    return { ok: false, reason: 'Fatal Mana Debt during Domain anchor.' };
  }

  const primaryId = combat.sourcePlayer.affinities?.[0]?.id;
  const aff = getAffinity(primaryId);
  const domainDef = aff?.domain || {
    name: 'Anchored Law Field',
    lawDesc: 'Local physical constants obey your conduit.',
    perTurnDamage: 16,
    color: REALMS[aff?.realm]?.color || '#e2b666'
  };

  combat.playerDomain = {
    anchorX: combat.player.x,
    anchorY: combat.player.y,
    radius,
    realm: aff?.realm || 'source',
    affinityId: primaryId,
    name: isFalseDomain ? `False ${domainDef.name}` : domainDef.name,
    lawDesc: domainDef.lawDesc,
    perTurnDamage: Math.round((domainDef.perTurnDamage || 16) * (isFalseDomain ? 0.85 : 1)),
    color: domainDef.color || '#e2b666',
    isFalseDomain,
    turnsActive: 0
  };

  combat.sourcePlayer.stats = combat.sourcePlayer.stats || { kills: 0, bossesDefeated: 0, domainsOpened: 0 };
  combat.sourcePlayer.stats.domainsOpened += 1;

  pushLog(
    combat,
    'domain',
    `${combat.playerDomain.name} anchored at (${combat.player.x}, ${combat.player.y}) [Radius ${radius}]. ${domainDef.lawDesc}`
  );
  if (isFalseDomain) {
    pushLog(combat, 'combat', 'False Domain backlash: -25% Conduit Integrity, +25 Mana Debt, radius decays each turn!');
  }
  if (spend.debtAdded > 0) {
    pushLog(combat, 'combat', `Mana Debt accrued (+${spend.debtAdded}) opening the Domain!`);
  }
  if (getContestedTileCount(combat) > 0) {
    pushLog(combat, 'domain', 'DOMAIN CLASH! Conflicting laws grind together across the contested zone!');
    pushVfx(combat, 'clash', combat.playerDomain.anchorX, combat.playerDomain.anchorY, { text: 'CLASH!', color: '#d95b45' });
  } else {
    pushVfx(combat, 'domain', combat.player.x, combat.player.y, { text: combat.playerDomain.name, color: combat.playerDomain.color });
  }

  return { ok: true, domain: combat.playerDomain };
}

export function collapseDomain(combat) {
  if (!combat.playerDomain) return { ok: false, reason: 'No active player Domain.' };
  const name = combat.playerDomain.name;
  combat.playerDomain = null;
  pushLog(combat, 'domain', `Collapsed ${name} cleanly.`);
  return { ok: true };
}

function tryOpenBossDomain(enemy, combat) {
  if (!enemy.domainSpec || combat.enemyDomain) return;
  const shouldOpen = combat.turn >= 2 || enemy.hp < enemy.maxHp * 0.7;
  if (!shouldOpen) return;
  if ((enemy.statuses?.stun || 0) > 0 || (enemy.statuses?.silence || 0) > 0) return;

  combat.enemyDomain = {
    ownerUid: enemy.uid,
    anchorX: enemy.x,
    anchorY: enemy.y,
    radius: enemy.domainSpec.radius || 3,
    realm: enemy.domainSpec.realm || enemy.realm,
    name: enemy.domainSpec.name,
    lawDesc: enemy.domainSpec.lawDesc,
    perTurnDamage: enemy.domainSpec.perTurnDamage || 16,
    color: enemy.domainSpec.color || '#bf4337'
  };

  pushLog(
    combat,
    'domain',
    `${enemy.name} slams down ${combat.enemyDomain.name} centered at (${enemy.x}, ${enemy.y})! ${enemy.domainSpec.lawDesc}`
  );
  pushVfx(combat, 'domain', enemy.x, enemy.y, {
    text: combat.enemyDomain.name,
    color: combat.enemyDomain.color
  });

  if (getContestedTileCount(combat) > 0) {
    pushLog(combat, 'domain', 'DOMAIN CLASH! Your Domains collide across overlapping tiles — both sides suffer volatile drain!');
    pushVfx(combat, 'clash', enemy.x, enemy.y, { text: 'DOMAIN CLASH', color: '#e2b666' });
  }
}

export function endPlayerTurn(combat) {
  if (combat.status !== 'active') return { ok: false, message: 'Combat already concluded.' };

  const stats = getEffectiveStats(combat.sourcePlayer);
  let tookProjectionDamageThisRound = false;
  let debtAddedThisTurn = false;

  // 1. Domain Physics & Contested Space
  const contestedCount = getContestedTileCount(combat);
  if (contestedCount > 0 && combat.playerDomain && combat.enemyDomain) {
    pushLog(combat, 'domain', `Domain Clash persists across ${contestedCount} contested tiles (+6 Mana drain, clash shock)!`);
    const clashSpend = applyManaSpend(combat.player, 6, {
      debtMitigation: stats.debtMitigation,
      conduitResist: stats.conduitResist
    });
    if (clashSpend.debtAdded > 0) debtAddedThisTurn = true;

    const domainBoss = getLivingEnemies(combat).find((e) => e.uid === combat.enemyDomain?.ownerUid);
    if (domainBoss) {
      domainBoss.hp = Math.max(0, domainBoss.hp - 8);
      if (domainBoss.hp <= 0) {
        combat.enemyDomain = null;
        pushLog(combat, 'domain', `${domainBoss.name}'s Domain shatters in the clash!`);
      }
    }

    if (getTileDomainStatus(combat, combat.player.x, combat.player.y) === 'contested') {
      const dealt = applyDamageToPlayer(combat, 10, 'Contested space shear');
      if (dealt > 0) tookProjectionDamageThisRound = true;
    }
    for (const enemy of getLivingEnemies(combat)) {
      if (getTileDomainStatus(combat, enemy.x, enemy.y) === 'contested') {
        enemy.hp = Math.max(0, enemy.hp - 10);
        pushVfx(combat, 'clash', enemy.x, enemy.y, { text: '-10 CLASH', color: '#e2b666' });
      }
    }
  }

  // Non-contested Player Domain law pressure
  if (combat.playerDomain) {
    for (const enemy of getLivingEnemies(combat)) {
      const domStatus = getTileDomainStatus(combat, enemy.x, enemy.y);
      if (domStatus === 'player') {
        const dmg = Math.max(6, Math.round(combat.playerDomain.perTurnDamage - enemy.defense * 0.2));
        enemy.hp = Math.max(0, enemy.hp - dmg);
        pushVfx(combat, 'hit', enemy.x, enemy.y, {
          text: `-${dmg}`,
          color: combat.playerDomain.color || '#e2b666'
        });
        pushLog(combat, 'domain', `${combat.playerDomain.name} sears ${enemy.name} for ${dmg} law damage.`);
        if (combat.playerDomain.affinityId === 'hellfire' || combat.playerDomain.affinityId === 'void_flame') {
          enemy.cauterizedTurns = Math.max(enemy.cauterizedTurns || 0, 1);
        }
        if (enemy.hp <= 0 && combat.enemyDomain?.ownerUid === enemy.uid) {
          combat.enemyDomain = null;
        }
      }
    }
  }

  // Non-contested Enemy Domain hazard
  if (combat.enemyDomain && getTileDomainStatus(combat, combat.player.x, combat.player.y) === 'enemy') {
    const dealt = applyDamageToPlayer(combat, combat.enemyDomain.perTurnDamage || 14, combat.enemyDomain.name);
    const owner = combat.enemies.find((e) => e.uid === combat.enemyDomain?.ownerUid);
    if (dealt > 0 && (!owner || owner.tierIndex >= 1)) {
      tookProjectionDamageThisRound = true;
    }
  }

  // Burn DoTs on enemies
  for (const enemy of getLivingEnemies(combat)) {
    if ((enemy.statuses?.burn || 0) > 0) {
      const burnDmg = Math.max(6, Math.round(stats.attack * 0.25));
      enemy.hp = Math.max(0, enemy.hp - burnDmg);
      enemy.statuses.burn -= 1;
      pushLog(combat, 'combat', `${enemy.name} takes ${burnDmg} lingering burn damage.`);
      if (enemy.hp <= 0 && combat.enemyDomain?.ownerUid === enemy.uid) {
        combat.enemyDomain = null;
      }
    }
  }

  if (combat.player.hp <= 0) {
    combat.status = 'defeat';
    return { ok: true, status: 'defeat' };
  }
  if (getLivingEnemies(combat).length === 0) {
    combat.status = 'victory';
    pushLog(combat, 'sovereign', 'All hostiles defeated!');
    return { ok: true, status: 'victory' };
  }

  // 2. Enemy AI Turn
  for (const enemy of getLivingEnemies(combat)) {
    // Decrement cooldowns
    for (const k of Object.keys(enemy.cooldowns || {})) {
      if (enemy.cooldowns[k] > 0) enemy.cooldowns[k] -= 1;
    }

    // Stunned enemy skips action
    if ((enemy.statuses?.stun || 0) > 0) {
      enemy.statuses.stun -= 1;
      pushLog(combat, 'combat', `${enemy.name} recovers slowly from Stun.`);
      continue;
    }

    // Voidjaw Phasing toggle
    if (enemy.signatureMechanics?.phaseCooldown) {
      enemy.phaseTimer = (enemy.phaseTimer || 0) + 1;
      if (enemy.phaseTimer % Number(enemy.signatureMechanics.phaseCooldown) === 0) {
        enemy.phaseState = enemy.phaseState === 'solid' ? 'phased' : 'solid';
        pushLog(
          combat,
          'combat',
          enemy.phaseState === 'phased'
            ? `${enemy.name} blurs half a breath out of physical space [PHASED].`
            : `${enemy.name} snaps back into solid material.`
        );
      }
    }

    const intent = enemy.intent || selectEnemyIntent(enemy, combat);
    const desiredRange = intent?.range ?? 1;
    const distNow = chebyshev(enemy.x, enemy.y, combat.player.x, combat.player.y);

    // Move toward player if outside desired range and not rooted
    if ((enemy.statuses?.root || 0) <= 0 && distNow > desiredRange) {
      let steps = (enemy.statuses?.slow || 0) > 0 ? Math.max(1, Math.floor(enemy.moveRange / 2)) : enemy.moveRange;
      // Vorrkai Shadow-Fracture blink onto shadow tiles closer to player
      if (enemy.signatureMechanics?.fracturesShadow) {
        const shadowSpots = [];
        for (let sy = 0; sy < GRID_ROWS; sy++) {
          for (let sx = 0; sx < GRID_COLS; sx++) {
            if (combat.grid[sy][sx] === 'shadow' && !getEnemyAt(combat, sx, sy) && !(sx === combat.player.x && sy === combat.player.y)) {
              shadowSpots.push({ x: sx, y: sy, d: chebyshev(sx, sy, combat.player.x, combat.player.y) });
            }
          }
        }
        shadowSpots.sort((a, b) => a.d - b.d);
        if (shadowSpots.length > 0 && shadowSpots[0].d < distNow) {
          enemy.x = shadowSpots[0].x;
          enemy.y = shadowSpots[0].y;
          steps = 0;
          pushLog(combat, 'combat', `${enemy.name} fractures across stone into a shadow pocket at (${enemy.x}, ${enemy.y})!`);
        }
      }

      while (steps > 0 && chebyshev(enemy.x, enemy.y, combat.player.x, combat.player.y) > desiredRange) {
        const oldX = enemy.x;
        const oldY = enemy.y;
        const candidates = [
          [enemy.x + 1, enemy.y],
          [enemy.x - 1, enemy.y],
          [enemy.x, enemy.y + 1],
          [enemy.x, enemy.y - 1]
        ].filter(([nx, ny]) =>
          nx >= 0 && nx < GRID_COLS && ny >= 0 && ny < GRID_ROWS &&
          !(nx === combat.player.x && ny === combat.player.y) &&
          !getEnemyAt(combat, nx, ny) &&
          (combat.grid[ny][nx] !== 'pillar' || enemy.behaviors.includes('[SIEGE]') || enemy.signatureMechanics?.siegeBreaker)
        );

        candidates.sort((a, b) =>
          chebyshev(a[0], a[1], combat.player.x, combat.player.y) -
          chebyshev(b[0], b[1], combat.player.x, combat.player.y)
        );

        if (candidates.length === 0) break;
        const [nx, ny] = candidates[0];
        if (combat.grid[ny][nx] === 'pillar') {
          combat.grid[ny][nx] = 'stone';
          pushLog(combat, 'combat', `${enemy.name} smashes through the load pillar at (${nx}, ${ny})!`);
        }
        enemy.x = nx;
        enemy.y = ny;
        if (enemy.signatureMechanics?.cinderTrail && !(oldX === combat.player.x && oldY === combat.player.y)) {
          combat.grid[oldY][oldX] = 'slag';
        }
        steps -= 1;
      }
    }

    // Boss Domain check after positioning
    tryOpenBossDomain(enemy, combat);

    // Execute telegraphed attack if in reach
    const distAfterMove = chebyshev(enemy.x, enemy.y, combat.player.x, combat.player.y);
    if (intent && intent.skillId !== 'stunned' && distAfterMove <= (intent.range + (intent.aoe || 0))) {
      if (intent.cooldown > 0) {
        enemy.cooldowns[intent.skillId] = intent.cooldown;
      }

      if (intent.effect === 'shield_self') {
        const sGain = Math.max(18, Math.round(enemy.maxHp * 0.14));
        enemy.shield += sGain;
        pushLog(combat, 'combat', `${enemy.name} uses ${intent.name} (+${sGain} Ward).`);
      }

      if ((intent.powerMult || 0) > 0) {
        if (combat.player.evadeNext || combat.player.phased) {
          combat.player.evadeNext = false;
          pushLog(combat, 'system', `Evaded ${enemy.name}'s ${intent.name}!`);
          pushVfx(combat, 'miss', combat.player.x, combat.player.y, { text: 'EVADED', color: '#e4d9be' });
        } else {
          const dodgeRoll = Math.random();
          if (dodgeRoll < stats.dodgeBonus * 0.5) {
            pushLog(combat, 'system', `Cartographer footing slipped clear of ${enemy.name}'s ${intent.name}!`);
          } else {
            let dmg = intent.estimatedDamage || enemy.attack;
            const enemyPol = computeAffinityInteraction({
              attackerRealm: enemy.realm || 'neutral',
              attackerTier: enemy.tierIndex || 0,
              defenderRealm: getAffinity(combat.sourcePlayer.affinities?.[0]?.id)?.realm || 'neutral',
              defenderTier: stats.effectiveTierIndex
            });
            dmg *= enemyPol.multiplier;
            if (intent.damageType === 'affinity' && (stats.magicResist || 0) > 0) {
              dmg *= (1 - stats.magicResist);
            }
            if (enemy.behaviors.includes('[SIEGE]') && combat.player.airborne) {
              // Ground tremors lose impact against hovering Sovereigns
              dmg *= 0.85;
            }
            dmg = Math.max(1, Math.round(dmg - stats.defense * 0.45));

            // Battle Scarring: pre-tension muscle against repeated enemy strike angles
            const attackKey = `${enemy.uid}:${intent.skillId}`;
            const priorHits = combat.player.battleScarringMap?.[attackKey] || 0;
            combat.player.battleScarringMap = combat.player.battleScarringMap || {};
            combat.player.battleScarringMap[attackKey] = priorHits + 1;
            if (hasBattleZenith(combat.sourcePlayer) && priorHits >= 1) {
              dmg = Math.max(1, Math.round(dmg * 0.75));
              pushLog(combat, 'system', `Battle Scarring pre-tensions muscle against repeated ${intent.name} (-25%).`);
            }

            const unblocked = applyDamageToPlayer(combat, dmg, `${enemy.name}'s ${intent.name}`);
            if (unblocked > 0 && enemy.tierIndex >= 1) {
              tookProjectionDamageThisRound = true;
            }

            if (hasBattleZenith(combat.sourcePlayer)) {
              const escGain = (combat.player.pressureShellTurns || 0) > 0 ? 4 : 2;
              combat.player.escalation = Math.min(25, (combat.player.escalation || 0) + escGain);
              if ((combat.player.pressureShellTurns || 0) > 0) {
                pushLog(combat, 'sovereign', `Pressure Shell feeds impact into Escalation (+${escGain} -> ${combat.player.escalation}/25).`);
              }

              if (combat.player.hp > 0) {
                if (stats.effectiveTierIndex === 0 && (combat.player.ascendantLevel || 0) === 0 && combat.player.hp <= combat.player.maxHp * 0.55) {
                  combat.player.ascendantLevel = 1;
                  pushLog(combat, 'sovereign', 'First Ascendant State erupts involuntarily under critical strain (1.35× output)!');
                  pushVfx(combat, 'sovereign', combat.player.x, combat.player.y, { text: '1ST ASCENDANT', color: '#e2b666' });
                } else if (!combat.player.berserkerActive && combat.player.hp <= combat.player.maxHp * 0.25) {
                  combat.player.berserkerActive = true;
                  combat.player.berserkerTurns = 2;
                  pushLog(combat, 'sovereign', 'BERSERKER STATE! Conscious management drops away — War World output surges (2.5×)!');
                  pushVfx(combat, 'sovereign', combat.player.x, combat.player.y, { text: 'BERSERKER', color: '#d95b45' });
                }
              }
            }

            if (combat.player.counterStance || combat.player.reflectPct > 0) {
              const riposte = Math.max(8, Math.round(stats.attack * 0.8 + dmg * (combat.player.reflectPct || 0.3)));
              enemy.hp = Math.max(0, enemy.hp - riposte);
              pushLog(combat, 'combat', `Counter-parry slashes ${enemy.name} for ${riposte} damage!`);
            }

            // Secondary monster effects
            if (intent.effect === 'strip_shield') combat.player.shield = 0;
            if (intent.effect === 'mana_drain') {
              combat.player.mana = Math.max(0, combat.player.mana - 10);
            }
            if (intent.effect === 'create_slag') combat.grid[combat.player.y][combat.player.x] = 'slag';
            if (intent.effect === 'create_web') combat.grid[combat.player.y][combat.player.x] = 'silk_web';
            if (intent.effect === 'root_1' && !combat.player.airborne) {
              if (stats.willpowerResist >= 0.4 && intent.damageType === 'affinity') {
                pushLog(combat, 'system', 'SS Willpower shrugs off affinity restraint.');
              } else {
                combat.player.statuses.root = 1;
              }
            }
            if (enemy.signatureMechanics?.conduitDrain && unblocked > 0) {
              const drain = Number(enemy.signatureMechanics.conduitDrain) || 10;
              const mitigated = Math.round(drain * 0.4 * Math.max(0.2, 1 - (stats.conduitResist || 0)));
              combat.player.conduitIntegrity = Math.max(0, combat.player.conduitIntegrity - mitigated);
            }
          }
        }
      }
    }

    // Decrement transient enemy debuffs
    for (const st of ['root', 'silence', 'weaken', 'corrode', 'slow']) {
      if ((enemy.statuses?.[st] || 0) > 0) enemy.statuses[st] -= 1;
    }

    // Hydra Regeneration
    if (enemy.hp > 0 && enemy.signatureMechanics?.headRegen) {
      if ((enemy.cauterizedTurns || 0) > 0) {
        enemy.cauterizedTurns -= 1;
        pushLog(combat, 'system', `${enemy.name}'s severed neck smokes under cautery — regeneration halted.`);
      } else {
        const heal = Number(enemy.signatureMechanics.headRegen) || 20;
        enemy.hp = Math.min(enemy.maxHp, enemy.hp + heal);
        pushLog(combat, 'combat', `${enemy.name} sprouts fresh horn-plated heads (+${heal} HP)!`);
        pushVfx(combat, 'heal', enemy.x, enemy.y, { text: `+${heal}`, color: '#c76f43' });
      }
    }

    if (combat.player.hp <= 0) break;
  }

  combat.player.tookProjectionDamageLastTurn = tookProjectionDamageThisRound;

  // 3. End-of-Turn Player Terrain, Upkeep, Regen, and False Domain Decay
  if (combat.player.hp > 0) {
    const pTile = combat.grid[combat.player.y][combat.player.x];
    if (!combat.player.airborne && !combat.player.phased && pTile === 'slag' && !hasPlayerFireImmunity(combat)) {
      applyDamageToPlayer(combat, 12, 'Slag floor');
    }
    if (pTile === 'ley_vent') {
      combat.player.mana = Math.min(combat.player.maxMana, combat.player.mana + 6);
      pushLog(combat, 'system', 'Oceanus ley vent refills +6 Mana.');
    }

    if ((stats.regenHpPerTurn || 0) > 0 && combat.player.hp < combat.player.maxHp) {
      combat.player.hp = Math.min(combat.player.maxHp, combat.player.hp + stats.regenHpPerTurn);
      pushLog(combat, 'system', `Scales of the Taken Wyrm knit +${stats.regenHpPerTurn} HP.`);
    }
    if (hasBattleZenith(combat.sourcePlayer) && combat.player.hp < combat.player.maxHp * 0.75) {
      const ironHeal = Math.max(4, Math.ceil(combat.player.maxHp * 0.04));
      combat.player.hp = Math.min(combat.player.maxHp, combat.player.hp + ironHeal);
      pushLog(combat, 'system', `Iron Acclimation triages load-bearing tissue (+${ironHeal} HP).`);
    }

    if ((combat.player.pressureShellTurns || 0) > 0) combat.player.pressureShellTurns -= 1;
    if ((combat.player.berserkerTurns || 0) > 0) {
      combat.player.berserkerTurns -= 1;
      if (combat.player.berserkerTurns <= 0) {
        combat.player.berserkerActive = false;
        pushLog(combat, 'system', 'Berserker surge ebbs back below redline.');
      }
    }

    if (hasBattleZenith(combat.sourcePlayer) || (stats.escalationPerTurn || 0) > 0) {
      const domEsc = (combat.playerDomain?.affinityId === 'battle_zenith' && isTileInDomain(combat.playerDomain, combat.player.x, combat.player.y)) ? 2 : 1;
      combat.player.escalation = Math.min(25, (combat.player.escalation || 0) + domEsc);
    }

    if (combat.player.sovereignActive) {
      const sovSpend = applyManaSpend(combat.player, 6, {
        debtMitigation: stats.debtMitigation,
        conduitResist: stats.conduitResist
      });
      if (sovSpend.debtAdded > 0) debtAddedThisTurn = true;
    }

    if ((combat.player.ascendantLevel || 0) > 0 && !(combat.player.confluenceAscendantFree && combat.player.ascendantLevel <= 2)) {
      const level = combat.player.ascendantLevel;
      const mastered = level <= (combat.sourcePlayer.masteredAscendantLevel ?? 0);
      const ascCost = mastered ? 4 * level : 16;
      const ascSpend = applyManaSpend(combat.player, ascCost, {
        debtMitigation: stats.debtMitigation,
        conduitResist: stats.conduitResist
      });
      if (ascSpend.debtAdded > 0) debtAddedThisTurn = true;
      if (!mastered) {
        combat.player.conduitIntegrity = Math.max(0, (combat.player.conduitIntegrity ?? 100) - 7);
        pushLog(combat, 'combat', `Unmastered Ascendant State ${level} strains your conduit (-${ascCost} Mana, -7% Conduit Integrity).`);
      }
    }

    if (combat.playerDomain) {
      combat.playerDomain.turnsActive = (combat.playerDomain.turnsActive || 0) + 1;
      const domUpkeep = Math.max(4, Math.round((8 + combat.playerDomain.radius * 3) * (combat.isConfluence ? 0.8 : 1)));
      const domSpend = applyManaSpend(combat.player, domUpkeep, {
        debtMitigation: stats.debtMitigation,
        conduitResist: stats.conduitResist
      });
      if (domSpend.debtAdded > 0) debtAddedThisTurn = true;

      if (combat.playerDomain.isFalseDomain) {
        combat.playerDomain.radius -= 1;
        if (combat.playerDomain.radius < 1) {
          pushLog(combat, 'domain', `${combat.playerDomain.name} fractures and collapses from instability!`);
          combat.playerDomain = null;
        }
      }
    }

    // Passive Oceanus regen (halved while holding Mana Debt)
    const regenBase = combat.player.manaDebt > 0 ? Math.ceil(stats.manaRegen * 0.5) : stats.manaRegen;
    combat.player.mana = Math.min(combat.player.maxMana, combat.player.mana + regenBase);
    if (!debtAddedThisTurn && combat.player.manaDebt > 0) {
      combat.player.manaDebt = Math.max(0, combat.player.manaDebt - 2);
    }
  }

  for (const nz of combat.nullZones || []) {
    nz.turns = Math.max(0, nz.turns - 1);
  }
  combat.nullZones = (combat.nullZones || []).filter((nz) => nz.turns > 0);

  if (combat.player.hp <= 0) {
    combat.status = 'defeat';
    pushLog(combat, 'combat', 'You fall inside the chamber.');
    return { ok: true, status: 'defeat' };
  }

  if (getLivingEnemies(combat).length === 0) {
    combat.status = 'victory';
    pushLog(combat, 'sovereign', 'All hostiles neutralized — floor cleared.');
    return { ok: true, status: 'victory' };
  }

  combat.turn += 1;
  combat.player.ap = combat.player.maxAp;
  combat.player.consumableUsedThisTurn = false;
  combat.player.bonusMove = 0;
  combat.player.phased = false;
  combat.player.counterStance = false;
  combat.player.reflectPct = 0;
  delete combat.player.statuses.root;

  computeEnemyIntents(combat);
  return { ok: true, status: 'active', turn: combat.turn };
}

export function attemptRetreat(combat) {
  if (combat.status !== 'active') return { ok: false, reason: 'Combat is already finished.' };
  if (combat.isBossFight || combat.isCoreExtraction) {
    return { ok: false, reason: 'No clear exit behind you against a Boss or Core Guardian!' };
  }
  combat.status = 'retreated';
  pushLog(combat, 'system', 'Disengaged cleanly to the chamber threshold.');
  return { ok: true };
}

export function collectCombatRewards(combat, player, rng = Math.random) {
  let xpGained = 0;
  let copperGained = 0;
  const lootAdded = [];
  const lootDropped = [];
  const defeatedIds = [];

  for (const enemy of combat.enemies || []) {
    defeatedIds.push(enemy.id);
    xpGained += enemy.xpReward || 20;
    copperGained += enemy.bountyCopper || 150;

    player.stats = player.stats || { kills: 0, bossesDefeated: 0, domainsOpened: 0 };
    player.stats.kills += 1;
    if (enemy.isBoss) player.stats.bossesDefeated += 1;

    for (const drop of enemy.lootTable || []) {
      const chanceBonus = player.jobId === 'alchemist' ? 0.12 : 0;
      if (rng() <= (drop.chance || 0) + chanceBonus) {
        const res = attemptRingStore(player, { id: drop.itemId, qty: 1 });
        const itemDef = findCatalogItem(drop.itemId);
        if (res.ok) {
          lootAdded.push(itemDef?.name || drop.itemId);
        } else {
          lootDropped.push(itemDef?.name || drop.itemId);
        }
      }
    }
  }

  player.xp = (player.xp || 0) + xpGained;
  player.copper = (player.copper || 0) + copperGained;

  // Sync combat vitals back to persistent player
  const eff = getEffectiveStats(player);
  player.maxHp = eff.maxHp;
  player.maxMana = eff.maxMana;
  player.hp = clamp(combat.player.hp, 1, eff.maxHp);
  player.mana = clamp(combat.player.mana, 0, eff.maxMana);
  player.manaDebt = combat.player.manaDebt || 0;
  player.conduitIntegrity = clamp(combat.player.conduitIntegrity ?? 100, 0, 100);

  if (player.hp / Math.max(1, eff.maxHp) <= 0.25) {
    player.survivedNearDeath = true;
  }

  // Job rank progression
  let jobRankedUp = false;
  player.jobXp = (player.jobXp || 0) + Math.max(15, Math.round(xpGained * 0.5));
  const needed = (player.jobRank || 1) * 140;
  if ((player.jobRank || 1) < 5 && player.jobXp >= needed) {
    player.jobXp -= needed;
    player.jobRank = (player.jobRank || 1) + 1;
    jobRankedUp = true;
  }

  return {
    xpGained,
    copperGained,
    lootAdded,
    lootDropped,
    defeatedIds,
    jobRankedUp
  };
}
