import { RACES, ORIGINS, JOBS } from '../data/racesAndJobs.js';
import { getAffinity } from '../data/affinities.js';
import { getEffectiveStats, recalculateGuildRank, forgeTechnique, attemptRingStore, POWER_TIERS } from './progression.js';

export const SAVE_KEY = 'aerith_affinity_save_v1';

export function isConfluenceActive(day) {
  const d = Math.floor(Number(day) || 0);
  return d >= 1 && (d % 12 === 10 || d % 12 === 11 || d % 12 === 0);
}

export function daysUntilConfluence(day) {
  const d = Math.floor(Number(day) || 0);
  if (isConfluenceActive(d)) return 0;
  if (d < 1) return 10;
  const mod = d % 12;
  return (10 - mod + 12) % 12;
}

export function createNewPlayer({
  name = 'Vaelen',
  raceId = 'human',
  originId = 'guild_contractor',
  jobId = 'soldier',
  affinityId = 'mana_weaving'
} = {}) {
  const race = RACES[raceId] || RACES.human;
  const origin = ORIGINS[originId] || ORIGINS.guild_contractor;
  const job = JOBS[jobId] || JOBS.soldier;
  const aff = getAffinity(affinityId) || getAffinity('mana_weaving');

  const cleanName = typeof name === 'string' && name.trim().length > 0 ? name.trim().slice(0, 32) : 'Vaelen';

  const player = {
    name: cleanName,
    raceId: race.id,
    originId: origin.id,
    jobId: job.id,
    tierIndex: 0,
    guildRankIndex: 0,
    guildRank: 'F',
    xp: origin.startingBonusXp || 0,
    perceptionMeters: origin.startingPerception || 10,
    conduitIntegrity: origin.conduitIntegrity ?? 100,
    manaDebt: 0,
    falseDomainScar: false,
    sealedThirdScar: false,
    domainTouched: false,
    survivedNearDeath: false,
    jobRank: 1,
    jobXp: 0,
    soulBound: false,
    affinities: [
      {
        id: aff.id,
        ceilingTier: 8,
        isHybrid: Boolean(aff.isHybrid)
      }
    ],
    techniques: [],
    equipped: {
      weapon: 'w_iron_blade',
      armor: 'a_padded_coat',
      focus: 'f_copper_bead',
      ring: 'low_ring'
    },
    copper: origin.startingCopper ?? 2500,
    inventory: [],
    dungeonsCleared: 0,
    dungeonClears: {},
    harvestedCores: [],
    stats: {
      kills: 0,
      bossesDefeated: 0,
      domainsOpened: 0
    }
  };

  const extraMana = origin.startingConsumable === 'mana_elixir' ? 1 : 0;
  attemptRingStore(player, { id: 'mana_elixir', qty: 2 + extraMana });
  attemptRingStore(player, { id: 'vitality_draught', qty: 2 });
  if (origin.id === 'academy_renegade') {
    attemptRingStore(player, { id: 'rune_hellfire', qty: 1 });
  }

  const eff = getEffectiveStats(player);
  player.maxHp = eff.maxHp;
  player.hp = eff.maxHp;
  player.maxMana = eff.maxMana;
  player.mana = eff.maxMana;
  recalculateGuildRank(player);

  return player;
}

export function createInitialGameState(player) {
  return {
    version: 1,
    view: 'hub',
    hubTab: 'contracts',
    day: 1,
    player,
    activeDungeon: null,
    activeCombat: null,
    skirmishMode: false,
    bestiaryUnlocked: [],
    factionRep: {
      guild: 10,
      nethric: 0,
      valdenmoor: 0,
      silver_hand: 0,
      solarion: 0,
      greed_market: 0
    },
    eventLog: ['Awakened from the 72-hour Burn in Aethelburg. White F-Rank Card issued.']
  };
}

