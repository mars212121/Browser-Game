import { RACES, JOBS } from '../data/racesAndJobs.js';
import { UNIVERSAL_PRINCIPLES } from '../data/techniques.js';
import { STORAGE_RINGS, findCatalogItem } from '../data/items.js';
import { HYBRID_AFFINITIES, getAffinity } from '../data/affinities.js';
import { isHighestTierLocked } from './polarity.js';

export const POWER_TIERS = [
  {
    index: 0,
    name: 'Passive (Lit)',
    shortName: 'Passive',
    stage: 'Passive',
    classification: 'Lit',
    mach: 'Human+',
    tonnage: '< 1t',
    auraSenseLevel: 0,
    hasFlight: false,
    domainRadiusTiles: 0,
    domainMeters: 0,
    requiredXp: 0,
    requiredPerception: 0,
    maxHpBase: 72,
    maxManaBase: 36,
    attackBase: 10,
    defenseBase: 4,
    passiveRegen: 2
  },
  {
    index: 1,
    name: 'Low Projection (Awakened)',
    shortName: 'Low Projection',
    stage: 'Projection',
    classification: 'Active',
    mach: 'Mach 1',
    tonnage: '5 tons',
    auraSenseLevel: 1,
    hasFlight: false,
    domainRadiusTiles: 0,
    domainMeters: 0,
    requiredXp: 90,
    requiredPerception: 0,
    maxHpBase: 105,
    maxManaBase: 58,
    attackBase: 16,
    defenseBase: 7,
    passiveRegen: 5
  },
  {
    index: 2,
    name: 'Peak Projection (Awakened)',
    shortName: 'Peak Projection',
    stage: 'Projection',
    classification: 'Active',
    mach: 'Mach 2',
    tonnage: '10 tons',
    auraSenseLevel: 2,
    hasFlight: false,
    domainRadiusTiles: 0,
    domainMeters: 0,
    requiredXp: 240,
    requiredPerception: 0,
    maxHpBase: 145,
    maxManaBase: 86,
    attackBase: 24,
    defenseBase: 11,
    passiveRegen: 8
  },
  {
    index: 3,
    name: 'Low Sovereign (Manipulation)',
    shortName: 'Low Sovereign',
    stage: 'Sovereign',
    classification: 'Sovereign',
    mach: 'Mach 3',
    tonnage: '18 tons',
    auraSenseLevel: 2,
    hasFlight: true,
    domainRadiusTiles: 0,
    domainMeters: 0,
    requiredXp: 480,
    requiredPerception: 0,
    maxHpBase: 195,
    maxManaBase: 122,
    attackBase: 34,
    defenseBase: 16,
    passiveRegen: 13
  },
  {
    index: 4,
    name: 'Peak Sovereign (Manipulation)',
    shortName: 'Peak Sovereign',
    stage: 'Sovereign',
    classification: 'Sovereign',
    mach: 'Mach 4',
    tonnage: '25 tons',
    auraSenseLevel: 3,
    hasFlight: true,
    domainRadiusTiles: 0,
    domainMeters: 0,
    requiredXp: 820,
    requiredPerception: 0,
    maxHpBase: 255,
    maxManaBase: 165,
    attackBase: 46,
    defenseBase: 22,
    passiveRegen: 18
  },
  {
    index: 5,
    name: 'Low Domain (150m)',
    shortName: 'Low Domain',
    stage: 'Domain',
    classification: 'Domain-Touched',
    mach: 'Mach 5',
    tonnage: '50 tons',
    auraSenseLevel: 3,
    hasFlight: true,
    domainRadiusTiles: 2,
    domainMeters: 150,
    requiredXp: 1300,
    requiredPerception: 0,
    maxHpBase: 330,
    maxManaBase: 220,
    attackBase: 60,
    defenseBase: 29,
    passiveRegen: 24
  },
  {
    index: 6,
    name: 'Middle Domain (250m)',
    shortName: 'Middle Domain',
    stage: 'Domain',
    classification: 'Domain-Touched',
    mach: 'Mach 5.5',
    tonnage: '65 tons',
    auraSenseLevel: 3,
    hasFlight: true,
    domainRadiusTiles: 3,
    domainMeters: 250,
    requiredXp: 1950,
    requiredPerception: 250,
    maxHpBase: 410,
    maxManaBase: 280,
    attackBase: 75,
    defenseBase: 36,
    passiveRegen: 30
  },
  {
    index: 7,
    name: 'High Domain (400m)',
    shortName: 'High Domain',
    stage: 'Domain',
    classification: 'Domain-Touched',
    mach: 'Mach 6',
    tonnage: '80 tons',
    auraSenseLevel: 3,
    hasFlight: true,
    domainRadiusTiles: 4,
    domainMeters: 400,
    requiredXp: 2800,
    requiredPerception: 400,
    maxHpBase: 500,
    maxManaBase: 350,
    attackBase: 92,
    defenseBase: 44,
    passiveRegen: 38
  },
  {
    index: 8,
    name: 'Peak Domain (500m)',
    shortName: 'Peak Domain',
    stage: 'Domain',
    classification: 'Domain-Touched',
    mach: 'Mach 7',
    tonnage: '100 tons',
    auraSenseLevel: 3,
    hasFlight: true,
    domainRadiusTiles: 5,
    domainMeters: 500,
    requiredXp: 3900,
    requiredPerception: 500,
    maxHpBase: 610,
    maxManaBase: 430,
    attackBase: 112,
    defenseBase: 54,
    passiveRegen: 48
  }
];

