import { getOrigin, FEATURED_PROTAGONISTS } from '../data/academies.js';
import { DISTRICTS } from '../data/geography.js';
import { getGear } from '../data/itemsAndRackets.js';
import { FLASHPOINT_PRESETS } from '../data/operations.js';

export const SAVE_STORAGE_KEY = 'new_arcadia_dossier_v1';

function safeStorage() {
  try {
    if (typeof localStorage !== 'undefined' && localStorage !== null) {
      return localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function computeRankTitle(state) {
  const controlAvg = getAverageControl(state);
  const netClean = state.player.cleanCash || 0;
  const caseProg = state.caseProgress || 0;
  const isLaw = state.player.originId === 'iron_bastion';

  if (isLaw) {
    if (caseProg >= 100 || controlAvg >= 60) return 'Task Force Commander';
    if (caseProg >= 65 || controlAvg >= 40) return 'Lead RICO Investigator';
    if (caseProg >= 35 || controlAvg >= 20) return 'Special Field Agent';
    return 'Junior Bastion Operative';
  }

  if (controlAvg >= 65 || (netClean >= 150000 && controlAvg >= 40)) return 'Estuary Kingpin';
  if (controlAvg >= 40 || netClean >= 60000) return 'Syndicate Underboss';
  if (controlAvg >= 20 || netClean >= 25000) return 'Borough Lieutenant';
  return 'Street Operator';
}

export function getAverageControl(state) {
  const vals = Object.values(state.districts || {}).map((d) => d.control || 0);
  if (vals.length === 0) return 0;
  return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
}

export function getPlayerMaxHp(player) {
  const base = 85 + (player.stats?.grit || 5) * 6 + (player.maxHpBonus || 0);
  const armorItem = player.equipped?.armor ? getGear(player.equipped.armor) : null;
  const vehicleItem = player.equipped?.vehicle ? getGear(player.equipped.vehicle) : null;
  return base + (armorItem?.maxHpBonus || 0) + (vehicleItem?.maxHpBonus || 0);
}

export function getPlayerArmor(player) {
  const armorItem = player.equipped?.armor ? getGear(player.equipped.armor) : null;
  const vehicleItem = player.equipped?.vehicle ? getGear(player.equipped.vehicle) : null;
  return (armorItem?.armor || 0) + (vehicleItem?.armor || 0);
}

export function createProtagonist(draft = {}) {
  const origin = getOrigin(draft.originId || 'crimson_veil');
  const clique = origin.cliques.find((c) => c.id === draft.cliqueId) || origin.cliques[0];
  const major = origin.courses.find((c) => c.id === draft.majorId) || origin.courses[0];
  const minor = origin.courses.find((c) => c.id === draft.minorId && c.id !== major.id) || origin.courses[1] || origin.courses[0];

  const stats = { ...origin.baseStats };
  for (const [k, v] of Object.entries(clique.bonuses || {})) {
    if (k in stats) stats[k] += v;
  }
  for (const course of [major, minor]) {
    for (const [k, v] of Object.entries(course.statBonus || {})) {
      if (k in stats) stats[k] += v;
    }
  }

  const isLaw = origin.id === 'iron_bastion';
  const baseDirty = isLaw ? 0 : (origin.id === 'crimson_veil' ? 6500 : 5000);
  const baseClean = isLaw ? 16000 : (origin.id === 'crimson_veil' ? 5000 : 3500);

  const inventory = [...origin.startingGear];
  const equipped = {
    weapon: origin.startingGear.find((id) => getGear(id)?.slot === 'weapon') || null,
    melee: origin.startingGear.find((id) => getGear(id)?.slot === 'melee') || null,
    armor: origin.startingGear.find((id) => getGear(id)?.slot === 'armor') || null,
    utility: origin.startingGear.find((id) => getGear(id)?.slot === 'utility') || null,
    vehicle: origin.startingGear.find((id) => getGear(id)?.slot === 'vehicle') || null
  };

  const player = {
    name: String(draft.name || '').trim() || 'Vance Mercer',
    callsign: String(draft.callsign || '').trim().toUpperCase() || (isLaw ? 'STEEL-1' : 'NIGHTJAR'),
    originId: origin.id,
    originName: origin.name,
    alignment: origin.alignment,
    cliqueId: clique.id,
    cliqueName: clique.name,
    courses: [major.id, minor.id],
    courseNames: [major.name, minor.name],
    stats,
    dirtyCash: baseDirty + (clique.bonuses?.dirtyCash || 0),
    cleanCash: baseClean + (clique.bonuses?.cleanCash || 0),
    localHeat: isLaw ? 5 : 14,
    federalHeat: isLaw ? 0 : 6,
    demerits: 0,
    maxDemerits: 3,
    bloodOathActive: origin.id === 'crimson_veil',
    brokerBuyoutCost: 75000,
    maxHpBonus: major.id === 'tactical_operations' || minor.id === 'tactical_operations' ? 15 : 0,
    hp: 100,
    inventory,
    equipped,
    bonusLaunderCap: origin.id === 'crimson_veil' ? 3500 : 2000,
    kompromat: isLaw ? ['kp_wu'] : (origin.id === 'crimson_veil' ? ['kp_lang'] : []),
    unlockedContacts: ['angie_delgado', 'sol_reed', 'officer_marcus_teel'],
    crewsRecruited: [],
    completedOps: []
  };

  player.hp = getPlayerMaxHp(player);
  return player;
}

export function createInitialCampaignState(protagonist, options = {}) {
  const origin = getOrigin(protagonist.originId);
  const districts = {};
  for (const d of DISTRICTS) {
    const isStart = d.id === origin.startingDistrictId;
    districts[d.id] = {
      id: d.id,
      control: isStart ? 35 : (d.id === 'undercity' ? 12 : 0),
      assets: isStart
        ? [protagonist.originId === 'iron_bastion' ? 'wiretap_array' : 'corner_network']
        : [],
      heat: d.riskRating * 4,
      struckThisNight: false
    };
  }

  return {
    version: 1,
    flashpointMode: Boolean(options.flashpointMode),
    night: 1,
    monthDay: 1,
    selectedDistrictId: origin.startingDistrictId,
    selectedCityId: 'new_haven',
    hubTab: 'map',
    portWindowNights: 1,
    caseProgress: protagonist.originId === 'iron_bastion' ? 15 : 0,
    pendingLaunderAmount: 0,
    contactUsage: {},
    activeTactical: null,
    activeNegotiation: null,
    player: protagonist,
    districts,
    eventLog: [
      {
        night: 1,
        kind: 'intel',
        text: `Arrived in New Haven (${origin.name}). ${origin.motto}`
      },
      {
        night: 1,
        kind: 'cash',
        text: 'WestWave Port Inspection Window is OPEN in Ironworks & Southpoint tonight.'
      }
    ]
  };
}

export function createFlashpointState(presetId) {
  const preset = FLASHPOINT_PRESETS.find((p) => p.id === presetId) || FLASHPOINT_PRESETS[0];
  const arch = FEATURED_PROTAGONISTS.find((f) => f.originId === preset.originId) || FEATURED_PROTAGONISTS[0];
  const player = createProtagonist({
    name: arch.name,
    callsign: arch.callsign,
    originId: arch.originId,
    cliqueId: arch.cliqueId,
    majorId: arch.majorId,
    minorId: arch.minorId
  });
  if (preset.id === 'sols_sanctuary_summit') {
    if (!player.kompromat.includes('kp_hayes')) player.kompromat.push('kp_hayes');
    player.cleanCash += 12000;
  }
  const state = createInitialCampaignState(player, { flashpointMode: true });
  if (preset.districtId) state.selectedDistrictId = preset.districtId;
  return { state, preset };
}

export function saveCampaign(state) {
  const store = safeStorage();
  if (!store || !state || state.flashpointMode) return false;
  try {
    store.setItem(SAVE_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function loadCampaign() {
  const store = safeStorage();
  if (!store) return null;
  try {
    const raw = store.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    return importCampaignJson(raw);
  } catch {
    return null;
  }
}

export function hasSavedCampaign() {
  const store = safeStorage();
  if (!store) return false;
  try {
    return Boolean(store.getItem(SAVE_STORAGE_KEY));
  } catch {
    return false;
  }
}

export function getSavedCampaignSummary() {
  const loaded = loadCampaign();
  if (!loaded) return null;
  return {
    name: loaded.player.name,
    callsign: loaded.player.callsign,
    originName: loaded.player.originName,
    night: loaded.night,
    rank: computeRankTitle(loaded),
    cleanCash: loaded.player.cleanCash,
    dirtyCash: loaded.player.dirtyCash
  };
}

export function exportCampaignJson(state) {
  return JSON.stringify(state, null, 2);
}

export function importCampaignJson(raw) {
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.player || !parsed.districts) return null;
    if (typeof parsed.player.name !== 'string' || typeof parsed.night !== 'number') return null;
    return parsed;
  } catch {
    return null;
  }
}
