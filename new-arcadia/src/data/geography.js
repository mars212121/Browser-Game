export const MACRO_CITIES = [
  {
    id: 'new_haven',
    name: 'New Haven City',
    subtitle: 'Estuary Juggernaut · 12.5M',
    tag: 'Active Theater',
    description: 'Perched on a sprawling estuary pumping 60% of the region’s cargo. Five boroughs where global trade, cultural pride, dirty badges, and criminal empires collide beneath jagged skyscrapers and factory smoke.',
    culture: 'Cynical, kinetic, and raw. Subways rumble beneath graffiti tunnels while maglev trains ferry elites above.',
    corridorBonus: 'Primary campaign map — 16 districts, WestWave shipping gateway, City Hall, and Undercity.',
    residentContactIds: ['angie_delgado', 'det_sharon_okafor', 'officer_marcus_teel', 'des_fontaine', 'marquis_dillard', 'brianna_hayes', 'nadine_cole', 'jerome_whitfield', 'dr_raymond_chu', 'twins_williams']
  },
  {
    id: 'steelport',
    name: 'Steelport City',
    subtitle: 'Five-Borough Excess',
    tag: 'Arms & Boost Corridor',
    description: 'A city of excess where neon-lit clubs pulse with music and weapons flow like water. Gang wars and rooftop raves double as arms deals across East, West, North, South, and Central boroughs.',
    culture: 'Hedonistic and violent. Designer fashion, high-speed chases, and nightclub shootouts.',
    corridorBonus: 'Surplus arms pricing (-10% firearms with Walt Okafor / Gus Ferrara contacts) & luxury fences.',
    residentContactIds: ['vic_osei', 'rafael_esteves', 'walter_okafor', 'gus_ferrara', 'demo_wright', 'cody_marsh']
  },
  {
    id: 'arcadia_city',
    name: 'Arcadia City',
    subtitle: 'Corporate Jungle & Beaches',
    tag: 'PMC & Neutral Ground',
    description: 'Skyscrapers loom over slums and neon-lit ports buzz with smugglers and corporate freighters. Pent-house elites throw lavish galas while bodies wash ashore along glittering beaches.',
    culture: 'A melting pot of ambition and desperation where street rats rise into kingpins or burn out.',
    corridorBonus: 'Direct access to Aegis Security Solutions PMC strikes and neutral truce mediation at Sol’s Sanctuary.',
    residentContactIds: ['col_harrison', 'sol_reed', 'victoria_ashford']
  },
  {
    id: 'east_mirage',
    name: 'East Mirage City',
    subtitle: 'Dojos, Markets & Neon Tech',
    tag: 'Synthesis & Forgery Hub',
    description: 'A vibrant fusion of Eastern and Western cultures with neon-lit markets, hidden ancient dojos, and triad-controlled streets selling everything from street food to illegal cyberware.',
    culture: 'Discipline meets decadence. Martial precision, underground rave labs, and university art forgers.',
    corridorBonus: 'Fine-art document forgery (Izzy Santos) and lab-grade party chemistry (Jessica Park).',
    residentContactIds: ['izzy_santos', 'jessica_park']
  },
  {
    id: 'vice_haven',
    name: 'Vice Haven City',
    subtitle: 'Coastal Paradise & Kingpins',
    tag: 'Wholesale Narcotics',
    description: 'A sun-soaked coastal playground of pastel suits, cocaine empires, mansions, and yacht parties. As dangerous on the beaches as in the boardrooms.',
    culture: 'Flashy and ruthless. Menendez Cartel ties, prescription diversion, and club laundering.',
    corridorBonus: 'Wholesale cartel supply lines and $50K/mo nightclub laundering corridor (Carlito Mendez).',
    residentContactIds: ['carlito_mendez', 'mari_santos']
  },
  {
    id: 'empire_city',
    name: 'Empire City',
    subtitle: 'Jazz Clubs & Old-School Mobs',
    tag: 'Cleanup & Syndicate',
    description: 'Smoky jazz clubs, mob-controlled docks, and speakeasies hiding modern rackets. Tailored suits seal deals over whiskey or blood.',
    culture: 'Elegant and deadly. Everyone plays a long game from dockworkers to mafia dons.',
    corridorBonus: 'Forensic body disposal, staged funerals, and death-certificate forgery (The Mortician).',
    residentContactIds: ['the_mortician']
  },
  {
    id: 'valoris',
    name: 'Valoris',
    subtitle: 'Last Stand of Law · 60M',
    tag: 'Iron Bastion HQ',
    description: 'A gleaming metropolis of 60 million where Iron Bastion Institute rises like a steel monolith on a fortified bay island surrounded by electrified waters and autonomous gunboats.',
    culture: 'Order vs. chaos. Sodium lights, biometric clearances, and battle-scarred federal strategists.',
    corridorBonus: 'Home of Iron Bastion Institute (Director General Alina Voss). Source of federal task force mandates.',
    residentContactIds: []
  },
  {
    id: 'obsidian_range',
    name: 'Obsidian Range',
    subtitle: 'Derelict Mine Fortress · 600km Out',
    tag: 'Crimson Veil HQ',
    description: 'A mountain chain spanning the size of Russia, scrambling satellite signals around Crimson Veil Academy. Patrolled by EMP-rigged drones and accessible only via tunnel labyrinth or guarded airstrip.',
    culture: 'Zero mercy, blood oaths, and legacy crafting. “We don’t create monsters. We refine them.”',
    corridorBonus: 'Home of Crimson Veil Academy (Headmaster: The Broker). Takes a 10% cut of alumni empires.',
    residentContactIds: []
  }
];

