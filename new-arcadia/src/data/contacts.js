export const CONTACT_CATEGORIES = [
  { id: 'all', label: 'All Contacts' },
  { id: 'intel_badges', label: 'Intel & Badges' },
  { id: 'legal_finance_id', label: 'Legal, Finance & IDs' },
  { id: 'arms_vehicles_cleaners', label: 'Arms, Vehicles & Cleaners' },
  { id: 'wholesale_fences', label: 'Wholesale & Fences' }
];

export const CONTACTS = [
  // INTEL & BADGES
  {
    id: 'angie_delgado',
    name: 'Angela “Angie” Delgado',
    role: 'Food Cart Intel Hub (“Angie’s Arepas”)',
    category: 'intel_badges',
    cityId: 'new_haven',
    districtId: 'old_town',
    alignment: 'Neutral Civilian',
    quote: 'Nobody watches the woman handing out warm arepas. I remember every plate and every name.',
    services: [
      { id: 'angie_street_intel', label: 'Street-Level Intel Brief', cost: 1200, currency: 'either', effectType: 'kompromat_random', effectPayload: { label: 'Local Crew Brief', caseProgress: 12, localHeatDelta: -6 } },
      { id: 'angie_early_warning', label: 'Early Warning Call Network', cost: 600, currency: 'either', effectType: 'heat_reduce', effectPayload: { localHeatDelta: -10 } }
    ]
  },
  {
    id: 'sol_reed',
    name: 'Solomon “Sol” Reed',
    role: 'Neutral Ground Proprietor (“Sol’s Sanctuary”)',
    category: 'intel_badges',
    cityId: 'arcadia_city',
    districtId: 'chinatown_seoul',
    alignment: 'Neutral Enforcer',
    quote: 'Leave hardware at the door. Blood inside the Sanctuary brings every syndicate to your throat.',
    services: [
      { id: 'sol_intel', label: 'Sanctuary Listening Post', cost: 3500, currency: 'either', effectType: 'kompromat_random', effectPayload: { caseProgress: 18, controlBoost: 8 } },
      { id: 'sol_mediation', label: 'Faction Truce Mediation', cost: 15000, currency: 'either', effectType: 'heat_reduce', effectPayload: { localHeatDelta: -32, federalHeatDelta: -12 } },
      { id: 'sol_safeharbor', label: '24h Safe Harbor (No Questions)', cost: 5000, currency: 'either', effectType: 'heal', effectPayload: { hpPct: 100, localHeatDelta: -12 } }
    ]
  },
  {
    id: 'officer_marcus_teel',
    name: 'Officer Marcus Teel',
    role: 'Dirty Vice Cop (7th Precinct Boundary)',
    category: 'intel_badges',
    cityId: 'new_haven',
    districtId: 'hub',
    alignment: 'Transactional Corrupt',
    monthlyLimit: 3,
    limitLabel: '3 plate runs / month',
    quote: 'Seventeen months to pension. No surprises, no bodies near my desk.',
    services: [
      { id: 'teel_plate_run', label: 'NCIC Plate & Name Run', cost: 300, currency: 'dirty', countsTowardLimit: true, effectType: 'kompromat_random', effectPayload: { caseProgress: 10, label: 'NCIC Query' } },
      { id: 'teel_warrant_tip', label: '48–72h Warrant Heads-Up', cost: 2200, currency: 'dirty', effectType: 'heat_reduce', effectPayload: { localHeatDelta: -18, federalHeatDelta: -8 } }
    ]
  },
  {
    id: 'det_sharon_okafor',
    name: 'Detective Sharon Okafor',
    role: 'Homicide Detective (12th Precinct)',
    category: 'intel_badges',
    cityId: 'new_haven',
    districtId: 'little_lagos',
    alignment: 'Double Agent',
    quote: 'Clean cash, clean briefings. Don’t ask why I keep wearing this shield.',
    services: [
      { id: 'sharon_case_brief', label: 'Active Case Status Briefing', cost: 800, currency: 'either', effectType: 'kompromat_specific', effectPayload: { targetPool: ['kp_black_mafia', 'kp_flint', 'kp_wu'], caseProgress: 16 } },
      { id: 'sharon_witness_info', label: 'Cooperating Witness Status', cost: 1200, currency: 'either', effectType: 'kompromat_specific', effectPayload: { targetPool: ['kp_hayes', 'kp_brennan', 'kp_lang'], caseProgress: 20 } },
      { id: 'sharon_steer_probe', label: 'Investigation Steering', cost: 4500, currency: 'either', effectType: 'heat_reduce', effectPayload: { localHeatDelta: -26, federalHeatDelta: -14 } }
    ]
  },
  {
    id: 'cody_marsh',
    name: 'Cody Marsh',
    role: 'Multi-Side Street CI (West Borough)',
    category: 'intel_badges',
    cityId: 'steelport',
    districtId: 'city_hall',
    alignment: 'Desperate Informant',
    quote: 'Three contact lists on one burner. I just need one boss who actually keeps me alive.',
    services: [
      { id: 'cody_precinct_intel', label: 'Retail Precinct Surveillance', cost: 450, currency: 'either', effectType: 'heat_reduce', effectPayload: { localHeatDelta: -8, caseProgress: 8 } },
      { id: 'cody_misinfo', label: 'Plant False CI Lead', cost: 800, currency: 'dirty', effectType: 'heat_reduce', effectPayload: { localHeatDelta: -16 } }
    ]
  },
  {
    id: 'nadine_cole',
    name: 'Nadine Cole',
    role: 'Federal Courthouse Admin (4th Floor)',
    category: 'intel_badges',
    cityId: 'new_haven',
    districtId: 'city_hall',
    alignment: 'Coerced Asset',
    requiresUnlock: true,
    lockedReason: 'Coerced by Derek Lawson’s blackmail photographs. Break Derek Lawson in a Sit-Down or clear the Courthouse Sweep op to liberate her.',
    quote: 'You burned those photos. Now every subpoena in this building hits your desk first.',
    services: [
      { id: 'nadine_grand_jury', label: 'Grand Jury Calendar Alert', cost: 0, currency: 'clean', effectType: 'heat_reduce', effectPayload: { federalHeatDelta: -28, caseProgress: 20 } },
      { id: 'nadine_subpoena', label: 'Federal Subpoena Sweep', cost: 0, currency: 'clean', effectType: 'kompromat_specific', effectPayload: { targetPool: ['kp_mayor_chen', 'kp_hayes', 'kp_lawson', 'kp_salazar'], caseProgress: 24 } }
    ]
  },
  {
    id: 'jerome_whitfield',
    name: 'Jerome Whitfield',
    role: 'DEA Analyst (GS-12, South Annex)',
    category: 'intel_badges',
    cityId: 'new_haven',
    districtId: 'southpoint',
    alignment: 'Rational Corrupt',
    monthlyLimit: 2,
    limitLabel: '2 query logs / month',
    quote: 'The government underpriced my access. I corrected the market.',
    services: [
      { id: 'whitfield_ops_brief', label: 'DEA Operational Brief', cost: 1500, currency: 'clean', countsTowardLimit: true, effectType: 'heat_reduce', effectPayload: { federalHeatDelta: -20, caseProgress: 18 } },
      { id: 'whitfield_interdiction', label: 'Interdiction Schedule (7–14d)', cost: 2000, currency: 'clean', countsTowardLimit: true, effectType: 'port_window', effectPayload: { nights: 2, federalHeatDelta: -10 } },
      { id: 'whitfield_uc_flag', label: 'Undercover Asset Check', cost: 800, currency: 'either', countsTowardLimit: true, effectType: 'kompromat_random', effectPayload: { caseProgress: 14 } }
    ]
  },
  {
    id: 'des_fontaine',
    name: 'Desiree “Des” Fontaine',
    role: 'Owner, Velvet Nightclub (Loft)',
    category: 'intel_badges',
    cityId: 'new_haven',
    districtId: 'loft',
    alignment: 'Neutral Pragmatist',
    quote: 'Soundproofed office, no cameras. Half the city forgets I remember faces.',
    services: [
      { id: 'des_tipoff', label: 'Nightlife Tip-Off Ledger', cost: 900, currency: 'either', effectType: 'kompromat_random', effectPayload: { caseProgress: 12 } },
      { id: 'des_cover_payroll', label: 'Security Consultant Cover Trail', cost: 3200, currency: 'clean', effectType: 'launder_cap', effectPayload: { addCapacity: 4000, federalHeatDelta: -10 } }
    ]
  },
  {
    id: 'lorraine_chukwu',
    name: 'Lorraine “Lo” Chukwu',
    role: 'Port Authority Customs Supervisor',
    category: 'intel_badges',
    cityId: 'new_haven',
    districtId: 'ironworks',
    alignment: 'Cautious Facilitator',
    monthlyLimit: 2,
    limitLabel: '2 manifest edits / month',
    quote: 'Four more years to a clean Barbados pension. Keep my name off your mouth.',
    services: [
      { id: 'lo_inspection_window', label: '6–8h Inspection Blindspot Window', cost: 4000, currency: 'dirty', countsTowardLimit: true, effectType: 'port_window', effectPayload: { nights: 2 } },
      { id: 'lo_manifest_adjust', label: 'Reclassify Incoming Manifest', cost: 6500, currency: 'either', countsTowardLimit: true, effectType: 'port_window', effectPayload: { nights: 3, dirtyCashBonus: 7000 } }
    ]
  },
  {
    id: 'silas_blackwood',
    name: 'Silas “The Curator” Blackwood',
    role: 'Unofficial Mayor of the Undercity',
    category: 'intel_badges',
    cityId: 'new_haven',
    districtId: 'undercity',
    alignment: 'Neutral Overlord',
    quote: 'Down here, your secrets are safer than your money. Unless you make me choose.',
    services: [
      { id: 'silas_vault_intel', label: 'Subterranean Syndicate Dossier', cost: 4200, currency: 'either', effectType: 'kompromat_specific', effectPayload: { targetPool: ['kp_salazar', 'kp_jade_dragon', 'kp_albanians', 'kp_gojo_kai'], caseProgress: 20 } }
    ]
  },
  {
    id: 'raven_delacroix',
    name: 'Raven Delacroix',
    role: 'Undercity Information Broker',
    category: 'intel_badges',
    cityId: 'new_haven',
    districtId: 'undercity',
    alignment: 'Mercenary Neutral',
    quote: 'Everyone talks when they think the tunnel swallows sound. I keep backups.',
    services: [
      { id: 'raven_kompromat', label: 'Buy Pressure-Point Kompromat', cost: 5000, currency: 'either', effectType: 'kompromat_specific', effectPayload: { targetPool: ['kp_hayes', 'kp_wu', 'kp_salazar', 'kp_black_mafia', 'kp_mayor_chen', 'kp_lawson'], caseProgress: 22 } }
    ]
  },
  {
    id: 'cass_yu',
    name: 'Cassandra “Cass” Yu',
    role: 'Darknet Data Broker',
    category: 'intel_badges',
    cityId: 'new_haven',
    districtId: 'undercity',
    alignment: 'Contract Hacker',
    quote: 'Your deleted files aren’t deleted. They’re just waiting for the right price.',
    services: [
      { id: 'cass_breach', label: 'Breached Financial Ledger', cost: 4800, currency: 'clean', effectType: 'kompromat_specific', effectPayload: { targetPool: ['kp_brennan', 'kp_lang', 'kp_jade_dragon', 'kp_gojo_kai'], caseProgress: 25 } }
    ]
  },
  {
    id: 'priya_malhotra',
    name: 'Priya Malhotra',
    role: 'Five-Language Independent Fixer',
    category: 'intel_badges',
    cityId: 'new_haven',
    districtId: 'hub',
    alignment: 'Neutral Broker',
    quote: 'In a city of killers, I survive by making myself indispensable to all of them.',
    services: [
      { id: 'priya_intro', label: 'Cross-Faction Warm Introduction', cost: 2800, currency: 'either', effectType: 'heat_reduce', effectPayload: { localHeatDelta: -14, controlBoost: 10 } }
    ]
  },
  {
    id: 'kenny_forde',
    name: 'Kendrick “Kenny” Forde',
    role: 'Street Hustler (Harlan & Decker)',
    category: 'intel_badges',
    cityId: 'new_haven',
    districtId: 'loft',
    alignment: 'Opportunist',
    quote: 'Nobody takes me seriously—so they say everything right in front of me.',
    services: [
      { id: 'kenny_crowd_cover', label: 'Hire Crowd Distraction (4–6 ppl)', cost: 500, currency: 'dirty', effectType: 'heat_reduce', effectPayload: { localHeatDelta: -9 } },
      { id: 'kenny_rumor', label: 'Six-Block Street Pulse', cost: 150, currency: 'either', effectType: 'kompromat_random', effectPayload: { caseProgress: 6 } }
    ]
  },
  {
    id: 'rashid_walker',
    name: 'Rashid Walker',
    role: 'Flipped Black Mafia Informant',
    category: 'intel_badges',
    cityId: 'new_haven',
    districtId: 'hub',
    alignment: 'Marked Witness',
    quote: 'Fifty grand on my head. Talk fast before the door clicks.',
    services: [
      { id: 'rashid_routes', label: 'WestWave & Black Mafia Routes', cost: 2500, currency: 'clean', effectType: 'kompromat_specific', effectPayload: { targetPool: ['kp_black_mafia', 'kp_wu'], caseProgress: 26 } }
    ]
  },

  // LEGAL, FINANCE & IDS
  {
    id: 'victoria_ashford',
    name: 'Victoria “V” Ashford',
    role: 'Elite Crisis Manager (Ashford Solutions)',
    category: 'legal_finance_id',
    cityId: 'arcadia_city',
    districtId: 'hub',
    alignment: 'Ex-CIA Fixer',
    quote: 'I don’t judge. I don’t moralize. I solve.',
    services: [
      { id: 'ashford_media', label: 'Narrative Suppression Campaign', cost: 18000, currency: 'clean', effectType: 'heat_reduce', effectPayload: { localHeatDelta: -30, federalHeatDelta: -30 } },
      { id: 'ashford_evidence', label: 'Eliminate Incriminating Trail', cost: 32000, currency: 'clean', effectType: 'heat_reduce', effectPayload: { localHeatDelta: -45, federalHeatDelta: -45, demeritDelta: -1 } }
    ]
  },
  {
    id: 'audra_voss',
    name: 'Audra Voss',
    role: 'Defense Attorney & Laundering Architect',
    category: 'legal_finance_id',
    cityId: 'new_haven',
    districtId: 'city_hall',
    alignment: 'Neutral Scalpel',
    quote: 'Clients who talk less keep their accounts open.',
    services: [
      { id: 'audra_llc_stack', label: 'Layered LLC Laundering Conduit', cost: 14000, currency: 'clean', effectType: 'launder_cap', effectPayload: { addCapacity: 12000, federalHeatDelta: -10 } },
      { id: 'audra_bail_insulation', label: 'Emergency Legal Insulation', cost: 8500, currency: 'clean', effectType: 'heat_reduce', effectPayload: { federalHeatDelta: -22, demeritDelta: -1 } }
    ]
  },
  {
    id: 'vic_osei',
    name: 'Victor “Vic” Osei',
    role: 'Identity Theft Architect',
    category: 'legal_finance_id',
    cityId: 'steelport',
    districtId: 'hub',
    alignment: 'Independent Precision',
    quote: 'Compliance bored me on a physiological level. My sleepers last three years.',
    services: [
      { id: 'vic_fullz', label: 'High-Score Fullz Profile (750+)', cost: 600, currency: 'dirty', effectType: 'clean_gain', effectPayload: { cleanCash: 2400, federalHeatDelta: 4 } },
      { id: 'vic_sleeper', label: 'Synthetic “Sleeper” Identity', cost: 2200, currency: 'either', effectType: 'launder_cap', effectPayload: { addCapacity: 3500, federalHeatDelta: -6 } },
      { id: 'vic_bank_mule', label: 'Pre-Funded Mule Bank Account', cost: 500, currency: 'either', effectType: 'launder_now', effectPayload: { amount: 5000, rate: 0.90 } }
    ]
  },
  {
    id: 'izzy_santos',
    name: 'Isabela “Izzy” Santos',
    role: 'Fine Arts Forger (East Mirage Univ.)',
    category: 'legal_finance_id',
    cityId: 'east_mirage',
    districtId: 'theater',
    alignment: 'Struggling Forger',
    quote: 'Ink, paper, and patience beat every federal scanner on the coast.',
    services: [
      { id: 'izzy_passport', label: 'Forged Passport & Clean Papers', cost: 4500, currency: 'either', effectType: 'heat_reduce', effectPayload: { localHeatDelta: -18, federalHeatDelta: -12 } },
      { id: 'izzy_art_forgery', label: 'Gallery Provenance Forgery', cost: 10000, currency: 'dirty', effectType: 'launder_now', effectPayload: { amount: 18000, rate: 0.88 } }
    ]
  },
  {
    id: 'patricia_dole',
    name: 'Councilwoman Patricia Dole',
    role: 'City Council Political Cover',
    category: 'legal_finance_id',
    cityId: 'new_haven',
    districtId: 'city_hall',
    alignment: 'Pragmatic Politician',
    quote: 'Distance and results. Never operational details.',
    services: [
      { id: 'dole_zoning', label: 'Zoning Front Fast-Track', cost: 7500, currency: 'clean', effectType: 'launder_cap', effectPayload: { addCapacity: 8000, localHeatDelta: -8 } }
    ]
  },
  {
    id: 'demo_wright',
    name: 'Damon “Demo” Wright',
    role: 'Bookie & Rotating Card Game Host',
    category: 'legal_finance_id',
    cityId: 'steelport',
    districtId: 'eastgate',
    alignment: 'Neutral Host',
    quote: 'Who loses at Tonk on Saturday tells you who flips on Tuesday.',
    services: [
      { id: 'demo_card_wash', label: 'Wash Cash as Poker Winnings (12% fee)', cost: 0, currency: 'dirty', effectType: 'launder_now', effectPayload: { amount: 12000, rate: 0.88 } },
      { id: 'demo_debt_map', label: 'Vulnerability Map (Gambling Debts)', cost: 3000, currency: 'either', effectType: 'kompromat_specific', effectPayload: { targetPool: ['kp_holloway', 'kp_harper', 'kp_brennan'], caseProgress: 16 } }
    ]
  },
  {
    id: 'jerome_parker',
    name: 'Jerome “Jay” Parker',
    role: 'Tech Repair & Card Skimmer',
    category: 'legal_finance_id',
    cityId: 'new_haven',
    districtId: 'tech_triangle',
    alignment: 'Smiling Fraudster',
    quote: 'Drop off your laptop, leave with your accounts mirrored.',
    services: [
      { id: 'jay_spyware', label: 'Install Phone Spyware', cost: 3000, currency: 'dirty', effectType: 'kompromat_random', effectPayload: { caseProgress: 18, dirtyCashBonus: 2500 } },
      { id: 'jay_cloned_batch', label: 'Cloned Card Run', cost: 1000, currency: 'dirty', effectType: 'dirty_gain', effectPayload: { dirtyCash: 4200, localHeatDelta: 7 } }
    ]
  },
  {
    id: 'remy_toussaint',
    name: 'Remy Toussaint',
    role: 'Undercity Master Forger',
    category: 'legal_finance_id',
    cityId: 'new_haven',
    districtId: 'undercity',
    alignment: 'Craftsman',
    quote: 'Paper is easy to fake. Trust? That’s the real forgery.',
    services: [
      { id: 'remy_docs', label: 'Blacklight Bond & Deed Set', cost: 3800, currency: 'either', effectType: 'launder_cap', effectPayload: { addCapacity: 5000 } }
    ]
  },
  {
    id: 'andre_price',
    name: 'Andre Price',
    role: 'Zeke’s Apprentice / Burner & Jammer Tech',
    category: 'legal_finance_id',
    cityId: 'new_haven',
    districtId: 'undercity',
    alignment: 'Overconfident Tech',
    quote: 'You need it, I source it. You burn me, I erase you.',
    services: [
      { id: 'andre_jammer', label: 'Surveillance Jammer Kit', cost: 3200, currency: 'either', effectType: 'item_buy', effectPayload: { itemId: 'drone_jammer' } }
    ]
  },

  // ARMS, VEHICLES & CLEANERS
  {
    id: 'gus_ferrara',
    name: 'Augustine “Gus” Ferrara',
    role: 'Military Surplus Arms Dealer (Caldwell St.)',
    category: 'arms_vehicles_cleaners',
    cityId: 'steelport',
    districtId: 'theater',
    alignment: 'Old-School Pro',
    quote: 'I sell to professionals. Keep federal heat off my shop.',
    services: [
      { id: 'gus_suppressed_sig', label: 'Suppressed Custom SIG / Ghost Build', cost: 3200, currency: 'either', effectType: 'item_buy', effectPayload: { itemId: 'custom_suppressed_pistol' } },
      { id: 'gus_ddm4', label: 'DDM4 Tactical Rifle', cost: 4800, currency: 'dirty', effectType: 'item_buy', effectPayload: { itemId: 'ddm4_rifle' } },
      { id: 'gus_armor', label: 'Surplus Level-IV Ballistic Vest', cost: 2800, currency: 'either', effectType: 'item_buy', effectPayload: { itemId: 'level4_plate' } }
    ]
  },
  {
    id: 'dee_barlow',
    name: 'Deonte “Dee” Barlow',
    role: 'Street Arms & Same-Day Turnaround',
    category: 'arms_vehicles_cleaners',
    cityId: 'new_haven',
    districtId: 'loft',
    alignment: 'Quick Operator',
    quote: 'Re-barreled, re-finished, gone by midnight.',
    services: [
      { id: 'dee_auto_switch', label: 'Extended Mag & Auto Switch', cost: 1400, currency: 'dirty', effectType: 'item_buy', effectPayload: { itemId: 'auto_switch_glock' } },
      { id: 'dee_clean_gun', label: 'Ballistic Clean / Drop Heat', cost: 900, currency: 'dirty', effectType: 'heat_reduce', effectPayload: { localHeatDelta: -10 } }
    ]
  },
  {
    id: 'nadia_volkov',
    name: 'Nadia Volkov',
    role: 'Ex-Soviet Undercity Arms Bazaar',
    category: 'arms_vehicles_cleaners',
    cityId: 'new_haven',
    districtId: 'undercity',
    alignment: 'Strict Neutral',
    quote: 'I don’t judge. I just supply demand.',
    services: [
      { id: 'volkov_flashbang', label: 'Flashbang Breaching Pack', cost: 1800, currency: 'either', effectType: 'item_buy', effectPayload: { itemId: 'flashbang_kit' } },
      { id: 'volkov_ak', label: 'Imported Compact Carbine', cost: 5500, currency: 'dirty', effectType: 'item_buy', effectPayload: { itemId: 'skorpion_smg' } }
    ]
  },
  {
    id: 'gabe_santos',
    name: 'Gabriel “Gabe” Santos',
    role: 'Auto Shop & Armored Vehicle Fence',
    category: 'arms_vehicles_cleaners',
    cityId: 'new_haven',
    districtId: 'ironworks',
    alignment: 'Likable Independent',
    quote: 'Goods, steel, or people—no drugs in my bay.',
    services: [
      { id: 'gabe_armor_car', label: 'Armored Sedan & Police Scanner', cost: 6500, currency: 'either', effectType: 'item_buy', effectPayload: { itemId: 'armored_sedan' } }
    ]
  },
  {
    id: 'the_mortician',
    name: '“The Mortician”',
    role: 'Eternal Rest Mortuary — Cleaner',
    category: 'arms_vehicles_cleaners',
    cityId: 'empire_city',
    districtId: 'city_hall',
    alignment: 'Methodical Ghost',
    quote: 'Crime scenes vanish. Death certificates read like peaceful endings.',
    services: [
      { id: 'mort_cleanup', label: 'Forensic Scene Sanitization', cost: 16000, currency: 'dirty', effectType: 'heat_reduce', effectPayload: { localHeatDelta: -36, federalHeatDelta: -22 } },
      { id: 'mort_staged_funeral', label: 'Staged Funeral & Disappearance', cost: 26000, currency: 'either', effectType: 'heat_reduce', effectPayload: { localHeatDelta: -50, federalHeatDelta: -35, demeritDelta: -1 } }
    ]
  },
  {
    id: 'dr_raymond_chu',
    name: 'Dr. Raymond Chu',
    role: 'Off-Books Trauma Surgeon (Eastgate)',
    category: 'arms_vehicles_cleaners',
    cityId: 'new_haven',
    districtId: 'eastgate',
    alignment: 'Discreet Healer',
    quote: 'Emergency medicine exists to preserve life, whatever insurance you carry.',
    services: [
      { id: 'chu_trauma', label: 'Basement Trauma Surgery (+100% HP)', cost: 2500, currency: 'either', effectType: 'heal', effectPayload: { hpPct: 100 } },
      { id: 'chu_medkit', label: 'Surgical Trauma Kit', cost: 1200, currency: 'either', effectType: 'item_buy', effectPayload: { itemId: 'trauma_kit' } }
    ]
  },
  {
    id: 'layla_sims',
    name: 'Layla Sims',
    role: 'Undercity Back-Tunnel Doc',
    category: 'arms_vehicles_cleaners',
    cityId: 'new_haven',
    districtId: 'undercity',
    alignment: 'Harm Reduction',
    quote: 'I don’t ask how you got shot. You don’t ask why I’m here.',
    services: [
      { id: 'layla_stitch', label: 'Tunnel Stitching (+65% HP)', cost: 1100, currency: 'either', effectType: 'heal', effectPayload: { hpPct: 65 } }
    ]
  },
  {
    id: 'col_harrison',
    name: 'Col. James “Ironside” Harrison (Ret.)',
    role: 'Aegis Security Solutions (PMC)',
    category: 'arms_vehicles_cleaners',
    cityId: 'arcadia_city',
    districtId: 'hub',
    alignment: 'Highest Bidder',
    quote: 'I serve my men, my mission, and my word. Everything else is business.',
    services: [
      { id: 'aegis_training', label: 'Tactical Squad Drill (+2 Tactical)', cost: 14000, currency: 'either', effectType: 'stat_boost', effectPayload: { stat: 'tactical', delta: 2, maxHpDelta: 18 } },
      { id: 'aegis_strike', label: 'Precision Strike Team (Control +22)', cost: 22000, currency: 'either', effectType: 'district_strike', effectPayload: { controlBoost: 22, localHeatDelta: 12 } }
    ]
  },
  {
    id: 'jasmine_rivera',
    name: 'Jasmine “Jazz” Rivera',
    role: 'Freelance Hitter ($20K Standard)',
    category: 'arms_vehicles_cleaners',
    cityId: 'new_haven',
    districtId: 'marina',
    alignment: 'Cash Contract',
    quote: 'Clean kills. No witnesses, no evidence.',
    services: [
      { id: 'jazz_contract', label: 'Silent Removal Contract (Control +18)', cost: 12000, currency: 'dirty', effectType: 'district_strike', effectPayload: { controlBoost: 18, localHeatDelta: 2 } }
    ]
  },
  {
    id: 'brutus_kane',
    name: 'Brutus Kane & Mira Chen',
    role: 'Undercity Security & Vetting',
    category: 'arms_vehicles_cleaners',
    cityId: 'new_haven',
    districtId: 'undercity',
    alignment: 'Neutral Law',
    quote: 'Down here, my word is law. Break it, and I break you.',
    services: [
      { id: 'brutus_sparring', label: 'Bare-Knuckle Conditioning (+1 Grit)', cost: 3500, currency: 'either', effectType: 'stat_boost', effectPayload: { stat: 'grit', delta: 1, maxHpDelta: 12 } }
    ]
  },

  // WHOLESALE & FENCES
  {
    id: 'walter_okafor',
    name: 'Walter “Walt” Okafor',
    role: 'Semi-Retired Fence & Port Broker',
    category: 'wholesale_fences',
    cityId: 'steelport',
    districtId: 'ironworks',
    alignment: 'Dignified Neutral',
    quote: 'My network is a resource, not a right. Bring serious business.',
    services: [
      { id: 'walt_fence', label: 'Move Boosted Container Lot (25% cut)', cost: 4000, currency: 'dirty', effectType: 'launder_now', effectPayload: { amount: 16000, rate: 0.75 } },
      { id: 'walt_port_nod', label: 'Port Brokerage Opening', cost: 7000, currency: 'either', effectType: 'port_window', effectPayload: { nights: 2, controlBoost: 10 } }
    ]
  },
  {
    id: 'zeke_osman',
    name: 'Ezekiel “Zeke” Osman',
    role: 'Undercity Chief Fence',
    category: 'wholesale_fences',
    cityId: 'new_haven',
    districtId: 'undercity',
    alignment: 'Robin Hood Fence',
    quote: 'Every diamond here was stolen twice. I’m just the middleman.',
    services: [
      { id: 'zeke_flip', label: 'Appraise & Flip Stolen Cargo', cost: 1500, currency: 'dirty', effectType: 'dirty_gain', effectPayload: { dirtyCash: 5500, localHeatDelta: 5 } }
    ]
  },
  {
    id: 'marquis_dillard',
    name: 'Marquis “Q” Dillard',
    role: 'Wholesale Logistics (Fenwick Laundromat)',
    category: 'wholesale_fences',
    cityId: 'new_haven',
    districtId: 'loft',
    alignment: 'Deliberate Independent',
    quote: 'Restraint outlasted four crews around me.',
    services: [
      { id: 'q_runners', label: 'Lease 9-Block Runner Network', cost: 2400, currency: 'dirty', effectType: 'dirty_gain', effectPayload: { dirtyCash: 7800, localHeatDelta: 6 } }
    ]
  },
  {
    id: 'brianna_hayes',
    name: 'Brianna “Bri” Hayes',
    role: 'Decker Ave Corner Manager',
    category: 'wholesale_fences',
    cityId: 'new_haven',
    districtId: 'loft',
    alignment: 'Fair Operator',
    quote: 'On the street, fair is worth more than warm.',
    services: [
      { id: 'bri_consult', label: 'Block Rotation Consultation', cost: 1500, currency: 'either', effectType: 'district_strike', effectPayload: { controlBoost: 10, localHeatDelta: -6 } }
    ]
  },
  {
    id: 'rafael_esteves',
    name: 'Rafael “Rafe” Esteves',
    role: 'Boutique Dispensary Bridge',
    category: 'wholesale_fences',
    cityId: 'steelport',
    districtId: 'southpoint',
    alignment: 'Relaxed Independent',
    quote: 'Never rush, never escalate, move through clean shelves.',
    services: [
      { id: 'rafe_bridge', label: 'Dispensary Shelf Laundering Bridge', cost: 2000, currency: 'dirty', effectType: 'launder_now', effectPayload: { amount: 9000, rate: 0.85 } }
    ]
  },
  {
    id: 'ivan_kozlov',
    name: 'Ivan Kozlov',
    role: 'DOT-Compliant Trucking Cover',
    category: 'wholesale_fences',
    cityId: 'new_haven',
    districtId: 'southpoint',
    alignment: 'Stoic Independent',
    quote: 'Licensed trucks, clean bills of lading, no interior cameras.',
    services: [
      { id: 'ivan_freight', label: 'DOT Freight Run (+$9K Dirty / low heat)', cost: 2500, currency: 'dirty', effectType: 'dirty_gain', effectPayload: { dirtyCash: 9200, localHeatDelta: 3 } }
    ]
  },
  {
    id: 'ali_monroe',
    name: 'Aaliyah “Ali” Monroe',
    role: 'Luxury Goods Booster & Ring Manager',
    category: 'wholesale_fences',
    cityId: 'new_haven',
    districtId: 'marina',
    alignment: 'Poised Hustler',
    quote: 'Posture is half the con. Tag-free and clean at forty-five percent.',
    services: [
      { id: 'ali_boost_ring', label: '4-Minute Boutique Sweep', cost: 2000, currency: 'dirty', effectType: 'dirty_gain', effectPayload: { dirtyCash: 7400, localHeatDelta: 8 } }
    ]
  },
  {
    id: 'twins_williams',
    name: 'Tasha & Tanya Williams (“The Twins”)',
    role: 'Mobile Beauty Supply Boutique Network',
    category: 'wholesale_fences',
    cityId: 'new_haven',
    districtId: 'little_lagos',
    alignment: 'Community Hustlers',
    quote: 'You buy hair products, maybe you buy relief too. Customer service innovation.',
    services: [
      { id: 'twins_truck', label: 'Mobile Truck Distribution Drop', cost: 1800, currency: 'either', effectType: 'dirty_gain', effectPayload: { dirtyCash: 6000, localHeatDelta: 2 } },
      { id: 'twins_salon_wash', label: 'Beauty Supply Cash Wash', cost: 0, currency: 'dirty', effectType: 'launder_now', effectPayload: { amount: 6000, rate: 0.86 } }
    ]
  },
  {
    id: 'reyna_castellanos',
    name: 'Reyna Castellanos',
    role: 'Pharma Diversion Rep (Greenhaven)',
    category: 'wholesale_fences',
    cityId: 'new_haven',
    districtId: 'greenhaven',
    alignment: 'Reluctant Civilian',
    quote: 'Keep the dirty end clean so I can breathe on Sunday nights.',
    services: [
      { id: 'reyna_docs', label: 'Medical Supply Plausibility Paperwork', cost: 2200, currency: 'clean', effectType: 'heat_reduce', effectPayload: { federalHeatDelta: -12, cleanCashBonus: 0 } }
    ]
  },
  {
    id: 'mari_santos',
    name: 'Maria “Mari” Santos',
    role: 'Salon Front & Rx Specialist',
    category: 'wholesale_fences',
    cityId: 'vice_haven',
    districtId: 'old_market',
    alignment: 'Sympathetic Seller',
    quote: 'Salon cuts by day, prescriptions at night—bills don’t wait.',
    services: [
      { id: 'mari_wash', label: 'Salon Register Pass-Through', cost: 0, currency: 'dirty', effectType: 'launder_now', effectPayload: { amount: 5500, rate: 0.84 } }
    ]
  },
  {
    id: 'carlito_mendez',
    name: 'Carlos “Carlito” Mendez',
    role: 'Paradise Nightclub Distributor (Vice Haven)',
    category: 'wholesale_fences',
    cityId: 'vice_haven',
    districtId: 'marina',
    alignment: 'Corporate Dealer',
    quote: 'Trust no one, diversify income, never use your own product.',
    services: [
      { id: 'carlito_club_wash', label: 'Paradise Club Wash ($25K cap, 15% fee)', cost: 0, currency: 'dirty', effectType: 'launder_now', effectPayload: { amount: 25000, rate: 0.85 } },
      { id: 'carlito_consulting', label: 'Distribution Playbook (+1 Cunning)', cost: 5000, currency: 'either', effectType: 'stat_boost', effectPayload: { stat: 'cunning', delta: 1 } }
    ]
  },
  {
    id: 'jessica_park',
    name: 'Jessica “Jess” Park',
    role: 'Chemistry PhD Dropout (East Mirage)',
    category: 'wholesale_fences',
    cityId: 'east_mirage',
    districtId: 'eastgate',
    alignment: 'Harm-Reduction Chemist',
    quote: 'Purity beats fentanyl shortcuts every single weekend.',
    services: [
      { id: 'jess_purity_run', label: 'Clean Rave Synthesis Batch', cost: 3500, currency: 'dirty', effectType: 'dirty_gain', effectPayload: { dirtyCash: 11200, localHeatDelta: 4 } }
    ]
  },
  {
    id: 'saint_mercer',
    name: 'Saint Mercer',
    role: 'Freelance Chemist (Theater Warehouse)',
    category: 'wholesale_fences',
    cityId: 'new_haven',
    districtId: 'theater',
    alignment: 'Paranoid Perfectionist',
    quote: 'Consistency, ventilation, cash in order.',
    services: [
      { id: 'saint_batch', label: 'High-Purity Contract Run', cost: 4200, currency: 'dirty', effectType: 'dirty_gain', effectPayload: { dirtyCash: 13000, localHeatDelta: 5 } }
    ]
  },
  {
    id: 'camila_reyes',
    name: 'Camila Reyes',
    role: 'Independent Rider & Courier',
    category: 'wholesale_fences',
    cityId: 'new_haven',
    districtId: 'southpoint',
    alignment: 'Lone Wolf',
    quote: 'The big players kill each other; I’ll be gone before the bodies drop.',
    services: [
      { id: 'camila_drop', label: 'Discreet CBR Courier Drop', cost: 1000, currency: 'dirty', effectType: 'dirty_gain', effectPayload: { dirtyCash: 3400, localHeatDelta: 1 } }
    ]
  },
  {
    id: 'manboy_patterson',
    name: 'James “Manboy” Patterson',
    role: 'Independent Stickup Kid (Loft)',
    category: 'wholesale_fences',
    cityId: 'new_haven',
    districtId: 'loft',
    alignment: 'Cold Wildcard',
    quote: 'Die legendary or get away clean. No in-between.',
    services: [
      { id: 'manboy_rip', label: 'Hit Rival Stash House (High Heat)', cost: 2000, currency: 'dirty', effectType: 'dirty_gain', effectPayload: { dirtyCash: 11500, localHeatDelta: 14, controlBoost: 6 } }
    ]
  }
];

export function getContact(contactId) {
  return CONTACTS.find((c) => c.id === contactId) || null;
}
