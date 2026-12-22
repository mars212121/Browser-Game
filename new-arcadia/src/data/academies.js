export const ORIGINS = [
  {
    id: 'crimson_veil',
    name: 'Crimson Veil Academy',
    location: 'Obsidian Range (600km Isolated)',
    leader: 'The Broker (Headmaster)',
    alignment: 'underworld',
    motto: 'Your gift is your curse. Master it, or it masters you.',
    tagline: 'Heir of a global syndicate forged behind EMP drones and rock tunnels.',
    mechanicNote: 'Blood Oath Tax: The Broker claims a 10% cut of laundered cash until you pay $75,000 clean to buy out your contract or defy the Academy.',
    cliques: [
      {
        id: 'bloodline_elites',
        name: 'Bloodline Elites',
        desc: 'Dictators’ and cartel heirs arriving on private jets. Start with deeper clean reserves and negotiation leverage.',
        bonuses: { influence: 2, cleanCash: 8000, dirtyCash: 4000, grit: 0 }
      },
      {
        id: 'streetborn_veil',
        name: 'Streetborn',
        desc: 'Gang bosses’ offspring who clawed through academy exams on grit. Start armed and respected on corners.',
        bonuses: { grit: 2, dirtyCash: 9000, cleanCash: 1500, influence: 0 }
      },
      {
        id: 'shadows',
        name: 'Shadows',
        desc: 'Assassins’ heirs who say little and see everything. Enhanced stealth crits and silent gear.',
        bonuses: { cunning: 2, tactical: 1, dirtyCash: 6000, cleanCash: 2500 }
      }
    ],
    courses: [
      { id: 'underworld_economics', name: 'Underworld Economics', desc: 'Launder billions, spot leaks, and maximize front capacity (+20% launder yield).', statBonus: { cunning: 2 } },
      { id: 'psychology_of_power', name: 'Psychology of Power', desc: 'Interrogation, seduction, and intimidation (+20% sit-down leverage).', statBonus: { influence: 2 } },
      { id: 'logistics_smuggling', name: 'Logistics & Smuggling', desc: 'Bribe port manifests and dodge drones (+25% port window profit).', statBonus: { cunning: 1, authority: 1 } },
      { id: 'combat_assassination', name: 'Combat & Assassination', desc: 'Quiet blades, clean exits, and lethal follow-through (+15% silent dmg).', statBonus: { tactical: 2 } },
      { id: 'negotiation_betrayal', name: 'Negotiation & Betrayal', desc: 'Read rooms and strike before the handshake cools (+15% starting composure).', statBonus: { influence: 1, grit: 1 } },
      { id: 'legacy_crafting', name: 'Legacy Crafting', desc: 'Build a feared street mythos (-15% Local Heat growth on rackets).', statBonus: { grit: 2 } }
    ],
    startingGear: ['suppressed_9mm', 'butterfly_knife', 'burner_array'],
    startingDistrictId: 'loft',
    baseStats: { grit: 6, cunning: 7, influence: 6, tactical: 7, authority: 2, forensics: 3 }
  },
  {
    id: 'iron_bastion',
    name: 'Iron Bastion Institute',
    location: 'Valoris Bay Island Fortress',
    leader: 'General Alina Voss',
    alignment: 'law',
    motto: 'Order is fragile. You are its steel.',
    tagline: 'Elite task-force investigator tasked with dismantling syndicates inside a rotting system.',
    mechanicNote: 'Protocol & Badge: Start with a Task Force Requisition Budget ($18K clean). Dirty bribes or loud civilian risk trigger Protocol Demerits (0–3).',
    cliques: [
      {
        id: 'legacy_blues',
        name: 'Legacy Blues',
        desc: 'Children of decorated directors and commanders. Doors open inside City Hall and FBI squads.',
        bonuses: { authority: 2, influence: 1, cleanCash: 7000, dirtyCash: 0 }
      },
      {
        id: 'grindstones',
        name: 'Grindstones',
        desc: 'Offspring of street-level beat cops who earned every inch. Extra grit, forensic instinct, and informant empathy.',
        bonuses: { grit: 2, forensics: 2, cleanCash: 3500, dirtyCash: 0 }
      }
    ],
    courses: [
      { id: 'forensic_analysis', name: 'Forensic Analysis', desc: 'Trace shell companies and encrypted drops (+25% Kompromat & Case Progress).', statBonus: { forensics: 2 } },
      { id: 'tactical_operations', name: 'Tactical Operations', desc: 'Urban warfare, hostage rescue, and breach entry (+15 max HP, flashbang bonus).', statBonus: { tactical: 2 } },
      { id: 'espionage_counterintel', name: 'Espionage & Counterintel', desc: 'Wiretaps, burner traces, and mole detection (stronger wiretaps).', statBonus: { cunning: 2 } },
      { id: 'interrogation_profiling', name: 'Interrogation & Profiling', desc: 'Break suspects via voice stress and body language (+20% interrogation damage).', statBonus: { forensics: 1, influence: 1 } },
      { id: 'crisis_leadership', name: 'Crisis Leadership', desc: 'Command squads and contain citywide manhunts (-20% reinforcement speed).', statBonus: { authority: 2 } },
      { id: 'ethics_corruption', name: 'Ethics & Corruption', desc: 'Navigate the line between justice and vengeance (-1 Demerit risk on gray ops).', statBonus: { grit: 1, authority: 1 } }
    ],
    startingGear: ['service_sig', 'tactical_vest', 'wiretap_rig'],
    startingDistrictId: 'city_hall',
    baseStats: { grit: 7, cunning: 5, influence: 5, tactical: 7, authority: 7, forensics: 7 }
  },
  {
    id: 'streetborn',
    name: 'Streetborn Independent',
    location: 'New Haven City Streets',
    leader: 'Self-Made (No Master)',
    alignment: 'independent',
    motto: 'New Haven chews up its players—unless you own the gears.',
    tagline: 'No blood oath, no badge, no safety net. Build crews, cut deals, and bend the estuary.',
    mechanicNote: 'Zero Institutional Strings: No Broker cut and no Protocol Demerits. Bonus yield from Street Crews and 15% cheaper front leases.',
    cliques: [
      {
        id: 'loft_runner',
        name: 'Loft District Runner',
        desc: 'Raised between Black Mafia corners and dive bars. Knows every exit in West Borough.',
        bonuses: { grit: 2, tactical: 1, dirtyCash: 5500, cleanCash: 2000 }
      },
      {
        id: 'ironworks_dockhand',
        name: 'Ironworks Dockhand',
        desc: 'Knows container manifests, crane blindspots, and which sergeants take cash.',
        bonuses: { cunning: 2, dirtyCash: 6500, cleanCash: 1500 }
      },
      {
        id: 'lagos_cyber_hustler',
        name: 'Little Lagos Cyber-Hustler',
        desc: 'Built credit rings and crypto swaps above Afrobeat clubs before age twenty.',
        bonuses: { cunning: 2, influence: 1, dirtyCash: 3500, cleanCash: 5000 }
      },
      {
        id: 'undercity_apprentice',
        name: 'Undercity Apprentice',
        desc: 'Learned fences, forgers, and tunnel neutrality under Brutus Kane’s watch.',
        bonuses: { influence: 2, grit: 1, dirtyCash: 4500, cleanCash: 3500 }
      },
      {
        id: 'eastgate_courier',
        name: 'Eastgate Midnight Courier',
        desc: 'Moved drives and cash between Chinatown and Darknet Hub in under forty minutes.',
        bonuses: { tactical: 2, cunning: 1, dirtyCash: 5000, cleanCash: 2500 }
      }
    ],
    courses: [
      { id: 'block_economics', name: 'Block Economics', desc: 'Price purity, stack cash, and turn small storefronts into steady fronts.', statBonus: { cunning: 2 } },
      { id: 'street_negotiation', name: 'Street Diplomacy', desc: 'Keep rival crews talking until the drop clears.', statBonus: { influence: 2 } },
      { id: 'ghost_logistics', name: 'Ghost Logistics', desc: 'Stash rotations, burner apps, and moving hot cargo.', statBonus: { cunning: 1, grit: 1 } },
      { id: 'alley_survival', name: 'Close-Quarters Survival', desc: 'Win dirty fights when deals go sideways.', statBonus: { tactical: 1, grit: 1 } },
      { id: 'info_peddling', name: 'Rumint & Dead Drops', desc: 'Trade whispers before detectives trace the thread.', statBonus: { forensics: 1, cunning: 1 } },
      { id: 'community_shield', name: 'Neighborhood Shield', desc: 'Put profits back into the block so witnesses stay quiet.', statBonus: { influence: 1, authority: 1 } }
    ],
    startingGear: ['street_glock', 'combat_blade', 'burner_array'],
    startingDistrictId: 'little_lagos',
    baseStats: { grit: 7, cunning: 6, influence: 6, tactical: 6, authority: 3, forensics: 4 }
  }
];