export const BOROUGHS = [
  {
    id: 'west',
    name: 'West Boroughs',
    population: '~2.5M',
    vibe: 'Wealth and squalor collide — yacht penthouses, financial towers, loft turf wars, and the Ironworks port gateway.',
    tone: 'Visceral and kinetic: dockside shootouts, tense penthouse negotiations, street hustles.'
  },
  {
    id: 'north',
    name: 'North Boroughs',
    population: '~3.0M',
    vibe: 'Affluent yet paranoid — gated Greenhaven estates, Tech Triangle cybercrime, and fading Irish brownstones.',
    tone: 'Slow-burn chessboard intrigue mixing cartel precision, hackers, and old grudges.'
  },
  {
    id: 'east',
    name: 'East Boroughs',
    population: '~2.8M',
    vibe: 'Chaotic multicultural pressure cooker — Chinatown/Little Seoul markets, Eastgate clubs, and the Darknet Hub.',
    tone: 'Fast-paced and sensory: crowded woks, Triad knives, Albanian intimidation, encrypted gun deals.'
  },
  {
    id: 'south',
    name: 'South Boroughs',
    population: '~2.2M',
    vibe: 'Blue-collar defiance — Little Lagos Afrobeat hustle, Southpoint biker shipyards, and Old Market mob delis.',
    tone: 'Raw and personal: union bribes, chopper gun runs, and community pride laced with survival crime.'
  },
  {
    id: 'central',
    name: 'Central Boroughs',
    population: '~2.0M',
    vibe: 'Political glamour masking rot — Theater District galas, City Hall decay, and the subterranean Undercity.',
    tone: 'Polished yet sinister: champagne bribes upstairs, knife fights and black-market vaults below.'
  }
];

