export const DUNGEON_ORDER = [
  'sunken_cistern',
  'greywood_rootcrypt',
  'brennmark_vault',
  'emberhold_foundry',
  'ashfields_rift',
  'maw_below_aerith'
];

export const DUNGEONS = {
  sunken_cistern: {
    id: 'sunken_cistern',
    name: 'Sunken Cistern',
    grade: 'Stone',
    aspect: 'Neutral / Water',
    realm: 'source',
    recommendedRank: 'F–D',
    minRankIndex: 0,
    totalCanonFloors: 6,
    surveySteps: 3,
    flags: [],
    location: 'Aethelburg Lower Aqueduct',
    terrainTheme: {
      waterCount: 6,
      pillarCount: 4,
      leyVentCount: 2,
      voidDeadCount: 0,
      slagCount: 0,
      shadowCount: 2,
      webCount: 1
    },
    encounterPools: [
      ['ashrat', 'ashrat'],
      ['ashrat', 'grave_walker'],
      ['grave_walker', 'mirewalker'],
      ['ashrat', 'hollow_hound'],
      ['mirewalker', 'ashrat']
    ],
    subchamberPools: [
      ['greyback_boar', 'ashrat'],
      ['hollow_hound', 'hollow_hound'],
      ['mirewalker', 'grave_walker', 'ashrat']
    ],
    bossPool: [
      ['greyback_boar', 'ashrat'],
      ['hollow_hound_alpha', 'ashrat']
    ],
    coreGuardianPool: [
      ['hollow_hound_alpha', 'hollow_hound', 'grave_walker'],
      ['hollow_hound_alpha', 'mirewalker', 'ashrat']
    ],
    clearBountyCopper: 3500,
    coreItem: {
      id: 'core_sunken_cistern',
      name: 'Cistern Stone Core',
      kind: 'core',
      grade: 'normal',
      volumeM3: 2,
      valueCopper: 65000,
      nethricBonusCopper: 30000,
      valdenmoorBonusCopper: 0,
      greedMarketCopper: 85000
    },
    description:
      'Six flooded maintenance levels beneath Aethelburg’s lower aqueduct. Municipal clearance crews rotate through monthly to keep Ashrat colonies and Hollow Hound packs from breaching the city’s drainage grates.',
    divisionNotes:
      'Last surveyed 851 AG; floor geometry stable. Ankle-deep drainage channels slow clumsy footing and feed two leaking Oceanus ley vents. Watch for Hollow Hound Alphas on the lowest basin—their pack aura taxes active mana channels by +25% until silenced.'
  },

  greywood_rootcrypt: {
    id: 'greywood_rootcrypt',
    name: 'Greywood Rootcrypt',
    grade: 'Iron',
    aspect: 'Corrupted Nature / Earth',
    realm: 'silver_core',
    recommendedRank: 'D–C',
    minRankIndex: 1,
    totalCanonFloors: 14,
    surveySteps: 4,
    flags: ['[HIGH VARIANCE]'],
    location: 'Greywood Understory',
    terrainTheme: {
      waterCount: 3,
      pillarCount: 5,
      leyVentCount: 2,
      voidDeadCount: 0,
      slagCount: 0,
      shadowCount: 2,
      webCount: 4
    },
    encounterPools: [
      ['thornvine_creeper', 'razorwing_shrike'],
      ['thornvine_creeper', 'thornvine_creeper'],
      ['razorwing_shrike', 'blood_mantis'],
      ['thornback_ravager', 'razorwing_shrike'],
      ['siege_beetle', 'thornvine_creeper']
    ],
    subchamberPools: [
      ['thornback_ravager', 'blood_mantis'],
      ['siege_beetle', 'razorwing_shrike', 'thornvine_creeper'],
      ['blood_mantis', 'blood_mantis']
    ],
    bossPool: [
      ['stoneback_drake', 'thornvine_creeper'],
      ['siege_beetle', 'thornback_ravager']
    ],
    coreGuardianPool: [
      ['stoneback_drake', 'blood_mantis', 'thornvine_creeper'],
      ['stoneback_drake', 'siege_beetle']
    ],
    clearBountyCopper: 28000,
    coreItem: {
      id: 'core_greywood_rootcrypt',
      name: 'Rootcrypt Iron Core',
      kind: 'core',
      grade: 'superior',
      volumeM3: 4,
      valueCopper: 160000,
      nethricBonusCopper: 80000,
      valdenmoorBonusCopper: 0,
      greedMarketCopper: 210000
    },
    description:
      'Fourteen tangled root-vaults bored beneath old-growth Greywood timber. Corrupted Vitalis sap thickens the air, driving living boughs to shift corridors between runs and anchoring dense briar traps across sightlines.',
    divisionNotes:
      '[HIGH VARIANCE] Discrepancy reports exceed 28% between consecutive contracts; living root walls seal old stairwells and open unmapped caches overnight. Bring cutting or heat tools for briar webs and avoid pinning yourself against pillars when Siege Beetles or Stoneback Drakes charge.'
  },

  brennmark_vault: {
    id: 'brennmark_vault',
    name: 'Brennmark Vault',
    grade: 'Silver',
    aspect: 'Void / Shadow',
    realm: 'overvoid',
    recommendedRank: 'C–B',
    minRankIndex: 2,
    totalCanonFloors: 30,
    surveySteps: 4,
    flags: ['[SURVEY LOSS]'],
    location: 'Brennmark Reaches',
    terrainTheme: {
      waterCount: 2,
      pillarCount: 4,
      leyVentCount: 1,
      voidDeadCount: 4,
      slagCount: 0,
      shadowCount: 5,
      webCount: 0
    },
    encounterPools: [
      ['voidling_swarm', 'ashwalker_wretch'],
      ['mirror_wraith', 'voidling_swarm'],
      ['ashwalker_wretch', 'specter_knight'],
      ['mirror_wraith', 'ashwalker_wretch'],
      ['voidling_swarm', 'mana_storm_elemental']
    ],
    subchamberPools: [
      ['specter_knight', 'mirror_wraith'],
      ['pale_synod_node', 'pale_synod_node'],
      ['mana_storm_elemental', 'voidling_swarm', 'ashwalker_wretch']
    ],
    bossPool: [
      ['lachrymal_herald', 'mirror_wraith'],
      ['specter_knight', 'pale_synod_node', 'pale_synod_node']
    ],
    coreGuardianPool: [
      ['lachrymal_herald', 'pale_synod_node', 'pale_synod_node'],
      ['lachrymal_herald', 'specter_knight', 'voidling_swarm']
    ],
    clearBountyCopper: 140000,
    coreItem: {
      id: 'core_brennmark_vault',
      name: 'Brennmark Silver Core',
      kind: 'core',
      grade: 'exceptional',
      volumeM3: 6,
      valueCopper: 650000,
      nethricBonusCopper: 300000,
      valdenmoorBonusCopper: 220000,
      greedMarketCopper: 880000
    },
    description:
      'Thirty sunken burial vaults cut into the slate ridges of the Brennmark Reaches. Sound thins into cold OverVoid pockets where ambient mana starves, incorporeal wardens drift through masonry, and Pale Synod clusters share lethal resonance.',
    divisionNotes:
      '[SURVEY LOSS] The Brennmark Survey of 847 AG did not return after a partially culled Pale Synod concentrated its output into a lone survivor. Never leave a Synod node standing alone, avoid crude steel against Mirror Wraiths, and do not linger inside grey Void-dead tiles. Lower flooded annex remains Restricted pending Guild review.'
  },

  emberhold_foundry: {
    id: 'emberhold_foundry',
    name: 'Emberhold Foundry',
    grade: 'Gold',
    aspect: 'Fire / Metal',
    realm: 'abyss',
    recommendedRank: 'B–A',
    minRankIndex: 3,
    totalCanonFloors: 50,
    surveySteps: 5,
    flags: ['[HIGH VARIANCE]'],
    location: 'Emberhold Caldera Rim',
    terrainTheme: {
      waterCount: 0,
      pillarCount: 4,
      leyVentCount: 3,
      voidDeadCount: 0,
      slagCount: 6,
      shadowCount: 1,
      webCount: 3
    },
    encounterPools: [
      ['emberclaw_matriarch', 'chain_widow'],
      ['chain_widow', 'chain_widow'],
      ['emberclaw_matriarch', 'vorrkai'],
      ['thornspine_hydra', 'chain_widow'],
      ['vorrkai', 'vorrkai']
    ],
    subchamberPools: [
      ['thornspine_hydra', 'emberclaw_matriarch'],
      ['vorrkai', 'chain_widow', 'emberclaw_matriarch'],
      ['thornmaw_sovereign', 'chain_widow']
    ],
    bossPool: [
      ['cinder_warden', 'emberclaw_matriarch'],
      ['thornmaw_sovereign', 'vorrkai']
    ],
    coreGuardianPool: [
      ['cinder_warden', 'thornspine_hydra'],
      ['cinder_warden', 'thornmaw_sovereign']
    ],
    clearBountyCopper: 750000,
    coreItem: {
      id: 'core_emberhold_foundry',
      name: 'Foundry Gold Core',
      kind: 'core',
      grade: 'masterwork',
      volumeM3: 14,
      valueCopper: 3200000,
      nethricBonusCopper: 1500000,
      valdenmoorBonusCopper: 1200000,
      greedMarketCopper: 4500000
    },
    description:
      'Fifty volcanic smelt-chambers bored beneath the caldera rim outside tiefling Emberhold. Slag channels glow underfoot, iron-silk Chain Widow snares span the gantries, and magma-fed ley vents push every apex predator toward violent evolution.',
    divisionNotes:
      '[HIGH VARIANCE] Caldera tremors collapse foundry chutes and expose partial-core scars with evidence of older, unlogged engagements. Cauterize Thornspine Hydra stumps with fire or Void damage, rotate damage vectors against Vorrkai adaptive carapaces, and expect Cinder Wardens to lay molten slag behind every stride.'
  },

  ashfields_rift: {
    id: 'ashfields_rift',
    name: 'Ashfields Rift',
    grade: 'Black',
    aspect: 'Void / Fire',
    realm: 'chaotic_door',
    recommendedRank: 'A–S',
    minRankIndex: 4,
    totalCanonFloors: 80,
    surveySteps: 5,
    flags: ['[SURVEY LOSS]'],
    location: 'Ashfields Rift-Scar',
    terrainTheme: {
      waterCount: 0,
      pillarCount: 3,
      leyVentCount: 2,
      voidDeadCount: 5,
      slagCount: 5,
      shadowCount: 2,
      webCount: 0
    },
    encounterPools: [
      ['voidjaw', 'ashscourge'],
      ['ashscourge', 'ashscourge'],
      ['voidjaw', 'archive_construct'],
      ['archive_construct', 'ashscourge']
    ],
    subchamberPools: [
      ['archive_construct', 'archive_construct'],
      ['voidjaw', 'nullmaw'],
      ['ashscourge', 'voidjaw', 'archive_construct']
    ],
    bossPool: [
      ['lich_ascendant', 'archive_construct'],
      ['nullmaw', 'ashscourge']
    ],
    coreGuardianPool: [
      ['lich_ascendant', 'nullmaw'],
      ['nullmaw', 'voidjaw', 'ashscourge']
    ],
    clearBountyCopper: 4800000,
    coreItem: {
      id: 'core_ashfields_rift',
      name: 'Rift-Scar Black Core',
      kind: 'core',
      grade: 'exquisite',
      volumeM3: 35,
      valueCopper: 18000000,
      nethricBonusCopper: 9000000,
      valdenmoorBonusCopper: 7500000,
      greedMarketCopper: 26000000
    },
    description:
      'An eighty-floor wound torn into a high-volatility Blighted Zone where fire-aspected apex predators hybridize with Void saturation. Deep strata generate Echo Floors that replicate upper chambers down to the scorch marks on the stone.',
    divisionNotes:
      '[SURVEY LOSS] Both A-rank telemetry teams sent past Floor 60 were lost when Nullmaw null-spheres collapsed their defensive wards mid-descent. Track Voidjaw phase timing before committing burst skills, crack Archive Constructs through simultaneous angles, and prepare for Domain-tier pressure from Lich Ascendants.'
  },

  maw_below_aerith: {
    id: 'maw_below_aerith',
    name: 'The Maw Below Ærith',
    grade: 'Obsidian',
    aspect: 'Abyss / OverVoid',
    realm: 'overvoid',
    recommendedRank: 'S–S+',
    minRankIndex: 5,
    totalCanonFloors: 108,
    surveySteps: 6,
    flags: ['[HIGH VARIANCE]', '[SURVEY LOSS]'],
    location: 'Subsurface Deep Connection',
    terrainTheme: {
      waterCount: 0,
      pillarCount: 4,
      leyVentCount: 2,
      voidDeadCount: 6,
      slagCount: 3,
      shadowCount: 4,
      webCount: 0
    },
    encounterPools: [
      ['nullmaw', 'lich_ascendant'],
      ['seamed_king', 'nullmaw'],
      ['lich_ascendant', 'lich_ascendant'],
      ['seamed_king', 'lich_ascendant']
    ],
    subchamberPools: [
      ['obsidian_sovereign', 'nullmaw'],
      ['seamed_king', 'seamed_king'],
      ['pale_sovereign', 'lich_ascendant']
    ],
    bossPool: [
      ['obsidian_sovereign', 'seamed_king'],
      ['pale_sovereign', 'nullmaw']
    ],
    coreGuardianPool: [
      ['obsidian_sovereign', 'pale_sovereign'],
      ['pale_sovereign', 'seamed_king', 'nullmaw']
    ],
    clearBountyCopper: 32000000,
    coreItem: {
      id: 'core_maw_below_aerith',
      name: 'Subsurface Obsidian Core',
      kind: 'core',
      grade: 'perfect',
      volumeM3: 90,
      valueCopper: 110000000,
      nethricBonusCopper: 55000000,
      valdenmoorBonusCopper: 45000000,
      greedMarketCopper: 160000000
    },
    description:
      'One of only three confirmed Obsidian-grade entries in the Guild registry—and the only known breach straight into the deliberate subsurface passage network connecting Ærith’s deeper architecture. One hundred and eight logged strata descend into silent Abyssal-OverVoid pressure where Sovereign laws grind directly against each other.',
    divisionNotes:
      '[HIGH VARIANCE] [SURVEY LOSS] Neither systematic expedition into the subsurface connection passages returned. Floors reconfigure faster than maps dry, and every guardian below Floor 90 enforces lethal Domain-scale suppression. Do not enter without Domain mastery, intact Conduit Integrity, and a High- or Peak-Grade Storage Ring if attempting core extraction.'
  }
};