export const FEATURED_PROTAGONISTS = [
  {
    id: 'preset_veil_shadow',
    name: 'Kaelen Vance',
    callsign: 'VEIL-09',
    originId: 'crimson_veil',
    cliqueId: 'shadows',
    majorId: 'combat_assassination',
    minorId: 'underworld_economics',
    summary: 'Crimson Veil Shadow — Silent hitter turned estuary architect seeking to buy out The Broker’s blood oath.'
  },
  {
    id: 'preset_bastion_grindstone',
    name: 'Detective Sloane Mercer',
    callsign: 'WALL-4',
    originId: 'iron_bastion',
    cliqueId: 'grindstones',
    majorId: 'forensic_analysis',
    minorId: 'interrogation_profiling',
    summary: 'Iron Bastion Grindstone — Assigned beside Mara Kline and Elias Reed to break the WestWave RICO ring.'
  },
  {
    id: 'preset_street_independent',
    name: 'Dante Osei',
    callsign: 'ESTUARY',
    originId: 'streetborn',
    cliqueId: 'ironworks_dockhand',
    majorId: 'ghost_logistics',
    minorId: 'block_economics',
    summary: 'Streetborn Dockhand — Independent broker linking Ironworks containers, Loft crews, and Undercity fences.'
  }
];

export function getOrigin(originId) {
  return ORIGINS.find((o) => o.id === originId) || ORIGINS[0];
}
