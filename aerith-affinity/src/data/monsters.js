// ÆRITH: AFFINITY — Canonical Monster Compendium
// Compiled from the Vaulted Archive (13th Revised Edition) & Restricted Hazard-Tier Bestiary.
// Pure ES6 data module (Node 22 compatible, no DOM access).

export const MONSTERS = {
  // =========================================================================
  // COMMON TIER (F – D RANK)
  // =========================================================================

  ashrat: {
    id: 'ashrat',
    name: 'Ashrat',
    rank: 'F',
    tier: 'Common',
    tierIndex: 0,
    realm: 'neutral',
    aspectLabel: 'Neutral',
    behaviors: ['[PACK]'],
    maxHp: 28,
    attack: 7,
    defense: 1,
    moveRange: 3,
    xpReward: 18,
    bountyCopper: 200,
    isBoss: false,
    signatureMechanics: {},
    domainSpec: null,
    skills: [
      {
        id: 'ashrat_gnaw',
        name: 'Swarm Gnaw',
        range: 1,
        aoe: 0,
        powerMult: 1.0,
        damageType: 'physical',
        telegraphLabel: 'Lunges low for exposed ankles',
        effect: null,
        cooldown: 0
      },
      {
        id: 'ashrat_quills',
        name: 'Dorsal Quill Burst',
        range: 3,
        aoe: 0,
        powerMult: 1.15,
        damageType: 'physical',
        telegraphLabel: 'Dorsal spines flare — hollow quill volley incoming',
        effect: 'bleed',
        cooldown: 2
      }
    ],
    lootTable: [
      { itemId: 'ashrat_tail', chance: 0.85 },
      { itemId: 'sprite_dust', chance: 0.2 }
    ],
    fieldNotes:
      'Housecat-sized vermin with twelve to sixteen hollow firing quills along the spine. Where you find one, expect six more; do not use open flame in tight cellars because heat draws the rest of the nest.'
  },

  grave_walker: {
    id: 'grave_walker',
    name: 'Grave Walker',
    rank: 'E',
    tier: 'Common',
    tierIndex: 0,
    realm: 'overvoid',
    aspectLabel: 'Death / Necropolis',
    behaviors: ['[PACK]'],
    maxHp: 38,
    attack: 9,
    defense: 2,
    moveRange: 2,
    xpReward: 24,
    bountyCopper: 350,
    isBoss: false,
    signatureMechanics: {},
    domainSpec: null,
    skills: [
      {
        id: 'grave_heave',
        name: 'Stiff Cleave',
        range: 1,
        aoe: 0,
        powerMult: 1.0,
        damageType: 'physical',
        telegraphLabel: 'Raises rusted blade in a heavy overhead arc',
        effect: null,
        cooldown: 0
      },
      {
        id: 'grave_bite',
        name: 'Infectious Bite',
        range: 1,
        aoe: 0,
        powerMult: 1.18,
        damageType: 'affinity',
        telegraphLabel: 'Jaw locks open — necrotic bite aimed at the forearm',
        effect: 'slow_1',
        cooldown: 2
      }
    ],
    lootTable: [
      { itemId: 'death_bone', chance: 0.85 },
      { itemId: 'void_residue', chance: 0.15 }
    ],
    fieldNotes:
      'Corpse animated by stagnant death-mana. Slow, pain-blind, and drawn to warmth and noise; break its balance, burn it, or hit it with Silver Core radiance instead of trading blows at arm’s length.'
  },

  mirewalker: {
    id: 'mirewalker',
    name: 'Mirewalker',
    rank: 'E',
    tier: 'Common',
    tierIndex: 0,
    realm: 'source',
    aspectLabel: 'Water (Corrupted)',
    behaviors: ['[PRED]'],
    maxHp: 44,
    attack: 11,
    defense: 3,
    moveRange: 2,
    xpReward: 30,
    bountyCopper: 1200,
    isBoss: false,
    signatureMechanics: {},
    domainSpec: null,
    skills: [
      {
        id: 'mire_rake',
        name: 'Webbed Claw Rake',
        range: 1,
        aoe: 0,
        powerMult: 1.0,
        damageType: 'physical',
        telegraphLabel: 'Sweeps hooked claws across the chest',
        effect: null,
        cooldown: 0
      },
      {
        id: 'mire_bile',
        name: 'Corrosive Bile Jet',
        range: 3,
        aoe: 0,
        powerMult: 1.2,
        damageType: 'affinity',
        telegraphLabel: 'Throat sac swells — pressurized acid bile spitting',
        effect: 'poison',
        cooldown: 2
      }
    ],
    lootTable: [
      { itemId: 'regenerative_fang', chance: 0.45 },
      { itemId: 'sprite_dust', chance: 0.55 }
    ],
    fieldNotes:
      'Clumsy on dry stone, lethal in flooded cisterns. Never fight one knee-deep in water; pull it onto dry tiles and scorch the gill slits along its neck.'
  },

  hollow_hound: {
    id: 'hollow_hound',
    name: 'Hollow Hound',
    rank: 'E',
    tier: 'Common',
    tierIndex: 0,
    realm: 'overvoid',
    aspectLabel: 'Void (Minor)',
    behaviors: ['[PRED]', '[PACK]'],
    maxHp: 42,
    attack: 11,
    defense: 2,
    moveRange: 3,
    xpReward: 32,
    bountyCopper: 1500,
    isBoss: false,
    signatureMechanics: {},
    domainSpec: null,
    skills: [
      {
        id: 'hound_lunge',
        name: 'Hamstring Snap',
        range: 1,
        aoe: 0,
        powerMult: 1.0,
        damageType: 'physical',
        telegraphLabel: 'Drops shoulder to snap at tendons',
        effect: null,
        cooldown: 0
      },
      {
        id: 'hound_bark',
        name: 'Void-Pulse Bark',
        range: 3,
        aoe: 1,
        powerMult: 0.95,
        damageType: 'affinity',
        telegraphLabel: 'Ribcage expands — disrupting void bark incoming',
        effect: 'mana_drain',
        cooldown: 2
      }
    ],
    lootTable: [
      { itemId: 'void_residue', chance: 0.65 },
      { itemId: 'death_bone', chance: 0.4 }
    ],
    fieldNotes:
      'Dark-furred pack canine with cold ash-grey eye sockets. Its rhythmic bark throws off spell channels within ten meters; close with steel or kill the quiet alpha directing the cadence.'
  },

  greyback_boar: {
    id: 'greyback_boar',
    name: 'Greyback Boar',
    rank: 'E',
    tier: 'Common',
    tierIndex: 0,
    realm: 'neutral',
    aspectLabel: 'Earth / Chitin',
    behaviors: ['[TERR]', '[SIEGE]'],
    maxHp: 55,
    attack: 13,
    defense: 5,
    moveRange: 3,
    xpReward: 42,
    bountyCopper: 1800,
    isBoss: false,
    signatureMechanics: {
      siegeBreaker: true
    },
    domainSpec: null,
    skills: [
      {
        id: 'boar_gore',
        name: 'Calcified Tusk Gore',
        range: 1,
        aoe: 0,
        powerMult: 1.0,
        damageType: 'physical',
        telegraphLabel: 'Hooks heavy skull upward for a tusk gore',
        effect: null,
        cooldown: 0
      },
      {
        id: 'boar_charge',
        name: 'Wall-Breaker Charge',
        range: 3,
        aoe: 0,
        powerMult: 1.4,
        damageType: 'physical',
        telegraphLabel: 'Scrapes stone hooves — pillar-shattering charge lined up',
        effect: 'knockback_2',
        cooldown: 2
      }
    ],
    lootTable: [
      { itemId: 'boar_tusk', chance: 0.8 },
      { itemId: 'thornback_hide', chance: 0.2 }
    ],
    fieldNotes:
      'Kills more F-rank novices than any other beast because they treat it like livestock. The shoulder chitin turns sloppy cuts and its charge drops wooden walls; step off its charge line and work the flanks.'
  },

  hollow_hound_alpha: {
    id: 'hollow_hound_alpha',
    name: 'Hollow Hound Alpha',
    rank: 'D',
    tier: 'Common',
    tierIndex: 1,
    realm: 'overvoid',
    aspectLabel: 'Void / Pack-Disruption',
    behaviors: ['[PRED]', '[PACK]', '[INTEL]'],
    maxHp: 78,
    attack: 15,
    defense: 4,
    moveRange: 3,
    xpReward: 68,
    bountyCopper: 3800,
    isBoss: true,
    signatureMechanics: {
      alphaAura: true
    },
    domainSpec: null,
    skills: [
      {
        id: 'alpha_maul',
        name: 'Throat Clamp',
        range: 1,
        aoe: 0,
        powerMult: 1.05,
        damageType: 'physical',
        telegraphLabel: 'Silently paces the flank for a killing bite',
        effect: 'bleed',
        cooldown: 0
      },
      {
        id: 'alpha_jam',
        name: 'Subsonic Mana Snare',
        range: 4,
        aoe: 1,
        powerMult: 1.1,
        damageType: 'affinity',
        telegraphLabel: 'Ears flatten — low void harmonic jamming active conduits',
        effect: 'silence_1',
        cooldown: 3
      },
      {
        id: 'alpha_pounce',
        name: 'Pack-Signal Lunge',
        range: 3,
        aoe: 0,
        powerMult: 1.35,
        damageType: 'physical',
        telegraphLabel: 'Haunches coil for an ambush spring across the tile lane',
        effect: 'mana_drain',
        cooldown: 2
      }
    ],
    lootTable: [
      { itemId: 'void_residue', chance: 0.9 },
      { itemId: 'hollow_core', chance: 0.35 }
    ],
    fieldNotes:
      'Kill the quiet one first. While the alpha lives, its silent pack cadence drives up mana costs by 25% across the chamber; break it early and the remaining hounds lose coordination within seconds.'
  },

  thornvine_creeper: {
    id: 'thornvine_creeper',
    name: 'Thornvine Creeper',
    rank: 'D',
    tier: 'Common',
    tierIndex: 1,
    realm: 'silver_core',
    aspectLabel: 'Nature / Vitalis',
    behaviors: ['[TERR]', '[PRED]'],
    maxHp: 68,
    attack: 15,
    defense: 4,
    moveRange: 1,
    xpReward: 48,
    bountyCopper: 2800,
    isBoss: false,
    signatureMechanics: {},
    domainSpec: null,
    skills: [
      {
        id: 'creeper_lash',
        name: 'Barbed Vine Lash',
        range: 2,
        aoe: 0,
        powerMult: 1.0,
        damageType: 'physical',
        telegraphLabel: 'Floor runners whip tight along the corridor',
        effect: null,
        cooldown: 0
      },
      {
        id: 'creeper_snare',
        name: 'Root-Node Drag',
        range: 3,
        aoe: 1,
        powerMult: 1.15,
        damageType: 'affinity',
        telegraphLabel: 'Vines snake under your boots — barbed snare tightening',
        effect: 'root_1',
        cooldown: 2
      }
    ],
    lootTable: [
      { itemId: 'thornback_hide', chance: 0.45 },
      { itemId: 'starbloom_petal', chance: 0.4 }
    ],
    fieldNotes:
      'Do not waste turns sawing through hooked tendrils — cut vines constrict harder. Strike straight at the pulsing head-sized root-ball at the center and the entire floor network releases inside thirty seconds.'
  },

  razorwing_shrike: {
    id: 'razorwing_shrike',
    name: 'Razorwing Shrike',
    rank: 'D',
    tier: 'Common',
    tierIndex: 1,
    realm: 'neutral',
    aspectLabel: 'Wind / Razor-Plume',
    behaviors: ['[PRED]', '[PACK]'],
    maxHp: 65,
    attack: 17,
    defense: 3,
    moveRange: 4,
    xpReward: 52,
    bountyCopper: 4200,
    isBoss: false,
    signatureMechanics: {},
    domainSpec: null,
    skills: [
      {
        id: 'shrike_talons',
        name: 'Paralytic Talons',
        range: 1,
        aoe: 0,
        powerMult: 1.0,
        damageType: 'physical',
        telegraphLabel: 'Drops hooked talons coated in numbing toxin',
        effect: 'slow_1',
        cooldown: 0
      },
      {
        id: 'shrike_dive',
        name: 'Bleeding Dive',
        range: 4,
        aoe: 0,
        powerMult: 1.35,
        damageType: 'physical',
        telegraphLabel: 'Folds honed silver primaries — high-speed razor dive',
        effect: 'bleed',
        cooldown: 2
      }
    ],
    lootTable: [
      { itemId: 'razor_feather', chance: 0.9 },
      { itemId: 'regenerative_fang', chance: 0.25 }
    ],
    fieldNotes:
      'Six-foot wingspan of honed steel-edged primaries. Fast enough to punish open ground, fragile once pinned; use fire, shockwaves, or chokepoints to break its dive lanes.'
  },

  // =========================================================================
  // UNCOMMON TIER (D – C RANK)
  // =========================================================================

  voidling_swarm: {
    id: 'voidling_swarm',
    name: 'Voidling Swarm',
    rank: 'C',
    tier: 'Uncommon',
    tierIndex: 1,
    realm: 'overvoid',
    aspectLabel: 'Void / Mana-Leech',
    behaviors: ['[PACK]', '[PRED]'],
    maxHp: 76,
    attack: 18,
    defense: 4,
    moveRange: 3,
    xpReward: 70,
    bountyCopper: 14000,
    isBoss: false,
    signatureMechanics: {
      conduitDrain: 8
    },
    domainSpec: null,
    skills: [
      {
        id: 'voidling_leech',
        name: 'Mana Leech Touch',
        range: 1,
        aoe: 0,
        powerMult: 0.95,
        damageType: 'affinity',
        telegraphLabel: 'Shadow orbs cluster toward your active conduit',
        effect: 'mana_drain',
        cooldown: 0
      },
      {
        id: 'voidling_hum',
        name: 'Subsonic Rift Surge',
        range: 3,
        aoe: 1,
        powerMult: 1.15,
        damageType: 'affinity',
        telegraphLabel: 'Single eyes align — area drain pulse building',
        effect: 'mana_drain',
        cooldown: 2
      }
    ],
    lootTable: [
      { itemId: 'void_residue', chance: 0.85 },
      { itemId: 'ectoplasmic_membrane', chance: 0.5 }
    ],
    fieldNotes:
      'Fist-sized shadow orbs drawn to active spells like moths to lamp oil. Do not burn heavy single-target channels into a swarm; sweep them with wide area blasts or radiant flares before they strip your reserves.'
  },

  thornback_ravager: {
    id: 'thornback_ravager',
    name: 'Thornback Ravager',
    rank: 'C',
    tier: 'Uncommon',
    tierIndex: 1,
    realm: 'chaotic_door',
    aspectLabel: 'Nature / Acid',
    behaviors: ['[TERR]', '[PRED]'],
    maxHp: 94,
    attack: 20,
    defense: 8,
    moveRange: 3,
    xpReward: 76,
    bountyCopper: 15000,
    isBoss: false,
    signatureMechanics: {},
    domainSpec: null,
    skills: [
      {
        id: 'ravager_maul',
        name: 'Regenerating Jaws',
        range: 1,
        aoe: 0,
        powerMult: 1.05,
        damageType: 'physical',
        telegraphLabel: 'Four diamond-set eyes lock on — bone-stripping bite',
        effect: null,
        cooldown: 0
      },
      {
        id: 'ravager_acid',
        name: 'Corrosive Sap Spray',
        range: 2,
        aoe: 1,
        powerMult: 1.15,
        damageType: 'affinity',
        telegraphLabel: 'Dorsal spines rupture — acidic sap arcing across armor',
        effect: 'corrode_def',
        cooldown: 2
      },
      {
        id: 'ravager_charge',
        name: 'Cornered Berserker Rush',
        range: 3,
        aoe: 0,
        powerMult: 1.4,
        damageType: 'physical',
        telegraphLabel: 'Bares throat in a roar-display before a reckless lunge',
        effect: 'bleed',
        cooldown: 3
      }
    ],
    lootTable: [
      { itemId: 'thornback_hide', chance: 0.8 },
      { itemId: 'regenerative_fang', chance: 0.6 },
      { itemId: 'mana_spinal_cord', chance: 0.35 }
    ],
    fieldNotes:
      'Twelve feet of corded muscle weeping metal-eating sap. Keep spare spacing when you wound it and punish the exposed throat during its pre-charge roar display.'
  },

  blood_mantis: {
    id: 'blood_mantis',
    name: 'Blood Mantis',
    rank: 'C',
    tier: 'Uncommon',
    tierIndex: 1,
    realm: 'neutral',
    aspectLabel: 'Null-Signature / Ambush',
    behaviors: ['[PRED]', '[INTEL]'],
    maxHp: 82,
    attack: 23,
    defense: 5,
    moveRange: 3,
    xpReward: 80,
    bountyCopper: 16500,
    isBoss: false,
    signatureMechanics: {},
    domainSpec: null,
    skills: [
      {
        id: 'mantis_shear',
        name: 'Serrated Foreleg Shear',
        range: 1,
        aoe: 0,
        powerMult: 1.05,
        damageType: 'physical',
        telegraphLabel: 'Forelegs blur toward throat and armor joints',
        effect: 'bleed',
        cooldown: 0
      },
      {
        id: 'mantis_ambush',
        name: 'Motionless Guillotine',
        range: 2,
        aoe: 0,
        powerMult: 1.48,
        damageType: 'physical',
        telegraphLabel: 'Locks completely still — lethal joint-severing strike coiled',
        effect: 'corrode_def',
        cooldown: 3
      }
    ],
    lootTable: [
      { itemId: 'regenerative_fang', chance: 0.65 },
      { itemId: 'mana_spinal_cord', chance: 0.45 }
    ],
    fieldNotes:
      'Almost zero mana signature — passive mana-reading misses it completely until the blades close on your collar. Watch disturbed foliage, keep guard up on Turn 1, and crack its light carapace fast.'
  },

  siege_beetle: {
    id: 'siege_beetle',
    name: 'Siege Beetle',
    rank: 'C',
    tier: 'Uncommon',
    tierIndex: 1,
    realm: 'golden_plains',
    aspectLabel: 'Earth / Siege-Carapace',
    behaviors: ['[TERR]', '[SIEGE]'],
    maxHp: 110,
    attack: 19,
    defense: 13,
    moveRange: 2,
    xpReward: 86,
    bountyCopper: 18500,
    isBoss: false,
    signatureMechanics: {
      siegeBreaker: true
    },
    domainSpec: null,
    skills: [
      {
        id: 'beetle_mandible',
        name: 'Stone-Shear Mandibles',
        range: 1,
        aoe: 0,
        powerMult: 1.05,
        damageType: 'physical',
        telegraphLabel: 'Grinds rock-cutting mandibles at point-blank range',
        effect: 'corrode_def',
        cooldown: 0
      },
      {
        id: 'beetle_hooks',
        name: 'Sub-Carapace Bone Hooks',
        range: 1,
        aoe: 1,
        powerMult: 1.32,
        damageType: 'physical',
        telegraphLabel: 'Lifts dorsal shell — serrated secondary limbs sweeping out',
        effect: 'bleed',
        cooldown: 2
      },
      {
        id: 'beetle_brace',
        name: 'Tectonic Shell Lock',
        range: 1,
        aoe: 0,
        powerMult: 0.7,
        damageType: 'physical',
        telegraphLabel: 'Clamps mineral shell down to weather direct strikes',
        effect: 'shield_self',
        cooldown: 3
      }
    ],
    lootTable: [
      { itemId: 'crystal_antler', chance: 0.5 },
      { itemId: 'stonehide_plate', chance: 0.25 }
    ],
    fieldNotes:
      'Slow enough that dying to it in melee is pure negligence. The real danger is structural collapse when it chews load-bearing stone; pull it into open tiles and punch through plate joints with armor-piercing techniques.'
  },

  mirror_wraith: {
    id: 'mirror_wraith',
    name: 'Mirror Wraith',
    rank: 'C',
    tier: 'Uncommon',
    tierIndex: 1,
    realm: 'overvoid',
    aspectLabel: 'Void / Reflection',
    behaviors: ['[PRED]', '[INTEL]'],
    maxHp: 88,
    attack: 21,
    defense: 7,
    moveRange: 3,
    xpReward: 92,
    bountyCopper: 24000,
    isBoss: false,
    signatureMechanics: {
      incorporeal: true
    },
    domainSpec: null,
    skills: [
      {
        id: 'wraith_mirror_touch',
        name: 'Divergent Grasp',
        range: 1,
        aoe: 0,
        powerMult: 1.0,
        damageType: 'affinity',
        telegraphLabel: 'Your reflection steps out of sync and reaches for your chest',
        effect: 'mana_drain',
        cooldown: 0
      },
      {
        id: 'wraith_suppress',
        name: 'Reflection Sever',
        range: 3,
        aoe: 0,
        powerMult: 1.28,
        damageType: 'affinity',
        telegraphLabel: 'Mirror silhouette fractures — ability-suppressing void spike',
        effect: 'silence_1',
        cooldown: 3
      }
    ],
    lootTable: [
      { itemId: 'ectoplasmic_membrane', chance: 0.8 },
      { itemId: 'spectral_core', chance: 0.3 }
    ],
    fieldNotes:
      'Syncs with your posture for three seconds to gauge your threat, then diverges. Crude physical blades pass straight through and half of all steel strikes miss — answer with Silver Core radiance, intense heat, or shaped affinity skills.'
  },

  ashwalker_wretch: {
    id: 'ashwalker_wretch',
    name: 'Ashwalker Wretch',
    rank: 'C',
    tier: 'Uncommon',
    tierIndex: 1,
    realm: 'overvoid',
    aspectLabel: 'Void / Corrupted',
    behaviors: ['[PRED]', '[INTEL]', '[EVOLV]'],
    maxHp: 104,
    attack: 22,
    defense: 8,
    moveRange: 3,
    xpReward: 98,
    bountyCopper: 28000,
    isBoss: false,
    signatureMechanics: {},
    domainSpec: null,
    skills: [
      {
        id: 'wretch_claw',
        name: 'Inverted Class Strike',
        range: 1,
        aoe: 0,
        powerMult: 1.05,
        damageType: 'affinity',
        telegraphLabel: 'Mimics a trained martial guard gone visibly wrong',
        effect: null,
        cooldown: 0
      },
      {
        id: 'wretch_lure',
        name: 'Stolen Voice Hex',
        range: 4,
        aoe: 0,
        powerMult: 1.22,
        damageType: 'affinity',
        telegraphLabel: 'Calls out in a human voice while void ash condenses around its hands',
        effect: 'weaken_2',
        cooldown: 2
      },
      {
        id: 'wretch_ash_burst',
        name: 'Blighted Ash Surge',
        range: 2,
        aoe: 1,
        powerMult: 1.3,
        damageType: 'affinity',
        telegraphLabel: 'Cracked ribs vent choking blighted ash across nearby tiles',
        effect: 'mana_drain',
        cooldown: 3
      }
    ],
    lootTable: [
      { itemId: 'void_residue', chance: 0.8 },
      { itemId: 'hollow_core', chance: 0.4 }
    ],
    fieldNotes:
      'Once a human practitioner whose class inverted inside a Blighted Zone. Ignore every cry for help or spoken name; it shrugs off void damage, so burn it down with fire or Silver Core light.'
  },

  stoneback_drake: {
    id: 'stoneback_drake',
    name: 'Stoneback Drake',
    rank: 'C',
    tier: 'Uncommon',
    tierIndex: 1,
    realm: 'chaotic_door',
    aspectLabel: 'Earth / Fire',
    behaviors: ['[TERR]', '[EVOLV]'],
    maxHp: 120,
    attack: 24,
    defense: 11,
    moveRange: 3,
    xpReward: 120,
    bountyCopper: 34000,
    isBoss: true,
    signatureMechanics: {},
    domainSpec: null,
    skills: [
      {
        id: 'drake_bite',
        name: 'Basalt Jaw Crunch',
        range: 1,
        aoe: 0,
        powerMult: 1.05,
        damageType: 'physical',
        telegraphLabel: 'Snaps narrow angular jaws built to cave in armor',
        effect: 'corrode_def',
        cooldown: 0
      },
      {
        id: 'drake_tail',
        name: 'Rock-Weighted Tail Sweep',
        range: 2,
        aoe: 1,
        powerMult: 1.38,
        damageType: 'physical',
        telegraphLabel: 'Coils stone-club tail — wide stone-shattering sweep incoming',
        effect: 'knockback_2',
        cooldown: 2
      },
      {
        id: 'drake_breath',
        name: 'Cinder Burst Cone',
        range: 3,
        aoe: 1,
        powerMult: 1.3,
        damageType: 'affinity',
        telegraphLabel: 'Gullet flares orange — broad-cone fire burst building',
        effect: 'burn',
        cooldown: 3
      }
    ],
    lootTable: [
      { itemId: 'wyrmling_scale', chance: 0.85 },
      { itemId: 'dragon_talon', chance: 0.45 },
      { itemId: 'stonehide_plate', chance: 0.2 }
    ],
    fieldNotes:
      'Eight meters of basalt-fused dorsal plating. Its flame cone burns out fast; the real killer is the rock-weighted tail, which reaches farther than it looks — stay off its rear arc and punch into the thinner underbelly.'
  },

  // =========================================================================
  // RARE TIER (B – A RANK)
  // =========================================================================

  pale_synod_node: {
    id: 'pale_synod_node',
    name: 'Pale Synod Node',
    rank: 'B',
    tier: 'Rare',
    tierIndex: 2,
    realm: 'source',
    aspectLabel: 'Arcane / Null',
    behaviors: ['[PACK]', '[INTEL]', '[PRED]'],
    maxHp: 145,
    attack: 29,
    defense: 11,
    moveRange: 2,
    xpReward: 145,
    bountyCopper: 60000,
    isBoss: false,
    signatureMechanics: {
      sympatheticDetonation: 28
    },
    domainSpec: null,
    skills: [
      {
        id: 'synod_lance',
        name: 'Distributed Arcane Lance',
        range: 4,
        aoe: 0,
        powerMult: 1.05,
        damageType: 'affinity',
        telegraphLabel: 'Hairless face snaps in sync — linked arcane beam focusing',
        effect: null,
        cooldown: 0
      },
      {
        id: 'synod_null_anchor',
        name: 'Null Anchor',
        range: 3,
        aoe: 1,
        powerMult: 1.15,
        damageType: 'affinity',
        telegraphLabel: 'Drives pale palms into stone — suppression field expanding',
        effect: 'silence_1',
        cooldown: 3
      },
      {
        id: 'synod_cascade',
        name: 'Linkage Overcharge',
        range: 4,
        aoe: 1,
        powerMult: 1.38,
        damageType: 'affinity',
        telegraphLabel: 'Air cracks along invisible mana threads — collective spell volley',
        effect: 'strip_shield',
        cooldown: 3
      }
    ],
    lootTable: [
      { itemId: 'mana_spinal_cord', chance: 0.7 },
      { itemId: 'hollow_core', chance: 0.45 },
      { itemId: 'condensed_mana_core', chance: 0.35 }
    ],
    fieldNotes:
      'One body in a shared consciousness linked by hairline cracks in the air. Killing a node violently detonates its severed linkage for 28 radial damage — finish nodes from range or clear out before dropping the next.'
  },

  specter_knight: {
    id: 'specter_knight',
    name: 'Specter Knight',
    rank: 'B',
    tier: 'Rare',
    tierIndex: 2,
    realm: 'overvoid',
    aspectLabel: 'Death / Ethereal',
    behaviors: ['[TERR]', '[INTEL]'],
    maxHp: 150,
    attack: 28,
    defense: 13,
    moveRange: 3,
    xpReward: 150,
    bountyCopper: 64000,
    isBoss: false,
    signatureMechanics: {
      incorporeal: true
    },
    domainSpec: null,
    skills: [
      {
        id: 'specter_strike',
        name: 'Ethereal Edge',
        range: 1,
        aoe: 0,
        powerMult: 1.05,
        damageType: 'affinity',
        telegraphLabel: 'Translucent longsword dips to pass straight through plate',
        effect: 'corrode_def',
        cooldown: 0
      },
      {
        id: 'specter_charge',
        name: 'Spectral Charge',
        range: 4,
        aoe: 0,
        powerMult: 1.35,
        damageType: 'affinity',
        telegraphLabel: 'Phases half-transparent — wall-ignoring lance charge',
        effect: 'shadow_blink',
        cooldown: 2
      },
      {
        id: 'specter_wail',
        name: 'Wail of the Damned',
        range: 3,
        aoe: 1,
        powerMult: 1.15,
        damageType: 'affinity',
        telegraphLabel: 'Visor slits flare — nerve-shattering death wail rising',
        effect: 'weaken_2',
        cooldown: 3
      }
    ],
    lootTable: [
      { itemId: 'ectoplasmic_membrane', chance: 0.75 },
      { itemId: 'spectral_core', chance: 0.6 },
      { itemId: 'death_bone', chance: 0.5 }
    ],
    fieldNotes:
      'Bound to an old kill-site and utterly indifferent to mundane steel. Its ethereal strikes bypass conventional armor; commit Silver Core light, exorcism runes, or pure affinity strikes.'
  },

  mana_storm_elemental: {
    id: 'mana_storm_elemental',
    name: 'Mana Storm Elemental',
    rank: 'B',
    tier: 'Rare',
    tierIndex: 2,
    realm: 'source',
    aspectLabel: 'Oceanus / Storm',
    behaviors: ['[PRED]'],
    maxHp: 164,
    attack: 31,
    defense: 10,
    moveRange: 3,
    xpReward: 160,
    bountyCopper: 72000,
    isBoss: false,
    signatureMechanics: {},
    domainSpec: null,
    skills: [
      {
        id: 'storm_static',
        name: 'Static Field Discharge',
        range: 2,
        aoe: 1,
        powerMult: 0.95,
        damageType: 'affinity',
        telegraphLabel: 'Ozone thickens — crackling static snapping at metal gear',
        effect: null,
        cooldown: 0
      },
      {
        id: 'storm_chain',
        name: 'Chain Lightning Arc',
        range: 4,
        aoe: 1,
        powerMult: 1.4,
        damageType: 'affinity',
        telegraphLabel: 'Cloud torso flashes white — branching lightning arc discharging',
        effect: 'strip_shield',
        cooldown: 2
      },
      {
        id: 'storm_absorb',
        name: 'Ambient Mana Siphon',
        range: 3,
        aoe: 0,
        powerMult: 1.15,
        damageType: 'affinity',
        telegraphLabel: 'Whirlpool eyes spin — pulling active mana straight from your pool',
        effect: 'mana_drain',
        cooldown: 3
      }
    ],
    lootTable: [
      { itemId: 'storm_essence', chance: 0.85 },
      { itemId: 'condensed_mana_core', chance: 0.45 },
      { itemId: 'sprite_dust', chance: 0.5 }
    ],
    fieldNotes:
      'Twenty feet of living Oceanus surge weather. It drinks sloppy spellwork and punishes heavy metal armor with static arcs; ground it with OverVoid disruption, Earth strikes, or disciplined bursts.'
  },

  emberclaw_matriarch: {
    id: 'emberclaw_matriarch',
    name: 'Emberclaw Matriarch',
    rank: 'B',
    tier: 'Rare',
    tierIndex: 2,
    realm: 'abyss',
    aspectLabel: 'Fire / Magma',
    behaviors: ['[PRED]', '[PACK]', '[TERR]'],
    maxHp: 180,
    attack: 33,
    defense: 13,
    moveRange: 4,
    xpReward: 185,
    bountyCopper: 120000,
    isBoss: false,
    signatureMechanics: {},
    domainSpec: null,
    skills: [
      {
        id: 'emberclaw_rend',
        name: 'Superheated Claw Rend',
        range: 1,
        aoe: 0,
        powerMult: 1.05,
        damageType: 'physical',
        telegraphLabel: 'Six-inch white-hot claws rake across your guard',
        effect: 'burn',
        cooldown: 0
      },
      {
        id: 'emberclaw_pounce',
        name: 'Pyroclastic Pounce',
        range: 4,
        aoe: 1,
        powerMult: 1.45,
        damageType: 'affinity',
        telegraphLabel: 'Magma veins flare bright orange — explosive 40-foot flame pounce',
        effect: 'create_slag',
        cooldown: 2
      },
      {
        id: 'emberclaw_aura',
        name: 'Wounded Heat Flare',
        range: 2,
        aoe: 1,
        powerMult: 1.22,
        damageType: 'affinity',
        telegraphLabel: 'Hisses over bleeding magma — glass-melting heat wave rolling out',
        effect: 'burn',
        cooldown: 3
      }
    ],
    lootTable: [
      { itemId: 'molten_marrow', chance: 0.85 },
      { itemId: 'rebirth_ash', chance: 0.2 }
    ],
    fieldNotes:
      'Tiger-sized volcanic apex feline whose blood ignites stone on contact. Her heat aura climbs as she bleeds — do not trade fire for fire; cool her down with Source water, Silver Core, or clean physical kills.'
  },

  chain_widow: {
    id: 'chain_widow',
    name: 'Chain Widow',
    rank: 'A',
    tier: 'Rare',
    tierIndex: 3,
    realm: 'abyss',
    aspectLabel: 'Binding / Shadow',
    behaviors: ['[PRED]', '[INTEL]', '[PACK]'],
    maxHp: 205,
    attack: 34,
    defense: 15,
    moveRange: 3,
    xpReward: 225,
    bountyCopper: 180000,
    isBoss: false,
    signatureMechanics: {
      silkWebs: true
    },
    domainSpec: null,
    skills: [
      {
        id: 'widow_fangs',
        name: 'Chain-Anchor Bite',
        range: 1,
        aoe: 0,
        powerMult: 1.05,
        damageType: 'physical',
        telegraphLabel: 'Rear stone-hooks lock in while jaws drive downward',
        effect: 'poison',
        cooldown: 0
      },
      {
        id: 'widow_spinneret',
        name: 'Spinneret Burst',
        range: 3,
        aoe: 1,
        powerMult: 1.2,
        damageType: 'affinity',
        telegraphLabel: 'Abdomen elevates — liquid iron-link silk spraying across tiles',
        effect: 'create_web',
        cooldown: 2
      },
      {
        id: 'widow_snap',
        name: 'Architectural Web Snap',
        range: 4,
        aoe: 0,
        powerMult: 1.42,
        damageType: 'physical',
        telegraphLabel: 'Tensions load-bearing chain-silk to whip you off footing',
        effect: 'root_1',
        cooldown: 3
      }
    ],
    lootTable: [
      { itemId: 'mana_spinal_cord', chance: 0.75 },
      { itemId: 'thornback_hide', chance: 0.65 },
      { itemId: 'hollow_core', chance: 0.35 }
    ],
    fieldNotes:
      'Its silk hardens in air into black metallic chain that strangles mana flow on skin contact. Burn or clear web tiles immediately with Passage Flare — fighting inside a Widow’s finished grid means fighting a trap she spent months building.'
  },

  lachrymal_herald: {
    id: 'lachrymal_herald',
    name: 'Lachrymal Herald',
    rank: 'A',
    tier: 'Rare',
    tierIndex: 3,
    realm: 'white_hot_room',
    aspectLabel: 'Soul / Psionic Illusion',
    behaviors: ['[PRED]', '[INTEL]'],
    maxHp: 215,
    attack: 35,
    defense: 14,
    moveRange: 3,
    xpReward: 245,
    bountyCopper: 210000,
    isBoss: true,
    signatureMechanics: {
      conduitDrain: 10
    },
    domainSpec: null,
    skills: [
      {
        id: 'herald_sorrow',
        name: 'Consuming Sorrow',
        range: 2,
        aoe: 0,
        powerMult: 1.05,
        damageType: 'affinity',
        telegraphLabel: 'Elongated arms reach calmly forward to siphon soul-mana',
        effect: 'mana_drain',
        cooldown: 0
      },
      {
        id: 'herald_echo',
        name: 'Echo Reflection',
        range: 4,
        aoe: 0,
        powerMult: 1.32,
        damageType: 'affinity',
        telegraphLabel: 'Glassy eyes fix on yours — pulling a familiar voice from your mana field',
        effect: 'weaken_2',
        cooldown: 2
      },
      {
        id: 'herald_anchor',
        name: 'Grief Anchor',
        range: 3,
        aoe: 1,
        powerMult: 1.4,
        damageType: 'affinity',
        telegraphLabel: 'Frozen weeping face tilts — psychic grief locking muscle response',
        effect: 'silence_1',
        cooldown: 3
      }
    ],
    lootTable: [
      { itemId: 'spectral_core', chance: 0.85 },
      { itemId: 'ectoplasmic_membrane', chance: 0.7 },
      { itemId: 'sorrowing_core', chance: 0.4 }
    ],
    fieldNotes:
      'Twelve feet tall, pale veins tracing soul-mana, face frozen on the verge of tears. Do not speak to whatever voice it projects from your own memory — break Grief Anchor immediately with heavy damage.'
  },

  vorrkai: {
    id: 'vorrkai',
    name: 'Vorrkai',
    rank: 'A',
    tier: 'Rare',
    tierIndex: 3,
    realm: 'overvoid',
    aspectLabel: 'Void / Shadow',
    behaviors: ['[PRED]', '[INTEL]', '[EVOLV]'],
    maxHp: 232,
    attack: 39,
    defense: 18,
    moveRange: 3,
    xpReward: 275,
    bountyCopper: 280000,
    isBoss: false,
    signatureMechanics: {
      adaptiveCarapace: true,
      fracturesShadow: true
    },
    domainSpec: null,
    skills: [
      {
        id: 'vorrkai_grip',
        name: 'Four-Way Jaw Clamp',
        range: 1,
        aoe: 0,
        powerMult: 1.05,
        damageType: 'physical',
        telegraphLabel: 'Vertical mouth splits four ways while four articulated arms close in',
        effect: 'bleed',
        cooldown: 0
      },
      {
        id: 'vorrkai_fracture',
        name: 'Fracture Step',
        range: 4,
        aoe: 0,
        powerMult: 1.38,
        damageType: 'affinity',
        telegraphLabel: 'Its shadow shifts half a second early — blinking into a flanking shadow',
        effect: 'shadow_blink',
        cooldown: 2
      },
      {
        id: 'vorrkai_anchor',
        name: 'Void Anchor',
        range: 3,
        aoe: 1,
        powerMult: 1.25,
        damageType: 'affinity',
        telegraphLabel: 'Drops low on wide rear anchor claws — localized null-mana zone forming',
        effect: 'silence_1',
        cooldown: 3
      }
    ],
    lootTable: [
      { itemId: 'hollow_core', chance: 0.8 },
      { itemId: 'void_residue', chance: 0.7 },
      { itemId: 'void_phase_membrane', chance: 0.35 }
    ],
    fieldNotes:
      'Watch its shadow, not its limbs — the shadow moves half a second ahead of the real strike. Rotate physical and affinity damage types or its Adaptive Carapace hardens shut, and keep light on the floor so it cannot Fracture Step behind you.'
  },

  thornspine_hydra: {
    id: 'thornspine_hydra',
    name: 'Thornspine Hydra',
    rank: 'A',
    tier: 'Rare',
    tierIndex: 3,
    realm: 'chaotic_door',
    aspectLabel: 'Water / Poison',
    behaviors: ['[TERR]', '[SIEGE]', '[EVOLV]'],
    maxHp: 252,
    attack: 36,
    defense: 16,
    moveRange: 2,
    xpReward: 285,
    bountyCopper: 295000,
    isBoss: false,
    signatureMechanics: {
      headRegen: 22
    },
    domainSpec: null,
    skills: [
      {
        id: 'hydra_snap',
        name: 'Multi-Head Crossbite',
        range: 2,
        aoe: 0,
        powerMult: 1.05,
        damageType: 'physical',
        telegraphLabel: 'Three necks converge from opposing angles',
        effect: 'poison',
        cooldown: 0
      },
      {
        id: 'hydra_spines',
        name: 'Paralytic Spine Volley',
        range: 4,
        aoe: 1,
        powerMult: 1.28,
        damageType: 'physical',
        telegraphLabel: 'Dorsal bone fins ratchet upright — poison-barbed spine barrage',
        effect: 'slow_1',
        cooldown: 2
      },
      {
        id: 'hydra_thrash',
        name: 'Trunk Crush Surge',
        range: 2,
        aoe: 1,
        powerMult: 1.44,
        damageType: 'physical',
        telegraphLabel: 'Coils building-sized trunk to sweep every adjacent tile',
        effect: 'knockback_2',
        cooldown: 3
      }
    ],
    lootTable: [
      { itemId: 'regenerative_fang', chance: 0.9 },
      { itemId: 'wyrmling_scale', chance: 0.7 },
      { itemId: 'starbloom_petal', chance: 0.45 }
    ],
    fieldNotes:
      'Regrows 22 HP of neck tissue every turn unless cauterized by fire, void, or acid. Do not try to out-slug it with raw steel alone — bring an Ignis rune or burning affinity and drive sustained pressure into the main trunk.'
  },

  thornmaw_sovereign: {
    id: 'thornmaw_sovereign',
    name: 'Thornmaw Sovereign',
    rank: 'A',
    tier: 'Rare',
    tierIndex: 3,
    realm: 'chaotic_door',
    aspectLabel: 'Earth / Toxin',
    behaviors: ['[TERR]', '[PACK]', '[SIEGE]'],
    maxHp: 278,
    attack: 42,
    defense: 22,
    moveRange: 3,
    xpReward: 340,
    bountyCopper: 410000,
    isBoss: true,
    signatureMechanics: {
      siegeBreaker: true
    },
    domainSpec: null,
    skills: [
      {
        id: 'thornmaw_ram',
        name: 'Four-Tusk Ram',
        range: 1,
        aoe: 0,
        powerMult: 1.08,
        damageType: 'physical',
        telegraphLabel: 'Drops four tons of bone-bark armor behind straight lower tusks',
        effect: 'poison',
        cooldown: 0
      },
      {
        id: 'thornmaw_charge',
        name: 'Tectonic Charge',
        range: 4,
        aoe: 1,
        powerMult: 1.52,
        damageType: 'physical',
        telegraphLabel: 'Floor vibrates silently — wall-collapsing shockwave charge',
        effect: 'knockback_2',
        cooldown: 2
      },
      {
        id: 'thornmaw_bellow',
        name: 'Resonant Bellow',
        range: 4,
        aoe: 1,
        powerMult: 1.25,
        damageType: 'affinity',
        telegraphLabel: 'Plants all four hooves — ward-cracking resonant bellow building',
        effect: 'strip_shield',
        cooldown: 3
      }
    ],
    lootTable: [
      { itemId: 'stonehide_plate', chance: 0.75 },
      { itemId: 'thornback_hide', chance: 0.85 },
      { itemId: 'boar_tusk', chance: 0.9 }
    ],
    fieldNotes:
      'Four tons of bone-bark plates that move nearly silently until the floor shakes under your boots. Pillars are not safe cover — its Tectonic Charge collapses masonry, and Resonant Bellow cracks active wards while it stands rooted.'
  },

  cinder_warden: {
    id: 'cinder_warden',
    name: 'Cinder Warden',
    rank: 'A',
    tier: 'Rare',
    tierIndex: 3,
    realm: 'abyss',
    aspectLabel: 'Fire / Metal',
    behaviors: ['[TERR]', '[SIEGE]', '[EVOLV]'],
    maxHp: 290,
    attack: 44,
    defense: 24,
    moveRange: 2,
    xpReward: 380,
    bountyCopper: 520000,
    isBoss: true,
    signatureMechanics: {
      cinderTrail: true
    },
    domainSpec: {
      name: 'Crucible of Sealed Slag',
      realm: 'abyss',
      radius: 2,
      perTurnDamage: 12,
      color: '#bf4337',
      lawDesc:
        'Superheated slag cracks open across the forge floor; standing inside blisters skin and superheats metal armor each turn.'
    },
    skills: [
      {
        id: 'warden_fists',
        name: 'Forge Fists',
        range: 1,
        aoe: 0,
        powerMult: 1.1,
        damageType: 'physical',
        telegraphLabel: 'Fused hammer-hands glow near-white to cook armor on impact',
        effect: 'corrode_def',
        cooldown: 0
      },
      {
        id: 'warden_slag',
        name: 'Slag Spray',
        range: 3,
        aoe: 1,
        powerMult: 1.42,
        damageType: 'affinity',
        telegraphLabel: 'Chest cracks widen bright orange — molten slag cone sealing lanes',
        effect: 'create_slag',
        cooldown: 2
      },
      {
        id: 'warden_call',
        name: 'Warden’s Furnace Pulse',
        range: 3,
        aoe: 1,
        powerMult: 1.35,
        damageType: 'affinity',
        telegraphLabel: 'Strikes the forge floor — superheated iron plates pinning movement',
        effect: 'root_1',
        cooldown: 3
      }
    ],
    lootTable: [
      { itemId: 'molten_marrow', chance: 0.9 },
      { itemId: 'stonehide_plate', chance: 0.7 },
      { itemId: 'rebirth_ash', chance: 0.45 }
    ],
    fieldNotes:
      'Post-evolution forge boss that has killed seven parties in eighteen months. Every step drops superheated slag tiles and its Crucible Domain shrinks safe ground fast — keep lanes open, break its heat with Source or Silver Core, and never let it corner you.'
  },

  // =========================================================================
  // ELITE / APEX / SOVEREIGN / MYTHIC / GOD-GRADE (A – SS RANK)
  // =========================================================================

  voidjaw: {
    id: 'voidjaw',
    name: 'Voidjaw',
    rank: 'A',
    tier: 'Elite',
    tierIndex: 3,
    realm: 'overvoid',
    aspectLabel: 'Void / Phase',
    behaviors: ['[PRED]', '[INTEL]'],
    maxHp: 285,
    attack: 44,
    defense: 20,
    moveRange: 4,
    xpReward: 410,
    bountyCopper: 820000,
    isBoss: false,
    signatureMechanics: {
      phaseCooldown: 2,
      conduitDrain: 12
    },
    domainSpec: null,
    skills: [
      {
        id: 'voidjaw_bite',
        name: 'Void-Mark Bite',
        range: 1,
        aoe: 0,
        powerMult: 1.08,
        damageType: 'affinity',
        telegraphLabel: 'Lateral jaw unhinges — void-marked saliva aiming for your conduit',
        effect: 'mana_drain',
        cooldown: 0
      },
      {
        id: 'voidjaw_phase_lunge',
        name: 'Out-of-Space Snap',
        range: 4,
        aoe: 0,
        powerMult: 1.48,
        damageType: 'affinity',
        telegraphLabel: 'Skull blurs into void-space — striking from an unguarded blind angle',
        effect: 'shadow_blink',
        cooldown: 2
      },
      {
        id: 'voidjaw_suppress',
        name: 'Expanding Void-Mark',
        range: 3,
        aoe: 1,
        powerMult: 1.32,
        damageType: 'affinity',
        telegraphLabel: 'Void static blooms across your aura — shutting down active skills',
        effect: 'silence_1',
        cooldown: 3
      }
    ],
    lootTable: [
      { itemId: 'void_phase_membrane', chance: 0.85 },
      { itemId: 'hollow_core', chance: 0.8 },
      { itemId: 'void_crystal', chance: 0.4 }
    ],
    fieldNotes:
      'Hunts high-mana signatures and cycles between tangible and phased every two turns. Do not waste burst skills into its intangible window — read the two-turn phase rhythm and punish it hard the turn it solidifies.'
  },

  archive_construct: {
    id: 'archive_construct',
    name: 'Archive Construct',
    rank: 'A',
    tier: 'Elite',
    tierIndex: 3,
    realm: 'golden_plains',
    aspectLabel: 'Pre-Godsfall Arcane / Law',
    behaviors: ['[TERR]', '[INTEL]'],
    maxHp: 290,
    attack: 43,
    defense: 26,
    moveRange: 2,
    xpReward: 440,
    bountyCopper: 1150000,
    isBoss: false,
    signatureMechanics: {
      reflectsSpells: true
    },
    domainSpec: null,
    skills: [
      {
        id: 'archive_vector',
        name: 'Force-Multiplication Pulse',
        range: 3,
        aoe: 0,
        powerMult: 1.08,
        damageType: 'affinity',
        telegraphLabel: 'Interlocked plates align into a pre-Godsfall kinetic emitter',
        effect: 'knockback_2',
        cooldown: 0
      },
      {
        id: 'archive_reconfig',
        name: 'Geometric Core Lock',
        range: 1,
        aoe: 0,
        powerMult: 0.85,
        damageType: 'physical',
        telegraphLabel: 'Hardened mana planes rotate inward to shield the chest core',
        effect: 'shield_self',
        cooldown: 2
      },
      {
        id: 'archive_erase',
        name: 'Unclassified Displace',
        range: 4,
        aoe: 1,
        powerMult: 1.46,
        damageType: 'affinity',
        telegraphLabel: 'Emits an uncatalogued pre-Godsfall harmonic — stripping wards and memory',
        effect: 'strip_shield',
        cooldown: 3
      }
    ],
    lootTable: [
      { itemId: 'condensed_mana_core', chance: 0.85 },
      { itemId: 'storm_essence', chance: 0.7 },
      { itemId: 'stonehide_plate', chance: 0.55 }
    ],
    fieldNotes:
      'Pre-Godsfall construct whose rotating geometric plates bounce directed spells back at the caster. Break its core with heavy physical blows, Offset Approach, or area strikes that overload reconfiguration.'
  },

  ashscourge: {
    id: 'ashscourge',
    name: 'Ashscourge',
    rank: 'S',
    tier: 'Elite',
    tierIndex: 4,
    realm: 'chaotic_door',
    aspectLabel: 'Void / Fire Hybrid',
    behaviors: ['[PRED]', '[INTEL]', '[SIEGE]'],
    maxHp: 370,
    attack: 52,
    defense: 24,
    moveRange: 3,
    xpReward: 540,
    bountyCopper: 1600000,
    isBoss: true,
    signatureMechanics: {
      siegeBreaker: true
    },
    domainSpec: null,
    skills: [
      {
        id: 'ashscourge_claw',
        name: 'Fissured Talon Cleave',
        range: 1,
        aoe: 0,
        powerMult: 1.1,
        damageType: 'physical',
        telegraphLabel: 'Blackened forelimbs split open with fire and void ash',
        effect: 'corrode_def',
        cooldown: 0
      },
      {
        id: 'ashscourge_breath',
        name: 'Void-Fire Rupture Stream',
        range: 4,
        aoe: 1,
        powerMult: 1.54,
        damageType: 'affinity',
        telegraphLabel: 'Chest fissures scream — mixed fire-void breath stripping resistances',
        effect: 'burn',
        cooldown: 2
      },
      {
        id: 'ashscourge_breach',
        name: 'Fortification Smash',
        range: 3,
        aoe: 1,
        powerMult: 1.45,
        damageType: 'physical',
        telegraphLabel: 'Bears straight through stone cover in erratic pain-driven fury',
        effect: 'knockback_2',
        cooldown: 3
      }
    ],
    lootTable: [
      { itemId: 'void_crystal', chance: 0.75 },
      { itemId: 'molten_marrow', chance: 0.85 },
      { itemId: 'dragon_talon', chance: 0.8 },
      { itemId: 'rebirth_ash', chance: 0.45 }
    ],
    fieldNotes:
      'A fire apex drake hybridized by Ashfields void contamination and driven permanently berserk by the internal war between its aspects. Do not rely on fire wards; its skin fissures are soft tissue — sustain steady pressure until it tears itself apart.'
  },

  lich_ascendant: {
    id: 'lich_ascendant',
    name: 'Lich Ascendant',
    rank: 'S',
    tier: 'Elite',
    tierIndex: 5,
    realm: 'overvoid',
    aspectLabel: 'Death / Forbidden Arcane',
    behaviors: ['[TERR]', '[INTEL]'],
    maxHp: 420,
    attack: 58,
    defense: 22,
    moveRange: 2,
    xpReward: 680,
    bountyCopper: 2500000,
    isBoss: true,
    signatureMechanics: {},
    domainSpec: {
      name: 'Sanctum of Suspended Time',
      realm: 'overvoid',
      radius: 3,
      perTurnDamage: 16,
      color: '#78828c',
      lawDesc:
        'Dead-air physics settle over the sanctum; ambient Oceanus current stalls while phylactery frost erodes flesh and unshielded conduits.'
    },
    skills: [
      {
        id: 'lich_bolt',
        name: 'Artifact Ring Volley',
        range: 5,
        aoe: 0,
        powerMult: 1.12,
        damageType: 'affinity',
        telegraphLabel: 'Skeletal fingers flare with stacked lesser-artifact rings',
        effect: 'mana_drain',
        cooldown: 0
      },
      {
        id: 'lich_dominion',
        name: 'Mana Dominion Unravel',
        range: 4,
        aoe: 1,
        powerMult: 1.45,
        damageType: 'affinity',
        telegraphLabel: 'Reverses local spell currents — tearing down wards to fuel itself',
        effect: 'strip_shield',
        cooldown: 2
      },
      {
        id: 'lich_dilation',
        name: 'Time Dilation Field',
        range: 4,
        aoe: 2,
        powerMult: 1.55,
        damageType: 'affinity',
        telegraphLabel: 'Sanctum air turns brittle — temporal crawl compressing your stride',
        effect: 'slow_1',
        cooldown: 3
      }
    ],
    lootTable: [
      { itemId: 'condensed_mana_core', chance: 0.9 },
      { itemId: 'spectral_core', chance: 0.85 },
      { itemId: 'void_crystal', chance: 0.65 },
      { itemId: 'death_bone', chance: 0.9 }
    ],
    fieldNotes:
      'Archmage remnant anchored by a hidden phylactery. Devastating at range inside its Sanctum Domain, yet surprisingly brittle physically once its wards fall — contest its Domain or close fast with Dispel Runes and relentless melee.'
  },

  nullmaw: {
    id: 'nullmaw',
    name: 'Nullmaw',
    rank: 'S',
    tier: 'Elite',
    tierIndex: 5,
    realm: 'overvoid',
    aspectLabel: 'Void / Anti-Mana',
    behaviors: ['[PRED]', '[INTEL]'],
    maxHp: 485,
    attack: 62,
    defense: 28,
    moveRange: 4,
    xpReward: 790,
    bountyCopper: 3600000,
    isBoss: true,
    signatureMechanics: {
      nullZoneRadius: 2,
      conduitDrain: 14
    },
    domainSpec: null,
    skills: [
      {
        id: 'nullmaw_maul',
        name: 'Silent Jaw Clamp',
        range: 1,
        aoe: 0,
        powerMult: 1.12,
        damageType: 'physical',
        telegraphLabel: 'Moves without a single sound — light-absorbing jaws lunging',
        effect: 'mana_drain',
        cooldown: 0
      },
      {
        id: 'nullmaw_drain',
        name: 'Sternum Mana Sink',
        range: 3,
        aoe: 1,
        powerMult: 1.38,
        damageType: 'affinity',
        telegraphLabel: 'Wing-ribs glow sickly orange — pulling active magic inward like a drain',
        effect: 'silence_1',
        cooldown: 2
      },
      {
        id: 'nullmaw_swoop',
        name: 'Soundless Wing Guillotine',
        range: 4,
        aoe: 1,
        powerMult: 1.56,
        damageType: 'physical',
        telegraphLabel: 'Hundred-foot black wings fold in total silence for a crushing dive',
        effect: 'corrode_def',
        cooldown: 3
      }
    ],
    lootTable: [
      { itemId: 'nullmaw_core', chance: 0.85 },
      { itemId: 'void_phase_membrane', chance: 0.8 },
      { itemId: 'void_crystal', chance: 0.7 }
    ],
    fieldNotes:
      'Makes zero sound and swallows light and magic alike. Any mana ability cast within 2 tiles dissolves before completion — bring hardened physical weapons, fight from outside its 2-tile null radius, and guard your reserves.'
  },

  seamed_king: {
    id: 'seamed_king',
    name: 'The Seamed King',
    rank: 'S',
    tier: 'Mythic',
    tierIndex: 5,
    realm: 'chaotic_door',
    aspectLabel: 'War / Wrathblood',
    behaviors: ['[TERR]', '[SIEGE]'],
    maxHp: 550,
    attack: 66,
    defense: 32,
    moveRange: 2,
    xpReward: 950,
    bountyCopper: 5800000,
    isBoss: true,
    signatureMechanics: {},
    domainSpec: {
      name: 'Maw of Seren: Unfinished Battle',
      realm: 'chaotic_door',
      radius: 3,
      perTurnDamage: 18,
      color: '#c76f43',
      lawDesc:
        'Glass-fused battlefield memory overrides local stone; nineteen preserved killing strokes echo across every tile and punish stalled footing.'
    },
    skills: [
      {
        id: 'seamed_volley',
        name: 'Nineteen-Arm Cleave',
        range: 2,
        aoe: 1,
        powerMult: 1.15,
        damageType: 'physical',
        telegraphLabel: 'Rigor-locked weapons across nineteen shoulders commit in unison',
        effect: 'bleed',
        cooldown: 0
      },
      {
        id: 'seamed_chorus',
        name: 'Unfinished Chorus',
        range: 4,
        aoe: 2,
        powerMult: 1.44,
        damageType: 'affinity',
        telegraphLabel: 'Faces shift across the torso like stones under water — shockwave rising',
        effect: 'weaken_2',
        cooldown: 2
      },
      {
        id: 'seamed_slam',
        name: 'Wrathblood Redirection',
        range: 3,
        aoe: 1,
        powerMult: 1.62,
        damageType: 'physical',
        telegraphLabel: 'Absorbed mana crawls across fused plates — earth-cracking sweep',
        effect: 'knockback_2',
        cooldown: 3
      }
    ],
    lootTable: [
      { itemId: 'stonehide_plate', chance: 0.9 },
      { itemId: 'sorrowing_core', chance: 0.75 },
      { itemId: 'mana_spinal_cord', chance: 0.85 },
      { itemId: 'sovereign_heart', chance: 0.35 }
    ],
    fieldNotes:
      'Twenty-two feet tall, assembled from the Maw of Seren dead. Do not waste turns hacking off individual arms — they reattach, and sloppy mana blasts only feed the outer shell. Crack the chest core behind six inches of bone using armor-piercing strikes and disciplined Domain control.'
  },

  obsidian_sovereign: {
    id: 'obsidian_sovereign',
    name: 'Obsidian Sovereign',
    rank: 'S+',
    tier: 'Mythic',
    tierIndex: 7,
    realm: 'abyss',
    aspectLabel: 'Draconic Hellfire / Magma',
    behaviors: ['[TERR]', '[INTEL]', '[SIEGE]'],
    maxHp: 675,
    attack: 77,
    defense: 40,
    moveRange: 3,
    xpReward: 1400,
    bountyCopper: 12500000,
    isBoss: true,
    signatureMechanics: {
      siegeBreaker: true
    },
    domainSpec: {
      name: 'Throne of the Obsidian Crucible',
      realm: 'abyss',
      radius: 4,
      perTurnDamage: 22,
      color: '#bf4337',
      lawDesc:
        'White-hot volcanic vents split the ground on draconic command; molten pressure crushes lesser wards and ignites every exposed tile.'
    },
    skills: [
      {
        id: 'obsidian_rend',
        name: 'Twelve-Horn Crown Sweep',
        range: 2,
        aoe: 1,
        powerMult: 1.18,
        damageType: 'physical',
        telegraphLabel: 'Interlocking obsidian plates groan — crushing wing and horn sweep',
        effect: 'knockback_2',
        cooldown: 0
      },
      {
        id: 'obsidian_geyser',
        name: 'Magma Geyser Eruption',
        range: 5,
        aoe: 2,
        powerMult: 1.5,
        damageType: 'affinity',
        telegraphLabel: 'Solar-core eyes narrow — molten fissures splitting beneath your tiles',
        effect: 'create_slag',
        cooldown: 2
      },
      {
        id: 'obsidian_breath',
        name: 'Apocalypse Breath',
        range: 5,
        aoe: 2,
        powerMult: 1.72,
        damageType: 'affinity',
        telegraphLabel: 'Internal furnace roars white-hot — stone-melting flame cone imminent',
        effect: 'burn',
        cooldown: 3
      }
    ],
    lootTable: [
      { itemId: 'sovereign_heart', chance: 0.9 },
      { itemId: 'dragon_talon', chance: 0.95 },
      { itemId: 'molten_marrow', chance: 0.9 },
      { itemId: 'rebirth_ash', chance: 0.7 }
    ],
    fieldNotes:
      'Two hundred feet of volcanic dragon ruling the Obsidian Crucible. Every wound sprays lava and Apocalypse Breath melts standard cover; bring High-Domain footing, Silver Core or Source counter-pressure, and interrupt its furnace telegraph before it fires.'
  },

  pale_sovereign: {
    id: 'pale_sovereign',
    name: 'The Pale Sovereign',
    rank: 'SS',
    tier: 'God-Grade',
    tierIndex: 8,
    realm: 'overvoid',
    aspectLabel: 'Death / OverVoid Sovereign',
    behaviors: ['[INTEL]'],
    maxHp: 780,
    attack: 85,
    defense: 44,
    moveRange: 3,
    xpReward: 2000,
    bountyCopper: 25000000,
    isBoss: true,
    signatureMechanics: {
      conduitDrain: 15
    },
    domainSpec: {
      name: 'Quiet Ledger of Twelve Centuries',
      realm: 'overvoid',
      radius: 4,
      perTurnDamage: 24,
      color: '#78828c',
      lawDesc:
        'Condensed death-mana stills sound and ambient spellwork alike; class rhythms falter unless answered by an opposing Domain.'
    },
    skills: [
      {
        id: 'pale_verdict',
        name: 'Condensed Death-Mana Stroke',
        range: 2,
        aoe: 0,
        powerMult: 1.18,
        damageType: 'affinity',
        telegraphLabel: 'Featureless silhouette steps cleanly inside your guard without haste',
        effect: 'mana_drain',
        cooldown: 0
      },
      {
        id: 'pale_stillness',
        name: 'Class-Wide Stillness',
        range: 5,
        aoe: 2,
        powerMult: 1.52,
        damageType: 'affinity',
        telegraphLabel: 'Armor of condensed death-mana dims the room — silencing active skills',
        effect: 'silence_1',
        cooldown: 2
      },
      {
        id: 'pale_ledger',
        name: 'Twelve-Century Erasure',
        range: 5,
        aoe: 2,
        powerMult: 1.75,
        damageType: 'affinity',
        telegraphLabel: 'Raises an open hand — stripping wards and collapsing unanchored vitality',
        effect: 'strip_shield',
        cooldown: 3
      }
    ],
    lootTable: [
      { itemId: 'sovereign_heart', chance: 0.8 },
      { itemId: 'nullmaw_core', chance: 0.75 },
      { itemId: 'sorrowing_core', chance: 0.85 },
      { itemId: 'void_phase_membrane', chance: 0.8 },
      { itemId: 'spectral_core', chance: 0.9 }
    ],
    fieldNotes:
      'Standing Division order is to log the sighting and walk away. Twelve centuries of condensed death-mana rendered an SS-rank Sword Saint’s signature abilities inert at thirty meters; engaging it requires Peak Domain parity, Source or Silver Core mastery, and zero wasted mana.'
  }
};

export function getMonster(id) {
  return MONSTERS[id] || null;
}