export function advanceDay(state, days = 1) {
  const stepDays = Math.max(1, Math.floor(Number(days) || 1));
  const wasConfluence = isConfluenceActive(state.day);
  state.day = (state.day || 1) + stepDays;

  if (!state.activeDungeon && state.player) {
    const p = state.player;
    const stats = getEffectiveStats(p);
    p.maxHp = stats.maxHp;
    p.maxMana = stats.maxMana;

    const hpGain = Math.ceil(stats.maxHp * 0.15) * stepDays;
    const manaGain = Math.ceil(stats.maxMana * 0.25) * stepDays;
    const debtDrop = 6 * stepDays;
    const conduitGain = 5 * stepDays;

    p.hp = Math.min(stats.maxHp, (p.hp ?? stats.maxHp) + hpGain);
    p.mana = Math.min(stats.maxMana, (p.mana ?? stats.maxMana) + manaGain);
    p.manaDebt = Math.max(0, (p.manaDebt || 0) - debtDrop);
    p.conduitIntegrity = Math.min(100, (p.conduitIntegrity ?? 100) + conduitGain);
  }

  const nowConfluence = isConfluenceActive(state.day);
  return {
    confluenceActive: nowConfluence,
    confluenceChanged: nowConfluence !== wasConfluence
  };
}

export const SKIRMISH_PRESETS = [
  {
    id: 'gideon_apex',
    title: 'The Apex: "Conquer"',
    subtitle: 'Command Gideon Bane at Peak Sovereign. Feed Escalation with Pressure Shell, cycle Ascendant States, and fight at will.',
    tierLabel: 'Peak Sovereign · Rank S · Battle Zenith',
    affinitiesLabel: 'Battle Zenith [Mythic Rare] · Warmonger (Elite)',
    enemyLabel: 'Thornmaw Sovereign + Ashscourge · Ashfields Rift',
    dungeonId: 'ashfields_rift',
    monsterIds: ['thornmaw_sovereign', 'ashscourge']
  },
  {
    id: 'silver_vanguard',
    title: 'Silver Core Domain Trial',
    subtitle: 'Anchor a 150m purifying Domain against a Chaos Sovereign & shifting Vorrkai.',
    tierLabel: 'Low Domain · Tier 5 (150m)',
    affinitiesLabel: 'Radiance (Peak Domain) + Bulwark (Peak Sovereign)',
    enemyLabel: 'Ashscourge + Vorrkai · Emberhold Foundry',
    dungeonId: 'emberhold_foundry',
    monsterIds: ['ashscourge', 'vorrkai']
  },
  {
    id: 'abyssal_sovereign',
    title: 'False Domain Threshold',
    subtitle: 'Unleash Hellfire Sovereignty & risk a False Domain scar inside sealed slag.',
    tierLabel: 'Peak Sovereign · Tier 4 (False Domain Ready)',
    affinitiesLabel: 'Hellfire (Peak Domain) + Shadow Walk (Peak Sovereign)',
    enemyLabel: 'Cinder Warden · Emberhold Foundry',
    dungeonId: 'emberhold_foundry',
    monsterIds: ['cinder_warden']
  },
  {
    id: 'void_flame_hybrid',
    title: 'Hybrid Domain Clash',
    subtitle: 'Contest an Obsidian Sovereign’s Domain during Twin-Moon Confluence.',
    tierLabel: 'High Domain · Tier 7 (400m)',
    affinitiesLabel: 'Void Flame [Hybrid] (Peak Domain) + Sandsight (Peak Sovereign)',
    enemyLabel: 'Obsidian Sovereign · The Maw Below Ærith',
    dungeonId: 'maw_below_aerith',
    monsterIds: ['obsidian_sovereign']
  }
];