export const PUZZLE_ENCOUNTERS = [
  {
    id: 'mana_sequence_lock',
    title: 'Mana-Sequence Bulkhead',
    desc: 'A pre-Collapse stone bulkhead seals the side gallery behind four recessed Oceanus quartz channels pulsing in a staggered cadence. Mis-timed input vents backlash straight down the caster’s conduit.',
    options: [
      {
        id: 'match_source_cadence',
        label: 'Match the Oceanus cadence (Source)',
        reqRealm: 'source',
        outcomeType: 'clean',
        manaCost: 8,
        rewardCopper: 2200,
        rewardXp: 35,
        rewardItemId: 'mana_elixir',
        resultText:
          'You feed four clipped Source pulses into the quartz channels in exact rhythm. Each bar drops into its socket with a wet metallic click, exposing an untouched supply niche.'
      },
      {
        id: 'artificer_ground_pins',
        label: 'Shim the primer pins (Artificer)',
        reqJob: 'artificer',
        outcomeType: 'clean',
        rewardCopper: 2600,
        rewardXp: 30,
        rewardItemId: 'rune_ward',
        resultText:
          'You wedge copper grounding shims across the primer housing to bleed off the backlash loop, tripping the mechanical deadbolt without spending a drop of mana.'
      },
      {
        id: 'overload_tumblers',
        label: 'Overload the fourth quartz channel',
        outcomeType: 'costly',
        hpCost: 10,
        manaCost: 18,
        rewardCopper: 1200,
        rewardXp: 25,
        resultText:
          'You force raw charge into the final channel until the quartz cracks lengthwise. Feedback numbs your forearm, but the deadbolts shear open and yield loose coin from the recess.'
      }
    ]
  },
  {
    id: 'cracked_void_wall',
    title: 'Cracked Void Space Wall',
    desc: 'A hair-thin mortar fracture runs floor to ceiling along an unmarked corridor wall. Cold, dry dead-air leaks through—Cartographic Division maps show solid bedrock behind this stretch.',
    options: [
      {
        id: 'cartographer_keystone',
        label: 'Read the load fracture and pry clean (Cartographer)',
        reqJob: 'cartographer',
        outcomeType: 'clean',
        rewardCopper: 3400,
        rewardXp: 40,
        rewardItemId: 'conduit_salve',
        resultText:
          'You trace the hidden load-bearing lintel by touch and lever a single wedge-block free. The Void Space opens cleanly onto an unlooted survey satchel and conduit salve.'
      },
      {
        id: 'chaos_fault_fold',
        label: 'Propagate the fracture outward (Chaotic Door)',
        reqRealm: 'chaotic_door',
        outcomeType: 'clean',
        manaCost: 10,
        rewardCopper: 3000,
        rewardXp: 38,
        rewardItemId: 'void_residue',
        resultText:
          'A pinched Chaotic Door tremor runs cleanly down the mortar seam, folding the masonry away from the ceiling beam so you collect the sealed Void vials untouched.'
      },
      {
        id: 'perception_draft',
        label: 'Trace the cold draft past the false lintel (40m+ Perception)',
        minPerception: 40,
        outcomeType: 'clean',
        rewardCopper: 2800,
        rewardXp: 35,
        rewardItemId: 'void_residue',
        resultText:
          'Your perception maps the hollow pocket behind the masonry before you lift a stone, letting you slip through a narrow crawl-gap into the hidden cache.'
      },
      {
        id: 'shoulder_breach',
        label: 'Smash through the cracked masonry',
        outcomeType: 'risky',
        hpCost: 16,
        rewardCopper: 1800,
        rewardXp: 25,
        rewardItemId: 'vitality_draught',
        resultText:
          'You drive through the weakened stone as a slab shears off the upper lintel and clips your shoulder. Dust clears over a dead contractor’s pouch and a sealed draught.'
      }
    ]
  },
  {
    id: 'nethric_hoist',
    title: 'Nethric Counterweight Hoist',
    desc: 'An abandoned Nethric engineering gantry overhangs a flooded shaft. A seized brass mana-brake holds a watertight salvage crate suspended on corroded iron chains above the black water.',
    options: [
      {
        id: 'soldier_brake_haul',
        label: 'Brace the stanchion and haul free (Soldier)',
        reqJob: 'soldier',
        outcomeType: 'clean',
        rewardCopper: 3000,
        rewardXp: 35,
        rewardItemId: 'rune_hellfire',
        resultText:
          'You plant your boots against the iron baseplate and wrench the counterweight arm past its rust ridge. The crate swings cleanly onto the deck with an etched Ignis rune inside.'
      },
      {
        id: 'order_gear_lock',
        label: 'Enforce gear symmetry across the teeth (Golden Plains)',
        reqRealm: 'golden_plains',
        outcomeType: 'clean',
        manaCost: 10,
        rewardCopper: 3200,
        rewardXp: 35,
        rewardItemId: 'rune_ward',
        resultText:
          'Golden Plains tension binds the stripped gear-teeth into crisp mechanical alignment, reeling the salvage crate straight to hand without a single snapped link.'
      },
      {
        id: 'cut_guide_wire',
        label: 'Sever the jammed guide wire and catch the swing',
        outcomeType: 'costly',
        hpCost: 14,
        rewardCopper: 1800,
        rewardXp: 25,
        rewardItemId: 'mana_elixir',
        resultText:
          'You shear the rusted tension wire and take the crate’s full corner against your ribs as it swings into the ledge. Bruised, you pry the lid and salvage the intact elixir.'
      }
    ]
  },
  {
    id: 'corrupted_ley_basin',
    title: 'Corrupted Ley Basin',
    desc: 'A carved stone basin collects seepage from a fractured aquifer vein. Dark necrotic silt fouls the water into a sluggish gray slurry that bleeds cold static across the floor.',
    options: [
      {
        id: 'silver_core_purge',
        label: 'Flush the sediment with radiant current (Silver Core)',
        reqRealm: 'silver_core',
        outcomeType: 'clean',
        manaCost: 10,
        rewardCopper: 2600,
        rewardXp: 40,
        rewardItemId: 'vitality_draught',
        resultText:
          'Cold silver light boils the dark sediment to pale steam. The cleared basin settles into crisp Vitalis clarity, leaving clean coin and a condensed mend draught along the rim.'
      },
      {
        id: 'alchemist_siphon',
        label: 'Siphon and precipitate the reagent layer (Alchemist)',
        reqJob: 'alchemist',
        outcomeType: 'clean',
        rewardCopper: 3000,
        rewardXp: 35,
        rewardItemId: 'conduit_salve',
        resultText:
          'You skim the upper layer through glass tubing and drop chalk salts to bind the toxins, bottling a usable Conduit Stabilizer Salve before the basin refills.'
      },
      {
        id: 'raw_rim_siphon',
        label: 'Draw raw mana straight off the basin rim',
        outcomeType: 'risky',
        hpCost: 12,
        manaCost: 6,
        rewardCopper: 1500,
        rewardXp: 30,
        rewardItemId: 'crystal_antler',
        resultText:
          'Gritty static scrapes through your channels as you pull charge directly from the fouled water, yet the surge loosens a calcified crystal tine wedged under the drain.'
      }
    ]
  },
  {
    id: 'echo_mirror_door',
    title: 'Echo Floor Mirror Door',
    desc: 'An architectural duplicate of an upper chamber threshold stands blocked by black silvered glass. Your reflection tracks every stance a half-second slow, poised to mirror any blow back.',
    options: [
      {
        id: 'psionic_desync',
        label: 'Break the copied cadence (White Hot Room)',
        reqRealm: 'white_hot_room',
        outcomeType: 'clean',
        manaCost: 10,
        rewardCopper: 3600,
        rewardXp: 45,
        rewardItemId: 'ectoplasmic_membrane',
        resultText:
          'You project a clean temporal offset across the glass. Your reflection stalls mid-step, the mirror folds inward like dark water, and a resonant membrane drops to the tile.'
      },
      {
        id: 'counter_weave_hinge',
        label: 'Unravel the Echo hinge seam (Counter-Weave)',
        reqAffinity: 'counter_weave',
        outcomeType: 'clean',
        manaCost: 8,
        rewardCopper: 4200,
        rewardXp: 45,
        rewardItemId: 'rune_unbinding',
        resultText:
          'Your Counter-Weave slips straight along the anchor weave behind the silvering. The Echo glass dissolves into grey mist, uncovering a prepared Dispel Rune on the pedestal.'
      },
      {
        id: 'perception_lag_step',
        label: 'Step inside the half-second lag (60m+ Perception)',
        minPerception: 60,
        outcomeType: 'clean',
        rewardCopper: 3000,
        rewardXp: 35,
        rewardItemId: 'mana_elixir',
        resultText:
          'You clock the exact reflection delay and cross the threshold between frames before the surface can harden, lifting the relay stash off the far bench.'
      },
      {
        id: 'shatter_mirror_pane',
        label: 'Smash through the silvered pane',
        outcomeType: 'risky',
        hpCost: 18,
        manaCost: 10,
        rewardCopper: 2400,
        rewardXp: 30,
        rewardItemId: 'hollow_core',
        resultText:
          'Your strike shatters the black glass and throws half its own kinetic force straight back into your chest. Coughing ash, you gather a Hollow Core crystal from the alcove.'
      }
    ]
  },
  {
    id: 'arbiter_oath_gate',
    title: 'Arbiter Oath-Gate',
    desc: 'Twin brass scales flank a narrow Primus-etched archway. An Equivalent Exchange seal holds the bar shut until the pans register verified legal resonance, clean conduit pressure, or weighed blood.',
    options: [
      {
        id: 'golden_plains_balance',
        label: 'Present Order cadence to the scales (Golden Plains)',
        reqRealm: 'golden_plains',
        outcomeType: 'clean',
        manaCost: 8,
        rewardCopper: 3500,
        rewardXp: 40,
        rewardItemId: 'rune_ward',
        resultText:
          'You match the gate’s brass metronome to the beat. Both pans level cleanly with a chime, retracting the stone bar and presenting a stamped Golden Plains Ward Rune.'
      },
      {
        id: 'mender_calibrated_pulse',
        label: 'Offer calibrated conduit pressure (Mender)',
        reqJob: 'mender',
        outcomeType: 'clean',
        manaCost: 6,
        rewardCopper: 3200,
        rewardXp: 40,
        rewardItemId: 'conduit_salve',
        resultText:
          'You balance both brass dishes using exact anatomical draw without letting the seal cut skin. The lock accepts the ledger entry and releases a sealed salve tin.'
      },
      {
        id: 'pay_exchange_toll',
        label: 'Pay the strict blood-and-mana toll',
        outcomeType: 'costly',
        hpCost: 15,
        manaCost: 12,
        rewardCopper: 4000,
        rewardXp: 35,
        rewardItemId: 'rune_unbinding',
        resultText:
          'You press your palm to the cold brass dish. The scale draws its exact measure of vitality and mana before unlatching the reliquary chest behind the arch.'
      }
    ]
  },
  {
    id: 'slag_sealed_vault',
    title: 'Slag-Sealed Vault',
    desc: 'Cooled black iron slag welds a dwarven-pattern strongbox alcove shut beneath a groaning ceiling vent. Dry kiln heat radiates off the crust, and jarring the frame risks dumping hot cinders.',
    options: [
      {
        id: 'abyss_remelt_seam',
        label: 'Soften the weld with focused hellfire (Abyss)',
        reqRealm: 'abyss',
        outcomeType: 'clean',
        manaCost: 12,
        rewardCopper: 4400,
        rewardXp: 45,
        rewardItemId: 'molten_marrow',
        resultText:
          'You run a tight line of black-red heat along the cooled slag lip until the metal parts like wax, opening the iron door without disturbing the vent above.'
      },
      {
        id: 'overvoid_erode_weld',
        label: 'Erode the fused metal to dead ash (OverVoid)',
        reqRealm: 'overvoid',
        outcomeType: 'clean',
        manaCost: 12,
        rewardCopper: 4400,
        rewardXp: 45,
        rewardItemId: 'suppressant_bomb',
        resultText:
          'Cold OverVoid stillness eats straight through the slag bead without sound or recoil. Inside rests an unmarked black-market suppressant charge and heavy coin.'
      },
      {
        id: 'assassin_flue_slip',
        label: 'Drop through the cool inspection flue (Assassin)',
        reqJob: 'assassin',
        outcomeType: 'clean',
        rewardCopper: 3800,
        rewardXp: 40,
        rewardItemId: 'rune_hellfire',
        resultText:
          'You time the thermal vent cycle, slip silently through the side inspection slot, and clear the strongbox before the next pressure wave hits.'
      },
      {
        id: 'pry_hot_crust',
        label: 'Crack the slag sheet with a pry-bar',
        outcomeType: 'costly',
        hpCost: 20,
        rewardCopper: 2600,
        rewardXp: 30,
        rewardItemId: 'condensed_mana_core',
        resultText:
          'The slag breaks with a sharp crack that shakes blister-hot cinders straight down from the vent. Through seared gauntlets, you drag out a condensed mana core.'
      }
    ]
  }
];