export const GUILD_RANKS = [
  { index: 0, code: 'F', label: 'F-Rank Probationer', cssClass: 'rank-F', minClears: 0, minTier: 0 },
  { index: 1, code: 'E', label: 'E-Rank Contractor', cssClass: 'rank-E', minClears: 1, minTier: 0 },
  { index: 2, code: 'D', label: 'D-Rank Delver', cssClass: 'rank-D', minClears: 2, minTier: 1 },
  { index: 3, code: 'C', label: 'C-Rank Vanguard', cssClass: 'rank-C', minClears: 3, minTier: 2 },
  { index: 4, code: 'B', label: 'B-Rank Specialist', cssClass: 'rank-B', minClears: 4, minTier: 3 },
  { index: 5, code: 'A', label: 'A-Rank Commander', cssClass: 'rank-A', minClears: 5, minTier: 4 },
  { index: 6, code: 'S', label: 'S-Rank Sovereign', cssClass: 'rank-S', minClears: 6, minTier: 5 },
  { index: 7, code: 'S+', label: 'S+ Domain Pillar', cssClass: 'rank-Splus', minClears: 8, minTier: 7 }
];

const STACKABLE_KINDS = new Set(['material', 'consumable', 'rune', 'tool']);

function resolveGear(ref) {
  if (!ref) return null;
  if (typeof ref === 'string') return findCatalogItem(ref);
  if (typeof ref === 'object') {
    const hasInlineStats =
      ref.attack !== undefined ||
      ref.defense !== undefined ||
      ref.maxHp !== undefined ||
      ref.manaBonus !== undefined ||
      ref.manaDiscount !== undefined;
    return hasInlineStats ? ref : findCatalogItem(ref.id);
  }
  return null;
}

function getInventoryArray(player) {
  if (Array.isArray(player.inventory)) return player.inventory;
  if (Array.isArray(player.ringStorage)) return player.ringStorage;
  player.inventory = [];
  return player.inventory;
}

function getEquippedRing(player) {
  const ringRef = player?.equipped?.ring;
  const ringId = typeof ringRef === 'string' ? ringRef : ringRef?.id;
  return STORAGE_RINGS[ringId || 'low_ring'] || STORAGE_RINGS.low_ring;
}

/**
 * Aggregate effective combat and exploration statistics from Tier, Race, Job Rank,
 * equipped Weapon/Armor/Focus, and Conduit Damage tier lock (< 30% Integrity).
 */