export function createGideonCampaign(mode = 'canon') {
  if (mode === 'young') {
    const young = createNewPlayer({
      name: 'Gideon Bane',
      raceId: 'high_human',
      originId: 'unruly_veteran',
      jobId: 'warmonger',
      affinityId: 'battle_zenith'
    });
    young.perceptionMeters = 25;
    young.willpower = 'SS';
    young.masteredAscendantLevel = 0;
    young.vitalisAdaptations = 0;
    young.isProtagonist = true;
    young.protagonistMode = 'young';

    const state = createInitialGameState(young);
    state.eventLog = [
      'Battle Zenith awakened under the War World burn. Escalation Response and Iron Acclimation live on your White F-Rank Card.'
    ];
    return state;
  }

  // Canon Rank S Gideon Bane (Age 107, Peak Sovereign, Scales of the Taken Wyrm)
  const player = {
    name: 'Gideon Bane',
    age: 107,
    raceId: 'high_human',
    originId: 'unruly_veteran',
    jobId: 'warmonger',
    tierIndex: 4,
    guildRankIndex: 6,
    guildRank: 'S',
    minGuildRankIndex: 6,
    xp: 1180,
    perceptionMeters: 110,
    conduitIntegrity: 100,
    manaDebt: 0,
    falseDomainScar: false,
    sealedThirdScar: false,
    domainTouched: false,
    survivedNearDeath: true,
    willpower: 'SS',
    masteredAscendantLevel: 2,
    vitalisAdaptations: 2,
    jobRank: 4,
    jobXp: 0,
    soulBound: false,
    isProtagonist: true,
    protagonistMode: 'canon',
    affinities: [
      { id: 'battle_zenith', ceilingTier: 8, isHybrid: false }
    ],
    techniques: [],
    equipped: {
      weapon: 'w_bare_knuckle_zenith',
      armor: 'a_scales_taken_wyrm',
      focus: 'f_void_metal_bracers',
      ring: 'gideon_high_ring'
    },
    copper: 42926737729,
    inventory: [],
    dungeonsCleared: 6,
    dungeonClears: {
      sunken_cistern: 2,
      greywood_rootcrypt: 2,
      brennmark_vault: 1,
      emberhold_foundry: 1
    },
    harvestedCores: [],
    stats: { kills: 64, bossesDefeated: 9, domainsOpened: 0 }
  };

  const canonicalTechs = [
    { name: 'Convergence Wave', affinityId: 'battle_zenith', principleId: 'U032' },
    { name: 'Sovereign Flare', affinityId: 'battle_zenith', principleId: 'U021' },
    { name: 'Grinding Star', affinityId: 'battle_zenith', principleId: 'U043' },
    { name: 'Detonation Point', affinityId: 'battle_zenith', principleId: 'U072' }
  ];
  for (const spec of canonicalTechs) {
    const res = forgeTechnique(player, spec);
    if (res.ok && res.technique) res.technique.familiarity = 80;
  }

  attemptRingStore(player, { id: 'full_restoration_elixir', qty: 4 });
  attemptRingStore(player, { id: 'masterwork_mana_draught', qty: 4 });
  attemptRingStore(player, { id: 'circle_breaker_talisman', qty: 3 });
  attemptRingStore(player, { id: 'conduit_salve', qty: 2 });
  attemptRingStore(player, { id: 'core_extraction_seal', qty: 2 });

  recalculateGuildRank(player);
  const eff = getEffectiveStats(player);
  player.maxHp = eff.maxHp;
  player.hp = eff.maxHp;
  player.maxMana = eff.maxMana;
  player.mana = eff.maxMana;

  const state = createInitialGameState(player);
  state.factionRep = {
    guild: 45,
    nethric: 15,
    valdenmoor: 10,
    silver_hand: 5,
    solarion: 10,
    greed_market: 35
  };
  state.bestiaryUnlocked = [
    'ashrat', 'hollow_hound_alpha', 'stoneback_drake', 'vorrkai', 'thornspine_hydra', 'cinder_warden'
  ];
  state.eventLog = [
    'Gideon Bane checked his 2,500 m³ Storage Ring at dawn. S-Rank Warmonger standing verified; "Conquer" awaits worthwhile prey.'
  ];
  return state;
}

