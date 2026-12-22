export const ENEMY_TEMPLATES = {
  corner_lookout: {
    id: 'corner_lookout',
    name: 'Corner Lookout',
    factionId: 'black_mafia',
    role: 'Scout',
    maxHp: 46,
    damage: 11,
    range: 3,
    move: 2,
    noise: 'loud',
    rewardDirty: 1200,
    rewardClean: 900,
    arrestEvidence: 10,
    kompromatDrop: 'kp_black_mafia'
  },
  family_enforcer: {
    id: 'family_enforcer',
    name: 'Loft Enforcer',
    factionId: 'black_mafia',
    role: 'Shooter',
    maxHp: 72,
    damage: 17,
    range: 4,
    move: 2,
    noise: 'loud',
    rewardDirty: 2400,
    rewardClean: 1500,
    arrestEvidence: 14,
    kompromatDrop: 'kp_black_mafia'
  },
  cartel_sicario: {
    id: 'cartel_sicario',
    name: 'Los Dragones Sicario',
    factionId: 'salazar_cartel',
    role: 'Ex-Military',
    maxHp: 84,
    damage: 21,
    range: 5,
    move: 2,
    noise: 'silent',
    rewardDirty: 3800,
    rewardClean: 2400,
    arrestEvidence: 18,
    kompromatDrop: 'kp_salazar'
  },
  red_blade: {
    id: 'red_blade',
    name: 'Red Blade Enforcer',
    factionId: 'jade_dragon',
    role: 'Melee',
    maxHp: 76,
    damage: 22,
    range: 1,
    move: 3,
    noise: 'silent',
    rewardDirty: 2900,
    rewardClean: 1800,
    arrestEvidence: 15,
    kompromatDrop: 'kp_jade_dragon'
  },
  albanian_wolf: {
    id: 'albanian_wolf',
    name: 'Eastgate Wolf Soldier',
    factionId: 'albanian_wolves',
    role: 'Heavy',
    maxHp: 88,
    damage: 20,
    range: 4,
    move: 2,
    noise: 'loud',
    rewardDirty: 3100,
    rewardClean: 1900,
    arrestEvidence: 16,
    kompromatDrop: 'kp_albanians'
  },
  gojo_operative: {
    id: 'gojo_operative',
    name: 'Gojo-Kai Operative',
    factionId: 'gojo_kai',
    role: 'Marksman',
    maxHp: 70,
    damage: 19,
    range: 5,
    move: 2,
    noise: 'silent',
    rewardDirty: 3400,
    rewardClean: 2200,
    arrestEvidence: 15,
    kompromatDrop: 'kp_gojo_kai'
  },
  bratva_bruiser: {
    id: 'bratva_bruiser',
    name: 'Bratva Vor-in-Law',
    factionId: 'volkov_bratva',
    role: 'Heavy',
    maxHp: 94,
    damage: 21,
    range: 3,
    move: 2,
    noise: 'loud',
    rewardDirty: 3500,
    rewardClean: 2000,
    arrestEvidence: 16,
    kompromatDrop: 'kp_bratva'
  },
  biker_gunrunner: {
    id: 'biker_gunrunner',
    name: '33 Maniacs Gunner',
    factionId: 'maniacs_mc',
    role: 'Assault',
    maxHp: 80,
    damage: 19,
    range: 4,
    move: 2,
    noise: 'loud',
    rewardDirty: 2700,
    rewardClean: 1800,
    arrestEvidence: 14,
    kompromatDrop: 'kp_maniacs'
  },
  dirty_fix_guard: {
    id: 'dirty_fix_guard',
    name: 'Private Security Cleaner',
    factionId: 'ndrangheta',
    role: 'Bodyguard',
    maxHp: 74,
    damage: 18,
    range: 4,
    move: 2,
    noise: 'silent',
    rewardDirty: 3200,
    rewardClean: 2500,
    arrestEvidence: 18,
    kompromatDrop: 'kp_lawson'
  },
  cyber_merc: {
    id: 'cyber_merc',
    name: 'Collective Vault Guard',
    factionId: 'kristof_darknet',
    role: 'Tactical',
    maxHp: 78,
    damage: 20,
    range: 4,
    move: 2,
    noise: 'silent',
    rewardDirty: 3300,
    rewardClean: 2300,
    arrestEvidence: 17,
    kompromatDrop: 'kp_kristof'
  }
};