export const DISTRICTS = [
  // WEST
  {
    id: 'marina',
    name: 'Marina District',
    boroughId: 'west',
    x: 0.14,
    y: 0.34,
    dominantFactionId: 'gojo_kai',
    streetCrewIds: ['neon_scorpions'],
    precinctName: 'Marina Vice Detail',
    precinctLead: 'Vice Unit (Compromised)',
    portAccess: true,
    baseRacketValue: 3200,
    riskRating: 3,
    sensoryDesc: 'Glass penthouses and yacht clubs reflecting sodium lights. Boutique galleries quietly wash offshore wire transfers for Gojo-Kai.',
    recommendedFront: 'boutique_gallery',
    localContactIds: ['ali_monroe', 'jasmine_rivera']
  },
  {
    id: 'hub',
    name: 'Hub District',
    boroughId: 'west',
    x: 0.25,
    y: 0.48,
    dominantFactionId: 'ndrangheta',
    streetCrewIds: ['neon_scorpions'],
    precinctName: 'Hub Precinct (7th)',
    precinctLead: 'Col. Victor Lang',
    portAccess: false,
    baseRacketValue: 4100,
    riskRating: 4,
    sensoryDesc: 'Towering banks and trading floors where forged bonds and shell LLCs move silently. Col. Lang leaks precinct files from behind glass walls.',
    recommendedFront: 'shell_llc',
    localContactIds: ['vic_osei', 'victoria_ashford', 'priya_malhotra', 'rashid_walker', 'officer_marcus_teel']
  },
  {
    id: 'loft',
    name: 'Loft District',
    boroughId: 'west',
    x: 0.18,
    y: 0.62,
    dominantFactionId: 'black_mafia',
    streetCrewIds: ['burnouts', 'crooked_nines'],
    precinctName: 'Loft Precinct',
    precinctLead: 'Major Carla Esposito',
    portAccess: false,
    baseRacketValue: 2600,
    riskRating: 3,
    sensoryDesc: 'Repurposed warehouses, hip-hop booming out of dive bars, and razor-edge corners run by Darius Monroe’s lieutenants under Major Esposito’s strained gaze.',
    recommendedFront: 'corner_network',
    localContactIds: ['des_fontaine', 'marquis_dillard', 'brianna_hayes', 'kenny_forde', 'dee_barlow', 'manboy_patterson']
  },
  {
    id: 'ironworks',
    name: 'Ironworks District',
    boroughId: 'west',
    x: 0.11,
    y: 0.78,
    dominantFactionId: 'salazar_cartel',
    streetCrewIds: ['rusthounds'],
    precinctName: 'Ironworks Precinct',
    precinctLead: 'Capt. Darius Wu',
    portAccess: true,
    baseRacketValue: 4800,
    riskRating: 5,
    sensoryDesc: 'Rusted cranes, diesel fog, and red drone lights scanning container yards. WestWave moves 60% of the estuary’s cargo under Captain Wu’s paid gaze.',
    recommendedFront: 'port_conduit',
    localContactIds: ['walter_okafor', 'lorraine_chukwu', 'gabe_santos']
  },

  // NORTH
  {
    id: 'greenhaven',
    name: 'Greenhaven',
    boroughId: 'north',
    x: 0.37,
    y: 0.19,
    dominantFactionId: 'salazar_cartel',
    streetCrewIds: ['greenhaven_boys'],
    precinctName: 'North Precinct',
    precinctLead: 'Chief Okafor (Resident)',
    portAccess: false,
    baseRacketValue: 3600,
    riskRating: 3,
    sensoryDesc: 'Manicured lawns and foreclosed McMansions concealing Salazar Cartel safehouses next door to corporate executives and diverted pharma reps.',
    recommendedFront: 'shell_llc',
    localContactIds: ['reyna_castellanos']
  },
  {
    id: 'tech_triangle',
    name: 'Tech Triangle',
    boroughId: 'north',
    x: 0.56,
    y: 0.18,
    dominantFactionId: 'kristof_darknet',
    streetCrewIds: ['greenhaven_boys'],
    precinctName: 'Cyber Crimes Liaison',
    precinctLead: 'DHS Watch Post',
    portAccess: false,
    baseRacketValue: 3900,
    riskRating: 4,
    sensoryDesc: 'Sleek glass startup campuses masking mercenary-guarded black-market server swaps and cloned banking infrastructure.',
    recommendedFront: 'crypto_hub',
    localContactIds: ['jerome_parker']
  },
  {
    id: 'old_town',
    name: 'Old Town',
    boroughId: 'north',
    x: 0.44,
    y: 0.34,
    dominantFactionId: 'irish_mob',
    streetCrewIds: [],
    precinctName: 'North Precinct Substation',
    precinctLead: 'Old-Guard Patrols',
    portAccess: false,
    baseRacketValue: 2200,
    riskRating: 2,
    sensoryDesc: 'Historic brownstones steeped in whiskey and fading Irish Mob grudges. Barroom extortion rings claw back scraps from cartels and hackers.',
    recommendedFront: 'social_club',
    localContactIds: ['angie_delgado']
  },

  // CENTRAL
  {
    id: 'theater',
    name: 'Theater District',
    boroughId: 'central',
    x: 0.49,
    y: 0.50,
    dominantFactionId: 'union_corse',
    streetCrewIds: [],
    precinctName: 'Central Midtown Detail',
    precinctLead: 'Capt. Dominick Rossi',
    portAccess: false,
    baseRacketValue: 3800,
    riskRating: 3,
    sensoryDesc: 'Glitzy marquees, champagne fundraisers, and fortified warehouse labs hidden three blocks from velvet opera balconies.',
    recommendedFront: 'boutique_gallery',
    localContactIds: ['saint_mercer', 'gus_ferrara', 'ali_monroe']
  },
  {
    id: 'city_hall',
    name: 'City Hall',
    boroughId: 'central',
    x: 0.53,
    y: 0.62,
    dominantFactionId: 'ndrangheta',
    streetCrewIds: [],
    precinctName: 'NHPD Headquarters',
    precinctLead: 'Commissioner Roland Hayes',
    portAccess: false,
    baseRacketValue: 3400,
    riskRating: 5,
    sensoryDesc: 'A gleaming tower of municipal power and federal courthouses rotten with rigged zoning permits, back-channel leaks, and sealed grand juries.',
    recommendedFront: 'shell_llc',
    localContactIds: ['nadine_cole', 'audra_voss', 'patricia_dole', 'cody_marsh']
  },
  {
    id: 'undercity',
    name: 'The Undercity',
    boroughId: 'central',
    x: 0.43,
    y: 0.69,
    dominantFactionId: 'kristof_darknet',
    streetCrewIds: ['ghost_market'],
    precinctName: 'Unjurisdicted Tunnels',
    precinctLead: 'Brutus Kane (Neutral Law)',
    portAccess: false,
    baseRacketValue: 3300,
    riskRating: 4,
    sensoryDesc: 'Damp pre-war subway platforms under City Hall lit by blacklights and sodium bulbs. Secrets are safer than cash until someone breaks neutrality.',
    recommendedFront: 'tunnel_vault',
    localContactIds: ['silas_blackwood', 'nadia_volkov', 'zeke_osman', 'andre_price', 'layla_sims', 'remy_toussaint', 'cass_yu', 'brutus_kane', 'raven_delacroix']
  },

  // EAST
  {
    id: 'chinatown_seoul',
    name: 'Chinatown / Little Seoul',
    boroughId: 'east',
    x: 0.72,
    y: 0.36,
    dominantFactionId: 'jade_dragon',
    streetCrewIds: ['chinatown_hustlers'],
    precinctName: 'Eastgate Division',
    precinctLead: 'NHPD East Watch',
    portAccess: false,
    baseRacketValue: 3500,
    riskRating: 4,
    sensoryDesc: 'Neon rain over sizzling woks, mahjong parlors, and back-alley clinics where Jade Dragon enforcers handle business quietly with blades.',
    recommendedFront: 'karaoke_lounge',
    localContactIds: ['sol_reed']
  },
  {
    id: 'eastgate',
    name: 'Eastgate',
    boroughId: 'east',
    x: 0.85,
    y: 0.50,
    dominantFactionId: 'albanian_wolves',
    streetCrewIds: ['eastgate_vipers', 'three_am_boys', 'neon_razors', 'eastside_runners'],
    precinctName: 'Eastgate Precinct',
    precinctLead: 'Overstretched Night Shift',
    portAccess: false,
    baseRacketValue: 3100,
    riskRating: 4,
    sensoryDesc: 'Crowded malls, 24-hour bodegas, underground fight clubs, and Albanian-run body shops buzzing with midnight couriers.',
    recommendedFront: 'karaoke_lounge',
    localContactIds: ['dr_raymond_chu', 'demo_wright']
  },
  {
    id: 'darknet_hub',
    name: 'Darknet Hub',
    boroughId: 'east',
    x: 0.82,
    y: 0.28,
    dominantFactionId: 'kristof_darknet',
    streetCrewIds: ['eastside_runners'],
    precinctName: 'Digital Perimeter Blindspot',
    precinctLead: 'None On Record',
    portAccess: false,
    baseRacketValue: 4000,
    riskRating: 4,
    sensoryDesc: 'Windowless fiber vaults and gun-runner drop houses where the Kristof Family ships precision crates alongside ransomware brokers.',
    recommendedFront: 'crypto_hub',
    localContactIds: ['raven_delacroix', 'jerome_parker']
  },

  // SOUTH
  {
    id: 'little_lagos',
    name: 'Little Lagos',
    boroughId: 'south',
    x: 0.67,
    y: 0.78,
    dominantFactionId: 'flint_org',
    streetCrewIds: ['little_lagos_hustlers', 'brick_dust_crew'],
    precinctName: '12th Precinct Boundary',
    precinctLead: 'Det. Sharon Okafor',
    portAccess: false,
    baseRacketValue: 2900,
    riskRating: 3,
    sensoryDesc: 'Afrobeat bass, grilled suya smoke, and buzzing clippers inside barbershops laundering high-yield crypto scams back into the neighborhood.',
    recommendedFront: 'barbershop_front',
    localContactIds: ['det_sharon_okafor', 'twins_williams', 'camila_reyes']
  },
  {
    id: 'southpoint',
    name: 'Southpoint Shipyards',
    boroughId: 'south',
    x: 0.56,
    y: 0.86,
    dominantFactionId: 'maniacs_mc',
    streetCrewIds: ['southpoint_reapers', 'dockside_88s', 'southpoint_wolves'],
    precinctName: 'South Borough Annex',
    precinctLead: 'DEA/ATF Joint Desk',
    portAccess: true,
    baseRacketValue: 3700,
    riskRating: 5,
    sensoryDesc: 'Oil-slicked drydocks, screaming gulls, and roaring custom Harleys running full-auto crates past ATF undercover operatives.',
    recommendedFront: 'chop_shop',
    localContactIds: ['ivan_kozlov', 'jerome_whitfield', 'rafael_esteves', 'camila_reyes']
  },
  {
    id: 'old_market',
    name: 'Old Market',
    boroughId: 'south',
    x: 0.34,
    y: 0.84,
    dominantFactionId: 'ndrangheta',
    streetCrewIds: ['lemon_city_cutters', 'brick_dust_crew'],
    precinctName: 'South Precinct',
    precinctLead: 'Det. Claire Mendoza',
    portAccess: false,
    baseRacketValue: 2500,
    riskRating: 3,
    sensoryDesc: 'Working-class brick blocks where aging mobsters hold court behind deli counters while hungry teenage crews flash yellow wrist tape in alleys.',
    recommendedFront: 'social_club',
    localContactIds: ['angie_delgado']
  }
];

