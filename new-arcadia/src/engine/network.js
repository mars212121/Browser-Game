import { getContact } from '../data/contacts.js';
import { getGear } from '../data/itemsAndRackets.js';
import { getPlayerMaxHp } from './state.js';
import { clamp } from './economy.js';

export function getContactUsageCount(state, contactId) {
  return state.contactUsage?.[contactId] || 0;
}

export function isContactUnlocked(state, contact) {
  if (!contact.requiresUnlock) return true;
  return Boolean(state.player.unlockedContacts?.includes(contact.id));
}

export function canUseContactService(state, contactId, serviceId) {
  const contact = getContact(contactId);
  if (!contact) return { ok: false, reason: 'Contact not found.' };
  const service = contact.services.find((s) => s.id === serviceId);
  if (!service) return { ok: false, reason: 'Service not found.' };

  if (!isContactUnlocked(state, contact)) {
    return { ok: false, reason: contact.lockedReason || 'Contact is currently locked.' };
  }

  if (service.countsTowardLimit && contact.monthlyLimit) {
    const used = getContactUsageCount(state, contact.id);
    if (used >= contact.monthlyLimit) {
      return { ok: false, reason: `Monthly cap reached (${used}/${contact.monthlyLimit}). Advances every 7 nights.` };
    }
  }

  const p = state.player;
  if (service.effectType === 'launder_now') {
    if ((p.dirtyCash || 0) < 1000) {
      return { ok: false, reason: 'Need at least $1,000 Dirty Cash to wash.' };
    }
    return { ok: true };
  }

  const cost = service.cost || 0;
  if (service.currency === 'dirty' && p.dirtyCash < cost) {
    return { ok: false, reason: `Needs $${cost.toLocaleString()} Dirty Cash.` };
  }
  if (service.currency === 'clean' && p.cleanCash < cost) {
    return { ok: false, reason: `Needs $${cost.toLocaleString()} Clean Cash.` };
  }
  if (service.currency === 'either' && p.dirtyCash < cost && p.cleanCash < cost) {
    return { ok: false, reason: `Needs $${cost.toLocaleString()} Dirty or Clean Cash.` };
  }
  return { ok: true };
}

function spendFunds(player, cost, currency) {
  if (cost <= 0) return;
  if (currency === 'clean') {
    player.cleanCash -= cost;
  } else if (currency === 'dirty') {
    player.dirtyCash -= cost;
  } else if (player.dirtyCash >= cost) {
    player.dirtyCash -= cost;
  } else {
    player.cleanCash -= cost;
  }
}

