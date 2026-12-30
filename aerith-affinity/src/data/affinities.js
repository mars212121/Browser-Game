import { REALMS } from './realms.js';

export const AFFINITIES = {
  // =========================================================================
  // WHITE HOT ROOM (PSIONIC) — #e4d9be
  // =========================================================================
  mind_scorch: {
    id: 'mind_scorch',
    name: 'Mind Scorch',
    realm: 'white_hot_room',
    isHybrid: false,
    originPlane: 'White Hot Room Core',
    desc: 'Reaches inside a target skull and ignites the neural pathways that store memory. Light strikes draw hot nosebleeds and blank stares; heavy applications burn entire skills and faces permanently out of the brain.',
    passive: {
      name: 'Cindered Thought',
      desc: 'Dry white heat clings around your temples. Enemies within 2 tiles suffer stinging migraines and take +12% Affinity damage from your opening strike.',
      effectKey: 'mind_burn_aura'
    },
    projectionSkills: [
      {
        id: 'synapse_flare',
        name: 'Synapse Flare',
        ap: 1,
        mana: 10,
        range: 4,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.25,
        effect: 'precision_bolt',
        desc: 'Drives a needle of white psychic heat behind an enemy brow, drawing a sharp nosebleed and bypassing physical plate.'
      },
      {
        id: 'memory_ignition',
        name: 'Memory Ignition',
        ap: 1,
        mana: 15,
        range: 3,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.35,
        effect: 'stun_1',
        desc: 'Sets a target’s immediate combat reflexes ablaze, locking limbs rigid for 1 turn while pale smoke curls from their eyes.'
      }
    ],
    sovereign: {
      title: 'Cinder of the White Room',
      releaseCommand: 'Burn the recollection.',
      selfImmunity: 'Immune to your own psychic ignition, stun backlash, and neural feedback.',
      passiveBonus: 'Psychic strikes ignore stone cover and sear mental wards for +20% damage.',
      authoredSkill: {
        id: 'cranial_conflagration',
        name: 'Cranial Conflagration',
        ap: 1,
        mana: 24,
        range: 4,
        aoe: 1,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.85,
        effect: 'stun_1',
        desc: 'Authors white-hot fire inside every skull across a 3x3 cluster, erasing motor timing and stunning survivors for 1 turn.'
      }
    },
    domain: {
      name: 'Kiln of White Recall',
      lawDesc: 'Every hostile thought inside the boundary catches white fire the instant muscle intent forms.',
      tileEffect: 'Dry white glare blisters stone dust and exposes hidden units.',
      allyBuff: '+20% Affinity Attack and immunity to stun or Dread.',
      enemyDebuff: '-20% Defense and heightened stun vulnerability.',
      perTurnDamage: 20,
      color: REALMS.white_hot_room.color
    }
  },

  fey_step: {
    id: 'fey_step',
    name: 'Fey Step',
    realm: 'white_hot_room',
    isHybrid: false,
    originPlane: 'Fey Wildlands',
    desc: 'Short-range blink-transit through the thin dusk seam between stone corridors and the Fey Wildlands. Leaves a pale afterimage behind each jump; heavy use makes ordinary distances blur.',
    passive: {
      name: 'Negotiable Stride',
      desc: 'Footsteps stutter half a pace ahead of sight, granting +1 Movement range and leaving a pale double that throws off enemy aim.',
      effectKey: 'fey_afterimage'
    },
    projectionSkills: [
      {
        id: 'twilight_blink',
        name: 'Twilight Blink',
        ap: 1,
        mana: 9,
        range: 4,
        aoe: 0,
        targetType: 'tile',
        damageType: 'utility',
        power: 0,
        effect: 'teleport',
        desc: 'Slips through the dusk membrane onto an open tile up to 4 spaces away, leaving a shimmering outline on the stone vacated.'
      },
      {
        id: 'afterimage_cut',
        name: 'Afterimage Cut',
        ap: 1,
        mana: 12,
        range: 2,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.3,
        effect: 'evade_next',
        desc: 'Flickers sideways through cool twilight air to slash an open rib, leaving a decoy mirage that evades the next incoming blow.'
      }
    ],
    sovereign: {
      title: 'Threshold Walker',
      releaseCommand: 'Fold the pace between us.',
      selfImmunity: 'Immune to spatial vertigo, terrain slow, and membrane shear.',
      passiveBonus: 'Blinks cross cleanly over pillars, water, and slag while refreshing evasion.',
      authoredSkill: {
        id: 'wildlands_ambush',
        name: 'Wildlands Ambush',
        ap: 1,
        mana: 22,
        range: 5,
        aoe: 1,
        targetType: 'tile',
        damageType: 'affinity',
        power: 1.75,
        effect: 'teleport',
        desc: 'Opens a cold twilight doorway on the chosen tile, blinking there instantly and slicing every adjacent enemy with sheared membrane glass.'
      }
    },
    domain: {
      name: 'Court of Broken Strides',
      lawDesc: 'Distances obey the anchor; enemy lunges stretch twice as long while your footsteps shorten to a breath.',
      tileEffect: 'Pale birch frost and flickering doorways bend movement lanes.',
      allyBuff: '+2 Movement range and +25% Evasion.',
      enemyDebuff: '-1 Movement range and -20% melee accuracy.',
      perTurnDamage: 10,
      color: REALMS.white_hot_room.color
    }
  },

  sandsight: {
    id: 'sandsight',
    name: 'Sandsight',
    realm: 'white_hot_room',
    isHybrid: false,
    originPlane: 'The Sands',
    desc: 'Fine pale sand falls through inner vision, showing the next ten breaths of a blade exchange or the boot about to round a corner. The Sands refuse one picture only: the practitioner’s own death scatters the grain.',
    passive: {
      name: 'Ten-Breath Grain',
      desc: 'Pale dust drifts across your peripheral sight whenever steel rises, granting +25m Perception and +12% Evasion against telegraphed blows.',
      effectKey: 'sandsight_foresight'
    },
    projectionSkills: [
      {
        id: 'grain_slip',
        name: 'Grain Slip',
        ap: 1,
        mana: 10,
        range: 0,
        aoe: 0,
        targetType: 'self',
        damageType: 'utility',
        power: 0,
        effect: 'evade_next',
        desc: 'Reads the next ten breaths of incoming claws and shifts half a boot-width ahead of impact, evading the next hostile attack.'
      },
      {
        id: 'foreseen_needle',
        name: 'Foreseen Needle',
        ap: 1,
        mana: 12,
        range: 4,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.35,
        effect: 'precision_bolt',
        desc: 'Sends a sharp sand-glint toward the exact inch an enemy shoulder is turning into, punching straight through guard.'
      }
    ],
    sovereign: {
      title: 'Hourglass Witness',
      releaseCommand: 'Show the next ten breaths.',
      selfImmunity: 'Immune to temporal disorientation, replay loops, and grain blindness.',
      passiveBonus: 'Evading an attack restores +8 Mana and exposes the attacker’s flank for +20% damage.',
      authoredSkill: {
        id: 'collision_mirage',
        name: 'Collision Mirage',
        ap: 1,
        mana: 23,
        range: 4,
        aoe: 1,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.8,
        effect: 'stun_1',
        desc: 'Overlaps two adjacent seconds across a 3x3 patch until hostile boots miss both floors, jarring enemies stunned for 1 turn.'
      }
    },
    domain: {
      name: 'Dune of the Next Breath',
      lawDesc: 'Dry pale sand rises upward from the flagstones, displaying every enemy swing two seconds before tendons fire.',
      tileEffect: 'Temporal silt drags at hostile boots while highlighting ambush lanes.',
      allyBuff: '+30% Evasion and +15% Crit chance.',
      enemyDebuff: '-25% Attack damage against targets inside the silt.',
      perTurnDamage: 12,
      color: REALMS.white_hot_room.color
    }
  },

  // =========================================================================
  // CHAOTIC DOOR (CHAOS) — #c76f43
  // =========================================================================
  war_fury: {
    id: 'war_fury',
    name: 'War Fury',
    realm: 'chaotic_door',
    isHybrid: false,
    originPlane: 'War World',
    desc: 'Pulls raw surge from endless War World battlefields straight into muscle and pulse. Striking force, speed, and pain tolerance climb violently with each exchange while calm speech burns away.',
    passive: {
      name: 'Blood-Warm Cadence',
      desc: 'Every cut traded thickens blood heat, boosting Physical Attack by +15% whenever HP drops below 70%.',
      effectKey: 'war_fury_momentum'
    },
    projectionSkills: [
      {
        id: 'red_march_cleave',
        name: 'Red March Cleave',
        ap: 1,
        mana: 10,
        range: 1,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'physical',
        power: 1.4,
        effect: 'escalate_fury',
        desc: 'Drives a heavy weapon chop backed by War World heat, stacking escalating Fury that boosts your next swings.'
      },
      {
        id: 'breach_charge',
        name: 'Breach Charge',
        ap: 1,
        mana: 13,
        range: 2,
        aoe: 1,
        targetType: 'enemy',
        damageType: 'physical',
        power: 1.25,
        effect: 'shatter_pillar',
        desc: 'Hammers shoulder and steel straight through cover across a 3x3 impact, splitting stone pillars into gravel and bruising enemies.'
      }
    ],
    sovereign: {
      title: 'Unbroken Vanguard',
      releaseCommand: 'Sound the endless line.',
      selfImmunity: 'Immune to pain-shock stagger, fear locks, and your own fury burnout.',
      passiveBonus: 'Kills restore +18 HP and preserve stacked Fury without losing tactical clarity.',
      authoredSkill: {
        id: 'war_world_onslaught',
        name: 'War World Onslaught',
        ap: 1,
        mana: 24,
        range: 2,
        aoe: 1,
        targetType: 'enemy',
        damageType: 'physical',
        power: 2.05,
        effect: 'escalate_fury',
        desc: 'Delivers a blurred three-strike heavy sweep through every enemy in a 3x3 front, cracking shields and surging Fury.'
      }
    },
    domain: {
      name: 'Field of the Endless Line',
      lawDesc: 'Wet iron-smell hangs over cracked basalt; pain switches off for the anchor as every exchange lands heavier.',
      tileEffect: 'Churning battle-smoke fuels melee blows and cracks brittle stone.',
      allyBuff: '+30% Physical Attack and immunity to weaken or Dread.',
      enemyDebuff: 'Enemies suffer +15% extra damage from melee strikes.',
      perTurnDamage: 16,
      color: REALMS.chaotic_door.color
    }
  },

  battle_zenith: {
    id: 'battle_zenith',
    name: 'Battle Zenith',
    realm: 'chaotic_door',
    isHybrid: false,
    originPlane: 'War World',
    classification: 'Mythic Rare',
    desc: 'Draws on the permanent combat logic of the War World plane: the body is a weapon sharpened by use. Sustaining real damage expands the conduit and drives output steadily upward via the Escalation Response.',
    passive: {
      name: 'Escalation Response & Iron Acclimation',
      desc: 'Sustaining strikes and extended combat builds Escalation (+4% output per stack up to +100%). Iron Acclimation prioritizes load-bearing tissue recovery and records repeated enemy attack angles.',
      effectKey: 'battle_zenith_escalation'
    },
    projectionSkills: [
      {
        id: 'force_beam',
        name: 'Force Beam',
        ap: 1,
        mana: 8,
        range: 4,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.15,
        effect: 'precision_bolt',
        desc: 'Single-hand battle energy beam fired with zero wind-up stance, threading straight through guards.'
      },
      {
        id: 'pressure_shell',
        name: 'Pressure Shell',
        ap: 1,
        mana: 11,
        range: 0,
        aoe: 0,
        targetType: 'self',
        damageType: 'utility',
        power: 1.2,
        effect: 'pressure_shell',
        desc: 'Compresses Battle Energy Aura tightly inward over your frame (+Ward Shield) and channels every incoming blow into doubled Escalation (+4 stacks).'
      }
    ],
    extraSkills: [
      {
        id: 'battle_flare',
        name: 'Battle Flare',
        minTier: 1,
        ap: 1,
        mana: 12,
        range: 0,
        aoe: 1,
        targetType: 'self',
        damageType: 'affinity',
        power: 1.1,
        effect: 'battle_flare',
        desc: 'Snap-releases full outward aura pressure across a 3x3 ring around you, shoving hostiles back 2 tiles, cracking cover, and disrupting enemy telegraphs.'
      },
      {
        id: 'rising_tide',
        name: 'Rising Tide',
        minTier: 1,
        ap: 1,
        mana: 0,
        range: 0,
        aoe: 0,
        targetType: 'self',
        damageType: 'utility',
        power: 0,
        effect: 'rising_tide',
        desc: 'Holds escalating battle energy unspent (+3 Escalation immediately) and primes your next strike for +35% burst.'
      },
      {
        id: 'energy_volley',
        name: 'Energy Volley',
        minTier: 2,
        ap: 1,
        mana: 16,
        range: 4,
        aoe: 1,
        targetType: 'tile',
        damageType: 'affinity',
        power: 1.45,
        effect: 'shatter_pillar',
        desc: 'Compresses Battle Energy past ambient density and fires a punishing volley that craters stone across a 3x3 impact zone.'
      },
      {
        id: 'battle_aura_crush',
        name: 'Battle Aura: Downward Weight',
        minTier: 3,
        ap: 1,
        mana: 16,
        range: 3,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.4,
        effect: 'aura_crush',
        desc: 'Drops localized Sovereign battlefield weight onto one target, cracking stone beneath their boots (Root 1t & Weaken 2t).'
      },
      {
        id: 'piercing_cannon',
        name: 'Piercing Cannon',
        minTier: 3,
        ap: 1,
        mana: 24,
        range: 5,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.75,
        effect: 'piercing_cannon',
        desc: 'Compresses Battle Energy onto two extended fingertips into a needle beam that punches straight past Wards and 85% of Defense.'
      },
      {
        id: 'skybreaker',
        name: 'Skybreaker',
        minTier: 4,
        ap: 1,
        mana: 30,
        range: 4,
        aoe: 1,
        targetType: 'tile',
        damageType: 'affinity',
        power: 2.25,
        effect: 'skybreaker',
        desc: 'Condenses an overhead sphere and slams it downward at Sovereign velocity (+30% airborne bonus), shattering pillars and cauterizing flesh.'
      },
      {
        id: 'orbital_prison',
        name: 'Orbital Prison',
        minTier: 4,
        ap: 1,
        mana: 28,
        range: 4,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 2.1,
        effect: 'orbital_prison',
        desc: 'Suspends twelve spheres around every escape angle and closes your fist cleanly — hits phased targets, suppresses flight dodges, and roots 1 turn.'
      }
    ],
    sovereign: {
      title: 'The Apex',
      releaseCommand: 'Conquer',
      selfImmunity: 'Immune to your own Battle Energy Aura, concussion waves, and Sovereign blasts.',
      passiveBonus: 'Battle Energy becomes cleanly authorable: Escalation weapons cleave cover and Sovereign blasts carry zero self-recoil.',
      authoredSkill: {
        id: 'crimson_disc',
        name: 'Crimson Disc',
        ap: 1,
        mana: 22,
        range: 5,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.95,
        effect: 'crimson_disc',
        desc: 'Spins a razor-flat horizontal disc of battle energy past cover, stripping 40 Ward Shield and bisecting 60% of enemy Defense.'
      }
    },
    domain: {
      name: 'Crucible of the Permanent Battlefield',
      lawDesc: 'War World pressure locks onto every flagstone; each second of combat doubles Escalation growth while pinning weaker footing down.',
      tileEffect: 'Stone shears underfoot, feeding +2 Escalation per turn inside the boundary.',
      allyBuff: '+25% Battle Energy output and +2 Escalation stacks per turn.',
      enemyDebuff: '-25% Defense and crushed footing under permanent combat weight.',
      perTurnDamage: 22,
      color: REALMS.chaotic_door.color
    }
  },

  calamity_call: {
    id: 'calamity_call',
    name: 'Calamity Call',
    realm: 'chaotic_door',
    isHybrid: false,
    originPlane: 'Calamity Lands',
    desc: 'Calls localized disaster straight onto chosen stone: floor quakes, ceiling lightning, flash sleet, and shearing wind. Novices split flagstones; veterans drop vault pillars onto entire squads.',
    passive: {
      name: 'Barometric Grit',
      desc: 'Dry ozone snaps around your sleeves and pebbles rattle underfoot, adding +15% damage to AoE skills and cover-breaking strikes.',
      effectKey: 'calamity_tremor'
    },
    projectionSkills: [
      {
        id: 'fault_rupture',
        name: 'Fault Rupture',
        ap: 1,
        mana: 13,
        range: 3,
        aoe: 1,
        targetType: 'tile',
        damageType: 'affinity',
        power: 1.25,
        effect: 'shatter_pillar',
        desc: 'Splits dungeon flagstones across a 3x3 square, shattering stone pillars into sharp rubble and battering every creature inside.'
      },
      {
        id: 'grid_lightning',
        name: 'Grid Lightning',
        ap: 1,
        mana: 14,
        range: 4,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.45,
        effect: 'stun_1',
        desc: 'Drops a jagged ochre-white bolt straight from the vault ceiling onto one enemy, blistering plate and locking nerves for 1 turn.'
      }
    ],
    sovereign: {
      title: 'Ruin Caller',
      releaseCommand: 'Drop the sky on this floor.',
      selfImmunity: 'Immune to your own tremors, falling masonry, and lightning arcs.',
      passiveBonus: 'Shattered pillars spray stone shrapnel for extra damage across adjacent tiles.',
      authoredSkill: {
        id: 'localized_cataclysm',
        name: 'Localized Cataclysm',
        ap: 1,
        mana: 26,
        range: 4,
        aoe: 2,
        targetType: 'tile',
        damageType: 'affinity',
        power: 1.9,
        effect: 'shatter_pillar',
        desc: 'Drops a simultaneous floor-quake and ceiling storm across a wide blast zone, smashing pillars flat and hammering every enemy inside.'
      }
    },
    domain: {
      name: 'Caldera of Falling Roofs',
      lawDesc: 'Flagstones buckle, sleet shears sideways, and static bolts drop every turn across the sealed ground.',
      tileEffect: 'Buckling stone and live static arcs turn open corridors hazardous.',
      allyBuff: '+25% AoE Skill damage and steady footing over tremors.',
      enemyDebuff: '-1 Movement range and -15% Defense from shattered cover.',
      perTurnDamage: 26,
      color: REALMS.chaotic_door.color
    }
  },

  entropy_touch: {
    id: 'entropy_touch',
    name: 'Entropy Touch',
    realm: 'chaotic_door',
    isHybrid: false,
    originPlane: 'Chaotic Door Core',
    desc: 'Accelerates decay on direct contact. Flesh blackens, tempered blades flake into dry orange rust, and mortar powders to dust. Nothing rotted by this touch can be mended by its wielder.',
    passive: {
      name: 'Rusted Palm',
      desc: 'Iron buckles pit and scales crack wherever your blows land, shaving enemy Defense on every strike.',
      effectKey: 'entropy_corrosion'
    },
    projectionSkills: [
      {
        id: 'rot_palm',
        name: 'Rot Palm',
        ap: 1,
        mana: 9,
        range: 1,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.3,
        effect: 'corrode_def',
        desc: 'Presses bare knuckles onto hide or carapace, flaking armor into orange rust and slashing target Defense.'
      },
      {
        id: 'spalling_arc',
        name: 'Spalling Arc',
        ap: 1,
        mana: 14,
        range: 3,
        aoe: 1,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.2,
        effect: 'corrode_def',
        desc: 'Flings an arc of rapid decay across a 3x3 pack, blistering skin and crumbling shields across every target.'
      }
    ],
    sovereign: {
      title: 'Hand of Rust',
      releaseCommand: 'Crumble to powder.',
      selfImmunity: 'Immune to your own necrotic decay, rust dust, and extremity rot.',
      passiveBonus: 'Armor corrosion holds for the full encounter and halts monster regeneration.',
      authoredSkill: {
        id: 'unmaking_collapse',
        name: 'Unmaking Collapse',
        ap: 1,
        mana: 24,
        range: 3,
        aoe: 1,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.9,
        effect: 'corrode_def',
        desc: 'Triggers rapid material failure across chitin, bone, and steel simultaneously, stripping Defense across a 3x3 cluster.'
      }
    },
    domain: {
      name: 'Floor of Flaking Iron',
      lawDesc: 'Mortar turns to powder, steel peels into orange flakes, and open cuts refuse to knit inside the ring.',
      tileEffect: 'Dry rust-orange dust pits boots, shields, and heavy shells.',
      allyBuff: 'All strikes corrode armor and pierce 25% Defense.',
      enemyDebuff: '-30% Defense and halved healing or regeneration.',
      perTurnDamage: 22,
      color: REALMS.chaotic_door.color
    }
  },

  // =========================================================================
  // GOLDEN PLAINS (ORDER) — #dcb05a
  // =========================================================================
  bulwark: {
    id: 'bulwark',
    name: 'Bulwark',
    realm: 'golden_plains',
    isHybrid: false,
    originPlane: 'Bastion',
    desc: 'Hard golden plates grow straight over skin and forearm, letting the practitioner raise palm-thick walls of solid light. Built to plant boots on a line and stop lance charges dead.',
    passive: {
      name: 'Bastion Plating',
      desc: 'Interlocking brass-gold plates line your shoulders and ribs, granting +4 Defense and opening every fight with Ward Shield.',
      effectKey: 'bulwark_armor'
    },
    projectionSkills: [
      {
        id: 'aegis_wall',
        name: 'Aegis Wall',
        ap: 1,
        mana: 10,
        range: 0,
        aoe: 0,
        targetType: 'self',
        damageType: 'utility',
        power: 1.35,
        effect: 'shield_self',
        desc: 'Plants both heels and locks a hand-thick wall of golden hard light ahead of your chest, stacking heavy Shield.'
      },
      {
        id: 'rampart_slam',
        name: 'Rampart Slam',
        ap: 1,
        mana: 12,
        range: 1,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'physical',
        power: 1.25,
        effect: 'stun_1',
        desc: 'Drives a golden plate buckler straight into an enemy jaw, cracking teeth and stunning them for 1 turn.'
      }
    ],
    sovereign: {
      title: 'Wall of Bastion',
      releaseCommand: 'Close the perimeter.',
      selfImmunity: 'Immune to knockback, crush stagger, and recoil from blocked siege strikes.',
      passiveBonus: 'Each hostile hit stopped by your Shield restores +6 Mana and reinforces remaining plating.',
      authoredSkill: {
        id: 'last_rampart',
        name: 'Last Rampart',
        ap: 1,
        mana: 22,
        range: 2,
        aoe: 1,
        targetType: 'enemy',
        damageType: 'physical',
        power: 1.8,
        effect: 'shield_self',
        desc: 'Slams a ring of rising golden battlements into a 3x3 cluster while sealing heavy Shield straight onto your body.'
      }
    },
    domain: {
      name: 'Closed Bastion Line',
      lawDesc: 'Planted boots yield zero inches; incoming blows lose velocity against layered golden plates.',
      tileEffect: 'Stamped brass-gold grid lines reinforce defense and steady stance.',
      allyBuff: '+35% Defense and +18 Shield regenerated each turn.',
      enemyDebuff: '-20% Physical Attack inside the perimeter.',
      perTurnDamage: 8,
      color: REALMS.golden_plains.color
    }
  },

  perfect_form: {
    id: 'perfect_form',
    name: 'Perfect Form',
    realm: 'golden_plains',
    isHybrid: false,
    originPlane: 'Primus',
    desc: 'Heartbeat locks to a rigid brass metronome, stripping every wasted inch from footwork and parry angles. Against patterned attacks or drilled formations, the blade arrives a half-beat early.',
    passive: {
      name: 'Metronome Pulse',
      desc: 'Pulse and step run on an exact count, granting +1 Speed and +15% Counter and Crit damage.',
      effectKey: 'primus_cadence'
    },
    projectionSkills: [
      {
        id: 'clockwork_parry',
        name: 'Clockwork Parry',
        ap: 1,
        mana: 9,
        range: 0,
        aoe: 0,
        targetType: 'self',
        damageType: 'utility',
        power: 1.15,
        effect: 'counter_stance',
        desc: 'Locks wrist and blade to an exact guard angle, bracing Shield and answering the next strike with an automatic riposte.'
      },
      {
        id: 'half_beat_thrust',
        name: 'Half-Beat Thrust',
        ap: 1,
        mana: 11,
        range: 2,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'physical',
        power: 1.35,
        effect: 'precision_bolt',
        desc: 'Steps inside an opponent’s backswing half a beat ahead, sliding steel directly into an unarmored joint.'
      }
    ],
    sovereign: {
      title: 'Metronome of Primus',
      releaseCommand: 'Strike on the count.',
      selfImmunity: 'Immune to tempo disruption, clumsy footing, and parry deflection.',
      passiveBonus: 'Counter-strikes ignore 40% Defense and strike cleanly through evasion.',
      authoredSkill: {
        id: 'symmetry_riposte',
        name: 'Symmetry Riposte',
        ap: 1,
        mana: 22,
        range: 2,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'physical',
        power: 1.9,
        effect: 'counter_stance',
        desc: 'Returns an enemy’s exact striking force back down their own guard line while locking active Counter Stance.'
      }
    },
    domain: {
      name: 'Clockwork Meridian',
      lawDesc: 'Every stride inside the boundary snaps to a brass tick; sloppy swings arrive slow and meet waiting steel.',
      tileEffect: 'Etched golden compass arcs align footwork to crisp intervals.',
      allyBuff: '+25% Counter damage, +20% Crit chance, and +1 Movement.',
      enemyDebuff: '-20% Evasion and -25% damage on heavy telegraphed attacks.',
      perTurnDamage: 14,
      color: REALMS.golden_plains.color
    }
  },

  binding: {
    id: 'binding',
    name: 'Binding',
    realm: 'golden_plains',
    isHybrid: false,
    originPlane: 'Golden Plains Core',
    desc: 'Physical and metaphysical containment spun from hard golden script. Clamps limbs, jaws, and loose mana channels shut; holds tightest against targets whose structure the wielder has studied.',
    passive: {
      name: 'Containment Script',
      desc: 'Thin brass runes trail every attack, slowing hostile retreat and adding +15% damage against rooted targets.',
      effectKey: 'binding_clamp'
    },
    projectionSkills: [
      {
        id: 'golden_shackle',
        name: 'Golden Shackle',
        ap: 1,
        mana: 11,
        range: 4,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.15,
        effect: 'root_1',
        desc: 'Snaps tight collars of golden light over a creature’s ankles, bolting them to their stone tile for 1 turn.'
      },
      {
        id: 'containment_seal',
        name: 'Containment Seal',
        ap: 1,
        mana: 13,
        range: 3,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.25,
        effect: 'dispel_ward',
        desc: 'Clamps order-script over active enemy wards, shutting down maintained buffs and stripping Shield.'
      }
    ],
    sovereign: {
      title: 'Warden of the Seal',
      releaseCommand: 'Stand fast by decree.',
      selfImmunity: 'Immune to root, snare, and your own containment recoil.',
      passiveBonus: 'Rooted foes suffer +25% bonus damage from all follow-up attacks.',
      authoredSkill: {
        id: 'mandate_chains',
        name: 'Mandate Chains',
        ap: 1,
        mana: 24,
        range: 4,
        aoe: 1,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.75,
        effect: 'root_1',
        desc: 'Speaks one binding decree over a 3x3 square, bolting every enemy inside straight to the floor with hot golden links.'
      }
    },
    domain: {
      name: 'Court of Spoken Chains',
      lawDesc: 'Unpermitted steps drag against solid brass rings bolted deep into the flagstones.',
      tileEffect: 'Luminous law-script pins enemy feet and stifles rogue mana.',
      allyBuff: '+20% Defense and immunity to root or knockback.',
      enemyDebuff: '-2 Movement range across the entire circle.',
      perTurnDamage: 15,
      color: REALMS.golden_plains.color
    }
  },

  // =========================================================================
  // SILVER CORE (GOOD) — #cfd8e0
  // =========================================================================
  radiance: {
    id: 'radiance',
    name: 'Radiance',
    realm: 'silver_core',
    isHybrid: false,
    originPlane: 'Heaven',
    desc: 'Honest holy light projected straight from the hands. Warm and calming at low glare; blinding white fire against darkness-aligned flesh at full output. Broadcasts the wielder’s square with zero concealment.',
    passive: {
      name: 'Honest Glare',
      desc: 'Cold silver light clings to your blade and gauntlets, burning Abyss and OverVoid enemies for +20% extra damage.',
      effectKey: 'radiant_sear'
    },
    projectionSkills: [
      {
        id: 'silver_lance',
        name: 'Silver Lance',
        ap: 1,
        mana: 11,
        range: 4,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.35,
        effect: 'burn_dark',
        desc: 'Fires a straight rod of cold silver light across 4 tiles, blistering corrupted and shadow flesh like hot iron.'
      },
      {
        id: 'blinding_corona',
        name: 'Blinding Corona',
        ap: 1,
        mana: 15,
        range: 3,
        aoe: 1,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.2,
        effect: 'burn_dark',
        desc: 'Flares bright noon glare across a 3x3 cluster, peeling shadow veils off hidden foes and scorching dark hide.'
      }
    ],
    sovereign: {
      title: 'Bearer of High Noon',
      releaseCommand: 'Strip every shadow bare.',
      selfImmunity: 'Immune to your own blinding flare, radiant heat, and shadow blindness.',
      passiveBonus: 'Radiance dissolves enemy stealth and deals +35% bonus damage to Abyss and undead targets.',
      authoredSkill: {
        id: 'pillar_of_heaven',
        name: 'Pillar of Heaven',
        ap: 1,
        mana: 24,
        range: 4,
        aoe: 1,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.95,
        effect: 'burn_dark',
        desc: 'Drops a solid column of blinding silver fire onto a 3x3 zone, cauterizing dark regen and boiling shadow constructs away.'
      }
    },
    domain: {
      name: 'Sanctum of Clear Noon',
      lawDesc: 'Every shadow shrinks to a chalk line while darkness-aligned skin blisters under steady silver light.',
      tileEffect: 'Clear silver brightness erases shadow pools and steadies vision.',
      allyBuff: '+20% Affinity Attack and immunity to blindness or corruption.',
      enemyDebuff: 'Abyss and OverVoid foes take +30% damage and cannot stealth.',
      perTurnDamage: 22,
      color: REALMS.silver_core.color
    }
  },

  healing_touch: {
    id: 'healing_touch',
    name: 'Healing Touch',
    realm: 'silver_core',
    isHybrid: false,
    originPlane: 'Vitalis',
    desc: 'Direct biological restoration delivered through palm contact. Seals fresh cuts, knits cracked ribs, halts internal bleeding, and can restart a stopped heart within minutes. Cannot regrow lost limbs.',
    passive: {
      name: 'Living Suture',
      desc: 'Shallow lacerations clot shut between exchanges, restoring +5 HP each combat turn and boosting Safe Room recovery.',
      effectKey: 'vitalis_regen'
    },
    projectionSkills: [
      {
        id: 'vitalis_mend',
        name: 'Vitalis Mend',
        ap: 1,
        mana: 11,
        range: 0,
        aoe: 0,
        targetType: 'self',
        damageType: 'heal',
        power: 1.45,
        effect: 'heal_self',
        desc: 'Presses warm Vitalis energy into open wounds, knitting muscle fibers and sealing blood loss immediately.'
      },
      {
        id: 'overgrowth_surge',
        name: 'Overgrowth Surge',
        ap: 1,
        mana: 12,
        range: 3,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.25,
        effect: 'cleanse_burn',
        desc: 'Drives rapid cellular renewal across corrupted flesh, rupturing undead tissue while purging poison or burn from yourself.'
      }
    ],
    sovereign: {
      title: 'Hand of Vitalis',
      releaseCommand: 'Close the torn flesh.',
      selfImmunity: 'Immune to bleed, biological poison, and necrotic tissue rot.',
      passiveBonus: 'Healing skills also strip hostile debuffs and accelerate natural recovery between encounters.',
      authoredSkill: {
        id: 'resurrection_pulse',
        name: 'Resurrection Pulse',
        ap: 1,
        mana: 24,
        range: 0,
        aoe: 0,
        targetType: 'self',
        damageType: 'heal',
        power: 2.2,
        effect: 'heal_self',
        desc: 'Floods marrow, lung, and artery with intense silver-green Vitalis light, closing deep trauma and restoring massive HP.'
      }
    },
    domain: {
      name: 'Grove of Unbroken Blood',
      lawDesc: 'Torn arteries seal in seconds and blighted cells burn out under living silver-green mist.',
      tileEffect: 'Pale vital moss cushions stone and knits wounds every turn.',
      allyBuff: 'Restores +22 HP per turn and clears bleed or poison.',
      enemyDebuff: 'Undead and necrotic foes lose regeneration inside the grove.',
      perTurnDamage: 10,
      color: REALMS.silver_core.color
    }
  },

  paragon_aspect: {
    id: 'paragon_aspect',
    name: 'Paragon Aspect',
    realm: 'silver_core',
    isHybrid: false,
    originPlane: 'Heroes',
    desc: 'Channels accumulated champion drive directly into muscle and nerve. Foot speed, grip force, and endurance spike sharply for a short sprint before burning out and demanding rest.',
    passive: {
      name: 'Champion Stride',
      desc: 'Involuntary flinches vanish in melee, adding +1 Speed and +15% Attack damage against higher-rank foes.',
      effectKey: 'paragon_valor'
    },
    projectionSkills: [
      {
        id: 'heroic_surge',
        name: 'Heroic Surge',
        ap: 1,
        mana: 10,
        range: 0,
        aoe: 0,
        targetType: 'self',
        damageType: 'utility',
        power: 1.2,
        effect: 'burst_speed',
        desc: 'Pulls a bright surge of Heroes momentum into knees and shoulders, boosting Movement range and next-strike power.'
      },
      {
        id: 'champion_breaker',
        name: 'Champion Breaker',
        ap: 1,
        mana: 13,
        range: 1,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'physical',
        power: 1.5,
        effect: 'burn_dark',
        desc: 'Drives a silver-lit full-shoulder overhead blow into melee guard, cracking bone and searing Abyssal aspects.'
      }
    ],
    sovereign: {
      title: 'Living Standard',
      releaseCommand: 'Answer the hall of deeds.',
      selfImmunity: 'Immune to fear, stagger, and fatigue penalties while the Aspect runs.',
      passiveBonus: 'Deals +25% bonus damage against Boss and Sovereign enemies; withstands one fatal blow per combat at 1 HP.',
      authoredSkill: {
        id: 'borrowed_deed',
        name: 'Borrowed Deed',
        ap: 1,
        mana: 25,
        range: 3,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'physical',
        power: 2.15,
        effect: 'burst_speed',
        desc: 'Executes a legendary champion lunge across 3 tiles, smashing straight through armor while surging speed for the next turn.'
      }
    },
    domain: {
      name: 'Hall of the Last Stand',
      lawDesc: 'Steel bites straight, spines lock upright, and no defender drops to a knee inside the silver border.',
      tileEffect: 'Silver standard light scatters dread mist and speeds charges.',
      allyBuff: '+25% Attack, +2 Movement, and immunity to Dread.',
      enemyDebuff: 'Boss and Abyssal targets suffer -15% Defense inside the Hall.',
      perTurnDamage: 14,
      color: REALMS.silver_core.color
    }
  },

  // =========================================================================
  // ABYSS (EVIL) — #bf4337
  // =========================================================================
  hellfire: {
    id: 'hellfire',
    name: 'Hellfire',
    realm: 'abyss',
    isHybrid: false,
    originPlane: 'Hell',
    desc: 'Black-red infernal flame that burns hotter than forge fire, catches on bare granite when stoked, resists water, and eats wards as fast as meat. Its scars stay dark and reopen in dreams.',
    passive: {
      name: 'Cinder Skin',
      desc: 'Black-red heat shimmers off knuckles and weapon edges, igniting enemies struck and halting monster regeneration.',
      effectKey: 'hellfire_brand'
    },
    projectionSkills: [
      {
        id: 'black_cinder_jet',
        name: 'Black Cinder Jet',
        ap: 1,
        mana: 11,
        range: 4,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.35,
        effect: 'hellfire_burn',
        desc: 'Whips a tight ribbon of black-red flame across 4 tiles, boiling wards and leaving persistent Hellfire burn.'
      },
      {
        id: 'caldera_scorch',
        name: 'Caldera Scorch',
        ap: 1,
        mana: 15,
        range: 3,
        aoe: 1,
        targetType: 'tile',
        damageType: 'affinity',
        power: 1.25,
        effect: 'hellfire_burn',
        desc: 'Ignites a 3x3 square of stone into sticky black-red flame that ignores water and blisters every creature standing there.'
      }
    ],
    sovereign: {
      title: 'Furnace of the Pit',
      releaseCommand: 'Catch stone and bone alike.',
      selfImmunity: 'Complete immunity to your own Hellfire, slag tiles, and thermal burn.',
      passiveBonus: 'Hellfire burns straight across water, halts all regeneration, and chars 15 Shield before damage.',
      authoredSkill: {
        id: 'infernal_conflagration',
        name: 'Infernal Conflagration',
        ap: 1,
        mana: 25,
        range: 4,
        aoe: 1,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 2.0,
        effect: 'hellfire_burn',
        desc: 'Authors a dense black-red pillar across a 3x3 grid that eats maintained wards and chars flesh and soul together.'
      }
    },
    domain: {
      name: 'Kiln of Black Flame',
      lawDesc: 'Granite catches fire like pinewood; puddles hiss dry and every inhaled breath blisters the throat.',
      tileEffect: 'Black-red slag ignites open tiles and burns intruders each turn.',
      allyBuff: '+25% Fire/Affinity damage and full immunity to burning tiles.',
      enemyDebuff: 'Halts all regeneration and stacks Hellfire burn each turn.',
      perTurnDamage: 28,
      color: REALMS.abyss.color
    }
  },

  shadow_walk: {
    id: 'shadow_walk',
    name: 'Shadow Walk',
    realm: 'abyss',
    isHybrid: false,
    originPlane: 'Abyss Core',
    desc: 'Slips into darkened margins between lanterns and emerges from any connected floor shadow within sight. Requires actual dark corridors; flat noon glare shuts the passage down.',
    passive: {
      name: 'Umbral Seam',
      desc: 'Boots stay silent across shaded tiles, granting +20% flank damage and +15% Evasion while standing in shadow.',
      effectKey: 'shadow_flank'
    },
    projectionSkills: [
      {
        id: 'umbral_slip',
        name: 'Umbral Slip',
        ap: 1,
        mana: 9,
        range: 4,
        aoe: 0,
        targetType: 'tile',
        damageType: 'utility',
        power: 0,
        effect: 'shadow_blink',
        desc: 'Sinks straight into floor shadow and surfaces on an open tile up to 4 spaces away behind enemy lines.'
      },
      {
        id: 'throat_seam',
        name: 'Throat Seam',
        ap: 1,
        mana: 12,
        range: 2,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'physical',
        power: 1.45,
        effect: 'evade_next',
        desc: 'Lunges from low shade to carve tendons behind an enemy guard, then ducks back into dark margin to evade the next hit.'
      }
    ],
    sovereign: {
      title: 'Knife in the Margin',
      releaseCommand: 'Step out of their shadow.',
      selfImmunity: 'Immune to opportunity strikes during shadow transit and Abyssal cold.',
      passiveBonus: 'Emerging from shadow adds +30% Crit damage on your next strike and blurs your outline.',
      authoredSkill: {
        id: 'abyssal_ambush',
        name: 'Abyssal Ambush',
        ap: 1,
        mana: 23,
        range: 5,
        aoe: 1,
        targetType: 'tile',
        damageType: 'physical',
        power: 1.95,
        effect: 'shadow_blink',
        desc: 'Authors connected darkness under hostile boots, blinking up to 5 tiles and slicing every adjacent enemy from behind.'
      }
    },
    domain: {
      name: 'Margin of Pitch',
      lawDesc: 'Lantern wicks choke to red coals; every shadow on the floor joins into one continuous hunting lane.',
      tileEffect: 'Deep pitch pools cover the grid and open blink lanes anywhere.',
      allyBuff: '+30% Flank/Crit damage and +25% Evasion.',
      enemyDebuff: '-25% accuracy and -1 range on ranged attacks.',
      perTurnDamage: 16,
      color: REALMS.abyss.color
    }
  },

  dread: {
    id: 'dread',
    name: 'Dread',
    realm: 'abyss',
    isHybrid: false,
    originPlane: 'Nightmare',
    desc: 'Physical terror driven straight into fight-or-flight nerves. Pack beasts bolt on contact; armed veterans break into cold sweat, clench hilts too tight, and lose follow-through on every swing.',
    passive: {
      name: 'Cold Sweat Aura',
      desc: 'Air chills within 2 tiles of your boots; adjacent enemies flinch and deal -10% Attack damage.',
      effectKey: 'dread_presence'
    },
    projectionSkills: [
      {
        id: 'panic_spike',
        name: 'Panic Spike',
        ap: 1,
        mana: 10,
        range: 4,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.2,
        effect: 'dread_weaken',
        desc: 'Hammers sharp Nightmare terror into a target’s chest, shaking their weapon grip and weakening outgoing strikes.'
      },
      {
        id: 'terror_howl',
        name: 'Terror Howl',
        ap: 1,
        mana: 14,
        range: 3,
        aoe: 1,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.15,
        effect: 'dread_weaken',
        desc: 'Sends a cold low-frequency shudder through a 3x3 pack, locking knees in sweat and cutting enemy damage.'
      }
    ],
    sovereign: {
      title: 'Face of the Bad Night',
      releaseCommand: 'Show them the dark room.',
      selfImmunity: 'Immune to terror, mind-break, and your own Nightmare recoil.',
      passiveBonus: 'Weakened enemies suffer +25% bonus damage and lose 1 tile of Movement.',
      authoredSkill: {
        id: 'dreadgaze_lock',
        name: 'Dreadgaze Lock',
        ap: 1,
        mana: 24,
        range: 4,
        aoe: 1,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.85,
        effect: 'stun_1',
        desc: 'Pins every creature in a 3x3 cluster inside its worst lived moment, snapping nerve control and stunning targets for 1 turn.'
      }
    },
    domain: {
      name: 'Corridor of Cold Sweat',
      lawDesc: 'Every pulse drums loud as iron boots; nerves misfire until shields drop and fingers lock.',
      tileEffect: 'Crimson-dark Nightmare haze drains enemy resolve each turn.',
      allyBuff: '+20% Attack against weakened or stunned targets.',
      enemyDebuff: '-30% Attack damage and -1 Movement range.',
      perTurnDamage: 18,
      color: REALMS.abyss.color
    }
  },

  // =========================================================================
  // SOURCE (MAGIC) — #56a9bf
  // =========================================================================
  mana_weaving: {
    id: 'mana_weaving',
    name: 'Mana Weaving',
    realm: 'source',
    isHybrid: false,
    originPlane: 'Source Core',
    desc: 'Direct, precise braiding of ambient Oceanus mana into lances, screens, and clean fuel. Control determines lethality; tight threads punch straight through armor while loose spills waste energy.',
    passive: {
      name: 'Clean Conduit',
      desc: 'Drawn Oceanus threads run tight without spill, reducing Mana costs by 12% and adding +3 Mana regeneration per turn.',
      effectKey: 'source_efficiency'
    },
    projectionSkills: [
      {
        id: 'shaped_lance',
        name: 'Shaped Lance',
        ap: 1,
        mana: 9,
        range: 5,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.3,
        effect: 'precision_bolt',
        desc: 'Braids raw teal mana into a narrow needle lance that punches cleanly across 5 tiles at minimal cost.'
      },
      {
        id: 'woven_screen',
        name: 'Woven Screen',
        ap: 1,
        mana: 11,
        range: 0,
        aoe: 0,
        targetType: 'self',
        damageType: 'utility',
        power: 1.25,
        effect: 'shield_self',
        desc: 'Laces crisp arcane filaments around your coat, forming a taut teal Shield against steel and spell blows.'
      }
    ],
    sovereign: {
      title: 'Loom of Oceanus',
      releaseCommand: 'Draw the thread tight.',
      selfImmunity: 'Immune to spell backlash, arcane static, and your own woven bolts.',
      passiveBonus: 'Precision hits refund +6 Mana and stay sharp even inside thinned mana zones.',
      authoredSkill: {
        id: 'wellspring_barrage',
        name: 'Wellspring Barrage',
        ap: 1,
        mana: 22,
        range: 5,
        aoe: 1,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.9,
        effect: 'precision_bolt',
        desc: 'Authors six needle-tight lances of blue-white mana simultaneously, skewering every enemy in a 3x3 cluster.'
      }
    },
    domain: {
      name: 'Loom of Pure Current',
      lawDesc: 'Ambient Oceanus current thickens to clear water; every authored cast runs fast and cheap.',
      tileEffect: 'Teal ley threads brighten tiles and replenish conduits.',
      allyBuff: '-25% Mana costs and +12 Mana regenerated per turn.',
      enemyDebuff: 'Hostile spells lose 20% damage to thread interference.',
      perTurnDamage: 16,
      color: REALMS.source.color
    }
  },

  tidal_mana: {
    id: 'tidal_mana',
    name: 'Tidal Mana',
    realm: 'source',
    isHybrid: false,
    originPlane: 'Oceanus',
    desc: 'Pulls sheer volume directly out of the Oceanus mana ocean. Trades delicate needle-work for broad blue-fire geysers and sweeping crests that flood entire dungeon chambers at once.',
    passive: {
      name: 'High-Water Conduit',
      desc: 'Wide conduit vessels hold deeper surf, increasing Max Mana by +15% and boosting AoE skill damage by +12%.',
      effectKey: 'oceanus_reservoir'
    },
    projectionSkills: [
      {
        id: 'oceanus_surge',
        name: 'Oceanus Surge',
        ap: 1,
        mana: 13,
        range: 4,
        aoe: 1,
        targetType: 'tile',
        damageType: 'affinity',
        power: 1.25,
        effect: 'mana_wave',
        desc: 'Sweeps a heavy crest of cold teal mana across a 3x3 patch, slamming every enemy inside and clearing floor grit.'
      },
      {
        id: 'primal_geyser',
        name: 'Primal Geyser',
        ap: 1,
        mana: 15,
        range: 3,
        aoe: 1,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.35,
        effect: 'dispel_ward',
        desc: 'Cracks a ley seam beneath enemies to vent a blue-fire column that rips wards off while blasting every target overhead.'
      }
    ],
    sovereign: {
      title: 'Breaker of Oceanus',
      releaseCommand: 'Open the floodgate.',
      selfImmunity: 'Immune to your own mana floods, geyser recoil, and arcane surge burns.',
      passiveBonus: 'Hitting 2 or more targets with a Mana Wave refunds 20% of its Mana cost.',
      authoredSkill: {
        id: 'tidebreak_deluge',
        name: 'Tidebreak Deluge',
        ap: 1,
        mana: 26,
        range: 4,
        aoe: 2,
        targetType: 'tile',
        damageType: 'affinity',
        power: 1.95,
        effect: 'mana_wave',
        desc: 'Floods a wide 5x5 stretch of dungeon stone with raw Oceanus surf, hammering shields and sweeping formations off line.'
      }
    },
    domain: {
      name: 'High Tide of Oceanus',
      lawDesc: 'Blue tidewater surges ankle-deep across stone, flooding friendly conduits while swamping rival casts.',
      tileEffect: 'Surging Oceanus current amplifies AoE blasts and washes away dead air.',
      allyBuff: '+25% Affinity damage and +15 Mana regenerated per turn.',
      enemyDebuff: '-1 Movement against the tide and +20% hostile Mana cost.',
      perTurnDamage: 22,
      color: REALMS.source.color
    }
  },

  counter_weave: {
    id: 'counter_weave',
    name: 'Counter-Weave',
    realm: 'source',
    isHybrid: false,
    originPlane: 'Library of Knowledge',
    desc: 'Reads the seam of any live spell, ward, or runic lock and injects opposing current directly into its knot. Leaves raw sword muscle untouched while dismantling barriers and casters cleanly.',
    passive: {
      name: 'Archivist Eye',
      desc: 'Active barriers glow pale teal along their weak seams, granting +15% Magic Resistance and +20% bonus damage against shielded targets.',
      effectKey: 'counter_read'
    },
    projectionSkills: [
      {
        id: 'unravel_knot',
        name: 'Unravel Knot',
        ap: 1,
        mana: 10,
        range: 4,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.2,
        effect: 'dispel_ward',
        desc: 'Drives opposing current straight into an enemy’s ward seam, popping Shields and buffs before bruising the conduit underneath.'
      },
      {
        id: 'mirror_rebuttal',
        name: 'Mirror Rebuttal',
        ap: 1,
        mana: 12,
        range: 3,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.3,
        effect: 'chaotic_redirect',
        desc: 'Hooks an enemy’s loose spell-thread and snaps it back into their face, punishing casters and enchanted constructs.'
      }
    ],
    sovereign: {
      title: 'Censor of the Library',
      releaseCommand: 'Unpick the formula.',
      selfImmunity: 'Immune to spell reflection, runic discharge, and your own unraveling snaps.',
      passiveBonus: 'Stripping an enemy Shield or buff restores +12 Mana and leaves them taking +25% damage.',
      authoredSkill: {
        id: 'grand_unbinding',
        name: 'Grand Unbinding',
        ap: 1,
        mana: 23,
        range: 4,
        aoe: 1,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.85,
        effect: 'dispel_ward',
        desc: 'Unravels every active ward, enchantment, and adaptive carapace across a 3x3 zone in a single teal crack.'
      }
    },
    domain: {
      name: 'Reading Room of Unraveling',
      lawDesc: 'Every hostile spell-structure hangs exposed in sharp teal lines and snaps open on contact.',
      tileEffect: 'Crisp geometric teal seams strip active buffs inside the boundary.',
      allyBuff: '+30% Magic Resistance and automatic ward-strip on every hit.',
      enemyDebuff: 'Enemies lose active Shields and cannot maintain buffs inside the room.',
      perTurnDamage: 16,
      color: REALMS.source.color
    }
  },

  // =========================================================================
  // OVERVOID (NOTHINGNESS) — #78828c
  // =========================================================================
  void_touch: {
    id: 'void_touch',
    name: 'Void Touch',
    realm: 'overvoid',
    isHybrid: false,
    originPlane: 'OverVoid Core',
    desc: 'Extends quiet nothingness on direct contact. Sound drops dead, light bends around the hand, and touched armor or meat simply thins out of existence with zero smoke or ash. Overuse thins the wielder’s own edges.',
    passive: {
      name: 'Thinning Margin',
      desc: 'Sound muffles an inch from your fingertips; strikes pierce 20% Defense and leave cold grey gaps that slow healing.',
      effectKey: 'void_erosion'
    },
    projectionSkills: [
      {
        id: 'grey_contact',
        name: 'Grey Contact',
        ap: 1,
        mana: 10,
        range: 1,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.4,
        effect: 'void_erode',
        desc: 'Presses quiet grey absence onto hide or steel, erasing a clean palm-wide notch straight through armor and halting regen.'
      },
      {
        id: 'oblivion_scrape',
        name: 'Oblivion Scrape',
        ap: 1,
        mana: 14,
        range: 3,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.35,
        effect: 'void_erode',
        desc: 'Draws a narrow razor line of grey absence across 3 tiles, carving cleanly through shields and incorporeal targets.'
      }
    ],
    sovereign: {
      title: 'Edge of Absence',
      releaseCommand: 'Remove what stands here.',
      selfImmunity: 'Immune to self-fade erosion, void chill, and your own erasure edges.',
      passiveBonus: 'Void strikes ignore 50% Defense and hit phased or incorporeal enemies at full force.',
      authoredSkill: {
        id: 'oblivion_ray',
        name: 'Oblivion Ray',
        ap: 1,
        mana: 25,
        range: 4,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 2.15,
        effect: 'void_erode',
        desc: 'Projects a straight grey bar of complete removal across 4 tiles, leaving blank air where shield, bone, and scale stood.'
      }
    },
    domain: {
      name: 'Margin of Quiet Erasure',
      lawDesc: 'Footsteps make zero noise, color drains to flat ash grey, and exposed matter thins out of existence.',
      tileEffect: 'Cold grey absence erodes carapace, shields, and regenerative tissue.',
      allyBuff: 'All attacks pierce 40% Defense and strike phased targets.',
      enemyDebuff: '-25% Defense and zero HP regeneration inside the circle.',
      perTurnDamage: 24,
      color: REALMS.overvoid.color
    }
  },

  null_field: {
    id: 'null_field',
    name: 'Null Field',
    realm: 'overvoid',
    isHybrid: false,
    originPlane: 'OverVoid Core',
    desc: 'Drops a cold bubble of dead air where ambient mana refuses to travel. Spells collapse mid-breath, runes go dark, and affinities stall — including the wielder’s own until Sovereign command.',
    passive: {
      name: 'Dead Air Envelope',
      desc: 'Ambient mana thins around your coat, reducing incoming Affinity damage by 20% and crowding nearby casters.',
      effectKey: 'null_damping'
    },
    projectionSkills: [
      {
        id: 'hush_zone',
        name: 'Hush Zone',
        ap: 1,
        mana: 11,
        range: 3,
        aoe: 1,
        targetType: 'tile',
        damageType: 'affinity',
        power: 0.95,
        effect: 'null_zone',
        desc: 'Drops a 3x3 pocket of dead grey air that silences enemy spell casts, dims active wards, and jolts magical bodies.'
      },
      {
        id: 'starve_strike',
        name: 'Starve Strike',
        ap: 1,
        mana: 10,
        range: 2,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'physical',
        power: 1.3,
        effect: 'dispel_ward',
        desc: 'Drives cold steel wrapped in dead air into an enemy guard, dropping active Shields and punishing spell-reliant foes.'
      }
    ],
    sovereign: {
      title: 'Keeper of Dead Air',
      releaseCommand: 'Empty the room of magic.',
      selfImmunity: 'Immune to your own Null Field suppression and mana-dead zone penalties.',
      passiveBonus: 'Your own strikes and skills keep firing inside Null Zones while hostile magic starves cold.',
      authoredSkill: {
        id: 'null_ground_collapse',
        name: 'Null Ground Collapse',
        ap: 1,
        mana: 22,
        range: 3,
        aoe: 2,
        targetType: 'tile',
        damageType: 'affinity',
        power: 1.65,
        effect: 'null_zone',
        desc: 'Strips every trace of Oceanus current out of a 5x5 area, silencing hostile abilities and hitting arcane foes with withdrawal shock.'
      }
    },
    domain: {
      name: 'Expanse of Null Ground',
      lawDesc: 'Source laws stop cold at the grey border; enemy spells gutter dry while iron and muscle settle the room.',
      tileEffect: 'Dead grey air extinguishes ley vents, silk webs, and hostile casts.',
      allyBuff: '+35% Magic Resistance and +20% Physical Attack.',
      enemyDebuff: 'Silences enemy affinity skills and erodes Shields every turn.',
      perTurnDamage: 12,
      color: REALMS.overvoid.color
    }
  },

  ghost_walk: {
    id: 'ghost_walk',
    name: 'Ghost Walk',
    realm: 'overvoid',
    isHybrid: false,
    originPlane: 'Necropolis',
    desc: 'Steps briefly untethered between living flesh and the Necropolis, passing straight through pillars, closed iron, and swinging steel without impact. Cannot grip solid hilts while phased.',
    passive: {
      name: 'Untethered Footfall',
      desc: 'Your shadow lags a fraction of a heartbeat behind your boots, adding +15% Evasion and cutting trap or slag damage.',
      effectKey: 'necropolis_phase'
    },
    projectionSkills: [
      {
        id: 'hollow_phase',
        name: 'Hollow Phase',
        ap: 1,
        mana: 10,
        range: 4,
        aoe: 0,
        targetType: 'tile',
        damageType: 'utility',
        power: 0,
        effect: 'phase_step',
        desc: 'Turns locally absent for one breath, gliding straight through pillars, enemies, and slag onto any open tile within 4 spaces.'
      },
      {
        id: 'grave_chill_reach',
        name: 'Grave Chill Reach',
        ap: 1,
        mana: 12,
        range: 2,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.3,
        effect: 'void_erode',
        desc: 'Slides a half-phased hand straight past plate mail to chill ribs from inside, bypassing physical armor.'
      }
    ],
    sovereign: {
      title: 'Walker of the Crypt',
      releaseCommand: 'Step out of solid stone.',
      selfImmunity: 'Immune to wall-fusion misfires, floor hazards, and opportunity strikes while phased.',
      passiveBonus: 'Phase Step grants evasion against the next incoming strike and chills enemies passed through.',
      authoredSkill: {
        id: 'phantom_transit',
        name: 'Phantom Transit',
        ap: 1,
        mana: 23,
        range: 5,
        aoe: 1,
        targetType: 'tile',
        damageType: 'affinity',
        power: 1.8,
        effect: 'phase_step',
        desc: 'Glides untethered across 5 tiles straight through masonry and monsters, re-forming in a cold grey burst that chills every adjacent foe.'
      }
    },
    domain: {
      name: 'Gallery of the Necropolis',
      lawDesc: 'Pillars turn translucent grey to your stride while hostile blades drag slowly through cold tomb air.',
      tileEffect: 'Cold pale mist lets you pass through cover while slowing intruders.',
      allyBuff: '+30% Evasion, hazard immunity, and unrestricted phase movement.',
      enemyDebuff: '-1 Movement range and -20% Physical Attack accuracy.',
      perTurnDamage: 16,
      color: REALMS.overvoid.color
    }
  }
};