export const TRANSIT_LINKS = [
  // Estuary shipping lanes
  { from: 'marina', to: 'ironworks', kind: 'sea' },
  { from: 'ironworks', to: 'old_market', kind: 'sea' },
  { from: 'old_market', to: 'southpoint', kind: 'sea' },
  // Bridges & Maglev
  { from: 'marina', to: 'hub', kind: 'rail' },
  { from: 'marina', to: 'greenhaven', kind: 'rail' },
  { from: 'hub', to: 'loft', kind: 'rail' },
  { from: 'hub', to: 'old_town', kind: 'rail' },
  { from: 'hub', to: 'theater', kind: 'rail' },
  { from: 'loft', to: 'ironworks', kind: 'rail' },
  { from: 'loft', to: 'undercity', kind: 'tunnel' },
  { from: 'greenhaven', to: 'old_town', kind: 'rail' },
  { from: 'greenhaven', to: 'tech_triangle', kind: 'rail' },
  { from: 'tech_triangle', to: 'darknet_hub', kind: 'rail' },
  { from: 'old_town', to: 'theater', kind: 'rail' },
  { from: 'theater', to: 'city_hall', kind: 'rail' },
  { from: 'theater', to: 'chinatown_seoul', kind: 'rail' },
  { from: 'chinatown_seoul', to: 'darknet_hub', kind: 'rail' },
  { from: 'chinatown_seoul', to: 'eastgate', kind: 'rail' },
  { from: 'eastgate', to: 'little_lagos', kind: 'rail' },
  { from: 'little_lagos', to: 'southpoint', kind: 'rail' },
  { from: 'southpoint', to: 'old_market', kind: 'rail' },
  { from: 'city_hall', to: 'little_lagos', kind: 'rail' },
  // Subterranean Undercity Tunnels
  { from: 'city_hall', to: 'undercity', kind: 'tunnel' },
  { from: 'undercity', to: 'old_market', kind: 'tunnel' },
  { from: 'undercity', to: 'eastgate', kind: 'tunnel' },
  { from: 'undercity', to: 'ironworks', kind: 'tunnel' }
];

export function getDistrict(districtId) {
  return DISTRICTS.find((d) => d.id === districtId) || DISTRICTS[0];
}

export function getBorough(boroughId) {
  return BOROUGHS.find((b) => b.id === boroughId) || BOROUGHS[0];
}

export function getCity(cityId) {
  return MACRO_CITIES.find((c) => c.id === cityId) || MACRO_CITIES[0];
}