export function getEffectiveStats(player) {
  const conduitIntegrity = player?.conduitIntegrity ?? 100;
  const rawTierIndex = Math.max(
    0,
    Math.min(POWER_TIERS.length - 1, player?.tierIndex || 0)
  );
  const conduitLocked = isHighestTierLocked(conduitIntegrity);
  const effectiveTierIndex = conduitLocked
    ? Math.max(0, rawTierIndex - 1)
    : rawTierIndex;
  const tier = POWER_TIERS[effectiveTierIndex];

  const race = RACES[player?.raceId || player?.race] || null;
  const raceBonus = race?.statBonus || {};

  const job = JOBS[player?.jobId || player?.job] || null;
  const jobBonus = job?.bonusPerRank || {};
  const jobRank = job ? Math.max(0, player?.jobRank ?? 1) : 0;

  const weapon = resolveGear(player?.equipped?.weapon);
  const armor = resolveGear(player?.equipped?.armor);
  const focus = resolveGear(player?.equipped?.focus);

  const vitalis = Math.max(0, player?.vitalisAdaptations || 0);

  const maxHp = Math.max(
    1,
    tier.maxHpBase +
      (raceBonus.maxHp || 0) +
      (jobBonus.maxHp || 0) * jobRank +
      vitalis * 6 +
      (weapon?.maxHp || 0) +
      (armor?.maxHp || 0) +
      (focus?.maxHp || 0)
  );

  const maxMana = Math.max(
    1,
    tier.maxManaBase +
      (raceBonus.maxMana || 0) +
      (jobBonus.maxMana || 0) * jobRank +
      (weapon?.manaBonus || 0) +
      (armor?.manaBonus || 0) +
      (focus?.manaBonus || 0)
  );

  const attack = Math.max(
    1,
    tier.attackBase +
      (raceBonus.attack || 0) +
      (jobBonus.attack || 0) * jobRank +
      vitalis * 2 +
      (weapon?.attack || 0) +
      (armor?.attack || 0) +
      (focus?.attack || 0)
  );

  const defense = Math.max(
    0,
    tier.defenseBase +
      (raceBonus.defense || 0) +
      (jobBonus.defense || 0) * jobRank +
      vitalis * 1 +
      (weapon?.defense || 0) +
      (armor?.defense || 0) +
      (focus?.defense || 0)
  );

  const speed = (raceBonus.speed || 0) + (jobBonus.speed || 0) * jobRank;
  const moveRange = 3 + speed + (tier.hasFlight ? 1 : 0);
  const manaRegen = tier.passiveRegen + (raceBonus.manaRegenBonus || 0);

  const itemReduction = Math.min(
    0.35,
    (weapon?.manaDiscount || 0) +
      (armor?.manaDiscount || 0) +
      (focus?.manaDiscount || 0) +
      (jobBonus.costReduction || 0) * jobRank
  );

  const perceptionMeters =
    (player?.perceptionMeters || 0) + (jobBonus.perceptionBonus || 0) * jobRank;

  const auraSenseLevel = Math.max(tier.auraSenseLevel, jobBonus.threatTopology ? 1 : 0);

  return {
    effectiveTierIndex,
    tier,
    conduitLocked,
    maxHp,
    maxMana,
    attack,
    defense,
    speed,
    moveRange,
    manaRegen,
    itemReduction,
    manaCostReduction: itemReduction,
    auraSenseLevel,
    hasFlight: tier.hasFlight,
    domainRadiusTiles: tier.domainRadiusTiles,
    perceptionMeters,
    familiarityRate: raceBonus.familiarityRate || 1.0,
    conduitResist: Math.min(0.65, (raceBonus.conduitResist || 0) + (focus?.conduitResistBonus || 0)),
    strikeBonus: raceBonus.strikeBonus || 0,
    abyssSourceBonus: raceBonus.abyssSourceBonus || 0,
    magicResist: Math.min(0.45, (raceBonus.magicResist || 0) + (armor?.magicResistBonus || 0)),
    regenHpPerTurn: (armor?.regenHpPerTurn || 0),
    willpowerResist: (raceBonus.willpowerResist || 0) + (player?.willpower === 'SS' ? 0.5 : 0),
    escalationPerTurn: (jobBonus.escalationPerTurn || 0) * jobRank,
    threatTopology: Boolean(jobBonus.threatTopology),
    healBonus: (raceBonus.healBonus || 0) + (jobBonus.healBonus || 0) * jobRank,
    runeMultiplier: 1 + (jobBonus.runeMultiplier || 0) * jobRank,
    potionMultiplier: 1 + (jobBonus.potionMultiplier || 0) * jobRank,
    debtMitigation: Math.min(0.6, (jobBonus.debtMitigation || 0) * jobRank),
    revealsVoid: Boolean(jobBonus.revealsVoid),
    dodgeBonus: Math.min(0.35, (jobBonus.dodgeBonus || 0) * jobRank),
    critChance: Math.min(0.5, 0.08 + (jobBonus.critChance || 0) * jobRank),
    flankBonus: (jobBonus.flankBonus || 0) * jobRank
  };
}

