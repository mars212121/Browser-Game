import {
  REALM_OPPOSITIONS,
  REALM_FRICTIONS,
  REALM_SYNERGIES
} from '../data/realms.js';

function matchesPair(pairs, realmA, realmB) {
  return pairs.some(
    ([a, b]) => (a === realmA && b === realmB) || (a === realmB && b === realmA)
  );
}

/**
 * Determine the canonical cosmological relationship between two realms.
 * @param {string} realmA
 * @param {string} realmB
 * @returns {'opposition' | 'friction' | 'synergy' | 'same' | 'neutral'}
 */
export function getRealmRelation(realmA, realmB) {
  if (!realmA || !realmB || realmA === 'neutral' || realmB === 'neutral') {
    return 'neutral';
  }
  if (realmA === realmB) {
    return 'same';
  }
  if (matchesPair(REALM_OPPOSITIONS, realmA, realmB)) {
    return 'opposition';
  }
  if (matchesPair(REALM_SYNERGIES, realmA, realmB)) {
    return 'synergy';
  }
  if (matchesPair(REALM_FRICTIONS, realmA, realmB)) {
    return 'friction';
  }
  return 'neutral';
}

function evaluateSingleRealm(attackerRealm, attackerTier, defenderRealm, defenderTier) {
  const relation = getRealmRelation(attackerRealm, defenderRealm);

  if (relation === 'opposition') {
    if (attackerTier > defenderTier) {
      return {
        multiplier: 1.4,
        relation,
        label: 'OPPOSITION SURGE 1.4×'
      };
    }
    if (attackerTier === defenderTier) {
      return {
        multiplier: 0.85,
        relation,
        label: 'OPPOSITION CLASH 0.85×'
      };
    }
    return {
      multiplier: 0.75,
      relation,
      label: 'OPPOSITION RESIST 0.75×'
    };
  }

  if (relation === 'synergy') {
    return {
      multiplier: 1.25,
      relation,
      label: 'REALM SYNERGY 1.25×'
    };
  }

  if (relation === 'friction') {
    if (attackerTier >= defenderTier) {
      return {
        multiplier: 1.1,
        relation,
        label: 'REALM FRICTION 1.1×'
      };
    }
    return {
      multiplier: 0.95,
      relation,
      label: 'REALM FRICTION 0.95×'
    };
  }

  return {
    multiplier: 1.0,
    relation,
    label: ''
  };
}

/**
 * Compute affinity combat multiplier and label from attacker/defender realms and tiers.
 */
export function computeAffinityInteraction({
  attackerRealm,
  attackerSecondaryRealm = null,
  attackerTier = 0,
  defenderRealm = 'neutral',
  defenderTier = 0,
  isHybrid = false
} = {}) {
  const primary = evaluateSingleRealm(
    attackerRealm,
    attackerTier,
    defenderRealm,
    defenderTier
  );

  if (isHybrid && attackerSecondaryRealm) {
    const secondary = evaluateSingleRealm(
      attackerSecondaryRealm,
      attackerTier,
      defenderRealm,
      defenderTier
    );
    const best = secondary.multiplier > primary.multiplier ? secondary : primary;
    if (best.multiplier < 0.9) {
      return {
        multiplier: 0.9,
        relation: best.relation,
        label: 'HYBRID RESIST 0.9×'
      };
    }
    return best;
  }

  return primary;
}

/**
 * Severe Conduit Damage (< 30% Integrity) locks the practitioner's highest unlocked tier.
 */
export function isHighestTierLocked(conduitIntegrity) {
  return (conduitIntegrity ?? 100) < 30;
}

/**
 * Compute final Mana cost after familiarity, gear reduction, tier efficiency,
 * ley confluence, conduit damage surcharge, False Domain scar, and Alpha disruption.
 */
export function computeManaCost(
  baseCost,
  {
    familiarity = 0,
    conduitIntegrity = 100,
    tierIndex = 0,
    isConfluence = false,
    falseDomainScar = false,
    itemReduction = 0,
    alphaDisrupted = false
  } = {}
) {
  if (!baseCost || baseCost <= 0) {
    return 0;
  }

  let cost = baseCost;

  // Technique familiarity discount: up to -40% at 100 familiarity
  const clampedFamiliarity = Math.max(0, Math.min(100, familiarity));
  cost *= 1 - (clampedFamiliarity / 100) * 0.4;

  // Gear / artificer cost reduction: capped at 35%
  const clampedItemReduction = Math.max(0, Math.min(0.35, itemReduction));
  cost *= 1 - clampedItemReduction;

  // Tier conduit efficiency (non-stacking: take the stronger tier discount)
  if (tierIndex >= 4) {
    cost *= 0.85; // Peak Sovereign (-15%)
  } else if (tierIndex >= 2) {
    cost *= 0.9; // Peak Projection (-10%)
  }

  // Ley line confluence (-20%)
  if (isConfluence) {
    cost *= 0.8;
  }

  // Conduit damage surcharge (+35% below 60% integrity)
  if (conduitIntegrity < 60) {
    cost *= 1.35;
  }

  // False Domain conduit scar (+10%)
  if (falseDomainScar) {
    cost *= 1.1;
  }

  // Hollow Hound Alpha aura disruption (+25%)
  if (alphaDisrupted) {
    cost *= 1.25;
  }

  return Math.max(1, Math.round(cost));
}

/**
 * Deduct Mana from an actor, spilling any shortfall into canon-lethal Mana Debt
 * (vitality HP burn + Conduit Integrity wear).
 */
export function applyManaSpend(
  actor,
  cost,
  { debtMitigation = 0, conduitResist = 0 } = {}
) {
  const safeCost = Math.max(0, Math.round(cost || 0));
  if (safeCost === 0) {
    return { spentMana: 0, debtAdded: 0, hpLoss: 0, conduitLoss: 0 };
  }

  const currentMana = Math.max(0, actor.mana || 0);
  const spentMana = Math.min(currentMana, safeCost);
  actor.mana = Math.max(0, currentMana - spentMana);

  const shortfall = Math.max(0, safeCost - spentMana);
  if (shortfall === 0) {
    return { spentMana, debtAdded: 0, hpLoss: 0, conduitLoss: 0 };
  }

  const mitFactor = Math.max(0.2, 1 - Math.max(0, debtMitigation));
  const resistFactor = Math.max(0.2, 1 - Math.max(0, conduitResist));

  const debtAdded =
    debtMitigation > 0 ? Math.max(1, Math.ceil(shortfall * mitFactor)) : shortfall;
  const hpLoss = Math.ceil(shortfall * 1.2 * mitFactor);
  const conduitLoss = Math.ceil(shortfall * 0.4 * resistFactor);

  actor.manaDebt = (actor.manaDebt || 0) + debtAdded;
  actor.hp = Math.max(0, (actor.hp ?? 0) - hpLoss);
  actor.conduitIntegrity = Math.max(
    0,
    (actor.conduitIntegrity ?? 100) - conduitLoss
  );

  return { spentMana, debtAdded, hpLoss, conduitLoss };
}