export const FACTIONS = [
  {
    id: 'guild',
    name: "Adventurer's Guild",
    posture: 'Neutral Registry',
    coreBonusLabel: 'Base Core Value · Standing Bounties & Rank Credit',
    desc: 'Headquartered at the Grand Bastion in Aethelburg. Manages 4,216 registered dungeons, Adventurer Cards (F through S+), Cartographic Division surveys, and standard clearance bounties—balancing aggressive Vanguard culls against Archivist secrecy.'
  },
  {
    id: 'nethric',
    name: 'Nethric Confederacy',
    posture: 'Industrial Syndicate',
    coreBonusLabel: 'Highest Open-Market Core Rates (+46%–50% All Grades)',
    desc: 'Master mana-engineers supplying city-scale heating coils, extraction rigs, and civic ley-grid infrastructure. Pays the highest legitimate market rates on Ærith for intact Dungeon Cores of every grade before their six-month external decay window runs out.'
  },
  {
    id: 'valdenmoor',
    name: 'Valdenmoor Empire',
    posture: 'Imperial Procurer',
    coreBonusLabel: 'Standing War Orders (+34%–41% on Silver+ Cores)',
    desc: 'An expansionist imperial power holding standing purchase orders for any intact Dungeon Core above Iron grade. Channels harvested Silver, Gold, Black, and Obsidian cores straight into border fortification wards and strategic artificing.'
  },
  {
    id: 'silver_hand',
    name: 'Order of the Silver Hand',
    posture: 'Crusading Order',
    coreBonusLabel: 'Core Destruction Patron · Abyss & Undead Purge',
    desc: 'A knightly order of Paladins, Clerics, and Sun Priests based in Solace, locked in a crusade over the Abyssal Rift beneath their city. Favors permanent core destruction over harvesting so Void and Abyssal dungeons stay dead.'
  },
  {
    id: 'solarion',
    name: 'Solarion Empire',
    posture: 'Militaristic Hegemon',
    coreBonusLabel: 'Ley-Line Monopoly · Solar Shard Commissions',
    desc: 'A human-led military juggernaut in the Radiant Crown ruled by the Emperor of the Eternal Flame. Deploys Sunblade Knight legions in proxy Ley Line Wars and treats Gold-grade and deeper dungeons as sovereign strategic assets.'
  },
  {
    id: 'greed_market',
    name: 'Greed Market',
    posture: 'Abyssal Black Market',
    coreBonusLabel: 'Off-Registry Cash Payouts · Illicit Relics & Suppressants',
    desc: 'An Abyss-aligned shadow bazaar operating through brokers in Duskreach and Vortexia. Buys intact cores and banned Void materials off the Guild ledger—and sells illicit Affinity Suppressants on deals where both sides assume they cheated the other.'
  }
];

export function getDungeon(id) {
  return DUNGEONS[id] || null;
}
