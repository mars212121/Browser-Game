export const MAJOR_SYNDICATES = [
  {
    id: 'black_mafia',
    name: 'The Black Mafia (The Family)',
    boss: 'Darius “King D” Monroe',
    bossId: 'darius_monroe',
    territoryIds: ['loft', 'ironworks'],
    rackets: 'Heroin & crack corners, protection rackets, barbershop/soul food fronts.',
    revenueLore: '$15–20M/yr · 200–300 members',
    quote: 'We built this block. These streets remember when cops wouldn’t even patrol here.',
    lieutenants: ['Tariq “Reek” Johnson (23, Loft Corners)', 'Sierra “Si” Williams (21, Honey Trap & Blackmail)', 'Rashid Walker (Flipped Informant — $50K Bounty)'],
    color: '#d89a38',
    kompromatId: 'kp_black_mafia'
  },
  {
    id: 'salazar_cartel',
    name: 'Salazar Cartel (Los Dragones)',
    boss: 'Isabella Salazar',
    bossId: 'isabella_salazar',
    territoryIds: ['ironworks', 'greenhaven'],
    rackets: 'Containerized cocaine/heroin/fentanyl via Salazar Global Logistics, estate laundering.',
    revenueLore: '$80–120M/yr · 50–80 core (ex-military)',
    quote: 'We’re not gangsters. We’re businesspeople operating outside legal frameworks.',
    lieutenants: ['Carlos “Sombra” Reyes (33, Greenhaven Lieutenant)'],
    color: '#b83a2d',
    kompromatId: 'kp_salazar'
  },
  {
    id: 'jade_dragon',
    name: 'The Jade Dragon Triad',
    boss: 'Wei “Uncle Wei” Chen',
    bossId: 'uncle_wei',
    territoryIds: ['chinatown_seoul', 'hub'],
    rackets: 'Loan sharking (20–40%/wk), mahjong gambling, trafficking, cybercrime, cleaver enforcement.',
    revenueLore: '$25–35M/yr · 120–150 core, 300+ associates',
    quote: 'Westerners see crime as rebellion. We see it as tradition.',
    lieutenants: ['Li Na Wei (“White Lotus”, Operations)', 'Zhang “Ox” Bo (Red Blades)', 'Jin “The Monk” Tan (Crypto Launderer)', 'Yoon Ji-Hwan (“Doc Seoul”)', 'Xiao “Snipe” Lian (Assassin)'],
    color: '#5d8c68',
    kompromatId: 'kp_jade_dragon'
  },
  {
    id: 'albanian_wolves',
    name: 'The Albanian Syndicate (The Wolves)',
    boss: 'Arben “The Butcher” Kodra',
    bossId: 'arben_kodra',
    territoryIds: ['eastgate'],
    rackets: 'Nightclub extortion, trafficking security, debt torture basements, heavy street arms.',
    revenueLore: 'Rapidly expanding · Ex-paramilitary command',
    quote: 'Strength is loyalty. Loyalty is death.',
    lieutenants: ['Erion Kodra (“The Prince”, 24)', 'Mirela “Red Widow” Dashi (Accountant/Assassin)', 'Liridon “Liri” Marku', 'Sokol “The Wolf” Dervishi (Sniper)', 'Luka Marku (Eastgate Enforcer)'],
    color: '#a84f3a',
    kompromatId: 'kp_albanians'
  },
  {
    id: 'gojo_kai',
    name: 'Gojo-Kai (Yakuza)',
    boss: 'Takeshi Yamamoto',
    bossId: 'takeshi_yamamoto',
    territoryIds: ['marina'],
    rackets: 'Black-market art, stolen antiquities, drones, encrypted surveillance hardware via WestWave.',
    revenueLore: 'Disciplined Marina faction · Gallery fronts',
    quote: 'The old ways built our foundation. Foundations crack without renovation.',
    lieutenants: ['Hana Sato (Saiko-komon, Modernizer)', 'Ichiro Kubo (Wakagashira, Traditionalist)', 'Kenji Sato (20, Marina Soldier)'],
    color: '#c9a66b',
    kompromatId: 'kp_gojo_kai'
  },
  {
    id: 'volkov_bratva',
    name: 'The Volkov Bratva',
    boss: 'Alexei “The Bear” Volkov',
    bossId: 'alexei_volkov',
    territoryIds: ['ironworks', 'greenhaven'],
    rackets: 'Eastern European arms (AKs, RPGs), immigrant extortion, real estate flipping from Red Square club.',
    revenueLore: '$18–25M/yr · 80–100 core, 150+ associates',
    quote: 'Government is enemy, police are parasites, only brotherhood matters.',
    lieutenants: ['Vory v zakone enforcers', 'Dockside furnace disposal crew'],
    color: '#8f4338',
    kompromatId: 'kp_bratva'
  },
  {
    id: 'ndrangheta',
    name: 'The Ndrangheta / Scarpino Wing',
    boss: 'Giovanni “Don Gio” Barbaro',
    bossId: 'don_gio',
    territoryIds: ['hub', 'city_hall', 'old_market'],
    rackets: 'Construction unions, no-show jobs, waste contracts, zoning payoffs, Old Market delis.',
    revenueLore: '$30–40M/yr · 60–80 made men, 200+ associates',
    quote: 'Every road, every bridge, every building—our sweat, our concrete.',
    lieutenants: ['Paul Dumont (Zoning tie)', 'Old Market Scarpino elders'],
    color: '#877865',
    kompromatId: 'kp_ndrangheta'
  },
  {
    id: 'union_corse',
    name: 'The Corsicans (Union Corse)',
    boss: 'François “Le Loup” Santini',
    bossId: 'francois_santini',
    territoryIds: ['theater'],
    rackets: 'Premier laundering ($30–40M fees), French Connection heroin, art theft/forgery, wine imports.',
    revenueLore: '$85–120M/yr · 150–200 discreet members',
    quote: 'Discretion is survival. Violence is rare—and final.',
    lieutenants: ['Jean-Baptiste “JB” Moretti (Underboss, Crypto/Tech)', 'Claude Beaumont (Corrupt Bank Examiner)', 'ADA Michelle Dubois'],
    color: '#4e7987',
    kompromatId: 'kp_corsicans'
  },
  {
    id: 'maniacs_mc',
    name: '33 Maniacs MC',
    boss: 'Club Church Council',
    bossId: 'tyrell_briggs',
    territoryIds: ['southpoint'],
    rackets: 'Gun smuggling on custom choppers, illegal full-auto conversions, shipyard protection.',
    revenueLore: 'Southpoint fortress · ATF deep-cover target',
    quote: 'Freedom, brotherhood, and steel down Southpoint road.',
    lieutenants: ['Tyrell “Ty” Briggs (23, Prospect running Southpoint loads)', 'ATF Agent Kieran O’Rourke (Deep Cover)'],
    color: '#7a6349',
    kompromatId: 'kp_maniacs'
  },
  {
    id: 'flint_org',
    name: 'Flint Organization',
    boss: 'Amina “Mina” Okoro',
    bossId: 'amina_okoro',
    territoryIds: ['little_lagos'],
    rackets: 'Crypto fraud, identity theft, romance scams, barbershop fronts reinvesting in Little Lagos.',
    revenueLore: 'Six figures monthly per crew · Digital expansion',
    quote: 'If the system won’t balance the ledger, we write our own wire transfer.',
    lieutenants: ['Marcus “Big Marc” Okoye (24, Desert Eagle & crypto)', 'Ngozi “Gigi” Adeyemi (20, Romance Scam Queen)'],
    color: '#6e8c54',
    kompromatId: 'kp_flint'
  },
  {
    id: 'irish_mob',
    name: 'Old Town Irish Mob',
    boss: 'Devon “Dev” Walsh',
    bossId: 'devon_walsh',
    territoryIds: ['old_town'],
    rackets: 'Dwindling protection rackets, barroom loan-sharking, desperate stash rip-offs.',
    revenueLore: 'Fractured clan clinging to legacy ruins',
    quote: 'Those good old days aren’t coming back—unless we bleed for them.',
    lieutenants: ['Finnian “Finn” O’Malley (Reckless Brawler)'],
    color: '#5a7866',
    kompromatId: 'kp_irish'
  },
  {
    id: 'kristof_darknet',
    name: 'Kristof Family & Darknet Hub',
    boss: 'Kristof Arms Desk',
    bossId: 'silas_blackwood',
    territoryIds: ['darknet_hub', 'tech_triangle', 'undercity'],
    rackets: 'Detached arms running, ransomware breaches, stolen data brokerage, Undercity vault neutrality.',
    revenueLore: 'Digital & ballistic supply backbone',
    quote: 'No flag. No noise. Just clean brass and encrypted packets.',
    lieutenants: ['Raven Delacroix (Undercity Info Broker)', 'Cassandra “Cass” Yu (Darknet Data)'],
    color: '#4e6f7a',
    kompromatId: 'kp_kristof'
  }
];