export function createSkirmishPreset(presetId) {
  const preset = SKIRMISH_PRESETS.find((p) => p.id === presetId) || SKIRMISH_PRESETS[0];

  if (preset.id === 'gideon_apex') {
    const state = createGideonCampaign('canon');
    state.day = 6;
    state.skirmishMode = true;
    state.bestiaryUnlocked = [...preset.monsterIds];
    state.eventLog = [`Sovereign Trial launched: ${preset.title} (${preset.tierLabel}).`];
    return {
      state,
      monsterIds: [...preset.monsterIds],
      dungeonId: preset.dungeonId,
      preset
    };
  }

  let config;
  if (preset.id === 'silver_vanguard') {
    config = {
      name: 'Seraphina Vance',
      raceId: 'aasimar',
      originId: 'guild_contractor',
      jobId: 'soldier',
      tierIndex: 5,
      xp: 1450,
      perceptionMeters: 150,
      jobRank: 3,
      dungeonsCleared: 6,
      domainTouched: true,
      survivedNearDeath: true,
      copper: 420000,
      day: 5,
      affinities: [
        { id: 'radiance', ceilingTier: 8, isHybrid: false },
        { id: 'bulwark', ceilingTier: 4, isHybrid: false }
      ],
      equipped: {
        weapon: 'w_cinder_edge',
        armor: 'a_ember_pelt_plate',
        focus: 'f_ley_prism',
        ring: 'mid_ring'
      },
      forged: [
        { name: 'Corona Interception', affinityId: 'radiance', principleId: 'U003' },
        { name: 'Pinpoint Solar Thrust', affinityId: 'radiance', principleId: 'U032' }
      ]
    };
  } else if (preset.id === 'abyssal_sovereign') {
    config = {
      name: 'Kaelen Thorne',
      raceId: 'tiefling',
      originId: 'academy_renegade',
      jobId: 'assassin',
      tierIndex: 4,
      xp: 900,
      perceptionMeters: 120,
      jobRank: 3,
      dungeonsCleared: 5,
      domainTouched: false,
      survivedNearDeath: true,
      copper: 350000,
      day: 6,
      affinities: [
        { id: 'hellfire', ceilingTier: 8, isHybrid: false },
        { id: 'shadow_walk', ceilingTier: 4, isHybrid: false }
      ],
      equipped: {
        weapon: 'w_obsidian_talon',
        armor: 'a_stonehide_cuirass',
        focus: 'f_skein_spindle',
        ring: 'high_ring'
      },
      forged: [
        { name: 'Slag Seam Precision', affinityId: 'hellfire', principleId: 'U032' },
        { name: 'Sovereign Shadow Drop', affinityId: 'shadow_walk', principleId: 'U107' }
      ]
    };
  } else {
    config = {
      name: 'Drakorian Voss',
      raceId: 'draconian',
      originId: 'diminished_scion',
      jobId: 'artificer',
      tierIndex: 7,
      xp: 3000,
      perceptionMeters: 400,
      jobRank: 4,
      dungeonsCleared: 8,
      domainTouched: true,
      survivedNearDeath: true,
      copper: 2400000,
      day: 10, // Twin-Moon Confluence active!
      affinities: [
        { id: 'void_flame', ceilingTier: 8, isHybrid: true },
        { id: 'sandsight', ceilingTier: 4, isHybrid: false }
      ],
      equipped: {
        weapon: 'w_voidfang_pike',
        armor: 'a_ebon_scale_harness',
        focus: 'f_sorrowing_core',
        ring: 'high_ring'
      },
      forged: [
        { name: 'Ashless Needle', affinityId: 'void_flame', principleId: 'U032' },
        { name: 'Foresight Severance', affinityId: 'void_flame', principleId: 'U049' }
      ]
    };
  }

  const player = {
    name: config.name,
    raceId: config.raceId,
    originId: config.originId,
    jobId: config.jobId,
    tierIndex: config.tierIndex,
    guildRankIndex: 0,
    guildRank: 'F',
    xp: config.xp,
    perceptionMeters: config.perceptionMeters,
    conduitIntegrity: 100,
    manaDebt: 0,
    falseDomainScar: false,
    sealedThirdScar: false,
    domainTouched: config.domainTouched,
    survivedNearDeath: config.survivedNearDeath,
    jobRank: config.jobRank,
    jobXp: 0,
    soulBound: true,
    affinities: config.affinities,
    techniques: [],
    equipped: config.equipped,
    copper: config.copper,
    inventory: [],
    dungeonsCleared: config.dungeonsCleared,
    dungeonClears: {},
    harvestedCores: [],
    stats: { kills: 0, bossesDefeated: 0, domainsOpened: 0 }
  };

  for (const spec of config.forged) {
    const res = forgeTechnique(player, spec);
    if (res.ok && res.technique) {
      res.technique.familiarity = 65;
    }
  }

  attemptRingStore(player, { id: 'mana_elixir', qty: 3 });
  attemptRingStore(player, { id: 'vitality_draught', qty: 2 });
  attemptRingStore(player, { id: 'conduit_salve', qty: 1 });
  attemptRingStore(player, { id: 'rune_ward', qty: 2 });
  attemptRingStore(player, { id: 'rune_hellfire', qty: 1 });
  attemptRingStore(player, { id: 'rune_unbinding', qty: 1 });

  recalculateGuildRank(player);
  const eff = getEffectiveStats(player);
  player.maxHp = eff.maxHp;
  player.hp = eff.maxHp;
  player.maxMana = eff.maxMana;
  player.mana = eff.maxMana;

  const state = createInitialGameState(player);
  state.day = config.day;
  state.skirmishMode = true;
  state.bestiaryUnlocked = [...preset.monsterIds];
  state.eventLog = [`Sovereign Trial launched: ${preset.title} (${preset.tierLabel}).`];

  return {
    state,
    monsterIds: [...preset.monsterIds],
    dungeonId: preset.dungeonId,
    preset
  };
}