export const HYBRID_AFFINITIES = {
  // =========================================================================
  // 8 CANONICAL CROSS-REALM HYBRIDS
  // =========================================================================
  void_flame: {
    id: 'void_flame',
    name: 'Void Flame',
    realm: 'overvoid',
    secondaryRealm: 'abyss',
    isHybrid: true,
    originPlane: 'OverVoid / Abyss Overlap',
    desc: 'Soundless crimson-grey fire that burns existence itself instead of mere timber or flesh. Wounds stay blank hollows because erased tissue never grows back; recorded in fewer than twelve practitioners.',
    passive: {
      name: 'Ashless Cinder',
      desc: 'Silent grey embers ring black-red sparks off every strike, ignoring 25% Defense and halting target healing.',
      effectKey: 'void_flame_burn'
    },
    projectionSkills: [
      {
        id: 'unmaking_lick',
        name: 'Unmaking Lick',
        ap: 1,
        mana: 12,
        range: 4,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.45,
        effect: 'existential_burn',
        desc: 'Whips a silent crimson-grey flame tongue across 4 tiles, deleting armor plates and leaving Existential Burn that resists healing.'
      },
      {
        id: 'hollow_pyre',
        name: 'Hollow Pyre',
        ap: 1,
        mana: 16,
        range: 3,
        aoe: 1,
        targetType: 'tile',
        damageType: 'affinity',
        power: 1.35,
        effect: 'existential_burn',
        desc: 'Ignites a 3x3 stone patch with ashless fire that eats wards, oxygen, and active monster regeneration.'
      }
    ],
    sovereign: {
      title: 'Hearth of Erasure',
      releaseCommand: 'Burn what remains to nothing.',
      selfImmunity: 'Immune to your own Void Flame, slag heat, and erasure recoil.',
      passiveBonus: 'Existential Burns stack each turn, pierce 40% Defense, and resist single-realm suppression.',
      authoredSkill: {
        id: 'cinder_of_oblivion',
        name: 'Cinder of Oblivion',
        ap: 1,
        mana: 27,
        range: 4,
        aoe: 1,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 2.15,
        effect: 'existential_burn',
        desc: 'Authors a soundless crimson-grey furnace across a 3x3 zone, stripping Shields and erasing flesh clean out of the chamber.'
      }
    },
    domain: {
      name: 'Furnace Where Nothing Remains',
      lawDesc: 'Silent crimson-grey fire eats wards, healing, and granite alike, leaving flat hollows in the floor.',
      tileEffect: 'Ashless embers char open stone and shut down all regeneration.',
      allyBuff: '+30% Affinity damage and 40% Defense penetration.',
      enemyDebuff: 'Zero healing, -20% Defense, and severe Existential Burn.',
      perTurnDamage: 30,
      color: REALMS.overvoid.color
    }
  },

  chaos_seal: {
    id: 'chaos_seal',
    name: 'Chaos Seal',
    realm: 'chaotic_door',
    secondaryRealm: 'golden_plains',
    isHybrid: true,
    originPlane: 'Chaotic Door / Golden Plains Overlap',
    desc: 'Locks entropy and golden order into a single self-tightening shackle. Every violent lunge a bound target makes feeds fresh chaos into the seal, ratcheting the order-links tighter around bone.',
    passive: {
      name: 'Ratchet Lock',
      desc: 'Brass-and-rust rings snap tighter whenever bound or corroded foes attack, biting back with recoil damage.',
      effectKey: 'chaos_seal_tighten'
    },
    projectionSkills: [
      {
        id: 'ratchet_bind',
        name: 'Ratchet Bind',
        ap: 1,
        mana: 12,
        range: 4,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.3,
        effect: 'self_reinforce_bind',
        desc: 'Snaps jagged brass-rust rings over an enemy’s limbs; thrashing or striking cranks the lock tighter and punishes action.'
      },
      {
        id: 'fraying_decree',
        name: 'Fraying Decree',
        ap: 1,
        mana: 14,
        range: 3,
        aoe: 1,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.25,
        effect: 'corrode_def',
        desc: 'Stamps cracked order-runes over a 3x3 patch that flake enemy armor while choking movement.'
      }
    ],
    sovereign: {
      title: 'Jailer of the Paradox',
      releaseCommand: 'Struggle and tighten the lock.',
      selfImmunity: 'Immune to restraint recoil, chaos destabilization, and your own ratcheting seals.',
      passiveBonus: 'Self-reinforcing binds punish every hostile turn and resist single-realm dispels.',
      authoredSkill: {
        id: 'unbreakable_knot',
        name: 'Unbreakable Knot',
        ap: 1,
        mana: 25,
        range: 4,
        aoe: 1,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.95,
        effect: 'self_reinforce_bind',
        desc: 'Clamps interlocking entropy-order cages across a 3x3 area, pinning targets and crushing ribs whenever they struggle.'
      }
    },
    domain: {
      name: 'Cage of Answering Rust',
      lawDesc: 'Every frantic swing feeds straight into brass chains that cinch tighter around the striker.',
      tileEffect: 'Cracked gold-and-rust seals clamp enemy feet and deal recoil.',
      allyBuff: '+20% Defense and +20% damage against bound or corroded foes.',
      enemyDebuff: '-2 Movement, -20% Defense, and recoil on every attack.',
      perTurnDamage: 22,
      color: REALMS.chaotic_door.color
    }
  },

  light_void: {
    id: 'light_void',
    name: 'Light Void',
    realm: 'silver_core',
    secondaryRealm: 'overvoid',
    isHybrid: true,
    originPlane: 'Silver Core / OverVoid Overlap',
    desc: 'Stark white-grey light that deletes darkness-aligned matter instead of warming or illuminating it. Against Abyssal flesh, curses, and shadow constructs, the beam leaves clean blank space.',
    passive: {
      name: 'White Erasure',
      desc: 'Shadowless glare strips dark buffs on contact and deals +25% bonus damage to Abyssal and shadow creatures.',
      effectKey: 'light_void_purge'
    },
    projectionSkills: [
      {
        id: 'blank_flare',
        name: 'Blank Flare',
        ap: 1,
        mana: 12,
        range: 4,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.4,
        effect: 'erase_dark',
        desc: 'Fires a cold white-grey lance that deletes shadow shields outright and carves deep blanks into Abyss and OverVoid targets.'
      },
      {
        id: 'silent_purge',
        name: 'Silent Purge',
        ap: 1,
        mana: 14,
        range: 3,
        aoe: 1,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.25,
        effect: 'dispel_ward',
        desc: 'Sweeps a stark pale ring across a 3x3 zone, erasing curses, shadow pools, and enemy wards without heat or sound.'
      }
    ],
    sovereign: {
      title: 'Lantern of Unmaking',
      releaseCommand: 'Leave nothing dark standing.',
      selfImmunity: 'Immune to blinding glare, void chill, and Abyssal corruption.',
      passiveBonus: 'Deals +45% damage to Abyss, undead, and shadow foes; ignores incorporeal evasion.',
      authoredSkill: {
        id: 'absolute_whiteout',
        name: 'Absolute Whiteout',
        ap: 1,
        mana: 26,
        range: 4,
        aoe: 1,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 2.1,
        effect: 'erase_dark',
        desc: 'Turns a 3x3 square stark blank white for one beat, deleting hostile Shields and erasing dark entities cleanly.'
      }
    },
    domain: {
      name: 'Expanse of Blank Noon',
      lawDesc: 'Light falls without warmth or shadow, excising Abyssal flesh, curses, and dark constructs on touch.',
      tileEffect: 'Stark silver-grey glare erases shadow pools and hostile buffs.',
      allyBuff: 'Immunity to corruption/Dread and +25% damage vs Abyss/OverVoid.',
      enemyDebuff: 'Strips dark wards each turn and exposes incorporeal units.',
      perTurnDamage: 24,
      color: REALMS.silver_core.color
    }
  },

  gravebloom: {
    id: 'gravebloom',
    name: 'Gravebloom',
    realm: 'overvoid',
    secondaryRealm: 'silver_core',
    isHybrid: true,
    originPlane: 'Necropolis / Vitalis Overlap',
    desc: 'Forces stubborn pale flowers straight out of ground where matter was erased. Its restoration hits fiercest on deep wounds that should have finished the user off.',
    passive: {
      name: 'After-Death Root',
      desc: 'Pale stems split flagstones wherever void dust or blood lands, increasing healing power by +35% while below half HP.',
      effectKey: 'gravebloom_revive'
    },
    projectionSkills: [
      {
        id: 'unmade_petal_mend',
        name: 'Unmade Petal Mend',
        ap: 1,
        mana: 12,
        range: 0,
        aoe: 0,
        targetType: 'self',
        damageType: 'heal',
        power: 1.55,
        effect: 'heal_self',
        desc: 'Draws silver-white blossoms straight out of grey scars, knitting grave lacerations with heavier restoration near death.'
      },
      {
        id: 'ossuary_briar',
        name: 'Ossuary Briar',
        ap: 1,
        mana: 13,
        range: 3,
        aoe: 1,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.3,
        effect: 'void_erode',
        desc: 'Drives pale thorn-roots out of void-chilled floor cracks across a 3x3 cluster, eroding enemy armor and halting regen.'
      }
    ],
    sovereign: {
      title: 'Gardener of the Quiet Plot',
      releaseCommand: 'Bloom over the grave.',
      selfImmunity: 'Immune to necrosis, void erosion, and death-rot.',
      passiveBonus: 'Every enemy killed blooms a sudden surge that restores +15% Max HP and clears debuffs.',
      authoredSkill: {
        id: 'second_survival',
        name: 'Second Survival',
        ap: 1,
        mana: 25,
        range: 3,
        aoe: 1,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.95,
        effect: 'cleanse_burn',
        desc: 'Unmakes hostile tissue across a 3x3 ring and erupts white grave-flowers out of the gap, wounding enemies while purging ailments on yourself.'
      }
    },
    domain: {
      name: 'Orchard on Blank Stone',
      lawDesc: 'Where matter disappears, pale roots crack twice as thick; wounds taken answer with immediate silver growth.',
      tileEffect: 'Grey tiles split with pale roots that mend the anchor and erode foes.',
      allyBuff: 'Restores +20 HP per turn (doubled below 50% HP) and resists erasure.',
      enemyDebuff: '-20% Defense and blocked regeneration inside the roots.',
      perTurnDamage: 18,
      color: REALMS.overvoid.color
    }
  },

  iron_verdict: {
    id: 'iron_verdict',
    name: 'Iron Verdict',
    realm: 'golden_plains',
    secondaryRealm: 'abyss',
    isHybrid: true,
    originPlane: 'Arbiter / Hell Overlap',
    desc: 'Delivers lawful judgment with the execution blade already inside the sentence. Charge, guilt, and iron blow land in the exact same breath, leaving zero room for appeal or retreat.',
    passive: {
      name: 'Simultaneous Sentence',
      desc: 'Wounded enemies carry a glowing iron brand across the sternum, taking +20% bonus damage below half HP.',
      effectKey: 'iron_verdict_exec'
    },
    projectionSkills: [
      {
        id: 'branded_gavel',
        name: 'Branded Gavel',
        ap: 1,
        mana: 12,
        range: 3,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.35,
        effect: 'execute_verdict',
        desc: 'Drives a hot red-gold iron verdict straight into an enemy’s ribs, dealing heavily amplified execution damage to wounded prey.'
      },
      {
        id: 'hell_hook_shackle',
        name: 'Hell-Hook Shackle',
        ap: 1,
        mana: 13,
        range: 3,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'physical',
        power: 1.25,
        effect: 'root_1',
        desc: 'Snaps barbed brass-iron chains over a target’s boots, locking them to the stone tile for 1 turn.'
      }
    ],
    sovereign: {
      title: 'Executioner of the Bench',
      releaseCommand: 'Sentence and strike as one.',
      selfImmunity: 'Immune to oath-penalty backlash, Dread, and root restraints.',
      passiveBonus: 'Execute Verdict deals +50% damage below 40% enemy HP, and executions refund +12 Mana.',
      authoredSkill: {
        id: 'final_sentence',
        name: 'Final Sentence',
        ap: 1,
        mana: 26,
        range: 4,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 2.2,
        effect: 'execute_verdict',
        desc: 'Pronounces charge and execution in a single breath as a red-gold iron drop splits shields to finish wounded targets.'
      }
    },
    domain: {
      name: 'Scaffold of Iron Law',
      lawDesc: 'Trial and beheading share the same heartbeat; every wounded intruder wears a hot iron brand that deepens cuts.',
      tileEffect: 'Hot brass-iron plates sear wounded enemies and punish flight.',
      allyBuff: '+25% Execute damage against enemies below 60% HP.',
      enemyDebuff: '-20% Defense and -1 Movement for every wounded enemy.',
      perTurnDamage: 24,
      color: REALMS.golden_plains.color
    }
  },

  riftglass: {
    id: 'riftglass',
    name: 'Riftglass',
    realm: 'chaotic_door',
    secondaryRealm: 'source',
    isHybrid: true,
    originPlane: 'Chaotic Door / Source Overlap',
    desc: 'Bends active spellwork sideways through jagged amber-teal panes instead of snapping it cleanly. Wards deflect straight into bystanders and enemy bolts exit at sharp unintended angles.',
    passive: {
      name: 'Refracted Conduit',
      desc: 'Floating glass-sharp panes hover off your sleeves, bending incoming Affinity attacks for -15% damage and spraying counter shards.',
      effectKey: 'riftglass_bend'
    },
    projectionSkills: [
      {
        id: 'prism_deflection',
        name: 'Prism Deflection',
        ap: 1,
        mana: 11,
        range: 4,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.35,
        effect: 'chaotic_redirect',
        desc: 'Snaps a jagged pane of riftglass across a target’s chest, bending active wards and spells sideways back into their ribs.'
      },
      {
        id: 'shattered_current',
        name: 'Shattered Current',
        ap: 1,
        mana: 14,
        range: 4,
        aoe: 1,
        targetType: 'tile',
        damageType: 'affinity',
        power: 1.3,
        effect: 'mana_wave',
        desc: 'Fires an Oceanus lance through a chaotic glass fracture, showering a 3x3 area in hot teal-amber splinters.'
      }
    ],
    sovereign: {
      title: 'Cutter of Bent Spells',
      releaseCommand: 'Break the line of cast.',
      selfImmunity: 'Immune to spell misfires, chaotic mana backlash, and refracted shards.',
      passiveBonus: 'Bends 30% of incoming Affinity damage back onto attackers and scrambles hostile buffs.',
      authoredSkill: {
        id: 'kaleidoscope_rupture',
        name: 'Kaleidoscope Rupture',
        ap: 1,
        mana: 25,
        range: 4,
        aoe: 1,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 2.0,
        effect: 'chaotic_redirect',
        desc: 'Surrounds a 3x3 cluster in spinning panes of bent mana, shearing wards and ricocheting sharp spell-shards between targets.'
      }
    },
    domain: {
      name: 'Hall of Bent Spells',
      lawDesc: 'Every straight bolt refracts forty degrees off line; hostile wards turn inward and burst into sharp teal splinters.',
      tileEffect: 'Spinning amber-teal shards refract hostile magic and shred Shields.',
      allyBuff: '+25% Affinity damage and 30% incoming spell reflection.',
      enemyDebuff: 'Hostile wards misfire and enemy casts cost +25% Mana.',
      perTurnDamage: 22,
      color: REALMS.chaotic_door.color
    }
  },

  hearthlight: {
    id: 'hearthlight',
    name: 'Hearthlight',
    realm: 'white_hot_room',
    secondaryRealm: 'golden_plains',
    isHybrid: true,
    originPlane: 'Emotion / Bastion Overlap',
    desc: 'Locks shared resolve into warm ivory-gold steadiness across a room. Hands stop shaking, panic drops flat, and defensive lines hold iron-firm for as long as the anchor keeps breathing.',
    passive: {
      name: 'Anchored Nerve',
      desc: 'Warm ivory-gold steadiness quiets pulse and grip, granting total immunity to Dread and +10% Defense while Shield holds.',
      effectKey: 'hearthlight_anchor'
    },
    projectionSkills: [
      {
        id: 'steady_hearth',
        name: 'Steady Hearth',
        ap: 1,
        mana: 11,
        range: 0,
        aoe: 0,
        targetType: 'self',
        damageType: 'utility',
        power: 1.35,
        effect: 'shield_self',
        desc: 'Plants a warm ivory-gold anchor under your boots, stacking heavy Shield and clearing panic, stun, or weaken.'
      },
      {
        id: 'resolve_pulse',
        name: 'Resolve Pulse',
        ap: 1,
        mana: 13,
        range: 3,
        aoe: 1,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.25,
        effect: 'stun_1',
        desc: 'Drives a clean ivory-gold ring outward across a 3x3 patch, buckling enemy stances and stunning targets for 1 turn.'
      }
    ],
    sovereign: {
      title: 'Anchor of the Watchfire',
      releaseCommand: 'Hold nerve and ground.',
      selfImmunity: 'Immune to Dread, stun, confusion, and psychic stagger.',
      passiveBonus: 'While your Shield stands, gain +20% Attack and +10 Mana regeneration per turn.',
      authoredSkill: {
        id: 'unbroken_watchfire',
        name: 'Unbroken Watchfire',
        ap: 1,
        mana: 24,
        range: 3,
        aoe: 1,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.85,
        effect: 'shield_self',
        desc: 'Drives a blazing white-gold shockwave through a 3x3 hostile cluster while locking massive Shield straight onto your frame.'
      }
    },
    domain: {
      name: 'Keep of Steady Breath',
      lawDesc: 'Warm white-gold lantern light nails nerve to bone; panic stops at the door while intruders stagger.',
      tileEffect: 'Warm ivory-gold hearth lines restore Shield and block Nightmare mist.',
      allyBuff: '+22 Shield per turn, +20% Defense, and full fear/stun immunity.',
      enemyDebuff: '-20% Attack damage and heightened stun vulnerability.',
      perTurnDamage: 14,
      color: REALMS.white_hot_room.color
    }
  },

  fallen_seraph: {
    id: 'fallen_seraph',
    name: 'Fallen Seraph',
    realm: 'silver_core',
    secondaryRealm: 'abyss',
    isHybrid: true,
    originPlane: 'Heaven / Hell Overlap',
    desc: 'Unfolds razor wings of black-rimmed silver fire and delivers a brutal healing craft that hurts. Burns disease out of veins, curses out of bone, and rot out of dungeons while flesh screams through cautery.',
    passive: {
      name: 'Black-Feather Cautery',
      desc: 'Soot-edged silver sparks drift off your shoulders, searing curses out of targets while cauterizing +6 HP on Cleanse strikes.',
      effectKey: 'seraph_cautery'
    },
    projectionSkills: [
      {
        id: 'cautery_mercy',
        name: 'Cautery Mercy',
        ap: 1,
        mana: 12,
        range: 3,
        aoe: 0,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.4,
        effect: 'cleanse_burn',
        desc: 'Lashes a target with black-rimmed silver flame that scorches flesh while burning poison or debuffs off yourself in sharp cautery.'
      },
      {
        id: 'charred_pinions',
        name: 'Charred Pinions',
        ap: 1,
        mana: 14,
        range: 4,
        aoe: 1,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 1.3,
        effect: 'hellfire_burn',
        desc: 'Shears blazing black-silver feather blades across a 3x3 cluster, slicing hide and leaving stubborn Hellfire burn.'
      }
    ],
    sovereign: {
      title: 'Seraph of the Scorched Wing',
      releaseCommand: 'Burn the sickness clean.',
      selfImmunity: 'Immune to your own black-silver fire, cautery pain-shock, and curse rot.',
      passiveBonus: 'Cleanse Burn casts heal you for 15% of damage dealt and strip enemy buffs.',
      authoredSkill: {
        id: 'descent_of_black_wings',
        name: 'Descent of Black Wings',
        ap: 1,
        mana: 26,
        range: 4,
        aoe: 1,
        targetType: 'enemy',
        damageType: 'affinity',
        power: 2.1,
        effect: 'cleanse_burn',
        desc: 'Sweeps black-silver pinions through a 3x3 zone in scorching mercy, purging every status ailment on yourself while incinerating foes.'
      }
    },
    domain: {
      name: 'Altar of Burning Mercy',
      lawDesc: 'Black-edged silver feathers rain over the flagstones, searing the anchor’s wounds shut while roasting curses and meat alike.',
      tileEffect: 'Ash-white embers scorch enemies each turn while burning toxins out of the anchor.',
      allyBuff: 'Cleanses debuffs each turn and restores +14 HP via cautery.',
      enemyDebuff: 'Stacks Hellfire burn and strips active wards.',
      perTurnDamage: 26,
      color: REALMS.silver_core.color
    }
  }
};

export const ALL_AFFINITIES = {
  ...AFFINITIES,
  ...HYBRID_AFFINITIES
};

export function getAffinity(id) {
  return ALL_AFFINITIES[id] || null;
}

export function getAffinitiesByRealm(realmId, includeHybrids = false) {
  if (includeHybrids) {
    return Object.values(ALL_AFFINITIES).filter(
      a => a.realm === realmId || a.secondaryRealm === realmId
    );
  }
  return Object.values(AFFINITIES).filter(a => a.realm === realmId);
}