/**
 * Recalculate Guild Rank from verified Dungeon clears and Power Tier, honoring minGuildRankIndex.
 */
export function recalculateGuildRank(player) {
  const clears = Math.max(
    typeof player.dungeonsCleared === 'number' ? player.dungeonsCleared : 0,
    typeof player.clears === 'number' ? player.clears : 0,
    Array.isArray(player.clearedDungeons) ? player.clearedDungeons.length : 0
  );
  const tierIndex = player.tierIndex || 0;
  const floorIdx = Math.max(0, Math.min(GUILD_RANKS.length - 1, player.minGuildRankIndex || 0));

  let best = GUILD_RANKS[0];
  for (const rank of GUILD_RANKS) {
    if (rank.index <= floorIdx || (clears >= rank.minClears && tierIndex >= rank.minTier)) {
      best = rank;
    }
  }

  player.guildRankIndex = best.index;
  player.guildRank = best.code;
  return best;
}

/**
 * Check whether the practitioner satisfies XP, conduit stability, ceiling, and
 * Domain Ladder sensory perception requirements for the next Power Tier.
 */
export function canAdvanceTier(player) {
  const currentIdx = player.tierIndex || 0;
  if (currentIdx >= POWER_TIERS.length - 1) {
    return {
      ok: false,
      reason: 'Already at Peak Domain (500m), the apex of the recorded ladder.',
      nextTier: null
    };
  }

  const nextTier = POWER_TIERS[currentIdx + 1];

  if (isHighestTierLocked(player.conduitIntegrity ?? 100)) {
    return {
      ok: false,
      reason: 'Conduit Integrity below 30% — repair your conduit before ascending.',
      nextTier
    };
  }

  if (Array.isArray(player.affinities) && player.affinities.length > 0) {
    const highestCeiling = Math.max(
      ...player.affinities.map((a) => (typeof a === 'object' ? (a.ceilingTier ?? 8) : 8))
    );
    if (nextTier.index > highestCeiling) {
      return {
        ok: false,
        reason: `Conduit ceiling permanently capped at ${POWER_TIERS[highestCeiling].name}.`,
        nextTier
      };
    }
  }

  const xp = player.xp || 0;
  if (xp < nextTier.requiredXp) {
    return {
      ok: false,
      reason: `Requires ${nextTier.requiredXp} Resonance XP (${xp}/${nextTier.requiredXp}).`,
      nextTier
    };
  }

  const effectivePerception = getEffectiveStats(player).perceptionMeters;
  if (
    nextTier.requiredPerception > 0 &&
    effectivePerception < nextTier.requiredPerception
  ) {
    return {
      ok: false,
      reason: `Requires ${nextTier.requiredPerception}m Sensory Perception (${effectivePerception}m/${nextTier.requiredPerception}m).`,
      nextTier
    };
  }

  return { ok: true, nextTier };
}

/**
 * Ascend the practitioner to the next Power Tier, applying Domain-Touched baseline
 * senses (150m) at Tier 5, topping up HP/Mana gains, and recalculating Guild Rank.
 */