export const DISTRICT_OPS = {
  marina: { title: 'Gallery Exchange Interception', mapTheme: 'marina', enemyIds: ['gojo_operative', 'gojo_operative'], desc: 'Hit a midnight contraband transfer behind a glass-front Marina boutique.' },
  hub: { title: 'Trading Floor Server Sweep', mapTheme: 'office', enemyIds: ['dirty_fix_guard', 'cyber_merc'], desc: 'Seize forged municipal bonds and encrypted ledgers near the 7th Precinct.' },
  loft: { title: 'Loft Strip Stash Entry', mapTheme: 'warehouse', enemyIds: ['corner_lookout', 'family_enforcer'], desc: 'Breach a converted warehouse trap house overlooking Decker Ave.' },
  ironworks: { title: 'Ironworks WestWave Pier Drop', mapTheme: 'docks', enemyIds: ['cartel_sicario', 'bratva_bruiser'], desc: 'Secure manifest container #44 beneath the red drone lights of Pier 9.' },
  greenhaven: { title: 'Greenhaven Estate Safehouse', mapTheme: 'suburb', enemyIds: ['cartel_sicario', 'dirty_fix_guard'], desc: 'Infiltrate a manicured gated estate doubling as a Salazar counting house.' },
  tech_triangle: { title: 'Tech Triangle Cold-Vault Raid', mapTheme: 'office', enemyIds: ['cyber_merc', 'cyber_merc'], desc: 'Cut through mercenary guards protecting cold-wallet servers.' },
  old_town: { title: 'Old Town Brownstone Shakedown', mapTheme: 'alley', enemyIds: ['corner_lookout', 'dirty_fix_guard'], desc: 'Corner the fading Irish crew behind a whiskey-soaked social bar.' },
  theater: { title: 'Backstage Gala Drop', mapTheme: 'office', enemyIds: ['gojo_operative', 'dirty_fix_guard'], desc: 'Move quietly through service corridors during a Union Corse charity auction.' },
  city_hall: { title: 'Courthouse Blackmail Sweep', mapTheme: 'office', enemyIds: ['dirty_fix_guard', 'dirty_fix_guard'], desc: 'Recover Derek Lawson’s coercion archive and liberate Federal clerk Nadine Cole.', unlockContactId: 'nadine_cole' },
  undercity: { title: 'Subway Vault Neutrality Breach', mapTheme: 'tunnel', enemyIds: ['cyber_merc', 'red_blade'], desc: 'Track a rogue broker down blacklight maintenance tunnels under City Hall.' },
  chinatown_seoul: { title: 'Golden Phoenix Alley Ambush', mapTheme: 'alley', enemyIds: ['red_blade', 'red_blade'], desc: 'Navigate rain-slicked market stalls against Jade Dragon blade crews.' },
  eastgate: { title: 'Eastgate Fight-Club Basement', mapTheme: 'warehouse', enemyIds: ['albanian_wolf', 'albanian_wolf'], desc: 'Storm an Albanian-guarded club basement behind loud bass and red doors.' },
  darknet_hub: { title: 'Fiber Vault Dead-Drop', mapTheme: 'tunnel', enemyIds: ['cyber_merc', 'albanian_wolf'], desc: 'Lift an encrypted weapons ledger from a windowless Darknet relay.' },
  little_lagos: { title: 'Afrobeat Backroom Sweep', mapTheme: 'alley', enemyIds: ['corner_lookout', 'cyber_merc'], desc: 'Disrupt or flip a high-yield crypto scamming node above the barbershop.' },
  southpoint: { title: 'Southpoint Shipyard Gun Run', mapTheme: 'docks', enemyIds: ['biker_gunrunner', 'biker_gunrunner'], desc: 'Intercept automatic weapons crates between rusted hulls and choppers.' },
  old_market: { title: 'Old Market Deli Backroom', mapTheme: 'alley', enemyIds: ['dirty_fix_guard', 'corner_lookout'], desc: 'Strike a Ndrangheta/Scarpino collection ledger after closing hours.' }
};

export const FLASHPOINT_PRESETS = [
  {
    id: 'ironworks_westwave',
    title: 'Ironworks: WestWave Pier Drop',
    subtitle: 'Tactical Op · Covert/Loud Dock Raid',
    mode: 'tactical',
    originId: 'crimson_veil',
    districtId: 'ironworks',
    summary: 'Drop silently onto Pier 9 as a Crimson Veil Shadow against Los Dragones & Bratva guards.'
  },
  {
    id: 'loft_turf_war',
    title: 'Loft District Turf Flashpoint',
    subtitle: 'Tactical Op · Warehouse Entry',
    mode: 'tactical',
    originId: 'streetborn',
    districtId: 'loft',
    summary: 'Lead a Streetborn crew straight into a Black Mafia stash warehouse off Decker Ave.'
  },
  {
    id: 'sols_sanctuary_summit',
    title: 'Sit-Down: Commissioner Hayes',
    subtitle: 'Negotiation · Chiefs’ Council Leverage',
    mode: 'negotiation',
    originId: 'iron_bastion',
    targetId: 'roland_hayes',
    summary: 'Face Commissioner Roland Hayes with hard IA evidence—crack his composure before he walks.'
  },
  {
    id: 'courthouse_blackmail_sweep',
    title: 'Courthouse Blackmail Sweep',
    subtitle: 'Tactical Op · Free Nadine Cole',
    mode: 'tactical',
    originId: 'iron_bastion',
    districtId: 'city_hall',
    summary: 'Iron Bastion raid to seize Derek Lawson’s coercion archive and turn Nadine Cole into an inside ally.'
  }
];

export function getEnemyTemplate(id) {
  return ENEMY_TEMPLATES[id] || ENEMY_TEMPLATES.corner_lookout;
}
