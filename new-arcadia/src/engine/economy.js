import { getDistrict } from '../data/geography.js';
import { getDistrictAsset, getGear } from '../data/itemsAndRackets.js';
import { computeRankTitle, getPlayerMaxHp } from './state.js';

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function computeLaunderCapacity(state) {
  let cap = state.player.bonusLaunderCap || 0;
  for (const ds of Object.values(state.districts || {})) {
    for (const assetId of ds.assets || []) {
      const def = getDistrictAsset(assetId);
      if (def?.launderCap) cap += def.launderCap;
    }
  }
  return cap;
}

export function computeNightlyProjection(state) {
  let dirtyIncome = 0;
  let cleanIncome = 0;
  let localHeatDelta = -2;
  let federalHeatDelta = -1;
  let caseProgressDelta = 0;
  const portOpen = (state.portWindowNights || 0) > 0;
  const isStreetborn = state.player.originId === 'streetborn';
  const hasLogistics = state.player.courses?.includes('logistics_smuggling');
  const hasLegacy = state.player.courses?.includes('legacy_crafting');
  const hasForensics = state.player.courses?.includes('forensic_analysis');

  for (const ds of Object.values(state.districts || {})) {
    const districtDef = getDistrict(ds.id);
    const controlMult = 1 + (ds.control || 0) / 140;
    for (const assetId of ds.assets || []) {
      const def = getDistrictAsset(assetId);
      if (!def) continue;

      let dDirty = def.nightlyDirty * controlMult;
      let dClean = def.nightlyClean * controlMult;
      if (def.requiresPort && portOpen && def.kind === 'racket') {
        dDirty *= hasLogistics ? 2.1 : 1.75;
      }
      if (isStreetborn && def.kind === 'racket') {
        dDirty *= 1.15;
      }
      if (def.localHeatPerNight > 0 && hasLegacy) {
        localHeatDelta += def.localHeatPerNight * 0.8;
      } else {
        localHeatDelta += def.localHeatPerNight || 0;
      }
      federalHeatDelta += def.federalHeatPerNight || 0;
      caseProgressDelta += (def.casePerNight || 0) * (hasForensics ? 1.25 : 1);

      if (districtDef.portAccess && def.kind === 'wiretap' && portOpen) {
        caseProgressDelta += 5;
      }

      dirtyIncome += Math.round(dDirty);
      cleanIncome += Math.round(dClean);
    }
  }

  // Passive heat drag from utility gear / vehicle
  const util = state.player.equipped?.utility ? getGear(state.player.equipped.utility) : null;
  const veh = state.player.equipped?.vehicle ? getGear(state.player.equipped.vehicle) : null;
  if (util?.heatMod) localHeatDelta += util.heatMod;
  if (veh?.heatMod) localHeatDelta += veh.heatMod;

  // Unlaundered cash hoard triggers Federal scrutiny
  if ((state.player.dirtyCash || 0) >= 40000) {
    federalHeatDelta += 4;
  } else if ((state.player.dirtyCash || 0) >= 20000) {
    federalHeatDelta += 2;
  }

  return {
    dirtyIncome,
    cleanIncome,
    launderCapacity: computeLaunderCapacity(state),
    localHeatDelta: Math.round(localHeatDelta),
    federalHeatDelta: Math.round(federalHeatDelta),
    caseProgressDelta: Math.round(caseProgressDelta)
  };
}

export function establishDistrictAsset(state, districtId, assetId, { payWithDirtyOverride = false } = {}) {
  const ds = state.districts?.[districtId];
  const district = getDistrict(districtId);
  const asset = getDistrictAsset(assetId);
  if (!ds || !district || !asset) {
    return { ok: false, reason: 'Invalid district or establishment.' };
  }
  if (asset.requiresPort && !district.portAccess) {
    return { ok: false, reason: `${asset.name} requires waterfront port access (Marina, Ironworks, or Southpoint).` };
  }
  if (ds.assets.includes(assetId)) {
    return { ok: false, reason: `${asset.name} is already operating in ${district.name}.` };
  }
  if (ds.assets.length >= 3) {
    return { ok: false, reason: `${district.name} has reached its 3-establishment cap.` };
  }

  const discount = state.player.originId === 'streetborn' && asset.kind === 'front' ? 0.85 : 1;
  const finalCost = Math.round(asset.cost * discount);

  if (asset.currency === 'clean') {
    if (state.player.cleanCash >= finalCost) {
      state.player.cleanCash -= finalCost;
    } else if (payWithDirtyOverride && state.player.dirtyCash >= finalCost) {
      state.player.dirtyCash -= finalCost;
      state.player.federalHeat = clamp((state.player.federalHeat || 0) + 12, 0, 100);
      state.eventLog.unshift({
        night: state.night,
        kind: 'danger',
        text: `ALERT: Bought ${asset.name} with unlaundered cash (+12 Federal RICO Heat).`
      });
    } else {
      return {
        ok: false,
        reason: `Requires $${finalCost.toLocaleString()} Clean Cash. Launder dirty funds first or risk +12 Federal Heat.`
      };
    }
  } else {
    if (state.player.dirtyCash >= finalCost) {
      state.player.dirtyCash -= finalCost;
    } else if (state.player.cleanCash >= finalCost) {
      state.player.cleanCash -= finalCost;
    } else {
      return { ok: false, reason: `Requires $${finalCost.toLocaleString()} to establish ${asset.name}.` };
    }
  }

  ds.assets.push(assetId);
  ds.control = clamp((ds.control || 0) + 10, 0, 100);
  const msg = `Established ${asset.name} in ${district.name} (-$${finalCost.toLocaleString()}).`;
  state.eventLog.unshift({ night: state.night, kind: 'good', text: msg });
  return { ok: true, message: msg, cost: finalCost };
}