function serializeState(state) {
  const clone = {
    ...state,
    activeCombat: state.activeCombat
      ? {
          ...state.activeCombat,
          sourcePlayer: undefined
        }
      : null
  };
  return JSON.stringify(clone);
}

function hydrateState(parsed) {
  if (!parsed || typeof parsed !== 'object' || !parsed.player) {
    return null;
  }
  const p = parsed.player;
  if (p.xp === undefined && typeof p.resonanceXp === 'number') {
    p.xp = p.resonanceXp;
  }
  p.xp = p.xp ?? 0;
  p.minGuildRankIndex = p.minGuildRankIndex ?? 0;
  p.masteredAscendantLevel = p.masteredAscendantLevel ?? 0;
  p.vitalisAdaptations = p.vitalisAdaptations ?? 0;
  p.dungeonClears = p.dungeonClears || {};
  p.dungeonsCleared = typeof p.dungeonsCleared === 'number'
    ? p.dungeonsCleared
    : Object.values(p.dungeonClears).reduce((sum, n) => sum + (Number(n) || 0), 0);
  p.harvestedCores = Array.isArray(p.harvestedCores) ? p.harvestedCores : [];
  p.stats = p.stats || { kills: 0, bossesDefeated: 0, domainsOpened: 0 };
  p.affinities = Array.isArray(p.affinities) ? p.affinities : [];
  p.techniques = Array.isArray(p.techniques) ? p.techniques : [];
  p.inventory = Array.isArray(p.inventory) ? p.inventory : [];
  recalculateGuildRank(p);

  if (parsed.activeCombat) {
    parsed.activeCombat.sourcePlayer = p;
  }
  parsed.bestiaryUnlocked = Array.isArray(parsed.bestiaryUnlocked) ? parsed.bestiaryUnlocked : [];
  parsed.eventLog = Array.isArray(parsed.eventLog) ? parsed.eventLog : [];
  return parsed;
}

export function saveGame(state) {
  if (typeof localStorage === 'undefined' || !state || state.skirmishMode) {
    return false;
  }
  try {
    localStorage.setItem(SAVE_KEY, serializeState(state));
    return true;
  } catch {
    return false;
  }
}

export function loadGame() {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    return hydrateState(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function hasSavedGame() {
  if (typeof localStorage === 'undefined') return false;
  try {
    return Boolean(localStorage.getItem(SAVE_KEY));
  } catch {
    return false;
  }
}

export function getSavedSummary() {
  const loaded = loadGame();
  if (!loaded || !loaded.player) return null;
  const p = loaded.player;
  const tier = POWER_TIERS[p.tierIndex || 0] || POWER_TIERS[0];
  return {
    name: p.name,
    guildRank: p.guildRank || 'F',
    tierName: tier.name,
    day: loaded.day || 1
  };
}

export function clearSave() {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // Ignore storage removal errors
  }
}

export function exportSaveString(state) {
  return serializeState(state);
}

export function importSaveString(str) {
  if (typeof str !== 'string' || !str.trim()) return null;
  try {
    return hydrateState(JSON.parse(str.trim()));
  } catch {
    return null;
  }
}