export const STREET_CREWS = [
  { id: 'burnouts', name: 'The Burnouts', districtId: 'loft', members: 14, leader: 'Tommy “Torch” Callahan', racket: 'Chop shops, copper theft, arson-for-hire', incomeBonus: 450 },
  { id: 'eastgate_vipers', name: 'Eastgate Vipers', districtId: 'eastgate', members: 18, leader: 'Linh “Snake” Nguyen', racket: 'Market protection, cockfights, counterfeit luxury', incomeBonus: 550 },
  { id: 'southpoint_reapers', name: 'Southpoint Reapers', districtId: 'southpoint', members: 12, leader: 'Eddie “Reap” Sullivan', racket: 'Copper salvage, diesel siphoning, boat parts', incomeBonus: 400 },
  { id: 'greenhaven_boys', name: 'Greenhaven Boys', districtId: 'greenhaven', members: 16, leader: 'Tyler “Ty” Brennan', racket: 'Foreclosed estate raids, stolen laptops, phishing', incomeBonus: 520 },
  { id: 'little_lagos_hustlers', name: 'Little Lagos Hustlers', districtId: 'little_lagos', members: 20, leader: 'Kwame “K-Money” Adeyemi', racket: 'Card skimming, cloned Visas, fake IDs', incomeBonus: 620 },
  { id: 'three_am_boys', name: 'The 3AM Boys', districtId: 'eastgate', members: 19, leader: 'Twitch (22)', racket: '180-second late-night raids on mahjong parlors', incomeBonus: 650 },
  { id: 'brick_dust_crew', name: 'Brick Dust Crew', districtId: 'old_market', members: 16, leader: 'Big Bricks (29)', racket: 'Sledgehammer stash-house rip-offs (red brick mark)', incomeBonus: 580 },
  { id: 'neon_razors', name: 'The Neon Razors', districtId: 'eastgate', members: 14, leader: 'Cyber-Youth Collective', racket: 'Jewelry smash-and-grab, knock-off party pills', incomeBonus: 380 },
  { id: 'dockside_88s', name: 'The Dockside 88s', districtId: 'southpoint', members: 19, leader: 'Dockside Toughs', racket: 'Cargo crate theft, betting rings, tool fencing', incomeBonus: 460 },
  { id: 'rusthounds', name: 'The Rusthounds', districtId: 'ironworks', members: 15, leader: 'Tork', racket: 'Forklift pallet hijacks, homemade stun-batons', incomeBonus: 430 },
  { id: 'lemon_city_cutters', name: 'Lemon City Cutters', districtId: 'old_market', members: 12, leader: 'Mira “Slice” Toral', racket: 'Alley muggings, food vendor extortion', incomeBonus: 360 },
  { id: 'crooked_nines', name: 'The Crooked Nines', districtId: 'loft', members: 15, leader: 'Dam “Knot” Bell & Tasha Chen', racket: '$200 bodega tax & basement fight club', incomeBonus: 540 },
  { id: 'eastside_runners', name: 'The Eastside Runners', districtId: 'darknet_hub', members: 12, leader: 'Devon “D-Track” Morris', racket: '40-minute encrypted courier drops Eastgate↔Chinatown', incomeBonus: 600 },
  { id: 'southpoint_wolves', name: 'The Southpoint Wolves', districtId: 'southpoint', members: 18, leader: 'Raymond “Ray” Deluca', racket: 'Loan-sharking & off-the-books dock labor crews', incomeBonus: 570 },
  { id: 'ghost_market', name: 'The Ghost Market Crew', districtId: 'undercity', members: 14, leader: 'Sienna “Ghost” Hargrove', racket: 'Subterranean storage & fenced artwork routing', incomeBonus: 640 },
  { id: 'chinatown_hustlers', name: 'The Chinatown Hustlers', districtId: 'chinatown_seoul', members: 16, leader: 'Tony Zhu', racket: 'Bubble-tea fronts, gambling backrooms, knock-offs', incomeBonus: 590 },
  { id: 'neon_scorpions', name: 'The Neon Scorpions', districtId: 'hub', members: 11, leader: 'Liv Ortega', racket: 'Executive honeypots, card skimmers, cop blackmail', incomeBonus: 680 }
];

export function getSyndicate(syndicateId) {
  return MAJOR_SYNDICATES.find((s) => s.id === syndicateId) || null;
}

export function getCrewsInDistrict(districtId) {
  return STREET_CREWS.filter((c) => c.districtId === districtId);
}