export function buyoutBrokerOath(state) {
  if (!state.player.bloodOathActive) {
    return { ok: false, reason: 'No active Crimson Veil blood oath.' };
  }
  const cost = state.player.brokerBuyoutCost || 75000;
  if (state.player.cleanCash < cost) {
    return { ok: false, reason: `Requires $${cost.toLocaleString()} Clean Cash to satisfy The Broker’s contract.` };
  }
  state.player.cleanCash -= cost;
  state.player.bloodOathActive = false;
  const msg = 'Blood Oath severed. The Broker accepts the $75,000 buyout — laundered profits are 100% yours.';
  state.eventLog.unshift({ night: state.night, kind: 'good', text: msg });
  return { ok: true, message: msg };
}

export function queueLaunderAmount(state, amount) {
  const cap = computeLaunderCapacity(state);
  const n = Math.max(0, Math.round(Number(amount) || 0));
  const clamped = Math.min(n, cap, state.player.dirtyCash || 0);
  state.pendingLaunderAmount = clamped;
  return clamped;
}

export function advanceNight(state) {
  const proj = computeNightlyProjection(state);
  const p = state.player;
  const prevRank = computeRankTitle(state);

  // Passive earnings
  p.dirtyCash = Math.max(0, (p.dirtyCash || 0) + proj.dirtyIncome);
  p.cleanCash = Math.max(0, (p.cleanCash || 0) + proj.cleanIncome);

  // Laundering pipeline execution
  const desiredWash = Math.min(
    Math.max(0, state.pendingLaunderAmount || 0),
    proj.launderCapacity,
    p.dirtyCash
  );
  let washedGross = 0;
  let washedNet = 0;
  let brokerCut = 0;
  if (desiredWash > 0) {
    const econBonus = p.courses?.includes('underworld_economics') ? 0.06 : 0;
    const baseRate = Math.min(0.95, 0.86 + econBonus);
    washedGross = desiredWash;
    p.dirtyCash -= washedGross;
    washedNet = Math.round(washedGross * baseRate);
    if (p.bloodOathActive) {
      brokerCut = Math.round(washedNet * 0.10);
      washedNet -= brokerCut;
    }
    p.cleanCash += washedNet;
    state.pendingLaunderAmount = 0;
  }

  // Case progress & Heat
  state.caseProgress = clamp((state.caseProgress || 0) + proj.caseProgressDelta, 0, 100);
  p.localHeat = clamp((p.localHeat || 0) + proj.localHeatDelta, 0, 100);
  p.federalHeat = clamp((p.federalHeat || 0) + proj.federalHeatDelta, 0, 100);

  // Natural HP recovery overnight
  p.hp = Math.min(p.hp + 15, getPlayerMaxHp(p));

  // Advance clock
  state.night += 1;
  state.monthDay = ((state.monthDay || 1) % 7) + 1;
  let monthReset = false;
  if (state.monthDay === 1) {
    state.contactUsage = {};
    monthReset = true;
  }

  // Port window tick / natural rotation
  if ((state.portWindowNights || 0) > 0) {
    state.portWindowNights -= 1;
  } else if (state.night % 4 === 0) {
    state.portWindowNights = 1;
  }

  // High heat escalation events
  let escalation = null;
  if (p.federalHeat >= 80) {
    const seized = Math.min(p.dirtyCash, Math.round(p.dirtyCash * 0.25));
    p.dirtyCash -= seized;
    p.federalHeat = clamp(p.federalHeat - 18, 0, 100);
    escalation = `RICO Subpoena Raid! Federal task force froze $${seized.toLocaleString()} dirty cash.`;
    state.eventLog.unshift({ night: state.night, kind: 'danger', text: escalation });
  } else if (p.localHeat >= 80) {
    const bribe = Math.min(p.dirtyCash + p.cleanCash, 4500);
    if (p.dirtyCash >= bribe) p.dirtyCash -= bribe;
    else p.cleanCash = Math.max(0, p.cleanCash - bribe);
    p.localHeat = clamp(p.localHeat - 20, 0, 100);
    escalation = `Precinct Shakedown! NHPD sergeants swept $${bribe.toLocaleString()} to delay a raid.`;
    state.eventLog.unshift({ night: state.night, kind: 'danger', text: escalation });
  }

  for (const ds of Object.values(state.districts || {})) {
    ds.struckThisNight = false;
  }

  const summary = {
    night: state.night,
    dirtyIncome: proj.dirtyIncome,
    cleanIncome: proj.cleanIncome,
    washedGross,
    washedNet,
    brokerCut,
    localHeatDelta: proj.localHeatDelta,
    federalHeatDelta: proj.federalHeatDelta,
    caseProgressDelta: proj.caseProgressDelta,
    monthReset,
    portWindowOpen: state.portWindowNights > 0,
    escalation,
    newRank: computeRankTitle(state),
    rankChanged: computeRankTitle(state) !== prevRank
  };

  state.eventLog.unshift({
    night: state.night,
    kind: 'cash',
    text: `Night ${state.night}: +$${proj.dirtyIncome.toLocaleString()} Dirty, +$${proj.cleanIncome.toLocaleString()} Clean${washedNet > 0 ? `, laundered $${washedNet.toLocaleString()}` : ''}${monthReset ? ' · Monthly limits reset' : ''}.`
  });

  if (summary.portWindowOpen && state.night % 4 === 0) {
    state.eventLog.unshift({
      night: state.night,
      kind: 'intel',
      text: 'WestWave Port Inspection Window opened at Ironworks & Southpoint tonight.'
    });
  }

  return summary;
}