export function advanceTier(player) {
  const check = canAdvanceTier(player);
  if (!check.ok) {
    return {
      ok: false,
      message: check.reason,
      reason: check.reason,
      newTier: null
    };
  }

  const beforeStats = getEffectiveStats(player);
  const newTier = check.nextTier;

  player.tierIndex = newTier.index;
  if (player.tierIndex >= 5) {
    player.domainTouched = true;
    player.perceptionMeters = Math.max(player.perceptionMeters || 0, 150);
  }

  const afterStats = getEffectiveStats(player);
  const hpGain = Math.max(0, afterStats.maxHp - beforeStats.maxHp);
  const manaGain = Math.max(0, afterStats.maxMana - beforeStats.maxMana);

  player.maxHp = afterStats.maxHp;
  player.maxMana = afterStats.maxMana;
  player.hp = Math.min(afterStats.maxHp, (player.hp ?? beforeStats.maxHp) + hpGain);
  player.mana = Math.min(
    afterStats.maxMana,
    (player.mana ?? beforeStats.maxMana) + manaGain
  );

  recalculateGuildRank(player);

  let message = `Ascended to ${newTier.name} (${newTier.mach}, ${newTier.tonnage}).`;
  if (newTier.index === 1) {
    message = `Ascended to ${newTier.name}. Externalized Projection and Aura Sense unlocked.`;
  } else if (newTier.index === 3) {
    message = `Ascended to ${newTier.name}. Sovereign authoring and inherent Flight unlocked.`;
  } else if (newTier.index === 5) {
    message = `Ascended to ${newTier.name}. Domain-Touched status active; Aura Sense expanded to ${player.perceptionMeters}m baseline.`;
  }

  return { ok: true, message, newTier };
}

/**
 * Cultivate sensory reach past the 150m Domain baseline (+40m per session, capped at 550m).
 */
export function trainPerception(player, copperCost = 4000) {
  const current = player.perceptionMeters || 0;
  if (current >= 550) {
    return {
      ok: false,
      message: 'Sensory Perception already honed to the 550m upper limit.'
    };
  }

  const copper = player.copper || 0;
  if (copper < copperCost) {
    return {
      ok: false,
      message: `Insufficient funds: perception drill costs ${copperCost} Copper (${copper} available).`
    };
  }

  player.copper = copper - copperCost;
  player.perceptionMeters = Math.min(550, current + 40);

  return {
    ok: true,
    message: `Sensory Perception extended from ${current}m to ${player.perceptionMeters}m.`
  };
}

/**
 * Forge a custom technique combining an owned Affinity with a Universal Principle (max 6).
 */
export function forgeTechnique(player, { name, affinityId, principleId } = {}) {
  player.techniques = player.techniques || [];

  if (player.techniques.length >= 6) {
    return {
      ok: false,
      reason: 'Technique ledger full (maximum 6 forged techniques).'
    };
  }

  const ownsAffinity =
    Array.isArray(player.affinities) &&
    player.affinities.some(
      (entry) => (typeof entry === 'string' ? entry : entry?.id) === affinityId
    );
  if (!ownsAffinity) {
    return {
      ok: false,
      reason: `Cannot forge technique: affinity '${affinityId}' is not awakened in your conduit.`
    };
  }

  const principle = UNIVERSAL_PRINCIPLES.find(
    (p) => p.id === principleId || p.code === principleId
  );
  if (!principle) {
    return {
      ok: false,
      reason: `Unknown Universal Principle '${principleId}'.`
    };
  }

  const affinityDef = getAffinity(affinityId);
  const cleanName =
    typeof name === 'string' && name.trim().length > 0
      ? name.trim()
      : `${affinityDef?.name || affinityId}: ${principle.name}`;

  let suffix = player.techniques.length + 1;
  let id = `tech_${affinityId}_${principle.id}_${suffix}`;
  while (player.techniques.some((t) => t.id === id)) {
    suffix += 1;
    id = `tech_${affinityId}_${principle.id}_${suffix}`;
  }

  const technique = {
    id,
    name: cleanName,
    affinityId,
    principleId: principle.id,
    familiarity: 0
  };

  player.techniques.push(technique);
  return { ok: true, technique };
}

/**
 * Increment a forged technique's familiarity (scaled by Human familiarityRate, capped at 100).
 */