export function executeContactService(state, contactId, serviceId, targetDistrictId = null) {
  const check = canUseContactService(state, contactId, serviceId);
  if (!check.ok) return check;

  const contact = getContact(contactId);
  const service = contact.services.find((s) => s.id === serviceId);
  const p = state.player;
  const payload = service.effectPayload || {};
  const districtId = targetDistrictId || state.selectedDistrictId || 'ironworks';

  if (service.effectType !== 'launder_now') {
    spendFunds(p, service.cost || 0, service.currency);
  }

  if (service.countsTowardLimit) {
    state.contactUsage = state.contactUsage || {};
    state.contactUsage[contact.id] = (state.contactUsage[contact.id] || 0) + 1;
  }

  let message = `${contact.name}: ${service.label} completed.`;

  switch (service.effectType) {
    case 'heat_reduce': {
      if (payload.localHeatDelta) p.localHeat = clamp(p.localHeat + payload.localHeatDelta, 0, 100);
      if (payload.federalHeatDelta) p.federalHeat = clamp(p.federalHeat + payload.federalHeatDelta, 0, 100);
      if (payload.demeritDelta) p.demerits = clamp((p.demerits || 0) + payload.demeritDelta, 0, p.maxDemerits || 3);
      if (payload.caseProgress) state.caseProgress = clamp((state.caseProgress || 0) + payload.caseProgress, 0, 100);
      if (payload.controlBoost && state.districts[districtId]) {
        state.districts[districtId].control = clamp(state.districts[districtId].control + payload.controlBoost, 0, 100);
      }
      message = `${contact.name} cooled the trail (Local ${p.localHeat}%, Fed ${p.federalHeat}%).`;
      break;
    }

    case 'heal': {
      const maxHp = getPlayerMaxHp(p);
      const gain = Math.round(maxHp * ((payload.hpPct || 100) / 100));
      p.hp = clamp(p.hp + gain, 1, maxHp);
      if (payload.localHeatDelta) p.localHeat = clamp(p.localHeat + payload.localHeatDelta, 0, 100);
      message = `${contact.name} patched you up (${p.hp}/${maxHp} HP).`;
      break;
    }

    case 'kompromat_random':
    case 'kompromat_specific': {
      const fallbackPool = ['kp_wu', 'kp_lang', 'kp_hayes', 'kp_brennan', 'kp_black_mafia', 'kp_salazar', 'kp_jade_dragon', 'kp_albanians', 'kp_mayor_chen', 'kp_lawson', 'kp_gojo_kai'];
      const pool = payload.targetPool || fallbackPool;
      const missing = pool.find((k) => !p.kompromat.includes(k));
      if (missing) {
        p.kompromat.push(missing);
        message = `${contact.name} delivered verified Kompromat file: ${missing.replace('kp_', '').toUpperCase().replaceAll('_', ' ')}.`;
      } else {
        p.cleanCash += 2500;
        message = `${contact.name} had no new files—refunded $2,500 value in brokered tips.`;
      }
      if (payload.caseProgress) state.caseProgress = clamp((state.caseProgress || 0) + payload.caseProgress, 0, 100);
      if (payload.dirtyCashBonus) p.dirtyCash += payload.dirtyCashBonus;
      if (payload.localHeatDelta) p.localHeat = clamp(p.localHeat + payload.localHeatDelta, 0, 100);
      if (payload.controlBoost && state.districts[districtId]) {
        state.districts[districtId].control = clamp(state.districts[districtId].control + payload.controlBoost, 0, 100);
      }
      break;
    }

    case 'port_window': {
      state.portWindowNights = (state.portWindowNights || 0) + (payload.nights || 2);
      if (payload.dirtyCashBonus) p.dirtyCash += payload.dirtyCashBonus;
      if (payload.federalHeatDelta) p.federalHeat = clamp(p.federalHeat + payload.federalHeatDelta, 0, 100);
      if (payload.controlBoost && state.districts[districtId]) {
        state.districts[districtId].control = clamp(state.districts[districtId].control + payload.controlBoost, 0, 100);
      }
      message = `${contact.name} opened WestWave Port Window (${state.portWindowNights} nights remaining).`;
      break;
    }

    case 'launder_cap': {
      p.bonusLaunderCap = (p.bonusLaunderCap || 0) + (payload.addCapacity || 4000);
      if (payload.federalHeatDelta) p.federalHeat = clamp(p.federalHeat + payload.federalHeatDelta, 0, 100);
      if (payload.localHeatDelta) p.localHeat = clamp(p.localHeat + payload.localHeatDelta, 0, 100);
      message = `${contact.name} raised laundering capacity (+$${(payload.addCapacity || 4000).toLocaleString()}/night).`;
      break;
    }

    case 'launder_now': {
      const cap = payload.amount || 10000;
      const take = Math.min(cap, p.dirtyCash);
      p.dirtyCash -= take;
      let cleanOut = Math.round(take * (payload.rate || 0.85));
      if (p.bloodOathActive) {
        const cut = Math.round(cleanOut * 0.10);
        cleanOut -= cut;
      }
      p.cleanCash += cleanOut;
      if (service.cost > 0) p.dirtyCash = Math.max(0, p.dirtyCash - Math.min(service.cost, p.dirtyCash));
      message = `${contact.name} washed $${take.toLocaleString()} dirty → $${cleanOut.toLocaleString()} clean cash.`;
      break;
    }

    case 'item_buy': {
      const item = getGear(payload.itemId);
      if (item) {
        if (!p.inventory.includes(item.id)) p.inventory.push(item.id);
        p.equipped[item.slot] = item.id;
        p.hp = Math.min(getPlayerMaxHp(p), p.hp + 10);
        message = `Acquired & equipped ${item.name} from ${contact.name}.`;
      }
      break;
    }

    case 'dirty_gain': {
      p.dirtyCash += payload.dirtyCash || 0;
      if (payload.localHeatDelta) p.localHeat = clamp(p.localHeat + payload.localHeatDelta, 0, 100);
      if (payload.controlBoost && state.districts[districtId]) {
        state.districts[districtId].control = clamp(state.districts[districtId].control + payload.controlBoost, 0, 100);
      }
      message = `${contact.name} delivered +$${(payload.dirtyCash || 0).toLocaleString()} Dirty Cash.`;
      break;
    }

    case 'clean_gain': {
      p.cleanCash += payload.cleanCash || 0;
      if (payload.federalHeatDelta) p.federalHeat = clamp(p.federalHeat + payload.federalHeatDelta, 0, 100);
      message = `${contact.name} settled +$${(payload.cleanCash || 0).toLocaleString()} Clean Cash.`;
      break;
    }

    case 'stat_boost': {
      if (payload.stat && payload.stat in p.stats) {
        p.stats[payload.stat] += payload.delta || 1;
      }
      if (payload.maxHpDelta) {
        p.maxHpBonus = (p.maxHpBonus || 0) + payload.maxHpDelta;
        p.hp = getPlayerMaxHp(p);
      }
      message = `${contact.name} trained your edge (+${payload.delta || 1} ${payload.stat.toUpperCase()}).`;
      break;
    }

    case 'district_strike': {
      const ds = state.districts[districtId];
      if (ds) {
        ds.control = clamp(ds.control + (payload.controlBoost || 15), 0, 100);
      }
      if (payload.localHeatDelta) p.localHeat = clamp(p.localHeat + payload.localHeatDelta, 0, 100);
      message = `${contact.name} hit targets in ${districtId.replaceAll('_', ' ').toUpperCase()} (+${payload.controlBoost || 15} Control).`;
      break;
    }

    default:
      break;
  }

  // Iron Bastion protocol warning when using overtly dirty bribes with high-heat criminals
  if (p.originId === 'iron_bastion' && service.currency === 'dirty' && (contact.category === 'wholesale_fences')) {
    if (!p.courses?.includes('ethics_corruption')) {
      p.demerits = clamp((p.demerits || 0) + 1, 0, p.maxDemerits || 3);
      state.eventLog.unshift({
        night: state.night,
        kind: 'danger',
        text: `Protocol Demerit (${p.demerits}/${p.maxDemerits}): IA flagged off-book deal with ${contact.name}.`
      });
    }
  }

  state.eventLog.unshift({ night: state.night, kind: 'intel', text: message });
  return { ok: true, message };
}

export function equipGearItem(state, gearId) {
  const gear = getGear(gearId);
  if (!gear || !state.player.inventory.includes(gearId)) {
    return { ok: false, reason: 'Gear not owned.' };
  }
  state.player.equipped[gear.slot] = gearId;
  const maxHp = getPlayerMaxHp(state.player);
  state.player.hp = Math.min(state.player.hp, maxHp);
  return { ok: true, message: `Equipped ${gear.name}.` };
}