export function incrementTechniqueFamiliarity(player, techId, baseAmount = 12) {
  const tech = (player.techniques || []).find((t) => t.id === techId);
  if (!tech) {
    return 0;
  }

  const race = RACES[player.raceId || player.race];
  const rate = race?.statBonus?.familiarityRate || 1.0;
  const gain = Math.round(baseAmount * rate);

  tech.familiarity = Math.min(100, (tech.familiarity || 0) + gain);
  return tech.familiarity;
}

/**
 * Attempt a canonical Multi-Affinity or Hybrid Burn respecting the Ceiling Distribution Law:
 * - Maximum 3 affinity channels (Hybrid counts as 1 channel).
 * - 2nd channel caps at Peak Sovereign (4), or Peak Domain (8) on rare ceiling inversion (dropping slot 0 to 4).
 * - 3rd channel rolls conduit depth: high capacity (tier >= 3 & conduit >= 80) + roll < 0.72 -> Peak Projection (2);
 *   roll < 0.90 -> stalled Passive (0); else conduit refuses 3rd channel (sealedThirdScar, -25 conduit).
 */
export function attemptMultiAffinityBurn(
  player,
  {
    newAffinityId,
    isHybridFusion = false,
    invertCeiling = false,
    replacePrimary = false,
    hasStabilizer = false,
    rng = Math.random
  } = {}
) {
  player.affinities = player.affinities || [];

  const affinityDef = getAffinity(newAffinityId);
  if (!affinityDef) {
    return {
      ok: false,
      reason: `Unknown affinity '${newAffinityId}'.`
    };
  }

  if (player.affinities.some((a) => a.id === newAffinityId)) {
    return {
      ok: false,
      reason: `${affinityDef.name} is already awakened in your conduit.`
    };
  }

  const isHybrid = Boolean(
    isHybridFusion || affinityDef.isHybrid || HYBRID_AFFINITIES[newAffinityId]
  );

  // Optional primary hybrid fusion rewrite when explicitly requested on slot 0
  if (replacePrimary && isHybrid && player.affinities.length === 1) {
    const stabilized = Boolean(hasStabilizer || player.burnStabilized);
    const burnRoll = stabilized ? 0 : rng();
    const cleanBurn = stabilized || burnRoll < 0.6;
    let conduitLoss = 0;
    let hpLoss = 0;

    if (!cleanBurn) {
      conduitLoss = 20;
      const baseHp = player.maxHp || player.hp || 72;
      hpLoss = Math.ceil(baseHp * 0.35);
      player.conduitIntegrity = Math.max(
        10,
        (player.conduitIntegrity ?? 100) - conduitLoss
      );
      player.hp = Math.max(1, (player.hp ?? baseHp) - hpLoss);
    }

    const entry = {
      id: newAffinityId,
      ceilingTier: player.affinities[0].ceilingTier ?? 8,
      isHybrid: true
    };
    player.affinities[0] = entry;

    return {
      ok: true,
      slot: 0,
      entry,
      cleanBurn,
      conduitLoss,
      hpLoss,
      message: cleanBurn
        ? `Hybrid Burn stabilized: ${affinityDef.name} forged cleanly into your primary conduit.`
        : `Violent Hybrid Burn survived: ${affinityDef.name} seared into your primary conduit (-${conduitLoss}% Conduit, -${hpLoss} HP).`
    };
  }

  // Hard canon limit: no conduit sustains more than 3 channels
  if (player.affinities.length >= 3) {
    return {
      ok: false,
      reason:
        'Conduit limit reached: no practitioner can sustain more than 3 affinity channels.'
    };
  }

  // Slot 0: Primary Awakening
  if (player.affinities.length === 0) {
    const entry = {
      id: newAffinityId,
      ceilingTier: 8,
      isHybrid
    };
    player.affinities.push(entry);
    return {
      ok: true,
      slot: 0,
      entry,
      cleanBurn: true,
      conduitLoss: 0,
      hpLoss: 0,
      message: `Primary Burn complete: ${affinityDef.name} awakened with Peak Domain ceiling.`
    };
  }

  // Slot 1: Second Burn (Peak Sovereign cap 4, or inverted Peak Domain 8 dropping slot 0 to 4)
  if (player.affinities.length === 1) {
    let cleanBurn = true;
    let conduitLoss = 0;
    let hpLoss = 0;

    if (isHybrid) {
      const stabilized = Boolean(hasStabilizer || player.burnStabilized);
      const burnRoll = stabilized ? 0 : rng();
      cleanBurn = stabilized || burnRoll < 0.6;
      if (!cleanBurn) {
        conduitLoss = 20;
        const baseHp = player.maxHp || player.hp || 72;
        hpLoss = Math.ceil(baseHp * 0.35);
        player.conduitIntegrity = Math.max(
          10,
          (player.conduitIntegrity ?? 100) - conduitLoss
        );
        player.hp = Math.max(1, (player.hp ?? baseHp) - hpLoss);
      }
    }

    let secondCeiling = 4;
    if (invertCeiling) {
      player.affinities[0].ceilingTier = 4;
      secondCeiling = 8;
    }

    const entry = {
      id: newAffinityId,
      ceilingTier: secondCeiling,
      isHybrid
    };
    player.affinities.push(entry);

    const ceilingText = invertCeiling
      ? `Ceiling inversion triggered: ${affinityDef.name} claimed Peak Domain ceiling while your primary channel dropped to Peak Sovereign.`
      : `${affinityDef.name} opened in channel 2 with a permanent Peak Sovereign ceiling.`;

    return {
      ok: true,
      slot: 1,
      entry,
      inverted: Boolean(invertCeiling),
      cleanBurn,
      conduitLoss,
      hpLoss,
      message: cleanBurn
        ? `Second Burn survived. ${ceilingText}`
        : `Violent Hybrid Second Burn survived (-${conduitLoss}% Conduit, -${hpLoss} HP). ${ceilingText}`
    };
  }

  // Slot 2: Third Burn (exceptional conduit depth test)
  if (player.sealedThirdScar) {
    return {
      ok: false,
      outcome: 'sealed',
      reason:
        'Your third conduit channel is permanently scarred and sealed from a failed Third Burn.'
    };
  }

  const roll = rng();
  const hasHighCapacity =
    (player.tierIndex || 0) >= 3 && (player.conduitIntegrity ?? 100) >= 80;

  if (hasHighCapacity && roll < 0.72) {
    const entry = {
      id: newAffinityId,
      ceilingTier: 2,
      isHybrid
    };
    player.affinities.push(entry);
    return {
      ok: true,
      slot: 2,
      outcome: 'projection',
      ceilingTier: 2,
      entry,
      message: `Third Burn succeeded: ${affinityDef.name} carved a functional channel capped at Peak Projection.`
    };
  }

  if (roll < 0.9) {
    const entry = {
      id: newAffinityId,
      ceilingTier: 0,
      isHybrid
    };
    player.affinities.push(entry);
    return {
      ok: true,
      slot: 2,
      outcome: 'passive_stall',
      ceilingTier: 0,
      entry,
      message: `Third Burn stalled: ${affinityDef.name} manifested at Passive ceiling only.`
    };
  }

  // Conduit refuses 3rd channel
  player.sealedThirdScar = true;
  player.conduitIntegrity = Math.max(0, (player.conduitIntegrity ?? 100) - 25);

  return {
    ok: false,
    outcome: 'refused',
    sealedThirdScar: true,
    conduitLoss: 25,
    reason:
      'Conduit refused the third channel: the Burn left a sealed scar (-25% Conduit Integrity, no third affinity awakened).'
  };
}

/**
 * Inspect Storage Ring slot and volume consumption for the player's equipped ring.
 */
export function getRingUsage(player) {
  const inv = getInventoryArray(player);
  const ring = getEquippedRing(player);

  const usedSlots = inv.length;
  const rawVolume = inv.reduce((sum, entry) => {
    const def = entry?.id ? findCatalogItem(entry.id) : null;
    const vol = entry?.volumeM3 ?? def?.volumeM3 ?? 0.5;
    const qty = entry?.qty ?? 1;
    return sum + vol * qty;
  }, 0);

  return {
    usedSlots,
    maxSlots: ring.slots,
    usedVolume: Math.round(rawVolume * 100) / 100,
    maxVolume: ring.volumeM3
  };
}

/**
 * Attempt to store an item in the player's equipped Storage Ring.
 * Enforces the spatial-nesting prohibition, volume capacity, slot count, and stacking.
 */
export function attemptRingStore(player, item) {
  if (!item) {
    return { ok: false, reason: 'No item provided to store.' };
  }

  const rawObj = typeof item === 'string' ? findCatalogItem(item) : item;
  if (!rawObj || !rawObj.id) {
    return { ok: false, reason: 'Unrecognized item cannot be stored.' };
  }

  const catalogDef = findCatalogItem(rawObj.id);
  const effectiveKind =
    rawObj.kind ||
    catalogDef?.kind ||
    (rawObj.slot || catalogDef?.slot ? 'gear' : 'material');

  if (STORAGE_RINGS[rawObj.id] || effectiveKind === 'storage_ring') {
    return {
      ok: false,
      reason:
        'Spatial destabilization prohibited: Storage Rings cannot be stored inside another Storage Ring.'
    };
  }

  const addQty = Math.max(1, Math.floor(rawObj.qty ?? 1));
  const unitVolume = rawObj.volumeM3 ?? catalogDef?.volumeM3 ?? 0.5;
  const addedVolume = unitVolume * addQty;

  const inv = getInventoryArray(player);
  const usage = getRingUsage(player);

  if (usage.usedVolume + addedVolume > usage.maxVolume + 1e-9) {
    const nextVol = Math.round((usage.usedVolume + addedVolume) * 100) / 100;
    return {
      ok: false,
      reason: `Storage Ring volume exceeded (${nextVol}/${usage.maxVolume} m³).`
    };
  }

  if (STACKABLE_KINDS.has(effectiveKind)) {
    const existing = inv.find((entry) => entry.id === rawObj.id);
    if (existing) {
      existing.qty = (existing.qty ?? 1) + addQty;
      return {
        ok: true,
        stacked: true,
        item: existing,
        usage: getRingUsage(player)
      };
    }
  }

  if (usage.usedSlots >= usage.maxSlots) {
    return {
      ok: false,
      reason: `Storage Ring slots full (${usage.usedSlots}/${usage.maxSlots} slots).`
    };
  }

  const storedEntry = {
    ...(catalogDef || {}),
    ...rawObj,
    kind: effectiveKind,
    volumeM3: unitVolume,
    qty: addQty
  };
  inv.push(storedEntry);

  return {
    ok: true,
    stacked: false,
    item: storedEntry,
    usage: getRingUsage(player)
  };
}

/**
 * Battle Zenith recovery technique: deliberately hold the conduit open during healing
 * to lock in permanent load-bearing tissue adaptation (+XP, +Vitalis Adaptations).
 */
export function performVitalisBurn(player) {
  const ownsZenith = Array.isArray(player?.affinities) && player.affinities.some((a) => a.id === 'battle_zenith');
  if (!ownsZenith) {
    return { ok: false, message: 'Vitalis Burn requires the Battle Zenith affinity.' };
  }
  if ((player.conduitIntegrity ?? 100) < 45) {
    return { ok: false, message: 'Conduit Integrity too low (<45%) to force a Vitalis Burn safely.' };
  }
  if ((player.hp ?? 1) <= 10) {
    return { ok: false, message: 'Vitality too low — recover HP before forcing Vitalis Burn.' };
  }

  player.hp = Math.max(1, (player.hp ?? 50) - 10);
  player.conduitIntegrity = Math.max(0, (player.conduitIntegrity ?? 100) - 6);
  player.xp = (player.xp || 0) + 65;
  player.vitalisAdaptations = (player.vitalisAdaptations || 0) + 1;

  const after = getEffectiveStats(player);
  player.maxHp = after.maxHp;
  player.maxMana = after.maxMana;
  recalculateGuildRank(player);

  return {
    ok: true,
    message: `Vitalis Burn complete (+65 XP, permanent Adaptation #${player.vitalisAdaptations}: +6 HP / +2 ATK / +1 DEF; -6% Conduit).`
  };
}

